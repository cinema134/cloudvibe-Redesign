// Browser-Logo der Website (Leon 14.12.2026: „Wolke aus dem Logo“). Quelle: cloudvibe_logo.svg (Gruppe #cloud).
// Erzeugt favicon.svg (hell/dunkel per prefers-color-scheme), favicon-klein.svg (16/32 px: dickerer Strich, Binärzahlen reduziert),
// apple-touch-icon.svg / icon-maskable.svg (Kachel) und eine Vorschauseite. PNG/ICO macht favicon_png.mjs über Chrome.
// Aufruf: node favicon_bauen.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url));
const LOGO = fs.readFileSync(path.join(HIER, '../../../../cloudvibe_logo.svg'), 'utf8');
const BOGEN = LOGO.match(/<g stroke-width="22"><path d="([^"]+)"/)[1];
const BIN = LOGO.match(/<g id="binary"[^>]*>([\s\S]*?)<\/g>/)[1];
const GRUEN = '#3FAB35', GRUEN_D = '#5CC94F';

// Wolke: Bogen x 164–801, y ≈ 0–247; Binärzahlen bis y 310. Mittelpunkt x 482.5
const wolke = (farbe, strich, bin) => `<g fill="none" stroke="${farbe}" stroke-linecap="round" stroke-linejoin="round"><path d="${BOGEN}" stroke-width="${strich}"/>${bin ? `<g stroke-width="${bin}">${BIN}</g>` : ''}</g>`;
// Klein: statt 22 Ziffern nur die mittlere Reihe als drei kräftige Ziffern 1 0 1, damit bei 16 px etwas lesbar bleibt
const KLEIN_BIN = (farbe) => `<g fill="none" stroke="${farbe}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"><path d="M330 140H356V262"/><rect x="438" y="140" width="88" height="122" rx="44"/><path d="M604 140H630V262"/></g>`;

// viewBox quadratisch um die Wolke: Breite 700 (x 132–832), Höhe 700, Wolke vertikal mittig (Inhalt y ≈ -5–320)
const VB = (pad = 0) => `${140 - pad} ${-192 - pad} ${685 + 2 * pad} ${685 + 2 * pad}`; // Inhalt y ≈ -5…320 sitzt mittig
const svg = (vb, innen, stil = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${stil}${innen}</svg>\n`;
const hellDunkel = `<style>.w{stroke:${GRUEN}}@media (prefers-color-scheme:dark){.w{stroke:${GRUEN_D}}}</style>`;

const gross = svg(VB(), wolke('currentColor', 36, 15).replace('stroke="currentColor"', 'class="w"'), hellDunkel);
const klein = svg(VB(), `<g class="w" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${BOGEN}" stroke-width="56"/></g>${KLEIN_BIN('currentColor').replace('stroke="currentColor"', 'class="w"')}`, hellDunkel);
// Kachel (iPhone, Android): weißer Grund, Wolke im sicheren Bereich (80 %)
const kachel = (grund, farbe) => svg(VB(110), `<rect x="${140 - 110}" y="${-302}" width="905" height="905" fill="${grund}"/>${wolke(farbe, 28, 11)}`);

// favicon.svg = Kleinfassung (Browser zeigen es mit 16 bis 32 px), gross nur als Vorlage für Kacheln
// 16 px: Ziffern verschwimmen, deshalb die Wolke als gefüllte Fläche (Bogen unten geschlossen)
const winzig = svg(VB(10), `<path class="w f" d="${BOGEN}Z" stroke-width="40" stroke-linejoin="round"/>`, hellDunkel.replace('.w{stroke:#3FAB35}', '.w{stroke:#3FAB35}.f{fill:#3FAB35}').replace('.w{stroke:#5CC94F}}', '.w{stroke:#5CC94F}.f{fill:#5CC94F}}'));
fs.writeFileSync(path.join(HIER, 'favicon-gross.svg'), gross);
fs.writeFileSync(path.join(HIER, 'favicon-16.svg'), winzig);
fs.writeFileSync(path.join(HIER, 'favicon.svg'), klein);
fs.writeFileSync(path.join(HIER, 'apple-touch-icon.svg'), kachel('#ffffff', GRUEN));
fs.writeFileSync(path.join(HIER, 'icon-maskable.svg'), kachel('#ffffff', GRUEN));
console.log('favicon.svg, favicon-klein.svg, apple-touch-icon.svg, icon-maskable.svg');
