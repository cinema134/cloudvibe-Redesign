/* Aktuelle Störungen (Konzept 49, eigene Seite, Leon 11.12.2026), ?stoer49=b|c, Option stoer49, Standard b (Empfehlung). CSS in seiten/stoerungen.css.
   Übernommen aus dem bisherigen Block in seiten/support.js (Variante A und „bisher“ entfallen, gehörten zur Support-Seite).
   TI-Ampel je Dienst aus der gematik TI-Lage-API (https://github.com/gematik/api-tilage, ohne Gewähr, CORS offen), direkt im Browser:
   offener Vorfall (ohne closedAt) mit status 1 = Ausfall, 4 = teilweise gestört; laufender Ausfall-Zeitraum aus /outage = mindestens teilweise.
   Fehler oder Zeitüberschreitung (8 s): Ampel bleibt leer, nur die Links stehen. Alle 5 Minuten neu, solange die Seite offen ist.
   C fragt nichts bei Dritten ab. Beim Speichern (Bearbeiten) wird der Live-Stand nicht in die Datei geschrieben.
   Prüfhilfe: ?ti49=demo (E-Rezept teilweise gestört, KIM Ausfall). */
(function () {
  const ziele = document.querySelectorAll('[data-ti49]');
  if (!ziele.length) return;
  const B = document.body, Q = new URLSearchParams(location.search), hatCV = typeof CV !== 'undefined';
  const API = 'https://ti-lage.prod.ccs.gematik.solutions/lageapi/v1/tistatus/';
  const DIENSTE = [['E-Rezept', /e-?rezept|erp\b/i], ['ePA', /\bepa\b|aktensystem/i], ['KIM', /\bkim\b/i], ['VSDM', /vsdm/i]];
  const TEXT = { ok: 'Keine Störung', teil: 'Teilweise gestört', aus: 'Ausfall' };
  const RANG = { ok: 0, teil: 1, aus: 2 };
  let aktiv = false, uhr = null, lauf = 0;

  const el = (tag, kl, txt) => { const e = document.createElement(tag); if (kl) e.className = kl; if (txt != null) e.textContent = txt; return e; };
  function leeren() { ziele.forEach((z) => z.replaceChildren()); }
  function zeichnen(stand, zeit) {
    const hhmm = zeit.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    const ruhig = DIENSTE.every(([n]) => stand[n] === 'ok');
    ziele.forEach((z) => {
      z.replaceChildren();
      DIENSTE.forEach(([n]) => {
        const s = stand[n];
        const k = el('span', 'st49-z'); k.dataset.s = s; k.title = n + ': ' + TEXT[s];
        k.append(el('i', 'st49-d'), el('b', '', n));
        // Statustext nur bei Störung, sonst steht „Keine Störung gemeldet“ einmal in der Stand-Zeile
        if (s !== 'ok') k.append(el('span', '', TEXT[s]));
        z.append(k);
      });
      const st = el('span', 'st49-stand');
      if (ruhig) st.append(el('b', '', 'Keine Störung gemeldet'), ' · ');
      st.append(`Stand ${hhmm} Uhr · Quelle: gematik, ohne Gewähr`);
      z.append(st);
    });
  }
  async function hole(pfad) {
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), 8000);
    try {
      const r = await fetch(API + pfad, { signal: ab.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      if (!j || !Array.isArray(j.data)) throw new Error('Format');
      return j.data;
    } finally { clearTimeout(t); }
  }
  async function laden() {
    const nr = ++lauf; // eine spät eintreffende Antwort nach dem Wechsel auf C zeichnet nichts mehr
    const stand = Object.fromEntries(DIENSTE.map(([n]) => [n, 'ok']));
    const hoch = (n, s) => { if (RANG[s] > RANG[stand[n]]) stand[n] = s; };
    if (Q.get('ti49') === 'demo') { hoch('E-Rezept', 'teil'); hoch('KIM', 'aus'); zeichnen(stand, new Date()); return; }
    try {
      const [vorf, ausf] = await Promise.all([hole('incident'), hole('outage').catch(() => [])]);
      if (!aktiv || nr !== lauf) return;
      vorf.filter((v) => !v.closedAt).forEach((v) => {
        const s = v.status === 1 ? 'aus' : v.status === 4 ? 'teil' : null;
        if (!s) return;
        DIENSTE.forEach(([n, re]) => { if ((v.app || []).some((a) => re.test(a))) hoch(n, s); });
      });
      const jetzt = Date.now();
      ausf.forEach((a) => (a.slots || []).forEach((sl) => {
        if (!(Date.parse(sl.startTimestamp) <= jetzt && jetzt <= Date.parse(sl.endTimestamp))) return;
        const txt = [a.service, a.component, sl.function].filter(Boolean).join(' ');
        DIENSTE.forEach(([n, re]) => { if (re.test(txt)) hoch(n, 'teil'); });
      }));
      zeichnen(stand, new Date());
    } catch (e) {
      if (nr === lauf) leeren(); // nur die Links bleiben stehen
    }
  }
  function start() {
    if (aktiv) return; aktiv = true;
    laden();
    uhr = setInterval(() => { if (!document.hidden) laden(); }, 5 * 60 * 1000);
  }
  function stopp() { aktiv = false; lauf++; clearInterval(uhr); leeren(); }

  const V = ['b', 'c'];
  function setStoer(v) {
    if (!V.includes(v)) v = 'b';
    V.forEach((k) => B.classList.toggle('st49-' + k, k === v));
    document.querySelectorAll('[data-stoer49]').forEach((b) => b.classList.toggle('on', b.dataset.stoer49 === v));
    if (hatCV) CV.merke('stoer49', v);
    if (v === 'b') start(); else stopp(); // C: keine Abfrage bei Dritten
  }
  if (hatCV) {
    const z = document.createElement('div');
    z.className = 'stg-z'; z.dataset.ziel = '#lage';
    z.innerHTML = '<span>Aktuelle Störungen (K49)</span><div class="seg"><button type="button" data-stoer49="b">B</button><button type="button" data-stoer49="c">C</button></div>';
    CV.panelZeile(z);
    z.querySelectorAll('[data-stoer49]').forEach((b) => (b.onclick = () => setStoer(b.dataset.stoer49)));
    CV.beimSpeichern((d) => d.querySelectorAll('[data-ti49]').forEach((x) => x.replaceChildren()));
  }
  setStoer(hatCV ? CV.wert('stoer49', Q.get('stoer49'), 'b') : Q.get('stoer49') || 'b');
})();
