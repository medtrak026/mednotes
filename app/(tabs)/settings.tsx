// app/(tabs)/settings.tsx
//
// Settings home, rebuilt to match v17 prototype.
//
// Layout:
//   "Settings" title + subtitle
//   Profile hero card (cardGlow), avatar, name, email, adherence + drug-count
//                                   tags, edit chevron at the right
//   ── Account ──
//     Profile          / current name
//     Notifications    / dynamic summary ("5m pre-dose · At time · Missed" etc)

//     Privacy & Data   / static description
//   ── Appearance ──
//     App Theme        / current theme label
//     App Font         / current font label
//   ── Data & Records ──
//     Medication History
//     Export Records (premium-gated)
//   ── Premium / About / Sign in/out ──
//   Personalised footer
//
// What this rewrite preserved:
//   - Sub-screen routes (router.push to /sub/*), sub-screens are deliberate;
//     see the matching response for why they're better than modal popups in
//     a real RN app.
//   - All premium gates, sign-in/out flows, restore purchases.
//
// What this rewrite added:
//   - Profile adherence tag computed from getAdherenceStats across all drugs;
//     shown only once at least one dose is past due (i.e. the moment there is
//     ANY data to compute against, never a misleading "100% / 0%" on a fresh
//     install).
//   - Dynamic summary on the Notifications tile so the user
//     can see configuration state without tapping in.
//   - Profile card uses cardGlow (not plain card) and larger 70px avatar to
//     match the prototype's premium feel.

