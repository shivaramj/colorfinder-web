import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isColorDark } from '../utils/colorUtils';
import { getClosestColorName } from '../utils/colorNamer';

export const RecentColorsPage: React.FC = () => {
  const navigate = useNavigate();
  const { recentColors, copyHex } = useApp();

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
        <h1 className="text-lg font-medium text-white">Recent Colors</h1>
      </div>

      {recentColors.length === 0 ? (
        <div className="cf-card p-8 text-center text-sm text-[#777777]">
          No recent colors yet. Capture or pick colors to see them here.
        </div>
      ) : (
        <div className="space-y-3">
          {recentColors.map((hex) => {
            const dark = isColorDark(hex);
            return (
              <button
                key={hex}
                onClick={() => copyHex(hex)}
                className="w-full cf-card p-4 flex items-center justify-between hover:border-white/20 transition-all cursor-pointer active:scale-[0.985]"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl border border-white/15 flex items-center justify-center"
                    style={{ backgroundColor: hex }}
                  >
                    <span
                      className="text-[9px] font-mono-code opacity-60"
                      style={{ color: dark ? '#FFF' : '#000' }}
                    >
                      HEX
                    </span>
                  </div>
                  <div className="text-left">
                    <div className="font-mono-code text-base font-semibold text-white">{hex}</div>
                    <div className="text-xs text-[#777777]">{getClosestColorName(hex)}</div>
                  </div>
                </div>
                <Copy className="w-4 h-4 text-[#666666]" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
