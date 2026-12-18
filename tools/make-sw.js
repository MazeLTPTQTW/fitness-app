// Trägt alle Dateien der App in sw.js ein und setzt eine neue Version: node tools/make-sw.js
// Die Version ist ein Fingerabdruck aller Dateien. Ändert sich etwas, lädt das Handy den Speicher neu.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');

// App-Stand (Datum und Uhrzeit) in index.html eintragen, wird unter „Mehr“ angezeigt
const idxPath = path.join(root, 'index.html');
const now = new Date(), p2 = (n) => String(n).padStart(2, '0');
const build = p2(now.getDate()) + '.' + p2(now.getMonth() + 1) + '.' + now.getFullYear() + ', ' + p2(now.getHours()) + ':' + p2(now.getMinutes()) + ' Uhr';
const idx = fs.readFileSync(idxPath, 'utf8');
const idx2 = idx.replace(/var APP_BUILD='[^']*';/, "var APP_BUILD='" + build + "';");
if (idx2 === idx && !idx.includes("var APP_BUILD='" + build + "';")) throw new Error('APP_BUILD in index.html nicht gefunden');
fs.writeFileSync(idxPath, idx2);
const files = ['index.html', 'manifest.json'];
for (const dir of ['fonts', 'icons', 'img']) {
  for (const f of fs.readdirSync(path.join(root, dir)).sort()) {
    if (/\.(jpg|png|woff2)$/.test(f)) files.push(dir + '/' + f);
  }
}

const hash = crypto.createHash('sha256');
for (const f of files) hash.update(f).update(fs.readFileSync(path.join(root, f)));
const version = hash.digest('hex').slice(0, 12);

const swPath = path.join(root, 'sw.js');
const sw = fs.readFileSync(swPath, 'utf8');
const block = '// ASSETS-START\n'
  + "const VERSION = '" + version + "';\n"
  + 'const ASSETS = [\n  ' + ['./'].concat(files.map((f) => './' + f)).map((f) => JSON.stringify(f)).join(',\n  ') + '\n];\n'
  + '// ASSETS-END';
const next = sw.replace(/\/\/ ASSETS-START[\s\S]*?\/\/ ASSETS-END/, block);
if (next === sw && !sw.includes(version)) throw new Error('ASSETS-Block in sw.js nicht gefunden');
fs.writeFileSync(swPath, next);
console.log('sw.js: ' + files.length + ' Dateien, Version ' + version);
