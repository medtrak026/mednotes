import { View, Text } from 'react-native';
import { useReaderPrefs } from '@/hooks/useReaderPrefs';

// Live sample of the reader look, shown at the top of each reader-settings page.
export function ReaderPreview() {
  const { theme: t, size, font } = useReaderPrefs();
  const f = font.faces;
  const reg = f ? { fontFamily: f.regular } : {};
  const bold = f ? { fontFamily: f.bold } : { fontWeight: '700' as const };
  return (
    <View style={{ backgroundColor: t.bg, borderRadius: 16, padding: 18, marginBottom: 20, borderWidth: 1, borderColor: t.line }}>
      <Text style={[bold, { color: t.head, fontSize: size.px * 1.17, marginBottom: 8 }]}>Heart Failure</Text>
      <Text style={[reg, { color: t.text, fontSize: size.px, lineHeight: size.px * 1.65 }]}>
        In <Text style={[bold, { color: t.tones.blue }]}>HFrEF</Text>, beta blockers reduce{' '}
        <Text style={[bold, { color: t.tones.orange }]}>mortality</Text> because{' '}
        <Text style={{ color: t.tones.mint }}>chronic sympathetic drive</Text> is harmful.
      </Text>
    </View>
  );
}
