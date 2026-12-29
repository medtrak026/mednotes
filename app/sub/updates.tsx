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
import { Ink, Surface, useLook } from '@/components/Surface';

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
  const look = useLook('card');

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
          <Surface key={i} style={{ padding: 16, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: look.colored ? look.fg : T.accent }} />
              <Ink style={{ fontSize: 15, fontWeight: '800' }}>
                {a.title}
              </Ink>
            </View>

            {a.date ? (
              <Ink muted style={{ fontSize: 11, marginTop: 4, marginLeft: 16 }}>
                {a.date}
              </Ink>
            ) : null}

            <Ink muted
              style={{
                fontSize: 13,
                lineHeight: 20,
                marginTop: 8,
                marginLeft: 16,
              }}
            >
              {a.body}
            </Ink>
          </Surface>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
