// Skizze: drei Kartenstile und drei Hero-Varianten fuer die Regionsseiten (30.11.2026, Leon: „Karten zu flach, wirken KI-generiert; Heros zu leer“).
// Aufruf im Ordner _quellen:  node assets/karten/skizze_karten.mjs  → Mockup/Vergleich/Regionskarte_Varianten.png, Region_Hero_Varianten.png
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { KREISE, GEMEINDEN, LINIEN, GOCH, ORTE, projektion, drin } from './geo.mjs';

const Q = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const VG = path.resolve(Q, '..', 'Vergleich');
const KLEVE = KREISE.find((k) => k.name === 'Kreis Kleve').geojson;
const ANDERE = KREISE.filter((k) => k.name !== 'Kreis Kleve');
const P = projektion([51.355, 51.935, 5.86, 6.56], 460);
const { w, h, X, Y, pfad, linie, pxKm } = P;
const gx = X(GOCH[1]), gy = Y(GOCH[0]);
const FL_GROSS = /^(Rhein|Bovenrijn|Waal|Nederrijn|Pannerdensch Kanaal)$/;
const fluesse = (k1, k2) => LINIEN.filter((l) => l.art === 'fluss').map((l) => `<path class="${FL_GROSS.test(l.name) ? k1 : k2}" d="${linie(l.p)}"/>`).join('');
const grenze = LINIEN.filter((l) => l.art === 'grenze').map((l) => `<path class="gr" d="${linie(l.p)}"/>`).join('');
const GROSS = ['kleve', 'emmerich', 'geldern', 'kevelaer'];
const KLEIN = ['kalkar', 'rees', 'weeze', 'straelen', 'bedburg', 'uedem', 'kranenburg', 'issum', 'kerken', 'wachtendonk', 'rheurdt'];
const namen = (kl = '') => [...GROSS, ...KLEIN].map((k) => { const [n, la, lo] = ORTE[k]; const g = GROSS.includes(k);
  return `<circle class="o${g ? ' g' : ''}${kl}" cx="${X(lo)}" cy="${Y(la)}" r="${g ? 3.6 : 2.4}"/><text class="n${g ? ' g' : ''}${kl}" x="${X(lo) + 7}" y="${Y(la) + 4}">${n}</text>`; }).join('');
