# 🚀 Quick Build Guide - 5 Minutes to Working App

## Why You Must Build (Not Use Expo Go)

**Expo Go = Pre-built binary** → Doesn't have our WebView modifications  
**Native Build = Custom build** → Includes our `setUideViewPort(true)` patch

## Fastest Method: Local Android Build

### Prerequisites (One-Time Setup - 10 minutes)
```bash
# Install Android Studio from: https://developer.android.com/studio
# During installation, include:
# - Android SDK
# - Android SDK Platform
# - Android Virtual Device (for emulator)
```

### Environment Setup (One-Time)
```bash
# Add to ~/.bashrc or ~/.zshrc:
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Reload shell
source ~/.bashrc  # or source ~/.zshrc
```

### Build Steps (2 Minutes)
```bash
# 1. Navigate to project
cd /app/frontend

# 2. Build and install (handles everything automatically)
npx expo run:android

# This will:
# ✅ Apply the native WebView patch
# ✅ Build APK with modifications
# ✅ Install on connected device/emulator
# ✅ Launch the app

# Wait 1-2 minutes for build to complete
```

### Connect Device (Choose One)

**Option A: USB Device**
```bash
# 1. Enable USB Debugging on Android:
#    Settings → About Phone → Tap "Build Number" 7 times
#    Settings → Developer Options → Enable "USB Debugging"

# 2. Connect USB cable

# 3. Verify connection
adb devices
# Should show: <device-id>    device
```

**Option B: Emulator**
```bash
# 1. Open Android Studio
# 2. Tools → Device Manager
# 3. Create Virtual Device → Select Pixel 5 → Download System Image (API 33)
# 4. Start emulator
# 5. Verify: adb devices
```

### Expected Timeline
- First build: 2-3 minutes
- Subsequent builds: 30-60 seconds
- Total from zero to working app: 15 minutes (including Android Studio setup)

## Alternative: EAS Build (No Android Studio Needed)

If you don't want to install Android Studio:

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Build (cloud-based, takes 10-15 min)
cd /app/frontend
eas build --platform android --profile preview

# 4. Download APK and install on device
# You'll get a download link when build completes
```

## After Building: Testing

1. **Launch app** on Android device
2. **Grant location permission**
3. **Navigate to hrms.superworks.com**
4. **Test desktop features** - should ALL work now
5. **Debug mode**: Long-press bug icon, tap to verify
   - Should show: `max-width:768px: false` ✓

## Common Issues

**"Command not found: adb"**
→ Android SDK not in PATH, add ANDROID_HOME to environment

**"No devices found"**
→ Enable USB debugging OR start emulator

**"Build failed"**
→ Run `cd android && ./gradlew clean` then try again

**Still shows mobile after build**
→ Check debug mode output, verify `window.innerWidth = 1920`

## Why This Works (Technical)

When you build natively:
1. Our patch modifies `RNCWebViewManagerImpl.kt` 
2. Adds `settings.useWideViewPort = true` at compile-time
3. Android WebView CSS engine now sees 1920px viewport
4. HRMS site's `@media (max-width: 768px)` evaluates to FALSE
5. Desktop features become accessible

## Time Investment
- First time: 15-20 minutes (includes setup)
- After setup: 2-3 minutes per build
- This is the ONLY way to make it work - no shortcuts exist

## Need Help?
If you hit issues during build, share the error message and I'll help debug.
