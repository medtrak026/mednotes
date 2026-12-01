// app/sub/updates.tsx
//
// Updates and Announcements screen.
//
// HOW TO POST AN ANNOUNCEMENT
// ---------------------------------------------------------------------------
// Add a new object to the TOP of the ANNOUNCEMENTS array below (newest first)
// and ship an OTA update. Every entry renders as its own card. This is a fast,
// free channel for reaching users without editing the website or cutting a new
// store release: `git push` the change, publish the OTA, and it appears in
// everyone's app on next launch.
//
// Each entry: a short title, an optional date string, and the message body.

import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';

type Announcement = {
  title: string;
  date?: string;
  body: string;
};

// Newest first.
const ANNOUNCEMENTS: Announcement[] = [
  {
    title: 'Welcome to MedNotes',
    body: 'Welcome to MedNotes. Thank you for using this app!',
  },
];

export default function UpdatesScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />

        <Text
          style={{
            fontSize: 22,
            fontWeight: '800',
            color: T.text,
            letterSpacing: -0.4,
            fontFamily,
          }}
        >
          Updates and Announcements
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4, marginBottom: 20, fontFamily }}>
          The latest news and notices from the MedNotes team.
        </Text>

        {ANNOUNCEMENTS.map((a, i) => (
          <View key={i} style={S.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: T.accent }} />
              <Text style={{ fontSize: 15, fontWeight: '800', color: T.text, fontFamily }}>
                {a.title}
              </Text>
            </View>

            {a.date ? (
              <Text style={{ fontSize: 11, color: T.muted, marginTop: 4, marginLeft: 16, fontFamily }}>
                {a.date}
              </Text>
            ) : null}

            <Text
              style={{
                fontSize: 13,
                color: T.muted,
                lineHeight: 20,
                marginTop: 8,
                marginLeft: 16,
                fontFamily,
              }}
            >
              {a.body}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
