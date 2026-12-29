// Notes you have opened, with how far you have read each one (same screen as Notify's Reading).
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { findTopic } from '@/lib/catalog';
import { clearProgress, removeProgress, useProgress } from '@/lib/progress';

export default function ReadingScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();
  const { records } = useProgress();

  const trackedNotes = Object.keys(records)
    .flatMap((id) => {
      const topic = findTopic(id);
      return topic ? [{ note: { id, title: topic.title, section: topic.section }, pct: records[id].progress }] : [];
    })
    .sort((a, b) => b.pct - a.pct);

  const resetAll = () => {
    Alert.alert('Reset all reading progress?', 'This clears your saved reading progress bars for all notes.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset All', style: 'destructive', onPress: () => { void clearProgress(); } },
    ]);
  };

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.section}>
        <BackButton label="My Plan" />

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>
            Reading
          </Text>
          {trackedNotes.length > 0 && (
            <Pressable onPress={resetAll} hitSlop={8}>
              <Text style={{ color: '#EF4444', fontWeight: '700', fontSize: 13, fontFamily }}>Reset all</Text>
            </Pressable>
          )}
        </View>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>
          How far you have read each note.
        </Text>

        {trackedNotes.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Ionicons name="book-outline" size={44} color={T.muted} />
            <Text style={{ color: T.muted, fontSize: 14, marginTop: 12, textAlign: 'center', fontFamily }}>
              No reading progress yet.{'\n'}Open a note to read and it will appear here.
            </Text>
          </View>
        ) : (
          trackedNotes.map(({ note, pct }) => (
            <Pressable
              key={note.id}
              onPress={() => router.push(`/note/${note.id}?resume=1`)}
              style={{
                backgroundColor: T.card,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: T.border,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '800', color: T.text, fontFamily }}>
                    {note.title}
                  </Text>
                  <Text numberOfLines={1} style={{ fontSize: 12, color: T.muted, marginTop: 2, fontFamily }}>
                    {note.section}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      void removeProgress(note.id);
                    }}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Reset progress"
                    style={{ padding: 2 }}
                  >
                    <Ionicons name="refresh-outline" size={18} color={T.muted} />
                  </Pressable>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: T.accent, marginTop: 2, fontFamily }}>
                    {pct}%
                  </Text>
                </View>
              </View>

              <View style={{ height: 8, borderRadius: 4, backgroundColor: T.cardLight, overflow: 'hidden' }}>
                <View style={{ width: `${pct}%`, height: '100%', borderRadius: 4, backgroundColor: T.accent }} />
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
