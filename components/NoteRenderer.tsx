// Renders a Notify / TipTap note document as native views. Read-only.
//
// Supported blocks: paragraph, heading 1-3, bullet / numbered / lettered lists, checklists, table,
//   quote, divider, image (incl. PNG/JPEG/WebP/GIF/AVIF/inline SVG), codeBlock, callout boxes,
//   YouTube cards, file attachment cards.
// Supported text styles: bold, italic, underline, strikethrough, inline code, subscript, superscript,
//   link, 9 text colours, 5 background highlights. (Symbols are ordinary characters, so they just work.)
import { memo, useState, type ReactNode } from 'react';
import { Alert, Platform, View, Text, ScrollView, Image, Pressable } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { openLink } from '@/lib/openLink';
import { ATTACHMENT_KINDS, CALLOUTS, HIGHLIGHT_BG, type CalloutKind, type HighlightName, type ReaderFont, type ReaderTheme } from '@/lib/reader';

export type Node = {
  type: string; text?: string;
  attrs?: Record<string, any>;
  marks?: { type: string; attrs?: Record<string, any> }[];
  content?: Node[];
};
export type Ctx = {
  t: ReaderTheme; size: number; font?: ReaderFont; tight?: boolean; bold?: boolean; done?: boolean;
  /** The reader's own checklist ticks (key = item path joined by "."), and how to change one. */
  ticks?: Record<string, boolean>; onToggle?: (path: number[], current: boolean) => void;
};

// Custom fonts need an explicit family per weight/style; the default font uses fontWeight/fontStyle.
function face(c: Ctx, bold?: boolean, italic?: boolean): Record<string, any> {
  const f = c.font?.faces;
  if (!f) return { fontWeight: bold ? '700' : '400', fontStyle: italic ? 'italic' : 'normal' };
  return { fontFamily: bold && italic ? f.boldItalic : bold ? f.bold : italic ? f.italic : f.regular };
}

const MONO_FONT = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', n: 'ₙ', i: 'ᵢ' };
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ' };
const shift = (s: string, map: Record<string, string>) => s.split('').map((ch) => map[ch] ?? ch).join('');

const HEADING_PX: Record<number, number> = { 1: 25, 2: 21, 3: 18 };
const lh = (size: number) => Math.round(size * 1.65);

function inline(nodes: Node[] | undefined, c: Ctx): ReactNode[] {
  return (nodes ?? []).map((n, i) => {
    if (n.type === 'hardBreak') return '\n';
    let bold = !!c.bold, italic = false, underline = false, strike = !!c.done, code = false;
    let color: string | undefined = c.done ? c.t.muted : undefined, href: string | undefined, bg: string | undefined, text = n.text ?? '';
    for (const m of n.marks ?? []) {
      if (m.type === 'bold') bold = true;
      else if (m.type === 'italic') italic = true;
      else if (m.type === 'underline') underline = true;
      else if (m.type === 'strike') strike = true;
      else if (m.type === 'code') code = true;
      else if (m.type === 'subscript') text = shift(text, SUB);
      else if (m.type === 'superscript') text = shift(text, SUP);
      else if (m.type === 'highlight') bg = HIGHLIGHT_BG[m.attrs?.type as HighlightName];
      else if (m.type === 'link') { href = m.attrs?.href; underline = true; color = c.t.tones.blue; }
      else if (m.type === 'tone') color = (c.t.tones as Record<string, string>)[m.attrs?.type] ?? color;
    }
    const deco = underline && strike ? 'underline line-through' : strike ? 'line-through' : underline ? 'underline' : null;
    const style = [
      code ? { fontFamily: MONO_FONT, fontSize: Math.max(12, Math.round(c.size * 0.9)), backgroundColor: bg ?? c.t.panel } : face(c, bold, italic),
      color ? { color } : null,
      !code && bg ? { backgroundColor: bg } : null,
      deco ? { textDecorationLine: deco } : null,
    ];
    return (
      <Text key={i} style={style}
        {...(href ? { onPress: () => { void openLink(href!); }, accessibilityRole: 'link' as const } : {})}>{text}</Text>
    );
  });
}

function plainText(nodes: Node[] | undefined): string {
  return (nodes ?? []).map((n) => (n.type === 'hardBreak' ? '\n' : n.text ?? plainText(n.content))).join('');
}

const blocks = (nodes: Node[] | undefined, c: Ctx, path: number[] = []): ReactNode[] =>
  (nodes ?? []).map((n, i) => <SafeBlock key={i} node={n} c={c} path={[...path, i]} />);

