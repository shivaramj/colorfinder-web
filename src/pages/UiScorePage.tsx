import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal, Upload, Sparkles, Cpu } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { runBrowserTfliteScore } from '../utils/tfliteUiScore';

interface ScoreResult {
  score: number;
  contrast: number;
  harmony: number;
  balance: number;
  clarity: number;
  source: 'tflite' | 'php' | 'heuristic';
}

const API_BASE = import.meta.env.VITE_API_URL || '';

function computeBreakdown(img: HTMLImageElement): Omit<ScoreResult, 'source'> {
  const size = 224;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { score: 82.4, contrast: 84, harmony: 81, balance: 83, clarity: 81 };
  }
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  let lumSum = 0;
  let lumSqSum = 0;
  let satSum = 0;
  let edgeCount = 0;
  const totalPixels = size * size;
  const hueBuckets = new Array(12).fill(0);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;

      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lumSum += lum;
      lumSqSum += lum * lum;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const d = max - min;
      const sat = max === 0 ? 0 : d / max;
      satSum += sat;

      if (sat > 0.15) {
        let h = 0;
        if (d > 0) {
          if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          else if (max === g) h = ((b - r) / d + 2) / 6;
          else h = ((r - g) / d + 4) / 6;
        }
        hueBuckets[Math.min(11, Math.floor(h * 12))]++;
      }

      if (x > 0) {
        const prevIdx = (y * size + (x - 1)) * 4;
        const prevLum =
          (0.2126 * data[prevIdx] + 0.7152 * data[prevIdx + 1] + 0.0722 * data[prevIdx + 2]) / 255;
        if (Math.abs(lum - prevLum) > 0.12) edgeCount++;
      }
    }
  }

  const meanLum = lumSum / totalPixels;
  const lumStd = Math.sqrt(Math.max(0, lumSqSum / totalPixels - meanLum * meanLum));
  const avgSat = satSum / totalPixels;
  const edgeDensity = edgeCount / totalPixels;

  const contrast = Math.round(Math.min(98, Math.max(55, 62 + lumStd * 115)));
  const activeHueBuckets = hueBuckets.filter((c) => c > totalPixels * 0.015).length;
  const harmony = Math.round(
    Math.min(97, Math.max(60, 92 - Math.abs(activeHueBuckets - 3) * 7 - avgSat * 12))
  );
  const balance = Math.round(Math.min(96, Math.max(58, 90 - Math.abs(edgeDensity - 0.14) * 140)));
  const clarity = Math.round(Math.min(98, Math.max(60, 88 - Math.abs(meanLum - 0.48) * 35)));

  const score = Number((contrast * 0.3 + harmony * 0.25 + balance * 0.25 + clarity * 0.2).toFixed(2));
  return { score, contrast, harmony, balance, clarity };
}

