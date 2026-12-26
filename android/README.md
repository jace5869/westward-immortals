# The Android app

The app is the game itself in a thin shell: `GameActivity.java` shows the page in Android's own browser engine, full screen, with every file inside the app. It asks for no permissions and never goes online. Nothing in `src/` is copied or changed for Android, so a change to the game reaches every version.

## Build
You need a JDK (17 or newer) and the Android SDK with platform 36, and `ANDROID_HOME` pointing at it.
```
npm run build:android      # = node build.js android, then ./gradlew assembleRelease
```
The app is `android/app/build/outputs/apk/release/app-release.apk`. Copy it to a phone and tap it, or run `adb install -r` on it.

- `node build.js android` puts the game in `app/src/main/assets/www` (not in git) with the phone settings and the light heroes, and writes a version number that always goes up.
- Progress is kept inside the app. It is separate from the progress in a browser.
- Needs Android 8 or newer with an up-to-date Android System WebView.

## Two keys, two purposes
`app/test.keystore` is a **test** key, public on purpose, so that every build installs over the last one. It protects nothing. For the Play Store, make a private key, keep it out of this repo, and build with `./gradlew bundleRelease` using that key.

## Icon
`node tools/cap.js tools/app-icon.js '{"out":"/tmp/icon.png"}' && python3 tools/app-icon.py /tmp/icon.png`
