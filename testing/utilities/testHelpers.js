const fs = require('fs');
const path = require('path');

// Minimal valid 224x224 solid-blue PNG/JPEG generator using pure Node zlib (zero external deps)
const zlib = require('zlib');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function createSyntheticPngBuffer(width = 64, height = 64, rgb = [59, 130, 246]) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 3;
      raw[idx] = (rgb[0] + x) % 256;
      raw[idx + 1] = (rgb[1] + y) % 256;
      raw[idx + 2] = rgb[2];
    }
  }
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function ensureFixturePng(filename = 'sample_ui.png', width = 64, height = 64, rgb = [59, 130, 246]) {
  const dir = path.resolve(__dirname, '../fixtures');
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, createSyntheticPngBuffer(width, height, rgb));
  }
  return filePath;
}

function maskSensitive(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const clone = Array.isArray(obj) ? [...obj] : { ...obj };
  for (const key of Object.keys(clone)) {
    if (/password|token|secret|hash/i.test(key)) {
      clone[key] = '***MASKED***';
    } else if (typeof clone[key] === 'object') {
      clone[key] = maskSensitive(clone[key]);
    }
  }
  return clone;
}

module.exports = { createSyntheticPngBuffer, ensureFixturePng, maskSensitive };
