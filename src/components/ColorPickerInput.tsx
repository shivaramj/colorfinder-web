import React, { useState, useEffect } from 'react';
import { normalizeHex } from '../utils/colorUtils';

interface ColorPickerInputProps {
  label?: string;
  color: string;
  onChange: (hex: string) => void;
  className?: string;
}

export const ColorPickerInput: React.FC<ColorPickerInputProps> = ({
  label = 'BASE COLOR',
  color,
  onChange,
  className = '',
}) => {
  const [text, setText] = useState(color.toUpperCase());

  useEffect(() => {
    setText(color.toUpperCase());
  }, [color]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setText(val);
    const norm = normalizeHex(val);
    if (norm) {
      onChange(norm);
    }
  };

  return (
    <div className={`cf-card p-5 flex items-center justify-between gap-4 ${className}`}>
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <label className="relative cursor-pointer shrink-0 group">
          <div
            className="w-14 h-14 rounded-2xl border border-white/15 shadow-inner transition-transform group-hover:scale-105"
            style={{ backgroundColor: color }}
          />
          <input
            type="color"
            value={color}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            aria-label="Pick color"
          />
        </label>
        <div className="min-w-0 flex-1">
          <div className="cf-label mb-1">{label}</div>
          <input
            type="text"
            value={text}
            onChange={handleTextChange}
            maxLength={7}
            spellCheck={false}
            className="w-full bg-transparent text-white font-mono-code text-lg font-semibold focus:outline-none uppercase"
            placeholder="#3B82F6"
          />
        </div>
      </div>
      <div className="text-[11px] text-[#555555] font-medium tracking-wider uppercase hidden sm:block">
        Tap swatch
      </div>
    </div>
  );
};