const goch = `<circle class="puls" cx="${gx}" cy="${gy}" r="18"/><circle class="hof" cx="${gx}" cy="${gy}" r="10"/><circle class="sitz" cx="${gx}" cy="${gy}" r="5.5"/><text class="n sitz" x="${gx + 13}" y="${gy + 5}">Goch</text>`;
const osm = `<text class="osm" x="${w - 10}" y="${h - 10}" text-anchor="end">© OpenStreetMap-Mitwirkende</text>`;
const nl = `<text class="land" x="${X(5.94)}" y="${Y(51.60)}">Niederlande</text>`;
const STIL = `<style>
.bg{fill:#F4F7FC}.nb{fill:#fff;stroke:#DDE3EC;stroke-width:1}.gem{fill:#DCE8FB;stroke:#fff;stroke-width:1.3}.gem.goch{fill:#B7CFF6}
.kk{fill:none;stroke:#2D6CDF;stroke-width:1.8}.fg{fill:none;stroke:#8DB6F3;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.fk{fill:none;stroke:#A9C7F5;stroke-width:1.5;stroke-linecap:round}.gr{fill:none;stroke:#9AA3B2;stroke-width:1.1;stroke-dasharray:5 4}
.o{fill:#14171C}.n{font:500 11.5px 'Mozilla Text',sans-serif;fill:#14171C;paint-order:stroke;stroke:#fff;stroke-width:3.2px;stroke-linejoin:round}
.n.g{font-weight:700;font-size:13px}.n.sitz{font:700 17px Comfortaa,sans-serif}.sitz{fill:#2EB329}.hof{fill:#2EB329;opacity:.22}
.puls{fill:none;stroke:#2EB329;stroke-width:1.2;opacity:.35}.osm{font:400 9px 'Mozilla Text',sans-serif;fill:#8A93A3}
.land{font:700 10px 'Mozilla Text',sans-serif;letter-spacing:.14em;text-transform:uppercase;fill:#8A93A3}
.dk{fill:#2D6CDF}.dn{fill:#C6D1E2}.da{fill:#E2E8F1}
.seite{fill:#1D4EA6}.oben{fill:url(#verlauf)}.gl{fill:none;stroke:rgba(255,255,255,.45);stroke-width:1}
.o.w{fill:#fff}.n.w{fill:#fff;stroke:#2257BE}
</style>`;
const svg = (inhalt, defs = '') => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${STIL}<defs><clipPath id="c"><rect width="${w}" height="${h}" rx="18"/></clipPath>${defs}</defs><g clip-path="url(#c)"><rect class="bg" width="${w}" height="${h}"/>${inhalt}</g></svg>`;

// K1 Gemeinden: echte Grenzen, Kreis als Flaeche mit Gemeinden, Fluesse und Staatsgrenze
const k1 = svg(ANDERE.map((k) => `<path class="nb" d="${pfad(k.geojson)}"/>`).join('')
  + GEMEINDEN.map((g) => `<path class="gem${g.name === 'Goch' ? ' goch' : ''}" d="${pfad(g.geojson)}"/>`).join('')
  + `<path class="kk" d="${pfad(KLEVE)}"/>` + fluesse('fg', 'fk') + grenze + nl + namen() + goch + osm);

// K2 Punktraster: gleiches Gebiet als Raster aus Punkten
let pk = '';
for (let y = 4; y < h; y += 7) for (let x = 4 + ((y / 7) % 2) * 3.5; x < w; x += 7) {
  const lo = 5.86 + x / w * 0.70, la = 51.935 - y / h * 0.58;
  if (drin(KLEVE, lo, la)) pk += `<circle class="dk" cx="${x}" cy="${y}" r="2.3"/>`;
  else if (ANDERE.some((k) => drin(k.geojson, lo, la))) pk += `<circle class="dn" cx="${x}" cy="${y}" r="1.9"/>`;
  else pk += `<circle class="da" cx="${x}" cy="${y}" r="1.4"/>`;
}
const k2 = svg(pk + fluesse('fg', 'fk').replaceAll('class="fg"', 'class="fg" opacity=".55"').replaceAll('class="fk"', 'class="fk" opacity="0"') + namen() + goch + osm);

// K3 Plakette: Kreis Kleve als erhabene Platte (2,5D), Nachbarn flach
const kp = pfad(KLEVE);
const k3 = svg(ANDERE.map((k) => `<path class="nb" d="${pfad(k.geojson)}"/>`).join('') + fluesse('fg', 'fk') + grenze + nl
  + `<path d="${kp}" fill="#0B1D40" opacity=".18" transform="translate(6 16)" filter="url(#weich)"/>`
  + [8, 7, 6, 5, 4, 3, 2, 1].map((d) => `<path class="seite" d="${kp}" transform="translate(0 ${d})"/>`).join('')
  + `<path class="oben" d="${kp}"/>` + GEMEINDEN.map((g) => `<path class="gl" d="${pfad(g.geojson)}"/>`).join('')
  + namen(' w') + goch.replace('class="n sitz"', 'class="n sitz w"') + osm,
  '<linearGradient id="verlauf" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#5B93F0"/><stop offset="1" stop-color="#2D6CDF"/></linearGradient><filter id="weich" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>');

// Silhouette fuer den Hero (Glas-Praegung wie die Branchen-Zeichen)
const S = projektion([51.38, 51.90, 5.95, 6.50], 400);
const silh = `<svg class="hz rz" viewBox="0 0 ${S.w} ${S.h}" aria-hidden="true"><path d="${S.pfad(KLEVE)}"/>${GEMEINDEN.map((g) => `<path class="rz-g" d="${S.pfad(g.geojson)}"/>`).join('')}<circle class="rz-p" cx="${S.X(GOCH[1])}" cy="${S.Y(GOCH[0])}" r="7"/></svg>`;
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'skizze_silhouette.svg'), silh);

const require = createRequire('C:/Projekte claude/Dokumenten-KIT/kit/');
const { chromium } = require('playwright');
const b = await chromium.launch();
// 1) Kartenstile nebeneinander
const blatt = `<!doctype html><meta charset="utf-8"><style>@import url('${pathToFileURL(path.join(Q, 'assets', 'schriften.css')).href}');
body{margin:0;padding:36px;background:#fff;font-family:'Mozilla Text',sans-serif;color:#14171C}
.r{display:flex;gap:34px}.s{width:${w}px}.s b{display:block;font:700 15px 'Mozilla Text';margin:0 0 4px}.s i{display:block;font-style:normal;font-size:13px;color:#4F5663;margin-bottom:12px;min-height:34px}
svg{display:block;border-radius:18px;box-shadow:0 10px 30px rgba(20,40,80,.12)}</style>
<div class="r"><div class="s"><b>K1 Gemeinden</b><i>Echte Kreis- und Gemeindegrenzen, Rhein, Maas und Staatsgrenze. Ruhig, sachlich.</i>${k1}</div>
<div class="s"><b>K2 Punktraster</b><i>Dieselben Grenzen als Punkte. Modern, passt zum Hero-Muster.</i>${k2}</div>
<div class="s"><b>K3 Plakette</b><i>Kreis Kleve als erhabene Platte mit Schatten, Gemeinden eingeprägt.</i>${k3}</div></div>`;
const f1 = path.join(VG, '_skizze_karten.html'); fs.writeFileSync(f1, blatt);
let p = await b.newPage({ viewport: { width: 3 * w + 2 * 34 + 72, height: h + 160 }, deviceScaleFactor: 2 });
await p.goto(pathToFileURL(f1).href); await p.waitForTimeout(600);
await p.screenshot({ path: path.join(VG, 'Regionskarte_Varianten.png'), fullPage: true }); await p.close();

// 2) Hero-Varianten auf der echten Kreis-Kleve-Seite
const seite = fs.readdirSync(path.resolve(Q, '..')).filter((f) => /^cloudvibe_Kreis-Kleve_v\d+\.html$/.test(f)).sort().pop();
const HERO = {
  H0: ['H0 heute', ''],
  H1: ['H1 Silhouette als Glas-Prägung', `document.querySelector('.uhero').insertAdjacentHTML('afterbegin', ${JSON.stringify(silh)});
    const st=document.createElement('style');st.textContent='.uhero .hz.rz{width:min(24vw,340px);height:auto;right:9vw;top:56%;transform:translateY(-50%)} .hz.rz path{stroke-width:1.6} .hz.rz .rz-g{stroke-width:.8;opacity:.55} .hz.rz .rz-p{fill:#2EB329;stroke:none;opacity:.9}';document.head.append(st);`],
  H2: ['H2 Karte als zweite Kachel', `const k=document.querySelector('.hk-karte');const d=document.createElement('div');d.className='glas';
    d.style.cssText='position:absolute;right:max(40px,calc((100vw - 1240px)/2));top:55%;transform:translateY(-50%);width:360px;padding:14px;border-radius:30px';
    d.innerHTML=${JSON.stringify(k3.replace(`width="${w}" height="${h}"`, 'style="width:100%;height:auto;display:block;border-radius:18px"').replace(/<circle class="o w"[^>]*\/><text class="n w"[^>]*>[^<]*<\/text>/g, ''))}+'<div style="display:flex;justify-content:space-between;gap:10px;margin-top:14px;font:700 13px Mozilla Text,sans-serif"><span>Sitz in Goch</span><span>16 Kommunen</span><span style="color:#1E8A1A">vor Ort meist am selben Tag</span></div>';
    document.querySelector('.uhero').style.position='relative';document.querySelector('.uhero').append(d);`],
  H3: ['H3 Punktkarte als Hintergrund', `const h=document.querySelector('.uhero');h.style.position='relative';h.style.overflow='hidden';
    const d=document.createElement('div');d.style.cssText='position:absolute;right:-40px;top:70px;width:700px;opacity:.32;pointer-events:none;mask-image:linear-gradient(90deg,transparent,#000 30%)';
    d.innerHTML=${JSON.stringify(k2.replace(`width="${w}" height="${h}"`, 'style="width:100%;height:auto;display:block"').replace(/<text[^>]*>[^<]*<\/text>/g, '').replace(/<circle class="o[^"]*"[^>]*\/>/g, ''))};h.prepend(d);`],
};
const teile = [];
for (const [k, [titel, js]] of Object.entries(HERO)) {
  p = await b.newPage({ viewport: { width: 1440, height: 820 } });
  await p.goto(pathToFileURL(path.resolve(Q, '..', seite)).href + '?cookie=aus');
  await p.waitForTimeout(900);
  await p.evaluate(() => { document.querySelectorAll('.cc,.cookie,[data-cookie]').forEach((e) => e.remove()); });
  if (js) await p.evaluate(js);
  await p.waitForTimeout(400);
  const bild = path.join(VG, `_hero_${k}.png`);
  await p.screenshot({ path: bild }); await p.close();
  teile.push([titel, bild]);
}
const blatt2 = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:30px;background:#fff;font:700 18px sans-serif;color:#14171C}.g{display:grid;grid-template-columns:1fr 1fr;gap:28px}img{width:100%;border-radius:14px;box-shadow:0 8px 24px rgba(20,40,80,.14);margin-top:8px}</style><div class="g">${teile.map(([t, f]) => `<div>${t}<img src="${pathToFileURL(f).href}"></div>`).join('')}</div>`;
const f2 = path.join(VG, '_skizze_hero.html'); fs.writeFileSync(f2, blatt2);
p = await b.newPage({ viewport: { width: 1500, height: 900 } });
await p.goto(pathToFileURL(f2).href); await p.waitForTimeout(500);
await p.screenshot({ path: path.join(VG, 'Region_Hero_Varianten.png'), fullPage: true });
await b.close();
for (const f of [f1, f2, ...teile.map((t) => t[1])]) fs.unlinkSync(f);
console.log('fertig: Vergleich/Regionskarte_Varianten.png, Vergleich/Region_Hero_Varianten.png');
