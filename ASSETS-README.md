# MedNotes App & Store Assets

All assets were generated from your MedNotes icon (`20424.jpg`) to meet Google Play Store, Apple App Store, and Expo SDK 54 specifications.
Your existing `assets/apps/`, `assets/papers/`, and `assets/free-notes/` folders from `mednotes-updated.zip` are included intact so you can replace your `assets/` folder cleanly.

## Included Files
- `assets/icon.png` — 1024x1024 RGB PNG (no transparency, full-bleed square; iOS App Store & Expo master icon)
- `assets/adaptive-icon.png` — 1024x1024 RGBA PNG (transparent foreground emblem sized inside Android's 66dp circular safe zone)
- `assets/adaptive-background.png` — 1024x1024 RGB PNG (seamless full-bleed turquoise-to-teal gradient matching the icon)
- `assets/adaptive-monochrome.png` — 1024x1024 RGBA PNG (pure white silhouette in safe zone for Android 13+ themed icons)
- `assets/splash.png` — 1024x1024 RGBA PNG (transparent centered emblem for Expo Splash Screen & Android 12+ SplashScreen API)
- `assets/notification-icon.png` — 96x96 RGBA PNG (pure `#FFFFFF` silhouette on transparent background for Android status bar)
- `assets/favicon.png` — 48x48 RGB PNG
- `store-assets/play-store-icon-512.png` — 512x512 RGB PNG (Google Play Console App Icon, < 1 MB)
- `store-assets/ios-app-store-icon-1024.png` — 1024x1024 RGB PNG (App Store Connect App Icon, opaque)
- `store-assets/play-store-feature-graphic-1024x500.png` — 1024x500 RGB PNG (Google Play Store Listing Feature Graphic)

## Optional `app.json` Upgrade (to enable the gradient Adaptive Icon & dedicated Monochrome icon)
Your existing `app.json` works immediately as-is, OR update `android.adaptiveIcon` and splash `backgroundColor` like this for the richest look:

```json
"splash": {
  "image": "./assets/splash.png",
  "resizeMode": "contain",
  "backgroundColor": "#04B3A7"
},
"android": {
  "adaptiveIcon": {
    "foregroundImage": "./assets/adaptive-icon.png",
    "backgroundImage": "./assets/adaptive-background.png",
    "backgroundColor": "#04B3A7",
    "monochromeImage": "./assets/adaptive-monochrome.png"
  }
}
```
And inside `plugins` -> `expo-splash-screen`:
```json
[
  "expo-splash-screen",
  {
    "backgroundColor": "#04B3A7",
    "image": "./assets/splash.png",
    "imageWidth": 280,
    "resizeMode": "contain"
  }
]
```
