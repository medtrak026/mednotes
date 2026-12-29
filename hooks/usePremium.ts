// hooks/usePremium.ts
//
// THE only signal MedNotes uses to unlock premium features.
//
// Source of truth: backend /api/me/premium.
// Local cache: AsyncStorage, soft 6h, hard 12h, offline grace 48h.
// Resists device clock tampering via monotonic time + serverTime cross-check.
//
// Architecture summary:
//   - SOFT_REFRESH_MS:   trigger a background refresh
//   - HARD_EXPIRY_MS:    consider the cached value expired
//   - OFFLINE_GRACE_MS:  if we can't reach the server, still trust the cache
//                        for this long. Beyond this, fall back to free.
//   - CLOCK_SKEW_TOLERANCE_MS:  how much device clock drift we tolerate before
//                               treating the device clock as suspicious.

import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchPremiumStatus, refreshPremiumStatus, getSessionToken, type PremiumStatus } from '@/services/api';
import { getAuthUser, subscribeAuth } from '@/lib/auth';
import { useAppForeground } from './useAppForeground';

const SOFT_REFRESH_MS         = 6  * 60 * 60 * 1000;
const HARD_EXPIRY_MS          = 12 * 60 * 60 * 1000;
const OFFLINE_GRACE_MS        = 48 * 60 * 60 * 1000;
const FOREGROUND_POLL_MS      = 5  * 60 * 1000;
const CLOCK_SKEW_TOLERANCE_MS = 60 * 60 * 1000;
export const PREMIUM_CACHE_KEY = '@mednotes_premium_cache_v1';

