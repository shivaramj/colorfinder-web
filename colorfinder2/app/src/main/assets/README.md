Place the MobileNetV2 TFLite model and labels in this assets folder for offline inference.

Expected files:
- mobilenet_v2_1.0_224.tflite  (TensorFlow Lite MobileNetV2 model trained on ImageNet)
- labels.txt  (optional) — newline-separated labels mapping model output indices to human-readable labels

If the TFLite model is not present, the app will use a deterministic heuristic (color-based) fallback so the demo remains functional.

To obtain a TFLite MobileNetV2 model, you can download one from TensorFlow Hub or convert a TF SavedModel. For demo use, any MobileNetV2 224x224 classifier with a corresponding labels.txt should work.
