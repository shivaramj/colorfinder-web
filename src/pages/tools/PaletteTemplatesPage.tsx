import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PaletteTemplate {
  name: string;
  category: string;
  colors: string[];
}

const TEMPLATES: PaletteTemplate[] = [
  {
    name: 'Ocean Breeze',
    category: 'Cool',
    colors: ['#03254C', '#1167B1', '#187BCD', '#2A9DF4', '#D0EFFF'],
  },
  {
    name: 'Sunset Glow',
    category: 'Warm',
    colors: ['#3D0000', '#6E0000', '#A00000', '#D10000', '#FF4500'],
  },
  {
    name: 'Forest Haven',
    category: 'Nature',
    colors: ['#013220', '#014421', '#015521', '#016621', '#357A38'],
  },
  {
    name: 'Modern Mono',
    category: 'Neutral',
    colors: ['#212121', '#424242', '#616161', '#9E9E9E', '#BDBDBD'],
  },
  {
    name: 'Purple Dream',
    category: 'Vibrant',
    colors: ['#3D1E6D', '#5E35B1', '#7E57C2', '#9575CD', '#B39DDB'],
  },
];

export const PaletteTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const { copyHex, showToast } = useApp();

  const handleCopyPalette = (tpl: PaletteTemplate) => {
    copyHex(tpl.colors.join('\n'), `${tpl.name} palette copied to clipboard`);
  };

  const handleDownloadPalette = (tpl: PaletteTemplate) => {
    const blob = new Blob([JSON.stringify(tpl, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tpl.name.toLowerCase().replace(/\s+/g, '-')}-palette.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${tpl.name} palette`);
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
        <h1 className="text-lg font-medium text-white">Palette Templates</h1>
      </div>

      <div className="space-y-4">
        {TEMPLATES.map((tpl) => (
          <div key={tpl.name} className="cf-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-medium text-white">{tpl.name}</h2>
                <span className="cf-label">{tpl.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyPalette(tpl)}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/80 cursor-pointer transition-colors"
                  title="Copy palette HEX codes"
                  aria-label="Copy palette"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDownloadPalette(tpl)}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/80 cursor-pointer transition-colors"
                  title="Download palette JSON"
                  aria-label="Download palette"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex h-20 rounded-2xl overflow-hidden border border-white/10">
              {tpl.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => copyHex(c)}
                  className="flex-1 h-full transition-all hover:flex-[1.3] cursor-pointer relative group"
                  style={{ backgroundColor: c }}
                  title={`Copy ${c}`}
                >
                  <span className="opacity-0 group-hover:opacity-100 absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[9px] font-mono-code bg-black/70 text-white px-1.5 py-0.5 rounded transition-opacity">
                    {c}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
