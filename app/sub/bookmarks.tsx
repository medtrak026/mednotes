// Settings > Account > Bookmarks: every bookmarked note, by name. Tap to open it.
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { useBookmarks } from '@/lib/bookmarks';
import { findTopic } from '@/lib/catalog';
import { Ink, Surface, useLook } from '@/components/Surface';

export default function BookmarksScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();
  const { items, loaded, toggle } = useBookmarks();
  const look = useLook('card');

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>Bookmarks</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>Notes you saved for quick access.</Text>

        {loaded && items.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 50 }}>
            <Ionicons name="bookmark-outline" size={44} color={T.muted} />
            <Text style={{ color: T.muted, fontSize: 15, marginTop: 12, textAlign: 'center', lineHeight: 22, fontFamily }}>
              No bookmarks yet.{'\n'}Open a note, tap the menu icon, then the bookmark.
            </Text>
          </View>
        ) : null}

        {items.map((b) => (
          <Pressable key={b.id} onPress={() => router.push(`/note/${b.id}`)} accessibilityRole="button" accessibilityLabel={b.title}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginBottom: 12 })}>
            <Surface style={{ borderRadius: 20, paddingVertical: 20, paddingLeft: 18, paddingRight: 8, flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="bookmark" size={22} color={look.colored ? look.fg : T.accent} />
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Ink style={{ fontSize: 17, fontWeight: '800' }} numberOfLines={2}>{findTopic(b.id)?.title ?? b.title}</Ink>
                {findTopic(b.id)?.section ? <Ink muted style={{ fontSize: 12, marginTop: 2 }} numberOfLines={1}>{findTopic(b.id)?.section}</Ink> : null}
              </View>
              <Pressable onPress={() => { void toggle(b.id, b.title); }} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remove bookmark ${b.title}`} style={{ padding: 10 }}>
                <Ionicons name="close" size={20} color={look.subFg} />
              </Pressable>
            </Surface>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
