// Settings > Appearance > Reader Text Size
import { Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { OptionRow } from '@/components/OptionRow';
import { ReaderPreview } from '@/components/ReaderPreview';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { READER_SIZES } from '@/lib/reader';
import { Ink } from '@/components/Surface';

export default function ReaderSizeScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { sizeId, setSizeId } = useReaderPrefs();
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>Reader Text Size</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>Make notes smaller or larger.</Text>
        <ReaderPreview />
        {READER_SIZES.map((s) => (
          <OptionRow key={s.id} active={sizeId === s.id} onPress={() => setSizeId(s.id)}>
            <Ink style={{ fontSize: s.px, fontWeight: '700' }}>
              {s.label}{s.id === 'medium' ? '  (default)' : ''}
            </Ink>
          </OptionRow>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
