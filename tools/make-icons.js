// Erzeugt die App-Icons (PNG) ohne zusätzliche Pakete: node tools/make-icons.js
// Motiv: schräge weiße Hantel auf Farbverlauf (Blau nach Violett) mit hellem Kreis. Alles liegt in der sicheren Mitte,
// damit das Icon auch als "maskable" (rund oder abgerundet zugeschnitten) passt.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const BG = [0x2b, 0x4e, 0xff];   // oben links
const BG2 = [0x8a, 0x2b, 0xe2];  // unten rechts
const ANGLE = -35 * Math.PI / 180, ZOOM = 1.12;
const FG = [0xff, 0xff, 0xff];
// Rechtecke mit runden Ecken im 512er-Raster: [x, y, Breite, Höhe, Radius]
const SHAPES = [
  [136, 244, 240, 24, 6],   // Stange
  [150, 176, 36, 160, 12],  // innere Scheibe links
  [326, 176, 36, 160, 12],  // innere Scheibe rechts
  [120, 204, 30, 104, 10],  // äußere Scheibe links
  [362, 204, 30, 104, 10],  // äußere Scheibe rechts
  [104, 238, 16, 36, 6],    // Ende links
  [392, 238, 16, 36, 6],    // Ende rechts
];

function inside(qx, qy) {
  // Punkt zurückdrehen und skalieren, damit die Hantel schräg und etwas größer erscheint
  const dx = (qx - 256) / ZOOM, dy = (qy - 256) / ZOOM;
  const px = 256 + dx * Math.cos(-ANGLE) - dy * Math.sin(-ANGLE);
  const py = 256 + dx * Math.sin(-ANGLE) + dy * Math.cos(-ANGLE);
  for (const [x, y, w, h, r] of SHAPES) {
    if (px < x || px > x + w || py < y || py > y + h) continue;
    const cx = Math.min(Math.max(px, x + r), x + w - r);
    const cy = Math.min(Math.max(py, y + r), y + h - r);
    if ((px - cx) ** 2 + (py - cy) ** 2 <= r * r) return true;
  }
  return false;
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
      let hit = 0;
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++)
          if (inside((x + (sx + 0.5) / SS) * scale, (y + (sy + 0.5) / SS) * scale)) hit++;
      const a = hit / (SS * SS), o = y * (size * 3 + 1) + 1 + x * 3;
      const X = (x + 0.5) * scale, Y = (y + 0.5) * scale, t = Math.min(1, Math.max(0, (X + Y) / 1024));
      const ring = Math.hypot(X - 256, Y - 256) < 168 ? 0.12 : 0;  // heller Kreis hinter der Hantel
      for (let i = 0; i < 3; i++) {
        let bg = BG[i] + (BG2[i] - BG[i]) * t; bg += (255 - bg) * ring;
        raw[o + i] = Math.round(bg + (FG[i] - bg) * a);
      }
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
