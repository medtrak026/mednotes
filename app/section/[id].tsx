// One page for everything under a Home tile: subfolders first, then notes. Driven by lib/catalog.ts.
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';

import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { Browser } from '@/components/Browser';
import { HeaderButton, SortDialog } from '@/components/CardDialogs';
import { getSection } from '@/lib/catalog';

export default function SectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const section = getSection(id);
  const parent = getSection(section?.parent ?? undefined);
  const [sorting, setSorting] = useState(false);
  const hasItems = !!section && section.items.length > 0;

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" keyboardShouldPersistTaps="handled" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton label={parent?.title ?? 'Home'} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ flex: 1, fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>{section?.title ?? 'Not found'}</Text>
          {hasItems ? <HeaderButton label="Sort" hint="Sort this page" onPress={() => setSorting(true)} /> : null}
        </View>
        {section?.subtitle ? (
          <Text style={{ fontSize: 13, color: T.muted, marginTop: 2, marginBottom: 14, fontFamily }}>{section.subtitle}</Text>
        ) : <View style={{ height: 14 }} />}

        {section ? (
          <Browser key={section.id} pageId={section.id} sectionId={section.id} pageTitle={section.title} items={section.items}
            placeholder={`Search in ${section.title}`} />
        ) : null}
      </ScrollView>
      {section ? <SortDialog pageId={section.id} visible={sorting} onClose={() => setSorting(false)} /> : null}
    </SafeAreaView>
  );
}
