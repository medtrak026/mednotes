// app/sub/fonts.tsx
// App Font picker.
//
// v17 layout: simple vertical list. Each font is a card; tapping selects.
// The card renders the font NAME in that font at 18px/700 and below it the
// classic pangram in the same font at 12px/muted, so the user gets a real
// preview of glyphs they'll actually see in the app.

import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { FONTS } from '@/theme/fonts';
import { usePremiumGate } from '@/hooks/usePremiumGate';
import { Ink, Surface, useLook } from '@/components/Surface';

export default function FontsScreen() {
  const router = useRouter();
  const { S, fontId, setFontId } = useTheme();
  const { T, fontFamily } = S;
  const { isPremium, openPaywall } = usePremiumGate();
  const look = useLook('card');
  const mark = look.colored ? look.fg : T.accent;

  function handleSelect(id: string, locked: boolean) {
    if (locked) {
      openPaywall();
      return;
    }
    setFontId(id);
  }

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />

        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>
          App Font
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>
          Choose your preferred typeface.
        </Text>

        {FONTS.map((f) => {
          const active = fontId === f.id;
          const locked = f.premium && !isPremium;
          // Pick the regular weight font family registered for this font set.
          // FONTS entries register multiple weights; the regular weight matches
          // the bare id (e.g. `Inter` for Inter-Regular).
          const familyName = f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => handleSelect(f.id, locked)}
              style={({ pressed }) => ({ marginBottom: 12, opacity: pressed ? 0.85 : 1 })}
              accessibilityRole="button"
              accessibilityLabel={`Select ${f.label} font${locked ? ' (premium)' : ''}`}
            >
              <Surface style={{ borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                borderWidth: active ? 2 : 1, borderColor: active ? mark : look.colored ? 'transparent' : T.border }}>
              <View style={{ flex: 1 }}>
                <Ink
                  style={{
                    fontSize: 18, fontWeight: '700',
                    fontFamily: familyName,
                  }}
                >
                  {f.label}
                </Ink>
                <Ink muted
                  style={{
                    fontSize: 12, marginTop: 2,
                    fontFamily: familyName,
                  }}
                >
                  The quick brown fox jumps over the lazy dog
                </Ink>
              </View>
              {active ? (
                <Ionicons name="checkmark" size={20} color={mark} />
              ) : locked ? (
                // PRO badge stacked above the lock, pinned to the right edge so
                // it lines up identically on every tile regardless of name width.
                <View style={{ alignItems: 'center', gap: 6, marginLeft: 8 }}>
                  <View
                    style={{
                      backgroundColor: '#F59E0B',
                      borderRadius: 4,
                      paddingHorizontal: 5, paddingVertical: 1,
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.6, fontFamily }}>
                      PRO
                    </Text>
                  </View>
                  <Ionicons name="lock-closed" size={15} color={look.subFg} />
                </View>
              ) : null}
              </Surface>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
