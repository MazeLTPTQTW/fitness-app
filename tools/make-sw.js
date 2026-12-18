// Trägt alle Dateien der App in sw.js ein und setzt eine neue Version: node tools/make-sw.js
// Die Version ist ein Fingerabdruck aller Dateien. Ändert sich etwas, lädt das Handy den Speicher neu.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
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
