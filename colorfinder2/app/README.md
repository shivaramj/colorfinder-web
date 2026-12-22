Demo Color Palette Generator (MVP)

How to run:
1. Open the project in Android Studio.
2. Add a MobileNetV2 TFLite model to `app/src/main/assets/mobilenet_v2_1.0_224.tflite` (optional). If omitted, a heuristic will be used.
3. (Optional) Add a `labels.txt` file mapping model output indices to labels.
4. Build and run on a device/emulator with gallery access.

Notes:
- The app uses TensorFlow Lite for optional inference and falls back to deterministic color heuristics for explainability.
- Image upload uses the system picker (no camera permission required).
