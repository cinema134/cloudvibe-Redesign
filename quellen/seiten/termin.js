/* Termin vereinbaren: Buchungs-Mockup (alles simuliert, nichts wird gesendet).
   Geführte Terminwahl (Konzept 36 B fest, Leon 01.12.2026): geführt, Tag als Tagesleiste, Gesprächsweg in den Angaben. Keine Umschalter mehr.
   Ablauf: Terminart -> Tag und Uhrzeit -> Angaben -> Bestätigung; je nach Terminart Schulung (Angebot und feste Termine) bzw. Kundentermin („Mit wem?“).
   Zum Prüfen: ?art=erst|ti|check|datev|sl|ki|website|schulung|rueck|kunde (springt in Schritt 2), dazu &demo=angaben|fertig; mit art=schulung auch &kurs=word|excel|cyber */
(function () {
  const $ = (i) => document.getElementById(i);
  const bp = $('bp');
  if (!bp) return;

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
  // Zustand der geführten Ansicht: aktuelle Ansicht, Seite der Tagesleiste, Schulung und Ansprechperson
  const K36 = { ansicht: 'art', seite: 0, seiteArt: null, kurs: null, ktermin: null, wer: '' };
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

  // Immer ein Tag gewählt (der erste freie im aktuellen Monat), damit die Uhrzeit-Spalte nie leer ist
  function autoTag() {
    if (st.tag && st.tag.getFullYear() === st.jahr && st.tag.getMonth() === st.monat && slots(st.tag).length) return;
    st.tag = null; st.zeit = null;
    const ende = new Date(st.jahr, st.monat + 1, 0).getDate();
    for (let t = 1; t <= ende; t++) { const d = new Date(st.jahr, st.monat, t); if (d.getDay() % 6 && slots(d).length) { st.tag = d; break; } }
  }

  function zeiten() {
    const z = $('zeiten');
    if (!st.tag) {
      $('zeitenKopf').textContent = 'Wähl einen Tag mit freien Zeiten.';
      z.innerHTML = ''; $('t36Weiter').disabled = true; $('t36Weiter').hidden = true; K36.tage(); return;
    }
    const d = st.tag, s = slots(d);
    $('zeitenKopf').innerHTML = `<span class="zk-tag">${WT[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}</span><span class="zk-info">${s.length} ${s.length === 1 ? 'freie Zeit' : 'freie Zeiten'}</span>`;
    z.innerHTML = s.map((t) => `<button type="button" class="zeit${t === st.zeit ? ' wahl' : ''}" data-z="${t}"${t === st.zeit ? ' aria-pressed="true"' : ''}>${t}</button>`).join('');
    $('t36Weiter').disabled = !st.zeit;
    $('t36Weiter').hidden = !st.zeit; // sonst führt das Antippen der Uhrzeit weiter
    K36.tage();
  }

  const wannText = () => {
    const d = st.tag;
    return `${WT[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}, ${st.zeit} Uhr`;
  };

  function waehleArt(id, fokus) {
    if (st.art !== id) { K36.kurs = null; K36.ktermin = null; K36.wer = ''; $('t-ap').value = ''; }
    st.art = id; st.tag = null; st.zeit = null;
    st.form = ARTEN[id].f[0];
    // ersten Monat mit freien Tagen nehmen
    st.jahr = start.getFullYear(); st.monat = start.getMonth();
    for (let i = 0; i <= MAX_MONATE; i++) {
      const j = start.getFullYear(), m = start.getMonth() + i;
      const ende = new Date(j, m + 1, 0).getDate();
      let hat = false;
      for (let t = 1; t <= ende && !hat; t++) { const d = new Date(j, m, t); if (d.getDay() % 6 && slots(d).length) hat = true; }
      if (hat) { const d = new Date(j, m, 1); st.jahr = d.getFullYear(); st.monat = d.getMonth(); break; }
    }
    autoTag(); zeiten(); K36.zeige(K36.erste(), fokus);
  }

  function angaben(fokus) {
    const a = ARTEN[st.art], kurs = istKurs36();
    // Gesprächsweg steht in den Angaben (Konzept 36 B), entfällt bei nur einem Weg und bei Schulungen
    $('formArt').hidden = a.f.length < 2 || kurs;
    $('formWahl').innerHTML = a.f.map((f) => `<label><input type="radio" name="t-form" value="${f}"${f === st.form ? ' checked' : ''}><span>${FORM[f]}</span></label>`).join('');
    $('feldTn').hidden = !kurs;
    if (kurs) $('t-tn').max = K36.ktermin ? K36.ktermin.frei : 1;
    $('sAngaben').querySelector('button[type="submit"]').textContent = kurs ? (K36.kurs && K36.kurs.anfrage ? 'Anfrage senden' : 'Anmelden') : 'Termin buchen';
    formFelder();
    $('bpFehler').hidden = true;
    document.querySelectorAll('.bp-form .feld.fehlt').forEach((f) => f.classList.remove('fehlt'));
    K36.zeige('angaben', fokus);
  }
  function formFelder() {
    $('feldOrt').hidden = st.form !== 'ort';
    // Telefon ist Pflicht, wenn wir anrufen
    $('t-tel').required = st.form === 'tel'; $('telPf').hidden = st.form !== 'tel';
    $('t-ort').required = st.form === 'ort';
  }

  /* ---- Ereignisse ---- */
  $('zeiten').addEventListener('click', (e) => {
    const b = e.target.closest('.zeit');
    if (!b) return;
    st.zeit = b.dataset.z; zeiten();
    fokus36(`#zeiten .zeit[data-z="${st.zeit}"]`);
    K36.nachZeit();
  });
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
      if (falsch) { $('bpFehler').textContent = `Bitte gib zwischen 1 und ${max} Personen an.`; $('bpFehler').hidden = false; $('t-tn').focus(); return; }
    }
    const f = $('bpFehler');
    if (fehlt) { f.textContent = 'Bitte füll die markierten Felder aus.'; f.hidden = false; $('sAngaben').querySelector('.feld.fehlt input').focus(); return; }
    if (!$('t-ok').checked) { f.textContent = 'Bitte bestätige noch die Einwilligung zum Datenschutz.'; f.hidden = false; $('t-ok').focus(); return; }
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
      K36.zeige('fertig'); $('sFertig').focus({ preventScroll: true });
      return;
    }
    $('fertigT').innerHTML = `Danke, ${vor}. <b>Dein Termin steht.</b>`;
    const z = [['Termin', esc(a.n)], ['Wann', wannText()], ['Dauer', `${a.d} Min`], ['Wie', FORM_LANG[st.form]]];
    if (st.form === 'ort' && $('t-ort').value.trim()) z.push(['Wo', esc($('t-ort').value.trim())]);
    $('fertigZus').innerHTML = z.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    $('fertigMail').textContent = st.form === 'tel' ? `Wir rufen dich zur vereinbarten Zeit an. Die Bestätigung geht an ${$('t-mail').value.trim()}.` : `Die Bestätigung geht an ${$('t-mail').value.trim()}.`;
    K36.zeige('fertig');
    $('sFertig').focus({ preventScroll: true });
  }
  $('neu').onclick = () => { $('sAngaben').reset(); K36.neu(); };

  /* ================= Geführte Terminwahl (Konzept 36 B fest, Leon 01.12.2026; Anlass: „sehr unruhig und viel auf einmal“) =================
     Wie das geführte Ticket: eine Frage pro Ansicht, Kacheln mit Symbolen, Fortschritt als benannte Abschnitte, oben der bisherige Weg zum Ändern.
     Schritt 1 Terminart (in Abschnitten aus .t36-gruppe), Schritt 2 Tag (Tagesleiste) und Uhrzeit, danach Angaben (mit Gesprächsweg) und Bestätigung.
     ?art=… springt direkt in Schritt 2. Erzeugt werden nur button/span/div (keine p/h/li), damit „Bearbeiten und Speichern“ stimmig bleibt. */
  const FRAGE36 = { art: 'Worum soll es gehen?', wer: 'Mit wem möchtest du sprechen?', kurs: 'Welche Schulung möchtest du besuchen?', ktermin: 'Welcher Termin passt dir?', zeit: 'Wann passt es dir?', angaben: 'Wie erreichen wir dich?', fertig: '' };
  const SVG36 = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const WT_K = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const el36 = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  // Ablauf je Terminart (Leon 01.12.2026: „je nach Termin“): Schulung mit Angebot und festen Terminen, Kundentermin fragt zuerst „Mit wem?“
  const ablauf36 = () => {
    if (istKurs36()) return ['art', 'kurs', 'ktermin', 'angaben'];
    return ['art'].concat(st.art === 'kunde' ? ['wer'] : [], ['zeit', 'angaben']);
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
    if (b.dataset.art === st.art && st.tag) { K36.zeige('zeit', true); obenHalten36(); return; } // gleiche Art: Auswahl bleibt
    waehleArt(b.dataset.art, true);
    obenHalten36();
  });

  // Schritt 2, Tagesleiste: nächste freie Werktage als Kacheln, zehn je Seite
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
    if (!st.art) return;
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
    if (n && !n.disabled) { K36.seite += +n.dataset.s; K36.tage(); fokus36(`#t36Tage .kal-nav[data-s="${n.dataset.s}"]:not(:disabled)`, '#t36Tage .kal-nav:not(:disabled)'); return; }
    const b = e.target.closest('.t36-tag');
    if (!b) return;
    const d = new Date(+b.dataset.d);
    st.tag = d; st.jahr = d.getFullYear(); st.monat = d.getMonth(); st.zeit = null;
    zeiten();
    fokus36(`#t36Tage .t36-tag[data-d="${b.dataset.d}"]`);
  });

  /* ---- Schulung: Angebot und feste Termine (Leon 01.12.2026). Daten aus .t36-kursdaten im HTML, Termine werden aus dem Rhythmus erzeugt. ---- */
  function istKurs36() {
    if (!st.art) return false;
    const ta = document.querySelector(`.ta[data-art="${st.art}"]`);
    return !!ta && ta.dataset.typ === 'kurs';
  }
  let KURSE = [...document.querySelectorAll('.t36-kursdaten [data-kurs]')].map((s) => ({
    id: s.dataset.kurs, titel: s.dataset.titel, text: s.dataset.text, dauer: s.dataset.dauer, ort: s.dataset.ort,
    plaetze: +s.dataset.plaetze || 8, wt: +s.dataset.wt || 3, wochen: (s.dataset.woche || '2').split(',').map(Number), zeit: s.dataset.zeit || '09:00',
    ic: s.querySelector('svg') ? s.querySelector('svg').outerHTML : '',
  }));
  // Konzept 51 (Mockup): Schulungsarten und Termine aus dem Editor (basis/inhalte.js). Feste Termine statt Rhythmus, nur Anfrage, keine Plätze.
  const ED = typeof CV_INHALT !== 'undefined' ? CV_INHALT.daten : {};
  if (ED.arten || ED.termine) {
    const arten = ED.arten || KURSE.map((k) => ({ id: k.id, titel: k.titel, text: k.text, dauer: k.dauer, icon: k.id }));
    const termine = ED.termine || [];
    const alt = Object.fromEntries(KURSE.map((k) => [k.id, k]));
    KURSE = arten.map((a) => {
      // Nur die Arten geändert: bekannte Schulungen behalten ihren Rhythmus, nur Name, Text, Dauer und Icon kommen aus dem Editor
      if (!ED.termine && alt[a.id]) return { ...alt[a.id], titel: a.titel, text: a.text, dauer: a.dauer, ic: CV_INHALT.svg(a.icon) };
      const liste = termine.filter((t) => t.art === a.id && t.sichtbar !== false).map((t) => ({ d: new Date(t.datum + 'T00:00'), zeit: t.zeit, frei: 20, ort: t.ort, dauer: t.dauer || a.dauer, hinweis: t.hinweis }))
        .filter((t) => !isNaN(t.d) && t.d > heute).sort((x, y) => x.d - y.d);
      const orte = [...new Set(liste.map((t) => t.ort))];
      return { id: a.id, titel: a.titel, text: a.text, dauer: a.dauer, ort: orte.length === 1 ? orte[0] : 'Vor Ort oder online', ic: CV_INHALT.svg(a.icon), liste, anfrage: true };
    });
  }
  function kursTermine(k) {
    if (k.liste) return k.liste.slice(0, 6);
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
    setTimeout(() => { K36.zeige('ktermin', true); obenHalten36(); }, 160);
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
      const txt = el36('span', 't36-kt-t'); txt.append(el36('b', '', `${WT[t.d.getDay()]}, ${t.d.getDate()}. ${MONATE[t.d.getMonth()]}, ${t.zeit} Uhr`), el36('small', '', `${t.dauer || K36.kurs.dauer} · ${t.ort || K36.kurs.ort}${t.hinweis ? ' · ' + t.hinweis : ''}`));
      if (K36.kurs.anfrage) { b.append(dat, txt); box.appendChild(b); return; }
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
    setTimeout(() => { angaben(true); obenHalten36(); }, 160);
  });
  K36.demoKurs = function () {
    K36.kurs = KURSE[0];
    K36.ktermin = KURSE[0] && kursTermine(KURSE[0]).find((t) => t.frei);
    if (K36.ktermin) { st.tag = K36.ktermin.d; st.zeit = K36.ktermin.zeit; st.form = 'kurs'; }
  };

  /* ---- Termin mit deiner Ansprechperson: „Mit wem?“ vor dem Tag (Leon 01.12.2026) ---- */
  function wer36(name) {
    K36.wer = name; $('t-ap').value = name;
    K36.zeige('zeit', true); obenHalten36();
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
      art: st.art ? ARTEN[st.art].n : '', zeit: st.tag && st.zeit ? wannText() : '',
      wer: K36.wer ? 'Mit ' + K36.wer : 'Ansprechperson offen', kurs: K36.kurs ? K36.kurs.titel : '', ktermin: K36.ktermin && st.tag && st.zeit ? wannText() : '',
    };
    l.slice(0, i).forEach((a) => {
      if (!wert[a]) return;
      const b = el36('button', 't36-pfad-b', wert[a]); b.type = 'button'; b.title = 'Ändern';
      b.addEventListener('click', () => { K36.zeige(a, true); obenHalten36(); });
      p.appendChild(b);
    });
    // In Schritt 2 steht die Dauer der gewählten Art dabei
    if (K36.ansicht === 'zeit' && st.art) p.appendChild(el36('span', 't36-pfad-i', `${ARTEN[st.art].d} Min`));
    p.hidden = !p.children.length;
  }
  // Eigene Note gegenüber dem Ticket (Leon 01.12.2026: „leichte Abwandlung, damit es nicht eins zu eins gleich wirkt“):
  // statt eines durchgehenden Balkens ein Abschnitt je Schritt mit Namen darunter, erledigte Schritte mit Haken
  const NAME36 = { art: 'Terminart', wer: 'Ansprechperson', kurs: 'Schulung', ktermin: 'Termin', zeit: 'Tag und Uhrzeit', angaben: 'Deine Angaben' };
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
  // Tastatur (Abschluss 16.12.2026): Kacheln, Tage und Zeiten werden bei jedem Antippen neu erzeugt, der Fokus geht deshalb auf die neue Frage
  // bzw. zurück auf denselben Knopf. preventScroll: das Halten der Karte oben übernimmt obenHalten36.
  function fokus36(sel, ersatz) { const e = document.querySelector(sel) || (ersatz && document.querySelector(ersatz)); if (e) e.focus({ preventScroll: true }); }
  K36.zeige = function (a, fokus) {
    if (a !== 'art' && !st.art) a = 'art';
    if (a !== 'art' && a !== 'fertig' && !ablauf36().includes(a)) a = K36.erste();
    K36.ansicht = a;
    $('t36Arten').hidden = a !== 'art';
    $('bpVoll').hidden = a === 'art';
    const EL = { zeit: 'sZeit', wer: 'sWer', kurs: 'sKurs', ktermin: 'sKursTermin', angaben: 'sAngaben', fertig: 'sFertig' };
    Object.entries(EL).forEach(([k, id]) => ($(id).hidden = k !== a));
    document.querySelectorAll('.t36-k[data-art]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.art === st.art)));
    if (a === 'zeit') { autoTag(); zeiten(); }
    if (a === 'kurs') kurse36();
    if (a === 'ktermin') ktermine36();
    if (a === 'wer') $('t36-ap').value = K36.wer || '';
    $('t36Frage').textContent = FRAGE36[a];
    $('t36Frage').hidden = a === 'fertig';
    pfad36(); fort36();
    if (fokus && a !== 'fertig') fokus36('#t36Frage');
  };
  // Nach der Uhrzeit direkt weiter (wie beim Ticket)
  function weiter36() { angaben(true); obenHalten36(); }
  K36.nachZeit = function () {
    setTimeout(() => { if (K36.ansicht === 'zeit' && st.zeit) weiter36(); }, 220);
  };
  $('t36Weiter').addEventListener('click', () => { if (st.zeit) weiter36(); });
  document.querySelectorAll('.t36-zur').forEach((b) => b.addEventListener('click', () => {
    const l = ablauf36(), i = l.indexOf(K36.ansicht);
    K36.zeige(l[Math.max(0, i - 1)], true); obenHalten36();
  }));
  K36.neu = function () {
    st.art = null; st.tag = null; st.zeit = null; K36.kurs = null; K36.ktermin = null; K36.wer = '';
    $('t-ap').value = ''; $('t36-ap').value = '';
    K36.zeige('art', true); obenHalten36();
  };
  function obenHalten36() {
    const r = bp.getBoundingClientRect();
    if (r.top < 90) scrollTo({ top: scrollY + r.top - 110, behavior: 'smooth' });
  }

  /* ---- Start und Prüfhilfe über Adress-Parameter ---- */
  arten36(); K36.zeige('art');
  const Q = new URLSearchParams(location.search), art = Q.get('art');
  if (art && ARTEN[art]) {
    waehleArt(art);
    // Schulung: ?kurs=word|excel|cyber öffnet gleich die Termine dieser Schulung
    const kq = KURSE.find((k) => k.id === Q.get('kurs'));
    if (istKurs36() && kq) { K36.kurs = kq; K36.zeige('ktermin'); }
    const demo = Q.get('demo');
    if (demo) {
      if (istKurs36()) K36.demoKurs();
      else { const z = $('zeiten').querySelector('.zeit'); if (z) z.click(); } // erster freier Tag ist schon gewählt, erste Uhrzeit nehmen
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
  } // ?vorwahl=erst entfernt (Chat 20), gleichwertig: ?art=erst
})();
