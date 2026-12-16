// Übernimmt eine Datei aus dem Editor („Ersteinrichtung“ → „Inhalte sichern“, cloudvibe-inhalte-<Datum>.json) in die Quellen.
//
//   node inhalte_uebernehmen.mjs <Datei.json> --probe     nur zeigen, was übernommen würde, nichts schreiben
//   node inhalte_uebernehmen.mjs <Datei.json>             übernehmen
//   node inhalte_uebernehmen.mjs --zurueck                letzte Übernahme rückgängig machen
//   zusätzlich möglich: --quellen <Ordner>                anderer Quellordner (Standard: ../Mockup/_quellen)
//
// Ergebnis: _quellen/basis/inhalte_start.json (Inhalte) und _quellen/assets/inhalte/ (Bilder, PDF, Programme). bauen.mjs liest beides.
// Mehrere Sicherungen nacheinander: Je Liste gilt die neuere Datei, Seitentexte und Suchmaschinen-Angaben werden je Stelle ergänzt.
// Im Übergabeordner (werkzeuge/) schreibt es nach quellen/. Von dort werden die Inhalte in Odoo eingetragen, gebaut wird dort nicht.
// Im Projektordner danach: node plus1.mjs ../Mockup/_quellen/seiten.json, dann in Mockup/_quellen node bauen.mjs (und node bauen.mjs --uebergabe).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const arg = process.argv.slice(2), hat = (a) => arg.includes(a);
const iQ = arg.indexOf('--quellen');
const HIER = path.dirname(fileURLToPath(import.meta.url)), KOPIE = path.join(HIER, '..', 'quellen'); // KOPIE: Übergabeordner der Kollegen
const Q = path.resolve(iQ > -1 ? arg[iQ + 1] : fs.existsSync(path.join(KOPIE, 'seiten.json')) ? KOPIE : path.join(HIER, '..', 'Mockup', '_quellen'));
const datei = arg.find((a, i) => !a.startsWith('--') && !(iQ > -1 && i === iQ + 1));
const ZIEL = path.join(Q, 'basis', 'inhalte_start.json'), VORHER = path.join(Q, 'basis', 'inhalte_start.vorher.json'), ASSETS = path.join(Q, 'assets', 'inhalte');
const stopp = (t) => { console.error('Abgebrochen: ' + t); process.exit(1); };
if (!fs.existsSync(path.join(Q, 'seiten.json'))) stopp('Quellordner nicht gefunden: ' + Q);

if (hat('--zurueck')) {
  if (!fs.existsSync(VORHER)) stopp('Es gibt keine frühere Übernahme.');
  const v = JSON.parse(fs.readFileSync(VORHER, 'utf8'));
  if (v.leer) fs.rmSync(ZIEL, { force: true }); else fs.writeFileSync(ZIEL, JSON.stringify(v, null, 1) + '\n');
  fs.rmSync(VORHER);
  console.log(v.leer ? 'Zurück auf den Stand ohne übernommene Inhalte.' : 'Zurück auf den Stand vom ' + v.stand + '.');
  process.exit(0);
}
if (!datei) stopp('Bitte die Datei aus „Inhalte sichern“ angeben.');
let S; try { S = JSON.parse(fs.readFileSync(datei, 'utf8').replace(/^﻿/, '')); } catch (e) { stopp('Die Datei lässt sich nicht lesen (' + e.message + ').'); }
if (S.art !== 'cloudvibe-inhalte-sicherung' || !S.daten || typeof S.daten !== 'object') stopp('Das ist keine Datei aus „Inhalte sichern“.');

