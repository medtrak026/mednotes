// Programme page: one full-width year tile per line (same tile as Home). Human Biology = Years 1-3,
// Medicine and Surgery (MBChB) and Dentistry (BDS) = Years 4-6.
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { ColorTile } from '@/components/ColorTile';
import { CATEGORIES, getProgram } from '@/lib/catalog';

// Reuse the Home tile colours so each year gets its own look.
const PALETTE = ['pre-med', 'medicine', 'beyond-medicine', 'licensing', 'skill-up', 'posology']
  .map((id) => CATEGORIES.find((c) => c.id === id)!);

export default function ProgramScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();
  const program = getProgram(id);

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton label="Medicine" />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily, marginBottom: 20 }}>{program?.fullTitle ?? 'Not found'}</Text>

        {program ? program.years.map((y, i) => {
          const c = PALETTE[i % PALETTE.length];
          return (
            <View key={y} style={{ flexDirection: 'row', marginBottom: 12 }}>
              <ColorTile
                title={`Year ${y}`} icon="school-outline" bg={c.bg} fg={c.fg} sub={c.sub}
                onPress={() => router.push({ pathname: '/year/[year]', params: { year: String(y), program: program.id } })}
              />
            </View>
          );
        }) : (
          <Text style={{ fontSize: 14, color: T.muted, fontFamily }}>Coming soon.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
