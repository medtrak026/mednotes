// Home: title with Sort / Cards / Colour, search, then the Home cards.
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/styles';
import { HOME_ITEMS } from '@/lib/catalog';
import { Browser } from '@/components/Browser';
import { CardStyleDialog, ColorDialog, HeaderButton, SortDialog } from '@/components/CardDialogs';

export default function HomeScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const [dialog, setDialog] = useState<'sort' | 'cards' | 'colour' | null>(null);
  const close = () => setDialog(null);

  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" keyboardShouldPersistTaps="handled" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 }}>
          <Text style={{ flex: 1, fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5, fontFamily }}>Home</Text>
          <HeaderButton label="Sort" hint="Sort cards" onPress={() => setDialog('sort')} />
          <HeaderButton label="Cards" hint="Card style" onPress={() => setDialog('cards')} />
          <HeaderButton label="Colour" hint="Card colours" onPress={() => setDialog('colour')} />
        </View>
        <Browser pageId="home" items={HOME_ITEMS} placeholder="Search cards and notes" />
      </ScrollView>
      <SortDialog pageId="home" visible={dialog === 'sort'} onClose={close} />
      <CardStyleDialog visible={dialog === 'cards'} onClose={close} />
      <ColorDialog visible={dialog === 'colour'} onClose={close} />
    </SafeAreaView>
  );
}
