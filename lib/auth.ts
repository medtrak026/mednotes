// lib/auth.ts
//
// Module-level auth store, the single source of truth for the signed-in user.
//
// WHY THIS EXISTS:
//   useAuth previously held the user in local React useState. That meant every
//   screen calling useAuth() got its OWN independent copy of the state. Signing
//   in on the paywall screen called setUser on the paywall's copy only, so the
//   already-mounted Settings tab never found out, its account row, delete row,
//   and premium tile stayed stuck on the signed-out state. Pushed screens (like
//   the profile screen) appeared to work only because they re-mount on
//   navigation and re-read the cached user on mount.
//
//   This store mirrors the lib/profile.ts pattern: one module-level value, a set
//   of subscribers, and a notify() call on every change. All useAuth() consumers
//   subscribe to it, so a sign-in (or sign-out) anywhere updates every mounted
//   screen at once.

import * as SecureStore from 'expo-secure-store';
import { getSessionToken } from '@/services/api';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
}

const USER_CACHE_KEY = 'mednotes.auth.user';

let current: AuthUser | null = null;
let loaded = false;
const subs = new Set<() => void>();

function notify() {
  for (const s of subs) s();
}

export function getAuthUser(): AuthUser | null {
  return current;
}

export function isAuthLoaded(): boolean {
  return loaded;
}

export function subscribeAuth(fn: () => void): () => void {
  subs.add(fn);
  return () => subs.delete(fn);
}

/**
 * Load the cached user on cold start. We only treat the user as signed in if a
 * session token is present, the cached user object alone is not authoritative.
 * Idempotent: safe to call from every screen's mount effect; only the first
 * call does work.
 */
export async function hydrateAuth(): Promise<void> {
  if (loaded) return;
  try {
    const token = await getSessionToken();
    if (token) {
      const cached = await SecureStore.getItemAsync(USER_CACHE_KEY);
      if (cached) {
        try { current = JSON.parse(cached) as AuthUser; } catch { /* ignore */ }
      }
    }
  } catch { /* ignore */ }
  loaded = true;
  notify();
}

/**
 * Set (or clear) the signed-in user and persist the cache. Passing null clears
 * the cached user. Notifies all subscribers so every mounted screen re-renders.
 */
export async function setAuthUser(u: AuthUser | null): Promise<void> {
  current = u;
  try {
    if (u) await SecureStore.setItemAsync(USER_CACHE_KEY, JSON.stringify(u));
    else await SecureStore.deleteItemAsync(USER_CACHE_KEY);
  } catch { /* ignore */ }
  notify();
}