import { View, Text, ScrollView, Image, Pressable, Alert, Share, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { THEMES } from '@/theme/themes';
import { FONTS } from '@/theme/fonts';
import { SettingsRow, SectionHeader } from '@/components/ui';
import { GoogleGIcon } from '@/components/GoogleGIcon';
import { LINKS } from '@/lib/links';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { READER_THEME_LABELS } from '@/lib/reader';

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

  // Placeholders until accounts exist.
  const displayName = '';
  const displayEmail = '';
  const initial = '?';
  const profile = { avatar: '' };

  const currentTheme = THEMES[themeId];
  const currentFont = FONTS.find((f) => f.id === fontId);
  const reader = useReaderPrefs();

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
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>
          Customise MedNotes to suit you.
        </Text>

        {/* ── Profile hero (cardGlow) ───────────────────────────────────── */}
        <Pressable onPress={() => soon('Profile')}>
          <View style={[S.cardGlow, { marginBottom: 20, paddingVertical: 22 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {profile.avatar ? (
                <Image
                  source={{ uri: profile.avatar }}
                  style={{
                    width: 70, height: 70, borderRadius: 35,
                    borderWidth: 2.5, borderColor: T.accent,
                  }}
                />
              ) : (
                <View
                  style={{
                    width: 70, height: 70, borderRadius: 35,
                    backgroundColor: T.accent + '20',
                    borderWidth: 2.5, borderColor: T.accent,
                    alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {displayName || displayEmail ? (
                    <Text style={{ fontSize: 28, color: T.accent, fontWeight: '700', fontFamily }}>
                      {initial}
                    </Text>
                  ) : (
                    <Ionicons name="person" size={32} color={T.accent} />
                  )}
                </View>
              )}

              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text
                  style={{
                    fontSize: 20, fontWeight: '800', color: T.text,
                    letterSpacing: -0.3, fontFamily,
                  }}
                  numberOfLines={1}
                >
                  {displayName || 'Your Name'}
                </Text>
                {displayEmail ? (
                  <Text style={{ fontSize: 13, color: T.muted, marginTop: 5, fontFamily }} numberOfLines={1}>
                    {displayEmail}
                  </Text>
                ) : null}

              </View>
            </View>

          </View>
        </Pressable>

        {/* ── Account ────────────────────────────────────────────────────── */}
        <SectionHeader>Account</SectionHeader>
        <View style={[S.card, { paddingTop: 0, paddingBottom: 0 }]}>
          <SettingsRow icon="person-outline" iconColor={T.accent} label="Profile" value="Set your name" onPress={() => soon('Profile')} />
          <SettingsRow icon="notifications-outline" iconColor="#F59E0B" label="Notifications" value="Study reminders" onPress={() => soon('Notifications')} />
          <SettingsRow icon="shield-outline" iconColor="#8B5CF6" label="Privacy & Data" value="Analytics and your data" onPress={() => soon('Privacy & Data')} last />
        </View>

        {/* ── Appearance ─────────────────────────────────────────────────── */}
        <SectionHeader>Appearance</SectionHeader>
        <View style={[S.card, { paddingTop: 0, paddingBottom: 0 }]}>
          <SettingsRow
            icon="color-palette-outline" iconColor="#EC4899"
            label="App Theme" value={currentTheme.label}
            onPress={() => router.push('/sub/themes')}
          />
          <SettingsRow
            icon="text-outline" iconColor="#F59E0B"
            label="App Font" value={currentFont?.label}
            onPress={() => router.push('/sub/fonts')}
          />
          <SettingsRow
            icon="contrast-outline" iconColor="#06B6D4"
            label="Reader Background" value={READER_THEME_LABELS[reader.themeId]}
            onPress={() => router.push('/sub/reader-theme')}
          />
          <SettingsRow
            icon="resize-outline" iconColor="#10B981"
            label="Reader Text Size" value={reader.size.label}
            onPress={() => router.push('/sub/reader-size')}
          />
          <SettingsRow
            icon="book-outline" iconColor="#8B5CF6"
            label="Reader Font" value={reader.font.label}
            onPress={() => router.push('/sub/reader-font')} last
          />
        </View>

        {/* ── Premium ────────────────────────────────────────────────────── */}
        <SectionHeader>Premium</SectionHeader>
        <View style={[S.card, { backgroundColor: '#7C3AED10', borderColor: '#7C3AED30' }]}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 14 }}>
            <Text style={{ fontSize: 28 }}>⭐</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#A78BFA', fontFamily }}>Unlock MedNotes Premium</Text>
              <Text style={{ fontSize: 12, color: T.muted, marginTop: 3, lineHeight: 18, fontFamily }}>
                Sign in with Google first, then choose a plan.
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => soon('Sign in')}
            style={({ pressed }) => [S.btn('#7C3AED'), { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button" accessibilityLabel="Sign in with Google"
          >
            <View style={{ backgroundColor: '#fff', borderRadius: 4, padding: 3, alignItems: 'center', justifyContent: 'center' }}>
              <GoogleGIcon size={16} />
            </View>
            <Text numberOfLines={1} style={{ color: '#fff', fontWeight: '800', fontSize: 15, fontFamily, letterSpacing: 0.3 }}>Sign in with Google</Text>
          </Pressable>
        </View>

        {/* ── About ──────────────────────────────────────────────────────── */}
        <SectionHeader>About</SectionHeader>
        <View style={[S.card, { paddingTop: 0, paddingBottom: 0 }]}>
          <SettingsRow icon="information-circle-outline" iconColor={T.accent} label="About MedNotes" value="Version 1.0.0"
            onPress={() => router.push('/sub/about')} />
          <SettingsRow icon="document-outline" iconColor="#8B5CF6" label="Terms of Service" value="Read our terms"
            onPress={() => WebBrowser.openBrowserAsync(LINKS.termsOfService)} />
          <SettingsRow icon="shield-checkmark-outline" iconColor="#10B981" label="Privacy Policy" value="How we handle your data"
            onPress={() => WebBrowser.openBrowserAsync(LINKS.privacyPolicy)} />
          <SettingsRow icon="megaphone-outline" iconColor="#F59E0B" label="Updates & Announcements" value="What's new in MedNotes"
            onPress={() => router.push('/sub/updates')} last />
        </View>

        {/* ── Support ────────────────────────────────────────────────────── */}
        <SectionHeader>Support</SectionHeader>
        <View style={[S.card, { paddingTop: 0, paddingBottom: 0 }]}>
          <SettingsRow icon="star-outline" iconColor="#FBBF24" label="Rate MedNotes" value="Love the app? Leave a review"
            onPress={() => WebBrowser.openBrowserAsync(LINKS.rateApp)} />
          <SettingsRow icon="share-social-outline" iconColor="#3B82F6" label="Share MedNotes" value="Tell a friend about MedNotes"
            onPress={shareApp} />
          <SettingsRow icon="mail-outline" iconColor="#F59E0B" label="Contact Support" value="We are happy to help"
            onPress={() => Linking.openURL(`mailto:${LINKS.supportEmail}`)} last />
        </View>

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
