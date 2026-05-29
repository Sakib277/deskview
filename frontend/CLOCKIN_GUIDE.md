# DeskBrowse — Clock-in Fix: Build & Use Guide

This guide gets you an installable Android APK that opens your HRMS with a
**real desktop identity**, so the clock-in / punch button is no longer hidden.

## Why your earlier attempts failed (and what changed)

Switching the User-Agent and spoofing `navigator` in JavaScript is not enough.
Modern Chrome / Android WebView sends **User-Agent Client Hint headers** on
every HTTP request:

```
Sec-CH-UA-Mobile: ?1          <- "I am mobile"
Sec-CH-UA-Platform: "Android"
```

JavaScript **cannot** change these outgoing headers, and `source.headers` only
applies to the very first request — after you log in (a POST + redirect) the
real `?1` comes back and the server renders the mobile page again, with the
clock-in button missing. That is the cat you could never catch.

### What this build adds

1. **Native client-hints override** (`patches/react-native-webview+13.15.0.patch`)
   Sets `Sec-CH-UA-Mobile: ?0` and `Sec-CH-UA-Platform: "Windows"` at the engine
   level, on **every** request, including after login. This is the root-cause fix.
2. **Reveal engine** (in `app/index.tsx`) — if the button is in the page but
   hidden/disabled by a mobile rule, it force-shows and re-enables it. It runs
   on load, on every DOM change, and for the first 60s.
3. **Wide viewport + desktop UA + navigator spoofing** (already present).
4. **Better debug panel** to see exactly what the site detects.

## Build the APK (cloud, free — ~15-20 min)

You need a free Expo account (expo.dev). No Android Studio required.

```bash
cd frontend

# 1. install deps (this also applies the native patch via postinstall)
npm install      # or: yarn install

# 2. install the EAS build tool
npm install -g eas-cli

# 3. log in (creates a free account if you don't have one)
eas login

# 4. link the project (first time only — accept the prompts)
eas init

# 5. build a sideloadable APK
eas build --platform android --profile preview
```

When it finishes, EAS prints a URL. Open it on your phone, download the APK,
and install it (you may need to allow "install from unknown sources").

> Tip: `eas build ... --profile preview` produces a plain `.apk` because of the
> `"buildType": "apk"` setting in `eas.json`. The `production` profile makes an
> `.aab` for the Play Store instead — you don't want that for sideloading.

## Using it

1. Open the app. Grant **Location** permission (needed for HRMS check-in).
2. It loads `https://hrms.superworks.com` by default. Type any URL in the bar to
   change it.
3. Log in and clock in.

## If the button still doesn't show — diagnose on the phone

1. **Long-press** the 🐛 bug icon → it turns green (debug mode on).
2. Navigate to the page where clock-in should be.
3. **Tap** the 🐛 icon → a popup shows the diagnostics. Look at:
   - `uaData.mobile` → should be **false**
   - `max-width:768px` → should be **false**
   - `candidates_found` → how many clock-in-like buttons exist, and how many are
     still hidden/disabled

Read it like this:
- **`candidates_found: 0`** → the server never sent the button. The client-hints
  fix should solve this; if `uaData.mobile` is still `true`, your device's
  Android System WebView is old — update "Android System WebView" + Chrome from
  the Play Store, then retry.
- **`candidates_found: 1 (still hidden/disabled: 1)`** → the button exists but a
  rule is still hiding it. Tell me the page and I'll tighten the reveal engine.
- **`candidates_found: 1 (still hidden/disabled: 0)`** → it's visible; scroll/look
  again, it should be tappable.

## Local build instead (if you have Android Studio)

```bash
cd frontend
npm install
npx expo run:android
```

## Notes

- Android only. iOS WebView can't override client hints the same way.
- The native patch needs Android System WebView ≥ ~114 (any phone updated in the
  last ~2 years). Keep WebView/Chrome updated via the Play Store.