const cfg = JSON.parse(fs.readFileSync(path.join(Q, 'seiten.json'), 'utf8'));
// Seitenname im Browser-Speicher → Seite: im Mockup „cloudvibe_Team“, in der Übergabe „team.html“
const seiteVon = (n) => Object.keys(cfg.seiten).find((id) => { const s = cfg.seiten[id]; return n === 'cloudvibe_' + s.datei || (s.pfad && n === (s.pfad === '/' ? 'index' : s.pfad.slice(1).replaceAll('/', '-')) + '.html') || (id === 'startseite' && n === ''); });
const NAMEN = { team: 'Team', arten: 'Schulungsarten', termine: 'Schulungstermine', news: 'News', stimmen: 'Kundenstimmen', banner: 'Hinweisbanner', social: 'Social Media', shops: 'Telekonnekt-Shops', werbung: 'Werbung und Statistik', dateien: 'Dateien', recht: 'Rechtliches', seo: 'Suchmaschinen', alt: 'Bildbeschreibungen', weiter: 'Weiterleitungen', lexikon: 'Lexikon', kontakt: 'Kontakt und Zeiten', firma: 'Firmenzahlen', einrichtung: 'Ersteinrichtung (Haken)', saison: 'Saisonschmuck' };

const alt = fs.existsSync(ZIEL) ? JSON.parse(fs.readFileSync(ZIEL, 'utf8')) : null;
const neu = { _hinweis: 'Erzeugt von Werkzeuge/inhalte_uebernehmen.mjs aus „Inhalte sichern“. Gilt für alle Besucher als Ausgangsstand. Nicht von Hand ändern.', stand: S.stand || '', wer: S.wer || '', inhalte: { ...(alt ? alt.inhalte : {}) }, stellen: alt ? alt.stellen : undefined, module: { ...(alt ? alt.module : {}) }, texte: { ...(alt ? alt.texte : {}) } };
const ja = [], nein = [], achtung = [];
const dateien = new Map();
// Bilder und Dateien aus dem JSON lösen
const ENDUNG = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/gif': 'gif', 'application/pdf': 'pdf' };
const loesen = (x, wo) => {
  if (typeof x === 'string') {
    const m = /^data:([^;,]*)(?:;[^,]*)?;base64,(.*)$/s.exec(x); if (!m) return x;
    const b = Buffer.from(m[2], 'base64'), n = `${wo}-${createHash('sha1').update(b).digest('hex').slice(0, 10)}.${ENDUNG[m[1]] || 'bin'}`;
    dateien.set(n, b); return 'inhalt:' + n;
  }
  if (Array.isArray(x)) return x.map((y) => loesen(y, wo));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, loesen(v, wo)]));
  return x;
};
const ohneTags = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&shy;/g, '­').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const gebaut = (id) => { const o = path.join(Q, '..'), m = new RegExp(`^cloudvibe_${cfg.seiten[id].datei}_v\\d+\\.html$`), f = fs.existsSync(o) && fs.readdirSync(o).filter((x) => m.test(x)).pop(); return f ? ohneTags(fs.readFileSync(path.join(o, f), 'utf8')) : null; };

