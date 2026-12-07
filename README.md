# NycheKit — Offline Android App (Capacitor)

This wraps the NycheKit web app into a **fully offline** Android APK. All disease content
is exported to `www/content.json` at build time, so the app needs **no server and no
internet** to run. The clinical scores, the pen/highlighter annotation tool, and section
deep-links all run client-side.

## How it works

```
scripts/build-mobile.mjs   →  mobile/www/   (index.html, app.js, annotate.js,
                                              content.json, images/)
Capacitor                  →  mobile/android/  (native Gradle project)
Gradle                     →  app-debug.apk
```

`app.js` tries `/api/content` first, then falls back to the bundled `content.json`, so
the same code runs both as the web app and inside the APK.

## Prerequisites (one time)

- **Node.js** (already used by the main project)
- **Android Studio** (includes the Android SDK + Gradle) — required to build the `.apk`.
  Open Android Studio once and let it install the SDK + an emulator/device.
- A `JAVA_HOME` pointing at a JDK 17 (Android Studio ships one under
  `…/Android Studio/jbr`).

## First-time setup

```bash
cd mobile
npm install                 # Capacitor packages (+ sharp & @capacitor/assets for icons)
npm run fonts               # download Google Fonts → local woff2 (offline-ready)  [once]
npm run build:web           # generates www/ + content.json + bundles local fonts
npx cap add android         # scaffolds mobile/android/  (only needed once)
npm run icons               # generate the branded launcher icon + splash  [once]
```

> Re-running `cap add android` and `npm run icons` is not needed after the first time.

### Offline fonts & app icon
- **`npm run fonts`** downloads the Google Fonts the app uses (Manrope + Inter) to
  `mobile/assets/fonts/` and writes `fonts.css`. `build:web` then bundles them and rewrites
  `index.html` to use the local stylesheet, so text renders the same with no internet.
- **`npm run icons`** rebuilds the launcher icon/splash in the NycheKit Signal style: the
  highlighter square with an ink "y" as the icon, and the white wordmark on cobalt as the
  splash. `scripts/gen-icons.mjs` reads the outlined logo from `public/brand/signal-logo.json`
  → source PNGs → the full Android density set + adaptive/round icons via `@capacitor/assets`.

## Update the app after changing content

Whenever you edit diseases (e.g. reseed the DB with `node scripts/migrate-content.mjs`):

```bash
cd mobile
npm run sync                # rebuilds www/ (fresh content.json) + cap sync android
```

## Build the APK

Either from the command line:

```bash
cd mobile/android
gradlew.bat assembleDebug           # Windows
# ./gradlew assembleDebug           # macOS/Linux
```

The APK lands at:

```
mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

Copy it to your phone and install (enable “install from unknown sources”), or:

```bash
npx cap run android          # builds + installs to a connected device/emulator
```

…or open the project in Android Studio (`npx cap open android`) and press **Run**.

## Notes

- **Fonts:** the web page links Google Fonts (Manrope / Inter). The app bundles them from
  `mobile/assets/fonts/` (see `npm run fonts` above), so it needs no internet.
- **App identity:** the visible name is set in `capacitor.config.json` (`appName`) and
  `android/app/src/main/res/values/strings.xml`. The appId stays `com.nura.clinical` on
  purpose: changing it would install as a separate app instead of updating existing installs.
- **Release build:** `assembleDebug` produces an unsigned debug APK fine for personal use.
  For a signed release (`assembleRelease`), generate a keystore and configure signing in
  `android/app/build.gradle` (see Capacitor docs).
- **Offline self-test:** `node scripts/serve-www.mjs` serves `www/` with **no** `/api`
  backend on http://localhost:5050 — proves the bundle runs purely from `content.json`.
