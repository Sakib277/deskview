# DeskBrowse - Desktop Experience Mobile Browser

A React Native (Expo) mobile browser designed specifically for accessing HRMS sites (like hrms.superworks.com) with **full desktop experience** on Android devices.

## 🎯 Purpose

Many HRMS (Human Resource Management System) websites restrict features on mobile using CSS `@media (max-width: 768px)` queries. DeskBrowse bypasses these restrictions by:

1. **Native Android WebView Patching**: Enables `setUseWideViewPort(true)` at the Android native level, making CSS media queries see a desktop-width viewport
2. **Desktop User-Agent Spoofing**: Presents as Chrome on Windows
3. **Navigator API Overrides**: Spoofs `navigator.maxTouchPoints`, `navigator.platform`, etc.
4. **GPS Location Integration**: Pre-warms location for HRMS check-in features

## 🚀 Key Features

- ✅ **Full Desktop Website Experience** - Access all desktop-only features on mobile
- ✅ **Native Android WebView Patch** - The only solution that works for CSS @media queries
- ✅ **GPS Location Support** - For HRMS attendance/check-in features
- ✅ **Simple Browser UI** - Address bar, back/forward/refresh buttons
- ✅ **Debug Mode** - Verify desktop spoofing is working (long-press bug icon)
- ✅ **Default HRMS URL** - Opens hrms.superworks.com by default

## 📋 Prerequisites

**CRITICAL**: This app requires native Android modifications and **CANNOT run in Expo Go**.

### Required:
- **expo-dev-client** OR **bare workflow** OR **EAS Build**
- Android device/emulator
- Expo CLI

### Build Commands:
```bash
# For local development (requires Android Studio):
npx expo run:android

# OR use EAS Build (cloud-based):
npm install -g eas-cli
eas build --platform android --profile preview
```

## 🛠️ Technical Implementation

### Part 1: Native Android Patch (Critical)

The app uses `patch-package` to modify `react-native-webview` at the native Android level:

**File**: `/patches/react-native-webview+13.15.0.patch`

```kotlin
// Added to RNCWebViewManagerImpl.kt
settings.useWideViewPort = true
settings.loadWithOverviewMode = true
```

**Why this works**:
- `useWideViewPort = true`: Forces Android WebView to use desktop-width viewport (980px+) for CSS media query evaluation
- `loadWithOverviewMode = true`: Scales content to fit screen width initially
- This happens **before** CSS engine evaluates @media queries, unlike JavaScript which runs too late

### Part 2: JavaScript Spoofing Layer

On top of the native patch, the app injects JavaScript to spoof:

```javascript
// Navigator properties
navigator.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ...'
navigator.platform = 'Win32'
navigator.maxTouchPoints = 0
navigator.userAgentData.mobile = false

// Screen dimensions (for JS-based checks)
window.innerWidth = 1920
screen.width = 1920

// Media queries (for JS hooks)
window.matchMedia('(max-width:768px)').matches = false
window.matchMedia('(pointer:fine)').matches = true

// Touch events removal
delete window.ontouchstart
```

### Part 3: GPS Location Bridge

Pre-warms location on app launch and bridges to WebView:

```javascript
// Expo Location → WebView injection
navigator.geolocation.getCurrentPosition = (callback) => {
  callback({
    coords: { latitude: X, longitude: Y, accuracy: Z },
    timestamp: Date.now()
  });
};
```

## 📱 Usage

1. **Launch the app** (requires expo-dev-client build)
2. **Grant location permissions** when prompted
3. **Default loads**: https://hrms.superworks.com
4. **Navigate**: Use address bar to visit other sites
5. **Debug**: Long-press the bug icon to enable debug mode, then tap it to see spoofing verification

### Navigation Controls:
- **← →** Back/Forward buttons
- **↻** Refresh current page
- **🌐** Navigate to URL in address bar
- **🐛** Debug mode (long-press to toggle, tap to test)

## 🧪 Verification

