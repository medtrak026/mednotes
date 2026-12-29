// Notes that are bundled inside the app and free for everyone (no sign-in, no download, offline).
// EMPTY for now: every note is locked behind Premium. See assets/free-notes/README.md.
import type { Node } from '@/components/NoteRenderer';

export type Loaded = { doc: { content: Node[] } };

/* eslint-disable @typescript-eslint/no-require-imports */
export const FREE_LOADERS: Record<string, () => Loaded> = {
  // 'hypertension': () => require('../assets/free-notes/hypertension.json'),
};
/* eslint-enable @typescript-eslint/no-require-imports */
