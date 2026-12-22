import React from 'react';
import { useApp } from '../context/AppContext';

export const Toast: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <div className="bg-[#1e1e22]/95 backdrop-blur-md border border-white/15 text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-2xl">
        {toast}
      </div>
    </div>
  );
};
