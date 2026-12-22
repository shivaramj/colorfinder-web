import io
import os
from pathlib import Path
from typing import Any

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

try:
    from ai_edge_litert.interpreter import Interpreter  # type: ignore
except ImportError:
    import tensorflow as tf  # type: ignore
    Interpreter = tf.lite.Interpreter

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = Path(os.environ.get("UI_SCORE_MODEL_PATH", str(BASE_DIR / "ui_score_model.tflite")))

app = FastAPI(title="Color Finder UI Score API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

interpreter: Any = None
input_details: Any = None
output_details: Any = None


@app.on_event("startup")
def load_model() -> None:
    global interpreter, input_details, output_details
    if not MODEL_PATH.exists():
        raise RuntimeError(f"TFLite model not found at {MODEL_PATH}")
    interpreter = Interpreter(model_path=str(MODEL_PATH))
    interpreter.allocate_tensors()
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "model_loaded": interpreter is not None,
        "model_path": str(MODEL_PATH.name),
    }


@app.post("/api/ui-score")
async def score_ui(image: UploadFile = File(...)) -> dict[str, Any]:
    if interpreter is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    raw = await image.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty image upload")

    try:
        pil_img = Image.open(io.BytesIO(raw)).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {exc}") from exc

    # Match UiScoreActivity.java: 224x224 RGB normalized to [0, 1] float32
    resized = pil_img.resize((224, 224), Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    input_tensor = np.expand_dims(arr, axis=0)

    interpreter.set_tensor(input_details[0]["index"], input_tensor)
    interpreter.invoke()
    output = interpreter.get_tensor(output_details[0]["index"])

    raw_score = float(np.squeeze(output))
    clamped = max(0.0, min(100.0, raw_score))

    return {
        "success": True,
        "score": round(clamped, 2),
        "source": "tflite",
        "model": MODEL_PATH.name,
    }
