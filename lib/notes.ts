import type { Node } from '@/components/NoteRenderer';
import { findTopic } from '@/lib/catalog';
import { FREE_LOADERS } from '@/lib/freeNotes';
import { readDownloaded } from '@/lib/downloads';

export type Note = { id: string; title: string; doc: { content: Node[] } };

export const isFreeBundled = (id: string) => Object.prototype.hasOwnProperty.call(FREE_LOADERS, id);

// Free bundled notes only (synchronous). Paid notes come from the device's downloads: see loadNote().
export function getNote(id?: string): Note | undefined {
  if (!id || !isFreeBundled(id)) return undefined;
  return { id, title: findTopic(id)?.title ?? 'Note', doc: FREE_LOADERS[id]().doc };
}
export const hasNote = isFreeBundled;

// The note's content from this phone: bundled free note, or a downloaded copy. null = not on the phone.
export async function loadNote(id: string): Promise<Note | null> {
  const free = getNote(id);
  if (free) return free;
  const local = await readDownloaded(id);
  return local ? { id, title: findTopic(id)?.title ?? 'Note', doc: local.doc } : null;
}

export const listNotes = (): { id: string; title: string; section: string }[] =>
  Object.keys(FREE_LOADERS).map((id) => ({ id, title: findTopic(id)?.title ?? id, section: findTopic(id)?.section ?? '' }));
