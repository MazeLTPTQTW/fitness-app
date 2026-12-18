# Fitness-App (Trainingsplan)

Mobile Trainings-App fürs Fitnessstudio. Sprache der App und der Antworten: Deutsch.

## Herkunft
Übernommen am 18.12.2026 aus dem Claude-Artifact „Trainingsplan“
(https://claude.ai/artifact/FmTiyHjCSMHh9nG4JmAJiS, Version 1797276339-0080).
Ab jetzt ist dieser Ordner der aktuelle Stand, nicht mehr das Artifact.

## Aufbau
- `index.html`: die ganze App (HTML, CSS, JavaScript in einer Datei, ohne Build-Schritt)
- `img/<name>-0.jpg` und `-1.jpg`: Übungsfotos (Start und Ende)

## Funktionen
- 5 Trainingstage (Mo, Di, Mi, Fr, Sa) mit Übungskarten, Technik-Tipps, Griffvarianten, Alternativen
- Geführtes Training mit Pausen-Timer
- Verlauf mit Gewichtskurven und Rekorden, Protein-Zähler, Sicherung als JSON-Datei
- Untere Menüleiste: Heute, Plan, Verlauf, Essen, Mehr; heller und dunkler Modus

## Daten
- Werden im Browser per `localStorage` gespeichert (Schlüssel beginnen mit `trainingsplan-`).
- Die Synchronisierung (`SYNC`, `window.claude`) funktioniert nur im Claude-Artifact. Lokal
  wird sie übersprungen. „Sicherung speichern“ kopiert außerhalb von claude.ai bisher nur
  in die Zwischenablage (kein echter Datei-Download, siehe `downloadBackup`).

## Starten
`index.html` im Browser öffnen, oder einen lokalen Server im Ordner starten:
`npx serve .`
