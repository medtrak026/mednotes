// lib/noteAccess.ts
//
// What the arrow at the right of every topic row shows. DOCUMENTED NOW, BUILT LATER:
//
//   not premium                          -> 'locked'      lock icon,     tap opens the paywall
//   premium, note not on the device yet  -> 'download'    download icon, tap downloads the note
//                                                          (app asks the backend for that one note,
//                                                          or a whole year / group of notes)
//   premium, note saved on the device    -> 'downloaded'  arrow,         tap opens the reader
//
// Right now every note is bundled in the app, so everything reports 'downloaded' (plain arrow).
// When subscriptions + backend exist, only getNoteState() changes. The rows already render
// whatever it returns.

export type NoteState = 'locked' | 'download' | 'downloaded';

export function getNoteState(_noteId: string): NoteState {
  // TODO: isPremium ? (isDownloaded(noteId) ? 'downloaded' : 'download') : 'locked'
  return 'downloaded';
}

export const STATE_ICON: Record<NoteState, string> = {
  locked: 'lock-closed-outline',
  download: 'cloud-download-outline',
  downloaded: 'chevron-forward',
};
