// Checklist ticks made by the reader. A note's checklist arrives with the author's ticks; a student's own
// taps are kept here, on the phone, and win over the published state. Keyed by note id and the item's position.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type State = { loaded: boolean; byNote: Record<string, Record<string, boolean>> };
const KEY = 'mednotes:ticks:v1';
let state: State = { loaded: false, byNote: {} };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
let loading: Promise<void> | null = null;

export function loadTicks() {
  if (state.loaded) return Promise.resolve();
  if (!loading) loading = AsyncStorage.getItem(KEY).then((raw) => {
    const p = raw ? JSON.parse(raw) : {}; set({ loaded: true, byNote: p && typeof p === 'object' && !Array.isArray(p) ? p : {} });
  }).catch(() => set({ loaded: true }));
  return loading;
}

export async function toggleTick(noteId: string, path: number[], current: boolean) {
  await loadTicks();
  const mine = { ...(state.byNote[noteId] ?? {}), [path.join('.')]: !current };
  set({ byNote: { ...state.byNote, [noteId]: mine } });
  await AsyncStorage.setItem(KEY, JSON.stringify(state.byNote)).catch(() => {});
}

export function useTicks(noteId?: string) {
  const s = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);
  useEffect(() => { void loadTicks(); }, []);
  const toggle = useCallback((path: number[], current: boolean) => { if (noteId) void toggleTick(noteId, path, current); }, [noteId]);
  return { ticks: (noteId && s.byNote[noteId]) || {}, toggle };
}
