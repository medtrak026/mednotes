import type { Node } from '@/components/NoteRenderer';
import { findTopic } from '@/lib/catalog';

export type Note = { id: string; title: string; doc: { content: Node[] } };

// Notes bundled inside the app for now (prototype). Keyed by the topic id from lib/catalog.ts.
// LATER: the app downloads a note from the backend on tap and stores it on the device under
// the same id; getNote() will then read the downloaded copy instead of this bundled map.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const coronary = require('../assets/notes/coronary-artery-disease.json');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const hypertension = require('../assets/notes/hypertension.json');
const BUNDLED: Record<string, { doc: { content: Node[] } }> = {
  'coronary-artery-disease': coronary,
  hypertension,
};

export const hasNote = (id: string) => !!BUNDLED[id];
export function getNote(id?: string): Note | undefined {
  if (!id || !BUNDLED[id]) return undefined;
  return { id, title: findTopic(id)?.title ?? 'Note', doc: BUNDLED[id].doc };
}
