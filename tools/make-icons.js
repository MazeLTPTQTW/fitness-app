// Erzeugt die App-Icons (PNG) ohne zusätzliche Pakete: node tools/make-icons.js
// Motiv: flache Langhantel von der Seite, helle Stange, orange Scheiben, dunkler Grund. Alles liegt in der sicheren Mitte,
// damit das Icon auch als "maskable" (rund oder abgerundet zugeschnitten) passt.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const BG = [0x13, 0x15, 0x18];      // fast schwarz
const BAR = [0xec, 0xe8, 0xe1];     // gebrochenes Weiß
const PLATE = [0xff, 0x5a, 0x1f];   // Signal-Orange (Akzentfarbe der App)
// Flache Formen im 512er-Raster, später gezeichnete liegen oben: [x, y, Breite, Höhe, Radius, Farbe]
const SHAPES = [
  [100, 247, 312, 18, 4, BAR],     // Stange
  [128, 196, 32, 120, 6, PLATE],   // äußere Scheibe links
  [352, 196, 32, 120, 6, PLATE],   // äußere Scheibe rechts
  [160, 166, 36, 180, 6, PLATE],   // große Scheibe links
  [316, 166, 36, 180, 6, PLATE],   // große Scheibe rechts
  [198, 234, 14, 44, 3, BAR],      // Verschluss links
  [300, 234, 14, 44, 3, BAR],      // Verschluss rechts
];

// Farbe der obersten Form an diesem Punkt, sonst null
function colorAt(px, py) {
  let c = null;
  for (const [x, y, w, h, r, col] of SHAPES) {
    if (px < x || px > x + w || py < y || py > y + h) continue;
    const cx = Math.min(Math.max(px, x + r), x + w - r);
    const cy = Math.min(Math.max(py, y + r), y + h - r);
    if ((px - cx) ** 2 + (py - cy) ** 2 <= r * r) c = col;
  }
  return c;
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function png(size) {
  const SS = 4, scale = 512 / size;
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const c = colorAt((x + (sx + 0.5) / SS) * scale, (y + (sy + 0.5) / SS) * scale) || BG;
          for (let i = 0; i < 3; i++) acc[i] += c[i];
        }
      const o = y * (size * 3 + 1) + 1 + x * 3;
      for (let i = 0; i < 3; i++) raw[o + i] = Math.round(acc[i] / (SS * SS));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = path.join(__dirname, '..', 'icons');
fs.mkdirSync(out, { recursive: true });
for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180], ['favicon-32.png', 32]]) {
  fs.writeFileSync(path.join(out, name), png(size));
  console.log(name, size);
}
