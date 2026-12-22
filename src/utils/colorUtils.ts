export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface HSV {
  h: number;
  s: number;
  v: number;
}

export interface CMYK {
  c: number;
  m: number;
  y: number;
  k: number;
}

export type HarmonyType =
  | 'COMPLEMENTARY'
  | 'ANALOGOUS'
  | 'TRIADIC'
  | 'TETRADIC'
  | 'SPLIT_COMPLEMENTARY'
  | 'MONOCHROMATIC';

export type ColorBlindnessType = 'PROTANOPIA' | 'DEUTERANOPIA' | 'TRITANOPIA';

export function normalizeHex(input: string): string | null {
  let clean = input.trim();
  if (!clean.startsWith('#')) clean = '#' + clean;
  if (/^#[0-9A-Fa-f]{3}$/.test(clean)) {
    const r = clean[1];
    const g = clean[2];
    const b = clean[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#[0-9A-Fa-f]{6}$/.test(clean)) {
    return clean.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): RGB {
  const norm = normalizeHex(hex) ?? '#000000';
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function rgbToHsv(r: number, g: number, b: number): HSV {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (max !== min) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s, v };
}

export function hsvToRgb(h: number, s: number, v: number): RGB {
  const hn = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = v - c;
  let rp = 0;
  let gp = 0;
  let bp = 0;

  if (hn < 60) {
    rp = c; gp = x; bp = 0;
  } else if (hn < 120) {
    rp = x; gp = c; bp = 0;
  } else if (hn < 180) {
    rp = 0; gp = c; bp = x;
  } else if (hn < 240) {
    rp = 0; gp = x; bp = c;
  } else if (hn < 300) {
    rp = x; gp = 0; bp = c;
  } else {
    rp = c; gp = 0; bp = x;
  }

  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

export function hsvToHex(h: number, s: number, v: number): string {
  const { r, g, b } = hsvToRgb(h, s, v);
  return rgbToHex(r, g, b);
}

export function rgbToCmyk(r: number, g: number, b: number): CMYK {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = (1 - rn - k) / (1 - k);
  const m = (1 - gn - k) / (1 - k);
  const y = (1 - bn - k) / (1 - k);
  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function blendColors(hex1: string, hex2: string, ratio: number): string {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const r = c1.r + (c2.r - c1.r) * ratio;
  const g = c1.g + (c2.g - c1.g) * ratio;
  const b = c1.b + (c2.b - c1.b) * ratio;
  return rgbToHex(r, g, b);
}

export function isColorDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  const darkness = 1 - (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return darkness >= 0.5;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function calculateContrast(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function generateHarmony(baseHex: string, type: HarmonyType): { hex: string; label: string }[] {
  const { r, g, b } = hexToRgb(baseHex);
  const { h, s, v } = rgbToHsv(r, g, b);

  switch (type) {
    case 'COMPLEMENTARY':
      return [
        { hex: baseHex.toUpperCase(), label: 'PRIMARY' },
        { hex: hsvToHex((h + 180) % 360, s, v), label: 'COMPLEMENTARY' },
      ];
    case 'ANALOGOUS':
      return [
        { hex: baseHex.toUpperCase(), label: 'PRIMARY' },
        { hex: hsvToHex((h + 30) % 360, s, v), label: 'ACCENT 1' },
        { hex: hsvToHex((h - 30 + 360) % 360, s, v), label: 'ACCENT 2' },
      ];
    case 'TRIADIC':
      return [
        { hex: baseHex.toUpperCase(), label: 'PRIMARY' },
        { hex: hsvToHex((h + 120) % 360, s, v), label: 'ACCENT 1' },
        { hex: hsvToHex((h + 240) % 360, s, v), label: 'ACCENT 2' },
      ];
    case 'TETRADIC':
      return [
        { hex: baseHex.toUpperCase(), label: 'PRIMARY' },
        { hex: hsvToHex((h + 90) % 360, s, v), label: 'ACCENT 1' },
        { hex: hsvToHex((h + 180) % 360, s, v), label: 'ACCENT 2' },
        { hex: hsvToHex((h + 270) % 360, s, v), label: 'ACCENT 3' },
      ];
    case 'SPLIT_COMPLEMENTARY':
      return [
        { hex: baseHex.toUpperCase(), label: 'PRIMARY' },
        { hex: hsvToHex((h + 150) % 360, s, v), label: 'ACCENT 1' },
        { hex: hsvToHex((h + 210) % 360, s, v), label: 'ACCENT 2' },
      ];
    case 'MONOCHROMATIC':
      return [
        { hex: baseHex.toUpperCase(), label: 'PRIMARY' },
        { hex: hsvToHex(h, s, Math.max(0, v - 0.2)), label: 'ACCENT 1' },
        { hex: hsvToHex(h, s, Math.min(1, v + 0.2)), label: 'ACCENT 2' },
        { hex: hsvToHex(h, Math.max(0, s - 0.2), v), label: 'ACCENT 3' },
      ];
  }
}

export function simulateColorBlindness(hex: string, type: ColorBlindnessType): string {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  let res: [number, number, number] = [rn, gn, bn];
  switch (type) {
    case 'PROTANOPIA':
      res = [
        0.567 * rn + 0.433 * gn + 0.0 * bn,
        0.558 * rn + 0.442 * gn + 0.0 * bn,
        0.0 * rn + 0.242 * gn + 0.758 * bn,
      ];
      break;
    case 'DEUTERANOPIA':
      res = [
        0.625 * rn + 0.375 * gn + 0.0 * bn,
        0.7 * rn + 0.3 * gn + 0.0 * bn,
        0.0 * rn + 0.3 * gn + 0.7 * bn,
      ];
      break;
    case 'TRITANOPIA':
      res = [
        0.95 * rn + 0.05 * gn + 0.0 * bn,
        0.0 * rn + 0.433 * gn + 0.567 * bn,
        0.0 * rn + 0.475 * gn + 0.525 * bn,
      ];
      break;
  }

  return rgbToHex(res[0] * 255, res[1] * 255, res[2] * 255);
}

export function randomHex(): string {
  return rgbToHex(
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256)
  );
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function scoreColorMatch(query: string, target: string): number {
  if (query === target) return 1000;
  if (target.startsWith(query)) return 500 + query.length;
  if (target.includes(query)) return 300 + query.length;
  if (query.length > 2) {
    const dist = levenshteinDistance(query, target);
    if (dist <= 3) return Math.max(0, 100 - dist * 20);
  }
  return 0;
}
