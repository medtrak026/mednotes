import { View, Text } from 'react-native';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';
import { RuledBackground } from '@/components/RuledBackground';
import { PaperBackground } from '@/components/PaperBackground';
import { PAPER_TEXTURES, RULED_LINE, isPaperPage, resolveReaderTheme } from '@/lib/reader';

// Live sample of the reader look, shown at the top of each reader-settings page.
export function ReaderPreview() {
  const { size: sz, font, themeId, pageId } = useReaderPrefs();
  const t = resolveReaderTheme(themeId, pageId);
  const size = { px: Math.round(sz.px * (font.scale ?? 1)) };
  const lined = pageId === 'lined';
  const paper = isPaperPage(pageId) ? PAPER_TEXTURES[pageId] : null;
  const f = font.faces;
  const reg = f ? { fontFamily: f.regular } : {};
  const bold = f ? { fontFamily: f.bold } : { fontWeight: '700' as const };
  return (
    <View style={{ backgroundColor: t.bg, borderRadius: 16, paddingVertical: 18, paddingRight: 18, paddingLeft: paper?.padLeft ?? (lined ? 40 : 18), marginBottom: 20, borderWidth: 1, borderColor: t.line, overflow: 'hidden' }}>
      {lined ? <RuledBackground gap={Math.round(size.px * 1.65)} line={RULED_LINE[themeId]} margin={`${t.head}99`} marginX={26} /> : null}
      {paper ? <PaperBackground source={paper.source} aspect={paper.aspect} overlay={paper.overlay} /> : null}
      <Text style={[bold, { color: t.head, fontSize: size.px * 1.17, marginBottom: 8 }]}>Heart Failure</Text>
      <Text style={[reg, { color: t.text, fontSize: size.px, lineHeight: size.px * 1.65 }]}>
        In <Text style={[bold, { color: t.tones.blue }]}>HFrEF</Text>, beta blockers reduce{' '}
        <Text style={[bold, { color: t.tones.orange }]}>mortality</Text> because{' '}
        <Text style={{ color: t.tones.mint }}>chronic sympathetic drive</Text> is harmful.
      </Text>
    </View>
  );
}
