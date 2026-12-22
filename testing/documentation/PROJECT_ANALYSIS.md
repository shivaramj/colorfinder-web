# Color Finder — Project Analysis (Phase 1)

## 1. Workspace Overview
Color Finder (`colorfinder2`) is a full-stack design system & color analysis platform consisting of:
- **Android Application**: `C:\Users\Shivaram\Downloads\app\shiva app\shiva app\colorfinder2\colorfinder2` (Java/Kotlin, XML + Jetpack Compose, Gradle 8.13, `compileSdk 36`, `minSdk 29`, `targetSdk 34`, package `com.example.colorfinder2`).
- **Web Application**: `C:\Users\Shivaram\.gemini\antigravity\scratch\colorfinder-web` (Vite 8 + React 19 + TypeScript + Tailwind CSS v4 + React Router v7).
- **PHP Backend API**: `C:\xampp\htdocs\colorfinder2` (PHP 8.1 + PDO MySQL with SQLite fallback).
- **Python ML Backend**: `C:\Users\Shivaram\.gemini\antigravity\scratch\colorfinder-web\backend` (FastAPI + Uvicorn + `ai-edge-litert` hosting `ui_score_model.tflite`).
- **Database**: MySQL / MariaDB (`colorfinder` schema with `users`, `colors`, `uploaded_images` tables; isolated `colorfinder_test` used for testing).

## 2. Authentication & User Roles
- **Authentication**: Email + password login (`POST /api/login.php`), user registration (`POST /api/signup.php`), and password reset (`POST /api/forgot_password.php`) using PHP `password_hash` (`PASSWORD_DEFAULT` / bcrypt) and `password_verify`.
- **Roles**: Standard Designer user (`users` table). Web client also supports local session persistence via `localStorage`.

## 3. Core Modules
1. **Splash & Authentication**: Splash screen (`SplashActivity` / `SplashPage`), Login, Sign Up, Forgot Password, Profile, Logout.
2. **Color Design Tools**: Shade Generator, Color Harmony (6 harmony modes), Color Converter (HEX/RGB/HSL/CMYK), Color Name Finder, Contrast Checker (WCAG AA/AAA), Palette Templates, Color Blindness Simulator (Protanopia, Deuteranopia, Tritanopia), Mood/Text to Palette.
3. **Color Extraction**: Live Camera Color Picker, Image Pixel Color Picker, Recent Colors.
4. **Color Lookup**: 127K-line `color_lookup.json` search (exact, partial, Levenshtein fuzzy match) + PHP `lookup_color.php`.
5. **UI Score (ML)**: `ui_score_model.tflite` (224x224 RGB normalized float32 -> 0–100 score) executed natively on Android (`UiScoreActivity`) and via FastAPI (`/api/ui-score`) on Web, with upload history persistence.
