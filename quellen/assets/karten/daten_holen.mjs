// Holt Geodaten aus OpenStreetMap (Lizenz ODbL, Namensnennung „© OpenStreetMap-Mitwirkende“) einmalig nach assets/karten/daten/.
// Grenzen: Nominatim (1 Anfrage pro Sekunde), Fluesse und Staatsgrenze: Overpass. Aufruf im Ordner _quellen: node assets/karten/daten_holen.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), 'daten');
fs.mkdirSync(D, { recursive: true });
const UA = { 'User-Agent': 'cloudvibe-mockup-karten/1.0' };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const KREISE = ['Kreis Kleve', 'Kreis Wesel', 'Kreis Viersen', 'Kreis Borken', 'Rhein-Kreis Neuss', 'Krefeld', 'Duisburg', 'Mönchengladbach', 'Düsseldorf', 'Kreis Heinsberg', 'Oberhausen', 'Bottrop', 'Mülheim an der Ruhr'];
const GEMEINDEN = ['Bedburg-Hau', 'Emmerich am Rhein', 'Geldern', 'Goch', 'Issum', 'Kalkar', 'Kerken', 'Kevelaer', 'Kleve', 'Kranenburg', 'Rees', 'Rheurdt', 'Straelen', 'Uedem', 'Wachtendonk', 'Weeze'];

async function grenze(name, zusatz) {
  const q = encodeURIComponent(name + ', ' + zusatz);
  const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&polygon_geojson=1&polygon_threshold=0.0005&limit=3&countrycodes=de`, { headers: UA });
  const j = await r.json();
  const t = j.find((x) => x.geojson && /Polygon/.test(x.geojson.type) && x.class === 'boundary') || j.find((x) => x.geojson && /Polygon/.test(x.geojson.type));
  await warte(1200);
  if (!t) { console.log('  nicht gefunden:', name); return null; }
  return { name, typ: t.type, geojson: t.geojson };
}

if (!fs.existsSync(path.join(D, 'kreise.json'))) {
  const kreise = [];
  for (const k of KREISE) { const g = await grenze(k, 'Nordrhein-Westfalen'); if (g) { kreise.push(g); console.log('Kreis', k, g.geojson.type); } }
  fs.writeFileSync(path.join(D, 'kreise.json'), JSON.stringify(kreise));
}
if (!fs.existsSync(path.join(D, 'gemeinden_kleve.json'))) {
  const gem = [];
  for (const k of GEMEINDEN) { const g = await grenze(k, 'Kreis Kleve, Nordrhein-Westfalen'); if (g) { gem.push(g); console.log('Gemeinde', k, g.geojson.type); } }
  fs.writeFileSync(path.join(D, 'gemeinden_kleve.json'), JSON.stringify(gem));
}

// Fluesse (Rhein mit Waal/Bovenrijn, Maas, Niers) und Staatsgrenze im Ausschnitt
const BB = '51.05,5.75,51.98,7.05';
const ql = `[out:json][timeout:90];(
  way["waterway"="river"]["name"~"^(Rhein|Bovenrijn|Waal|Nederrijn|Pannerdensch Kanaal|Maas|Niers|Lippe|Ruhr|Issel|Oude IJssel)$"](${BB});
  way["boundary"="administrative"]["admin_level"="2"](${BB});
);out geom;`;
let o = null;
for (const srv of ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']) {
  try {
    const r = await fetch(srv, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(ql) });
    const t = await r.text();
    if (t.trim().startsWith('{')) { o = JSON.parse(t); console.log('Overpass:', srv); break; }
    console.log('Overpass Fehler', srv, t.slice(0, 60));
  } catch (e) { console.log('Overpass Fehler', srv, e.message); }
  await warte(3000);
}
if (!o) process.exit(1);
const linien = o.elements.filter((e) => e.geometry).map((e) => ({ name: e.tags.name || '', art: e.tags.waterway ? 'fluss' : 'grenze', p: e.geometry.map((g) => [+g.lat.toFixed(5), +g.lon.toFixed(5)]) }));
fs.writeFileSync(path.join(D, 'linien.json'), JSON.stringify(linien));
console.log('Linien:', linien.length, 'Flüsse', linien.filter((l) => l.art === 'fluss').length, 'Grenze', linien.filter((l) => l.art === 'grenze').length);
fs.writeFileSync(path.join(D, 'QUELLE.txt'), 'Geodaten: © OpenStreetMap-Mitwirkende, Lizenz ODbL (https://www.openstreetmap.org/copyright). Geholt ' + new Date().toISOString().slice(0, 10) + ' über Nominatim und Overpass.\n');
