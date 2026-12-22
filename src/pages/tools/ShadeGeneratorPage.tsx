import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Shuffle } from 'lucide-react';
import { ColorPickerInput } from '../../components/ColorPickerInput';
import { blendColors, isColorDark, randomHex } from '../../utils/colorUtils';
import { useApp } from '../../context/AppContext';

const FACTORS = [
  { factor: 90, label: 'TINT' },
  { factor: 70, label: 'TINT' },
  { factor: 50, label: 'BASE' },
  { factor: 30, label: 'SHADE' },
  { factor: 10, label: 'SHADE' },
];

export const ShadeGeneratorPage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex } = useApp();
  const [baseColor, setBaseColor] = useState('#3B82F6');

  const shades = FACTORS.map(({ factor, label }) => {
    let hex = baseColor;
    if (factor > 50) {
      hex = blendColors(baseColor, '#FFFFFF', (factor - 50) / 50);
    } else if (factor < 50) {
      hex = blendColors(baseColor, '#000000', (50 - factor) / 50);
    }
    return {
      hex: hex.toLowerCase(),
      percentageText: `${factor}% ${label}`,
      isBase: factor === 50,
    };
  });

  return (
    <div className="px-4 pt-6 pb-8">
      {/* Header */}
      <div className="relative flex items-center justify-center h-12 mb-5">
        <button
          onClick={() => navigate(-1)}
          className="absolute left-0 w-10 h-10 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-medium text-white">Shade Generator</h1>
      </div>

      <ColorPickerInput color={baseColor} onChange={setBaseColor} className="mb-4" />

      {/* 2-Column Grid matching ShadeGeneratorFragment */}
      <div className="grid grid-cols-2 gap-3.5">
        {shades.map((s) => {
          const dark = isColorDark(s.hex);
          const textColor = dark ? '#FFFFFF' : '#000000';
          return (
            <button
              key={s.percentageText}
              onClick={() => copyHex(s.hex)}
              className="h-[172px] rounded-[28px] p-5 flex flex-col justify-between text-left transition-transform active:scale-95 cursor-pointer relative overflow-hidden"
              style={{ backgroundColor: s.hex }}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-75"
                  style={{ color: textColor }}
                >
                  {s.percentageText}
                </span>
                {s.isBase && (
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: dark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)' }}
                  >
                    <Check className="w-3.5 h-3.5" style={{ color: textColor }} />
                  </div>
                )}
              </div>

              <span className="font-mono-code text-lg font-semibold" style={{ color: textColor }}>
                {s.hex}
              </span>
            </button>
          );
        })}

        {/* Randomize Card */}
        <button
          onClick={() => setBaseColor(randomHex())}
          className="h-[172px] rounded-[28px] p-5 bg-[#1A1A1A] border border-white/10 flex flex-col justify-between text-left hover:bg-[#222226] transition-all active:scale-95 cursor-pointer"
        >
          <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-white/40">
            RANDOMIZE
          </span>
          <div className="flex items-center gap-2 text-white/70">
            <Shuffle className="w-5 h-5" />
            <span className="text-sm font-medium">New Color</span>
          </div>
        </button>
      </div>
    </div>
  );
};
