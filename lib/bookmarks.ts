// Bookmarked notes, saved on the device. Tiny store: screens subscribe with useBookmarks().
import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Bookmark = { id: string; title: string; addedAt: number };
type State = { loaded: boolean; items: Bookmark[] };

const KEY = 'mednotes:bookmarks:v1';
let state: State = { loaded: false, items: [] };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
let loading: Promise<void> | null = null;

export function loadBookmarks(): Promise<void> {
  if (state.loaded) return Promise.resolve();
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        const parsed = raw ? JSON.parse(raw) : [];
        set({ loaded: true, items: Array.isArray(parsed) ? parsed.filter((b) => b && typeof b.id === 'string') : [] });
      })
      .catch(() => set({ loaded: true }));
  }
  return loading;
}

const save = () => AsyncStorage.setItem(KEY, JSON.stringify(state.items)).catch(() => {});

export async function toggleBookmark(id: string, title: string): Promise<boolean> {
  await loadBookmarks();
  const exists = state.items.some((b) => b.id === id);
  set({ items: exists ? state.items.filter((b) => b.id !== id) : [{ id, title, addedAt: Date.now() }, ...state.items] });
  await save();
  return !exists;
}

export function useBookmarks() {
  const s = useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => state, () => state,
  );
  useEffect(() => { void loadBookmarks(); }, []);
  return { loaded: s.loaded, items: s.items, isBookmarked: (id: string) => s.items.some((b) => b.id === id), toggle: toggleBookmark };
}
