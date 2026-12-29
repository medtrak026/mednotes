// components/FloatingTimer.tsx
// Draggable floating timer badge with independent color, drag locking,
// 8 shapes (pill, circle, pentagon, hexagon, nonagon, oval, moon, star),
// 3 sizes (small, medium, large), and 8 interval animations.

import { useEffect, useRef } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Polygon } from 'react-native-svg';
import { useTheme } from '@/theme/styles';
import type { FloatingTimerPrefs, TimerShape, TimerSize } from '@/hooks/useFloatingTimerPrefs';

function formatTimer(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function polygonPoints(sides: number, cx = 50, cy = 50, r = 47, rotateDeg = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = ((rotateDeg + (360 / sides) * i) * Math.PI) / 180;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function starPoints(cx = 50, cy = 50, outerR = 48, innerR = 23): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = ((-90 + i * 36) * Math.PI) / 180;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

const PENTAGON_PTS = polygonPoints(5);
const HEXAGON_PTS = polygonPoints(6, 50, 50, 47, 0);
const NONAGON_PTS = polygonPoints(9);
const STAR_PTS = starPoints();

const SIZE_SPEC: Record<TimerSize, { pillW: number; pillH: number; shapeBox: number; ovalW: number; ovalH: number; font: number }> = {
  small: { pillW: 68, pillH: 36, shapeBox: 64, ovalW: 80, ovalH: 48, font: 12 },
  medium: { pillW: 84, pillH: 44, shapeBox: 80, ovalW: 98, ovalH: 58, font: 14 },
  large: { pillW: 102, pillH: 52, shapeBox: 98, ovalW: 118, ovalH: 68, font: 16 },
};

function ShapeBackground({ shape, color, w, h }: { shape: TimerShape; color: string; w: number; h: number }) {
  if (shape === 'pentagon') {
    return (
      <Svg width={w} height={h} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Polygon points={PENTAGON_PTS} fill={color} />
      </Svg>
    );
  }
  if (shape === 'hexagon') {
    return (
      <Svg width={w} height={h} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Polygon points={HEXAGON_PTS} fill={color} />
      </Svg>
    );
  }
  if (shape === 'nonagon') {
    return (
      <Svg width={w} height={h} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Polygon points={NONAGON_PTS} fill={color} />
      </Svg>
    );
  }
  if (shape === 'star') {
    return (
      <Svg width={w} height={h} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Polygon points={STAR_PTS} fill={color} />
      </Svg>
    );
  }
  if (shape === 'moon') {
    return (
      <Svg width={w} height={h} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Path
          d="M50 4 A46 46 0 1 1 50 96 A34 46 0 1 1 50 4 Z"
          fill={color}
        />
      </Svg>
    );
  }
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: color,
          borderRadius: 999,
        },
      ]}
    />
  );
}

