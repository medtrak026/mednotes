// Settings > Appearance > Reader Background
import { Text, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { OptionRow } from '@/components/OptionRow';
import { ReaderPreview } from '@/components/ReaderPreview';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { READER_THEMES, READER_THEME_LABELS, type ReaderThemeId } from '@/lib/reader';
import { Ink } from '@/components/Surface';

export default function ReaderThemeScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { themeId, setThemeId } = useReaderPrefs();
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>Reader Background</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>How your notes look while you read.</Text>
        <ReaderPreview />
        {(Object.keys(READER_THEMES) as ReaderThemeId[]).map((id) => {
          const th = READER_THEMES[id];
          return (
            <OptionRow key={id} active={themeId === id} onPress={() => setThemeId(id)}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: th.bg, borderWidth: 1, borderColor: T.border, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: th.head, fontWeight: '800', fontSize: 16 }}>Aa</Text>
                </View>
                <Ink style={{ marginLeft: 14, fontSize: 16, fontWeight: '700' }}>{READER_THEME_LABELS[id]}</Ink>
              </View>
            </OptionRow>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
