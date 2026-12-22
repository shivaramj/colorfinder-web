import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isColorDark } from '../../utils/colorUtils';

const EMOTION_PALETTES: Record<string, string[]> = {
  Happy: ['#FFD166', '#F4A261', '#E76F51', '#FFE66D', '#FF9F1C'],
  Calm: ['#A8DADC', '#457B9D', '#1D3557', '#CFE1B9', '#97A97C'],
  Energetic: ['#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF'],
  Vibrant: ['#F72585', '#7209B7', '#3A0CA3', '#4361EE', '#4CC9F0'],
  Warm: ['#D62828', '#F77F00', '#FCBF49', '#EAE2B7', '#9B2226'],
  Cool: ['#03045E', '#0077B6', '#00B4D8', '#90E0EF', '#CAF0F8'],
  Serene: ['#E2ECE9', '#BEE1E6', '#CDDafd', '#DFE7FD', '#F0EFEB'],
  Trust: ['#0A2463', '#3E92CC', '#247BA0', '#1E3888', '#D8F1A0'],
  Bold: ['#000000', '#E63946', '#FFB703', '#219EBC', '#FFFFFF'],
  Minimal: ['#111111', '#333333', '#777777', '#CCCCCC', '#F5F5F5'],
  Natural: ['#2D6A4F', '#40916C', '#52B788', '#74C69D', '#D8F3DC'],
  Earthy: ['#582F0E', '#7F4F24', '#936639', '#A68A64', '#B6AD90'],
  Playful: ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93'],
  Elegant: ['#1A1A2E', '#16213E', '#0F3460', '#C9ADA7', '#F2E9E4'],
  Dreamy: ['#CDB4DB', '#FFC8DD', '#FFAFCC', '#BDE0FE', '#A2D2FF'],
  Passionate: ['#590D22', '#800F2F', '#A4133C', '#C9184A', '#FF4D6D'],
  Sophisticated: ['#2B2D42', '#8D99AE', '#EDF2F4', '#EF233C', '#D90429'],
  Fresh: ['#38B000', '#70E000', '#9EF01A', '#CCFF33', '#007200'],
};

const EMOTIONS = Object.keys(EMOTION_PALETTES);

export const TextToPalettePage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex } = useApp();
  const [selected, setSelected] = useState<string[]>(['Vibrant']);
  const [generated, setGenerated] = useState<string[]>(EMOTION_PALETTES['Vibrant']);

  const toggleEmotion = (emotion: string) => {
    setSelected((prev) =>
      prev.includes(emotion) ? prev.filter((e) => e !== emotion) : [...prev, emotion]
    );
  };

  const handleGenerate = () => {
    if (selected.length === 0) {
      setGenerated([]);
      return;
    }
    const merged: string[] = [];
    selected.forEach((em) => {
      (EMOTION_PALETTES[em] || []).forEach((c) => {
        if (!merged.includes(c)) merged.push(c);
      });
    });
    setGenerated(merged.slice(0, 6));
  };

  const handleClear = () => {
    setSelected([]);
    setGenerated([]);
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
        <h1 className="text-lg font-medium text-white">Mood to Palette</h1>
      </div>

      <div className="cf-card p-5 mb-4">
        <div className="cf-label mb-3">SELECT EMOTIONS & MOODS</div>
        <div className="flex flex-wrap gap-2">
          {EMOTIONS.map((em) => {
            const active = selected.includes(em);
            return (
              <button
                key={em}
                onClick={() => toggleEmotion(em)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-black'
                    : 'bg-[#1a1a1e] text-[#888888] border border-white/10 hover:text-white'
                }`}
              >
                {em}
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <button
            onClick={handleClear}
            className="px-4 py-2.5 rounded-2xl bg-[#1a1a1e] text-white/70 text-xs font-medium flex items-center gap-1.5 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
          <button
            onClick={handleGenerate}
            className="flex-1 py-2.5 rounded-2xl cf-btn-primary text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Show Colors ({selected.length})
          </button>
        </div>
      </div>

      {generated.length > 0 && (
        <div className="grid grid-cols-2 gap-3.5">
          {generated.map((hex) => {
            const dark = isColorDark(hex);
            return (
              <button
                key={hex}
                onClick={() => copyHex(hex)}
                className="h-32 rounded-[24px] p-5 flex items-end justify-between text-left cursor-pointer active:scale-95 transition-transform"
                style={{ backgroundColor: hex, color: dark ? '#FFFFFF' : '#000000' }}
              >
                <span className="font-mono-code text-base font-semibold">{hex}</span>
                <span className="text-[10px] uppercase tracking-wider opacity-70">COPY</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
