# Appium Android Testing Guide
- Uses Appium 2.x + `uiautomator2@3.9.2` + `webdriverio` (`page-objects/android/`).
- Target APK: `ANDROID_APP_PATH` (`com.example.colorfinder2`, `.SplashActivity`).
- Verify device: `adb devices`. Start Appium: `npx appium --port 4723`.
- Run: `npm run test:android`. If Appium/device is unavailable, affected tests are marked `BLOCKED` without fabricating results.
