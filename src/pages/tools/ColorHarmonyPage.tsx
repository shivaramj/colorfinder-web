import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ColorPickerInput } from '../../components/ColorPickerInput';
import { generateHarmony, type HarmonyType, isColorDark } from '../../utils/colorUtils';
import { useApp } from '../../context/AppContext';

const HARMONIES: { type: HarmonyType; label: string }[] = [
  { type: 'COMPLEMENTARY', label: 'Complementary' },
  { type: 'ANALOGOUS', label: 'Analogous' },
  { type: 'TRIADIC', label: 'Triadic' },
  { type: 'TETRADIC', label: 'Tetradic' },
  { type: 'SPLIT_COMPLEMENTARY', label: 'Split-Comp' },
  { type: 'MONOCHROMATIC', label: 'Monochromatic' },
];

export const ColorHarmonyPage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex } = useApp();
  const [baseColor, setBaseColor] = useState('#3B82F6');
  const [harmonyType, setHarmonyType] = useState<HarmonyType>('COMPLEMENTARY');

  const palette = generateHarmony(baseColor, harmonyType);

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
        <h1 className="text-lg font-medium text-white">Color Harmony</h1>
      </div>

      <ColorPickerInput color={baseColor} onChange={setBaseColor} className="mb-4" />

      {/* Harmony Type Chips */}
      <div className="flex flex-wrap gap-2 mb-5">
        {HARMONIES.map((h) => {
          const active = harmonyType === h.type;
          return (
            <button
              key={h.type}
              onClick={() => setHarmonyType(h.type)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-white text-black'
                  : 'bg-[#121214] text-[#888888] border border-white/10 hover:text-white'
              }`}
            >
              {h.label}
            </button>
          );
        })}
      </div>

      {/* Palette Grid */}
      <div className="grid grid-cols-2 gap-3.5">
        {palette.map((item, idx) => {
          const dark = isColorDark(item.hex);
          const textColor = dark ? '#FFFFFF' : '#000000';
          return (
            <button
              key={`${item.hex}-${idx}`}
              onClick={() => copyHex(item.hex)}
              className="h-[172px] rounded-[28px] p-5 flex flex-col justify-between text-left transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: item.hex }}
            >
              <span
                className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-60"
                style={{ color: textColor }}
              >
                {item.label}
              </span>
              <span className="font-mono-code text-lg font-semibold" style={{ color: textColor }}>
                {item.hex}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
