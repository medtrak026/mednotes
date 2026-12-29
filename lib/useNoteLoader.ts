// Decides what the reader can show for a note id: the note, a lock, or "not on this phone yet".
import { useEffect, useState } from 'react';
import { usePremium } from '@/hooks/usePremium';
import { useDownloads } from '@/lib/downloads';
import { useManifest } from '@/lib/manifest';
import { isFreeBundled, loadNote, type Note } from '@/lib/notes';

export type LoadStatus = 'loading' | 'ready' | 'locked' | 'missing';

export function useNoteLoader(id?: string): { status: LoadStatus; note: Note | undefined } {
  const { isPremium, loading: premiumLoading } = usePremium();
  const manifest = useManifest().notes;
  const downloads = useDownloads();
  const [note, setNote] = useState<Note | null>(null);
  const [checked, setChecked] = useState(false);

  const free = !!id && (isFreeBundled(id) || !!manifest?.[id]?.free);
  const savedAt = id ? downloads.items[id]?.downloadedAt : undefined;  // re-read the file after every download or update

  useEffect(() => {
    let alive = true;
    setChecked(false);
    if (!id) return;
    loadNote(id).then((n) => { if (alive) { setNote(n); setChecked(true); } });
    return () => { alive = false; };
  }, [id, savedAt]);

  if (!id) return { status: 'missing', note: undefined };
  if (!checked || (premiumLoading && !isPremium && !free)) return { status: 'loading', note: undefined };
  if (!free && !isPremium) return { status: 'locked', note: undefined };   // a downloaded copy stays locked once Premium ends
  if (!note) return { status: 'missing', note: undefined };
  return { status: 'ready', note: note };
}
