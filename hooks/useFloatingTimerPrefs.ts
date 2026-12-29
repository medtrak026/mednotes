// hooks/useFloatingTimerPrefs.ts
// Persistent preferences for the movable Floating Timer inside Reader mode.

import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TimerAnimationMode =
  | 'pulse'
  | 'glow'
  | 'bounce'
  | 'spin'
  | 'shake'
  | 'sweep_h'
  | 'sweep_v'
  | 'rock_fall';

export type TimerShape =
  | 'pill'
  | 'circle'
  | 'pentagon'
  | 'hexagon'
  | 'nonagon'
  | 'oval'
  | 'moon'
  | 'star';

export type TimerSize = 'small' | 'medium' | 'large';

export interface FloatingTimerPrefs {
  enabled: boolean;
  movable: boolean;
  color: string;
  intervalMin: number;
  animation: TimerAnimationMode;
  shape: TimerShape;
  size: TimerSize;
}

export const FLOATER_COLORS = [
  '#3730A3', '#1D4ED8', '#0369A1', '#0E7490', '#0F766E',
  '#047857', '#15803D', '#4D7C0F', '#B45309', '#C2410C',
  '#EA580C', '#B91C1C', '#BE123C', '#BE185D', '#A21CAF',
  '#7E22CE', '#6D28D9', '#334155', '#5C3A21', '#0D9488',
];

export const TIMER_INTERVALS = [1, 5, 10, 15, 20, 30, 45, 60];

export const TIMER_ANIMATIONS: { id: TimerAnimationMode; label: string; description: string }[] = [
  { id: 'pulse', label: 'Pulse', description: 'Gentle scale heartbeat' },
  { id: 'glow', label: 'Glow', description: 'Soft luminous fade' },
  { id: 'bounce', label: 'Bounce', description: 'Playful upward hop' },
  { id: 'spin', label: 'Spin', description: 'Full smooth rotation' },
  { id: 'shake', label: 'Shake', description: 'Quick side wiggle' },
  { id: 'sweep_h', label: 'Horizontal Sweep', description: 'Glides to the opposite side and back' },
  { id: 'sweep_v', label: 'Vertical Sweep', description: 'Glides up and back down (or vice versa)' },
  { id: 'rock_fall', label: 'Rock Fall', description: 'Starts at top and tumbles down like a rock' },
];

export const TIMER_SHAPES: { id: TimerShape; label: string; description: string }[] = [
  { id: 'pill', label: 'Pill', description: 'Classic rounded badge (default)' },
  { id: 'circle', label: 'Circle', description: 'Clean round button' },
  { id: 'pentagon', label: 'Pentagon', description: 'Five-sided polygon' },
  { id: 'hexagon', label: 'Hexagon', description: 'Six-sided polygon' },
  { id: 'nonagon', label: 'Nonagon', description: 'Nine-sided polygon' },
  { id: 'oval', label: 'Oval', description: 'Wide smooth ellipse' },
  { id: 'moon', label: 'Half Moon', description: 'Crescent moon badge' },
  { id: 'star', label: 'Star', description: 'Five-pointed star' },
];

export const TIMER_SIZES: { id: TimerSize; label: string }[] = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];

const STORAGE_KEY = '@mednotes_floating_timer_prefs_v1';

export const DEFAULT_FLOATING_TIMER_PREFS: FloatingTimerPrefs = {
  enabled: true,
  movable: true,
  color: '#0F766E',
  intervalMin: 5,
  animation: 'pulse',
  shape: 'pill',
  size: 'small',
};

export function useFloatingTimerPrefs() {
  const [prefs, setPrefs] = useState<FloatingTimerPrefs>(DEFAULT_FLOATING_TIMER_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          try {
            setPrefs({ ...DEFAULT_FLOATING_TIMER_PREFS, ...JSON.parse(raw) });
          } catch {
            // ignore corrupted JSON
          }
        }
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const updatePrefs = useCallback((patch: Partial<FloatingTimerPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return { prefs, loaded, updatePrefs };
}
