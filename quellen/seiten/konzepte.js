/* Konzepte: Varianten-Umschalter und Info-PDF. Entschiedene Konzepte samt Code entfernt (Leon 14.12.2026).
   Alles bleibt im Speicher, nichts wird verschickt oder dauerhaft gemerkt.
   Hinweis: Es entstehen keine neuen p/li/h-Elemente in main, damit "Bearbeiten und Speichern" stimmig bleibt. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const Q = new URLSearchParams(location.search);
  const mailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  /* ---- Logo aus der Kopfleiste übernehmen (spart das mehrfache Einbetten) ---- */
  const logo = $('.kopf .lg');
  if (logo) $$('img[data-logo]').forEach((i) => (i.src = logo.src));

  /* ---- Varianten-Umschalter je Abschnitt; Startwert per Adresse, z. B. ?ticket=B&ki=C ---- */
  $$('[data-wahl]').forEach((g) => {
    const name = g.dataset.wahl;
    const setze = (v) => {
      $$('button', g).forEach((b) => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); });
      $$(`[data-teil="${name}"]`).forEach((t) => (t.hidden = t.dataset.v !== v));
    };
    $$('button', g).forEach((b) => b.addEventListener('click', () => setze(b.dataset.v)));
    const q = (Q.get(name) || '').toUpperCase();
    // Start A; gibt es kein A, die erste Variante
    const std = $$('button', g).some((b) => b.dataset.v === 'A') ? 'A' : ($('button', g) || { dataset: {} }).dataset.v;
    setze($$('button', g).some((b) => b.dataset.v === q) ? q : std);
  });

  /* ---- Pflichtfelder prüfen ---- */
  function pruefe(feld, ok) { const f = feld.closest('.feld') || feld; f.classList.toggle('fehlt', !ok); return ok; }
  function feldOk(i) {
    if (i.type === 'email') return pruefe(i, mailOk(i.value));
    return pruefe(i, i.value.trim() !== '');
  }
  // Fehlermarkierung verschwindet, sobald etwas eingetragen wird
  document.addEventListener('input', (e) => { const f = e.target.closest('.fehlt'); if (f && f.matches('.feld')) f.classList.remove('fehlt'); });
  document.addEventListener('change', (e) => {
    const g = e.target.closest('.tk-gruppe.fehlt,.nl-themen.fehlt'); if (g) g.classList.remove('fehlt');
    if (e.target.matches('[data-ds]') && e.target.checked) { const m = e.target.closest('.voll'); if (m) m.querySelector('.ko-fm').classList.remove('an'); }
  });

  /* ================= 2 Info-PDF ================= */
  $$('[data-pdf]').forEach((b) => b.addEventListener('click', () => {
    const h = b.closest('.ko-modul').querySelector('.ko-hw');
    if (h) h.hidden = false;
  }));

})();

