// lib/noteAccess.ts
//
// What the arrow at the right of every note row shows, and what tapping it does.
//
//   locked      lock icon       not premium (and the note is not free)   -> opens the paywall
//   download    cloud icon      premium, note not on this phone          -> downloads it, then opens it
//   update      refresh icon    downloaded, but a newer version exists   -> downloads the update, then opens it
//   downloaded  arrow           on this phone                            -> opens it
//   free        arrow           bundled free note                        -> opens it (no sign-in, offline)
//   soon        muted arrow     premium, but the server has no content   -> "Coming soon"
//
// Free notes: bundled ones live in lib/freeNotes.ts; a note can also be marked free on the server.
// This is app-side behaviour only. The server is the real lock: it refuses to send a paid note to a non-premium account.

import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { usePremium } from '@/hooks/usePremium';
import { useAuth } from '@/hooks/useAuth';
import { saveDownloaded, useDownloads, type DownloadRecord } from '@/lib/downloads';
import { refreshManifest, useManifest } from '@/lib/manifest';
import { isFreeBundled } from '@/lib/notes';
import { downloadNote, NoteDownloadError, type NoteManifestEntry } from '@/services/api';

export type NoteState = 'locked' | 'download' | 'update' | 'downloaded' | 'free' | 'soon';

export const STATE_ICON: Record<NoteState, string> = {
  locked: 'lock-closed-outline',
  download: 'cloud-download-outline',
  update: 'refresh-outline',
  downloaded: 'chevron-forward',
  free: 'chevron-forward',
  soon: 'chevron-forward',
};

export function computeState(a: {
  id: string; isPremium: boolean;
  manifest: Record<string, NoteManifestEntry> | null; downloads: Record<string, DownloadRecord>;
}): NoteState {
  if (isFreeBundled(a.id)) return 'free';
  const m = a.manifest?.[a.id];
  if (!a.isPremium && !m?.free) return 'locked';                 // everything is locked unless it is free
  const local = a.downloads[a.id];
  if (local) return m && m.version > local.version ? 'update' : 'downloaded';
  if (a.manifest && !m) return 'soon';                            // we know the server list and this note is not on it
  return 'download';
}

export async function downloadToDevice(id: string) {
  const { text, version, sha256 } = await downloadNote(id);
  await saveDownloaded(id, text, { version, sha256, sizeBytes: text.length });
}

export function explainDownloadError(e: unknown): { title: string; message: string } {
  const code = e instanceof NoteDownloadError ? e.code : 'server';
  switch (code) {
    case 'network': return { title: 'Could not download', message: 'Check your internet connection and try again.' };
    case 'download_limit': return { title: 'Download limit reached', message: 'You have reached today’s download limit. Please try again tomorrow.' };
    case 'not_found': return { title: 'Coming soon', message: 'This note is not available yet.' };
    case 'bad_checksum': return { title: 'Download damaged', message: 'The file did not arrive intact. Please try again.' };
    case 'unauthorized': return { title: 'Please sign in', message: 'Sign in with Google (Settings) to download notes.' };
    default: return { title: 'Could not download', message: (e as any)?.message || 'Something went wrong. Please try again.' };
  }
}

export function useNoteAccess() {
  const router = useRouter();
  const { isPremium, forceRefresh } = usePremium();
  const { isSignedIn } = useAuth();
  const manifest = useManifest().notes;
  const downloads = useDownloads().items;
  const [busyId, setBusyId] = useState<string | null>(null);

  const state = useCallback((id: string) => computeState({ id, isPremium, manifest, downloads }), [isPremium, manifest, downloads]);

  const open = useCallback(async (id: string) => {
    if (busyId) return;
    const st = state(id);
    if (st === 'locked') { router.push('/sub/paywall'); return; }
    if (st === 'soon') { Alert.alert('Coming soon', 'This note is on the way.'); return; }
    if (st === 'free' || st === 'downloaded') { router.push(`/note/${id}`); return; }

    // download / update
    if (!isSignedIn) { router.push('/sub/paywall'); return; }       // the paywall starts with Google sign-in
    setBusyId(id);
    try {
      await downloadToDevice(id);
      router.push(`/note/${id}`);
    } catch (e) {
      if (e instanceof NoteDownloadError && e.code === 'premium_required') { await forceRefresh().catch(() => {}); router.push('/sub/paywall'); }
      else {
        const { title, message } = explainDownloadError(e);
        Alert.alert(title, message);
        if (st === 'update') router.push(`/note/${id}`);            // keep reading the copy you already have
      }
    } finally { setBusyId(null); }
  }, [busyId, state, router, isSignedIn, forceRefresh]);

  return { state, open, busyId, refresh: () => refreshManifest(true) };
}
