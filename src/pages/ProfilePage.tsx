import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Palette, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, uploadedImages, capturedColors } = useApp();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="px-4 pt-6 pb-8 flex flex-col min-h-[calc(100vh-112px)] justify-between">
      <div>
        {/* Header */}
        <div className="h-12 flex items-center justify-center mb-4">
          <h1 className="text-xl font-medium text-white">Profile</h1>
        </div>

        {/* Name & Email Card matching activity_profile.xml */}
        <div className="cf-card-lg p-7 mb-4">
          <div className="cf-label mb-1">NAME</div>
          <div className="text-[28px] font-medium text-white tracking-tight">
            {user?.name || 'Johnson'}
          </div>

          <div className="cf-label mt-6 mb-1">EMAIL</div>
          <div className="text-base text-white/90">{user?.email || 'designer@example.com'}</div>
        </div>

        {/* 2-Column Grid: Uploaded Images & Captured Colors */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/app/uploaded-images')}
            className="cf-card-lg h-[210px] p-6 flex flex-col justify-between text-left hover:border-white/20 hover:bg-[#17171a] transition-all cursor-pointer active:scale-[0.985]"
          >
            <div className="flex items-center justify-between w-full">
              <Upload className="w-6 h-6 text-white" />
              <span className="text-xs font-mono-code text-[#666666]">
                {uploadedImages.length}
              </span>
            </div>
            <div className="text-lg font-medium text-white leading-snug">
              Uploaded
              <br />
              images
            </div>
          </button>

          <button
            onClick={() => navigate('/app/captured-colors')}
            className="cf-card-lg h-[210px] p-6 flex flex-col justify-between text-left hover:border-white/20 hover:bg-[#17171a] transition-all cursor-pointer active:scale-[0.985]"
          >
            <div className="flex items-center justify-between w-full">
              <Palette className="w-6 h-6 text-white" />
              <span className="text-xs font-mono-code text-[#666666]">
                {capturedColors.length}
              </span>
            </div>
            <div className="text-lg font-medium text-white leading-snug">
              Captured
              <br />
              colors
            </div>
          </button>
        </div>
      </div>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-full h-16 mt-6 cf-input-box flex items-center justify-center gap-2.5 text-lg font-medium text-white hover:bg-[#1f1f24] transition-colors cursor-pointer"
      >
        <LogOut className="w-5 h-5" />
        Logout
      </button>
    </div>
  );
};
