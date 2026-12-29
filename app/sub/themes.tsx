// app/sub/themes.tsx
// App Theme picker.
//
// v17 layout: 2-column grid of tiles. Each tile = a 56px preview band of the
// theme's bg with three colored circles (accent, card, accentLight), under
// it a strip showing the theme label + ✓ when active. Active tiles get a
// 2px accent border, others a 1px subtle border.

import { useState } from 'react';
import { Modal, View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { THEME_CARD_MODES, setThemeCardMode, useThemeMode } from '@/hooks/useThemeMode';
import { THEMES, type ThemeId } from '@/theme/themes';
import { usePremiumGate } from '@/hooks/usePremiumGate';

export default function ThemesScreen() {
  const router = useRouter();
  const { S, themeId, setThemeId } = useTheme();
  const { T, fontFamily } = S;
  const { isPremium, openPaywall } = usePremiumGate();
  const { mode } = useThemeMode();
  const [modeOpen, setModeOpen] = useState(false);

  // Tapping a premium theme when not subscribed opens the paywall and does
  // NOT apply the theme. Free themes apply immediately.
  function handleSelect(id: ThemeId, locked: boolean) {
    if (locked) {
      openPaywall();
      return;
    }
    setThemeId(id);
  }

  // Two columns by computing a half-screen tile width manually so each
  // theme tile can render its preview band correctly.
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <BackButton />
          {/* Dark Mode OLED has its own look, so there is no mode to choose. */}
          {T.cardFill ? null : (
            <Pressable onPress={() => setModeOpen(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Mode"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: T.card, borderWidth: 1, borderColor: T.border }}>
              <Ionicons name="sparkles-outline" size={16} color={T.accent} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: T.text, fontFamily }}>Mode</Text>
            </Pressable>
          )}
        </View>

        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>
          App Theme
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>
          Choose your preferred colour scheme.
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
          {(Object.entries(THEMES) as [ThemeId, typeof THEMES[ThemeId]][]).map(([id, th]) => {
            const active = themeId === id;
            const locked = th.premium && !isPremium;
            return (
              <View key={id} style={{ width: '50%', paddingHorizontal: 6, marginBottom: 12 }}>
                <Pressable
                  onPress={() => handleSelect(id, locked)}
                  style={({ pressed }) => ({
                    borderRadius: 16,
                    overflow: 'hidden',
                    borderWidth: active ? 2 : 1,
                    borderColor: active ? T.accent : T.border,
                    opacity: pressed ? 0.85 : 1,
                  })}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${th.label} theme${locked ? ' (premium)' : ''}`}
                >
                  {/* Preview band */}
                  <View
                    style={{
                      height: 56,
                      backgroundColor: th.bg,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 20, height: 20, borderRadius: 10,
                        backgroundColor: th.accent, marginHorizontal: 3,
                        opacity: locked ? 0.5 : 1,
                      }}
                    />
                    <View
                      style={{
                        width: 20, height: 20, borderRadius: 10,
                        backgroundColor: th.card, marginHorizontal: 3,
                        opacity: locked ? 0.5 : 1,
                      }}
                    />
                    <View
                      style={{
                        width: 20, height: 20, borderRadius: 10,
                        backgroundColor: th.accentLight, marginHorizontal: 3,
                        opacity: locked ? 0.5 : 1,
                      }}
                    />
                    {/* PRO badge on locked themes */}
                    {locked && (
                      <View
                        style={{
                          position: 'absolute', top: 6, right: 6,
                          backgroundColor: '#F59E0B',
                          borderRadius: 4,
                          paddingHorizontal: 5, paddingVertical: 1,
                        }}
                      >
                        <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.6, fontFamily }}>
                          PRO
                        </Text>
                      </View>
                    )}
                  </View>
                  {/* Label strip */}
                  <View
                    style={{
                      backgroundColor: th.card,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13, fontWeight: '700', color: th.text, fontFamily,
                      }}
                    >
                      {th.label}
                    </Text>
                    {active
                      ? <Ionicons name="checkmark" size={16} color={th.accent} />
                      : locked ? <Ionicons name="lock-closed" size={13} color={th.muted} /> : null}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <Modal visible={modeOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setModeOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
          <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)' }]} onPress={() => setModeOpen(false)} accessibilityLabel="Close" />
          <View style={{ backgroundColor: T.card, borderRadius: 20, borderWidth: 1, borderColor: T.border, padding: 20, maxHeight: '80%' }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: T.text, fontFamily }}>Card Mode</Text>
            <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 14, fontFamily }}>
              Applies to settings cards, note cards and buttons across the app.
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {THEME_CARD_MODES.map((m) => {
                const active = mode === m.id;
                return (
                  <Pressable key={m.id} onPress={() => { setThemeCardMode(m.id); setModeOpen(false); }}
                    accessibilityRole="radio" accessibilityState={{ selected: active }} accessibilityLabel={m.label}
                    style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 14, borderRadius: 14, marginBottom: 8,
                      backgroundColor: active ? T.accent + '26' : T.cardLight, borderWidth: 1, borderColor: active ? T.accent : T.border }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, fontWeight: '700', color: T.text, fontFamily }}>{m.label}</Text>
                      <Text style={{ fontSize: 12, color: T.muted, marginTop: 2, fontFamily }}>{m.description}</Text>
                    </View>
                    <Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={active ? T.accent : T.muted} />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
