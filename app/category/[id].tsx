// Category page. Medicine shows its 3 programme tiles; the other categories are placeholders for now.
import { Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { ColorTile, TileGrid } from '@/components/ColorTile';
import { getCategory, PROGRAMS } from '@/lib/catalog';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const router = useRouter();
  const cat = getCategory(id);

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton label="Home" />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>{cat?.title ?? 'Not found'}</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>{cat?.subtitle ?? ''}</Text>

        {cat?.id === 'medicine' ? (
          <TileGrid
            items={PROGRAMS}
            render={(p) => (
              <ColorTile
                title={p.title} subtitle={p.subtitle} icon={p.icon} bg={cat.bg} fg={cat.fg} sub={cat.sub}
                onPress={() => router.push(`/program/${p.id}`)}
              />
            )}
          />
        ) : (
          <Text style={{ fontSize: 14, color: T.muted, fontFamily }}>Coming soon.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
