# Testing Guide for Mindful Companion App

## 🖥️ Testing on PC (Web Browser)

### Option 1: Web Browser (Easiest)
1. Open terminal in the project folder
2. Run: `npm run start:web`
3. Wait for it to compile
4. It will automatically open in your default browser
5. You can test all features in the browser!

### Option 2: Android Emulator (Full Mobile Experience)
1. Install Android Studio
2. Set up an Android Virtual Device (AVD)
3. Run: `npm run android`
4. The app will open in the emulator

### Option 3: iOS Simulator (Mac Only)
1. Install Xcode
2. Run: `npm run ios`
3. The app will open in iOS Simulator

## 📱 Testing on Phone (Expo Go)

### Steps:
1. Install Expo Go app from App Store (iOS) or Play Store (Android)
2. Open terminal in project folder
3. Run: `npm run start` or `npm run start:clear`
4. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app
5. The app will load on your phone

## 🔧 Troubleshooting Icons

If icons are not showing:

1. **Clear cache and restart:**
   ```bash
   npm run start:clear
   ```

2. **Reinstall dependencies:**
   ```bash
   npm install
   npm run start:clear
   ```

3. **Check Expo Go version:**
   - Make sure Expo Go is updated to the latest version
   - The app uses Expo SDK 54

4. **Try web version first:**
   ```bash
   npm run start:web
   ```
   If icons work in web, the issue is with Expo Go, not the code.

## 📝 Available Commands

- `npm run start` - Start Expo dev server
- `npm run start:clear` - Start with cleared cache
- `npm run start:web` - Start web version (PC testing)
- `npm run android` - Run on Android emulator
- `npm run ios` - Run on iOS simulator (Mac only)

## 🎯 Recommended Testing Flow

1. **First:** Test on web (`npm run start:web`) to verify all features work
2. **Then:** Test on phone with Expo Go
3. **Finally:** Build standalone app if everything works

## 💡 Tips

- Web version is fastest for quick testing
- Use `start:clear` if you see weird errors
- Icons should work in both web and Expo Go
- If icons don't show, try restarting Expo Go app

