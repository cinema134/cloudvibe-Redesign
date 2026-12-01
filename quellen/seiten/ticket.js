/* Ticket: geführt in drei Schritten (Problem > Gerät > Kontakt), alles simuliert, nichts wird gesendet.
   Umbau 30.11.2026 (Leon: „A bauen, B als Alternative einbauen zum Zeigen“).
   A Feinschliff (Standard) · B Geräte-Code (Panel „Ticket“ bzw. ?tkv=b): Code vom Aufkleber oder ?g=CODE belegt das Gerät vor, Schritt 2 entfällt.
   Hinweis: Es entstehen keine neuen p/li/h-Elemente in main, damit "Bearbeiten und Speichern" stimmig bleibt (Folgefragen und Hilfen stehen fest im HTML).
   Zum Prüfen: ?schritt=2|3|fertig (füllt Beispielangaben), &dringend=betrieb, &gemerkt=1 (Kontakt gemerkt), &tkv=b&g=CV-4K7P (Gerät erkannt). */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tk = $('#tk'), form = $('.tk-form');
  if (!tk || !form) return;
  const B = document.body;
  const Q = new URLSearchParams(location.search);
  const mailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const DATEI_T = 'Datei anhängen (optional)';
  const SPEICHER = 'cloudvibe-ticket-kontakt';

  /* ---- Geräte aus dem Inventar (später Odoo: Code > Gerät, Betrieb, Standort). Unbekannte ?g=-Werte gelten als Gerätename der Desktop-Verknüpfung. ---- */
  const INVENTAR = {
    'CV-4K7P': { name: 'Drucker Empfang', kat: 'Drucker', betrieb: 'Praxis Dr. Beispiel', ort: 'Empfang links' },
    'CV-8M2D': { name: 'PC Behandlung 2', kat: 'Arbeitsplatz', betrieb: 'Praxis Dr. Beispiel', ort: 'Behandlung 2' },
  };
  let geraet = null; // erkanntes Gerät (nur Variante B)
  let variante = 'a';

  /* ---- Pflichtfelder ---- */
  function pruefe(feld, ok) { (feld.closest('.feld') || feld).classList.toggle('fehlt', !ok); return ok; }
  const feldOk = (i) => pruefe(i, i.type === 'email' ? mailOk(i.value) : i.value.trim() !== '');
  form.addEventListener('input', (e) => {
    const f = e.target.closest('.feld.fehlt');
    if (f && !f.classList.contains('tk-gruppe')) f.classList.remove('fehlt');
    if (e.target.matches('#tk-geraet,#tk-ort')) $$('.tk-eins').forEach((x) => x.classList.remove('fehlt'));
  });
  form.addEventListener('change', (e) => { const g = e.target.closest('.tk-gruppe.fehlt'); if (g) g.classList.remove('fehlt'); });

  const gewaehlt = (n) => ($(`input[name="${n}"]:checked`) || {}).value || '';
  const kontaktGemerkt = () => !$('.tk-gemerkt').hidden;

  /* ---- Folgefrage und Hilfe je Bereich ---- */
  function bereich(kat) {
    const sym = $('.tk-sym');
    const gruppe = $$('.tk-chips[data-fuer]', sym).find((g) => g.dataset.fuer === kat);
    sym.hidden = !gruppe;
    $$('.tk-chips[data-fuer]', sym).forEach((g) => {
      const an = g === gruppe;
      g.hidden = !an;
      $$('input', g).forEach((i) => { i.disabled = !an; if (!an) i.checked = false; });
    });
    sym.classList.remove('fehlt');
    // Hilfe „Wo finde ich das?“ passend zum Bereich (sonst Arbeitsplatz)
    const h = $$('.tk-h').find((x) => x.dataset.fuer === kat) || $('.tk-h[data-fuer="Arbeitsplatz"]');
    $$('.tk-h').forEach((x) => (x.hidden = x !== h));
    textPflicht();
  }
  /* ---- Störung oder Anfrage (Leon 30.11.2026: auch „neues Gerät“, „neue E-Mail“, „Passwort vergessen“) ---- */
  const istAnfrage = () => gewaehlt('tk-art') === 'anfrage';
  const MIT_PERSON = ['Neue Person im Team', 'Person verlässt das Team', 'Neues Gerät', 'Neue E-Mail-Adresse oder Postfach', 'Zugang oder Berechtigung'];
  const OHNE_TEXT = ['Passwort vergessen oder gesperrt', 'Neue Person im Team', 'Person verlässt das Team'];
  const TIPP = {
    'Neue Person im Team': 'Zum Beispiel: braucht PC, E-Mail und Zugang zur Praxissoftware wie Frau Müller.',
    'Person verlässt das Team': 'Zum Beispiel: letzter Arbeitstag, Postfach an wen weiterleiten, Gerät zurück an wen.',
    'Neues Gerät': 'Zum Beispiel: Laptop für die Verwaltung, ersetzt den alten PC am Empfang.',
    'Neue E-Mail-Adresse oder Postfach': 'Zum Beispiel: Adresse rezeption@…, Zugriff für Empfang und Chefin.',
    'Zugang oder Berechtigung': 'Zum Beispiel: Zugriff auf den Ordner Buchhaltung oder auf DATEV.',
    'Software installieren': 'Welches Programm, auf welchem PC?',
    'Frage oder Beratung': 'Worum geht es? Wir melden uns mit einer Antwort oder einem Terminvorschlag.',
  };
  const TIPP_STD = 'Zum Beispiel die Meldung, die angezeigt wird, oder was du schon probiert hast.';
  const sichtbar = (el) => !el.closest('[hidden]');
  function schalte(el, an) { el.hidden = !an; $$('input', el).forEach((i) => { if (i.type === 'radio') { i.disabled = !an; if (!an) i.checked = false; } }); el.classList.remove('fehlt'); $$('.fehlt', el).forEach((x) => x.classList.remove('fehlt')); }
  const leere = (n) => $$(`input[name="${n}"]`).forEach((i) => (i.checked = false));
  function anliegen() {
    const art = gewaehlt('tk-art');
    // Die jeweils andere Richtung zurücksetzen
    if (art === 'anfrage') { leere('tk-kat'); leere('tk-sym'); bereich(''); }
    if (art === 'stoerung') { leere('tk-anf'); leere('tk-konto'); }
    const anf = gewaehlt('tk-anf');
    schalte($('.tk-konto'), art === 'anfrage' && anf === 'Passwort vergessen oder gesperrt');
    $('.tk-fuer').hidden = !(art === 'anfrage' && MIT_PERSON.includes(anf));
    $('.tk-code').hidden = variante !== 'b' || art === 'anfrage';
    $('#tk-text').placeholder = (art === 'anfrage' && TIPP[anf]) || TIPP_STD;
    textPflicht();
    schrittleiste();
    aufdecken();
  }
  $$('input[name="tk-art"],input[name="tk-anf"]').forEach((r) => r.addEventListener('change', anliegen));

  /* Nicht überladen (Leon 30.11.2026: „darf nicht überladen wirken“): Schritt 1 zeigt immer nur die nächste Frage.
     Weiterarbeiten und Freitext erscheinen erst, wenn klar ist, worum es geht. */
  function aufdecken() {
    const art = gewaehlt('tk-art'), anf = gewaehlt('tk-anf');
    const pw = art === 'anfrage' && anf === 'Passwort vergessen oder gesperrt';
    const dr = $('[data-gruppe="dr"]');
    if (art !== 'stoerung' && !pw) { $$('input', dr).forEach((i) => (i.checked = false)); $('.tk-alarm:not(.tk-alarm-sich)').hidden = true; }
    dr.hidden = !(art === 'stoerung' || pw);
    if (dr.hidden) dr.classList.remove('fehlt');
  }
  form.addEventListener('change', aufdecken);

  /* ---- Eine Frage pro Ansicht mit Kacheln und Fortschrittsleiste (Leon 01.12.2026: Variante A) ----
     Antippen einer Kachel führt direkt weiter, oben steht der bisherige Weg zum Ändern. */
  let ansicht = 'art';
  const FRAGE = { art: 'Worum geht es?', kat: 'Was ist betroffen?', sym: 'Was passiert genau?', anf: 'Was brauchst du?', det: 'Noch kurz ein paar Angaben' };
  function ablauf1() {
    if (gewaehlt('tk-art') === 'anfrage') return ['art', 'anf', 'det'];
    if (gewaehlt('tk-kat') === 'Etwas anderes') return ['art', 'kat', 'det'];
    return ['art', 'kat', 'sym', 'det'];
  }
  function pfad() {
    const p = $('.tk-pfad'); p.textContent = '';
    const l = ablauf1(), i = l.indexOf(ansicht);
    const art = gewaehlt('tk-art');
    const wert = { art: art === 'anfrage' ? 'Anfrage' : art ? 'Störung' : '', kat: gewaehlt('tk-kat'), sym: gewaehlt('tk-sym'), anf: gewaehlt('tk-anf') };
    l.slice(0, Math.max(0, i)).forEach((a) => {
      if (!wert[a]) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tk-pfad-b'; b.textContent = wert[a]; b.title = 'Ändern';
      b.addEventListener('click', () => zeigeAnsicht(a));
      p.appendChild(b);
    });
    // Variante B: erkanntes Gerät bleibt sichtbar
    if (variante === 'b' && geraet && ansicht !== 'art') {
      const g = document.createElement('span');
      g.className = 'tk-pfad-g'; g.textContent = 'Gerät: ' + geraet.name;
      p.appendChild(g);
    }
    p.hidden = !p.children.length;
  }
  function fortschritt(fertig) {
    const l = ablauf1();
    const gesamt = l.length + (ohneGeraeteSchritt() ? 0 : 1) + 1;
    const nr = schritt === 1 ? l.indexOf(ansicht) + 1 : schritt === 2 ? l.length + 1 : gesamt;
    $('.tk-fort-t').textContent = fertig ? 'Geschafft' : nr === gesamt ? 'Letzter Schritt' : `Schritt ${nr} von ${gesamt}`;
    $('.tk-fort-b i').style.width = (fertig ? 100 : Math.round((nr - 1) / gesamt * 100 + 100 / gesamt / 2)) + '%';
  }
  function zeigeAnsicht(a, fokus) {
    ansicht = a;
    $$('.tk-ans').forEach((x) => (x.hidden = x.dataset.a !== a));
    $('.tk-leg').textContent = FRAGE[a];
    $('[data-zurueck]').hidden = a === 'art';
    $('.tk-s[data-s="1"] [data-weiter="2"]').hidden = a !== 'det';
    if (a === 'det') { aufdecken(); textPflicht(); if (fokus && textNoetig()) setTimeout(() => $('#tk-text').focus({ preventScroll: true }), 60); }
    pfad(); fortschritt();
  }
  function weiterAnsicht() {
    const l = ablauf1(), i = l.indexOf(ansicht);
    if (i > -1 && i < l.length - 1) { zeigeAnsicht(l[i + 1], true); obenHalten(); }
  }
  $('[data-zurueck]').addEventListener('click', () => { const l = ablauf1(), i = l.indexOf(ansicht); zeigeAnsicht(l[Math.max(0, i - 1)]); });
  // Antippen führt weiter (auch, wenn dieselbe Kachel noch einmal gewählt wird)
  $$('input[name="tk-art"],input[name="tk-kat"],input[name="tk-sym"],input[name="tk-anf"]').forEach((r) =>
    r.addEventListener('click', () => setTimeout(weiterAnsicht, 160)));
  $$('input[name="tk-konto"]').forEach((r) => r.addEventListener('change', textPflicht));

  // Freitext ist Pflicht bei „Etwas anderes“ und bei Anfragen, die sich nicht von selbst erklären
  const textNoetig = () => etwasAnderes()
    || (istAnfrage() && gewaehlt('tk-anf') !== '' && !OHNE_TEXT.includes(gewaehlt('tk-anf')));
  // „Etwas anderes“ ist kein Wert, mit dem das Team arbeiten kann (Leon 30.11.2026): dann wird das Textfeld zur Pflicht-Eingabe mit eigener Frage
  const etwasAnderes = () => ['tk-kat', 'tk-sym', 'tk-anf', 'tk-konto'].some((n) => gewaehlt(n) === 'Etwas anderes');
  function textPflicht() {
    $('.tk-text-pf').hidden = !textNoetig(); if (!textNoetig()) $('#tk-text').closest('.feld').classList.remove('fehlt');
    const anf = gewaehlt('tk-anf');
    $('.tk-text-l').textContent = etwasAnderes() ? (istAnfrage() ? 'Was brauchst du? Beschreib es kurz.' : 'Was ist los? Beschreib es kurz.')
      : istAnfrage() && anf && !OHNE_TEXT.includes(anf) ? 'Was genau brauchst du?' : 'Noch etwas, das wir wissen sollten?';
    // Hinweise zur Folgefrage: Screenshot-Tipp bei Fehlermeldungen, sofort anrufen bei verdächtiger Mail
    const sym = gewaehlt('tk-sym');
    $('.tk-sym-tipp').hidden = !/^Fehlermeldung/.test(sym);
    $('.tk-alarm-sich').hidden = sym !== 'Verdächtige Mail geöffnet oder Link angeklickt';
  }
  $$('input[name="tk-kat"]').forEach((r) => r.addEventListener('change', () => bereich(r.value)));
  $$('input[name="tk-sym"]').forEach((r) => r.addEventListener('change', textPflicht));

  /* ---- Schritte ---- */
  let schritt = 1;
  const ohneGeraeteSchritt = () => istAnfrage() || (variante === 'b' && !!geraet);
  function schrittleiste() { fortschritt(); }
  function zeigeSchritt(n) {
    if (n === 2 && ohneGeraeteSchritt()) n = schritt === 3 ? 1 : 3;
    schritt = n;
    $$('.tk-s', form).forEach((f) => (f.hidden = +f.dataset.s !== n));
    $('.tk-danke', form).hidden = true;
    aufdecken();
    if (n === 1) zeigeAnsicht(ansicht); else fortschritt();
  }
  function schrittOk(n) {
    const fs = $(`.tk-s[data-s="${n}"]`, form);
    let ok = true;
    if (n === 1) {
      $$('.tk-gruppe', fs).forEach((g) => {
        if (!sichtbar(g) || g.closest('.tk-code')) return;
        const gut = !!$('input:checked', g); g.classList.toggle('fehlt', !gut); if (!gut) ok = false;
      });
      if (sichtbar($('#tk-person')) && !feldOk($('#tk-person'))) ok = false;
      if (textNoetig() && !feldOk($('#tk-text'))) ok = false;
    }
    if (n === 2) {
      const gut = $('#tk-geraet').value.trim() !== '' || $('#tk-ort').value.trim() !== '';
      $$('.tk-eins').forEach((x) => x.classList.toggle('fehlt', !gut));
      if (!gut) ok = false;
    }
    if (n === 3 && !kontaktGemerkt()) {
      $$('input[required]', fs).forEach((i) => { if (!feldOk(i)) ok = false; });
      const name = $('#tk-name');
      if (name.value.trim() && !/\S+\s+\S+/.test(name.value.trim())) { pruefe(name, false); ok = false; }
    }
    if (!ok) { const f = $('.fehlt input:not([disabled]),.fehlt textarea', fs); if (f) f.focus(); }
    return ok;
  }
  const obenHalten = () => { if (tk.getBoundingClientRect().top < 0) tk.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $$('[data-weiter]', form).forEach((b) => b.addEventListener('click', () => {
    let n = +b.dataset.weiter;
    if (n > schritt && !schrittOk(schritt)) return;
    if (n === 2 && ohneGeraeteSchritt()) n = n > schritt ? 3 : 1;
    zeigeSchritt(n);
    obenHalten();
  }));

  // Ganzer Betrieb steht: Hinweis zum Anrufen
  const alarm = () => { $('.tk-alarm:not(.tk-alarm-sich)').hidden = gewaehlt('tk-dr') !== 'Ganzer Betrieb steht'; };
  $$('input[name="tk-dr"]').forEach((r) => r.addEventListener('change', alarm));
  // Dateiname anzeigen
  $('#tk-bild').addEventListener('change', (e) => { const f = e.target.files[0]; $('.tk-datei-t').textContent = f ? 'Angehängt: ' + f.name : DATEI_T; });
  // Bildschirmfoto direkt einfügen (Strg+V) im Geräte-Schritt
  document.addEventListener('paste', (e) => {
    if (schritt !== 2 || $('.tk-s[data-s="2"]').hidden) return;
    const bild = [...((e.clipboardData || {}).files || [])].find((f) => f.type.startsWith('image/'));
    if (!bild) return;
    e.preventDefault();
    try {
      const dt = new DataTransfer();
      dt.items.add(new File([bild], bild.name && bild.name !== 'image.png' ? bild.name : 'bildschirmfoto.png', { type: bild.type }));
      $('#tk-bild').files = dt.files;
      $('#tk-bild').dispatchEvent(new Event('change'));
    } catch (err) {}
  });

  /* ---- Variante B: Geräte-Code ---- */
  function setzeGeraet(code) {
    const c = (code || '').trim();
    if (!c) { geraet = null; }
    else {
      const k = c.toUpperCase();
      const g = INVENTAR[k];
      if (g) geraet = Object.assign({ code: k }, g);
      else if (/^CV-/i.test(c)) { pruefe($('#tk-code'), false); return false; }
      else geraet = { code: '', name: c, kat: '', betrieb: '', ort: '', verknuepfung: true }; // Gerätename aus der Desktop-Verknüpfung
    }
    $('.tk-erkannt').hidden = !geraet;
    $('.tk-code-ein').hidden = !!geraet;
    if (geraet) {
      $('#tkErkName').textContent = geraet.name;
      $('#tkErkInfo').textContent = geraet.verknuepfung ? 'Von der Verknüpfung auf deinem PC' : [geraet.betrieb, 'Gerät ' + geraet.code].filter(Boolean).join(' · ');
      $('#tk-geraet').value = geraet.code ? geraet.code + ' · ' + geraet.name : geraet.name;
      if (geraet.ort) $('#tk-ort').value = geraet.ort;
      if (geraet.betrieb && !$('#tk-firma').value) $('#tk-firma').value = geraet.betrieb;
      const st = $('input[name="tk-art"][value="stoerung"]'); if (!st.checked) { st.checked = true; anliegen(); }
      if (geraet.kat) { const r = $(`input[name="tk-kat"][value="${geraet.kat}"]`); if (r && !r.checked) { r.checked = true; bereich(geraet.kat); } }
      ansicht = geraet.kat ? 'sym' : 'kat'; if (schritt === 1) zeigeAnsicht(ansicht);
    }
    schrittleiste();
    return true;
  }
  $('[data-code-ok]').addEventListener('click', () => setzeGeraet($('#tk-code').value));
  $('#tk-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); setzeGeraet($('#tk-code').value); } });
  $('[data-code-weg]').addEventListener('click', () => {
    geraet = null; $('#tk-code').value = ''; $('#tk-geraet').value = ''; $('#tk-ort').value = '';
    $('.tk-erkannt').hidden = true; $('.tk-code-ein').hidden = false; schrittleiste(); $('#tk-code').focus();
  });

  function setVariante(v, merken) {
    variante = v === 'b' ? 'b' : 'a';
    B.classList.toggle('tkB', variante === 'b');
    $('.tk-code').hidden = variante !== 'b' || istAnfrage();
    $$('[data-tkv]').forEach((x) => x.classList.toggle('on', x.dataset.tkv === variante));
    if (merken && typeof CV !== 'undefined') CV.merke('tkv', variante);
    if (schritt === 2 && ohneGeraeteSchritt()) zeigeSchritt(1); else schrittleiste();
  }
  if (typeof CV !== 'undefined' && CV.panelZeile) {
    const z = document.createElement('div');
    z.className = 'stg-z'; z.dataset.ziel = '#ticket';
    z.innerHTML = '<span>Ticket (Konzept)</span><div class="seg"><button type="button" data-tkv="a" class="on">A Feinschliff</button><button type="button" data-tkv="b">B Geräte-Code</button></div>';
    CV.panelZeile(z);
    z.querySelectorAll('[data-tkv]').forEach((x) => (x.onclick = () => setVariante(x.dataset.tkv, true)));
  }

  /* ---- Konzept: Ticket-Karte lebendiger (Leon 01.12.2026: „Welle oder farbige Symbole, die Karte wirkt noch recht leblos“) ----
     Umschalter „Ticket-Karte“ bzw. ?tkdeko=ruhig|welle|farbe|beides, gemerkt als tkdeko. Standard ruhig (wie bisher). */
  const DEKO = ['ruhig', 'welle', 'farbe', 'beides'];
  function setDeko(v, merken) {
    if (!DEKO.includes(v)) v = 'ruhig';
    const welle = v === 'welle' || v === 'beides';
    B.classList.toggle('tkdW', welle);
    B.classList.toggle('tkdF', v === 'farbe' || v === 'beides');
    if (welle && typeof CV !== 'undefined' && CV.stillWelle && !tk.querySelector(':scope>canvas.tk-welle')) {
      const c = document.createElement('canvas');
      c.className = 'welle tk-welle'; c.setAttribute('aria-hidden', 'true');
      tk.prepend(c);
      CV.stillWelle(c, { N: 22, hs: 0.9, lw: 1.1, bp: 0.78, opm: 0.32 }, 3.4, 0.34);
    }
    if (welle && typeof CV !== 'undefined' && CV.wellenNeu) setTimeout(CV.wellenNeu, 0);
    $$('[data-tkd]').forEach((x) => x.classList.toggle('on', x.dataset.tkd === v));
    if (merken && typeof CV !== 'undefined') CV.merke('tkdeko', v);
  }
  if (typeof CV !== 'undefined' && CV.panelZeile) {
    const z = document.createElement('div');
    z.className = 'stg-z'; z.dataset.ziel = '#ticket';
    z.innerHTML = '<span>Ticket-Karte (Konzept)</span><div class="seg"><button type="button" data-tkd="ruhig" class="on">Ruhig</button><button type="button" data-tkd="welle">Welle</button><button type="button" data-tkd="farbe">Farbe</button><button type="button" data-tkd="beides">Beides</button></div>';
    CV.panelZeile(z);
    z.querySelectorAll('[data-tkd]').forEach((x) => (x.onclick = () => setDeko(x.dataset.tkd, true)));
  }
  {
    const q = DEKO.includes(Q.get('tkdeko')) ? Q.get('tkdeko') : null;
    setDeko(typeof CV !== 'undefined' ? CV.wert('tkdeko', q, 'ruhig') : (q || 'ruhig'), false);
  }
  // Die Welle wird beim Laden neu gezeichnet, nicht mitspeichern
  if (typeof CV !== 'undefined' && CV.beimSpeichern) CV.beimSpeichern((d) => d.querySelectorAll('canvas.tk-welle').forEach((x) => x.remove()));

  /* ---- Kontakt auf diesem Gerät merken ---- */
  function zeigeGemerkt(k) {
    const an = !!k;
    $('.tk-gemerkt').hidden = !an;
    $('.tk-kontakt').hidden = an;
    $('.tk-merk').hidden = an;
    if (an) {
      ['firma', 'name', 'tel', 'mail'].forEach((f) => { $('#tk-' + f).value = k[f] || ''; });
      $('#tkGemName').textContent = k.name;
      $('#tkGemInfo').textContent = [k.firma, k.tel].filter(Boolean).join(' · ');
    }
  }
  function ladeKontakt() { try { return JSON.parse(localStorage.getItem(SPEICHER) || 'null'); } catch (e) { return null; } }
  $('[data-gem-weg]').addEventListener('click', () => {
    try { localStorage.removeItem(SPEICHER); } catch (e) {}
    zeigeGemerkt(null); ['name', 'tel', 'mail'].forEach((f) => { $('#tk-' + f).value = ''; });
    $('#tk-merk').checked = true; $('#tk-name').focus();
  });

  function zusammenfassen() {
    const z = $('.tk-zus');
    const wert = (s) => { const el = $(s); return el ? el.value.trim() : ''; };
    const anf = istAnfrage();
    const zeilen = [
      anf ? ['Anliegen', [gewaehlt('tk-anf'), gewaehlt('tk-konto')].filter(Boolean).join(': ')]
          : ['Betroffen', [gewaehlt('tk-kat'), gewaehlt('tk-sym')].filter((x) => x && x !== 'Etwas anderes').join(': ') || gewaehlt('tk-kat')],
      ['Für wen', anf && sichtbar($('#tk-person')) ? wert('#tk-person') : ''],
      ['Bis wann', anf && sichtbar($('#tk-bis')) ? wert('#tk-bis') : ''],
      ['Weiterarbeiten', gewaehlt('tk-dr')],
      ['Gerät', anf ? '' : wert('#tk-geraet')], ['Standort', anf ? '' : wert('#tk-ort')],
      ['Seit wann', anf ? '' : wert('#tk-seit')], ['Hinweis', wert('#tk-text')],
      ['Anhang', $('#tk-bild').files[0] ? $('#tk-bild').files[0].name : (tk.dataset.demoBild || '')],
      ['Gemeldet von', [wert('#tk-name'), wert('#tk-firma')].filter(Boolean).join(', ')],
    ].filter(([, v]) => v);
    z.textContent = '';
    zeilen.forEach(([k, v]) => {
      const d = document.createElement('div');
      const a = document.createElement('span'); a.className = 'k'; a.textContent = k;
      const b = document.createElement('span'); b.className = 'v'; b.textContent = v;
      d.append(a, b); z.appendChild(d);
    });
  }

  /* ---- Senden (simuliert) und Bestätigung mit Beispiel-Ticketnummer ---- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!schrittOk(3)) return;
    const ds = $('#tk-ds');
    $('.tk-ds-fm').classList.toggle('an', !ds.checked);
    if (!ds.checked) return;
    if (!kontaktGemerkt() && $('#tk-merk').checked) {
      const k = {}; ['firma', 'name', 'tel', 'mail'].forEach((f) => { k[f] = $('#tk-' + f).value.trim(); });
      try { localStorage.setItem(SPEICHER, JSON.stringify(k)); } catch (err) {}
    }
    zusammenfassen();
    $$('.tk-s', form).forEach((f) => (f.hidden = true));
    fortschritt(true);
    $('#tkNr').textContent = 'CV-48217'; // Beispielnummer, später vergibt Odoo Helpdesk die echte
    $('#tkMl').textContent = `Du bekommst gleich eine Bestätigung an ${$('#tk-mail').value.trim()}. Wir melden uns unter ${$('#tk-tel').value.trim()}. Den Stand siehst du jederzeit im Kundenportal.`;
    const d = $('.tk-danke', form);
    d.hidden = false;
    d.focus({ preventScroll: true });
    obenHalten();
  });
  $('[data-neu]', form).addEventListener('click', () => {
    const k = ladeKontakt();
    form.reset(); delete tk.dataset.demoBild;
    $$('.tk-alarm').forEach((x) => (x.hidden = true)); $('.tk-datei-t').textContent = DATEI_T; $('.tk-ds-fm').classList.remove('an');
    $$('.fehlt', form).forEach((f) => f.classList.remove('fehlt'));
    ansicht = 'art'; bereich(''); anliegen(); geraet = null; $('.tk-erkannt').hidden = true; $('.tk-code-ein').hidden = false;
    zeigeGemerkt(k);
    zeigeSchritt(1);
    $('input[name="tk-art"]').focus();
  });
  $('#tk-ds').addEventListener('change', (e) => { if (e.target.checked) $('.tk-ds-fm').classList.remove('an'); });

  // Sprung aus "Ticket starten": erstes Feld fokussieren
  $$('a[href="#ticket"]').forEach((a) => a.addEventListener('click', () => setTimeout(() => $('input[name="tk-art"]').focus({ preventScroll: true }), 650)));

  /* ---- Start ---- */
  bereich(''); anliegen();
  zeigeGemerkt(Q.get('gemerkt') === '1' ? { firma: 'Praxis Dr. Beispiel', name: 'Anna Beispiel', tel: '02823 123456', mail: 'anna@beispiel.de' } : ladeKontakt());
  const tkv = ['a', 'b'].includes(Q.get('tkv')) ? Q.get('tkv') : null;
  setVariante(typeof CV !== 'undefined' ? CV.wert('tkv', tkv, 'a') : (tkv || 'a'), false);
  if (Q.get('g')) { if (variante !== 'b') setVariante('b', false); setzeGeraet(Q.get('g')); }
  zeigeSchritt(1);

  /* ---- Prüfhilfe über Adress-Parameter: ?schritt=1|2|3|fertig&dringend=betrieb, ?anfrage=1 (Anfrage „Neues Gerät“) ---- */
  const ziel = Q.get('schritt');
  const setze = (id, v) => { $(id).value = v; };
  if (Q.get('anfrage') === '1') {
    $('input[name="tk-art"][value="anfrage"]').checked = true; anliegen();
    $('input[name="tk-anf"][value="Neues Gerät"]').checked = true; anliegen();
    setze('#tk-person', 'Lena Schmitz'); setze('#tk-bis', 'Nächste Woche');
    setze('#tk-text', 'Laptop für die neue Kollegin in der Verwaltung, mit Zugang zur Praxissoftware.');
    zeigeAnsicht('det');
    if (ziel === '3' || ziel === 'fertig') {
      if (!kontaktGemerkt()) { setze('#tk-firma', 'Praxis Dr. Beispiel'); setze('#tk-name', 'Anna Beispiel'); setze('#tk-tel', '02823 123456'); setze('#tk-mail', 'anna@beispiel.de'); $('#tk-merk').checked = false; }
      zeigeSchritt(3);
      if (ziel === 'fertig') { $('#tk-ds').checked = true; form.requestSubmit(); }
    }
  } else if (ziel === '1') {
    $('input[name="tk-art"][value="stoerung"]').checked = true; anliegen();
    $('input[name="tk-kat"][value="Drucker"]').checked = true; bereich('Drucker');
    $('.tk-chips[data-fuer="Drucker"] input').checked = true; textPflicht(); zeigeAnsicht('det');
  } else if (ziel === '2' || ziel === '3' || ziel === 'fertig') {
    $('input[name="tk-art"][value="stoerung"]').checked = true; anliegen();
    ansicht = 'det';
    const kat = geraet && geraet.kat ? geraet.kat : 'Drucker';
    const r = $(`input[name="tk-kat"][value="${kat}"]`); r.checked = true; bereich(kat);
    $(`.tk-chips[data-fuer="${kat}"] input`).checked = true;
    const dr = Q.get('dringend') === 'betrieb' ? 'Ganzer Betrieb steht' : 'Ja, eingeschränkt';
    $('input[name="tk-dr"][value="' + dr + '"]').checked = true; alarm();
    if (ziel !== '2') {
      if (!$('#tk-geraet').value) setze('#tk-geraet', 'Drucker am Empfang');
      if (!$('#tk-ort').value) setze('#tk-ort', 'Empfang links');
      setze('#tk-seit', 'Seit heute');
      setze('#tk-text', 'Meldung „Drucker offline“, der Drucker selbst zeigt keinen Fehler.');
      tk.dataset.demoBild = 'fehlermeldung.png';
      if (kontaktGemerkt() === false) { setze('#tk-firma', 'Praxis Dr. Beispiel'); setze('#tk-name', 'Anna Beispiel'); setze('#tk-tel', '02823 123456'); setze('#tk-mail', 'anna@beispiel.de'); $('#tk-merk').checked = false; }
    }
    zeigeSchritt(ziel === '2' ? 2 : 3);
    if (ziel === 'fertig') { $('#tk-ds').checked = true; form.requestSubmit(); }
  }
})();
