// A flight of butterflies every few seconds. They never block touches.
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { onPlay, useCompanion } from '@/lib/companion';

const MIX = ['#38BDF8', '#A78BFA', '#F472B6', '#FBBF24', '#34D399', '#FB7185'];
const FLIGHT = 8000;

function Butterfly({ index, color, direction }: { index: number; color: string; direction: string }) {
  const { width, height } = useWindowDimensions();
  const [plan] = useState(() => {
    const right = direction === 'random' ? Math.random() < 0.5 : direction !== 'right';
    const from = height * (0.15 + Math.random() * 0.6);
    const slope = direction === 'diagonal' ? height * 0.3 : (Math.random() - 0.5) * 160;
    return { right, from, to: from + slope, size: 26 + Math.random() * 16, delay: index * 350, time: FLIGHT * (0.65 + Math.random() * 0.35) };
  });
  const p = useSharedValue(0), flap = useSharedValue(1);
  useEffect(() => {
    p.value = withDelay(plan.delay, withTiming(1, { duration: plan.time, easing: Easing.linear }));
    flap.value = withRepeat(withSequence(withTiming(0.2, { duration: 110 }), withTiming(1, { duration: 130 })), -1);
  }, []);
  const fly = useAnimatedStyle(() => ({
    transform: [
      { translateX: plan.right ? -60 + p.value * (width + 120) : width + 60 - p.value * (width + 120) },
      { translateY: plan.from + (plan.to - plan.from) * p.value + Math.sin(p.value * 18 + index) * 34 },
      { rotate: `${(plan.right ? 1 : -1) * (25 + Math.cos(p.value * 18 + index) * 18)}deg` },
    ],
  }));
  const wings = useAnimatedStyle(() => ({ transform: [{ scaleX: flap.value }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, fly]}>
      <Animated.View style={wings}>
        <Svg width={plan.size} height={plan.size} viewBox="0 0 40 40">
          <Path d="M20 19 C14 2 0 3 2 14 C3 22 12 23 20 21 C28 23 37 22 38 14 C40 3 26 2 20 19 Z" fill={color} />
          <Path d="M20 21 C10 21 5 30 10 35 C15 39 19 30 20 24 C21 30 25 39 30 35 C35 30 30 21 20 21 Z" fill={color} opacity={0.75} />
          <Circle cx={9} cy={12} r={2.5} fill="#FFFFFF" opacity={0.85} /><Circle cx={31} cy={12} r={2.5} fill="#FFFFFF" opacity={0.85} />
          <Path d="M20 13 V30 M20 14 L16 6 M20 14 L24 6" stroke="#1F2937" strokeWidth={2} strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

export function Butterflies() {
  const { fly } = useCompanion();
  const [wave, setWave] = useState(0);
  useEffect(() => {
    const launch = () => { if (AppState.currentState === 'active') setWave(Date.now()); };
    launch();
    const every = setInterval(launch, fly.every * 1000);
    const off = onPlay((a) => { if (a === 'butterflies') launch(); });
    return () => { clearInterval(every); off(); };
  }, [fly.every, fly.count, fly.color, fly.direction]);
  useEffect(() => {
    if (!wave) return;
    const done = setTimeout(() => setWave(0), FLIGHT + fly.count * 350);
    return () => clearTimeout(done);
  }, [wave]);
  if (!wave) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: fly.count }, (_, i) => (
        <Butterfly key={`${wave}-${i}`} index={i} direction={fly.direction} color={fly.color === 'mixed' ? MIX[i % MIX.length] : fly.color} />
      ))}
    </View>
  );
}
