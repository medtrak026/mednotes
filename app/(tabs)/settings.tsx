// app/(tabs)/settings.tsx
//
// Settings, laid out as in Notify: profile header, premium card, then groups of split cards.

import { View, Text, ScrollView, Image, Pressable, Alert, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { THEMES } from '@/theme/themes';
import { FONTS } from '@/theme/fonts';
import { SettingsRow, SectionHeader } from '@/components/ui';
import { Ink, Surface, TileGroup, useLook } from '@/components/Surface';
import { useProgress } from '@/lib/progress';
import { exportAnalyticsReport } from '@/lib/analyticsReport';
import { LINKS } from '@/lib/links';
import { contactSupport } from '@/lib/support';
import { useProfile } from '@/hooks/useProfile';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { AccountCard } from '@/components/AccountCard';
import { READER_THEME_LABELS, READER_PAGES } from '@/lib/reader';

const soon = (what: string) => Alert.alert(what, 'Coming soon.');

async function shareApp() {
  try {
    await Share.share({ message: `Study with MedNotes: ${LINKS.shareApp}` });
  } catch { /* dismissed */ }
}

export default function SettingsScreen() {
  const { S, themeId, fontId } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();

  const { profile } = useProfile();
  const { records } = useProgress();
  const tags = [profile.school, profile.level, profile.title].filter(Boolean);

  const currentTheme = THEMES[themeId];
  const currentFont = FONTS.find((f) => f.id === fontId);
  const reader = useReaderPrefs();
  const look = useLook('card');

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        overScrollMode="never"
        contentContainerStyle={S.section}
        showsVerticalScrollIndicator={false}
      >
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5, fontFamily }}>
          Settings
        </Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 16, fontFamily }}>
          Customise MedNotes to suit you.
        </Text>

        {/* ── Profile header ─────────────────────────────────────────── */}
        <Pressable onPress={() => router.push('/sub/profile')} accessibilityRole="button" accessibilityLabel="Open profile"
          style={({ pressed }) => ({ marginBottom: 14, opacity: pressed ? 0.9 : 1 })}>
          <Surface style={{ borderRadius: 20, padding: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: look.chip, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {profile.photoUri
                  ? <Image source={{ uri: profile.photoUri }} style={{ width: 56, height: 56 }} />
                  : <Ionicons name="person" size={28} color={look.fg} />}
              </View>
              <View style={{ flex: 1 }}>
                <Ink numberOfLines={1} style={{ fontSize: 17, fontWeight: '800' }}>{profile.name || 'Your Profile'}</Ink>
                <Ink muted numberOfLines={1} style={{ fontSize: 12, marginTop: 2 }}>{profile.email || 'Tap to set up your profile'}</Ink>
              </View>
              <Ionicons name="chevron-forward" size={20} color={look.subFg} />
            </View>
            {tags.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                {tags.map((tag, i) => (
                  <View key={`${tag}-${i}`} style={{ backgroundColor: look.chip, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Ink style={{ fontSize: 11, fontWeight: '700' }}>{tag}</Ink>
                  </View>
                ))}
              </View>
            ) : null}
          </Surface>
        </Pressable>

        {/* ── Premium ────────────────────────────────────────────────── */}
        <AccountCard />

        {/* ── Account ────────────────────────────────────────────────────── */}
        <SectionHeader>Account</SectionHeader>
        <TileGroup>
          <SettingsRow icon="person-outline" label="Profile" value={profile.name || 'Photo, phone, school, level & title'} onPress={() => router.push('/sub/profile')} />
          <SettingsRow icon="notifications-outline" label="Notifications" value="Alarms, reminders & sound settings" onPress={() => router.push('/sub/notifications')} />
          <SettingsRow icon="shield-outline" label="Privacy & Data" value="Analytics and your data" onPress={() => soon('Privacy & Data')} />
        </TileGroup>

        {/* ── Appearance ─────────────────────────────────────────────────── */}
        <SectionHeader>Appearance</SectionHeader>
        <TileGroup>
          <SettingsRow
            icon="color-palette-outline"
            label="App Theme" value={currentTheme.label}
            onPress={() => router.push('/sub/themes')}
          />
          <SettingsRow
            icon="text-outline"
            label="App Font" value={currentFont?.label}
            onPress={() => router.push('/sub/fonts')}
          />
          <SettingsRow
            icon="contrast-outline"
            label="Reader Background" value={READER_THEME_LABELS[reader.themeId]}
            onPress={() => router.push('/sub/reader-theme')}
          />
          <SettingsRow
            icon="reader-outline"
            label="Reader Page" value={READER_PAGES.find((p) => p.id === reader.pageId)?.label ?? 'Plain'}
            onPress={() => router.push('/sub/reader-page')}
          />
          <SettingsRow
            icon="resize-outline"
            label="Reader Text Size" value={reader.size.label}
            onPress={() => router.push('/sub/reader-size')}
          />
          <SettingsRow
            icon="book-outline"
            label="Reader Font" value={reader.font.label}
            onPress={() => router.push('/sub/reader-font')}
          />
          <SettingsRow
            icon="timer-outline"
            label="Floating Timer" value="Movable badge, colour & animations"
            onPress={() => router.push('/sub/floating-timer')}
          />
        </TileGroup>

        {/* ── Companions ─────────────────────────────────────────────────── */}
        <SectionHeader>Companions</SectionHeader>
        <TileGroup>
          <SettingsRow icon="body-outline" label="Wake Stickman" value="A little friend on your screen" onPress={() => router.push('/sub/stickman')} />
          <SettingsRow icon="sparkles-outline" label="Butterfly Effect" value="Number, colour & timing" onPress={() => router.push('/sub/butterfly')} />
        </TileGroup>

        {/* ── Data ───────────────────────────────────────────────────────── */}
        <SectionHeader>Data</SectionHeader>
        <TileGroup>
          <SettingsRow icon="bookmark-outline" label="Bookmarks" value="Your saved notes" onPress={() => router.push('/sub/bookmarks')} />
          <SettingsRow icon="document-text-outline" label="Export Analytics Report" value="Share or save as HTML" onPress={() => { void exportAnalyticsReport(profile, records); }} />
          <SettingsRow icon="attach-outline" label="Attachments" value="Coming soon" onPress={() => soon('Attachments')} />
          <SettingsRow icon="library-outline" label="Library attachments" value="Coming soon" onPress={() => soon('Library attachments')} />
        </TileGroup>

        {/* ── About ──────────────────────────────────────────────────────── */}
        <SectionHeader>About</SectionHeader>
        <TileGroup>
          <SettingsRow icon="information-circle-outline" label="About MedNotes" value="Version 1.0.0"
            onPress={() => router.push('/sub/about')} />
          <SettingsRow icon="apps-outline" label="Other apps by the developer" value="Notify, MedTrak, PulseTrak & more"
            onPress={() => router.push('/sub/other-apps')} />
          <SettingsRow icon="document-outline" label="Terms of Service" value="Read our terms"
            onPress={() => WebBrowser.openBrowserAsync(LINKS.termsOfService)} />
          <SettingsRow icon="shield-checkmark-outline" label="Privacy Policy" value="How we handle your data"
            onPress={() => WebBrowser.openBrowserAsync(LINKS.privacyPolicy)} />
          <SettingsRow icon="megaphone-outline" label="Updates & Announcements" value="What's new in MedNotes"
            onPress={() => router.push('/sub/updates')} />
        </TileGroup>

        {/* ── Support ────────────────────────────────────────────────────── */}
        <SectionHeader>Support</SectionHeader>
        <TileGroup>
          <SettingsRow icon="star-outline" label="Rate MedNotes" value="Love the app? Leave a review"
            onPress={() => WebBrowser.openBrowserAsync(LINKS.rateApp)} />
          <SettingsRow icon="share-social-outline" label="Share MedNotes" value="Tell a friend about MedNotes"
            onPress={shareApp} />
          <SettingsRow icon="mail-outline" label="Contact Support" value="We are happy to help"
            onPress={() => { void contactSupport(); }} />
        </TileGroup>

        {/* ── Personalised footer ────────────────────────────────────────── */}
        <View style={{ alignItems: 'center', paddingTop: 24, paddingBottom: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: T.text, fontFamily }}>
            MedNotes v1.0.0
          </Text>
          <Text
            style={{
              fontSize: 12, color: T.muted, marginTop: 6,
              lineHeight: 18, fontFamily, textAlign: 'center',
            }}
          >
            Made for medical students.
          </Text>
          <Text style={{ fontSize: 12, color: T.muted, marginTop: 2, fontFamily }}>
            Thank you for your support.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
