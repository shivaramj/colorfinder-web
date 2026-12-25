import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const UploadedImagesPage: React.FC = () => {
  const navigate = useNavigate();
  const { uploadedImages, deleteUploadedImage } = useApp();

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
        <h1 className="text-lg font-medium text-white">Uploaded Images</h1>
      </div>

      {uploadedImages.length === 0 ? (
        <div className="cf-card p-10 text-center">
          <ImageIcon className="w-10 h-10 text-[#444444] mx-auto mb-3" />
          <div className="text-sm text-[#888888]">No UI screenshots analyzed yet.</div>
          <button
            onClick={() => navigate('/app/ui-score')}
            className="mt-4 px-5 py-2.5 rounded-2xl cf-btn-primary text-xs cursor-pointer"
          >
            Analyze a UI Screenshot
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {uploadedImages.map((item) => (
            <div key={item.id} className="cf-card p-4 flex items-center gap-4">
              <img
                src={item.dataUrl}
                alt={item.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.opacity = '0.25';
                }}
                className="w-20 h-20 rounded-2xl object-cover bg-[#1a1a1d] shrink-0 border border-white/10"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-medium text-white truncate">{item.name}</span>
                  <span className="px-2.5 py-1 rounded-full bg-[#3B82F6]/15 text-[#3B82F6] text-xs font-semibold shrink-0">
                    {item.score.toFixed(2)} SCORE
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="text-[11px] text-[#666666] tracking-wider">{item.date}</div>
                  <button
                    type="button"
                    onClick={() => deleteUploadedImage(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="p-1.5 rounded-lg text-[#666666] hover:text-red-400 hover:bg-white/5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
