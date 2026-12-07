// Konzept 45: rendert og_vorlage.html als Teilen-Bilder 1200 x 630 (JPG, Qualität 88). Chrome headless, Port 9351.
// Aufruf: node og_rendern.mjs [zielordner=dieser Ordner] [fassungen=a,b,gw,kz,un]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ziel = path.resolve(process.argv[2] || HIER);
const fassungen = (process.argv[3] || 'a,b,gw,kz,un').split(',');
const logo = fs.readFileSync(path.join(HIER, '..', 'logo.txt'), 'utf8').trim();
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const port = 9351;
const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
const pr = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profil}`, '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 60 && !ws; i++) {
  try { const t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page'); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch (e) {}
  if (!ws) await warte(200);
}
await new Promise((r) => (ws.onopen = r));
let id = 0; const offen = new Map(); const fehler = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && offen.has(d.id)) { offen.get(d.id)(d); offen.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') fehler.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; offen.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (e) => (await cdp('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await cdp('Runtime.enable'); await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
// Modus karte: node og_rendern.mjs karte [zielordner=../konzepte] -> og_k45_c.jpg aus og_karte.html (Bild für die Konzepte-Seite, Variante C)
if (process.argv[2] === 'karte') {
  const zk = path.resolve(process.argv[3] || path.join(HIER, '..', 'konzepte'));
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 700, deviceScaleFactor: 1, mobile: false });
  for (const v of ['c']) {
    await cdp('Page.navigate', { url: pathToFileURL(path.join(HIER, 'og_karte.html')).href });
    await warte(1200);
    await js('Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>i.onload=r))).then(()=>document.fonts.ready).then(()=>1)');
    const h = await js('Math.ceil(document.body.getBoundingClientRect().height)');
    const s = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1440, height: h, scale: 1 } });
    const datei = path.join(zk, `og_k45_${v}.jpg`);
    fs.writeFileSync(datei, Buffer.from(s.result.data, 'base64'));
    console.log('ok', datei, '1440x' + h, Math.round(fs.statSync(datei).size / 1024) + ' KB');
  }
  fassungen.length = 0;
}
for (const v of fassungen) {
  await cdp('Page.navigate', { url: pathToFileURL(path.join(HIER, 'og_vorlage.html')).href + '?v=' + v });
  await warte(1200);
  await js(`new Promise(r=>{const i=document.getElementById('logo');i.onload=r;i.src=${JSON.stringify(logo)}})`);
  await js('document.fonts.ready.then(()=>1)');
  await warte(300);
  const s = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
  const datei = path.join(ziel, `og_${v}.jpg`);
  fs.writeFileSync(datei, Buffer.from(s.result.data, 'base64'));
  console.log('ok', datei, Math.round(fs.statSync(datei).size / 1024) + ' KB');
}
console.log(fehler.length ? 'FEHLER: ' + fehler.join(' | ') : 'keine Fehler');
ws.close(); pr.kill();
