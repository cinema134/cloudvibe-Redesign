// PNG-Fassungen der Browser-Logos über Chrome (Canvas, transparent) und favicon.ico über Python/Pillow.
// Aufruf (nach favicon_bauen.mjs): node favicon_png.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { starte } from '../../../../Werkzeuge/tk_cdp.mjs';
const HIER = path.dirname(fileURLToPath(import.meta.url));
const url = (n) => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(HIER, n)).toString('base64');
const JOBS = [['favicon-16.svg', 16, 'ico-16.png'], ['favicon.svg', 32, 'ico-32.png'], ['favicon.svg', 48, 'ico-48.png'],
  ['apple-touch-icon.svg', 180, 'apple-touch-icon.png'], ['icon-maskable.svg', 192, 'icon-192.png'], ['icon-maskable.svg', 512, 'icon-512.png']];
const tmp = path.join(HIER, '_leer.html'); fs.writeFileSync(tmp, '<!doctype html><title>x</title>');
const t = await starte(800, 9396);
await t.lade(tmp);
for (const [q, n, z] of JOBS) {
  const d = await t.js(`new Promise((ok)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=${n};const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,${n},${n});ok(c.toDataURL('image/png'))};i.src=${JSON.stringify(url(q))}})`);
  fs.writeFileSync(path.join(HIER, z), Buffer.from(d.split(',')[1], 'base64'));
}
t.ende(); fs.unlinkSync(tmp);
// ICO mit 16, 32, 48 (je eigene Zeichnung)
execFileSync('python', ['-I', '-c', `from PIL import Image
import os
d=r'''${HIER}'''
b=[Image.open(os.path.join(d,f'ico-{n}.png')).convert('RGBA') for n in (16,32,48)]
b[2].save(os.path.join(d,'favicon.ico'),format='ICO',sizes=[(16,16),(32,32),(48,48)],append_images=b[:2])
`]);
for (const n of [16, 32, 48]) fs.unlinkSync(path.join(HIER, `ico-${n}.png`));
console.log('favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png');
