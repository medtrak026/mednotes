// Wraps the whole app: watches taps without taking them, and draws the companions on top.
import { useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { usePathname } from 'expo-router';
import { useCompanion } from '@/lib/companion';
import { Butterflies } from './Butterflies';
import { StickmanLayer, type Tap } from './StickmanLayer';

export function CompanionLayer({ children }: { children: ReactNode }) {
  const { stick, fly } = useCompanion();
  const path = usePathname();
  const reading = path.startsWith('/note/');
  const alarm = path.startsWith('/sub/alarm');
  const start = useRef({ x: 0, y: 0 });
  const [tap, setTap] = useState<Tap | null>(null);
  const following = stick.enabled && stick.follow;
  return (
    <View style={{ flex: 1 }}
      onTouchStart={(e) => { start.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }; }}
      onTouchEnd={(e) => {
        const { pageX: x, pageY: y } = e.nativeEvent;
        // Only real taps: scrolling and dragging are ignored.
        if (following && Math.hypot(x - start.current.x, y - start.current.y) < 12) setTap({ x, y, at: Date.now() });
      }}>
      {children}
      {fly.enabled && !alarm && !(reading && fly.hideReading) ? <Butterflies /> : null}
      {stick.enabled && !alarm && !(reading && stick.hideReading) ? <StickmanLayer tap={tap} /> : null}
    </View>
  );
}
