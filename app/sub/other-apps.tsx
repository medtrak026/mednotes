// app/sub/other-apps.tsx
// Other apps by the developer:
// - Developer company logo centered at top (no text name), with clickable webpage icon beneath it
// - 9 solid colored app tiles with icon on left and download icon button on far right

import { Image, Linking, Pressable, ScrollView, Text, View, type ImageSourcePropType } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { LINKS } from '@/lib/links';

type DeveloperApp = {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  icon?: ImageSourcePropType;
};

const DEVELOPER_APPS: DeveloperApp[] = [
  { id: 'medtrak', name: 'MedTrak', subtitle: 'Smart medication tracker & reminders', url: LINKS.developerApps.medtrak, icon: require('@/assets/apps/medtrak.jpg') },
  { id: 'pulsetrak', name: 'PulseTrak', subtitle: 'Track your heart rate & daily wellness', url: LINKS.developerApps.pulsetrak, icon: require('@/assets/apps/pulsetrak.jpg') },
  { id: 'cardiotrak', name: 'CardioTrak', subtitle: 'Cardiovascular monitoring companion', url: LINKS.developerApps.cardiotrak, icon: require('@/assets/apps/cardiotrak.jpg') },
  { id: 'glycotrak', name: 'GlycoTrak', subtitle: 'Simple blood glucose & health logging', url: LINKS.developerApps.glycotrak, icon: require('@/assets/apps/glycotrak.jpg') },
  { id: 'notify', name: 'Notify', subtitle: 'Write and organise rich notes', url: LINKS.developerApps.notify, icon: require('@/assets/apps/notify.jpg') },
  { id: 'pharmnotes', name: 'PharmNotes', subtitle: 'Pharmacy notes at a glance', url: LINKS.developerApps.pharmnotes, icon: require('@/assets/apps/pharmnotes.jpg') },
  { id: 'nursenotes', name: 'NurseNotes', subtitle: 'Essential nursing study companion', url: LINKS.developerApps.nursenotes, icon: require('@/assets/apps/nursenotes.jpg') },
  { id: 'quiztrivia', name: 'QuizTrivia', subtitle: 'Interactive quizzes & fast revision', url: LINKS.developerApps.quiztrivia, icon: require('@/assets/apps/quiztrivia.jpg') },
  { id: 'more', name: 'More Apps', subtitle: 'Explore all releases on Google Play', url: LINKS.developerApps.more },
];

export default function OtherAppsScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;

  const fg = T.onAccent ?? '#FFFFFF';
  const subFg = T.onAccent ? T.onAccent + 'CC' : 'rgba(255,255,255,0.84)';
  const chipBg = 'rgba(255,255,255,0.22)';

  const openUrl = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView
        overScrollMode="never"
        contentContainerStyle={S.section}
        showsVerticalScrollIndicator={false}
      >
        <BackButton />

        {/* Developer Company Logo (icon only, no name) + clickable webpage icon right beneath */}
        <View style={{ alignItems: 'center', marginTop: 4, marginBottom: 22 }}>
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 22,
              overflow: 'hidden',
              backgroundColor: '#000000',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Image
              source={require('@/assets/apps/developer-logo.jpg')}
              style={{ width: 84, height: 84 }}
              resizeMode="cover"
            />
          </View>
          <Pressable
            onPress={() => openUrl(LINKS.developerWebsite)}
            accessibilityRole="button"
            accessibilityLabel="Open developer website"
            hitSlop={8}
            style={({ pressed }) => ({
              marginTop: 10,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: T.card,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Ionicons name="globe-outline" size={22} color={T.accent} />
          </Pressable>
        </View>

        {DEVELOPER_APPS.map((app) => (
          <View
            key={app.id}
            style={{
              backgroundColor: T.buttonFill ?? T.accent,
              borderRadius: 18,
              padding: 14,
              marginBottom: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: chipBg,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {app.icon ? (
                <Image
                  source={app.icon}
                  style={{ width: 48, height: 48, borderRadius: 12 }}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="apps" size={24} color={fg} />
              )}
            </View>

            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '800', color: fg, fontFamily }}>
                {app.name}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 12, color: subFg, marginTop: 2, fontFamily }}>
                {app.subtitle}
              </Text>
            </View>

            <Pressable
              onPress={() => openUrl(app.url)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${app.name} on Play Store`}
              hitSlop={8}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: '#FFFFFF',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Ionicons name="download-outline" size={20} color="#0F172A" />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
