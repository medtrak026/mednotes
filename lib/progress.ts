// Reading progress per note, saved on the device.
//  - "opened"   : any note you open is recorded (even at 0%), which feeds the Notes count in My Plan
//  - "progress" : the furthest point reached in the note, 0-100, never goes down
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ReadRecord = { openedAt: number; lastOpenedAt: number; progress: number };
type State = { loaded: boolean; records: Record<string, ReadRecord> };

const KEY = 'mednotes:progress:v1';
let state: State = { loaded: false, records: {} };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
let loading: Promise<void> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

export function loadProgress(): Promise<void> {
  if (state.loaded) return Promise.resolve();
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        const p = raw ? JSON.parse(raw) : {};
        set({ loaded: true, records: p && typeof p === 'object' && !Array.isArray(p) ? p : {} });
      })
      .catch(() => set({ loaded: true }));
  }
  return loading;
}

const writeNow = () => AsyncStorage.setItem(KEY, JSON.stringify(state.records)).catch(() => {});
export function flushProgress() {
  if (timer) { clearTimeout(timer); timer = null; }
  return writeNow();
}
const saveSoon = () => { if (timer) clearTimeout(timer); timer = setTimeout(() => { timer = null; void writeNow(); }, 500); };

export async function markOpened(id: string): Promise<void> {
  await loadProgress();
  const now = Date.now(), cur = state.records[id];
  set({ records: { ...state.records, [id]: cur ? { ...cur, lastOpenedAt: now } : { openedAt: now, lastOpenedAt: now, progress: 0 } } });
  await flushProgress();
}

// Removes one note from Reading (it comes back the next time the note is opened).
export async function removeProgress(id: string): Promise<void> {
  await loadProgress();
  const records = { ...state.records };
  delete records[id];
  set({ records });
  await flushProgress();
}

export async function clearProgress(): Promise<void> {
  await loadProgress();
  set({ records: {} });
  await flushProgress();
}

// Called while scrolling. Only ever raises the saved value.
export function updateProgress(id: string, pct: number) {
  const cur = state.records[id];
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  if (!state.loaded || !cur || p <= cur.progress) return;
  set({ records: { ...state.records, [id]: { ...cur, progress: p } } });
  saveSoon();
}

export function useProgress() {
  const s = useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => state, () => state,
  );
  useEffect(() => { void loadProgress(); }, []);
  return { loaded: s.loaded, records: s.records, progressOf: (id: string) => s.records[id]?.progress ?? 0 };
}
