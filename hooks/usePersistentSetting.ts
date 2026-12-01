// hooks/usePersistentSetting.ts
//
// React hook that persists a single setting to AsyncStorage.
// Usage:
//   const [theme, setTheme] = usePersistentSetting<ThemeId>('themeId', 'midnight');
//
// Returns the current value, a setter that persists changes,
// and a `loaded` flag so callers can render a placeholder until storage is read.

import { useEffect, useState, useCallback, useRef } from 'react';
// Clinical data is encrypted at rest. secureStorage exposes the same
// getItem/setItem/removeItem/multiSet/multiGet surface as AsyncStorage, so it
// is aliased here and every call site below is unchanged. See
// lib/secureStorage.ts for the scheme and the lazy migration behaviour.
import { secureStorage as AsyncStorage } from '@/lib/secureStorage';

const PREFIX = 'mednotes:';

// In-memory copy of every setting that has been read or written this session. A screen that
// mounts later (e.g. the note reader) starts with the REAL saved value on its very first render
// instead of the default + an async read, which is what made the reader flash.
const memCache = new Map<string, unknown>();

// Module-level subscribers keyed by storage key. Every hook instance for the
// same key registers here, so when ANY instance updates the value, all the
// others update their in-memory state immediately. Without this, two screens
// using the same setting (e.g. the Notifications toggle screen and the
// always-mounted notification scheduler) would drift: one writes a new value
// while the other keeps a stale copy until the app is relaunched. That would
// make a toggle appear not to take effect (e.g. enabling pre-dose wouldn't
// reschedule until next launch).
const keyListeners: Record<string, Set<(v: unknown) => void>> = {};

function subscribeKey(key: string, fn: (v: unknown) => void): () => void {
  (keyListeners[key] ||= new Set()).add(fn);
  return () => { keyListeners[key]?.delete(fn); };
}

function broadcastKey(key: string, value: unknown, exclude: (v: unknown) => void): void {
  keyListeners[key]?.forEach((fn) => { if (fn !== exclude) fn(value); });
}

export function usePersistentSetting<T>(
  key: string,
  fallback: T
): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const fullKey = PREFIX + key;
  const [value, setValue] = useState<T>(() => (memCache.has(fullKey) ? (memCache.get(fullKey) as T) : fallback));
  const [loaded, setLoaded] = useState(() => memCache.has(fullKey));
  const isMounted = useRef(true);

  // Always-current value, so `update` can resolve a functional update without
  // doing the work inside setState's updater (which must stay pure).
  const valueRef = useRef(value);
  valueRef.current = value;

  // Set the moment the user (or app) writes a value through `update`. The
  // initial AsyncStorage read is asynchronous; if the user taps a new value
  // BEFORE that read resolves, the read must NOT overwrite their choice with the
  // stale stored value. Without this guard, a fast tap on a freshly mounted
  // screen (e.g. picking a theme right away on a fast phone) could be silently
  // reverted, forcing a second tap. This makes the first tap always stick.
  const dirtyRef = useRef(false);

  // Stable reference to THIS instance's listener so we can exclude it from our
  // own broadcasts (it already has the value via setValue below).
  const listenerRef = useRef<(v: unknown) => void>(() => {});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (memCache.has(fullKey)) return; // already known this session: no storage round-trip
      try {
        const raw = await AsyncStorage.getItem(fullKey);
        if (cancelled || !isMounted.current) return;
        // If the user already wrote a value while this read was in flight, do
        // not overwrite it with the stale stored value.
        if (!dirtyRef.current) {
          let v: T = fallback;
          if (raw != null) { try { v = JSON.parse(raw) as T; } catch { /* fall back */ } }
          memCache.set(fullKey, v);
          if (raw != null) setValue(v);
        }
      } finally {
        if (!cancelled && isMounted.current) setLoaded(true);
      }
    })();

    // Stay in sync with other instances of the same key. When another instance
    // broadcasts a new value we update our local state only (no re-persist, no
    // re-broadcast). The writer already persisted it.
    const listener = (v: unknown) => {
      // A value pushed from another instance is authoritative; mark dirty so a
      // still-pending initial read on this instance cannot overwrite it.
      dirtyRef.current = true;
      memCache.set(fullKey, v);
      if (isMounted.current) setValue(v as T);
    };
    listenerRef.current = listener;
    const unsub = subscribeKey(fullKey, listener);

    return () => { cancelled = true; unsub(); };
  }, [fullKey]);

  useEffect(() => () => { isMounted.current = false; }, []);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === 'function'
        ? (next as (p: T) => T)(valueRef.current)
        : next;
      dirtyRef.current = true;
      memCache.set(fullKey, resolved);
      valueRef.current = resolved;
      setValue(resolved);
      AsyncStorage.setItem(fullKey, JSON.stringify(resolved)).catch(() => { /* non-fatal */ });
      // Push to every OTHER instance of this key so the whole app reacts
      // immediately, excluding ourselves since we already called setValue above.
      broadcastKey(fullKey, resolved, listenerRef.current);
    },
    [fullKey]
  );

  return [value, update, loaded];
}
