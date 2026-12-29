// My Plan: a summary tile (Notes / Flash Cards / Quiz), Reading, and the Flash Cards and Quiz entries.
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/styles';
import { findTopic } from '@/lib/catalog';
import { useProgress } from '@/lib/progress';
import { Ink, Surface, useLook } from '@/components/Surface';

export default function PlanScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();
  const { records } = useProgress();
  const look = useLook('card');
  // Solid theme fill for the summary, Flash Cards and Quiz cards.
  const fill = T.buttonFill ?? T.accent;
  const onFill = T.onAccent ?? '#FFFFFF';

  // Notes = every note opened so far, whatever the progress. Flash cards and quiz are not built yet.
  const notesCount = Object.keys(records).filter((id) => findTopic(id)).length;
  const stats: [string, number][] = [['Notes', notesCount], ['Flash Cards', 0], ['Quiz', 0]];

  const FillTile = ({ title, icon, to }: { title: string; icon: string; to: string }) => (
    <Pressable onPress={() => router.push(to)} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ aspectRatio: 1, backgroundColor: fill, borderRadius: 20, padding: 18, justifyContent: 'space-between' }}>
        <Ionicons name={icon as any} size={32} color={onFill} />
        <Text style={{ color: onFill, fontSize: 19, fontWeight: '800', fontFamily }}>{title}</Text>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <Text style={{ flex: 1, fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5, fontFamily }}>My Plan</Text>
          <Pressable onPress={() => router.push('/my-plan/books')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Books">
            <Ionicons name="book-outline" size={28} color={T.text} />
          </Pressable>
        </View>

        {/* Summary */}
        <View style={{ flexDirection: 'row', backgroundColor: fill, borderRadius: 22, paddingVertical: 26, marginBottom: 14 }}>
          {stats.map(([label, n]) => (
            <View key={label} accessibilityLabel={`${label}: ${n}`}
              style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: onFill, fontSize: 14, fontWeight: '600', fontFamily }}>{label}</Text>
              <Text style={{ color: onFill, fontSize: 34, fontWeight: '800', marginTop: 8, fontFamily }}>{n}</Text>
            </View>
          ))}
        </View>

        {/* Reading */}
        <Pressable onPress={() => router.push('/my-plan/reading')} accessibilityRole="button" accessibilityLabel="Reading"
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginBottom: 14 })}>
          <Surface style={{ borderRadius: 20, paddingVertical: 22, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' }}>
            <Ink style={{ flex: 1, fontSize: 17, fontWeight: '800' }}>Reading</Ink>
            <Ionicons name="chevron-forward" size={20} color={look.subFg} />
          </Surface>
        </Pressable>

        {/* Flash Cards + Quiz */}
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <FillTile title="Flash Cards" icon="albums-outline" to="/my-plan/flashcards" />
          <FillTile title="Quiz" icon="help-circle-outline" to="/my-plan/quiz" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
