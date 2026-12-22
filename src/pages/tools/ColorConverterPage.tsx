import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { hexToRgb, rgbToCmyk, rgbToHsl } from '../../utils/colorUtils';
import { useApp } from '../../context/AppContext';

export const ColorConverterPage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex } = useApp();
  const [color, setColor] = useState('#13C8EC');

  const rgb = hexToRgb(color);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);

  const rgbText = `${rgb.r}, ${rgb.g}, ${rgb.b}`;
  const hslText = `${hsl.h}°, ${hsl.s}%, ${hsl.l}%`;
  const cmykText = `${cmyk.c}, ${cmyk.m}, ${cmyk.y}, ${cmyk.k}`;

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
        <h1 className="text-lg font-medium text-white">Color Converter</h1>
      </div>

      {/* 2-Column Format Grid matching ColorConverterFragment */}
      <div className="grid grid-cols-2 gap-3.5">
        {/* Selected Color Card */}
        <label className="cf-card h-[180px] p-5 flex flex-col justify-between cursor-pointer hover:border-white/20 transition-all relative">
          <div className="cf-label">
            SELECTED
            <br />
            COLOR
          </div>
          <div
            className="w-16 h-16 rounded-full border border-white/15 shadow-lg"
            style={{ backgroundColor: color }}
          />
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value.toUpperCase())}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            aria-label="Select color"
          />
        </label>

        {/* HEX Card */}
        <button
          onClick={() => copyHex(color, 'Copied to clipboard')}
          className="cf-card h-[180px] p-5 flex flex-col justify-between text-left hover:border-white/20 transition-all active:scale-95 cursor-pointer"
        >
          <div className="cf-label">HEX</div>
          <div className="font-mono-code text-xl font-semibold text-white">{color}</div>
          <div className="text-[10px] font-bold tracking-[0.14em] text-[#555555]">COPY</div>
        </button>

        {/* RGB Card */}
        <button
          onClick={() => copyHex(rgbText, 'Copied to clipboard')}
          className="cf-card h-[180px] p-5 flex flex-col justify-between text-left hover:border-white/20 transition-all active:scale-95 cursor-pointer"
        >
          <div className="cf-label">RGB</div>
          <div className="font-mono-code text-base font-medium text-white leading-snug">
            <div>{rgb.r}</div>
            <div>{rgb.g}</div>
            <div>{rgb.b}</div>
          </div>
          <div className="text-[10px] font-bold tracking-[0.14em] text-[#555555]">COPY</div>
        </button>

        {/* HSL Card */}
        <button
          onClick={() => copyHex(hslText, 'Copied to clipboard')}
          className="cf-card h-[180px] p-5 flex flex-col justify-between text-left hover:border-white/20 transition-all active:scale-95 cursor-pointer"
        >
          <div className="cf-label">HSL</div>
          <div className="font-mono-code text-base font-medium text-white leading-snug">
            <div>{hsl.h}°</div>
            <div>{hsl.s}%</div>
            <div>{hsl.l}%</div>
          </div>
          <div className="text-[10px] font-bold tracking-[0.14em] text-[#555555]">COPY</div>
        </button>

        {/* CMYK Card (Full Width) */}
        <button
          onClick={() => copyHex(cmykText, 'Copied to clipboard')}
          className="cf-card col-span-2 h-[156px] p-5 flex flex-col justify-between text-left hover:border-white/20 transition-all active:scale-[0.985] cursor-pointer"
        >
          <div className="cf-label">CMYK</div>
          <div className="font-mono-code text-2xl font-semibold text-white">{cmykText}</div>
          <div className="text-[10px] font-bold tracking-[0.14em] text-[#555555]">
            PRINT FORMAT
          </div>
        </button>
      </div>
    </div>
  );
};
