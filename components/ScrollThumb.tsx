// A vertical ScrollView with a slim scroll thumb on the right edge.
// - Appears while scrolling, fades out ~1.2s after you stop.
// - Press and hold the thumb, then drag up/down to jump through the note.
import { useRef, useState, type ReactNode } from 'react';
import {
  Animated, PanResponder, ScrollView, View,
  type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewStyle,
} from 'react-native';

const PAD = 6;        // gap above/below the track
const MIN_THUMB = 48; // shortest the thumb gets on very long notes
const HIT_W = 32;     // touch width (the visible bar is slimmer)

export function ScrollThumb({
  color, contentContainerStyle, children,
}: { color: string; contentContainerStyle?: StyleProp<ViewStyle>; children: ReactNode }) {
  const scrollRef = useRef<ScrollView>(null);
  const [m, setM] = useState({ content: 0, layout: 0 });
  const mRef = useRef(m); mRef.current = m;

  const opacity = useRef(new Animated.Value(0)).current;
  const thumbY = useRef(new Animated.Value(PAD)).current;
  const [touchable, setTouchable] = useState(false);
  const shown = useRef(false);
  const dragging = useRef(false);
  const curY = useRef(PAD);
  const startY = useRef(PAD);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const thumbH = () => {
    const h = (mRef.current.layout / Math.max(1, mRef.current.content)) * mRef.current.layout;
    return Number.isFinite(h) ? Math.max(MIN_THUMB, h) : MIN_THUMB;
  };
  const travel = () => Math.max(1, mRef.current.layout - 2 * PAD - thumbH());
  const clamp = (y: number) => Math.min(PAD + travel(), Math.max(PAD, y));

  function show() {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (shown.current) return;
    shown.current = true; setTouchable(true);
    Animated.timing(opacity, { toValue: 1, duration: 120, useNativeDriver: false }).start();
  }
  function scheduleHide() {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (dragging.current) return;
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: false }).start(({ finished }) => {
        if (finished) { shown.current = false; setTouchable(false); }
      });
    }, 1200);
  }

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const { content, layout } = mRef.current;
    const max = content - layout;
    if (max <= 1) return;
    const y = clamp(PAD + (e.nativeEvent.contentOffset.y / max) * travel());
    curY.current = y; thumbY.setValue(y);
    if (!dragging.current) { show(); scheduleHide(); }
  }

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { dragging.current = true; startY.current = curY.current; show(); },
    onPanResponderMove: (_, g) => {
      const y = clamp(startY.current + g.dy);
      const ratio = (y - PAD) / travel();
      curY.current = y; thumbY.setValue(y);
      scrollRef.current?.scrollTo({ y: ratio * (mRef.current.content - mRef.current.layout), animated: false });
    },
    onPanResponderRelease: () => { dragging.current = false; scheduleHide(); },
    onPanResponderTerminate: () => { dragging.current = false; scheduleHide(); },
  })).current;

  const needed = m.content - m.layout > 1;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollRef}
        onScroll={onScroll} scrollEventThrottle={16}
        onLayout={(e) => { const h = e.nativeEvent.layout.height; setM((p) => ({ ...p, layout: h })); }}
        onContentSizeChange={(_, h) => setM((p) => ({ ...p, content: h }))}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}
      >
        {children}
      </ScrollView>
      {needed ? (
        <Animated.View
          {...pan.panHandlers}
          pointerEvents={touchable ? 'auto' : 'none'}
          style={{ position: 'absolute', right: 0, top: 0, width: HIT_W, height: thumbH(), opacity, transform: [{ translateY: thumbY }] }}
        >
          <View style={{ position: 'absolute', right: 4, top: 0, bottom: 0, width: 6, borderRadius: 3, backgroundColor: color, opacity: 0.75 }} />
        </Animated.View>
      ) : null}
    </View>
  );
}
