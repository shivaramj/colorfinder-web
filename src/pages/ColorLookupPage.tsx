import React, { useEffect, useState } from 'react';
import { Search, Copy } from 'lucide-react';
import { normalizeHex, scoreColorMatch } from '../utils/colorUtils';
import { useApp } from '../context/AppContext';

interface ColorEntry {
  name: string;
  hex: string;
}

export const ColorLookupPage: React.FC = () => {
  const { copyHex } = useApp();

  const [database, setDatabase] = useState<ColorEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<ColorEntry>({ name: 'Electric Blue', hex: '#3B82F6' });
  const [nearby, setNearby] = useState<ColorEntry[]>([
    { name: '21st Century Blue', hex: '#7FB9DD' },
    { name: 'Royal Blue', hex: '#4169E1' },
    { name: 'Vibrant Cyan', hex: '#13C8EC' },
  ]);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/data/color_lookup.json')
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data?.colors)) {
          setDatabase(data.colors);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const performSearch = (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) return;

    // 1. Check HEX input
    if (q.startsWith('#')) {
      const norm = normalizeHex(q);
      if (norm) {
        setNotFound(false);
        setFound({ name: 'Custom Color', hex: norm });
        return;
      }
    }

    const lower = q.toLowerCase();

    // 2. Exact match
    const exact = database.find((c) => c.name.toLowerCase() === lower);
    if (exact) {
      setNotFound(false);
      setFound({ name: exact.name, hex: exact.hex.toUpperCase() });
      const partials = getTopPartials(exact.name.toLowerCase(), 3);
      if (partials.length > 0) setNearby(partials);
      return;
    }

    // 3. Partial / fuzzy match
    const partials = getTopPartials(lower, 4);
    if (partials.length > 0) {
      setNotFound(false);
      setFound({ name: partials[0].name, hex: partials[0].hex.toUpperCase() });
      setNearby(partials.slice(0, 3));
    } else {
      setNotFound(true);
      setFound({ name: 'Not found', hex: 'N/A' });
    }
  };

  const getTopPartials = (lowerQuery: string, maxResults: number): ColorEntry[] => {
    const scored: { entry: ColorEntry; score: number }[] = [];
    for (let i = 0; i < database.length; i++) {
      const entry = database[i];
      const s = scoreColorMatch(lowerQuery, entry.name.toLowerCase());
      if (s > 0) {
        scored.push({ entry, score: s });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, maxResults).map((x) => ({
      name: x.entry.name,
      hex: x.entry.hex.toUpperCase(),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  return (
    <div className="px-4 pt-6 pb-8">
      <div className="mb-5 px-1">
        <div className="cf-label mb-1">
          {loading ? 'LOADING DATABASE...' : `${database.length.toLocaleString()} NAMED COLORS`}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Color Lookup</h1>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSubmit} className="cf-input-box p-2 pl-5 flex items-center gap-2 mb-5">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search color name or #HEX (e.g. Coral, #3B82F6)"
          className="flex-1 bg-transparent text-white text-sm placeholder-[#555555] focus:outline-none"
        />
        <button
          type="submit"
          className="w-11 h-11 rounded-2xl bg-white text-black flex items-center justify-center hover:opacity-90 cursor-pointer shrink-0"
          aria-label="Search color"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      {/* Main Found Color Gradient Card */}
      <div
        className="rounded-[32px] p-7 mb-4 min-h-[220px] flex flex-col justify-between border border-white/10 transition-all"
        style={{
          background: notFound
            ? '#121214'
            : `linear-gradient(135deg, ${found.hex} 0%, #121214 85%)`,
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-white/75">
            FOUND COLOR
          </span>
          <div
            className="w-12 h-12 rounded-full border-2 border-white/30 shadow-lg"
            style={{ backgroundColor: notFound ? '#555555' : found.hex }}
          />
        </div>

        <div className="mt-8">
          <div className="text-3xl font-semibold text-white tracking-tight">{found.name}</div>
          <div className="font-mono-code text-sm text-white/75 mt-1">{found.hex}</div>
        </div>
      </div>

      {/* HEX Card + Nearby Colors */}
      <div className="grid grid-cols-2 gap-3.5">
        <button
          onClick={() => {
            if (found.hex !== 'N/A') copyHex(found.hex, 'Copied to clipboard');
          }}
          className="cf-card p-5 flex flex-col justify-between h-36 text-left hover:border-white/20 cursor-pointer active:scale-95 transition-all"
        >
          <div className="flex items-center justify-between w-full">
            <span className="cf-label">HEX CODE</span>
            <Copy className="w-3.5 h-3.5 text-[#555555]" />
          </div>
          <div className="font-mono-code text-xl font-semibold text-white">{found.hex}</div>
        </button>

        <div className="cf-card p-5 flex flex-col justify-between h-36">
          <div className="cf-label">NEARBY COLORS</div>
          <div className="flex items-center gap-3">
            {nearby.slice(0, 3).map((item) => (
              <button
                key={`${item.name}-${item.hex}`}
                onClick={() => {
                  setNotFound(false);
                  setFound(item);
                  setQuery(item.name);
                }}
                title={`${item.name} (${item.hex})`}
                className="w-10 h-10 rounded-full border border-white/20 hover:scale-110 transition-transform cursor-pointer"
                style={{ backgroundColor: item.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
