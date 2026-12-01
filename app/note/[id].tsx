// Reader screen. Uses the reader settings (background, text size, font) from Settings > Appearance.
import { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, InteractionManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { SafeBlock, type Ctx } from '@/components/NoteRenderer';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ScrollThumb } from '@/components/ScrollThumb';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { getNote } from '@/lib/notes';

const FIRST_PAINT_BLOCKS = 12;

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const note = useMemo(() => getNote(id), [id]);
  const { theme: t, size, font, themeId, loaded } = useReaderPrefs();
  // Stable object: unchanged settings = blocks are not re-rendered.
  const ctx: Ctx = useMemo(() => ({ t, size: size.px, font }), [t, size.px, font]);

  // Show the header + first screenful immediately; render the rest once the open animation is done,
  // so a long note never blocks the transition.
  const [full, setFull] = useState(false);
  useEffect(() => {
    const h = InteractionManager.runAfterInteractions(() => setFull(true));
    return () => h.cancel();
  }, []);
  const blocks = note?.doc.content ?? [];
  const visible = full ? blocks : blocks.slice(0, FIRST_PAINT_BLOCKS);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: '#121212' }} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <StatusBar style={themeId === 'dark' ? 'light' : 'dark'} />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={t.text} />
        </Pressable>
        <Text numberOfLines={1} style={{ flex: 1, marginLeft: 6, fontSize: 16, fontWeight: '700', color: t.text }}>
          {note?.title ?? 'Note'}
        </Text>
      </View>
      {note ? (
        <ErrorBoundary fallback={(e) => <Text style={{ color: t.muted, padding: 20 }}>This note could not be opened. {e.message}</Text>}>
        <ScrollThumb color={t.muted} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 80 }}>
          {visible.map((n, i) => <SafeBlock key={i} node={n} c={ctx} />)}
        </ScrollThumb>
        </ErrorBoundary>
      ) : (
        <Text style={{ color: t.muted, padding: 20 }}>This note could not be found.</Text>
      )}
    </SafeAreaView>
  );
}
