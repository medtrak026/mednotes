// components/ui.tsx
// Reusable primitives used across screens.

import React from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { useRouter } from 'expo-router';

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
  const activeColor = color || T.accent;
  return (
    <Pressable
      onPress={() => !disabled && onChange(!value)}
      disabled={disabled}
      style={{
        width: 44,
        height: 26,
        borderRadius: 13,
        backgroundColor: value ? activeColor : T.cardLight,
        justifyContent: 'center',
        paddingHorizontal: 3,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: '#fff',
          alignSelf: value ? 'flex-end' : 'flex-start',
        }}
      />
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

// ─── Settings row with iOS-style inset separator ────────────────────────────
export function SettingsRow({
  icon,
  iconColor,
  label,
  value,
  onPress,
  danger,
  rightEl,
  last,
  badge,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
  rightEl?: React.ReactNode;
  last?: boolean;
  /** Small text badge shown next to the label, e.g. "PRO" on locked rows. */
  badge?: string;
}) {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const tint = iconColor || T.accent;
  const INSET = 48; // matches the iOS Settings pattern from the prototype

  // Bare icons are the default across every theme. A theme has to explicitly
  // ask for 'boxed' to get the tinted rounded square back. The 34px slot is
  // kept either way so label insets and divider alignment never shift.
  const plainIcons = T.iconChrome !== 'boxed';

  const Wrapper: any = onPress ? Pressable : View;

  return (
    <Wrapper
      onPress={onPress}
      android_ripple={onPress ? { color: T.cardLight } : undefined}
      style={{ position: 'relative', flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 13, paddingBottom: 13 }}
    >
      {plainIcons ? (
        <View style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={21} color={danger ? '#EF4444' : T.text} />
        </View>
      ) : (
        <View
          style={{
            width: 34, height: 34, borderRadius: 9,
            backgroundColor: tint + '24',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Ionicons name={icon} size={18} color={tint} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: danger ? '#EF4444' : T.text, fontFamily }}>
            {label}
          </Text>
          {badge ? (
            <View style={{ backgroundColor: '#F59E0B', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
              <Text style={{ fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 0.5, fontFamily }}>{badge}</Text>
            </View>
          ) : null}
        </View>
        {value ? (
          <Text style={{ fontSize: 12, color: T.muted, marginTop: 1, fontFamily }} numberOfLines={1}>{value}</Text>
        ) : null}
      </View>
      {rightEl ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={T.muted} /> : null)}
      {!last && (
        <View
          style={{
            position: 'absolute', bottom: 0,
            left: INSET, right: 0,
            height: StyleSheet.hairlineWidth,
            backgroundColor: T.border,
          }}
        />
      )}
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
export function Button({
  onPress,
  label,
  color,
  disabled,
  style,
  textStyle,
}: {
  onPress: () => void;
  label: string;
  color?: string;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}) {
  const { S } = useTheme();
  const { T } = S;
  // Text colour on the accent background. When the button uses the default
  // accent (no custom colour), use the theme's onAccent, which is a DARK colour
  // on light-accent themes (charcoal, grey) so the label stays readable, and
  // falls back to white on dark themes. This mirrors the Add Medication
  // "Continue" button. A custom-coloured button (e.g. a red action) keeps white,
  // since onAccent is calibrated for the accent, not an arbitrary colour.
  const labelColor = color ? '#fff' : (T.onAccent ?? '#fff');
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        S.btn(color),
        // Match Continue: taller tap target, dim when disabled, subtle press.
        { paddingVertical: 16 },
        disabled ? { opacity: 0.6 } : pressed ? { opacity: 0.85 } : null,
        style,
      ]}
    >
      <Text
        style={[
          { color: labelColor, fontWeight: '800', fontSize: 15, fontFamily: S.fontFamily, letterSpacing: 0.5 },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
