/* Termin vereinbaren: Buchungs-Mockup (alles simuliert, nichts wird gesendet).
   Ablauf: Terminart wählen -> Kalender (nur Werktage, Beispiel-Slots) -> Uhrzeit -> Angaben -> Bestätigung.
   Zum Prüfen: ?art=erst|ti|check|datev|sl|ki|rueck|kunde, dazu &demo=angaben|fertig; Aufbau ?termin=bisher */
(function () {
  const $ = (i) => document.getElementById(i);
  const bp = $('bp');
  if (!bp) return;
  const B = document.body;
  const kompakt = () => B.classList.contains('tmK');
  const drei = () => B.classList.contains('tm3'); // Drei Spalten (Leon 25.11.2026): Terminart | Tag | Uhrzeit

  // Terminarten kommen aus dem HTML (Leon 01.12.2026: „so bauen, dass wir neue Termine dazupacken oder wieder entfernen können“):
  // je .ta data-art (Kürzel für ?art=), data-f (Formen video,tel,ort), optional data-n (Kurzname, sonst Überschrift), Dauer aus .ta-dauer. Dauer und Form sind Richtwerte.
  const ARTEN = {};
  document.querySelectorAll('.ta[data-art]').forEach((el) => {
    const h = el.querySelector('h3');
    ARTEN[el.dataset.art] = {
      n: el.dataset.n || (h ? h.textContent.trim() : el.dataset.art),
      d: parseInt((el.querySelector('.ta-dauer') || {}).textContent, 10) || 30,
      f: (el.dataset.f || 'video,tel').split(',').map((x) => x.trim()).filter(Boolean),
    };
  });
  const FORM = { video: 'Video', tel: 'Telefon', ort: 'Vor Ort' };
  const FORM_LANG = { video: 'per Video', tel: 'per Telefon', ort: 'vor Ort am Niederrhein' };
  const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const WT = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const ZEITEN = ['08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00'];

  const st = { art: null, jahr: 0, monat: 0, tag: null, zeit: null, form: null };
  // Konzept 36 „Geführte Terminwahl“ (Leon 01.12.2026), Funktionen weiter unten; Standard aus
  const K36 = { an: false, tag: 'kalender', weg: 'angaben', ansicht: 'art', seite: 0, seiteArt: null };
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const start = new Date(heute.getFullYear(), heute.getMonth(), 1);
  const MAX_MONATE = 2; // aktueller Monat plus zwei weitere

  /* ---- Feiertage NRW (ohne Slots), dazu 24.12. und 31.12. ---- */
  function ostern(j) {
    const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mo = Math.floor((h + l - 7 * m + 114) / 31), ta = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(j, mo - 1, ta);
  }
  const frei = {};
  function feiertage(j) {
    if (frei[j]) return frei[j];
    const s = new Set(['1-1', '5-1', '10-3', '11-1', '12-24', '12-25', '12-26', '12-31'].map((x) => j + '-' + x));
    const o = ostern(j);
    [-2, 1, 39, 50, 60].forEach((n) => { const d = new Date(o); d.setDate(d.getDate() + n); s.add(`${j}-${d.getMonth() + 1}-${d.getDate()}`); });
    return (frei[j] = s);
  }
  const schluessel = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

  /* ---- Beispiel-Slots: fest je Tag und Terminart (gleiches Ergebnis bei jedem Laden) ---- */
  function slots(d) {
    if (d <= heute || feiertage(d.getFullYear()).has(schluessel(d))) return [];
    let x = (d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()) * 97 + Object.keys(ARTEN).indexOf(st.art) * 31 + 7;
    const zufall = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
    if (zufall() < 0.18) return []; // manche Tage ausgebucht
    let liste = ZEITEN.filter(() => zufall() < 0.38);
    if (ARTEN[st.art].d >= 60) liste = liste.filter((z) => z !== '16:00' && z !== '11:30');
    if (liste.length < 2) liste = [ZEITEN[2 + (d.getDate() % 4)], ZEITEN[9 + (d.getDate() % 3)]];
    return liste;
  }

  /* ---- Kalender zeichnen ---- */
  function kalender() {
    const j = st.jahr, m = st.monat;
    $('kalMonat').textContent = `${MONATE[m]} ${j}`;
    const idx = (j - start.getFullYear()) * 12 + m - start.getMonth();
    $('kalZur').disabled = idx <= 0;
    $('kalVor').disabled = idx >= MAX_MONATE;
    let h = ['Mo', 'Di', 'Mi', 'Do', 'Fr'].map((t) => `<span class="kal-wt" role="columnheader">${t}</span>`).join('');
    const tage = new Date(j, m + 1, 0).getDate();
    let erster = true;
    for (let t = 1; t <= tage; t++) {
      const d = new Date(j, m, t), w = d.getDay();
      if (w === 0 || w === 6) continue;
      if (erster) { h += '<span class="kal-leer"></span>'.repeat(w - 1); erster = false; }
      const s = slots(d), wahl = st.tag && st.tag.getTime() === d.getTime();
      const cls = ['kal-tag', s.length ? 'frei' : '', wahl ? 'wahl' : '', d.getTime() === heute.getTime() ? 'heute' : ''].filter(Boolean).join(' ');
      const lab = `${WT[w]}, ${t}. ${MONATE[m]}${s.length ? ', ' + s.length + ' freie Zeiten' : ', keine freien Zeiten'}`;
      h += `<button type="button" class="${cls}" data-t="${t}" aria-label="${lab}"${s.length ? '' : ' disabled'}${wahl ? ' aria-pressed="true"' : ''}>${t}<small aria-hidden="true">${s.length ? s.length + ' frei' : ''}</small></button>`;
    }
    $('kal').innerHTML = h;
    monate();
  }

  /* Drei Spalten: Monatsleiste mit Anzahl freier Tage statt Pfeilen */
  function freieTage(j, m) {
    let n = 0;
    const ende = new Date(j, m + 1, 0).getDate();
    for (let t = 1; t <= ende; t++) { const d = new Date(j, m, t); if (d.getDay() % 6 && slots(d).length) n++; }
    return n;
  }
  function monate() {
    if (!drei()) return;
    let h = '';
    for (let i = 0; i <= MAX_MONATE; i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i, 1), j = d.getFullYear(), m = d.getMonth();
      const n = freieTage(j, m), on = j === st.jahr && m === st.monat;
      h += `<button type="button" class="km${on ? ' on' : ''}" data-i="${i}" aria-pressed="${on}"${n ? '' : ' disabled'}><b>${MONATE[m]}</b><span>${n ? n + (n === 1 ? ' Tag frei' : ' Tage frei') : 'ausgebucht'}</span></button>`;
    }
    $('kalMonate').innerHTML = h;
  }
  // Drei Spalten: immer ein Tag gewählt, damit die Uhrzeit-Spalte nie leer ist
  function autoTag() {
    if (!drei()) return;
    if (st.tag && st.tag.getFullYear() === st.jahr && st.tag.getMonth() === st.monat && slots(st.tag).length) return;
    st.tag = null; st.zeit = null;
    const ende = new Date(st.jahr, st.monat + 1, 0).getDate();
    for (let t = 1; t <= ende; t++) { const d = new Date(st.jahr, st.monat, t); if (d.getDay() % 6 && slots(d).length) { st.tag = d; break; } }
  }

  function zeiten() {
    const z = $('zeiten');
    weg();
    if (!st.tag) {
      // Drei Spalten: ohne Tag ist der Monat ausgebucht (sonst wäre der erste freie Tag gewählt)
      $('zeitenKopf').textContent = drei() ? 'In diesem Monat ist nichts mehr frei. Wähl einen anderen Monat.' : 'Wähl einen Tag mit freien Zeiten.';
      z.innerHTML = ''; $('zuAngaben').disabled = true; return;
    }
    const d = st.tag, s = slots(d);
    $('zeitenKopf').innerHTML = drei()
      ? `<span class="zk-tag">${WT[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}</span><span class="zk-info">${s.length} ${s.length === 1 ? 'freie Zeit' : 'freie Zeiten'}</span>`
      : `Freie Zeiten am <b>${WT[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}</b>`;
    z.classList.toggle('viele', s.length > 8); // Drei Spalten: ab 9 Zeiten dreispaltig, damit die Spalte nicht zu lang wird
    z.innerHTML = s.map((t) => `<button type="button" class="zeit${t === st.zeit ? ' wahl' : ''}" data-z="${t}"${t === st.zeit ? ' aria-pressed="true"' : ''}>${t}</button>`).join('');
    $('zuAngaben').disabled = !st.zeit;
    $('t36Weiter').disabled = !st.zeit;
    $('t36Weiter').hidden = K36.weg !== 'zeit' && !st.zeit; // sonst führt das Antippen der Uhrzeit weiter
    if (K36.an) K36.tage();
  }
  // Drei Spalten: Gesprächsweg gleich neben der Uhrzeit wählen (im Formular dann nicht noch einmal)
  function weg() {
    if (!drei() || !st.art) { $('wegSeg').innerHTML = ''; return; }
    $('wegSeg').innerHTML = ARTEN[st.art].f.map((f) => `<label><input type="radio" name="t-weg" value="${f}"${f === st.form ? ' checked' : ''}><span>${FORM[f]}</span></label>`).join('');
  }

  /* ---- Schritte ---- */
  const SCHRITTE = ['sZeit', 'sAngaben', 'sFertig'];
  function zeige(n) {
    if (K36.an) { K36.zeige(n === 0 ? K36.erste() : ['zeit', 'angaben', 'fertig'][n]); return; }
    ['sWeg', 'sWer', 'sKurs', 'sKursTermin'].forEach((s) => ($(s).hidden = true));
    SCHRITTE.forEach((s, i) => ($(s).hidden = i !== n));
    document.querySelectorAll('.bp-weg li').forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('ok', i < n); });
    klebe();
  }
  // Mitlaufendes Feld: ist es höher als das Fenster, klebt es so, dass sein unteres Ende erreichbar bleibt
  function klebe() { bp.style.top = Math.min(120, innerHeight - bp.offsetHeight - 24) + 'px'; }
  addEventListener('resize', klebe);
  const wannText = () => {
    const d = st.tag;
    return `${WT[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}, ${st.zeit} Uhr`;
  };

  function waehleArt(id, scrollen) {
    if (st.art !== id) { K36.kurs = null; K36.ktermin = null; K36.wer = ''; $('t-ap').value = ''; }
    st.art = id; st.tag = null; st.zeit = null;
    const a = ARTEN[id];
    st.form = a.f[0];
    document.querySelectorAll('.ta').forEach((el) => {
      const on = el.dataset.art === id;
      el.classList.toggle('on', on);
      el.querySelector('.ta-wahl').setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('bpLeer').hidden = true; $('bpVoll').hidden = false;
    $('bpArt').textContent = a.n;
    $('bpMeta').textContent = `${a.d} Min · ${a.f.map((f) => FORM[f]).join(', ')}`;
    // Kompakt: Beschreibung der gewählten Art steht im Buchungsfeld (in der Liste nur Name und Dauer)
    const p = document.querySelector(`.ta[data-art="${id}"] .ta-text p`);
    $('bpBesch').textContent = p ? p.textContent.trim() : '';
    // ersten Monat mit freien Tagen zeigen
    st.jahr = start.getFullYear(); st.monat = start.getMonth();
    for (let i = 0; i <= MAX_MONATE; i++) {
      const j = start.getFullYear(), m = start.getMonth() + i;
      const ende = new Date(j, m + 1, 0).getDate();
      let hat = false;
      for (let t = 1; t <= ende && !hat; t++) { const d = new Date(j, m, t); if (d.getDay() % 6 && slots(d).length) hat = true; }
      if (hat) { const d = new Date(j, m, 1); st.jahr = d.getFullYear(); st.monat = d.getMonth(); break; }
    }
    autoTag(); kalender(); zeiten(); zeige(0);
    if (scrollen && matchMedia('(max-width:1000px)').matches) bp.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function angaben() {
    const a = ARTEN[st.art];
    // Drei Spalten: Kopf im Buchungsfeld entfällt, deshalb Terminart hier mit nennen
    $('bpWann').textContent = drei() ? `${a.n}: ${wannText()}, ${FORM_LANG[st.form]}` : wannText();
    const kurs = istKurs36();
    $('formArt').hidden = a.f.length < 2 || kurs || (K36.an ? K36.weg !== 'angaben' : drei());
    $('formWahl').innerHTML = a.f.map((f) => `<label><input type="radio" name="t-form" value="${f}"${f === st.form ? ' checked' : ''}><span>${FORM[f]}</span></label>`).join('');
    $('feldAp').hidden = st.art !== 'kunde' || K36.an; // geführt: Ansprechperson wurde schon vor dem Tag gefragt
    $('feldTn').hidden = !kurs;
    if (kurs) $('t-tn').max = K36.ktermin ? K36.ktermin.frei : 1;
    $('sAngaben').querySelector('button[type="submit"]').textContent = kurs ? 'Anmelden' : 'Termin buchen';
    formFelder();
    $('bpFehler').hidden = true;
    document.querySelectorAll('.bp-form .feld.fehlt').forEach((f) => f.classList.remove('fehlt'));
    zeige(1);
  }
  function formFelder() {
    $('feldOrt').hidden = st.form !== 'ort';
    // Telefon ist Pflicht, wenn wir anrufen
    $('t-tel').required = st.form === 'tel';
  }

  // Gruppen ohne Terminart (oder deren Arten alle fehlen) nicht als leere Überschrift zeigen
  document.querySelectorAll('.ta-gruppe').forEach((g) => { g.hidden = !document.querySelector(`.ta[data-g="${g.dataset.g}"]`); });

  /* ---- Ereignisse ---- */
  document.querySelectorAll('.ta').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (document.body.classList.contains('edit') && !e.target.closest('.ta-wahl')) return; // Mockup-Bearbeiten: Text anklicken ohne Auswahl
      if (e.target.closest('.lx')) return; // Lexikon-Begriff öffnet nur die Erklärung
      waehleArt(el.dataset.art, true);
    });
  });
  $('kalZur').onclick = () => { const d = new Date(st.jahr, st.monat - 1, 1); st.jahr = d.getFullYear(); st.monat = d.getMonth(); kalender(); };
  $('kalVor').onclick = () => { const d = new Date(st.jahr, st.monat + 1, 1); st.jahr = d.getFullYear(); st.monat = d.getMonth(); kalender(); };
  $('kalMonate').addEventListener('click', (e) => {
    const b = e.target.closest('.km');
    if (!b || b.disabled) return;
    const d = new Date(start.getFullYear(), start.getMonth() + +b.dataset.i, 1);
    st.jahr = d.getFullYear(); st.monat = d.getMonth();
    autoTag(); kalender(); zeiten();
  });
  $('wegSeg').addEventListener('change', (e) => { st.form = e.target.value; });
  $('kal').addEventListener('click', (e) => {
    const b = e.target.closest('.kal-tag');
    if (!b || b.disabled) return;
    st.tag = new Date(st.jahr, st.monat, +b.dataset.t); st.zeit = null;
    kalender(); zeiten();
  });
  $('zeiten').addEventListener('click', (e) => {
    const b = e.target.closest('.zeit');
    if (!b) return;
    st.zeit = b.dataset.z; zeiten();
    if (K36.an) K36.nachZeit();
  });
  $('zuAngaben').onclick = () => { if (st.zeit) angaben(); };
  $('zurZeit').onclick = () => { zeige(0); };
  $('formWahl').addEventListener('change', (e) => { st.form = e.target.value; formFelder(); });

  $('sAngaben').addEventListener('submit', (e) => {
    e.preventDefault();
    const pflicht = ['t-vor', 't-nach', 't-mail'].concat($('t-tel').required ? ['t-tel'] : [], st.form === 'ort' ? ['t-ort'] : []);
    let fehlt = false;
    pflicht.forEach((id) => {
      const i = $(id), leer = !i.value.trim() || (id === 't-mail' && !/^\S+@\S+\.\S+$/.test(i.value.trim()));
      i.closest('.feld').classList.toggle('fehlt', leer);
      if (leer) fehlt = true;
    });
    if (istKurs36()) {
      const n = +$('t-tn').value, max = K36.ktermin ? K36.ktermin.frei : 1, falsch = !(n >= 1 && n <= max);
      $('t-tn').closest('.feld').classList.toggle('fehlt', falsch);
      if (falsch) { $('bpFehler').textContent = `Bitte gib zwischen 1 und ${max} Personen an.`; $('bpFehler').hidden = false; return; }
    }
    const f = $('bpFehler');
    if (fehlt) { f.textContent = 'Bitte füll die markierten Felder aus.'; f.hidden = false; return; }
    if (!$('t-ok').checked) { f.textContent = 'Bitte bestätige noch die Einwilligung zum Datenschutz.'; f.hidden = false; return; }
    f.hidden = true;
    fertig();
  });

  function fertig() {
    const a = ARTEN[st.art], esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const vor = esc($('t-vor').value.trim());
    if (istKurs36() && K36.kurs) {
      const k = K36.kurs, n = +$('t-tn').value;
      $('fertigT').innerHTML = `Danke, ${vor}. <b>Du bist angemeldet.</b>`;
      $('fertigZus').innerHTML = [['Schulung', esc(k.titel)], ['Wann', wannText()], ['Dauer', esc(k.dauer)], ['Wo', esc(k.ort)], ['Personen', String(n)]].map(([x, v]) => `<dt>${x}</dt><dd>${v}</dd>`).join('');
      $('fertigMail').textContent = `Die Bestätigung geht an ${$('t-mail').value.trim()}.`;
      zeige(2); $('sFertig').focus({ preventScroll: true });
      return;
    }
    $('fertigT').innerHTML = `Danke, ${vor}. <b>Dein Termin steht.</b>`;
    const z = [['Termin', esc(a.n)], ['Wann', wannText()], ['Dauer', `${a.d} Min`], ['Wie', FORM_LANG[st.form]]];
    if (st.form === 'ort' && $('t-ort').value.trim()) z.push(['Wo', esc($('t-ort').value.trim())]);
    $('fertigZus').innerHTML = z.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    $('fertigMail').textContent = st.form === 'tel' ? `Wir rufen dich zur vereinbarten Zeit an. Die Bestätigung geht an ${$('t-mail').value.trim()}.` : `Die Bestätigung geht an ${$('t-mail').value.trim()}.`;
    zeige(2);
    $('sFertig').focus({ preventScroll: true });
  }
  $('neu').onclick = () => {
    $('sAngaben').reset();
    if (K36.an) { K36.neu(); return; }
    if (kompakt() && (st.art || VORWAHL)) { waehleArt(st.art || 'erst', false); return; } // Kompakt: Kalender bleibt sichtbar
    st.art = null;
    document.querySelectorAll('.ta').forEach((el) => { el.classList.remove('on'); el.querySelector('.ta-wahl').setAttribute('aria-pressed', 'false'); });
    $('bpVoll').hidden = true; $('bpLeer').hidden = false;
  };

  /* ---- Aufbau Kompakt (Standard) / Bisher (Prüfdokument 24.11.2026: "auf einen Blick die Terminauswahl sehen")
     Kompakt: schmale Liste links, Kalender der gewählten Art sofort rechts; Umschalter im Panel, ?termin=bisher ---- */
  // Drei Spalten (Standard, Leon 25.11.2026): body.tm3 zusätzlich zu tmK; ?termin=spalten|kompakt|bisher
  // Vorauswahl (Konzept 10 B, Leon 26.11.2026): ohne ?art= ist keine Terminart gewählt, rechts steht „Wähl eine Terminart“; ?vorwahl=erst = bisher (Erstberatung)
  const VORWAHL = new URLSearchParams(location.search).get('vorwahl') === 'erst';
  function setAufbau(v, merken) {
    if (!['spalten', 'kompakt', 'bisher'].includes(v)) v = 'spalten';
    const k = v !== 'bisher';
    B.classList.toggle('tmK', k);
    B.classList.toggle('tm3', v === 'spalten');
    document.querySelectorAll('[data-tm]').forEach((b) => b.classList.toggle('on', b.dataset.tm === v));
    $('zuAngaben').textContent = v === 'spalten' ? 'Weiter zu deinen Angaben' : 'Weiter';
    if (k && !st.art && VORWAHL) waehleArt('erst', false); // nur mit ?vorwahl=erst: erste Art vorgewählt
    else if (st.art && !$('sZeit').hidden) { autoTag(); kalender(); zeiten(); }
    klebe();
    if (merken && typeof CV !== 'undefined') CV.merke('termin', v);
  }
  // Umschalter „Terminauswahl“ entfernt (Konzept 9 A entschieden: Drei Spalten, Leon 26.11.2026)

  /* ================= Konzept 36: Geführte Terminwahl (Leon 01.12.2026: „sehr unruhig und viel auf einmal“) =================
     Wie das geführte Ticket: eine Frage pro Ansicht, Kacheln mit Symbolen, Fortschrittsleiste „Schritt X von Y“, oben der bisherige Weg zum Ändern.
     Schritt 1 Terminart (in Abschnitten aus .t36-gruppe), Schritt 2 Tag und Uhrzeit, danach Angaben und Bestätigung.
     Umschalter: Terminführung ?tmf=bisher|gefuehrt (Standard bisher), Tag ?tmftag=kalender|leiste, Gesprächsweg ?tmfweg=angaben|zeit|eigen.
     ?art=… springt direkt in Schritt 2. Erzeugt werden nur button/span/div (keine p/h/li), damit „Bearbeiten und Speichern“ stimmig bleibt. */
  const FRAGE36 = { art: 'Worum soll es gehen?', wer: 'Mit wem möchtest du sprechen?', kurs: 'Welche Schulung möchtest du besuchen?', ktermin: 'Welcher Termin passt dir?', zeit: 'Wann passt es dir?', weg: 'Wie möchtest du sprechen?', angaben: 'Wie erreichen wir dich?', fertig: '' };
  const SVG36 = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const WEG36 = {
    video: { ic: SVG36('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>'), t: 'Du bekommst vorab einen Link zum Gespräch.' },
    tel: { ic: SVG36('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'), t: 'Wir rufen dich zur vereinbarten Zeit an.' },
    ort: { ic: SVG36('<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'), t: 'Bei dir vor Ort am Niederrhein.' },
  };
  const WT_K = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const el36 = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  // Ablauf je Terminart (Leon 01.12.2026: „je nach Termin“): Schulung mit Angebot und festen Terminen, Kundentermin fragt zuerst „Mit wem?“
  const ablauf36 = () => {
    if (istKurs36()) return ['art', 'kurs', 'ktermin', 'angaben'];
    return ['art'].concat(st.art === 'kunde' ? ['wer'] : [], ['zeit'], K36.weg === 'eigen' && st.art && ARTEN[st.art].f.length > 1 ? ['weg'] : [], ['angaben']);
  };
  K36.erste = () => ablauf36()[1];

  // Schritt 1: Kacheln je Abschnitt, Texte aus der Liste (Name, Dauer, Form, Symbol)
  function arten36() {
    const box = $('t36Arten');
    box.textContent = '';
    const kachel = (ta) => {
      const id = ta.dataset.art, a = ARTEN[id], h = ta.querySelector('h3'), fo = ta.querySelector('.ta-form'), ic = ta.querySelector('.ta-ic svg');
      const b = el36('button', 't36-k'); b.type = 'button'; b.dataset.art = id; b.setAttribute('aria-pressed', String(st.art === id));
      const i = el36('span', 't36-ic'); if (ic) i.appendChild(ic.cloneNode(true));
      const t = el36('span', 't36-k-t');
      t.append(el36('b', '', h ? h.textContent.trim() : a.n), el36('small', '', `${(ta.querySelector('.ta-dauer') || {}).textContent || a.d + ' Min'} · ${fo ? fo.textContent.trim() : a.f.map((f) => FORM[f]).join(', ')}`));
      b.append(i, t);
      return b;
    };
    const gruppe = (k, titel, liste) => {
      if (!liste.length) return; // leere Abschnitte nicht zeigen
      const g = el36('div', 't36-grp'); g.dataset.k36 = k;
      if (titel) g.appendChild(el36('span', 't36-grp-t', titel));
      const l = el36('div', 't36-grp-l'); liste.forEach((ta) => l.appendChild(kachel(ta)));
      g.appendChild(l); box.appendChild(g);
    };
    const bekannt = new Set();
    document.querySelectorAll('.t36-gruppe').forEach((p) => { bekannt.add(p.dataset.k36); gruppe(p.dataset.k36, p.textContent.trim(), [...document.querySelectorAll(`.ta[data-k36="${p.dataset.k36}"]`)]); });
    gruppe('rest', '', [...document.querySelectorAll('.ta[data-art]')].filter((ta) => !bekannt.has(ta.dataset.k36))); // ohne Abschnitt: am Ende, ohne Überschrift
  }
  $('t36Arten').addEventListener('click', (e) => {
    const b = e.target.closest('.t36-k');
    if (!b) return;
    if (b.dataset.art === st.art && st.tag) { K36.zeige('zeit'); obenHalten36(); return; } // gleiche Art: Auswahl bleibt
    waehleArt(b.dataset.art, false);
    obenHalten36();
  });

  // Schritt 2 B: nächste freie Werktage als Kacheln, zehn je Seite
  function freieTage36() {
    const l = [];
    for (let i = 0; i <= MAX_MONATE; i++) {
      const j = start.getFullYear(), m = start.getMonth() + i, ende = new Date(j, m + 1, 0).getDate();
      for (let t = 1; t <= ende; t++) { const d = new Date(j, m, t); if (d.getDay() % 6 && slots(d).length) l.push(d); }
    }
    return l;
  }
  let PRO36 = 10; // je Seite: zwei Reihen à fünf, am Handy drei à drei
  K36.tage = function () {
    PRO36 = matchMedia('(max-width:560px)').matches ? 9 : 10;
    const box = $('t36Tage');
    box.textContent = '';
    if (K36.tag !== 'leiste' || !st.art) return;
    if (K36.seiteArt !== st.art) { K36.seite = 0; K36.seiteArt = st.art; }
    const l = freieTage36(), max = Math.max(0, Math.ceil(l.length / PRO36) - 1);
    K36.seite = Math.min(Math.max(0, K36.seite), max);
    const teil = l.slice(K36.seite * PRO36, K36.seite * PRO36 + PRO36);
    if (!teil.length) { box.appendChild(el36('span', 't36-tage-leer', 'In den nächsten Wochen ist nichts mehr frei.')); return; }
    const kopf = el36('div', 't36-tage-kopf');
    const nav = (dir, lab, pfad) => { const b = el36('button', 'kal-nav'); b.type = 'button'; b.dataset.s = dir; b.setAttribute('aria-label', lab); b.innerHTML = SVG36(`<path d="${pfad}"/>`); b.disabled = dir < 0 ? K36.seite <= 0 : K36.seite >= max; return b; };
    const a = teil[0], z = teil[teil.length - 1];
    kopf.append(nav(-1, 'Frühere Tage', 'M15 6l-6 6 6 6'), el36('span', 't36-tage-z', a.getMonth() === z.getMonth() ? `${a.getDate()}. bis ${z.getDate()}. ${MONATE[z.getMonth()]}` : `${a.getDate()}. ${MONATE[a.getMonth()]} bis ${z.getDate()}. ${MONATE[z.getMonth()]}`), nav(1, 'Spätere Tage', 'M9 6l6 6-6 6'));
    const raster = el36('div', 't36-tage-l');
    teil.forEach((d) => {
      const n = slots(d).length, on = !!st.tag && st.tag.getTime() === d.getTime();
      const b = el36('button', 't36-tag' + (on ? ' wahl' : '')); b.type = 'button'; b.dataset.d = d.getTime();
      b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `${WT[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}, ${n} freie Zeiten`);
      b.append(el36('small', '', WT_K[d.getDay()]), el36('b', '', `${d.getDate()}. ${MONATE[d.getMonth()].slice(0, 3)}`), el36('span', '', n + ' frei'));
      raster.appendChild(b);
    });
    box.append(kopf, raster);
  };
  $('t36Tage').addEventListener('click', (e) => {
    const n = e.target.closest('.kal-nav');
    if (n && !n.disabled) { K36.seite += +n.dataset.s; K36.tage(); return; }
    const b = e.target.closest('.t36-tag');
    if (!b) return;
    const d = new Date(+b.dataset.d);
    st.tag = d; st.jahr = d.getFullYear(); st.monat = d.getMonth(); st.zeit = null;
    kalender(); zeiten();
  });

  // Gesprächsweg als eigener Schritt (Variante „eigen“)
  function wege36() {
    const box = $('t36Wege');
    box.textContent = '';
    if (!st.art) return;
    ARTEN[st.art].f.forEach((f) => {
      const b = el36('button', 't36-k t36-weg-k'); b.type = 'button'; b.dataset.f = f; b.setAttribute('aria-pressed', String(st.form === f));
      const i = el36('span', 't36-ic'); i.innerHTML = WEG36[f].ic;
      const t = el36('span', 't36-k-t'); t.append(el36('b', '', FORM[f]), el36('small', '', WEG36[f].t));
      b.append(i, t); box.appendChild(b);
    });
  }
  $('t36Wege').addEventListener('click', (e) => {
    const b = e.target.closest('.t36-k');
    if (!b) return;
    st.form = b.dataset.f; formFelder(); wege36();
    setTimeout(() => { angaben(); obenHalten36(); }, 160);
  });

  /* ---- Schulung: Angebot und feste Termine (Leon 01.12.2026). Daten aus .t36-kursdaten im HTML, Termine werden aus dem Rhythmus erzeugt. ---- */
  function istKurs36() {
    if (!K36.an || !st.art) return false;
    const ta = document.querySelector(`.ta[data-art="${st.art}"]`);
    return !!ta && ta.dataset.typ === 'kurs';
  }
  const KURSE = [...document.querySelectorAll('.t36-kursdaten [data-kurs]')].map((s) => ({
    id: s.dataset.kurs, titel: s.dataset.titel, text: s.dataset.text, dauer: s.dataset.dauer, ort: s.dataset.ort,
    plaetze: +s.dataset.plaetze || 8, wt: +s.dataset.wt || 3, wochen: (s.dataset.woche || '2').split(',').map(Number), zeit: s.dataset.zeit || '09:00',
    ic: s.querySelector('svg') ? s.querySelector('svg').outerHTML : '',
  }));
  function kursTermine(k) {
    const l = [];
    for (let i = 0; i <= MAX_MONATE + 1; i++) {
      const j = start.getFullYear(), m = start.getMonth() + i;
      k.wochen.forEach((w) => {
        const erster = new Date(j, m, 1), versatz = (k.wt - erster.getDay() + 7) % 7;
        const d = new Date(j, m, 1 + versatz + (w - 1) * 7);
        if (d.getMonth() !== erster.getMonth() || d <= heute || feiertage(d.getFullYear()).has(schluessel(d))) return;
        // Füllwert freie Plätze: fest je Termin, gleiches Ergebnis bei jedem Laden; manche Termine ausgebucht
        const x = (d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate() + k.id.length * 7) % 97;
        const frei = x % 5 === 0 ? 0 : 1 + (x % k.plaetze);
        l.push({ d, zeit: k.zeit, frei });
      });
    }
    return l.sort((a, b) => a.d - b.d).slice(0, 6);
  }
  function kurse36() {
    const box = $('t36Kurse');
    box.textContent = '';
    KURSE.forEach((k) => {
      const b = el36('button', 't36-k t36-weg-k'); b.type = 'button'; b.dataset.kurs = k.id; b.setAttribute('aria-pressed', String(!!K36.kurs && K36.kurs.id === k.id));
      const i = el36('span', 't36-ic'); i.innerHTML = k.ic;
      const t = el36('span', 't36-k-t'); t.append(el36('b', '', k.titel), el36('small', '', k.text), el36('em', '', `${k.dauer} · ${k.ort}`));
      b.append(i, t); box.appendChild(b);
    });
  }
  $('t36Kurse').addEventListener('click', (e) => {
    const b = e.target.closest('.t36-k');
    if (!b) return;
    const neu = KURSE.find((k) => k.id === b.dataset.kurs);
    if (!K36.kurs || K36.kurs.id !== neu.id) { K36.ktermin = null; st.tag = null; st.zeit = null; }
    K36.kurs = neu; kurse36();
    setTimeout(() => { K36.zeige('ktermin'); obenHalten36(); }, 160);
  });
  function ktermine36() {
    const box = $('t36KursTermine');
    box.textContent = '';
    if (!K36.kurs) return;
    const l = kursTermine(K36.kurs);
    if (!l.length) { box.appendChild(el36('span', 't36-tage-leer', 'Für diese Schulung stehen gerade keine Termine fest.')); return; }
    l.forEach((t) => {
      const on = !!K36.ktermin && K36.ktermin.d.getTime() === t.d.getTime();
      const b = el36('button', 't36-kt-z' + (on ? ' wahl' : '')); b.type = 'button'; b.dataset.d = t.d.getTime();
      b.setAttribute('aria-pressed', String(on)); b.disabled = !t.frei;
      const dat = el36('span', 't36-kt-d'); dat.append(el36('small', '', WT_K[t.d.getDay()]), el36('b', '', String(t.d.getDate())), el36('small', '', MONATE[t.d.getMonth()].slice(0, 3)));
      const txt = el36('span', 't36-kt-t'); txt.append(el36('b', '', `${WT[t.d.getDay()]}, ${t.d.getDate()}. ${MONATE[t.d.getMonth()]}, ${t.zeit} Uhr`), el36('small', '', `${K36.kurs.dauer} · ${K36.kurs.ort}`));
      const pl = el36('span', 't36-kt-p' + (t.frei ? '' : ' aus'), t.frei ? (t.frei === 1 ? 'noch 1 Platz' : `noch ${t.frei} Plätze`) : 'ausgebucht');
      b.append(dat, txt, pl); box.appendChild(b);
    });
  }
  $('t36KursTermine').addEventListener('click', (e) => {
    const b = e.target.closest('.t36-kt-z');
    if (!b || b.disabled) return;
    K36.ktermin = kursTermine(K36.kurs).find((t) => t.d.getTime() === +b.dataset.d);
    st.tag = K36.ktermin.d; st.zeit = K36.ktermin.zeit; st.form = 'kurs';
    formFelder(); ktermine36();
    setTimeout(() => { angaben(); obenHalten36(); }, 160);
  });
  K36.demoKurs = function () {
    K36.kurs = KURSE[0];
    K36.ktermin = KURSE[0] && kursTermine(KURSE[0]).find((t) => t.frei);
    if (K36.ktermin) { st.tag = K36.ktermin.d; st.zeit = K36.ktermin.zeit; st.form = 'kurs'; }
  };

  /* ---- Termin mit deiner Ansprechperson: „Mit wem?“ vor dem Tag (Leon 01.12.2026) ---- */
  function wer36(name) {
    K36.wer = name; $('t-ap').value = name;
    K36.zeige('zeit'); obenHalten36();
  }
  $('t36WerOk').addEventListener('click', () => wer36($('t36-ap').value.trim()));
  $('t36WerOffen').addEventListener('click', () => { $('t36-ap').value = ''; wer36(''); });
  $('t36-ap').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); wer36($('t36-ap').value.trim()); } });

  function pfad36() {
    const p = $('t36Pfad');
    p.textContent = '';
    const l = ablauf36(), i = l.indexOf(K36.ansicht);
    if (K36.ansicht === 'fertig' || i < 1) { p.hidden = true; return; }
    const wert = {
      art: st.art ? ARTEN[st.art].n : '', zeit: st.tag && st.zeit ? wannText() : '', weg: st.form ? FORM[st.form] : '',
      wer: K36.wer ? 'Mit ' + K36.wer : 'Ansprechperson offen', kurs: K36.kurs ? K36.kurs.titel : '', ktermin: K36.ktermin && st.tag && st.zeit ? wannText() : '',
    };
    l.slice(0, i).forEach((a) => {
      if (!wert[a]) return;
      const b = el36('button', 't36-pfad-b', wert[a]); b.type = 'button'; b.title = 'Ändern';
      b.addEventListener('click', () => K36.zeige(a));
      p.appendChild(b);
    });
    // In Schritt 2 steht die Dauer der gewählten Art dabei
    if (K36.ansicht === 'zeit' && st.art) p.appendChild(el36('span', 't36-pfad-i', `${ARTEN[st.art].d} Min`));
    p.hidden = !p.children.length;
  }
  // Eigene Note gegenüber dem Ticket (Leon 01.12.2026: „leichte Abwandlung, damit es nicht eins zu eins gleich wirkt“):
  // statt eines durchgehenden Balkens ein Abschnitt je Schritt mit Namen darunter, erledigte Schritte mit Haken
  const NAME36 = { art: 'Terminart', wer: 'Ansprechperson', kurs: 'Schulung', ktermin: 'Termin', zeit: 'Tag und Uhrzeit', weg: 'Gesprächsweg', angaben: 'Deine Angaben' };
  function fort36() {
    const l = ablauf36(), fertig = K36.ansicht === 'fertig', n = l.length, nr = l.indexOf(K36.ansicht) + 1;
    document.querySelector('.t36-fort-t').textContent = fertig ? 'Geschafft' : nr === n ? 'Letzter Schritt' : `Schritt ${nr} von ${n}`;
    const box = document.querySelector('.t36-fort-s');
    box.textContent = '';
    l.forEach((a, i) => {
      const s = el36('span', 't36-seg' + (fertig || i < nr - 1 ? ' ok' : i === nr - 1 ? ' on' : ''));
      s.append(el36('i'), el36('span', '', NAME36[a]));
      box.appendChild(s);
    });
  }
  K36.zeige = function (a) {
    if (a !== 'art' && !st.art) a = 'art';
    if (a !== 'art' && a !== 'fertig' && !ablauf36().includes(a)) a = a === 'weg' ? 'angaben' : K36.erste();
    K36.ansicht = a;
    $('t36Arten').hidden = a !== 'art';
    $('bpVoll').hidden = a === 'art';
    const EL = { zeit: 'sZeit', weg: 'sWeg', wer: 'sWer', kurs: 'sKurs', ktermin: 'sKursTermin', angaben: 'sAngaben', fertig: 'sFertig' };
    Object.entries(EL).forEach(([k, id]) => ($(id).hidden = k !== a));
    document.querySelectorAll('.t36-k[data-art]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.art === st.art)));
    if (a === 'zeit') { autoTag(); kalender(); zeiten(); }
    if (a === 'weg') wege36();
    if (a === 'kurs') kurse36();
    if (a === 'ktermin') ktermine36();
    if (a === 'wer') $('t36-ap').value = K36.wer || '';
    $('t36Frage').textContent = FRAGE36[a];
    $('t36Frage').hidden = a === 'fertig';
    pfad36(); fort36();
  };
  // Nach der Uhrzeit direkt weiter (wie beim Ticket), außer der Gesprächsweg steht mit in diesem Schritt
  function weiter36() { if (ablauf36().includes('weg')) K36.zeige('weg'); else angaben(); obenHalten36(); }
  K36.nachZeit = function () {
    if (K36.weg === 'zeit') return;
    setTimeout(() => { if (K36.an && K36.ansicht === 'zeit' && st.zeit) weiter36(); }, 220);
  };
  $('t36Weiter').addEventListener('click', () => { if (st.zeit) weiter36(); });
  document.querySelectorAll('.t36-zur').forEach((b) => b.addEventListener('click', () => {
    const l = ablauf36(), i = l.indexOf(K36.ansicht);
    K36.zeige(l[Math.max(0, i - 1)]);
  }));
  K36.neu = function () {
    st.art = null; st.tag = null; st.zeit = null; K36.kurs = null; K36.ktermin = null; K36.wer = '';
    $('t-ap').value = ''; $('t36-ap').value = '';
    document.querySelectorAll('.ta').forEach((el) => { el.classList.remove('on'); el.querySelector('.ta-wahl').setAttribute('aria-pressed', 'false'); });
    K36.zeige('art'); obenHalten36();
  };
  function obenHalten36() {
    const r = bp.getBoundingClientRect();
    if (r.top < 90) scrollTo({ top: scrollY + r.top - 110, behavior: 'smooth' });
  }

  function setFuehrung(v, merken) {
    if (!['bisher', 'gefuehrt'].includes(v)) v = 'bisher';
    const vorher = K36.an;
    K36.an = v === 'gefuehrt';
    B.classList.toggle('tm36', K36.an);
    document.querySelectorAll('[data-tmf]').forEach((b) => b.classList.toggle('on', b.dataset.tmf === v));
    if (K36.an) { arten36(); K36.zeige(st.art ? K36.erste() : 'art'); }
    else if (vorher) {
      ['sWeg', 'sWer', 'sKurs', 'sKursTermin'].forEach((s) => ($(s).hidden = true));
      if (st.art) waehleArt(st.art, false); else { $('bpVoll').hidden = true; $('bpLeer').hidden = false; }
    }
    klebe();
    if (merken && typeof CV !== 'undefined') CV.merke('tmf', v);
  }
  function setTag36(v, merken) {
    if (!['kalender', 'leiste'].includes(v)) v = 'kalender';
    K36.tag = v;
    B.classList.toggle('tmfB', v === 'leiste');
    document.querySelectorAll('[data-tmftag]').forEach((b) => b.classList.toggle('on', b.dataset.tmftag === v));
    if (K36.an && K36.ansicht === 'zeit') K36.tage();
    if (merken && typeof CV !== 'undefined') CV.merke('tmftag', v);
  }
  function setWeg36(v, merken) {
    if (!['angaben', 'zeit', 'eigen'].includes(v)) v = 'angaben';
    K36.weg = v;
    B.classList.toggle('tmfWZ', v === 'zeit');
    document.querySelectorAll('[data-tmfweg]').forEach((b) => b.classList.toggle('on', b.dataset.tmfweg === v));
    if (K36.an && st.art) { if (K36.ansicht === 'angaben') angaben(); else K36.zeige(K36.ansicht); }
    if (merken && typeof CV !== 'undefined') CV.merke('tmfweg', v);
  }
  if (typeof CV !== 'undefined' && CV.panelZeile) {
    const zeile = (titel, attr, werte, fn) => {
      const z = document.createElement('div');
      z.className = 'stg-z'; z.dataset.ziel = '#terminarten';
      z.innerHTML = `<span>${titel}</span><div class="seg">${werte.map(([w, t]) => `<button type="button" data-${attr}="${w}">${t}</button>`).join('')}</div>`;
      CV.panelZeile(z);
      z.querySelectorAll(`[data-${attr}]`).forEach((x) => (x.onclick = () => fn(x.dataset[attr], true)));
    };
    zeile('Terminführung (Konzept)', 'tmf', [['bisher', 'Bisher'], ['gefuehrt', 'Geführt']], setFuehrung);
    zeile('Termin: Tag wählen', 'tmftag', [['kalender', 'A Kalender'], ['leiste', 'B Tagesleiste']], setTag36);
    zeile('Termin: Gesprächsweg', 'tmfweg', [['angaben', 'Bei Angaben'], ['zeit', 'Bei Uhrzeit'], ['eigen', 'Eigener Schritt']], setWeg36);
  }

  /* ---- Prüfhilfe über Adress-Parameter ---- */
  const Q = new URLSearchParams(location.search), art = Q.get('art');
  const aufbau = (typeof CV !== 'undefined') ? CV.wert('termin', Q.get('termin'), 'spalten') : (Q.get('termin') || 'spalten');
  setAufbau(aufbau, false); // ?art=… wählt danach die gewünschte Art
  {
    const w = (k, std) => (typeof CV !== 'undefined' ? CV.wert(k, Q.get(k), std) : (Q.get(k) || std));
    setTag36(w('tmftag', 'kalender'), false);
    setWeg36(w('tmfweg', 'angaben'), false);
    setFuehrung(w('tmf', 'bisher'), false);
  }
  if (art && ARTEN[art]) {
    waehleArt(art, false);
    // Geführt mit Schulung: ?kurs=word|excel|cyber öffnet gleich die Termine dieser Schulung
    const kq = KURSE.find((k) => k.id === Q.get('kurs'));
    if (istKurs36() && kq) { K36.kurs = kq; K36.zeige('ktermin'); }
    const demo = Q.get('demo');
    if (demo) {
      if (istKurs36()) K36.demoKurs();
      else {
        const b = $('kal').querySelector('.kal-tag.frei');
        if (b) { b.click(); const z = $('zeiten').querySelector('.zeit'); if (z) z.click(); }
      }
      if (st.zeit) {
        angaben();
        if (demo === 'fertig') {
          $('t-vor').value = 'Anna'; $('t-nach').value = 'Beispiel'; $('t-mail').value = 'anna@beispiel.de';
          if (st.form === 'tel') $('t-tel').value = '02823 123456';
          if (st.form === 'ort') $('t-ort').value = 'Musterstraße 1, 47574 Goch';
          $('t-ok').checked = true;
          $('sAngaben').requestSubmit();
        }
      }
    }
  }
})();
