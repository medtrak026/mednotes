// Settings > Appearance > Reader Font
import { Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { OptionRow } from '@/components/OptionRow';
import { ReaderPreview } from '@/components/ReaderPreview';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { READER_FONTS } from '@/lib/reader';
import { Ink } from '@/components/Surface';

export default function ReaderFontScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { fontId, setFontId } = useReaderPrefs();
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>Reader Font</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>The typeface used for notes.</Text>
        <ReaderPreview />
        {READER_FONTS.map((f) => (
          <OptionRow key={f.id} active={fontId === f.id} onPress={() => setFontId(f.id)}>
            <Ink style={{ fontSize: 18, fontFamily: f.faces?.bold, fontWeight: f.faces ? undefined : '700' }}>{f.label}</Ink>
            <Ink muted style={{ fontSize: 13, marginTop: 2, fontFamily: f.faces?.regular }}>{f.description}</Ink>
          </OptionRow>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
