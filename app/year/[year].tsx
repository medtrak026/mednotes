// Year page: the topic list. Same row look as PulseTrak's "Log ..." list.
import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { TopicRow } from '@/components/TopicRow';
import { getProgram, topicsFor } from '@/lib/catalog';
import { hasNote } from '@/lib/notes';

export default function YearScreen() {
  const { year, program } = useLocalSearchParams<{ year: string; program?: string }>();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();
  const n = Number(year);
  const topics = topicsFor(program, n);
  const programTitle = getProgram(program)?.fullTitle ?? 'Medicine';

  function open(id: string) {
    if (hasNote(id)) router.push(`/note/${id}`);
    else Alert.alert('Coming soon', 'Notes for this topic are on the way.');
  }

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton label={programTitle} />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily, marginBottom: 20 }}>Year {n}</Text>
        {topics.length ? (
          topics.map((t) => <TopicRow key={t.id} noteId={t.id} title={t.title} onPress={() => open(t.id)} />)
        ) : (
          <Text style={{ fontSize: 14, color: T.muted, fontFamily }}>Topics for this year are coming soon.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
