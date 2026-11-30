// Erzeugt die beiden Regionskarten als SVG aus echten Koordinaten (WGS84, Ortsmitte; Rhein vereinfacht).
// Aufruf im Ordner _quellen:  node assets/karten/karten.mjs  → assets/karten/niederrhein.svg, kreis-kleve.svg
// Projektion: flach (Breite 51,5°), 1° Breite = 111,2 km, 1° Laenge = 69,2 km. Entfernungen = Luftlinie ab Goch.
// Farben ueber Klassen (rk-*), Stil in seiten/niederrhein.css, damit Hell/Dunkel funktioniert. Keine Kartenkacheln, keine Lizenz noetig.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url));

const GOCH = [51.6839, 6.1619];
const KM_LAT = 111.2, KM_LON = 111.2 * Math.cos(51.5 * Math.PI / 180);
export const km = ([la, lo]) => Math.round(Math.hypot((la - GOCH[0]) * KM_LAT, (lo - GOCH[1]) * KM_LON));

const ORTE = {
  goch: ['Goch', 51.6839, 6.1619], kleve: ['Kleve', 51.7880, 6.1386], emmerich: ['Emmerich am Rhein', 51.8389, 6.2475],
  geldern: ['Geldern', 51.5192, 6.3236], kevelaer: ['Kevelaer', 51.5833, 6.2483], kalkar: ['Kalkar', 51.7389, 6.2925],
  rees: ['Rees', 51.7614, 6.3978], weeze: ['Weeze', 51.6267, 6.1967], straelen: ['Straelen', 51.4428, 6.2661],
  bedburg: ['Bedburg-Hau', 51.7639, 6.1806], uedem: ['Uedem', 51.6650, 6.2750], kranenburg: ['Kranenburg', 51.7880, 6.0080],
  issum: ['Issum', 51.5389, 6.4244], kerken: ['Kerken', 51.4440, 6.4170], wachtendonk: ['Wachtendonk', 51.4100, 6.3380],
  rheurdt: ['Rheurdt', 51.4650, 6.4660],
  wesel: ['Wesel', 51.6586, 6.6178], krefeld: ['Krefeld', 51.3333, 6.5667], viersen: ['Viersen', 51.2556, 6.3917],
  mg: ['Mönchengladbach', 51.1950, 6.4417], duisburg: ['Duisburg', 51.4344, 6.7623], duesseldorf: ['Düsseldorf', 51.2277, 6.7735],
  neuss: ['Neuss', 51.2042, 6.6879], borken: ['Borken', 51.8440, 6.8580], bocholt: ['Bocholt', 51.8389, 6.6153],
  moers: ['Moers', 51.4516, 6.6264], xanten: ['Xanten', 51.6620, 6.4540],
};
// Rhein von Sued nach Nord (vereinfacht)
const RHEIN = [[51.10, 6.86], [51.20, 6.70], [51.2277, 6.7735], [51.30, 6.73], [51.355, 6.665], [51.40, 6.70], [51.455, 6.73],
  [51.53, 6.66], [51.60, 6.64], [51.655, 6.60], [51.675, 6.48], [51.72, 6.43], [51.757, 6.40], [51.80, 6.32], [51.833, 6.245],
  [51.855, 6.17], [51.87, 6.08], [51.89, 5.95]];

