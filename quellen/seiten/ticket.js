/* Ticket: geführt in drei Schritten (Problem > Gerät > Kontakt), alles simuliert, nichts wird gesendet.
   Umbau 30.11.2026 (Leon: „A bauen, B als Alternative einbauen zum Zeigen“).
   A Feinschliff (Standard) · B Geräte-Code (Panel „Ticket“ bzw. ?tkv=b): Code vom Aufkleber oder ?g=CODE belegt das Gerät vor, Schritt 2 entfällt.
   Hinweis: Es entstehen keine neuen p/li/h-Elemente in main, damit "Bearbeiten und Speichern" stimmig bleibt (Folgefragen und Hilfen stehen fest im HTML).
   Konzept 43 B fest, Leon 02.12.2026: bei „Arbeitsplatz“ Gerätecheck, bekanntes Gerät mit Wahl Zeigen (Aufnahme) oder Beschreiben, unbekanntes Gerät geführt wie bisher.
   Zum Prüfen: ?schritt=2|3|fertig (füllt Beispielangaben), &dringend=betrieb, &gemerkt=1 (Kontakt gemerkt), &tkv=b&g=CV-4K7P (Gerät erkannt),
   ?geraet=bekannt|unbekannt (Gerät bei Arbeitsplatz), ?schritt=aufnahme|bilder (Wahl Zeigen oder Beschreiben bzw. fertige Aufnahme). */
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
    'CV-4K7P': { name: 'Drucker Empfang', kat: 'Drucker', betrieb: 'Praxis am Markt', ort: 'Empfang links' },
    'CV-8M2D': { name: 'PC Behandlung 2', kat: 'Arbeitsplatz', betrieb: 'Praxis am Markt', ort: 'Behandlung 2' },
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
  const TIPP_STD = 'Zum Beispiel die Fehlermeldung';
  const sichtbar = (el) => !el.closest('[hidden]');
  function schalte(el, an) { el.hidden = !an; $$('input', el).forEach((i) => { if (i.type === 'radio') { i.disabled = !an; if (!an) i.checked = false; } }); el.classList.remove('fehlt'); $$('.fehlt', el).forEach((x) => x.classList.remove('fehlt')); }
  const leere = (n) => $$(`input[name="${n}"]`).forEach((i) => (i.checked = false));
  function anliegen() {
    const art = gewaehlt('tk-art');
    // Die jeweils andere Richtung zurücksetzen
    if (art === 'anfrage') { leere('tk-kat'); leere('tk-sym'); bereich(''); if (typeof aufReset === 'function' && (geprueft || bilder.length || vorbelegt)) aufReset(); }
    if (art === 'stoerung') { leere('tk-anf'); leere('tk-konto'); }
    const anf = gewaehlt('tk-anf');
    schalte($('.tk-konto'), art === 'anfrage' && anf === 'Passwort vergessen oder gesperrt');
    $('.tk-fuer').hidden = !(art === 'anfrage' && MIT_PERSON.includes(anf));
    datumFeld();
    $('.tk-code').hidden = variante !== 'b' || art === 'anfrage';
    $('#tk-text').placeholder = (art === 'anfrage' && TIPP[anf]) || TIPP_STD;
    textPflicht();
    schrittleiste();
    aufdecken();
  }
  /* „Zu einem bestimmten Datum“: Datumsfeld einblenden, Pflicht, frühestens heute (Endabnahme 16.12.2026) */
  const heuteIso = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
  const mitDatum = () => $('#tk-bis').value === 'Zu einem bestimmten Datum';
  function datumFeld() {
    const box = $('.tk-datum'); box.hidden = !mitDatum(); box.classList.remove('fehlt');
    $('#tk-datum').min = heuteIso();
  }
  $('#tk-bis').addEventListener('change', datumFeld);
  $$('input[name="tk-art"],input[name="tk-anf"]').forEach((r) => r.addEventListener('change', anliegen));

  /* Nicht überladen (Leon 30.11.2026: „darf nicht überladen wirken“): Schritt 1 zeigt immer nur die nächste Frage.
     Weiterarbeiten und Freitext erscheinen erst, wenn klar ist, worum es geht. */
  function aufdecken() {
    const art = gewaehlt('tk-art'), anf = gewaehlt('tk-anf');
    const pw = art === 'anfrage' && anf === 'Passwort vergessen oder gesperrt';
    const dr = $('[data-gruppe="dr"]');
    if (art !== 'stoerung' && !pw) { $$('input', dr).forEach((i) => (i.checked = false)); }
    dr.hidden = !(art === 'stoerung' || pw);
    if (dr.hidden) dr.classList.remove('fehlt');
  }
  form.addEventListener('change', aufdecken);

  /* ---- Eine Frage pro Ansicht mit Kacheln und Fortschrittsleiste (Leon 01.12.2026: Variante A) ----
     Antippen einer Kachel führt direkt weiter, oben steht der bisherige Weg zum Ändern. */
  let ansicht = 'art';
  const FRAGE = { art: 'Worum geht es?', kat: 'Was ist betroffen?', sym: 'Was passiert genau?', anf: 'Was brauchst du?', det: 'Noch kurz ein paar Angaben' };

  /* ---- Konzept 43 „Ticket-Aufnahme bei Arbeitsplatz“ (Konzept 43 B fest, Leon 02.12.2026): nach „Arbeitsplatz“ Gerätecheck,
     bekannt: Wahl Zeigen oder Beschreiben, unbekannt: Folgefragen wie bisher.
     Ob das Gerät bekannt ist, ist hier simuliert (Panel „Gerät bei Arbeitsplatz“ bzw. ?geraet=bekannt|unbekannt, oder Geräte-Code ?tkv=b&g=…),
     die echte Erkennung kommt aus der Anbindung. ---- */
  let demoBekannt = false; // ohne Anbindung kennt die Seite kein Gerät (Endabnahme 16.12.2026: zeigte jedem das Beispielgerät)
  let geprueft = false; // Prüfung für die aktuelle Wahl „Arbeitsplatz“ ist gelaufen
  let erkStand = 'pruef'; // pruef | da
  let weg = ''; // zeigen | beschreiben
  let bilder = []; // Bildfolge der Aufnahme (Typ der Füller-Grafik)
  let rec = null; // laufende Aufnahme
  let pruefUhr = 0;
  let vorbelegt = false; // Gerät und Standort aus der Erkennung eingetragen
  const aufGeraet = () => (geraet ? (geraet.kat === 'Arbeitsplatz' ? geraet : null) : demoBekannt ? Object.assign({ code: 'CV-8M2D' }, INVENTAR['CV-8M2D']) : null);
  const aufnahmeMoeglich = () => gewaehlt('tk-art') === 'stoerung' && gewaehlt('tk-kat') === 'Arbeitsplatz';
  const aufnahmeAktiv = () => aufnahmeMoeglich() && !!aufGeraet();

  function ablauf1() {
    if (gewaehlt('tk-art') === 'anfrage') return ['art', 'anf', 'det'];
    if (gewaehlt('tk-kat') === 'Etwas anderes') return ['art', 'kat', 'det'];
    if (aufnahmeAktiv()) return weg === 'beschreiben' ? ['art', 'kat', 'erk', 'sym', 'det'] : ['art', 'kat', 'erk', 'bilder', 'det'];
    return ['art', 'kat', 'sym', 'det'];
  }
  // Stelle im Ablauf; die Prüf-Ansicht bei unbekanntem Gerät zählt schon als nächster Schritt
  const stelle = () => { const l = ablauf1(), i = l.indexOf(ansicht); return i > -1 ? i : l.indexOf('kat') + 1; };
  function pfad() {
    const p = $('.tk-pfad'); p.textContent = '';
    // Bisheriger Weg zum Antippen entfernt (Leon 07.12.2026), zurück geht es über den Knopf "Zurück". Hier steht nur noch das erkannte Gerät.
    // Variante B: erkanntes Gerät bleibt sichtbar (nicht in der Wahl Zeigen oder Beschreiben, dort steht es schon als Karte)
    if (variante === 'b' && geraet && !['art', 'erk'].includes(ansicht)) {
      const g = document.createElement('span');
      g.className = 'tk-pfad-g'; g.textContent = 'Gerät: ' + geraet.name;
      p.appendChild(g);
    } else if (aufnahmeAktiv() && geprueft && !['art', 'kat', 'erk'].includes(ansicht)) {
      const g = document.createElement('span');
      g.className = 'tk-pfad-g'; g.textContent = 'Gerät: ' + aufGeraet().name;
      p.appendChild(g);
    }
    p.hidden = !p.children.length;
  }
  function fortschritt(fertig) {
    const l = ablauf1();
    const gesamt = l.length + (ohneGeraeteSchritt() ? 0 : 1) + 1;
    const nr = schritt === 1 ? stelle() + 1 : schritt === 2 ? l.length + 1 : gesamt;
    $('.tk-fort-t').textContent = fertig ? 'Geschafft' : nr === gesamt ? 'Letzter Schritt' : `Schritt ${nr} von ${gesamt}`;
    $('.tk-fort-b i').style.width = (fertig ? 100 : Math.round((nr - 1) / gesamt * 100 + 100 / gesamt / 2)) + '%';
  }
  /* Tastatur (Abschluss 16.12.2026): Nach jedem Wechsel steht der Fokus auf der neuen Frage, sonst fiel er auf den Seitenanfang zurück.
     Pfeiltasten wählen in einer Kachelgruppe nur aus (der Browser löst dabei einen Klick aus), weiter geht es mit Leertaste, Enter oder „Weiter“. */
  $$('.tk-s > legend', form).forEach((l) => { l.tabIndex = -1; });
  const fokusFrage = () => { const l = $(`.tk-s[data-s="${schritt}"] > legend`, form); if (l) l.focus({ preventScroll: true }); };
  let pfeil = false;
  form.addEventListener('keydown', (e) => {
    if (!e.target.matches('input[name="tk-art"],input[name="tk-kat"],input[name="tk-sym"],input[name="tk-anf"],input[name="tk-weg"]')) return;
    if (/^Arrow/.test(e.key)) { pfeil = true; setTimeout(() => { pfeil = false; }, 0); }
    if (e.key === 'Enter') { e.preventDefault(); e.target.click(); }
  }, true);
  function nurGewaehlt() { if (!pfeil) return false; $('[data-ans-weiter]').hidden = false; return true; }
  function zeigeAnsicht(a, fokus) {
    if (a !== 'bilder' && rec) stoppe();
    if (a !== 'erk') clearTimeout(pruefUhr);
    ansicht = a;
    $$('.tk-ans').forEach((x) => (x.hidden = x.dataset.a !== a));
    $('.tk-leg').textContent = FRAGE[a] || '';
    $('[data-zurueck]').hidden = a === 'art';
    $('[data-ans-weiter]').hidden = true;
    $('.tk-s[data-s="1"] [data-weiter="2"]').hidden = a !== 'det';
    if (a === 'erk') erkAnsicht();
    if (a === 'bilder') bildAnsicht();
    if (a === 'det') { aufdecken(); textPflicht(); }
    pfad(); fortschritt();
    // Direkt ins Textfeld nur, wenn darüber nichts anderes auszufüllen ist
    if (fokus) { if (a === 'det' && textNoetig() && !$$('[data-a="det"] > .tk-gruppe,[data-a="det"] > .tk-fuer').some(sichtbar)) $('#tk-text').focus({ preventScroll: true }); else fokusFrage(); }
  }
  function weiterAnsicht() {
    const l = ablauf1(), i = l.indexOf(ansicht);
    // Konzept 43: nach „Arbeitsplatz“ erst prüfen, ob wir das Gerät kennen
    if (ansicht === 'kat' && aufnahmeMoeglich() && !geprueft) { pruefen(); obenHalten(); return; }
    if (i > -1 && i < l.length - 1) { zeigeAnsicht(l[i + 1], true); obenHalten(); }
  }
  $('[data-zurueck]').addEventListener('click', () => { const l = ablauf1(); zeigeAnsicht(l[Math.max(0, stelle() - 1)], true); });

  /* ---- Konzept 43: Prüfen, Gerät zeigen, Aufnahme ---- */
  function erkAnsicht() {
    const da = erkStand === 'da';
    $('.tk-pruef').hidden = da;
    $('.tk-ger-in').hidden = !da;
    $('[data-gruppe="weg"]').classList.remove('fehlt');
    $('.tk-leg').textContent = da ? 'Zeigen oder beschreiben?' : 'Einen Moment';
    $('[data-zurueck]').hidden = false;
  }
  function belegeGeraet() {
    const g = aufGeraet(); if (!g) return;
    $('.tk-ger-n').textContent = g.name;
    $('.tk-ger-i').textContent = [g.betrieb, g.ort].filter(Boolean).join(' · ');
    if (!(variante === 'b' && geraet)) {
      $('#tk-geraet').value = g.code ? g.code + ' · ' + g.name : g.name;
      $('#tk-ort').value = g.ort || '';
      if (g.betrieb && !$('#tk-firma').value) $('#tk-firma').value = g.betrieb;
      vorbelegt = true;
    }
  }
  function pruefen() {
    geprueft = false; erkStand = 'pruef';
    zeigeAnsicht('erk', true);
    pruefUhr = setTimeout(() => {
      if (ansicht !== 'erk') return;
      geprueft = true;
      if (aufnahmeAktiv()) { erkStand = 'da'; belegeGeraet(); zeigeAnsicht('erk'); $('input[name="tk-weg"]').focus({ preventScroll: true }); }
      else zeigeAnsicht('sym', true);
    }, 1400);
  }
  function aufReset() {
    if (rec) stoppe();
    clearTimeout(pruefUhr);
    geprueft = false; erkStand = 'pruef'; weg = ''; bilder = []; zeichneBilder();
    leere('tk-weg');
    if (vorbelegt) { $('#tk-geraet').value = ''; $('#tk-ort').value = ''; vorbelegt = false; }
  }
  // Neutrale Füller-Grafiken für die Bildfolge (später echte Bilder aus der Aufnahme)
  const MINI = [
    '<rect class="m0" width="160" height="100"/><rect class="m1" y="88" width="160" height="12"/><rect class="m2" x="10" y="10" width="14" height="12" rx="2"/><rect class="m2" x="10" y="30" width="14" height="12" rx="2"/><rect class="ma" x="10" y="50" width="14" height="12" rx="2"/><rect class="ma" x="6" y="91" width="8" height="6" rx="1"/>',
    '<rect class="m0" width="160" height="100"/><rect class="m2 ms" x="14" y="10" width="132" height="76" rx="4"/><rect class="m1" x="14" y="10" width="132" height="10" rx="3"/><rect class="m3" x="15" y="20" width="30" height="65"/><rect class="m1" x="54" y="30" width="78" height="5" rx="2"/><rect class="m1" x="54" y="41" width="60" height="5" rx="2"/><rect class="m1" x="54" y="52" width="70" height="5" rx="2"/>',
    '<rect class="m0" width="160" height="100"/><rect class="m2 ms" x="14" y="10" width="132" height="76" rx="4"/><rect class="m1" x="14" y="10" width="132" height="10" rx="3"/><rect class="m1" x="24" y="30" width="60" height="5" rx="2"/><rect class="m2 ms" x="44" y="32" width="72" height="40" rx="4"/><circle class="ma" cx="56" cy="45" r="5"/><rect class="m1" x="66" y="42" width="40" height="5" rx="2"/><rect class="m1" x="54" y="54" width="52" height="4" rx="2"/><rect class="ma" x="92" y="62" width="18" height="6" rx="2"/>',
    '<rect class="m0" width="160" height="100"/><rect class="m2 ms" x="14" y="10" width="132" height="76" rx="4"/><rect class="m1" x="14" y="10" width="132" height="10" rx="3"/><rect class="m2 ms" x="30" y="30" width="100" height="9" rx="2"/><rect class="m2 ms" x="30" y="45" width="100" height="9" rx="2"/><rect class="ma" x="90" y="62" width="40" height="10" rx="5"/>',
  ];
  const FOLGE = [0, 1, 3, 2, 1, 2, 3, 0];
  function zeichneBilder() {
    const c = $('.tk-bilder'); c.textContent = '';
    bilder.forEach((typ, i) => {
      const d = document.createElement('div'); d.className = 'tk-bk';
      const b = document.createElement('span'); b.className = 'tk-bk-b';
      b.innerHTML = '<svg class="tk-mini" viewBox="0 0 160 100" aria-hidden="true">' + MINI[typ] + '</svg>';
      const t = document.createElement('span'); t.className = 'tk-bk-t'; t.textContent = 'Bild ' + (i + 1);
      const x = document.createElement('button'); x.type = 'button'; x.className = 'tk-bk-x'; x.dataset.i = i;
      x.setAttribute('aria-label', 'Bild ' + (i + 1) + ' herausnehmen'); x.title = 'Herausnehmen';
      x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      d.append(b, t, x); c.appendChild(d);
    });
  }
  function bildAnsicht() {
    const an = !!rec, n = bilder.length;
    $('.tk-ans[data-a="bilder"]').classList.toggle('rec', an);
    $('.tk-rec').hidden = !an; $('.tk-rec-t').hidden = !an; $('.tk-rec-akt').hidden = !an;
    $('.tk-bilder-t').hidden = an || !n; $('.tk-bild-akt').hidden = an;
    $('.tk-bilder-leer').hidden = an || n > 0;
    $('.tk-rec-n').textContent = n + (n === 1 ? ' Bild' : ' Bilder');
    $('.tk-leg').textContent = an ? 'Zeig uns, was nicht klappt' : 'Deine Aufnahme';
    $('[data-zurueck]').hidden = an;
    $('[data-ans-weiter]').hidden = an;
  }
  function uhr() { if (!rec) return; const s = Math.floor((Date.now() - rec.t0) / 1000); $('.tk-rec-z').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function neuesBild() { if (!rec || bilder.length >= 8) return; bilder.push(FOLGE[bilder.length % FOLGE.length]); zeichneBilder(); bildAnsicht(); }
  function aufnahmeStart() {
    if (rec) stoppe();
    weg = 'zeigen'; bilder = []; zeichneBilder();
    rec = { t0: Date.now() };
    zeigeAnsicht('bilder');
    uhr();
    rec.uhr = setInterval(uhr, 1000);
    rec.erst = setTimeout(neuesBild, 600);
    rec.takt = setInterval(neuesBild, 1500);
    bildAnsicht(); pfad();
    $('[data-stopp]').focus({ preventScroll: true });
  }
  function stoppe() {
    if (!rec) return;
    clearInterval(rec.uhr); clearInterval(rec.takt); clearTimeout(rec.erst);
    rec = null;
    if (ansicht === 'bilder') { bildAnsicht(); pfad(); fortschritt(); }
  }
  $('[data-neu-auf]').addEventListener('click', aufnahmeStart);
  $('[data-stopp]').addEventListener('click', () => { stoppe(); const f = $('.tk-bk-x') || $('[data-neu-auf]'); f.focus({ preventScroll: true }); });
  function wegWeiter() { if (weg === 'zeigen') aufnahmeStart(); else zeigeAnsicht('sym', true); obenHalten(); }
  $$('input[name="tk-weg"]').forEach((r) => r.addEventListener('click', () => {
    weg = r.value;
    if (!nurGewaehlt()) setTimeout(wegWeiter, 160);
  }));
  $('.tk-bilder').addEventListener('click', (e) => {
    const x = e.target.closest('.tk-bk-x'); if (!x) return;
    const i = +x.dataset.i; bilder.splice(i, 1); zeichneBilder(); bildAnsicht(); pfad(); textPflicht();
    const f = $$('.tk-bk-x')[Math.min(i, bilder.length - 1)] || $('[data-neu-auf]'); f.focus({ preventScroll: true });
  });
  $('[data-ans-weiter]').addEventListener('click', () => {
    if (ansicht === 'erk') wegWeiter();
    else if (ansicht === 'bilder') { zeigeAnsicht('det', true); obenHalten(); }
    else weiterAnsicht();
  });

  // Antippen führt weiter (auch, wenn dieselbe Kachel noch einmal gewählt wird)
  $$('input[name="tk-art"],input[name="tk-kat"],input[name="tk-sym"],input[name="tk-anf"]').forEach((r) =>
    r.addEventListener('click', () => { if (!nurGewaehlt()) setTimeout(weiterAnsicht, 160); }));
  $$('input[name="tk-konto"]').forEach((r) => r.addEventListener('change', textPflicht));

  // Freitext ist Pflicht bei „Etwas anderes“ und bei Anfragen, die sich nicht von selbst erklären
  const textNoetig = () => etwasAnderes()
    || (istAnfrage() && gewaehlt('tk-anf') !== '' && !OHNE_TEXT.includes(gewaehlt('tk-anf')))
    || (aufnahmeAktiv() && weg === 'zeigen' && !bilder.length); // Konzept 43: alle Bilder herausgenommen, dann kurz beschreiben
  // „Etwas anderes“ ist kein Wert, mit dem das Team arbeiten kann (Leon 30.11.2026): dann wird das Textfeld zur Pflicht-Eingabe mit eigener Frage
  const etwasAnderes = () => ['tk-kat', 'tk-sym', 'tk-anf', 'tk-konto'].some((n) => gewaehlt(n) === 'Etwas anderes');
  function textPflicht() {
    $('.tk-text-pf').hidden = !textNoetig(); if (!textNoetig()) $('#tk-text').closest('.feld').classList.remove('fehlt');
    const anf = gewaehlt('tk-anf');
    $('.tk-text-l').textContent = etwasAnderes() ? (istAnfrage() ? 'Was brauchst du? Beschreib es kurz.' : 'Was ist los? Beschreib es kurz.')
      : istAnfrage() && anf && !OHNE_TEXT.includes(anf) ? 'Was genau brauchst du?'
      : aufnahmeAktiv() && weg === 'zeigen' ? (bilder.length ? 'Möchtest du noch etwas dazu schreiben?' : 'Was ist los? Beschreib es kurz.') : 'Möchtest du noch etwas dazu sagen? (optional)';
    // Foto nur bei Störungen; bei laufender Aufnahme (Zeigen) gibt es die Bilder schon
    $('.tk-anhang').hidden = istAnfrage() || (aufnahmeAktiv() && weg === 'zeigen');
    // Hinweise zur Folgefrage: Screenshot-Tipp bei Fehlermeldungen, sofort anrufen bei verdächtiger Mail
    const sym = gewaehlt('tk-sym');
    $('.tk-sym-tipp').hidden = !/^Fehlermeldung/.test(sym);
    $('.tk-alarm-sich').hidden = sym !== 'Verdächtige Mail geöffnet oder Link angeklickt';
    if (!$('.tk-alarm-sich').hidden) s53Zeit();
  }

  /* ---- Konzept 53 „Sicherheitshinweis im Ticket“: A entschieden (Leon 14.12.2026), Umschalter entfernt.
     Ein Knopf. Mo bis Fr 8 bis 17 Uhr (Zeit in Deutschland) Support -00, sonst Notfall -99 mit „Mehrkosten möglich“. Prüfen: ?sich53zeit=tag|nacht.
     Prüfhilfe ?sich53demo=1: Störung > E-Mail > verdächtige Mail, Hinweis sichtbar. ---- */
  function servicezeit() {
    const z = Q.get('sich53zeit');
    if (z === 'tag' || z === 'nacht') return z === 'tag';
    try {
      const t = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      return CV_INHALT.offen(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(t.weekday), +t.hour * 60 + +t.minute);
    } catch (e) { const d = new Date(); return CV_INHALT.offen((d.getDay() + 6) % 7, d.getHours() * 60 + d.getMinutes()); } // Bürozeiten aus „Kontakt und Zeiten“
  }
  function s53Zeit() {
    const tag = servicezeit();
    $$('.s53-ruf').forEach((a) => (a.hidden = (a.dataset.zeit === 'tag') !== tag));
  }
  s53Zeit();
  $$('input[name="tk-kat"]').forEach((r) => r.addEventListener('change', () => { aufReset(); bereich(r.value); }));
  $$('input[name="tk-sym"]').forEach((r) => r.addEventListener('change', textPflicht));

  /* ---- Schritte ---- */
  let schritt = 1;
  const ohneGeraeteSchritt = () => istAnfrage() || (variante === 'b' && !!geraet) || aufnahmeAktiv();
  function schrittleiste() { fortschritt(); }
  function zeigeSchritt(n, fokus) {
    if (n === 2 && ohneGeraeteSchritt()) n = schritt === 3 ? 1 : 3;
    schritt = n;
    $$('.tk-s', form).forEach((f) => (f.hidden = +f.dataset.s !== n));
    $('.tk-danke', form).hidden = true;
    aufdecken();
    if (n === 1) zeigeAnsicht(ansicht, fokus); else { fortschritt(); if (fokus) fokusFrage(); }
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
      if (sichtbar($('#tk-datum')) && !pruefe($('#tk-datum'), $('#tk-datum').value >= heuteIso())) ok = false;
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
    zeigeSchritt(n, true);
    obenHalten();
  }));

  // Dateiname anzeigen
  $('#tk-bild').addEventListener('change', (e) => { const f = e.target.files[0]; $('.tk-datei-t').textContent = f ? 'Angehängt: ' + f.name : DATEI_T; });
  // Bildschirmfoto direkt einfügen (Strg+V) bei den Angaben
  document.addEventListener('paste', (e) => {
    if (schritt !== 1 || ansicht !== 'det' || $('.tk-anhang').hidden) return;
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
      if (geraet.kat) { const r = $(`input[name="tk-kat"][value="${geraet.kat}"]`); if (r && !r.checked) { r.checked = true; aufReset(); bereich(geraet.kat); } }
      ansicht = geraet.kat ? 'sym' : 'kat';
      if (aufnahmeAktiv()) { ansicht = 'erk'; geprueft = true; erkStand = 'da'; belegeGeraet(); } // Konzept 43: Gerät per Code bekannt, Prüfung entfällt
      if (schritt === 1) zeigeAnsicht(ansicht);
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
    if (merken && typeof CV !== 'undefined') CV.merke('tkv', variante);
    if (schritt === 2 && ohneGeraeteSchritt()) zeigeSchritt(1); else schrittleiste();
  }
  // Panel-Zeile „A Feinschliff / B Geräte-Code“ entfernt (Konzept 27 A, Leon 16.12.2026); der Geräte-Code kommt über ?tkv=b&g=…

  /* ---- Konzept 43 B fest, Leon 02.12.2026: Demo-Hilfe „Gerät bei Arbeitsplatz“ (?geraet=bekannt|unbekannt) bis die Erkennung aus der Anbindung kommt ---- */
  function setBekannt(b, merken) {
    demoBekannt = !!b;
    $$('[data-tkger]').forEach((x) => x.classList.toggle('on', x.dataset.tkger === (demoBekannt ? 'bekannt' : 'unbekannt')));
    if (merken && typeof CV !== 'undefined') CV.merke('tkgeraet', demoBekannt ? 'bekannt' : 'unbekannt');
    // Nur ein laufender Arbeitsplatz-Weg ändert sich; ein Gerät per Code geht vor, ein abgeschicktes Ticket bleibt stehen
    if (geraet || !$('.tk-danke', form).hidden || !aufnahmeMoeglich()) return;
    aufReset();
    if (schritt !== 1 || !['art', 'kat'].includes(ansicht)) { ansicht = 'kat'; zeigeSchritt(1); } else { pfad(); fortschritt(); }
  }
  if (typeof CV !== 'undefined' && CV.panelZeile) {
    const g = document.createElement('div');
    g.className = 'stg-z'; g.dataset.ziel = '#ticket';
    g.innerHTML = '<span>Gerät bei Arbeitsplatz (Konzept 43)</span><div class="seg"><button type="button" data-tkger="bekannt">Bekannt</button><button type="button" data-tkger="unbekannt" class="on">Unbekannt</button></div>';
    CV.panelZeile(g);
    g.querySelectorAll('[data-tkger]').forEach((x) => (x.onclick = () => setBekannt(x.dataset.tkger === 'bekannt', true)));
  }

  /* Ticket-Karte: Konzept 35 B „Farbige Symbole“ fest, Leon 01.12.2026. Reines CSS in ticket.css, kein Umschalter, keine Welle. */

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
      // Feld selbst prüfen, nicht „sichtbar“: beim Absenden ist Schritt 1 schon zu, die Angaben fehlten deshalb in der Bestätigung (Endabnahme 16.12.2026)
      ['Für wen', anf && !$('.tk-fuer').hidden ? wert('#tk-person') : ''],
      ['Bis wann', anf && !$('.tk-fuer').hidden ? (mitDatum() ? wert('#tk-datum').split('-').reverse().join('.') : wert('#tk-bis')) : ''],
      ['Aufnahme', aufnahmeAktiv() && weg === 'zeigen' && bilder.length ? bilder.length + (bilder.length === 1 ? ' Bild' : ' Bilder') : ''],
      ['Weiterarbeiten', gewaehlt('tk-dr')],
      ['Gerät', anf ? '' : wert('#tk-geraet')], ['Standort', anf ? '' : wert('#tk-ort')],
      ['Seit wann', anf ? '' : wert('#tk-seit')], ['Hinweis', wert('#tk-text')],
      ['Anhang', $('.tk-anhang').hidden ? '' : $('#tk-bild').files[0] ? $('#tk-bild').files[0].name : (tk.dataset.demoBild || '')],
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
    // Enter in einem Feld von Schritt 1 oder 2 führt weiter, statt das Ticket unsichtbar zu prüfen
    if (schritt < 3) { if (schritt === 2 || ansicht === 'det') $(`.tk-s[data-s="${schritt}"] [data-weiter="${schritt + 1}"]`).click(); return; }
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
    ansicht = 'art'; aufReset(); bereich(''); anliegen(); geraet = null; $('.tk-erkannt').hidden = true; $('.tk-code-ein').hidden = false;
    zeigeGemerkt(k);
    zeigeSchritt(1);
    $('input[name="tk-art"]').focus();
  });
  $('#tk-ds').addEventListener('change', (e) => { if (e.target.checked) $('.tk-ds-fm').classList.remove('an'); });

  // Sprung aus "Ticket starten": erstes Feld fokussieren
  $$('a[href="#ticket"]').forEach((a) => a.addEventListener('click', () => setTimeout(() => $('input[name="tk-art"]').focus({ preventScroll: true }), 650)));

  /* ---- Start ---- */
  bereich(''); anliegen();
  zeigeGemerkt(Q.get('gemerkt') === '1' ? { firma: 'Praxis am Markt', name: 'Anna Beispiel', tel: '02823 123456', mail: 'anna@beispiel.de' } : ladeKontakt());
  const tkv = ['a', 'b'].includes(Q.get('tkv')) ? Q.get('tkv') : null;
  setVariante(typeof CV !== 'undefined' ? CV.wert('tkv', tkv, 'a') : (tkv || 'a'), false);
  const tkg = ['bekannt', 'unbekannt'].includes(Q.get('geraet')) ? Q.get('geraet') : ['aufnahme', 'bilder'].includes(Q.get('schritt')) ? 'bekannt' : null;
  setBekannt((typeof CV !== 'undefined' ? CV.wert('tkgeraet', tkg, 'unbekannt') : (tkg || 'unbekannt')) === 'bekannt', false);
  if (Q.get('g')) { if (variante !== 'b') setVariante('b', false); setzeGeraet(Q.get('g')); }
  zeigeSchritt(1);

  /* ---- Prüfhilfe über Adress-Parameter: ?schritt=1|2|3|fertig&dringend=betrieb, ?anfrage=1 (Anfrage „Neues Gerät“) ---- */
  const ziel = Q.get('schritt');
  const setze = (id, v) => { $(id).value = v; };
  // Leon 15.12.2026: Kunden von support@ lösen. Login verlinkt aufs Ticket mit vorgewähltem Anliegen (?anliegen=zugang|passwort), ohne Beispieldaten
  const ANLIEGEN = { zugang: 'Zugang oder Berechtigung', passwort: 'Passwort vergessen oder gesperrt' }[Q.get('anliegen')];
  if (ANLIEGEN) {
    $('input[name="tk-art"][value="anfrage"]').checked = true; anliegen();
    const r = $(`input[name="tk-anf"][value="${ANLIEGEN}"]`); if (r) { r.checked = true; anliegen(); zeigeAnsicht('det'); } // gleich bei „Details“, zurück geht über den Zurück-Knopf
  }
  if (Q.get('anfrage') === '1') {
    $('input[name="tk-art"][value="anfrage"]').checked = true; anliegen();
    $('input[name="tk-anf"][value="Neues Gerät"]').checked = true; anliegen();
    setze('#tk-person', 'Lena Schmitz'); setze('#tk-bis', 'Nächste Woche');
    setze('#tk-text', 'Laptop für die neue Kollegin in der Verwaltung, mit Zugang zur Praxissoftware.');
    zeigeAnsicht('det');
    if (ziel === '3' || ziel === 'fertig') {
      if (!kontaktGemerkt()) { setze('#tk-firma', 'Praxis am Markt'); setze('#tk-name', 'Anna Beispiel'); setze('#tk-tel', '02823 123456'); setze('#tk-mail', 'anna@beispiel.de'); $('#tk-merk').checked = false; }
      zeigeSchritt(3);
      if (ziel === 'fertig') { $('#tk-ds').checked = true; form.requestSubmit(); }
    }
  } else if (ziel === 'aufnahme' || ziel === 'bilder') {
    // Konzept 43 B fest: ?schritt=aufnahme (Gerät erkannt, Wahl Zeigen oder Beschreiben) bzw. &schritt=bilder (Aufnahme fertig)
    $('input[name="tk-art"][value="stoerung"]').checked = true; anliegen();
    const r = $('input[name="tk-kat"][value="Arbeitsplatz"]'); if (!r.checked) { r.checked = true; aufReset(); bereich('Arbeitsplatz'); }
    if (aufnahmeAktiv()) {
      geprueft = true; erkStand = 'da'; belegeGeraet();
      if (ziel === 'bilder') { weg = 'zeigen'; $('input[name="tk-weg"][value="zeigen"]').checked = true; bilder = FOLGE.slice(0, 4); zeichneBilder(); zeigeAnsicht('bilder'); }
      else zeigeAnsicht('erk');
    } else zeigeAnsicht('kat');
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
    if (aufnahmeAktiv()) { weg = 'beschreiben'; $('input[name="tk-weg"][value="beschreiben"]').checked = true; } // Konzept 43 B fest: Arbeitsplatz per Code (?g=CV-8M2D) läuft über „Beschreiben“
    const dr = Q.get('dringend') === 'betrieb' ? 'Nein, niemand hier' : 'Ja, eingeschränkt';
    $('input[name="tk-dr"][value="' + dr + '"]').checked = true;
    if (ziel !== '2') {
      if (!$('#tk-geraet').value) setze('#tk-geraet', 'Drucker am Empfang');
      if (!$('#tk-ort').value) setze('#tk-ort', 'Empfang links');
      setze('#tk-seit', 'Seit heute');
      setze('#tk-text', 'Meldung „Drucker offline“, der Drucker selbst zeigt keinen Fehler.');
      tk.dataset.demoBild = 'fehlermeldung.png';
      if (kontaktGemerkt() === false) { setze('#tk-firma', 'Praxis am Markt'); setze('#tk-name', 'Anna Beispiel'); setze('#tk-tel', '02823 123456'); setze('#tk-mail', 'anna@beispiel.de'); $('#tk-merk').checked = false; }
    }
    zeigeSchritt(ziel === '2' ? 2 : 3);
    if (ziel === 'fertig') { $('#tk-ds').checked = true; form.requestSubmit(); }
  } else if (Q.get('sich53demo') === '1') {
    // Konzept 53: Störung > E-Mail > „Verdächtige Mail geöffnet oder Link angeklickt“, Hinweis sichtbar
    $('input[name="tk-art"][value="stoerung"]').checked = true; anliegen();
    $('input[name="tk-kat"][value="E-Mail"]').checked = true; aufReset(); bereich('E-Mail');
    $('input[name="tk-sym"][value="Verdächtige Mail geöffnet oder Link angeklickt"]:not([disabled])').checked = true; textPflicht();
    zeigeAnsicht('det');
  }
})();
