import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy } from 'lucide-react';
import { ColorPickerInput } from '../../components/ColorPickerInput';
import { getClosestColorName } from '../../utils/colorNamer';
import { isColorDark } from '../..//utils/colorUtils';
import { useApp } from '../../context/AppContext';

export const ColorNameFinderPage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex } = useApp();
  const [color, setColor] = useState('#3B82F6');

  const colorName = getClosestColorName(color);
  const dark = isColorDark(color);
  const textColor = dark ? '#FFFFFF' : '#000000';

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
        <h1 className="text-lg font-medium text-white">Color Name Finder</h1>
      </div>

      <ColorPickerInput color={color} onChange={setColor} className="mb-4" />

      {/* Result Card */}
      <button
        onClick={() => copyHex(color)}
        className="w-full h-[260px] rounded-[32px] p-7 flex flex-col justify-between text-left transition-transform active:scale-[0.985] cursor-pointer"
        style={{ backgroundColor: color }}
      >
        <div className="flex items-center justify-between w-full">
          <span
            className="text-[10px] font-bold tracking-[0.18em] uppercase opacity-70"
            style={{ color: textColor }}
          >
            IDENTIFIED COLOR NAME
          </span>
          <Copy className="w-4 h-4 opacity-70" style={{ color: textColor }} />
        </div>

        <div>
          <div className="text-3xl sm:text-4xl font-semibold tracking-tight" style={{ color: textColor }}>
            {colorName}
          </div>
          <div className="font-mono-code text-sm mt-2 opacity-75" style={{ color: textColor }}>
            {color}
          </div>
        </div>
      </button>
    </div>
  );
};
