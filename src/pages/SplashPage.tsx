import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Palette } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(user ? '/app/home' : '/login', { replace: true });
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate, user]);

  return (
    <div
      onClick={() => navigate(user ? '/app/home' : '/login', { replace: true })}
      className="min-h-screen bg-black flex flex-col items-center justify-between py-12 px-6 relative overflow-hidden cursor-pointer select-none"
    >
      <div />

      {/* Center Glow + Logo Container */}
      <div className="flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          <div className="w-[280px] h-[280px] rounded-full animate-splash-glow pointer-events-none" />
          <div className="absolute w-[142px] h-[129px] rounded-[32px] bg-[#121214] border border-white/10 flex items-center justify-center shadow-2xl">
            <Palette className="w-16 h-16 animate-splash-logo" strokeWidth={1.6} />
          </div>
        </div>

        <h1 className="mt-8 text-[40px] sm:text-[44px] font-medium tracking-tight text-white">
          Color Finder
        </h1>

        <div className="mt-2 flex items-center gap-3">
          <div className="w-10 h-[1px] bg-white/20" />
          <span className="text-[10px] text-[#888888] tracking-[0.22em] uppercase font-medium">
            DESIGN SYSTEM TOOL
          </span>
          <div className="w-10 h-[1px] bg-white/20" />
        </div>
      </div>

      {/* Bottom Progress + Version */}
      <div className="flex flex-col items-center">
        <div className="w-[120px] h-1 bg-[#1A1A1E] rounded-full overflow-hidden">
          <div className="w-1/2 h-full rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#EC4899] animate-indeterminate" />
        </div>
        <span className="mt-2.5 text-[10px] text-[#444444] tracking-wider">v2.0.1</span>
      </div>
    </div>
  );
};