function karte({ datei, titel, bounds: [la0, la1, lo0, lo1], breite, ringe, orte, gross, label = {} }) {
  const w = breite, h = Math.round(breite * ((la1 - la0) * KM_LAT) / ((lo1 - lo0) * KM_LON));
  const X = (lo) => +((lo - lo0) / (lo1 - lo0) * w).toFixed(1), Y = (la) => +((la1 - la) / (la1 - la0) * h).toFixed(1);
  const pxKm = w / ((lo1 - lo0) * KM_LON);
  const gx = X(GOCH[1]), gy = Y(GOCH[0]);
  const s = [];
  s.push(`<svg class="rk" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${datei}-t"><title id="${datei}-t">${titel}</title>`);
  s.push(`<rect class="rk-flaeche" x="0" y="0" width="${w}" height="${h}" rx="18"/>`);
  ringe.forEach((r, i) => {
    const rr = +(r * pxKm).toFixed(1);
    s.push(`<circle class="rk-ring${i === ringe.length - 1 ? ' aussen' : ''}" cx="${gx}" cy="${gy}" r="${rr}"/>`);
    // Beschriftung unten im Ring (oben laeuft der Rhein durch)
    s.push(`<text class="rk-km" x="${gx}" y="${+(gy + rr - 7).toFixed(1)}" text-anchor="middle">${r} km</text>`);
  });
  s.push(`<polyline class="rk-rhein" points="${RHEIN.map(([la, lo]) => X(lo) + ',' + Y(la)).join(' ')}"/>`);
  const rx = RHEIN.find(([la]) => Y(la) > 0 && Y(la) < h && X(RHEIN[0][1]) > 0) || RHEIN[8];
  s.push(`<text class="rk-fluss" x="${X(label.rheinLon || 6.66) + 8}" y="${Y(label.rheinLat || 51.57)}">Rhein</text>`);
  if (label.nl) s.push(`<text class="rk-land" x="14" y="${Y(label.nl)}">Niederlande</text>`);
  for (const k of orte) {
    const [n, la, lo] = ORTE[k], x = X(lo), y = Y(la);
    if (x < 0 || x > w || y < 0 || y > h) continue;
    const g = gross.includes(k), links = (label.links || []).includes(k), unten = (label.unten || []).includes(k);
    const tx = links ? x - 9 : x + 9, ty = unten ? y + 16 : y + 4.5;
    s.push(`<circle class="rk-ort${g ? ' gross' : ''}" cx="${x}" cy="${y}" r="${g ? 4.5 : 3}"/>`
      + `<text class="rk-name${g ? ' gross' : ''}" x="${unten ? x : tx}" y="${ty}"${links ? ' text-anchor="end"' : unten ? ' text-anchor="middle"' : ''}>${n}</text>`);
  }
  s.push(`<circle class="rk-sitz-hof" cx="${gx}" cy="${gy}" r="13"/><circle class="rk-sitz" cx="${gx}" cy="${gy}" r="7"/>`
    + `<text class="rk-name sitz" x="${gx + 16}" y="${gy + 5}">Goch</text>`);
  s.push('</svg>');
  fs.writeFileSync(path.join(HIER, datei + '.svg'), s.join('\n'), 'utf8');
  console.log(datei + '.svg', w + '×' + h);
}

karte({
  datei: 'niederrhein', titel: 'Karte Niederrhein: Goch und die Orte im Einsatzgebiet, mit Ringen in 25 und 50 Kilometer Entfernung',
  bounds: [51.12, 51.93, 5.92, 6.98], breite: 520, ringe: [25, 50],
  orte: ['kleve', 'emmerich', 'wesel', 'krefeld', 'viersen', 'mg', 'duisburg', 'duesseldorf', 'neuss', 'borken', 'geldern', 'moers', 'bocholt'],
  gross: ['kleve', 'wesel', 'krefeld', 'duisburg', 'duesseldorf', 'mg'],
  // Kein Schriftzug „Niederlande“: ohne gezeichnete Grenze laege er auf deutschem Gebiet
  label: { links: ['viersen', 'mg', 'kleve', 'geldern'], rheinLat: 51.50, rheinLon: 6.70 },
});
karte({
  datei: 'kreis-kleve', titel: 'Karte Kreis Kleve: Goch und die Orte im Kreis, mit Ringen in 10 und 20 Kilometer Entfernung',
  bounds: [51.38, 51.90, 5.93, 6.55], breite: 460, ringe: [10, 20],
  orte: ['kleve', 'emmerich', 'geldern', 'kevelaer', 'kalkar', 'rees', 'weeze', 'straelen', 'bedburg', 'uedem', 'kranenburg', 'issum', 'kerken', 'wachtendonk', 'rheurdt'],
  gross: ['kleve', 'emmerich', 'geldern', 'kevelaer'],
  label: { links: ['straelen', 'wachtendonk', 'weeze'], unten: ['bedburg', 'kranenburg'], rheinLat: 51.80, rheinLon: 6.33 },
});
console.log('Luftlinie ab Goch:', Object.entries(ORTE).map(([k, [n, la, lo]]) => n + ' ' + km([la, lo])).join(', '));
