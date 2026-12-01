import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useTheme } from '@/theme/styles';
import { CATEGORIES } from '@/lib/catalog';
import { ColorTile, TileGrid } from '@/components/ColorTile';

export default function HomeScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5, fontFamily, marginBottom: 16 }}>Home</Text>
        <TileGrid
          items={CATEGORIES}
          render={(c) => (
            <ColorTile
              title={c.title} subtitle={c.subtitle} icon={c.icon} mci={c.mci} bg={c.bg} fg={c.fg} sub={c.sub}
              onPress={() => router.push(`/category/${c.id}`)}
            />
          )}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