/* ================= Entscheidungen und „Im Original ansehen“ (Leon 25.11.2026) =================
   Je Konzept: Variante wählen → Konzept ist als entschieden markiert (Abzeichen an der Eyebrow, Haken in der Übersicht, Zähler oben).
   Gespeichert wie alle Einstellungen: im Browser (CV.merke, Schlüssel ko-<id>), lokal mit „Speichern“ in der Datei (#ko-entscheidungen),
   für alle mit „Für alle festlegen“. Startwerte stehen in #ko-entscheidungen. Keine neuen p/li/h-Elemente (Speichern vergleicht deren Anzahl). */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hatCV = typeof CV !== 'undefined';
  let start = {};
  try { start = JSON.parse(($('#ko-entscheidungen') || {}).textContent || '{}'); } catch (e) {}
  const links = ($('#ko-links') || {}).dataset || {};
  // Originalseite je Konzept und Variante: [Seite, Zusatz an der Adresse]; _ = für alle Varianten gleich
  const O = {
    teaminfo: { _: ['support', ''] }, ki: { _: ['ki', ''] },
    aufzaehlung: { A: ['arztpraxen', '?az=L'], B: ['arztpraxen', '?az=P'], C: ['arztpraxen', '?az=H'], D: ['arztpraxen', '?az=S'] },
    editor: {}, // Konzept 51 Editor für die ganze Website (Odoo), nur Bilder, kein Original-Link
    // Entschiedene Konzepte (alle außer 2, 6, 19, 27, 51) sind entfernt (Leon 14.12.2026), Beschreibung in OPTIONEN.md
  };
  // Konzepte ohne Varianten-Umschalter: Varianten von Hand, sonst nur „So umsetzen“
  const OPT = {};
  const stand = {};
  const eigene0 = () => { const o = {}; Object.keys(stand).forEach((k) => { if (stand[k]) o[k] = stand[k]; }); return o; };
  const secs = $$('main > section.ko');

  function zaehle() {
    const n = secs.filter((s) => stand[s.id]).length;
    const z = $('.ko-stand'); if (z) z.innerHTML = `<b>${n} von ${secs.length}</b> Konzepten entschieden`;
  }
  function zeige(sec, v) {
    const id = sec.id, w = $('[data-wahl]', sec);
    stand[id] = v || '';
    sec.classList.toggle('ko-ent-ja', !!v);
    const eb = $('.ko-kopf .eb', sec);
    const lab = sec.dataset.entfernt && v ? 'Entfernt' : v === 'ja' ? 'Entschieden' : v ? 'Entschieden: ' + v : ''; // data-entfernt: Konzept wieder ausgebaut
    if (eb) { if (v) eb.dataset.ent = lab; else delete eb.dataset.ent; }
    $$('.ko-ent-b button', sec).forEach((b) => { b.classList.toggle('on', b.dataset.ent === (v || '')); b.setAttribute('aria-pressed', b.dataset.ent === (v || '')); });
    if (w) $$('button', w).forEach((b) => b.classList.toggle('ent', b.dataset.v === v));
    const a = $(`.ko-inhalt a[href="#${id}"]`); if (a && a.parentElement) { if (v) a.parentElement.dataset.ent = '1'; else delete a.parentElement.dataset.ent; }
    zaehle();
  }
  function orig(sec) {
    const o = O[sec.id], a = $('.ko-orig', sec);
    if (!a) return;
    const w = $('[data-wahl]', sec), cur = w ? ($('button.on', w) || {}).dataset?.v : null;
    const z = o && (o[cur] || o._ || o[Object.keys(o)[0]]);
    if (!z || !links[z[0]]) { a.hidden = true; return; }
    a.hidden = false;
    a.href = links[z[0]] + z[1];
    $('span', a).textContent = cur && o[cur] ? `Variante ${cur} im Original ansehen` : 'Im Original ansehen';
  }

  secs.forEach((sec) => {
    const id = sec.id, w = $('[data-wahl]', sec);
    const opts = w ? $$('button', w).map((b) => [b.dataset.v, b.textContent.trim()]) : (OPT[id] || ['ja']).map((v) => [v, v === 'ja' ? 'So umsetzen' : 'Variante ' + v]);
    const box = document.createElement('div');
    box.className = 'ko-ent';
    box.innerHTML = `<span class="ko-ent-t">Deine Entscheidung</span><span class="ko-ent-b" role="group" aria-label="Entscheidung">${opts.map(([v, t]) => `<button type="button" data-ent="${v}">${t}</button>`).join('')}<button type="button" data-ent="" class="offen">Noch offen</button></span><a class="ko-orig" target="_blank" rel="noopener" hidden><span>Im Original ansehen</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>`;
    $('.wrap', sec).appendChild(box);
    $$('.ko-ent-b button', box).forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.ent;
      zeige(sec, v);
      if (hatCV) { CV.merke('ko-' + id, v); if (CV.geaendert) CV.geaendert(); }
      if (v && v !== 'ja' && w) { const vb = $(`button[data-v="${v}"]`, w); if (vb) vb.click(); }
    }));
    if (w) $$('button', w).forEach((b) => b.addEventListener('click', () => setTimeout(() => orig(sec), 0)));
    const v = hatCV ? CV.wert('ko-' + id, null, start[id] || '') : start[id] || '';
    zeige(sec, v);
    // entschiedene Variante zuerst zeigen (außer die Adresse nennt eine andere)
    if (v && v !== 'ja' && w && !new URLSearchParams(location.search).get(w.dataset.wahl)) { const vb = $(`button[data-v="${v}"]`, w); if (vb) vb.click(); }
    orig(sec);
  });
  // Zähler unter der Übersicht
  const nav = $('.ko-inhalt');
  if (nav) { const z = document.createElement('div'); z.className = 'ko-stand'; nav.after(z); zaehle(); }
  /* „Meine Entscheidungen senden“ (Leon 25.11.2026): Wer auf GitHub oder lokal entschieden hat, schickt seine schon getroffene Wahl
     (aus dem Browser-Speicher) per E-Mail, ohne neu zu entscheiden. Die Mail enthält eine lesbare Liste und eine Code-Zeile,
     die Claude in die Live-Ablage übernimmt. Auf claude.ai (live) ausgeblendet, dort wird ohnehin geteilt. */
  if (nav) {
    const w = document.createElement('div'); w.className = 'ko-senden';
    w.innerHTML = '<button type="button" class="ko-senden-b">Meine Auswahl senden</button><span class="ko-senden-t">Lädt eine Datei mit allem, was du entschieden und eingestellt hast, und öffnet eine fertige E-Mail dazu.</span>';
    ($('.ko-stand') || nav).after(w);
    $('.ko-senden-b', w).addEventListener('click', () => {
      const o = eigene0();
      const ids = Object.keys(o);
      if (!ids.length && !(hatCV && CV.meineSenden)) { $('.ko-senden-t', w).textContent = 'Du hast in diesem Browser noch nichts entschieden.'; return; }
      const zeilen = secs.filter((s) => o[s.id]).map((s) => {
        const nr = ((($('.ko-kopf .eb', s) || {}).textContent || '').match(/\d+/) || [''])[0];
        const h2 = (($('.ko-kopf h2', s) || {}).textContent || s.id).trim();
        return `Konzept ${nr} ${h2}: ${o[s.id] === 'ja' ? 'So umsetzen' : 'Variante ' + o[s.id]}`;
      });
      if (hatCV && CV.meineSenden) { CV.meineSenden(zeilen); $('.ko-senden-t', w).textContent = 'Datei heruntergeladen und E-Mail geöffnet: Datei anhängen und absenden.'; return; }
      const text = `Meine Entscheidungen auf der Konzepte-Seite (${ids.length} von ${secs.length}):\n\n${zeilen.join('\n')}\n\nCode für die Übernahme (bitte nicht ändern):\nCV-ENTSCHEIDUNGEN ${JSON.stringify(o)}\n`;
      location.href = 'mailto:?subject=' + encodeURIComponent('cloudvibe Konzepte: meine Entscheidungen') + '&body=' + encodeURIComponent(text);
      $('.ko-senden-t', w).textContent = 'E-Mail geöffnet. Empfänger eintragen und absenden.';
    });
  }
  // Lokal speichern: Entscheidungen in die Datei schreiben
  if (hatCV && CV.beimSpeichern) CV.beimSpeichern((d) => { const s = d.getElementById('ko-entscheidungen'); if (s) { const o = {}; Object.keys(stand).forEach((k) => { if (stand[k]) o[k] = stand[k]; }); s.textContent = JSON.stringify(o); } });

  /* ---- Live auf claude.ai (Leon 25.11.2026): Entscheidungen aller sehen und übernehmen ----
     Nur wenn die Seite als claude.ai-Artifact mit den Fähigkeiten db und user läuft (sonst bleibt alles wie oben).
     Ablage: entscheidungen/<eigene id> = { werte: {konzept: variante}, zeit }. Jeder liest alle, schreibt nur die eigene. */
  const eigene = () => { const o = {}; Object.keys(stand).forEach((k) => { if (stand[k]) o[k] = stand[k]; }); return o; };
  const live = { db: null, user: null, ich: null, andere: [], schreibt: null };
  // Eigene Wahl in die gemeinsame Ablage, kurz gebündelt, immer nur ein Schreibvorgang zur Zeit
  let warte = null, laeuft = false, nochmal = false;
  async function teile() {
    if (!live.db || !live.ich) return;
    if (laeuft) { nochmal = true; return; }
    laeuft = true;
    try { await live.db.doc('entscheidungen/' + live.ich).set({ werte: eigene(), zeit: new Date().toISOString() }); }
    catch (e) { const m = $('.ko-live'); if (m) m.textContent = 'Deine Entscheidung konnte nicht geteilt werden (nur in diesem Browser gespeichert).'; }
    laeuft = false;
    if (nochmal) { nochmal = false; teile(); }
  }
  secs.forEach((sec) => $$('.ko-ent-b button', sec).forEach((b) => b.addEventListener('click', () => { if (!live.db) return; clearTimeout(warte); warte = setTimeout(teile, 500); })));

  async function zeichneAndere() {
    const ids = live.andere.map((d) => d.id);
    const ps = ids.length && live.user ? await live.user.profiles(ids) : {};
    secs.forEach((sec) => {
      let box = $('.ko-andere', sec);
      const wer = live.andere.filter((d) => d.werte && d.werte[sec.id]);
      if (!wer.length) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('div'); box.className = 'ko-andere'; $('.ko-ent', sec).appendChild(box); }
      box.textContent = '';
      const t = document.createElement('span'); t.className = 'ko-andere-t'; t.textContent = 'Andere haben entschieden'; box.appendChild(t);
      wer.forEach((d) => {
        const v = d.werte[sec.id], p = ps[d.id] || {};
        const z = document.createElement('span'); z.className = 'ko-person';
        const img = document.createElement('img'); img.alt = ''; if (p.avatarUrl) img.src = p.avatarUrl; z.appendChild(img);
        const n = document.createElement('b'); n.textContent = p.name || d.name || 'Jemand'; z.appendChild(n);
        const w = document.createElement('span'); w.className = 'ko-person-v'; w.textContent = v === 'ja' ? 'So umsetzen' : 'Variante ' + v; z.appendChild(w);
        if (stand[sec.id] !== v) {
          const u = document.createElement('button'); u.type = 'button'; u.textContent = 'Übernehmen';
          u.addEventListener('click', () => { const b = $(`.ko-ent-b button[data-ent="${v}"]`, sec); if (b) b.click(); });
          z.appendChild(u);
        } else { const g = document.createElement('span'); g.className = 'ko-gleich'; g.textContent = 'wie du'; z.appendChild(g); }
        box.appendChild(z);
      });
    });
    const m = $('.ko-live');
    if (m) m.textContent = live.andere.length ? `Live: ${live.andere.length} ${live.andere.length === 1 ? 'weitere Person hat' : 'weitere Personen haben'} entschieden. Deine Wahl sehen die anderen sofort.` : 'Live: Deine Wahl sehen alle, die diese Seite öffnen. Noch hat niemand sonst entschieden.';
  }

  (async () => {
    if (!window.claude || typeof window.claude.use !== 'function') return; // GitHub und lokal: ohne Live-Teilen
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const ich = await user.id();
    if (!ich) return;
    live.db = db; live.user = user; live.ich = ich;
    { const sw = $('.ko-senden'); if (sw) sw.hidden = true; }
    const z = $('.ko-stand');
    if (z) { const m = document.createElement('div'); m.className = 'ko-live'; m.textContent = 'Live: Entscheidungen der anderen werden geladen …'; z.after(m); }
    // eigene, schon geteilte Wahl übernehmen (z. B. aus einem anderen Browser)
    try {
      const s = await db.doc('entscheidungen/' + ich).get();
      const w = s.exists ? (s.data() || {}).werte || {} : null;
      if (w) secs.forEach((sec) => { const v = w[sec.id] || ''; if (v !== (stand[sec.id] || '')) { zeige(sec, v); if (hatCV) CV.merke('ko-' + sec.id, v); } });
    } catch (e) {}
    const uhr = setTimeout(() => { const m = $('.ko-live'); if (m && !live.geladen) m.textContent = 'Live: Die Entscheidungen der anderen sind gerade nicht erreichbar.'; }, 10000);
    db.collection('entscheidungen').onSnapshot((snap) => {
      if (!snap.metadata.fromCache) { live.geladen = true; clearTimeout(uhr); }
      live.andere = snap.docs.filter((d) => d.id !== ich).map((d) => ({ id: d.id, ...(d.data() || {}) }));
      zeichneAndere();
    }, () => { clearTimeout(uhr); const m = $('.ko-live'); if (m) m.textContent = 'Live: Die Entscheidungen der anderen sind gerade nicht erreichbar.'; });
    // nach eigener Änderung „Übernehmen“/„wie du“ neu setzen
    secs.forEach((sec) => $$('.ko-ent-b button', sec).forEach((b) => b.addEventListener('click', () => setTimeout(zeichneAndere, 0))));
  })();
})();