export function FloatingTimer({
  elapsedSec,
  prefs,
  triggerKey = 0,
}: {
  elapsedSec: number;
  prefs: FloatingTimerPrefs;
  /** Optional counter to force a preview animation (used in Settings). */
  triggerKey?: number;
}) {
  const { S } = useTheme();
  const { fontFamily } = S;
  const { width: winW, height: winH } = useWindowDimensions();

  const panX = useRef(new Animated.Value(0)).current;
  const panY = useRef(new Animated.Value(0)).current;
  const offsetX = useRef(0);
  const offsetY = useRef(0);

  const animScale = useRef(new Animated.Value(1)).current;
  const animOpacity = useRef(new Animated.Value(1)).current;
  const animTranslateX = useRef(new Animated.Value(0)).current;
  const animTranslateY = useRef(new Animated.Value(0)).current;
  const animRotate = useRef(new Animated.Value(0)).current;

  const movableRef = useRef(prefs.movable);
  movableRef.current = prefs.movable;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => movableRef.current,
      onMoveShouldSetPanResponder: (_e, g) =>
        movableRef.current && (Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2),
      onPanResponderGrant: () => {
        panX.stopAnimation();
        panY.stopAnimation();
      },
      onPanResponderMove: (_e, g) => {
        panX.setValue(offsetX.current + g.dx);
        panY.setValue(offsetY.current + g.dy);
      },
      onPanResponderRelease: (_e, g) => {
        offsetX.current += g.dx;
        offsetY.current += g.dy;
      },
      onPanResponderTerminate: (_e, g) => {
        offsetX.current += g.dx;
        offsetY.current += g.dy;
      },
    }),
  ).current;

  const spec = SIZE_SPEC[prefs.size] ?? SIZE_SPEC.small;
  const shape = prefs.shape ?? 'pill';
  const boxW = shape === 'pill' ? spec.pillW : shape === 'oval' ? spec.ovalW : spec.shapeBox;
  const boxH = shape === 'pill' ? spec.pillH : shape === 'oval' ? spec.ovalH : spec.shapeBox;
  const isTopAnchor = prefs.animation === 'rock_fall';

  const runAnimation = () => {
    animScale.setValue(1);
    animOpacity.setValue(1);
    animTranslateX.setValue(0);
    animTranslateY.setValue(0);
    animRotate.setValue(0);

    switch (prefs.animation) {
      case 'pulse':
        Animated.sequence([
          Animated.timing(animScale, { toValue: 1.25, duration: 220, useNativeDriver: true }),
          Animated.timing(animScale, { toValue: 1, duration: 220, useNativeDriver: true }),
          Animated.timing(animScale, { toValue: 1.15, duration: 180, useNativeDriver: true }),
          Animated.timing(animScale, { toValue: 1, duration: 180, useNativeDriver: true }),
        ]).start();
        break;
      case 'glow':
        Animated.sequence([
          Animated.timing(animOpacity, { toValue: 0.4, duration: 260, useNativeDriver: true }),
          Animated.timing(animOpacity, { toValue: 1, duration: 260, useNativeDriver: true }),
          Animated.timing(animOpacity, { toValue: 0.5, duration: 240, useNativeDriver: true }),
          Animated.timing(animOpacity, { toValue: 1, duration: 240, useNativeDriver: true }),
        ]).start();
        break;
      case 'bounce':
        Animated.sequence([
          Animated.timing(animTranslateY, { toValue: -18, duration: 180, useNativeDriver: true }),
          Animated.spring(animTranslateY, { toValue: 0, friction: 3, tension: 80, useNativeDriver: true }),
        ]).start();
        break;
      case 'spin':
        Animated.timing(animRotate, { toValue: 1, duration: 600, useNativeDriver: true }).start(() => {
          animRotate.setValue(0);
        });
        break;
      case 'shake':
        Animated.sequence([
          Animated.timing(animTranslateX, { toValue: -8, duration: 60, useNativeDriver: true }),
          Animated.timing(animTranslateX, { toValue: 8, duration: 60, useNativeDriver: true }),
          Animated.timing(animTranslateX, { toValue: -6, duration: 60, useNativeDriver: true }),
          Animated.timing(animTranslateX, { toValue: 6, duration: 60, useNativeDriver: true }),
          Animated.timing(animTranslateX, { toValue: 0, duration: 60, useNativeDriver: true }),
        ]).start();
        break;
      case 'sweep_h': {
        // Move to opposite side of screen and back
        const onRight = offsetX.current > -winW * 0.25;
        const delta = onRight ? -(winW - boxW - 44) : (winW - boxW - 44);
        Animated.sequence([
          Animated.timing(animTranslateX, {
            toValue: delta,
            duration: 550,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(animTranslateX, {
            toValue: 0,
            duration: 550,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start();
        break;
      }
      case 'sweep_v': {
        // Move vertically up (if at bottom) or down (if at top) and back
        const deltaY = isTopAnchor ? winH * 0.55 : -winH * 0.55;
        Animated.sequence([
          Animated.timing(animTranslateY, {
            toValue: deltaY,
            duration: 600,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(animTranslateY, {
            toValue: 0,
            duration: 600,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start();
        break;
      }
      case 'rock_fall': {
        // Tumble down like a rock bouncing on a rocky hill, then settle back at the top
        const drop = Math.max(260, winH * 0.62);
        Animated.sequence([
          Animated.parallel([
            Animated.timing(animTranslateY, { toValue: drop * 0.28, duration: 240, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            Animated.timing(animTranslateX, { toValue: -26, duration: 240, useNativeDriver: true }),
            Animated.timing(animRotate, { toValue: -0.35, duration: 240, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(animTranslateY, { toValue: drop * 0.21, duration: 130, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(animTranslateX, { toValue: -42, duration: 130, useNativeDriver: true }),
            Animated.timing(animRotate, { toValue: -0.6, duration: 130, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(animTranslateY, { toValue: drop * 0.6, duration: 250, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            Animated.timing(animTranslateX, { toValue: -12, duration: 250, useNativeDriver: true }),
            Animated.timing(animRotate, { toValue: -1.15, duration: 250, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(animTranslateY, { toValue: drop * 0.5, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(animTranslateX, { toValue: -28, duration: 120, useNativeDriver: true }),
            Animated.timing(animRotate, { toValue: -1.35, duration: 120, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(animTranslateY, { toValue: drop, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            Animated.timing(animTranslateX, { toValue: -8, duration: 260, useNativeDriver: true }),
            Animated.timing(animRotate, { toValue: -2.0, duration: 260, useNativeDriver: true }),
          ]),
          Animated.delay(350),
          Animated.parallel([
            Animated.timing(animTranslateY, { toValue: 0, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.timing(animTranslateX, { toValue: 0, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.timing(animRotate, { toValue: 0, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          ]),
        ]).start();
        break;
      }
    }
  };

  // Trigger animation whenever elapsedSec hits a multiple of intervalMin * 60
  useEffect(() => {
    const intervalSec = Math.max(60, prefs.intervalMin * 60);
    if (elapsedSec > 0 && elapsedSec % intervalSec === 0) {
      runAnimation();
    }
  }, [elapsedSec, prefs.intervalMin, prefs.animation]);

  // Trigger animation when user taps preview in Settings
  useEffect(() => {
    if (triggerKey > 0) runAnimation();
  }, [triggerKey]);

  if (!prefs.enabled) return null;

  const spinInterpolate = animRotate.interpolate({
    inputRange: [-2, 0, 1],
    outputRange: ['-720deg', '0deg', '360deg'],
  });

  return (
    <Animated.View
      renderToHardwareTextureAndroid
      {...panResponder.panHandlers}
      style={{
        position: 'absolute',
        right: 20,
        ...(isTopAnchor ? { top: 76 } : { bottom: 32 }),
        width: boxW,
        height: boxH,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: prefs.color,
        shadowOpacity: 0.45,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        opacity: animOpacity,
        transform: [
          { translateX: Animated.add(panX, animTranslateX) },
          { translateY: Animated.add(panY, animTranslateY) },
          { scale: animScale },
          { rotate: spinInterpolate },
        ],
      }}
    >
      <ShapeBackground shape={shape} color={prefs.color} w={boxW} h={boxH} />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{
          color: '#FFFFFF',
          fontSize: spec.font,
          fontWeight: '800',
          fontFamily,
          textAlign: 'center',
          paddingHorizontal: shape === 'moon' ? 10 : 6,
          paddingLeft: shape === 'moon' ? 18 : 6,
        }}
      >
        {formatTimer(elapsedSec)}
      </Text>
    </Animated.View>
  );
}