function BlockImpl({ node, c, path }: { node: Node; c: Ctx; path: number[] }) {
  const { t, size } = c;
  const gap = c.tight ? 6 : 14;
  switch (node.type) {
    case 'paragraph':
      if (!node.content?.length) return <View style={{ height: gap }} />;
      return (
        <Text style={[face(c, c.bold), { color: c.done ? t.muted : t.text, fontSize: size, lineHeight: lh(size), marginBottom: gap }]}>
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
    case 'codeBlock': {
      const codeText = plainText(node.content);
      const lang = typeof node.attrs?.language === 'string' && node.attrs.language.trim() ? node.attrs.language.trim() : null;
      const codePx = Math.max(12, Math.round(size * 0.8));
      return (
        <View style={{ backgroundColor: t.panel, borderWidth: 1, borderColor: t.line, borderRadius: 8, marginBottom: gap, overflow: 'hidden' }}>
          {lang ? (
            <Text style={[face(c, true), { color: t.muted, fontSize: Math.max(10, codePx - 2), paddingHorizontal: 12, paddingTop: 8, textTransform: 'uppercase', letterSpacing: 0.6 }]}>
              {lang}
            </Text>
          ) : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10 }}>
            <Text selectable style={{ fontFamily: MONO_FONT, color: t.text, fontSize: codePx, lineHeight: Math.round(codePx * 1.4) }}>
              {codeText}
            </Text>
          </ScrollView>
        </View>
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
                <View style={{ flex: 1 }}>{blocks(item.content, { ...c, tight: true }, [...path, i])}</View>
              </View>
            );
          })}
        </View>
      );
    }
    case 'taskList':
      return (
        <View style={{ marginBottom: gap }}>
          {(node.content ?? []).map((item, i) => {
            const itemPath = [...path, i];
            const published = !!item.attrs?.checked;
            const checked = c.ticks?.[itemPath.join('.')] ?? published;   // the reader's own tick wins
            return (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                <Pressable onPress={() => c.onToggle?.(itemPath, checked)} disabled={!c.onToggle} hitSlop={8}
                  accessibilityRole="checkbox" accessibilityState={{ checked }} accessibilityLabel={checked ? 'Checked' : 'Not checked'}
                  style={{ width: 30, height: lh(size), justifyContent: 'center' }}>
                  <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: checked ? t.tones.blue : t.muted, backgroundColor: checked ? t.tones.blue : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    {checked ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
                  </View>
                </Pressable>
                <View style={{ flex: 1 }}>{blocks(item.content, { ...c, tight: true, done: checked }, itemPath)}</View>
              </View>
            );
          })}
        </View>
      );
    case 'callout': {
      const k = CALLOUTS[node.attrs?.kind as CalloutKind] ?? CALLOUTS.note;
      const col = t.tones[k.tone];
      return (
        <View accessibilityLabel={k.label} style={{ borderLeftWidth: 4, borderLeftColor: col, backgroundColor: t.panel, borderRadius: 8, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4, marginBottom: gap }}>
          <Text style={[face(c, true), { color: col, fontSize: size * 0.74, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }]}>{k.label}</Text>
          {blocks(node.content, { ...c, tight: true }, path)}
        </View>
      );
    }
    case 'youtube':
      return node.attrs?.videoId ? <YoutubeCard attrs={node.attrs} c={c} gap={gap} /> : null;
    case 'attachment':
      return node.attrs?.id ? <AttachmentCard attrs={node.attrs} c={c} gap={gap} /> : null;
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
                      {blocks(cell.content, { ...c, tight: true, size: size - 2, bold: head }, [...path, ri, ci])}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      );
    case 'blockquote':
      return <View style={{ borderLeftWidth: 3, borderLeftColor: t.line, paddingLeft: 12, marginBottom: gap }}>{blocks(node.content, c, path)}</View>;
    case 'horizontalRule':
      return <View accessibilityRole="none" style={{ height: 1, backgroundColor: t.line, marginVertical: 16 }} />;
    case 'image':
      return node.attrs?.src ? <NoteImage uri={node.attrs.src} gap={gap} /> : null;
    default:
      return null;
  }
}

const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

