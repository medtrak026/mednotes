import type { Node } from '@/components/NoteRenderer';

export type OutlineItem = { index: number; level: 1 | 2; text: string };

const textOf = (n: Node): string =>
  n.type === 'text' ? n.text ?? '' : n.type === 'hardBreak' ? ' ' : (n.content ?? []).map(textOf).join('');

// Heading 1 and Heading 2 blocks, in reading order. `index` is the block's position in the note,
// which the reader uses to scroll to it.
export function buildOutline(content: Node[]): OutlineItem[] {
  const out: OutlineItem[] = [];
  content.forEach((n, index) => {
    if (n.type !== 'heading') return;
    const level = n.attrs?.level ?? 1;
    if (level > 2) return;
    const text = textOf(n).replace(/\s+/g, ' ').trim();
    if (text) out.push({ index, level: level === 2 ? 2 : 1, text });
  });
  return out;
}
