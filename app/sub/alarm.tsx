// app/sub/alarm.tsx
// Full-screen Alarm alert UI styled with the active Card Theme.
// Features a standalone animated ringing alarm icon (no badge circle),
// live clock, date, custom message, Skip button, and Dismiss button.

import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { useCardTheme } from '@/theme/cardThemes';

export default function AlarmScreen() {
  const router = useRouter();
  const { S } = useTheme();
  const { fontFamily } = S;
  const { cardTheme } = useCardTheme();
  const { title, message } = useLocalSearchParams<{ title?: string; message?: string }>();
  const close = () => { if (router.canGoBack()) router.back(); else router.replace('/'); };
  const [now, setNow] = useState(new Date());

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Continuous gentle ringing animation for the standalone alarm icon
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(shakeAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1.08, duration: 160, useNativeDriver: true }),
        ]),
        Animated.timing(shakeAnim, { toValue: -1, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -1, duration: 80, useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 160, useNativeDriver: true }),
        ]),
        Animated.delay(700),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [shakeAnim, scaleAnim]);

  const rotate = shakeAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-16deg', '16deg'],
  });

  const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateLabel = now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cardTheme.bg }} edges={['top', 'bottom']}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: 28, paddingVertical: 48 }}>
        {/* Standalone animated alarm clock icon (no circle badge) */}
        <View style={{ alignItems: 'center' }}>
          <Animated.View style={{ transform: [{ rotate }, { scale: scaleAnim }], marginBottom: 18 }}>
            <Ionicons name="alarm" size={76} color="#FFFFFF" />
          </Animated.View>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '800', letterSpacing: 1.5, fontFamily }}>
            {(title || 'MEDNOTES ALARM').toUpperCase()}
          </Text>
        </View>

        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontSize: 64, fontWeight: '900', letterSpacing: -2, fontVariant: ['tabular-nums'], fontFamily }}>
            {timeLabel}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 16, fontWeight: '600', marginTop: 4, fontFamily }}>
            {dateLabel}
          </Text>
          <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '700', textAlign: 'center', marginTop: 24, lineHeight: 24, paddingHorizontal: 16, fontFamily }}>
            {message || 'Time for your scheduled study session!'}
          </Text>
        </View>

        <View style={{ width: '100%', gap: 12 }}>
          <Pressable
            onPress={close}
            style={({ pressed }) => ({
              width: '100%',
              paddingVertical: 16,
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.35)',
              alignItems: 'center',
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800', fontFamily }}>
              Skip
            </Text>
          </Pressable>
          <Pressable
            onPress={close}
            style={({ pressed }) => ({
              width: '100%',
              paddingVertical: 16,
              borderRadius: 18,
              backgroundColor: '#FFFFFF',
              alignItems: 'center',
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ color: cardTheme.bg, fontSize: 16, fontWeight: '900', fontFamily }}>
              Dismiss
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
