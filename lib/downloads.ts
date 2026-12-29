// Notes downloaded to this phone: one JSON file each (app's private storage) plus a small index.
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import type { Node } from '@/components/NoteRenderer';

export type DownloadRecord = { version: number; sha256: string; sizeBytes: number; downloadedAt: number };
type State = { loaded: boolean; items: Record<string, DownloadRecord> };

const KEY = 'mednotes:downloads:v1';
const dir = () => `${FileSystem.documentDirectory}notes/`;
const file = (id: string) => `${dir()}${id}.json`;

let state: State = { loaded: false, items: {} };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
let loading: Promise<void> | null = null;

export function loadDownloads(): Promise<void> {
  if (state.loaded) return Promise.resolve();
  if (!loading) {
    loading = AsyncStorage.getItem(KEY).then((raw) => {
      const p = raw ? JSON.parse(raw) : {};
      set({ loaded: true, items: p && typeof p === 'object' && !Array.isArray(p) ? p : {} });
      void measureSizes();
    }).catch(() => set({ loaded: true }));
  }
  return loading;
}
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(state.items)).catch(() => {});

// The real size of a saved note in bytes (used by "Largest / Smallest first").
async function bytesOf(id: string, fallback: number): Promise<number> {
  try {
    const info = await FileSystem.getInfoAsync(file(id));
    return info.exists && typeof info.size === 'number' ? info.size : fallback;
  } catch { return fallback; }
}

// Notes saved by an earlier version stored a character count; replace it with the file's size once per start.
async function measureSizes() {
  const found = await Promise.all(Object.entries(state.items).map(async ([id, r]) => [id, await bytesOf(id, r.sizeBytes), r.downloadedAt] as const));
  const items = { ...state.items };
  let changed = false;
  for (const [id, sizeBytes, at] of found) {
    // A note downloaded again while we were measuring keeps its newer record.
    if (items[id]?.downloadedAt === at && items[id].sizeBytes !== sizeBytes) { items[id] = { ...items[id], sizeBytes }; changed = true; }
  }
  if (changed) { set({ items }); await persist(); }
}

// Writes to a temp file first so an interrupted save can never leave a half-written note.
export async function saveDownloaded(id: string, text: string, rec: Omit<DownloadRecord, 'downloadedAt'>) {
  await loadDownloads();
  const info = await FileSystem.getInfoAsync(dir());
  if (!info.exists) await FileSystem.makeDirectoryAsync(dir(), { intermediates: true });
  await FileSystem.writeAsStringAsync(`${file(id)}.tmp`, text);
  await FileSystem.deleteAsync(file(id), { idempotent: true });
  await FileSystem.moveAsync({ from: `${file(id)}.tmp`, to: file(id) });
  const sizeBytes = await bytesOf(id, rec.sizeBytes);
  set({ items: { ...state.items, [id]: { ...rec, sizeBytes, downloadedAt: Date.now() } } });
  await persist();
}

export async function readDownloaded(id: string): Promise<{ doc: { content: Node[] }; version: number } | null> {
  try {
    const info = await FileSystem.getInfoAsync(file(id));
    if (!info.exists) return null;
    const parsed = JSON.parse(await FileSystem.readAsStringAsync(file(id)));
    return parsed?.doc?.type === 'doc' && Array.isArray(parsed.doc.content) ? { doc: parsed.doc, version: parsed.version ?? 0 } : null;
  } catch { return null; }
}

export async function clearAllDownloads() {          // e.g. when an account is deleted
  await FileSystem.deleteAsync(dir(), { idempotent: true });
  set({ items: {} }); await persist();
}

export function useDownloads() {
  const s = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);
  useEffect(() => { void loadDownloads(); }, []);
  return { loaded: s.loaded, items: s.items };
}
