// Tools page choices, held in one shared place so every change shows at once.
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'mednotes:toolPrefs:v1';
let state: Record<string, any> = {};
let started = false;
let chain: Promise<unknown> = Promise.resolve();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load() {
  if (started) return;
  started = true;
  chain = AsyncStorage.getItem(KEY)
    .then((raw) => { if (raw) { state = { ...JSON.parse(raw), ...state }; emit(); } })
    .catch(() => {});
}

export function setToolPrefs(patch: Record<string, unknown>) {
  load();
  state = { ...state, ...patch };
  emit();
  // Written after the first read, so saved choices are never overwritten by defaults.
  chain = chain.then(() => AsyncStorage.setItem(KEY, JSON.stringify(state))).catch(() => {});
}

export function useToolPrefs() {
  load();
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state);
}
