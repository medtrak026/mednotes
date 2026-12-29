// The stickman's brain: a script is a list of steps (pose, how long, where to move).
import { useEffect, useRef, useState } from 'react';
import { AppState, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/theme/styles';
import { isLightHex } from '@/lib/palette';
import { onPlay, useCompanion } from '@/lib/companion';
import { Stickman } from './Stickman';

export type Tap = { x: number; y: number; at: number };
type Step = [action: string, ms: number, x?: number, y?: number];

const HEIGHT: Record<string, number> = { small: 62, medium: 80, large: 102 };
const PAUSE: Record<string, number> = { calm: 6000, normal: 3000, active: 1000 };
const HABITS: Record<string, string[]> = {
  playful: ['walk', 'walk', 'run', 'dance', 'wave', 'celebrate', 'jetpack', 'sit', 'phone'],
  curious: ['walk', 'walk', 'walk', 'scratch', 'kneel', 'sit', 'phone', 'wave', 'jetpack'],
  sleepy: ['sleep', 'sleep', 'table', 'meditate', 'sit', 'stretch', 'walk'],
};

export function StickmanLayer({ tap }: { tap: Tap | null }) {
  const { stick } = useCompanion();
  const { S } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const h = HEIGHT[stick.size] ?? 80, w = h * 0.8;
  const floor = height - insets.bottom - 62 - h; // stands just above the tab bar
  const maxX = width - w - 6;

  const x = useSharedValue(-w), y = useSharedValue(floor), dir = useSharedValue(1);
  const pos = useRef(-w);
  const current = useRef('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [action, setAction] = useState('idle');
  const clamp = (v: number) => Math.max(6, Math.min(maxX, v));

  const run = (steps: Step[]) => {
    clearTimeout(timer.current);
    const [step, ...rest] = steps;
    if (!step) return idle();
    const [a, ms, tx, ty] = step;
    current.current = a;
    setAction(a);
    if (tx !== undefined) {
      if (Math.abs(tx - pos.current) > 2) dir.value = tx > pos.current ? 1 : -1;
      pos.current = tx;
      x.value = withTiming(tx, { duration: ms, easing: Easing.inOut(Easing.quad) });
    }
    y.value = withTiming(ty ?? floor, { duration: ty === undefined && a !== 'jet' ? Math.min(ms, 450) : ms, easing: a === 'fall' ? Easing.in(Easing.quad) : Easing.out(Easing.quad) });
    timer.current = setTimeout(() => run(rest), ms);
  };

  const script = (name: string, tx = clamp(Math.random() * maxX), ty = floor * 0.4): Step[] => {
    const travel = (speed: number) => Math.max(350, (Math.abs(tx - pos.current) / speed) * 1000);
    if (name === 'walk') return [['walk', travel(55), tx]];
    if (name === 'run') return [['run', travel(220), tx]];
    if (name === 'jetpack') return [['jet', 1100, tx, ty], ['jet', 900, tx, ty - 10], ['jet', 1100, tx], ['idle', 500]];
    if (name === 'sleep' || name === 'table') return [[name, 9000], ['stretch', 1800]];
    if (name === 'meditate' || name === 'sit' || name === 'phone') return [[name, 6000]];
    return [[name, 2600]];
  };

  const idle = () => {
    current.current = 'idle';
    setAction('idle');
    timer.current = setTimeout(() => {
      if (AppState.currentState !== 'active') return idle();
      const list = HABITS[stick.personality] ?? HABITS.playful;
      run(script(list[Math.floor(Math.random() * list.length)]));
    }, PAUSE[stick.activity] ?? 3000);
  };

  // Entrance: runs in from a side. Restarts when its settings or the screen size change.
  useEffect(() => {
    const left = Math.random() < 0.5;
    pos.current = left ? -w : width;
    x.value = pos.current;
    y.value = floor;
    run([['run', 1100, clamp(width * (left ? 0.3 : 0.55))], ['wave', 1800]]);
    return () => clearTimeout(timer.current);
  }, [stick.size, stick.activity, stick.personality, width, floor]);

  useEffect(() => onPlay((a) => { if (a !== 'butterflies') run(script(a)); }));

  // Follows your finger: low taps it runs to; high taps it jumps, falls, then takes the jetpack.
  useEffect(() => {
    if (!tap || !stick.follow || ['jet', 'jump', 'fall'].includes(current.current)) return;
    const tx = clamp(tap.x - w / 2);
    const wake: Step[] = ['sleep', 'table'].includes(current.current) ? [['stretch', 900]] : [];
    const go: Step = ['run', Math.max(300, Math.abs(tx - pos.current) * 3.5), tx];
    if (tap.y > height * 0.55) run([...wake, go, ['reach', 2200]]);
    else {
      const ty = Math.max(insets.top, tap.y - h / 2);
      run([...wake, go, ['jump', 380, tx, floor - 90], ['fall', 320, tx], ['ouch', 900], ['scratch', 1100],
        ['jet', 1100, tx, ty], ['reach', 1500, tx, ty], ['jet', 1200, tx], ['idle', 400]]);
    }
  }, [tap?.at]);

  const box = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  const flip = useAnimatedStyle(() => ({ transform: [{ scaleX: dir.value }] }));
  const color = stick.color === 'theme' ? S.T.accent : stick.color;

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, box]}>
      <Animated.View style={flip}>
        <Stickman action={action} color={color} outline={isLightHex(color) ? '#0F172A' : '#FFFFFF'} height={h} />
      </Animated.View>
    </Animated.View>
  );
}
