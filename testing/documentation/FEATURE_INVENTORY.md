# Feature Inventory

| ID | Module | Web Route / Component | Android Activity / Fragment | Backend Endpoint |
|---|---|---|---|---|
| F-01 | Splash Screen | `/` (`SplashPage`) | `SplashActivity` | N/A |
| F-02 | User Login | `/login` (`LoginPage`) | `LoginActivity` | `POST /api/login.php` |
| F-03 | User Sign Up | `/signup` (`SignUpPage`) | `SignUpActivity` | `POST /api/signup.php` |
| F-04 | Forgot Password | `/forgot-password` (`ForgotPasswordPage`) | `ForgotPasswordActivity` | `POST /api/forgot_password.php` |
| F-05 | Home Dashboard | `/app/home` (`HomePage`) | `MainActivity` + `HomeFragment` | N/A |
| F-06 | Shade Generator | `/app/tools/shade-generator` | `ShadeGeneratorFragment` | N/A |
| F-07 | Color Harmony | `/app/tools/color-harmony` | `ColorHarmonyFragment` | N/A |
| F-08 | Color Converter | `/app/tools/color-converter` | `ColorConverterFragment` | N/A |
| F-09 | Color Name Finder | `/app/tools/color-name-finder` | `ColorNameFinderFragment` | N/A |
| F-10 | Contrast Checker | `/app/tools/contrast-checker` | `ContrastCheckerFragment` | N/A |
| F-11 | Palette Templates | `/app/tools/palette-templates` | `PaletteTemplatesFragment` | N/A |
| F-12 | Color Blindness Sim | `/app/tools/color-blindness` | `ColorBlindnessFragment` | N/A |
| F-13 | Mood to Palette | `/app/tools/text-to-palette` | `TextToPaletteActivity` | N/A |
| F-14 | Color Picker Hub | `/app/picker` | `ColorPickerFragment` | N/A |
| F-15 | Camera Color Picker | `/app/picker/camera` | `CameraFragment` | `POST /api/save_color.php` |
| F-16 | Image Color Picker | `/app/picker/image` | `ColorFromImageActivity` | `POST /api/save_color.php` |
| F-17 | Recent Colors | `/app/picker/recent` | `RecentColorsActivity` | N/A |
| F-18 | UI Score (ML) | `/app/ui-score` | `UiScoreActivity` | `POST /api/ui-score`, `POST /api/upload_ui.php` |
| F-19 | Color Lookup | `/app/lookup` | `ColorLookupActivity` | `GET /api/lookup_color.php` |
| F-20 | User Profile | `/app/profile` | `ProfileActivity` | N/A |
| F-21 | Uploaded Images | `/app/uploaded-images` | `UploadedImagesActivity` | `GET /api/get_ui_images.php` |
| F-22 | Captured Colors | `/app/captured-colors` | `CapturedColorsActivity` | `GET /api/get_colors.php` |
