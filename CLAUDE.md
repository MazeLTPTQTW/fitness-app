# Fitness-App (Trainingsplan)

Mobile Trainings-App fürs Fitnessstudio. Sprache der App und der Antworten: Deutsch.

## Herkunft
Übernommen am 18.12.2026 aus dem Claude-Artifact „Trainingsplan“
(https://claude.ai/artifact/FmTiyHjCSMHh9nG4JmAJiS, Version 1797276339-0080).
Ab jetzt ist dieser Ordner der aktuelle Stand, nicht mehr das Artifact.
Die alten Quelldateien (`src/`, `build.py`) gibt es hier nicht: `index.html` ist die Quelle.

## Aufbau
- `index.html`: die ganze App (HTML, CSS, JavaScript in einer Datei, ohne Build-Schritt)
- `img/<name>-0.jpg` und `-1.jpg`: Übungsfotos (Start und Ende), Free Exercise DB (Unlicense)
- `fonts/`: Barlow und Barlow Condensed als woff2 (SIL OFL, `fonts/OFL.txt`), lokal für offline
- `icons/`: App-Icons, erzeugt mit `node tools/make-icons.js`
- `manifest.json`: macht die Seite installierbar (PWA)
- `sw.js`: Service Worker für Offline-Betrieb. index.html kommt zuerst aus dem Netz
  (4 s Zeitlimit), alles andere aus dem Speicher.
  **Nach neuen oder geänderten Dateien in `img/`, `fonts/`, `icons/` oder `manifest.json`:
  `node tools/make-sw.js` ausführen** (trägt die Liste und eine neue Version ein).

## Funktionen
- 5 Trainingstage (Mo, Di, Mi, Fr, Sa) mit Übungskarten, Technik-Tipps, Griffvarianten, Alternativen
- Geführtes Training mit Pausen-Timer
- Verlauf mit Gewichtskurven und Rekorden, Protein-Zähler, Sicherung als JSON-Datei
- Untere Menüleiste: Heute, Plan, Verlauf, Essen, Mehr; heller und dunkler Modus
- Installier-Hinweis (Heute und Mehr), Speicheranzeige, Warnung wenn Speichern fehlschlägt

## Daten
- Werden im Browser per `localStorage` gespeichert (Schlüssel beginnen mit `trainingsplan-`).
  Nie das Format ändern ohne Migration, die alte Daten behält.
- Die Synchronisierung (`SYNC`, `window.claude`) funktioniert nur im Claude-Artifact. Lokal
  wird sie übersprungen.
- „Sicherung speichern“: im Artifact über `claude.use('downloads')`, sonst `fileBackup`
  (iPhone: Teilen-Menü, sonst normaler Download).
- `navigator.storage.persist()` wird in der installierten App angefragt.

## Starten und testen
Service Worker brauchen http(s), also nicht per Doppelklick öffnen, sondern einen lokalen
Server im Ordner starten, z. B. `npx serve .` Der eingebaute Browser der Claude-App lässt
keine Service Worker zu; Offline-Tests darum mit Playwright und dem installierten Chrome.

## Online (GitHub Pages)
Live: https://mazeltptqtw.github.io/fitness-app/ (Repository MazeLTPTQTW/fitness-app, öffentlich).
GitHub Pages baut direkt aus `main`, Ordner `/`. Update = committen und `git push`, nach etwa
1 Minute ist es online. Vorher `node tools/make-sw.js` ausführen, damit Handys die neue Fassung laden.
`.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.
`tools/make-dist.js` (dist/ und dist.zip) war für Netlify und wird nicht mehr gebraucht.
