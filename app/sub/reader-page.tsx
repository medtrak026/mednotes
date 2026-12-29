// Settings > Appearance > Reader Page: plain, lined notebook, or textured paper backgrounds.
import { Text, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/styles';
import { BackButton } from '@/components/ui';
import { OptionRow } from '@/components/OptionRow';
import { ReaderPreview } from '@/components/ReaderPreview';
import { RuledBackground } from '@/components/RuledBackground';
import { PaperBackground } from '@/components/PaperBackground';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { PAPER_TEXTURES, READER_PAGES, RULED_LINE, isPaperPage } from '@/lib/reader';
import { Ink } from '@/components/Surface';

export default function ReaderPageScreen() {
  const { S } = useTheme();
  const { T, fontFamily } = S;
  const { pageId, setPageId, theme: t, themeId } = useReaderPrefs();
  return (
    <SafeAreaView style={S.app} edges={['top']}>
      <ScrollView overScrollMode="never" contentContainerStyle={S.section} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.4, fontFamily }}>Reader Page</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, fontFamily }}>
          Plain, lined like a notebook, or a textured background. Each background automatically picks light or dark ink for comfortable reading.
        </Text>
        <ReaderPreview />
        {READER_PAGES.map((p) => {
          const paper = isPaperPage(p.id) ? PAPER_TEXTURES[p.id] : null;
          return (
            <OptionRow key={p.id} active={pageId === p.id} onPress={() => setPageId(p.id)}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: paper ? paper.bg : t.bg, borderWidth: 1, borderColor: T.border, overflow: 'hidden' }}>
                  {p.id === 'lined' ? <RuledBackground gap={9} line={RULED_LINE[themeId]} margin={`${t.head}99`} marginX={9} /> : null}
                  {paper ? <PaperBackground source={paper.source} aspect={paper.aspect} /> : null}
                </View>
                <View style={{ marginLeft: 14, flex: 1 }}>
                  <Ink style={{ fontSize: 16, fontWeight: '700' }}>{p.label}</Ink>
                  <Ink muted style={{ fontSize: 13, marginTop: 2 }}>{p.description}</Ink>
                </View>
              </View>
            </OptionRow>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
