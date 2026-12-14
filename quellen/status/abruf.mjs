// Abrufdienst „Aktuelle Störungen“ (14.12.2026). Für den Betrieb, im Mockup nicht nötig.
// Holt alle 5 Minuten die TI-Lage der gematik (https://github.com/gematik/api-tilage, Apache 2.0, ohne Gewähr)
// und schreibt sie im eigenen Format nach lage.json. Die Website liest nur diese Datei (LAGE_QUELLE in seiten/status_lage.js).
// Umwandler ist derselbe wie im Browser (seiten/status_lage.js), damit beide nie auseinanderlaufen.
//
// Aufruf:  node status/abruf.mjs <ziel/lage.json>     (Cronjob 1-59/5 * * * * oder Serverless-Funktion mit Zeitplan)
// Takt laut gematik (content/tilage.md): höchstens alle 5 Minuten, mit Versatz zur Aktualisierung, also xx:x1, xx:x6 usw.
// Nie öfter abfragen: die gematik kann Nutzer mit hoher Last ohne Vorwarnung sperren.
// Verhalten:
//  - Erfolg: Datei wird atomar ersetzt (erst .tmp, dann umbenennen), Ausgabe „ok“.
//  - Fehler: alte Datei bleibt liegen. Die Seite erkennt am Feld „stand“, wenn sie älter als 30 Minuten ist, und zeigt dann nur Links.
//  - Nach 3 Fehlern in Folge Exit-Code 2, damit die Überwachung (Mail an uns) anschlagen kann. Zähler in <ziel>.fehler.
// DATEV wird hier bewusst nicht abgefragt: keine offizielle Schnittstelle, erst nach schriftlicher Zustimmung von DATEV.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const hier = path.dirname(fileURLToPath(import.meta.url));
const CV_LAGE = createRequire(import.meta.url)(path.join(hier, '..', 'seiten', 'status_lage.js'));
const ziel = path.resolve(process.argv[2] || path.join(hier, 'lage.json'));
const zaehler = ziel + '.fehler';
const API = 'https://ti-lage.prod.ccs.gematik.solutions/lageapi/';

async function hole(p) {
  const r = await fetch(API + p, { signal: AbortSignal.timeout(15000), headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(p + ': HTTP ' + r.status);
  return r.json();
}

try {
  const [tilage, vorf, wart] = await Promise.all([hole('v2/tilage'), hole('v1/tistatus/incident'), hole('v1/tistatus/maintenance').catch(() => ({ data: [] }))]);
  if (!Array.isArray(vorf.data)) throw new Error('incident: Format');
  const lage = CV_LAGE.umwandeln(tilage, vorf.data, wart.data || []);
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel + '.tmp', JSON.stringify(lage));
  fs.renameSync(ziel + '.tmp', ziel);
  fs.rmSync(zaehler, { force: true });
  console.log('ok', lage.stand, lage.ti.dienste.map((d) => d.name + ':' + d.s).join(' '));
} catch (e) {
  const n = (+(fs.existsSync(zaehler) ? fs.readFileSync(zaehler, 'utf8') : 0) || 0) + 1;
  fs.writeFileSync(zaehler, String(n));
  console.error('Fehler', n + '. in Folge:', e.message);
  process.exit(n >= 3 ? 2 : 1);
}