To verify desktop spoofing is working:

1. Long-press the **bug icon** to enable debug mode (turns green)
2. Tap the **bug icon** to run diagnostics
3. Check the alert shows:
   ```
   window.innerWidth: 1920
   max-width:768px: false  ← Key indicator
   pointer:coarse: false
   maxTouchPoints: 0
   ```

## 🏗️ Project Structure

```
/app/frontend/
├── app/
│   └── index.tsx                 # Main browser component
├── patches/
│   └── react-native-webview+13.15.0.patch  # Native Android patch
├── app.json                      # Expo config with Android permissions
├── package.json                  # Dependencies + postinstall script
└── README.md                     # This file
```

## 🔧 Dependencies

- `expo` v54
- `react-native-webview` v13.15.0 (with native patch)
- `expo-location` v55 (GPS integration)
- `patch-package` v8 (native modifications)
- `expo-router` v6 (navigation)

## 🚨 Important Notes

### Why Expo Go Doesn't Work:
Expo Go uses a pre-built binary that **does not include our native Android patches**. The `setUseWideViewPort` setting MUST be enabled at compile-time.

### Why JavaScript-Only Solutions Fail:
Many tutorials suggest using `injectedJavaScriptBeforeContentLoaded` to override `window.innerWidth`. This **DOES NOT WORK** for CSS media queries because:
1. Android WebView's CSS engine evaluates `@media (max-width: 768px)` **before** JavaScript runs
2. The CSS layout is already decided by the time JS executes
3. Only native `setUseWideViewPort(true)` affects the CSS engine's viewport

### Building the App:
```bash
# Option 1: Local build (requires Android Studio + SDK)
npx expo run:android

# Option 2: EAS Build (cloud-based, easiest)
npx eas build --platform android --profile development
# Then install the APK on your device

# Option 3: Bare workflow
npx expo prebuild
npx expo run:android
```

## 🔍 Troubleshooting

**Problem**: App doesn't show desktop version
- **Solution**: Ensure you built with `expo-dev-client` or `eas build`, NOT Expo Go
- **Check**: Run debug mode - `max-width:768px` should be `false`

**Problem**: Location not working
- **Solution**: Grant location permissions in Android settings
- **Check**: Ensure `ACCESS_FINE_LOCATION` is in app.json

**Problem**: Patch not applying
- **Solution**: Run `yarn install` (triggers `postinstall: patch-package`)
- **Check**: Verify patch file exists in `/patches/`

## 📄 License

MIT

## 🎓 Technical Background

### The Root Cause
According to [Android WebView documentation](https://developer.android.com/reference/android/webkit/WebSettings#setUseWideViewPort(boolean)):

> "If the page has the viewport meta tag specified, the width value will be used. If the viewport tag is not specified, the calculation will be done based on the content width."

By default, Android WebView uses the **physical device width** (e.g., 360px) for CSS layout, causing `@media (max-width: 768px)` to match on all mobile devices.

`setUseWideViewPort(true)` changes this behavior to use a **desktop-width viewport** (980px default), making desktop media queries match instead.

### Why Our Approach is Unique
Most "mobile desktop browser" apps only change the User-Agent string. This doesn't solve CSS media query restrictions because the UA string doesn't affect CSS rendering.

DeskBrowse is one of the few solutions that **combines**:
1. Native Android WebView configuration (fixes CSS)
2. JavaScript spoofing (fixes JS-based detection)
3. HTTP headers (fixes server-side detection)
4. Location bridging (fixes HRMS features)

This comprehensive approach ensures the **full desktop experience**, not just a desktop User-Agent.

## 🤝 Contributing

This is a specialized tool for accessing desktop-only HRMS features on mobile. If you find it useful or have improvements, contributions are welcome!

## ⚠️ Disclaimer

This app is designed for accessing your own HRMS accounts on mobile devices. It bypasses CSS-based mobile restrictions but does not hack or circumvent security measures. Use responsibly and in accordance with your organization's policies.
