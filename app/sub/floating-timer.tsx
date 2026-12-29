// app/sub/floating-timer.tsx
// Settings > Appearance > Floating Timer
// Configure On/Off, Movable, Independent Floater Color, Size, Shape, Interval, and 8 Animation Modes.

import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { TileGroup, useLook } from '@/components/Surface';
import { BackButton, SectionHeader, SettingsRow, Toggle } from '@/components/ui';
import {
  FLOATER_COLORS,
  TIMER_ANIMATIONS,
  TIMER_INTERVALS,
  TIMER_SHAPES,
  TIMER_SIZES,
  useFloatingTimerPrefs,
} from '@/hooks/useFloatingTimerPrefs';
import { FloatingTimer } from '@/components/FloatingTimer';

export default function FloatingTimerSettingsScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { prefs, updatePrefs } = useFloatingTimerPrefs();
  const [triggerKey, setTriggerKey] = useState(0);

  const look = useLook('tile');
  const { fg, subFg, chip: chipBg } = look;
  const checkBg = look.colored ? '#FFFFFF' : T.accent;
  const checkFg = look.colored ? '#0F172A' : (T.onAccent ?? '#FFFFFF');

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[S.section, { paddingBottom: 120 }]}>
        <BackButton />

        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>
          Floating Timer
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 16, fontFamily }}>
          Customize your study timer badge, shape, size, color, drag behavior, and interval animations.
        </Text>

        {/* Toggles */}
        <SectionHeader>General</SectionHeader>
        <TileGroup>
          <SettingsRow
            icon="timer-outline"
            label="Show Floating Timer"
            value={prefs.enabled ? 'Visible while reading notes' : 'Hidden in reader mode'}
            rightEl={
              <Toggle
                value={prefs.enabled}
                onChange={(v) => updatePrefs({ enabled: v })}
              />
            }
          />
          <SettingsRow
            icon="move-outline"
            label="Movable"
            value={prefs.movable ? 'Drag anywhere on screen' : 'Locked in position'}
            rightEl={
              <Toggle
                value={prefs.movable}
                onChange={(v) => updatePrefs({ movable: v })}
                disabled={!prefs.enabled}
              />
            }
          />
        </TileGroup>

        {/* Timer Size */}
        <SectionHeader>Timer Size</SectionHeader>
        <View style={{ backgroundColor: T.card, borderRadius: 18, padding: 14, marginBottom: 16, flexDirection: 'row', gap: 8 }}>
          {TIMER_SIZES.map((sz) => {
            const active = prefs.size === sz.id;
            return (
              <Pressable
                key={sz.id}
                onPress={() => updatePrefs({ size: sz.id })}
                style={{
                  flex: 1,
                  backgroundColor: active ? prefs.color : T.cardLight,
                  borderRadius: 12,
                  paddingVertical: 11,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: active ? '#FFFFFF' : T.text, fontWeight: '800', fontSize: 13, fontFamily }}>
                  {sz.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Timer Shape */}
        <SectionHeader>Timer Shape</SectionHeader>
        <TileGroup>
          {TIMER_SHAPES.map((sh) => {
            const active = prefs.shape === sh.id;
            return (
              <Pressable
                key={sh.id}
                onPress={() => updatePrefs({ shape: sh.id })}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 14,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: fg, fontFamily }}>{sh.label}</Text>
                  <Text style={{ fontSize: 12, color: subFg, marginTop: 2, fontFamily }}>{sh.description}</Text>
                </View>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: active ? checkBg : chipBg, alignItems: 'center', justifyContent: 'center' }}>
                  {active && <Ionicons name="checkmark" size={16} color={checkFg} />}
                </View>
              </Pressable>
            );
          })}
        </TileGroup>

        {/* Floater Color */}
        <SectionHeader>Floater Color</SectionHeader>
        <View style={{ backgroundColor: T.card, borderRadius: 18, padding: 16, marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {FLOATER_COLORS.map((hex) => {
              const active = prefs.color === hex;
              return (
                <Pressable
                  key={hex}
                  onPress={() => updatePrefs({ color: hex })}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: hex,
                    borderWidth: active ? 3 : 0,
                    borderColor: T.text,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {active && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Interval */}
        <SectionHeader>Animation Interval</SectionHeader>
        <View style={{ backgroundColor: T.card, borderRadius: 18, padding: 14, marginBottom: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TIMER_INTERVALS.map((min) => {
            const active = prefs.intervalMin === min;
            return (
              <Pressable
                key={min}
                onPress={() => {
                  updatePrefs({ intervalMin: min });
                  setTriggerKey((k) => k + 1);
                }}
                style={{
                  backgroundColor: active ? prefs.color : T.cardLight,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                }}
              >
                <Text style={{ color: active ? '#FFFFFF' : T.text, fontWeight: '800', fontSize: 13, fontFamily }}>
                  {min}m
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* 8 Animation Modes */}
        <SectionHeader>Animation Style</SectionHeader>
        <TileGroup>
          {TIMER_ANIMATIONS.map((anim) => {
            const active = prefs.animation === anim.id;
            return (
              <Pressable
                key={anim.id}
                onPress={() => {
                  updatePrefs({ animation: anim.id });
                  setTriggerKey((k) => k + 1);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 14,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: fg, fontFamily }}>{anim.label}</Text>
                  <Text style={{ fontSize: 12, color: subFg, marginTop: 2, fontFamily }}>{anim.description}</Text>
                </View>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: active ? checkBg : chipBg, alignItems: 'center', justifyContent: 'center' }}>
                  {active && <Ionicons name="checkmark" size={16} color={checkFg} />}
                </View>
              </Pressable>
            );
          })}
        </TileGroup>
      </ScrollView>

      {/* Live Preview Floater */}
      <FloatingTimer elapsedSec={0} prefs={prefs} triggerKey={triggerKey} />
    </SafeAreaView>
  );
}
