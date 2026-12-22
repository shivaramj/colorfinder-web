import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpDown } from 'lucide-react';
import { ColorPickerInput } from '../../components/ColorPickerInput';
import { calculateContrast } from '../../utils/colorUtils';

export const ContrastCheckerPage: React.FC = () => {
  const navigate = useNavigate();
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#FFFFFF');

  const ratio = calculateContrast(fgColor, bgColor);
  const ratioFormatted = ratio.toFixed(1);

  const normalLevel = ratio >= 4.5 ? 'AAA' : ratio >= 3.0 ? 'AA' : 'Fail';
  const largeLevel = ratio >= 3.0 ? 'AAA' : ratio >= 2.0 ? 'AA' : 'Fail';

  const swapColors = () => {
    setFgColor(bgColor);
    setBgColor(fgColor);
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
        <h1 className="text-lg font-medium text-white">Contrast Checker</h1>
        <button
          onClick={swapColors}
          className="absolute right-0 w-10 h-10 rounded-full bg-[#121214] border border-white/10 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
          aria-label="Swap colors"
          title="Swap foreground and background"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <ColorPickerInput label="FOREGROUND" color={fgColor} onChange={setFgColor} />
        <ColorPickerInput label="BACKGROUND" color={bgColor} onChange={setBgColor} />
      </div>

      {/* Live Preview Card */}
      <div
        className="rounded-[28px] p-6 mb-4 border border-white/10 transition-colors"
        style={{ backgroundColor: bgColor, color: fgColor }}
      >
        <div className="text-[10px] font-bold tracking-[0.16em] uppercase opacity-60 mb-3">
          LIVE PREVIEW
        </div>
        <div className="text-2xl font-bold mb-2">Large Heading Text (18pt+)</div>
        <p className="text-sm leading-relaxed opacity-90">
          Normal body text preview. Good contrast ensures your design system remains legible and
          accessible across every screen.
        </p>
      </div>

      {/* Contrast Ratio & Compliance Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="cf-card p-5 flex flex-col justify-between">
          <div className="cf-label">RATIO</div>
          <div className="font-mono-code text-2xl sm:text-3xl font-semibold text-white mt-3">
            {ratioFormatted}
          </div>
          <div className="text-[11px] text-[#666666] mt-1">: 1</div>
        </div>

        <div className="cf-card p-5 flex flex-col justify-between">
          <div className="cf-label">NORMAL</div>
          <div
            className={`text-lg font-semibold mt-3 ${
              normalLevel === 'Fail' ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {normalLevel} Normal
          </div>
          <div className="text-[11px] text-[#666666] mt-1">Min 4.5:1</div>
        </div>

        <div className="cf-card p-5 flex flex-col justify-between">
          <div className="cf-label">LARGE</div>
          <div
            className={`text-lg font-semibold mt-3 ${
              largeLevel === 'Fail' ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {largeLevel} Large
          </div>
          <div className="text-[11px] text-[#666666] mt-1">Min 3.0:1</div>
        </div>
      </div>
    </div>
  );
};
