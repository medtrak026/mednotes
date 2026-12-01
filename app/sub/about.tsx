// app/sub/about.tsx
// "About MedNotes" sub-screen.
//
// v17 layout:
//   Back chevron → "Settings"
//   cardGlow with centered logo, MedNotes title, version, premium pill (if any)
//   Plain card with mission copy (3 paragraphs separated by horizontal rules)
//   "Read more here" card → opens the full About page in the browser
//   Centered "Thank you for your support." footer

import { View, Text, ScrollView, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { LINKS } from '@/lib/links';

const ICON = require('../../assets/icon.png');

export default function AboutScreen() {
  const router = useRouter();
  const { S } = useTheme();
  const { T, fontFamily } = S;

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />

        {/* Logo card (cardGlow) */}
        <View style={[S.cardGlow, { alignItems: 'center', padding: 28, marginBottom: 16 }]}>
          <Image
            source={ICON}
            style={{ width: 72, height: 72, borderRadius: 18, marginBottom: 12 }}
          />
          <Text style={{ fontSize: 22, fontWeight: '900', color: T.text, letterSpacing: -0.4, fontFamily }}>
            MedNotes
          </Text>
          <Text style={{ fontSize: 12, color: T.muted, marginTop: 4, fontFamily }}>
            Version 1.0.0
          </Text>
        </View>

        {/* Mission */}
        <View style={S.card}>
          <Text style={{ fontSize: 14, color: T.text, lineHeight: 25, fontFamily }}>
            MedNotes is a study companion for medical students: clear, well-organised notes you can read anywhere, with your place and progress remembered for you.
          </Text>
        </View>

        {/* Read more → opens the full About page in the browser */}
        <View style={[S.card, { marginTop: 16 }]}>
          <Text style={{ fontSize: 14, color: T.text, lineHeight: 25, fontFamily }}>
            Read more{' '}
            <Text
              onPress={() => WebBrowser.openBrowserAsync(LINKS.aboutPage)}
              style={{ color: T.accent, textDecorationLine: 'underline', fontWeight: '700' }}
            >
              here
            </Text>
            .
          </Text>
        </View>

        <Text
          style={{
            textAlign: 'center',
            marginTop: 24,
            fontSize: 12,
            color: T.muted,
            lineHeight: 18,
            fontFamily,
          }}
        >
          Thank you for your support.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
