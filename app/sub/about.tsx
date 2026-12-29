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
import { Ink, Surface, useLook } from '@/components/Surface';

const ICON = require('../../assets/icon.png');

export default function AboutScreen() {
  const router = useRouter();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const look = useLook('card');

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />

        {/* Logo card (cardGlow) */}
        <Surface style={{ alignItems: 'center', padding: 28, marginBottom: 16 }}>
          <Image
            source={ICON}
            style={{ width: 72, height: 72, borderRadius: 18, marginBottom: 12 }}
          />
          <Ink style={{ fontSize: 22, fontWeight: '900', letterSpacing: -0.4 }}>
            MedNotes
          </Ink>
          <Ink muted style={{ fontSize: 12, marginTop: 4 }}>
            Version 1.0.0
          </Ink>
        </Surface>

        {/* Mission */}
        <Surface style={{ padding: 16, marginBottom: 12 }}>
          <Ink style={{ fontSize: 14, lineHeight: 25 }}>
            MedNotes is a study companion for medical students: clear, well-organised notes you can read anywhere, with your place and progress remembered for you.
          </Ink>
        </Surface>

        {/* Read more → opens the full About page in the browser */}
        <Surface style={{ padding: 16, marginTop: 4 }}>
          <Ink style={{ fontSize: 14, lineHeight: 25 }}>
            Read more{' '}
            <Text
              onPress={() => WebBrowser.openBrowserAsync(LINKS.aboutPage)}
              style={{ color: look.colored ? look.fg : T.accent, textDecorationLine: 'underline', fontWeight: '700' }}
            >
              here
            </Text>
            .
          </Ink>
        </Surface>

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
