// Stellt den Ordner dist/ zusammen: nur die Dateien, die online gebraucht werden.
// Aufruf: node tools/make-dist.js   (aktualisiert vorher die Dateiliste in sw.js)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
execFileSync(process.execPath, [path.join(__dirname, 'make-sw.js')], { stdio: 'inherit' });

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const f of ['index.html', 'manifest.json', 'sw.js']) fs.copyFileSync(path.join(root, f), path.join(dist, f));
for (const d of ['fonts', 'icons', 'img']) fs.cpSync(path.join(root, d), path.join(dist, d), { recursive: true });

let n = 0, bytes = 0;
(function walk(p) { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) walk(q); else { n++; bytes += fs.statSync(q).size; } } })(dist);
console.log('dist/: ' + n + ' Dateien, ' + (bytes / 1048576).toFixed(1) + ' MB');

// Zusätzlich als ZIP (dist.zip) für das Hochladen bei Netlify. Windows 10/11 bringt tar mit.
const zip = path.join(root, 'dist.zip');
fs.rmSync(zip, { force: true });
execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-a', '-c', '-f', zip, '-C', dist, '.'], { stdio: 'inherit' });
console.log('dist.zip: ' + (fs.statSync(zip).size / 1048576).toFixed(1) + ' MB');