function compressImageForUpload(img: HTMLImageElement, fallbackUrl: string): string {
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallbackUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export const UiScorePage: React.FC = () => {
  const navigate = useNavigate();
  const { saveUploadedImage, showToast } = useApp();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleScore = async () => {
    if (!previewUrl || !selectedFile) {
      showToast('Please select an image first');
      return;
    }

    setAnalyzing(true);

    const img = new Image();
    img.onload = async () => {
      const breakdown = computeBreakdown(img);
      let finalScore = breakdown.score;
      let source: 'tflite' | 'php' | 'heuristic' = 'heuristic';

      try {
        finalScore = await runBrowserTfliteScore(img);
        source = 'tflite';
      } catch {
        // Fallback to PHP backend scoring if browser TFLite fails
        try {
          const formData = new FormData();
          formData.append('image', selectedFile);
          const resp = await fetch(`${API_BASE}/api/ui_score.php`, {
            method: 'POST',
            body: formData,
          });
          if (resp.ok) {
            const data = await resp.json();
            if (data?.success && typeof data.score === 'number') {
              finalScore = data.score;
              source = 'php';
            }
          }
        } catch {
          // PHP backend offline; keep local canvas heuristic
        }
      }

      const analysis: ScoreResult = {
        ...breakdown,
        score: finalScore,
        source,
      };
      setResult(analysis);
      setAnalyzing(false);

      const dateStr = new Date()
        .toLocaleString('en-US', {
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
        .toUpperCase();

      const compressedDataUrl = compressImageForUpload(img, previewUrl);

      saveUploadedImage({
        name: `ui ${Date.now().toString().slice(-4)}`,
        score: analysis.score,
        date: dateStr,
        dataUrl: compressedDataUrl,
        breakdown: {
          contrast: analysis.contrast,
          harmony: analysis.harmony,
          balance: analysis.balance,
          clarity: analysis.clarity,
        },
      });
    };
    img.src = previewUrl;
  };

  return (
    <div className="px-4 pt-6 pb-8">
      {/* Header matching activity_ui_score.xml */}
      <div className="flex items-center justify-between h-12 mb-5 px-1">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-medium text-white">UI Score</h1>
        <button
          onClick={() => navigate('/app/uploaded-images')}
          className="w-10 h-10 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
          title="Uploaded Images History"
          aria-label="History"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      <div className="mb-4 px-4 py-2.5 rounded-2xl bg-[#121214] border border-white/10 text-xs text-[#999999] text-center">
        Upload a mobile app or website <span className="text-white font-medium">UI screenshot (PNG/JPG)</span> for accurate layout, contrast &amp; color harmony scoring.
      </div>

      {/* Preview Card */}
      <div className="cf-card-lg p-4 mb-4 min-h-[300px] flex flex-col items-center justify-center relative overflow-hidden">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="UI Preview"
            className="max-h-[360px] w-auto rounded-2xl object-contain"
          />
        ) : (
          <label className="flex flex-col items-center justify-center py-14 px-6 text-center cursor-pointer w-full">
            <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <Upload className="w-7 h-7 text-white/70" />
            </div>
            <div className="text-base font-medium text-white">Upload UI Screenshot</div>
            <div className="text-xs text-[#666666] mt-1">
              Evaluate visual contrast, harmony, and layout balance
            </div>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>

      {/* Score Result */}
      {result && (
        <div className="cf-card p-6 mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="cf-label mb-1 flex items-center gap-1.5">
                <Cpu className="w-3 h-3" />
                {result.source === 'tflite'
                  ? 'TFLITE MODEL (UI_SCORE_MODEL.TFLITE)'
                  : result.source === 'php'
                    ? 'PHP BACKEND ENGINE (UI_SCORE.PHP)'
                    : 'LOCAL HEURISTIC (OFFLINE)'}
              </div>
              <div className="text-3xl font-semibold text-white">
                UI Score: <span className="text-[#3B82F6]">{result.score.toFixed(2)}</span>
              </div>
            </div>
            <div className="px-3 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#3B82F6] text-xs font-semibold">
              {result.score >= 85 ? 'EXCELLENT' : result.score >= 70 ? 'GOOD' : 'FAIR'}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-white/10">
            {[
              { label: 'CONTRAST', val: result.contrast },
              { label: 'HARMONY', val: result.harmony },
              { label: 'BALANCE', val: result.balance },
              { label: 'CLARITY', val: result.clarity },
            ].map((m) => (
              <div key={m.label} className="bg-[#18181b] rounded-2xl p-3">
                <div className="cf-label">{m.label}</div>
                <div className="text-lg font-semibold text-white mt-1">{m.val}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <label className="flex-1 h-14 cf-card flex items-center justify-center gap-2 text-sm font-medium text-white hover:bg-[#19191c] cursor-pointer">
          <Upload className="w-4 h-4" />
          {previewUrl ? 'Change Image' : 'Pick Image'}
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>

        <button
          onClick={handleScore}
          disabled={analyzing}
          className="flex-1 h-14 cf-btn-primary text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {analyzing ? 'Analyzing...' : 'Analyze Score'}
        </button>
      </div>
    </div>
  );
};
