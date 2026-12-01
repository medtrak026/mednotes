# MedNotes (Expo SDK 54, same stack as PulseTrak and PharmNotes)

    npm install
    npx expo start            # Expo Go works for this phase (no native modules beyond Expo's)
    npx expo run:android      # dev build, when you want one

- Tabs: Home | My Plan | Analytics | Settings (My Plan + Analytics are empty on purpose)
- Notes are authored in the custom web editor, exported as JSON, and rendered by the reader (app/note/[id].tsx)
- Reader renders the editor's JSON (components/NoteRenderer.tsx), palette in lib/reader.ts
- Notes bundled in assets/notes, registered in lib/notes.ts
- Settings = PulseTrak's screen; Theme + Font pickers work. Profile / Notifications / Privacy /
  Sign in say "Coming soon". All themes/fonts unlocked (lib/entitlements.ts DEV_UNLOCK_ALL).
- Placeholders to replace before launch: lib/links.ts, app.json package id (com.mednotes.app)

## Structure
Home (10 tiles) -> Medicine (Human Biology | Medicine and Surgery (MBChB) | Dentistry (BDS))
-> Year tiles, one per line (Human Biology 1-3, MBChB 4-6, BDS 4-6) -> Year page (topic list) -> Note reader.
The CAD, hypertension etc. notes live in MBChB Year 4 (lib/catalog.ts TOPICS).
All of it is driven by lib/catalog.ts (same shape the backend will serve later).

## Documented for later (not built yet)
Topic row arrow (lib/noteAccess.ts):
- not premium -> lock icon, tap opens paywall
- premium + not downloaded -> download icon, tap downloads that note (or a whole year)
- premium + downloaded -> arrow, tap opens the reader
Notes are bundled for now; later they come from the backend and are stored on the device by topic id.
