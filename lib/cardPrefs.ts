// Sort, card style and card colour choices. Held in one shared store (every screen updates at once)
// and saved on the phone, so they are still there after the app is closed and opened again.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATEGORIES } from '@/lib/catalog';
import { SOLID_COLORS } from '@/lib/palette';
import { isCardDesign, type CardDesignId } from '@/components/CardDesignBg';

export type SortMode = 'default' | 'az' | 'za' | 'largest' | 'smallest' | 'random';
export type PageSort = { mode: SortMode; seed: number };
export type CardStyle = 'solid' | 'glow-left' | 'glow-right' | CardDesignId;
export type ColorMode = 'random' | 'same' | 'custom';

export type CardPrefs = {
  loaded: boolean;
  sorts: Record<string, PageSort>;       // one saved sort per page
  cardStyle: CardStyle;
  colorMode: ColorMode;
  sameColor: string;
  customColors: Record<string, string>;  // Home tile id -> colour
  randomColors: Record<string, string>;
};

const KEY = 'mednotes:cardPrefs:v1';
export const DEFAULT_SORT: PageSort = { mode: 'default', seed: 0 };
let state: CardPrefs = {
  loaded: false, sorts: {}, cardStyle: 'solid', colorMode: 'custom', sameColor: '#1D4ED8', customColors: {}, randomColors: {},
};
const listeners = new Set<() => void>();
const set = (next: Partial<CardPrefs>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
let loading: Promise<void> | null = null;
let writes: Promise<unknown> = Promise.resolve();

const isObject = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v);

// Only keeps values we understand, so a damaged or old save can never break a screen.
function clean(raw: unknown): Partial<CardPrefs> {
  if (!isObject(raw)) return {};
  const out: Partial<CardPrefs> = {};
  if (isObject(raw.sorts)) out.sorts = raw.sorts as Record<string, PageSort>;
  if (['solid', 'glow-left', 'glow-right'].includes(raw.cardStyle) || isCardDesign(raw.cardStyle)) out.cardStyle = raw.cardStyle;
  if (['random', 'same', 'custom'].includes(raw.colorMode)) out.colorMode = raw.colorMode;
  if (typeof raw.sameColor === 'string') out.sameColor = raw.sameColor;
  if (isObject(raw.customColors)) out.customColors = raw.customColors;
  if (isObject(raw.randomColors)) out.randomColors = raw.randomColors;
  return out;
}

export function loadCardPrefs(): Promise<void> {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => set({ ...clean(raw ? JSON.parse(raw) : null), loaded: true }))
      .catch(() => set({ loaded: true }));
  }
  return loading;
}

function update(patch: Partial<CardPrefs>) {
  set(patch);
  // Written after the first read, in order, so a saved choice is never overwritten by defaults.
  writes = writes.then(loadCardPrefs).then(() => {
    const { loaded: _loaded, ...saved } = state;
    return AsyncStorage.setItem(KEY, JSON.stringify(saved));
  }).catch(() => {});
}

export function setSort(pageId: string, mode: SortMode) {
  const seed = mode === 'random' ? Math.floor(Math.random() * 1e9) + 1 : 0;   // picking Random again reshuffles
  update({ sorts: { ...state.sorts, [pageId]: { mode, seed } } });
}

export const setCardStyle = (cardStyle: CardStyle) => update({ cardStyle });

export function shuffleColors() {
  const pool = SOLID_COLORS.filter((c) => c.value !== 'theme').map((c) => c.value);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  update({ colorMode: 'random', randomColors: Object.fromEntries(CATEGORIES.map((c, i) => [c.id, pool[i % pool.length]])) });
}

export function setColorMode(colorMode: ColorMode) {
  if (colorMode === 'random' && Object.keys(state.randomColors).length === 0) shuffleColors();
  else update({ colorMode });
}
export const setSameColor = (sameColor: string) => update({ sameColor, colorMode: 'same' });
export const setCustomColor = (categoryId: string, color: string) =>
  update({ colorMode: 'custom', customColors: { ...state.customColors, [categoryId]: color } });

export function colorFor(prefs: CardPrefs, categoryId: string): string {
  const own = CATEGORIES.find((c) => c.id === categoryId)?.color ?? 'theme';
  if (prefs.colorMode === 'same') return prefs.sameColor;
  if (prefs.colorMode === 'random') return prefs.randomColors[categoryId] ?? own;
  return prefs.customColors[categoryId] ?? own;
}

const subscribe = (l: () => void) => { listeners.add(l); void loadCardPrefs(); return () => { listeners.delete(l); }; };
export const useCardPrefs = () => useSyncExternalStore(subscribe, () => state, () => state);
