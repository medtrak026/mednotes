Free notes that ship INSIDE the app (no sign-in, no download, work offline).

To make a note free and bundled:
1. Put its JSON file here, named after its note id, e.g.  hypertension.json
2. Add one line to lib/freeNotes.ts:   hypertension: () => require('../assets/free-notes/hypertension.json'),
3. Publish an app update.

Everything not listed there is locked behind Premium and downloaded from your server.
Anyone can unpack the app and read these files, so only put notes here that you want to be free.
