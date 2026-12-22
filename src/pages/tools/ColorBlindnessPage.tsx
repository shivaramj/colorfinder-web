import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shuffle } from 'lucide-react';
import { getClosestColorName } from '../../utils/colorNamer';
import { isColorDark, randomHex, simulateColorBlindness } from '../../utils/colorUtils';
import { useApp } from '../../context/AppContext';

export const ColorBlindnessPage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex } = useApp();
  const [color, setColor] = useState('#33FFC4');

  const colorName = getClosestColorName(color);
  const dark = isColorDark(color);

  const simulations = [
    { label: 'NORMAL VISION', hex: color },
    { label: 'PROTANOPIA (NO RED)', hex: simulateColorBlindness(color, 'PROTANOPIA') },
    { label: 'DEUTERANOPIA (NO GREEN)', hex: simulateColorBlindness(color, 'DEUTERANOPIA') },
    { label: 'TRITANOPIA (NO BLUE)', hex: simulateColorBlindness(color, 'TRITANOPIA') },
  ];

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
        <h1 className="text-lg font-medium text-white">Color Blindness</h1>
      </div>

      {/* Main Test Color Card + Randomize */}
      <div className="flex gap-3 mb-4">
        <label
          className="flex-1 h-40 rounded-[28px] p-5 flex flex-col justify-between cursor-pointer relative border border-white/10"
          style={{ backgroundColor: color, color: dark ? '#FFFFFF' : '#000000' }}
        >
          <div className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-70">
            TAP TO PICK COLOR
          </div>
          <div>
            <div className="text-xl font-semibold">{colorName}</div>
            <div className="font-mono-code text-sm opacity-75">{color}</div>
          </div>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value.toUpperCase())}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            aria-label="Pick test color"
          />
        </label>

        <button
          onClick={() => setColor(randomHex())}
          className="w-28 h-40 cf-card flex flex-col items-center justify-center gap-2 hover:bg-[#1a1a1e] active:scale-95 transition-all cursor-pointer"
        >
          <Shuffle className="w-6 h-6 text-white/80" />
          <span className="cf-label">RANDOM</span>
        </button>
      </div>

      {/* Simulation Grid */}
      <div className="grid grid-cols-2 gap-3.5">
        {simulations.map((sim) => {
          const simDark = isColorDark(sim.hex);
          const textCol = simDark ? '#FFFFFF' : '#000000';
          return (
            <button
              key={sim.label}
              onClick={() => copyHex(sim.hex)}
              className="h-40 rounded-[28px] p-5 flex flex-col justify-between text-left transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: sim.hex }}
            >
              <span
                className="text-[10px] font-bold tracking-[0.12em] uppercase opacity-70"
                style={{ color: textCol }}
              >
                {sim.label}
              </span>
              <span className="font-mono-code text-base font-semibold" style={{ color: textCol }}>
                {sim.hex}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
