// What the server says exists: which notes have content, their version, size and whether they are free.
// Cached on the phone so lists still work offline. Refreshed on app start and when the app comes back.
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchManifest, type NoteManifestEntry } from '@/services/api';

type State = { loaded: boolean; notes: Record<string, NoteManifestEntry> | null; etag: string | null };
const KEY = 'mednotes:manifest:v1';
let state: State = { loaded: false, notes: null, etag: null };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
let lastTry = 0;

async function loadCache() {
  if (state.loaded) return;
  try {
    const raw = await AsyncStorage.getItem(KEY); const p = raw ? JSON.parse(raw) : null;
    set({ loaded: true, notes: p?.notes ?? null, etag: p?.etag ?? null });
  } catch { set({ loaded: true }); }
}

export async function refreshManifest(force = false) {
  await loadCache();
  if (!force && Date.now() - lastTry < 60_000) return;     // not more than once a minute
  lastTry = Date.now();
  try {
    const r = await fetchManifest(state.etag);
    if (r.notModified) return;
    set({ notes: r.notes, etag: r.etag });
    await AsyncStorage.setItem(KEY, JSON.stringify({ notes: r.notes, etag: r.etag })).catch(() => {});
  } catch { /* offline: keep the cached copy */ }
}

export function useManifest() {
  const s = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);
  useEffect(() => { void refreshManifest(); }, []);
  return { loaded: s.loaded, notes: s.notes };
}
