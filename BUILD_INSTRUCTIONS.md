# Building DeskBrowse for Android

## ⚠️ CRITICAL: Cannot Use Expo Go

This app **REQUIRES native Android modifications** and will NOT work in Expo Go. You must build the app with one of the methods below.

## 📱 Build Methods

### Option 1: Local Build (Recommended for Development)

**Requirements:**
- Android Studio installed
- Android SDK configured
- USB debugging enabled on Android device OR Android emulator running

**Steps:**
```bash
# 1. Install dependencies
cd /app/frontend
yarn install

# 2. Build and run on connected device/emulator
npx expo run:android

# This will:
# - Apply the native WebView patch automatically (via postinstall)
# - Build the APK
# - Install and launch on your device
```

### Option 2: EAS Build (Cloud-Based, No Local Setup Required)

**Requirements:**
- EAS CLI installed: `npm install -g eas-cli`
- Expo account (free)

**Steps:**
```bash
# 1. Login to Expo
eas login

# 2. Configure EAS (first time only)
cd /app/frontend
eas build:configure

# 3. Build for Android
eas build --platform android --profile development

# OR for production APK:
eas build --platform android --profile production

# 4. Download and install the APK on your device
# The build will take 10-15 minutes and provide a download link
```

### Option 3: Bare Workflow (Advanced)

```bash
# 1. Eject to bare workflow
cd /app/frontend
npx expo prebuild

# 2. Build with Gradle
npx expo run:android

# OR manually with Android Studio:
# Open android/ folder in Android Studio and build
```

## 🧪 Testing After Build

1. **Launch the app** on your Android device
2. **Grant location permissions** when prompted
3. **Default loads**: https://hrms.superworks.com
4. **Verify desktop experience**:
   - Long-press the bug icon (turns green = debug mode enabled)
   - Tap the bug icon
   - Check alert shows:
     ```
     window.innerWidth: 1920
     max-width:768px: false  ← Should be FALSE for desktop
     pointer:coarse: false
     maxTouchPoints: 0
     ```
5. **Test HRMS site**: All desktop features should be accessible

## 📝 Build Profiles (eas.json)

If using EAS Build, you can create different profiles:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": {
        "gradleCommand": ":app:assembleDebug"
      }
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

## 🐛 Troubleshooting

### Build Issues

**"react-native-webview patch not applied"**
```bash
cd /app/frontend
yarn install  # Triggers postinstall: patch-package
# Verify: ls patches/  # Should show react-native-webview+13.15.0.patch
```

**"Android SDK not found"**
```bash
# Install Android Studio
# Set ANDROID_HOME environment variable
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

**"No connected devices"**
```bash
# Check connected devices
adb devices

# If empty:
# - Enable USB debugging on Android device
# - OR start Android emulator from Android Studio
```

### Runtime Issues

**Desktop experience not working**
- Verify you're NOT using Expo Go
- Check debug mode (bug icon) shows desktop values
- If `max-width:768px` is still `true`, the native patch didn't apply

**Location not working**
- Grant location permissions in Android settings
- Check app.json has `ACCESS_FINE_LOCATION` permission
- Try Settings → Apps → DeskBrowse → Permissions

## 🚀 Quick Start (Fastest Method)

If you want the quickest path to testing:

```bash
# 1. One-command build and run (requires Android Studio + device)
cd /app/frontend && npx expo run:android

# This handles everything automatically:
# - Applies patches
# - Builds APK
# - Installs on device
# - Launches app

# 2. Test immediately:
# - Long-press bug icon
# - Tap bug icon
# - Verify desktop spoofing
```

## 📦 Production APK

To create a signed APK for distribution:

```bash
# Using EAS Build
eas build --platform android --profile production

# OR manually:
cd android
./gradlew assembleRelease
# APK will be in: android/app/build/outputs/apk/release/
```

## 🔐 Signing (For Production)

For production builds, you'll need a signing key:

```bash
# Generate keystore
keytool -genkeypair -v -storetype PKCS12 -keystore deskbrowse.keystore -alias deskbrowse -keyalg RSA -keysize 2048 -validity 10000

# Configure in android/gradle.properties or use EAS credentials
```

## ℹ️ Why These Steps?

The native Android WebView patch (`setUseWideViewPort = true`) must be:
1. Applied to node_modules (via patch-package)
2. Compiled into the native binary (via expo run:android or EAS build)

This is why Expo Go (pre-built binary) cannot run this app - it doesn't include our modifications.
