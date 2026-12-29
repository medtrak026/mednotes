// The card mode picked on the App Theme screen, shared by every screen and saved on the phone.
// Dark Mode OLED has its own look and ignores it.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeCardMode = 'solid' | 'solid_glow' | 'left_glow' | 'right_glow' | 'plain';

export const THEME_CARD_MODES: { id: ThemeCardMode; label: string; description: string }[] = [
  { id: 'solid', label: 'Solid', description: 'Classic solid cards (default)' },
  { id: 'solid_glow', label: 'Solid glow', description: 'White glowing edge around every card' },
  { id: 'left_glow', label: 'Left glow', description: 'Theme color gradient glowing from the left' },
  { id: 'right_glow', label: 'Right glow', description: 'Theme color gradient glowing from the right' },
  { id: 'plain', label: 'Plain', description: 'Solid cards, with soft theme-tinted settings cards' },
];

const KEY = '@mednotes_theme_card_mode_v1';
let state: { mode: ThemeCardMode; loaded: boolean } = { mode: 'solid', loaded: false };
const listeners = new Set<() => void>();
const set = (next: Partial<typeof state>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
let loading: Promise<void> | null = null;

function load() {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        // 'default' is what the previous build called the soft cards.
        const known = THEME_CARD_MODES.find((m) => m.id === (raw === 'default' ? 'plain' : raw));
        set({ mode: known ? known.id : state.mode, loaded: true });
      })
      .catch(() => set({ loaded: true }));
  }
  return loading;
}

export function setThemeCardMode(mode: ThemeCardMode) {
  set({ mode });
  AsyncStorage.setItem(KEY, mode).catch(() => {});
}

const subscribe = (l: () => void) => { listeners.add(l); void load(); return () => { listeners.delete(l); }; };
export const useThemeMode = () => useSyncExternalStore(subscribe, () => state, () => state);
