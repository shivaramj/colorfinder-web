import * as tf from '@tensorflow/tfjs';
import { loadTFLiteModel, setWasmPath, type TFLiteModel } from '@tensorflow/tfjs-tflite';

let wasmConfigured = false;
let modelPromise: Promise<TFLiteModel> | null = null;

async function getUiScoreModel(): Promise<TFLiteModel> {
  if (!wasmConfigured) {
    setWasmPath('/tflite-wasm/');
    wasmConfigured = true;
  }
  if (!modelPromise) {
    modelPromise = loadTFLiteModel('/models/ui_score_model.tflite').catch((err) => {
      modelPromise = null;
      throw err;
    });
  }
  return modelPromise;
}

/**
 * Runs ui_score_model.tflite directly in the browser using @tensorflow/tfjs-tflite.
 * Matches Android UiScoreActivity.java: 224x224 RGB normalized to [0, 1] float32.
 */
export async function runBrowserTfliteScore(img: HTMLImageElement): Promise<number> {
  const model = await getUiScoreModel();
  const outputTensor = tf.tidy(() => {
    const pixels = tf.browser.fromPixels(img);
    const resized = tf.image.resizeBilinear(pixels, [224, 224]);
    const normalized = resized.toFloat().div(255.0).expandDims(0);
    return model.predict(normalized as unknown as Parameters<TFLiteModel['predict']>[0]) as unknown as tf.Tensor;
  });

  try {
    const data = await outputTensor.data();
    const raw = Number(data[0] ?? 0);
    const clamped = Math.max(0, Math.min(100, raw));
    return Math.round(clamped * 100) / 100;
  } finally {
    outputTensor.dispose();
  }
}
