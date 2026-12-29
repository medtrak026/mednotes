# MedNotes (Expo SDK 54, same stack as PulseTrak)

    npm install
    npx expo start            # Expo Go works for this phase (no native modules beyond Expo's)
    npx expo run:android      # dev build, when you want one

- Tabs: Home | My Plan | Analytics | Settings (My Plan + Analytics are empty on purpose)
- Home shows a "Coronary artery disease" tile -> reader (app/note/[id].tsx)
- Reader renders the editor's JSON (components/NoteRenderer.tsx), palette in lib/reader.ts
- Notes bundled in assets/notes, registered in lib/notes.ts
- Settings = PulseTrak's screen; Theme + Font pickers work. Profile / Notifications / Privacy /
  Sign in say "Coming soon". All themes/fonts unlocked (lib/entitlements.ts DEV_UNLOCK_ALL).
- Placeholders to replace before launch: lib/links.ts, app.json package id (com.mednotesgh.app)

## Structure
Home (10 cards) -> folder pages (subfolders first, then note cards) -> Note reader.
All of it is driven by lib/catalog.ts. Every note id is listed in NOTE_IDS.md.

## Documented for later (not built yet)
Topic row arrow (lib/noteAccess.ts):
- not premium -> lock icon, tap opens paywall
- premium + not downloaded -> download icon, tap downloads that note (or a whole year)
- premium + downloaded -> arrow, tap opens the reader
Notes are bundled for now; later they come from the backend and are stored on the device by topic id.

---

## Sign-in, Premium and the environment settings

**What is set where**

| Setting | Where it lives | Notes |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `eas.json` (per build profile) and `.env` for local runs | Address of your Render backend |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | same | The **Web** client ID from Google Cloud (not the Android one) |

Store builds (`eas build`) read the `env` block of the profile in `eas.json`. Local runs (`npx expo start`) read `.env`
(copy `.env.example`). OTA updates (`eas update`) read `.env` on the computer you publish from. Everything starting with
`EXPO_PUBLIC_` ends up inside the app, so never put a secret there.

**One-time setup after unzipping this update**
1. `npm install`
2. `node tools/patch-app-json.mjs`  (adds the sign-in and billing plugins to your `app.json`; keeps your project id)
3. Open `eas.json`: replace `REPLACE-WITH-YOUR-RENDER-SERVICE` and `REPLACE_WITH_WEB_CLIENT_ID` in the preview and production profiles.
4. Sign-in and billing are **native**, so this needs a new build, not an OTA update: `eas build --platform android --profile preview` to test, then `production`.

## Back up your project to GitHub

Do this for every project folder (MedNotes app, backend, MyNotes). It takes five minutes.

1. Install Git from git-scm.com (accept the defaults) and make a free account on github.com.
2. In PowerShell, inside the project folder:
   ```
   git init
   git add .
   git status
   ```
   Read the list. You must **not** see `.env`, `node_modules`, a `.keystore` file or a service-account `.json`. If you do, stop and tell me.
3. Save the first copy:
   ```
   git commit -m "First backup"
   ```
   (If Git asks who you are: `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`, then repeat.)
4. On github.com click **New repository**, name it (for example `mednotes-app`), choose **Private**, leave every box unticked, click **Create**. Copy the address it shows.
5. Connect and upload (a browser window opens the first time to sign in):
   ```
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/mednotes-app.git
   git push -u origin main
   ```
6. Every time you want a new backup:
   ```
   git add .
   git commit -m "what you changed"
   git push
   ```

Keep the repositories **private**. If a secret ever gets committed by mistake, change that secret (new key, new password) because it
stays in the history even after you delete the file.
