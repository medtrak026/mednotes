// Renders TipTap JSON (saved by the web editor) as native views. Read-only.
import { memo, useState, type ReactNode } from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import type { ReaderFont, ReaderTheme } from '@/lib/reader';

export type Node = {
  type: string; text?: string;
  attrs?: Record<string, any>;
  marks?: { type: string; attrs?: Record<string, any> }[];
  content?: Node[];
};
export type Ctx = { t: ReaderTheme; size: number; font?: ReaderFont; tight?: boolean; bold?: boolean };

// Custom fonts need an explicit family per weight/style; the default font uses fontWeight/fontStyle.
function face(c: Ctx, bold?: boolean, italic?: boolean): Record<string, any> {
  const f = c.font?.faces;
  if (!f) return { fontWeight: bold ? '700' : '400', fontStyle: italic ? 'italic' : 'normal' };
  return { fontFamily: bold && italic ? f.boldItalic : bold ? f.bold : italic ? f.italic : f.regular };
}

const HEADING_PX: Record<number, number> = { 1: 25, 2: 21, 3: 18 };
const lh = (size: number) => Math.round(size * 1.65);

function inline(nodes: Node[] | undefined, c: Ctx): ReactNode[] {
  return (nodes ?? []).map((n, i) => {
    if (n.type === 'hardBreak') return '\n';
    let bold = !!c.bold, italic = false, color: string | undefined;
    for (const m of n.marks ?? []) {
      if (m.type === 'bold') bold = true;
      else if (m.type === 'italic') italic = true;
      else if (m.type === 'tone') color = (c.t.tones as Record<string, string>)[m.attrs?.type];
    }
    return <Text key={i} style={[face(c, bold, italic), color ? { color } : null]}>{n.text}</Text>;
  });
}

function blocks(nodes: Node[] | undefined, c: Ctx): ReactNode[] {
  return (nodes ?? []).map((n, i) => <Block key={i} node={n} c={c} />);
}

function BlockImpl({ node, c }: { node: Node; c: Ctx }) {
  const { t, size } = c;
  const gap = c.tight ? 6 : 14;
  switch (node.type) {
    case 'paragraph':
      if (!node.content?.length) return <View style={{ height: gap }} />;
      return (
        <Text style={[face(c, c.bold), { color: t.text, fontSize: size, lineHeight: lh(size), marginBottom: gap }]}>
          {inline(node.content, c)}
        </Text>
      );
    case 'heading': {
      const px = (HEADING_PX[node.attrs?.level ?? 1] ?? 18) * (size / 18);
      return (
        <Text style={[face(c, true), { color: t.head, fontSize: px, lineHeight: Math.round(px * 1.3), marginTop: px, marginBottom: 10 }]}>
          {inline(node.content, { ...c, bold: true })}
        </Text>
      );
    }
    case 'bulletList':
    case 'orderedList': {
      const ordered = node.type === 'orderedList';
      const start: number = node.attrs?.start ?? 1;
      const letters = node.attrs?.type === 'a';
      return (
        <View style={{ marginBottom: gap }}>
          {(node.content ?? []).map((item, i) => {
            const label = !ordered ? '•' : letters ? `${String.fromCharCode(97 + ((start - 1 + i) % 26))}.` : `${start + i}.`;
            return (
              <View key={i} style={{ flexDirection: 'row' }}>
                <Text style={[face(c), { width: 28, color: t.text, fontSize: size, lineHeight: lh(size) }]}>{label}</Text>
                <View style={{ flex: 1 }}>{blocks(item.content, { ...c, tight: true })}</View>
              </View>
            );
          })}
        </View>
      );
    }
    case 'table':
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 14 }}>
          <View>
            {(node.content ?? []).map((row, ri) => (
              <View key={ri} style={{ flexDirection: 'row' }}>
                {(row.content ?? []).map((cell, ci) => {
                  const head = cell.type === 'tableHeader';
                  return (
                    <View key={ci} style={{ width: 150, padding: 8, borderWidth: 0.5, borderColor: t.line, backgroundColor: head ? t.panel : undefined }}>
                      {blocks(cell.content, { ...c, tight: true, size: size - 2, bold: head })}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      );
    case 'blockquote':
      return <View style={{ borderLeftWidth: 3, borderLeftColor: t.line, paddingLeft: 12, marginBottom: gap }}>{blocks(node.content, c)}</View>;
    case 'horizontalRule':
      return <View style={{ height: 1, backgroundColor: t.line, marginVertical: 16 }} />;
    case 'image':
      return node.attrs?.src ? <NoteImage uri={node.attrs.src} gap={gap} /> : null;
    default:
      return null;
  }
}
// Shows an image at its real aspect ratio (read once the image has loaded).
function NoteImage({ uri, gap }: { uri: string; gap: number }) {
  const [ratio, setRatio] = useState(1.6);
  return (
    <Image
      source={{ uri }} resizeMode="contain"
      onLoad={(e) => {
        const src = e?.nativeEvent?.source;
        if (src?.width && src?.height) setRatio(src.width / src.height);
      }}
      style={{ width: '100%', aspectRatio: ratio, marginBottom: gap, borderRadius: 6 }}
    />
  );
}

const Block = memo(BlockImpl);
// A block that fails to render shows a small notice instead of crashing the screen.
function SafeBlock({ node, c }: { node: Node; c: Ctx }) {
  return (
    <ErrorBoundary fallback={(e) => <Text style={{ color: c.t.muted, fontSize: 12, marginBottom: 12 }}>⚠ Could not show this part ({e.message})</Text>}>
      <Block node={node} c={c} />
    </ErrorBoundary>
  );
}
export { Block, SafeBlock };