for (const [k, roh] of Object.entries(S.daten)) {
  let w; try { w = JSON.parse(roh); } catch (e) { w = roh; }
  if (k === 'cloudvibe-inhalte') {
    for (const [l, v] of Object.entries(w || {})) {
      if (!NAMEN[l]) { achtung.push(`Unbekannte Liste „${l}“ nicht übernommen. Hier muss das Skript ergänzt werden.`); continue; }
      const g = loesen(v, l);
      if (l === 'seo') { const z = { ...(neu.inhalte.seo || {}) }; Object.entries(g).forEach(([id, e]) => { if (!cfg.seiten[id]) return achtung.push(`Suchmaschinen: Seite „${id}“ gibt es nicht mehr.`); z[id] = { ...(z[id] || {}), ...e }; }); neu.inhalte.seo = z; }
      else neu.inhalte[l] = g;
      if (l === 'weiter') g.forEach((x) => { if (x.sichtbar !== false && !(cfg.seiten[x.ziel] && cfg.seiten[x.ziel].pfad)) stopp(`Weiterleitung ${x.alt}: Zielseite „${x.ziel}“ gibt es nicht.`); });
      ja.push(`${NAMEN[l]}${Array.isArray(g) ? ` (${g.length} ${g.length === 1 ? 'Eintrag' : 'Einträge'})` : ''}`);
    }
  } else if (k === 'cloudvibe-karriere-stellen') { neu.stellen = w; ja.push(`Stellen (${w.length} ${w.length === 1 ? 'Eintrag' : 'Einträge'})`); }
  else if (k.startsWith('cloudvibe-module-')) {
    const id = seiteVon(k.slice(17)); if (!id) { achtung.push(`Bausteine: Seite „${k.slice(17)}“ nicht gefunden.`); continue; }
    neu.module[id] = loesen(w, 'baustein'); ja.push(`Bausteine: ${cfg.seiten[id].titel}`);
  } else if (k.startsWith('cloudvibe-texte-')) {
    const id = seiteVon(k.slice(16)); if (!id) { achtung.push(`Seitentexte: Seite „${k.slice(16)}“ nicht gefunden.`); continue; }
    neu.texte[id] = { ...(neu.texte[id] || {}), ...w }; ja.push(`Seitentexte: ${cfg.seiten[id].titel} (${Object.keys(w).length})`);
    const g = gebaut(id); if (g) Object.values(w).forEach(([orig]) => { if (!g.includes(orig)) achtung.push(`${cfg.seiten[id].titel}: Der Ausgangstext „${orig.slice(0, 60)}“ steht nicht mehr auf der Seite, die Änderung greift dort nicht. Bitte von Hand nachziehen.`); });
  } else if (k === 'cloudvibe-protokoll') nein.push(`Änderungsprotokoll (${Array.isArray(w) ? w.length : 0} Einträge, bleibt in der Sicherung)`);
  else if (k === 'cloudvibe-ticket-kontakt') nein.push('gemerkte Kontaktdaten aus dem Ticket (persönlich)');
  else nein.push(`${k} (Einstellung dieses Browsers)`);
}

const tag = String(S.stand || '').slice(0, 10);
console.log(`Sicherung vom ${tag || 'unbekannt'}${S.wer ? ', von ' + S.wer : ''}\n`);
console.log('Wird übernommen:\n' + (ja.length ? ja.map((x) => '  + ' + x).join('\n') : '  nichts'));
if (dateien.size) console.log('\nBilder und Dateien:\n' + [...dateien].map(([n, b]) => `  + assets/inhalte/${n} (${Math.max(1, Math.round(b.length / 1024))} KB)`).join('\n'));
if (nein.length) console.log('\nBleibt draußen:\n' + nein.map((x) => '  - ' + x).join('\n'));
if (achtung.length) console.log('\nBITTE PRÜFEN:\n' + achtung.map((x) => '  ! ' + x).join('\n'));
if (alt && alt.stand && S.stand && alt.stand > S.stand) console.log(`\nBITTE PRÜFEN:\n  ! Übernommen ist schon ein neuerer Stand (${alt.stand.slice(0, 10)}). Diese Datei ist älter und würde ihn überschreiben.`);
if (hat('--probe')) { console.log('\nProbelauf, nichts geschrieben.'); process.exit(0); }
if (!ja.length) stopp('In der Datei steht nichts zum Übernehmen.');
fs.writeFileSync(VORHER, JSON.stringify(alt || { leer: true }, null, 1) + '\n');
if (dateien.size) { fs.mkdirSync(ASSETS, { recursive: true }); for (const [n, b] of dateien) fs.writeFileSync(path.join(ASSETS, n), b); }
fs.writeFileSync(ZIEL, JSON.stringify(neu, null, 1) + '\n');
console.log('\nÜbernommen nach ' + ZIEL + '.\n' + (path.basename(Q) === 'quellen' ? 'Jetzt die Inhalte von dort in Odoo eintragen.' : 'Jetzt Versionen erhöhen und bauen (siehe Kopf dieser Datei).') + ' Rückgängig: --zurueck');
