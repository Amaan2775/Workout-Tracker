# Workout Tracker

A free, open-source workout tracker for any kind of training: weights, bodyweight, resistance bands and timed exercises. No account, no ads. Your data stays on your device.

- Routines, live sessions with rest timer, history, personal records, charts
- Tracking types: reps and weight, reps only, reps and band level, time
- Local profile with goal, weekly target, BMI and stats
- JSON backup and import, PDF report
- Bordeaux (dark) and Oat (light) themes

## Install on Android

1. Open the [Releases](../../releases) page and download the latest `workout-tracker-*.apk` on your phone.
2. Open the file. If Android asks, allow installs from your browser or file manager ("Install unknown apps").
3. Tap Install.

Data is stored in the app on your phone. Use Profile, then "Back up my data" before uninstalling or changing phones.

## Run in the browser

```
npm install
npm run dev
```

## Build the Android app yourself

Needs Node 24, JDK 21 and the Android SDK.

```
npm install
npm run android:sync
cd android
./gradlew assembleDebug
```

The APK is in `android/app/build/outputs/apk/debug/`. `npm run android:open` opens the project in Android Studio.

## Releases (maintainers)

Easiest: Actions tab, "Android APK", "Run workflow", type a version such as `1.0.0`. It builds the APK and publishes it on the Releases page, where it downloads as a plain `.apk` (no zip). Leave the version empty to only build a test APK as a zipped artifact.

Or push a tag:

```
git tag v1.0.0
git push origin v1.0.0
```

You can also run the "Android APK" workflow by hand from the Actions tab; the APK is attached to the run.

Without secrets, CI builds a debug APK. For a signed release APK that can update in place, add these repository secrets (Settings, Secrets and variables, Actions):

| Secret | Value |
|---|---|
| `KEYSTORE_BASE64` | your keystore file, base64 encoded |
| `KEYSTORE_PASSWORD` | keystore password |
| `KEY_ALIAS` | key alias |
| `KEY_PASSWORD` | key password |

Create a keystore once and keep it safe. If you lose it, users cannot update the app without uninstalling:

```
keytool -genkeypair -v -keystore release.keystore -alias workout -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 release.keystore
```

Never commit the keystore.

## Stack

React, Vite, Material UI, Chart.js, Capacitor (Android).
