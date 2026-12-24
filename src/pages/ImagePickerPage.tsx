import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, BookmarkPlus, Upload } from 'lucide-react';
import { rgbToHex } from '../utils/colorUtils';
import { useApp } from '../context/AppContext';

function extractDominantColors(canvas: HTMLCanvasElement, count = 5): string[] {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  const { width, height } = canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  const step = Math.max(1, Math.floor((width * height) / 4000));
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();

  for (let i = 0; i < data.length; i += 4 * step) {
    if (data[i + 3] < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.r += r;
      prev.g += g;
      prev.b += b;
      prev.n += 1;
    } else {
      buckets.set(key, { r, g, b, n: 1 });
    }
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => b.n - a.n);
  const result: string[] = [];
  for (const item of sorted) {
    const hex = rgbToHex(
      Math.round(item.r / item.n),
      Math.round(item.g / item.n),
      Math.round(item.b / item.n)
    );
    if (!result.includes(hex)) {
      result.push(hex);
      if (result.length >= count) break;
    }
  }
  return result;
}

export const ImagePickerPage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex, saveCapturedColor } = useApp();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [pickedHex, setPickedHex] = useState('#3B82F6');
  const [pickedRgb, setPickedRgb] = useState('59, 130, 246');
  const [dominantColors, setDominantColors] = useState<string[]>([]);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const maxW = 800;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const palette = extractDominantColors(canvas, 5);
        setDominantColors(palette);
        if (palette.length > 0) {
          setPickedHex(palette[0]);
        }
        setImageLoaded(true);
        setCursor(null);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const sampleAtPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !imageLoaded) return;
    const rect = canvas.getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    if (relX < 0 || relY < 0 || relX > rect.width || relY > rect.height) return;

    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor((relX / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor((relY / rect.height) * canvas.height)));

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    setPickedHex(hex);
    setPickedRgb(`${pixel[0]}, ${pixel[1]}, ${pixel[2]}`);
    setCursor({ x: relX, y: relY });
  };

  return (
    <div className="px-4 pt-6 pb-8">
      <div className="relative flex items-center justify-center h-12 mb-5">
        <button
          onClick={() => navigate(-1)}
          className="absolute left-0 w-10 h-10 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-medium text-white">Pick Color From Image</h1>
      </div>

      {/* Image Canvas Area */}
      <div className="cf-card-lg p-3 mb-4 relative overflow-hidden min-h-[300px] flex items-center justify-center">
        {!imageLoaded && (
          <label className="flex flex-col items-center justify-center py-16 px-6 text-center cursor-pointer w-full">
            <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <Upload className="w-7 h-7 text-white/70" />
            </div>
            <div className="text-base font-medium text-white">Select an image</div>
            <div className="text-xs text-[#666666] mt-1">
              Click or drag across the image to sample any pixel
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </label>
        )}

        <div className={`relative w-full ${imageLoaded ? 'block' : 'hidden'}`}>
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => sampleAtPointer(e.clientX, e.clientY)}
            onPointerMove={(e) => {
              if (e.buttons === 1) sampleAtPointer(e.clientX, e.clientY);
            }}
            className="w-full h-auto rounded-2xl cursor-crosshair touch-none block"
          />
          {cursor && (
            <div
              className="pointer-events-none absolute w-7 h-7 -ml-3.5 -mt-3.5 rounded-full border-2 border-white shadow-lg"
              style={{
                left: cursor.x,
                top: cursor.y,
                backgroundColor: pickedHex,
              }}
            />
          )}
        </div>
      </div>

      {imageLoaded && (
        <div className="flex justify-end mb-4">
          <label className="text-xs text-[#888888] hover:text-white cursor-pointer underline">
            Choose another image
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
        </div>
      )}

      {dominantColors.length > 0 && (
        <div className="cf-card p-4 mb-4">
          <div className="cf-label mb-2.5">EXTRACTED DOMINANT COLORS</div>
          <div className="grid grid-cols-5 gap-2">
            {dominantColors.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  setPickedHex(hex);
                  copyHex(hex, `${hex} copied`);
                }}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-[#18181b] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span
                  className="w-full h-8 rounded-lg border border-white/15"
                  style={{ backgroundColor: hex }}
                />
                <span className="font-mono-code text-[10px] text-white/80">{hex}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Color Bar */}
      <div className="cf-card p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl border border-white/15 shrink-0"
            style={{ backgroundColor: pickedHex }}
          />
          <div>
            <div className="font-mono-code text-lg font-semibold text-white">{pickedHex}</div>
            <div className="text-xs text-[#777777] mt-0.5">RGB: {pickedRgb}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => copyHex(pickedHex, 'Color copied to clipboard')}
            className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </button>
          <button
            onClick={() => saveCapturedColor(pickedHex)}
            className="px-4 py-2.5 rounded-2xl cf-btn-primary text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
