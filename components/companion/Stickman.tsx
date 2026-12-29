// Jointed stickman (elbows, knees, face) with its props. Runs on the UI thread.
import { useEffect, useRef } from 'react';
import Animated, { useAnimatedProps, useDerivedValue, useFrameCallback, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { pose } from './poses';

const APath = Animated.createAnimatedComponent(Path);
const ACircle = Animated.createAnimatedComponent(Circle);
const CLOSED = ['sleep', 'table', 'meditate'];

export function Stickman({ action, color, outline, height }: { action: string; color: string; outline: string; height: number }) {
  const t = useSharedValue(0), name = useSharedValue(action), mix = useSharedValue(1), from = useSharedValue(pose(action, 0));
  const prev = useRef(action);
  useFrameCallback((f) => { t.value = f.timeSinceFirstFrame / 1000; });
  useEffect(() => {
    from.value = pose(prev.current, t.value);
    prev.current = action;
    name.value = action;
    mix.value = 0;
    mix.value = withTiming(1, { duration: 240 });
  }, [action]);

  // Joint positions for this frame.
  const j = useDerivedValue(() => {
    const to = pose(name.value, t.value);
    const p = to.map((v, i) => from.value[i] + (v - from.value[i]) * mix.value);
    const at = (o: number[], deg: number, len: number) => [o[0] + Math.sin(deg * Math.PI / 180) * len, o[1] + Math.cos(deg * Math.PI / 180) * len];
    const hip = [p[0], p[1]];
    const neck = at(hip, 180 - p[2], 23), head = at(neck, 180 - p[2], 12), sh = at(hip, 180 - p[2], 20);
    const e1 = at(sh, p[3], 12), h1 = at(e1, p[4], 12), e2 = at(sh, p[5], 12), h2 = at(e2, p[6], 12);
    const k1 = at(hip, p[7], 17), f1 = at(k1, p[8], 17), k2 = at(hip, p[9], 17), f2 = at(k2, p[10], 17);
    return { hip, neck, head, sh, e1, h1, e2, h2, k1, f1, k2, f2 };
  });

  const body = useAnimatedProps(() => {
    const q = j.value;
    const line = (...pts: number[][]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
    return { d: line(q.neck, q.hip) + line(q.sh, q.e1, q.h1) + line(q.sh, q.e2, q.h2) + line(q.hip, q.k1, q.f1) + line(q.hip, q.k2, q.f2) };
  });
  const head = useAnimatedProps(() => ({ cx: j.value.head[0], cy: j.value.head[1] }));
  const face = useAnimatedProps(() => {
    const [x, y] = j.value.head;
    const shut = CLOSED.includes(name.value) || t.value % 3.4 < 0.13; // blink
    const eye = (dx: number) => (shut ? `M${x + dx - 1.6} ${y - 2} h3.2` : `M${x + dx} ${y - 3.2} v2.4`);
    const smile = name.value === 'fall' || name.value === 'ouch' ? `M${x + 1} ${y + 5} q3 -3 6 0` : `M${x + 1} ${y + 3.5} q3 3 6 0`;
    return { d: eye(1) + eye(6.5) + smile };
  });
  const pack = useAnimatedProps(() => {
    const [x, y] = j.value.sh;
    return { d: `M${x - 15} ${y - 4} h9 v19 h-9 Z` };
  });
  const flame = useAnimatedProps(() => {
    const [x, y] = j.value.sh;
    return { d: `M${x - 14} ${y + 16} L${x - 10.5} ${y + 30 + 7 * Math.sin(t.value * 40)} L${x - 7} ${y + 16} Z` };
  });
  const phone = useAnimatedProps(() => ({ d: `M${j.value.h2[0] - 2} ${j.value.h2[1] - 8} h6 v11 h-6 Z` }));

  return (
    <Svg width={height * 0.8} height={height} viewBox="0 0 80 100">
      {action === 'sit' ? <Path d="M14 96 Q14 74 36 75 Q56 76 57 96 Z" fill="#8A94A6" /> : null}
      {action === 'table' ? <Path d="M2 70 H78 M12 70 V96 M68 70 V96" stroke="#A16207" strokeWidth={5} strokeLinecap="round" /> : null}
      {action === 'jet' ? <><APath animatedProps={flame} fill="#F97316" /><APath animatedProps={pack} fill="#64748B" stroke={outline} strokeWidth={1.5} /></> : null}
      <APath animatedProps={body} stroke={outline} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <APath animatedProps={body} stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ACircle animatedProps={head} r={11} fill={color} stroke={outline} strokeWidth={1.8} />
      <APath animatedProps={face} stroke={outline} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      {action === 'phone' ? <APath animatedProps={phone} fill="#1E293B" stroke={outline} strokeWidth={1} /> : null}
      {action === 'sleep' || action === 'table' ? <SvgText x={28} y={46} fontSize={14} fontWeight="bold" fill={color}>z Z z</SvgText> : null}
      {action === 'sit' || action === 'scratch' ? <SvgText x={60} y={22} fontSize={20} fontWeight="bold" fill={color}>?</SvgText> : null}
    </Svg>
  );
}
