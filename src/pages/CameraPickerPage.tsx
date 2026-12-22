import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, RefreshCw } from 'lucide-react';
import { rgbToHex } from '../utils/colorUtils';
import { useApp } from '../context/AppContext';

export const CameraPickerPage: React.FC = () => {
  const navigate = useNavigate();
  const { saveCapturedColor, recentColors, copyHex } = useApp();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [liveHex, setLiveHex] = useState('#3B82F6');
  const [liveRgb, setLiveRgb] = useState('59, 130, 246');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;
    let animId = 0;

    async function getStream(): Promise<MediaStream> {
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch {
        return await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
    }

    async function startCamera() {
      setCameraError(null);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera API not supported in this browser context.');
        }

        stream = await getStream();
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          try {
            await video.play();
          } catch (playErr: unknown) {
            if (playErr instanceof DOMException && playErr.name === 'AbortError') {
              return;
            }
          }
        }

        const loop = () => {
          if (cancelled) return;
          sampleCenterPixel();
          animId = requestAnimationFrame(loop);
        };
        animId = requestAnimationFrame(loop);
      } catch (err: unknown) {
        if (cancelled) return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Camera access was unavailable or denied.';
        setCameraError(msg);
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      cancelAnimationFrame(animId);
      stream?.getTracks().forEach((t) => t.stop());
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [retryToken]);

  const sampleCenterPixel = () => {
    const video = videoRef.current;
    const sampleCanvas = sampleCanvasRef.current;
    if (!video || !sampleCanvas || video.readyState < 2 || video.videoWidth === 0) return;

    const sw = 160;
    const sh = 160;
    sampleCanvas.width = sw;
    sampleCanvas.height = sh;
    const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (sCtx) {
      sCtx.drawImage(video, 0, 0, sw, sh);
      const pixel = sCtx.getImageData(Math.floor(sw / 2), Math.floor(sh / 2), 1, 1).data;
      setLiveHex(rgbToHex(pixel[0], pixel[1], pixel[2]));
      setLiveRgb(`${pixel[0]}, ${pixel[1]}, ${pixel[2]}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black flex flex-col justify-between z-50">
      <canvas ref={sampleCanvasRef} className="hidden" />

      {/* Video Feed */}
      <div className="absolute inset-0 overflow-hidden flex items-center justify-center bg-black">
        {cameraError ? (
          <div className="px-8 text-center max-w-sm">
            <div className="w-16 h-16 rounded-3xl bg-[#121214] border border-white/10 flex items-center justify-center mx-auto mb-4">
              <Camera className="w-8 h-8 text-[#555555]" />
            </div>
            <p className="text-sm text-[#888888] leading-relaxed mb-5">{cameraError}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setRetryToken((t) => t + 1)}
                className="px-5 py-3 rounded-2xl bg-[#1a1a1e] border border-white/10 text-white text-sm flex items-center gap-2 cursor-pointer hover:bg-[#242429]"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
              <button
                onClick={() => navigate('/app/picker/image')}
                className="px-5 py-3 rounded-2xl cf-btn-primary text-sm cursor-pointer"
              >
                Open Image Picker
              </button>
            </div>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Top Bar */}
      <div className="relative z-10 p-4 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center text-white cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Live Color Preview Pill */}
        <button
          onClick={() => copyHex(liveHex)}
          className="flex items-center gap-3 bg-black/70 backdrop-blur-md border border-white/15 rounded-full pl-2 pr-4 py-1.5 cursor-pointer"
        >
          <div
            className="w-7 h-7 rounded-full border border-white/30"
            style={{ backgroundColor: liveHex }}
          />
          <div className="text-left">
            <div className="font-mono-code text-xs font-semibold text-white">{liveHex}</div>
            <div className="text-[10px] text-white/60">RGB {liveRgb}</div>
          </div>
        </button>

        <div className="w-11" />
      </div>

      {/* Center Reticle */}
      {!cameraError && (
        <div className="relative z-10 pointer-events-none flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-white/90 shadow-[0_0_0_2px_rgba(0,0,0,0.4)] flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-white" />
          </div>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="relative z-10 p-5 bg-gradient-to-t from-black via-black/80 to-transparent space-y-4">
        {/* Recent Colors Strip */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
          {recentColors.slice(0, 7).map((hex) => (
            <button
              key={hex}
              onClick={() => copyHex(hex)}
              className="w-7 h-7 rounded-full border border-white/30 shrink-0 cursor-pointer"
              style={{ backgroundColor: hex }}
              title={hex}
            />
          ))}
        </div>

        {/* Capture Button */}
        <div className="flex items-center justify-center">
          <button
            onClick={() => saveCapturedColor(liveHex)}
            aria-label="Capture color"
            className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
          >
            <div
              className="w-12 h-12 rounded-full"
              style={{ backgroundColor: liveHex }}
            />
          </button>
        </div>
      </div>
    </div>
  );
};
