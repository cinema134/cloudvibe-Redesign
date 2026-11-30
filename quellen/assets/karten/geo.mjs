// Gemeinsame Geo-Helfer fuer die Regionskarten (Daten: © OpenStreetMap-Mitwirkende, ODbL; siehe daten/QUELLE.txt)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), 'daten');
const lies = (n) => JSON.parse(fs.readFileSync(path.join(D, n), 'utf8'));
export const KREISE = lies('kreise.json');
export const GEMEINDEN = lies('gemeinden_kleve.json');
export const LINIEN = lies('linien.json');
export const GOCH = [51.6839, 6.1619];
export const KM_LAT = 111.2, KM_LON = 111.2 * Math.cos(51.5 * Math.PI / 180);

// Ringe eines Polygons/Multipolygons als Liste von [lon,lat]-Ringen
export const ringe = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat());

export function projektion([la0, la1, lo0, lo1], breite) {
  const hoehe = Math.round(breite * ((la1 - la0) * KM_LAT) / ((lo1 - lo0) * KM_LON));
  const X = (lo) => +((lo - lo0) / (lo1 - lo0) * breite).toFixed(1);
  const Y = (la) => +((la1 - la) / (la1 - la0) * hoehe).toFixed(1);
  const pxKm = breite / ((lo1 - lo0) * KM_LON);
  const pfad = (g) => ringe(g).map((r) => 'M' + r.map(([lo, la]) => X(lo) + ',' + Y(la)).join('L') + 'Z').join('');
  const linie = (p) => 'M' + p.map(([la, lo]) => X(lo) + ',' + Y(la)).join('L');
  return { w: breite, h: hoehe, X, Y, pxKm, pfad, linie };
}

// Punkt in Polygon (Strahlverfahren), g = GeoJSON-Geometrie
export function drin(g, lo, la) {
  let in_ = false;
  for (const r of ringe(g)) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) in_ = !in_;
    }
  }
  return in_;
}

export const ORTE = {
  goch: ['Goch', 51.6839, 6.1619], kleve: ['Kleve', 51.7880, 6.1386], emmerich: ['Emmerich am Rhein', 51.8389, 6.2475],
  geldern: ['Geldern', 51.5192, 6.3236], kevelaer: ['Kevelaer', 51.5833, 6.2483], kalkar: ['Kalkar', 51.7389, 6.2925],
  rees: ['Rees', 51.7614, 6.3978], weeze: ['Weeze', 51.6267, 6.1967], straelen: ['Straelen', 51.4428, 6.2661],
  bedburg: ['Bedburg-Hau', 51.7639, 6.1806], uedem: ['Uedem', 51.6650, 6.2750], kranenburg: ['Kranenburg', 51.7880, 6.0080],
  issum: ['Issum', 51.5389, 6.4244], kerken: ['Kerken', 51.4440, 6.4170], wachtendonk: ['Wachtendonk', 51.4100, 6.3380],
  rheurdt: ['Rheurdt', 51.4650, 6.4660],
  wesel: ['Wesel', 51.6586, 6.6178], krefeld: ['Krefeld', 51.3333, 6.5667], viersen: ['Viersen', 51.2556, 6.3917],
  mg: ['Mönchengladbach', 51.1950, 6.4417], duisburg: ['Duisburg', 51.4344, 6.7623], duesseldorf: ['Düsseldorf', 51.2277, 6.7735],
  neuss: ['Neuss', 51.2042, 6.6879], borken: ['Borken', 51.8440, 6.8580], bocholt: ['Bocholt', 51.8389, 6.6153],
  moers: ['Moers', 51.4516, 6.6264],
};
