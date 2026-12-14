// Vorschau der Browser-Logos: node favicon_vorschau.mjs <Bild.png>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { starte } from '../../../../Werkzeuge/tk_cdp.mjs';
const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = (n) => fs.readFileSync(path.join(HIER, n), 'utf8');
const url = (s) => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
const dunkel = (s) => s.replace(/#3FAB35/g, '#5CC94F');
const G = lies('favicon.svg'), K = lies('favicon-16.svg'), A = lies('apple-touch-icon.svg');
const reihe = (s, bg, fg) => `<div class="r" style="background:${bg};color:${fg}">${[16, 32, 48, 96].map((n) => `<figure><img src="${url(n <= 16 ? s.k : s.g)}" width="${n}" height="${n}"><figcaption>${n} px</figcaption></figure>`).join('')}
 <div class="tab" style="background:${bg === '#fff' ? '#dfe3ea' : '#202124'}"><span class="t" style="background:${bg}"><img src="${url(s.k)}" width="16" height="16">cloudvibe · IT für Praxen …</span><span class="t2">Neuer Tab</span></div></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;margin:0;padding:24px;background:#f3f5f8}h2{margin:0 0 12px;font-size:18px}.r{display:flex;align-items:flex-end;gap:28px;padding:24px;border-radius:16px;margin-bottom:16px}
figure{margin:0;text-align:center}figcaption{font-size:12px;opacity:.7;margin-top:6px}.tab{margin-left:auto;display:flex;gap:2px;padding:8px 8px 0;border-radius:10px 10px 0 0;align-self:center}.t,.t2{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:8px 8px 0 0;font-size:13px}.t2{opacity:.6}
.k{display:flex;gap:24px;align-items:center}.k img{border-radius:22%;box-shadow:0 4px 14px rgba(0,0,0,.15)}</style>
<h2>Browser-Logo Website: Wolke aus dem Logo</h2>
${reihe({ g: G, k: K }, '#fff', '#111')}${reihe({ g: dunkel(G), k: dunkel(K) }, '#1b1d22', '#eee')}
<h2>Startbildschirm (iPhone, Android)</h2><div class="r k" style="background:#2b3a55;color:#fff"><img src="${url(A)}" width="120" height="120"><img src="${url(A)}" width="60" height="60"></div>`;
const tmp = path.join(HIER, '_vorschau.html'); fs.writeFileSync(tmp, html);
const t = await starte(1100, 9395);
await t.lade(tmp); await t.warte(300);
await t.bild('body', process.argv[2]);
t.ende(); fs.unlinkSync(tmp);
