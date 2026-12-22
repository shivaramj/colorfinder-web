import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ImagePlus, History, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PickerPage: React.FC = () => {
  const navigate = useNavigate();
  const { recentColors } = useApp();

  return (
    <div className="px-4 pt-6 pb-8">
      <div className="mb-6 px-1">
        <div className="cf-label mb-1">REAL-TIME EXTRACTION</div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Color Picker</h1>
      </div>

      <div className="space-y-4">
        {/* Use Camera Card */}
        <button
          onClick={() => navigate('/app/picker/camera')}
          className="w-full cf-card-lg p-6 text-left flex items-center justify-between hover:border-white/20 hover:bg-[#17171a] transition-all cursor-pointer active:scale-[0.985]"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center">
              <Camera className="w-7 h-7 text-[#3B82F6]" />
            </div>
            <div>
              <h2 className="text-lg font-medium text-white">Use Camera</h2>
              <p className="text-xs text-[#777777] mt-1">
                Live color &amp; pattern detection from your camera
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#555555]" />
        </button>

        {/* Upload Image Card */}
        <button
          onClick={() => navigate('/app/picker/image')}
          className="w-full cf-card-lg p-6 text-left flex items-center justify-between hover:border-white/20 hover:bg-[#17171a] transition-all cursor-pointer active:scale-[0.985]"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 flex items-center justify-center">
              <ImagePlus className="w-7 h-7 text-[#8B5CF6]" />
            </div>
            <div>
              <h2 className="text-lg font-medium text-white">Upload Image</h2>
              <p className="text-xs text-[#777777] mt-1">
                Tap or drag anywhere on an image to sample exact HEX
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#555555]" />
        </button>

        {/* Recent Colors Button */}
        <button
          onClick={() => navigate('/app/picker/recent')}
          className="w-full cf-card p-5 text-left flex items-center justify-between hover:border-white/20 hover:bg-[#17171a] transition-all cursor-pointer active:scale-[0.985]"
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
              <History className="w-5 h-5 text-white/80" />
            </div>
            <div>
              <h3 className="text-base font-medium text-white">Recent Colors</h3>
              <p className="text-xs text-[#777777] mt-0.5">
                {recentColors.length} recently sampled colors
              </p>
            </div>
          </div>
          <div className="flex items-center -space-x-2">
            {recentColors.slice(0, 4).map((hex) => (
              <div
                key={hex}
                className="w-6 h-6 rounded-full border-2 border-[#121214]"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </button>
      </div>
    </div>
  );
};
