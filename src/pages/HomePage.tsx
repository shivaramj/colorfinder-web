import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Palette,
  ArrowLeftRight,
  Tag,
  Contrast,
  LayoutGrid,
  Eye,
  Wand2,
  ChevronRight,
} from 'lucide-react';

const TOOLS = [
  {
    id: 'shade-generator',
    path: '/app/tools/shade-generator',
    title: 'Shade Generator',
    subtitle: 'Generate tints & shades from any base color',
    icon: Layers,
    accent: '#3B82F6',
  },
  {
    id: 'color-harmony',
    path: '/app/tools/color-harmony',
    title: 'Color Harmony',
    subtitle: 'Complementary, triadic, analogous & more',
    icon: Palette,
    accent: '#8B5CF6',
  },
  {
    id: 'color-converter',
    path: '/app/tools/color-converter',
    title: 'Color Converter',
    subtitle: 'Convert HEX, RGB, HSL & CMYK formats',
    icon: ArrowLeftRight,
    accent: '#13C8EC',
  },
  {
    id: 'color-name-finder',
    path: '/app/tools/color-name-finder',
    title: 'Color Name Finder',
    subtitle: 'Identify the closest named color from HEX',
    icon: Tag,
    accent: '#EC4899',
  },
  {
    id: 'contrast-checker',
    path: '/app/tools/contrast-checker',
    title: 'Contrast Checker',
    subtitle: 'WCAG AA & AAA accessibility ratio check',
    icon: Contrast,
    accent: '#33FFC4',
  },
  {
    id: 'palette-templates',
    path: '/app/tools/palette-templates',
    title: 'Palette Templates',
    subtitle: 'Curated multi-swatch color themes',
    icon: LayoutGrid,
    accent: '#F59E0B',
  },
  {
    id: 'color-blindness',
    path: '/app/tools/color-blindness',
    title: 'Color Blindness',
    subtitle: 'Simulate Protanopia, Deuteranopia & Tritanopia',
    icon: Eye,
    accent: '#10B981',
  },
  {
    id: 'text-to-palette',
    path: '/app/tools/text-to-palette',
    title: 'Mood to Palette',
    subtitle: 'Generate palettes from emotion & mood tags',
    icon: Wand2,
    accent: '#A855F7',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="px-4 pt-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-1">
        <div>
          <div className="cf-label mb-1">DESIGN SYSTEM SUITE</div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Color Finder</h1>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-center">
          <Palette className="w-5 h-5 text-[#3B82F6]" />
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => navigate(tool.path)}
              className="cf-card p-5 text-left flex flex-col justify-between min-h-[144px] hover:border-white/20 hover:bg-[#17171a] transition-all cursor-pointer group active:scale-[0.985]"
            >
              <div className="flex items-start justify-between w-full">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center border border-white/10"
                  style={{ backgroundColor: `${tool.accent}18` }}
                >
                  <Icon className="w-5 h-5" style={{ color: tool.accent }} />
                </div>
                <ChevronRight className="w-4 h-4 text-[#555555] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
              </div>

              <div className="mt-5">
                <h2 className="text-base font-medium text-white">{tool.title}</h2>
                <p className="text-xs text-[#777777] mt-1 leading-relaxed">{tool.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
