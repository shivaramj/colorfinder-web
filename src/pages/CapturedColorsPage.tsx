import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CapturedColorsPage: React.FC = () => {
  const navigate = useNavigate();
  const { capturedColors, copyHex, deleteCapturedColor } = useApp();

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
        <h1 className="text-lg font-medium text-white">Captured Colors</h1>
      </div>

      {capturedColors.length === 0 ? (
        <div className="cf-card p-8 text-center text-sm text-[#888888]">
          No captured colors saved yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5">
          {capturedColors.map((item, idx) => (
            <div
              key={`${item.id ?? item.hex}-${idx}`}
              onClick={() => copyHex(item.hex)}
              className="h-[184px] rounded-[32px] p-5 flex flex-col justify-between text-left border border-white/10 transition-transform active:scale-95 cursor-pointer relative"
              style={{
                background: `linear-gradient(135deg, ${item.hex} 0%, #000000 92%)`,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-white/70">
                  {item.time}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteCapturedColor(idx, item.id);
                  }}
                  aria-label={`Delete ${item.hex}`}
                  className="w-7 h-7 rounded-full bg-black/35 hover:bg-black/60 flex items-center justify-center text-white/70 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="font-mono-code text-lg font-semibold text-white">
                {item.hex.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
