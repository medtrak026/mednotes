// components/ui.tsx
// Reusable primitives used across screens.

import React from 'react';
import { View, Text, Pressable, type ViewStyle, type TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { useRouter } from 'expo-router';
import { ThemeButton, useSurface } from '@/components/Surface';

// ─── Toggle ─────────────────────────────────────────────────────────────────
export function Toggle({
  value,
  onChange,
  color,
  disabled,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  color?: string;
  disabled?: boolean;
}) {
  const { S } = useTheme();
  const { T } = S;
  const card = useSurface();
  const onCard = !color && !!card?.colored;
  const track = value ? (onCard ? '#FFFFFF' : color || T.accent) : (card ? card.chip : T.cardLight);
  // The knob has to contrast with the track: OLED's accent and the track on a coloured card are white.
  const knob = value && onCard ? card!.tint : value && !color && T.cardFill ? '#000000' : '#FFFFFF';
  return (
    <Pressable
      onPress={() => !disabled && onChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      hitSlop={8}
      style={{ width: 44, height: 26, borderRadius: 13, backgroundColor: track, justifyContent: 'center', paddingHorizontal: 3, opacity: disabled ? 0.4 : 1 }}
    >
      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: knob, alignSelf: value ? 'flex-end' : 'flex-start' }} />
    </Pressable>
  );
}

// ─── BackButton (used in sub-screens) ───────────────────────────────────────
export function BackButton({ label = 'Settings' }: { label?: string }) {
  const router = useRouter();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  return (
    <Pressable
      onPress={() => router.back()}
      style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}
    >
      <Ionicons name="chevron-back" size={18} color={T.accent} />
      <Text style={{ color: T.accent, fontWeight: '700', fontSize: 14, fontFamily }}>
        {' '}{label}
      </Text>
    </Pressable>
  );
}

// ─── Settings row: one per card, bare icon, as in Notify ─────────────────────
export function SettingsRow({
  icon, label, value, onPress, rightEl, badge, danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  rightEl?: React.ReactNode;
  /** Small text badge shown next to the label, e.g. "PRO" on locked rows. */
  badge?: string;
  danger?: boolean;
}) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const card = useSurface();
  const fg = card?.fg ?? T.text;
  const subFg = card?.subFg ?? T.muted;
  const Wrapper: any = onPress ? Pressable : View;

  return (
    <Wrapper
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      android_ripple={onPress ? { color: 'rgba(255,255,255,0.15)' } : undefined}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13 }}
    >
      <View style={{ width: 28, alignItems: 'center' }}>
        <Ionicons name={icon} size={21} color={danger ? (card?.colored ? '#FCA5A5' : '#EF4444') : fg} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: fg, fontFamily }}>{label}</Text>
          {badge ? (
            <View style={{ backgroundColor: '#F59E0B', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
              <Text style={{ fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 0.5, fontFamily }}>{badge}</Text>
            </View>
          ) : null}
        </View>
        {value ? <Text style={{ fontSize: 12, color: subFg, marginTop: 1, fontFamily }} numberOfLines={1}>{value}</Text> : null}
      </View>
      {rightEl ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={subFg} /> : null)}
    </Wrapper>
  );
}

// ─── Section header ─────────────────────────────────────────────────────────
export function SectionHeader({ children }: { children: string }) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  return (
    <Text
      style={{
        fontSize: 11,
        fontWeight: '700',
        color: T.muted,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        marginBottom: 8,
        marginTop: 8,
        fontFamily,
      }}
    >
      {children}
    </Text>
  );
}

// ─── Card with optional accent border ───────────────────────────────────────
export function Card({
  children,
  glow,
  style,
}: {
  children: React.ReactNode;
  glow?: boolean;
  style?: ViewStyle;
}) {
  const { S } = useTheme();
  return <View style={[glow ? S.cardGlow : S.card, style]}>{children}</View>;
}

// ─── Primary button ─────────────────────────────────────────────────────────
export function Button({ onPress, label, disabled, style, textStyle }: {
  onPress: () => void; label: string; disabled?: boolean; style?: ViewStyle; textStyle?: TextStyle;
}) {
  return (
    <ThemeButton label={label} onPress={onPress} disabled={disabled} style={[{ paddingVertical: 16 }, style]}
      textStyle={[{ fontSize: 15, letterSpacing: 0.5 }, textStyle]} />
  );
}