function YoutubeCard({ attrs, c, gap }: { attrs: Record<string, any>; c: Ctx; gap: number }) {
  const { t, size } = c;
  return (
    <Pressable onPress={() => { void openLink(youtubeUrl(attrs.videoId)); }} accessibilityRole="button" accessibilityLabel={`Play ${attrs.title ?? 'YouTube video'}`}
      style={({ pressed }) => ({ backgroundColor: t.panel, borderWidth: 1, borderColor: t.line, borderRadius: 18, padding: 14, marginBottom: gap, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ borderRadius: 14, overflow: 'hidden', backgroundColor: '#000' }}>
        <Image source={{ uri: youtubeThumb(attrs.videoId) }} style={{ width: '100%', aspectRatio: 16 / 9 }} resizeMode="cover" />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: '#000000A0', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="play" size={26} color="#fff" style={{ marginLeft: 3 }} />
          </View>
        </View>
      </View>
      <Text style={{ color: t.text, fontWeight: '800', fontSize: size, marginTop: 12 }}>{attrs.title || 'YouTube video'}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
        <Ionicons name="logo-youtube" size={20} color="#EF4444" />
        <Text style={{ color: t.muted, marginLeft: 6, fontSize: size - 3 }}>YouTube video · needs internet</Text>
      </View>
    </Pressable>
  );
}

// File attachments (PDF, Word, audio, video ...) are shown as a card. Opening the files themselves arrives in a later update.
function AttachmentCard({ attrs, c, gap }: { attrs: Record<string, any>; c: Ctx; gap: number }) {
  const { t, size } = c;
  const info = ATTACHMENT_KINDS[attrs.kind as string] ?? ATTACHMENT_KINDS.file;
  const kb = Number(attrs.size) > 0 ? (Number(attrs.size) >= 1048576 ? `${(Number(attrs.size) / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(Number(attrs.size) / 1024))} KB`) : null;
  return (
    <Pressable onPress={() => Alert.alert('Not available yet', 'Opening attached files is coming in a later update of the app.')}
      accessibilityRole="button" accessibilityLabel={`Open ${attrs.name ?? 'attachment'}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', backgroundColor: t.panel, borderWidth: 1, borderColor: t.line, borderRadius: 12, padding: 12, marginBottom: gap, opacity: pressed ? 0.8 : 1 })}>
      <Ionicons name={info.icon as any} size={26} color={t.muted} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text numberOfLines={1} style={{ color: t.text, fontWeight: '700', fontSize: size - 2 }}>{attrs.name ?? 'Attachment'}</Text>
        <Text numberOfLines={1} style={{ color: t.muted, fontSize: size - 5, marginTop: 2 }}>{[info.label, kb].filter(Boolean).join(' · ')}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={t.muted} />
    </Pressable>
  );
}

// Pure-JS base64 decoder so inline SVG data URIs work on Hermes (Android & iOS) without Node Buffer.
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function decodeBase64(input: string): string {
  const clean = input.replace(/[^A-Za-z0-9+/=]/g, '');
  let out = '';
  for (let i = 0; i < clean.length; i += 4) {
    const c1 = B64.indexOf(clean[i]);
    const c2 = B64.indexOf(clean[i + 1]);
    const c3 = clean[i + 2] === '=' ? -1 : B64.indexOf(clean[i + 2]);
    const c4 = clean[i + 3] === '=' ? -1 : B64.indexOf(clean[i + 3]);
    if (c1 < 0 || c2 < 0) break;
    out += String.fromCharCode((c1 << 2) | (c2 >> 4));
    if (c3 >= 0) out += String.fromCharCode(((c2 & 15) << 4) | (c3 >> 2));
    if (c4 >= 0) out += String.fromCharCode(((c3 & 3) << 6) | c4);
  }
  return out;
}

function svgAspectRatio(xml: string): number {
  const vb = /viewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i.exec(xml);
  if (vb) {
    const w = parseFloat(vb[1]), h = parseFloat(vb[2]);
    if (w > 0 && h > 0) return w / h;
  }
  const wm = /\bwidth=["']([\d.]+)/i.exec(xml);
  const hm = /\bheight=["']([\d.]+)/i.exec(xml);
  if (wm && hm) {
    const w = parseFloat(wm[1]), h = parseFloat(hm[1]);
    if (w > 0 && h > 0) return w / h;
  }
  return 1.6;
}

// Shows an image at its real aspect ratio. Inline base64 SVGs render via react-native-svg.
function NoteImage({ uri, gap }: { uri: string; gap: number }) {
  const [ratio, setRatio] = useState(1.6);

  if (uri.startsWith('file:')) return null;

  if (uri.startsWith('data:image/svg+xml;base64,')) {
    const xml = decodeBase64(uri.slice('data:image/svg+xml;base64,'.length));
    if (!/<svg[\s>]/i.test(xml) || /<\/?(script|foreignObject|iframe|object|embed)[\s>/]/i.test(xml) || /\son[a-z]+\s*=/i.test(xml)) {
      return null;
    }
    return (
      <View style={{ width: '100%', aspectRatio: svgAspectRatio(xml), marginBottom: gap, borderRadius: 6, overflow: 'hidden' }}>
        <SvgXml xml={xml} width="100%" height="100%" />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }} resizeMode="contain"
      onLoad={(e) => { const src = e?.nativeEvent?.source; if (src?.width && src?.height) setRatio(src.width / src.height); }}
      style={{ width: '100%', aspectRatio: ratio, marginBottom: gap, borderRadius: 6 }}
    />
  );
}

const Block = memo(BlockImpl);

// A block that fails to render shows a small notice instead of crashing the screen.
function SafeBlock({ node, c, path = [] }: { node: Node; c: Ctx; path?: number[] }) {
  return (
    <ErrorBoundary fallback={(e) => <Text style={{ color: c.t.muted, fontSize: 12, marginBottom: 12 }}>⚠ Could not show this part ({e.message})</Text>}>
      <Block node={node} c={c} path={path} />
    </ErrorBoundary>
  );
}
export { Block, SafeBlock };