function monotonicNow(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

const APP_BOOT_WALL_TIME = Date.now();
const APP_BOOT_MONOTONIC = monotonicNow();

interface CachedStatus {
  status: PremiumStatus;
  wallTime: number;
  monotonicMs: number;
  appBootWallTime: number;
  appBootMonotonic: number;
}

async function readCache(): Promise<CachedStatus | null> {
  try {
    const raw = await AsyncStorage.getItem(PREMIUM_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.wallTime !== 'number') return null;
    return parsed as CachedStatus;
  } catch {
    return null;
  }
}

async function writeCache(status: PremiumStatus): Promise<void> {
  const value: CachedStatus = {
    status,
    wallTime: Date.now(),
    monotonicMs: monotonicNow(),
    appBootWallTime: APP_BOOT_WALL_TIME,
    appBootMonotonic: APP_BOOT_MONOTONIC,
  };
  await AsyncStorage.setItem(PREMIUM_CACHE_KEY, JSON.stringify(value));
}

// ─── Cache-change subscribers ────────────────────────────────────────────────
// usePremium keeps the cached status in React state. Clearing AsyncStorage on
// sign out does not, by itself, tell those mounted components to drop it, so
// premium UI lingered until the app was restarted. Every usePremium instance
// subscribes here, and clearPremiumCache() notifies them to reset immediately.
type CacheListener = (c: CachedStatus | null) => void;
const cacheListeners = new Set<CacheListener>();

function notifyCacheListeners(c: CachedStatus | null): void {
  for (const fn of cacheListeners) {
    try { fn(c); } catch { /* a bad listener must not break the others */ }
  }
}

export function subscribePremiumCache(fn: CacheListener): () => void {
  cacheListeners.add(fn);
  return () => { cacheListeners.delete(fn); };
}

export async function clearPremiumCache(): Promise<void> {
  await AsyncStorage.removeItem(PREMIUM_CACHE_KEY).catch(() => {});
  // Push the cleared state to every mounted usePremium immediately.
  notifyCacheListeners(null);
}

function computeCacheAgeMs(c: CachedStatus): number {
  const sameSession =
    c.appBootMonotonic === APP_BOOT_MONOTONIC && c.appBootWallTime === APP_BOOT_WALL_TIME;
  const wallDelta = Date.now() - c.wallTime;
  if (!sameSession) return Math.max(0, wallDelta);
  return Math.max(wallDelta, monotonicNow() - c.monotonicMs);
}

function isClockSuspicious(c: CachedStatus | null): boolean {
  if (!c) return false;
  if (!c.status.serverTime) return false;
  const sameSession =
    c.appBootMonotonic === APP_BOOT_MONOTONIC && c.appBootWallTime === APP_BOOT_WALL_TIME;
  if (!sameSession) return false;
  const expectedNow = new Date(c.status.serverTime).getTime() + (monotonicNow() - c.monotonicMs);
  return Math.abs(Date.now() - expectedNow) > CLOCK_SKEW_TOLERANCE_MS;
}

let inflight: Promise<PremiumStatus> | null = null;
async function dedupedFetch(): Promise<PremiumStatus> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const r = await fetchPremiumStatus();
      await writeCache(r);
      return r;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

let inflightForce: Promise<PremiumStatus> | null = null;
async function dedupedForceRefresh(): Promise<PremiumStatus> {
  if (inflightForce) return inflightForce;
  inflightForce = (async () => {
    try {
      const { status } = await refreshPremiumStatus();
      await writeCache(status);
      return status;
    } finally {
      inflightForce = null;
    }
  })();
  return inflightForce;
}

export interface UsePremiumResult {
  status: PremiumStatus | null;
  loading: boolean;
  error: string | null;
  isPremium: boolean;
  isStale: boolean;
  isExpired: boolean;
  clockSuspicious: boolean;
  refresh: () => Promise<void>;
  forceRefresh: () => Promise<void>;
  assertPremiumFresh: (opts?: { maxAgeMs?: number }) => Promise<PremiumStatus>;
}

export function usePremium(): UsePremiumResult {
  const [cached, setCached] = useState<CachedStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const c = await readCache();
      if (cancelled) return;
      setCached(c);
      // Nobody signed in: there is nothing to ask the server, and the answer is "free".
      if (!(await getSessionToken())) { setLoading(false); return; }
      try {
        await dedupedFetch();
        if (cancelled) return;
        const c2 = await readCache();
        setCached(c2);
        setError(null);
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message || 'Could not reach server');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Reset immediately when the cache is cleared (e.g. on sign out), instead of
  // holding a stale premium status in memory until the app restarts.
  useEffect(() => subscribePremiumCache((c) => {
    setCached(c);
    setLoading(false);
  }), []);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      if (!(await getSessionToken())) return;
      await dedupedFetch();
      setCached(await readCache());
    } catch (e: any) {
      setError(e?.message || 'Failed to refresh');
    } finally {
      setLoading(false);
    }
  }, []);

  // Someone just signed in (for example after reinstalling the app): ask the server straight away,
  // so a returning subscriber sees Premium at once instead of after the next poll.
  useEffect(() => subscribeAuth(() => { if (getAuthUser()) void refresh(); }), [refresh]);

  // The moment someone signs in, ask the server whether that account is premium
  // (a reinstalled phone or a second device would otherwise keep showing "free").
  useEffect(() => {
    let last = getAuthUser()?.id ?? null;
    return subscribeAuth(() => {
      const now = getAuthUser()?.id ?? null;
      if (now === last) return;
      last = now;
      if (now) void refresh();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const forceRefresh = useCallback(async () => {
    try {
      setError(null);
      await dedupedForceRefresh();
      setCached(await readCache());
    } catch (e: any) {
      setError(e?.message || 'Failed to refresh');
    } finally {
      setLoading(false);
    }
  }, []);

  // assertPremiumFresh: use right before a critical premium write action.
  // Hits the server unless we have a very recent fresh cache.
  const assertPremiumFresh = useCallback(
    async (opts?: { maxAgeMs?: number }): Promise<PremiumStatus> => {
      const maxAge = opts?.maxAgeMs ?? 5 * 60 * 1000;
      const c = await readCache();
      if (c && !isClockSuspicious(c) && computeCacheAgeMs(c) < maxAge && c.status.premium) {
        return c.status;
      }
      const fresh = await dedupedFetch();
      setCached(await readCache());
      if (!fresh.premium) {
        const err: any = new Error('Premium subscription required');
        err.code = 'premium_required';
        err.status = fresh;
        throw err;
      }
      return fresh;
    },
    []
  );

  // Foreground poll
  useEffect(() => {
    intervalRef.current = setInterval(() => refresh(), FOREGROUND_POLL_MS);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [refresh]);

  // Refresh on app foreground if cache is stale or clock is suspicious
  useAppForeground(useCallback(() => {
    (async () => {
      const c = await readCache();
      if (!c || isClockSuspicious(c) || computeCacheAgeMs(c) > SOFT_REFRESH_MS) {
        refresh();
      }
    })();
  }, [refresh]));

  // Derived flags
  let isStale = true, isExpired = true, isPremium = false, clockSuspicious = false;
  if (cached) {
    clockSuspicious = isClockSuspicious(cached);
    const age = computeCacheAgeMs(cached);
    isStale   = age > SOFT_REFRESH_MS || clockSuspicious;
    isExpired = age > HARD_EXPIRY_MS  || clockSuspicious;
    isPremium = !clockSuspicious && age < OFFLINE_GRACE_MS && cached.status.premium === true;
  }

  return {
    status: cached?.status ?? null,
    loading,
    error,
    isStale,
    isExpired,
    isPremium,
    clockSuspicious,
    refresh,
    forceRefresh,
    assertPremiumFresh,
  };
}
