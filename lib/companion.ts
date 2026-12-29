// Settings for the stickman and butterflies, saved on the phone, plus "do it now" commands.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const STICK_DEFAULT = { enabled: false, activity: 'normal', personality: 'playful', size: 'medium', color: 'theme', follow: true, hideReading: true };
export const FLY_DEFAULT = { enabled: false, count: 3, every: 30, direction: 'random', color: 'mixed', hideReading: true };
type State = { stick: typeof STICK_DEFAULT; fly: typeof FLY_DEFAULT };

const KEY = 'mednotes:companion:v1';
let state: State = { stick: STICK_DEFAULT, fly: FLY_DEFAULT };
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((raw) => {
    if (!raw) return;
    const v = JSON.parse(raw);
    state = { stick: { ...STICK_DEFAULT, ...v.stick }, fly: { ...FLY_DEFAULT, ...v.fly } };
    emit();
  }).catch(() => {});
}
function save(next: State) { state = next; emit(); AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); }
export const setStick = (p: Partial<State['stick']>) => save({ ...state, stick: { ...state.stick, ...p } });
export const setFly = (p: Partial<State['fly']>) => save({ ...state, fly: { ...state.fly, ...p } });
export const useCompanion = () => useSyncExternalStore(
  (l) => { listeners.add(l); load(); return () => { listeners.delete(l); }; }, () => state, () => state);

// Commands: 'wave', 'dance', 'jetpack', 'celebrate', 'butterflies'... e.g. play('celebrate') after a quiz.
const actions = new Set<(a: string) => void>();
export const play = (a: string) => actions.forEach((f) => f(a));
export const onPlay = (f: (a: string) => void) => { actions.add(f); return () => { actions.delete(f); }; };
