/* ================= Konzept 51: Editor „Inhalte pflegen“ (nur Mockup) =================
   Erreichbar über Login admin/admin. Listen: Team, Schulungstermine, Schulungsarten, News, Stellen, Kundenstimmen, Kontakt und Zeiten;
   „Seiten und Texte“ öffnet jede Seite im Bearbeiten-Modus (basis.js, ?bearbeiten=1&vom=editor).
   Speichert in diesem Browser: CV_INHALT (basis/inhalte.js, Schlüssel 'cloudvibe-inhalte', nur geänderte Listen),
   Stellen im Speicher der Karriere-Seite ('cloudvibe-karriere-stellen'). Startwerte unten entsprechen den gebauten Seiten. */
(function () {
  const app = document.getElementById('edApp');
  if (!app || typeof CV_INHALT === 'undefined') return;
  const I = CV_INHALT, esc = I.esc;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const haupt = $('#edHaupt'), Z = $('#edZiele').dataset;
  const START = JSON.parse(($('#ed-start') || {}).textContent || '{}');
  const kopie = (x) => JSON.parse(JSON.stringify(x));

  /* ---- Anmeldung (Mockup): nur nach admin/admin im Login dieser Sitzung ---- */
  let drin = false;
  try { drin = sessionStorage.getItem('cloudvibe-editor') === '1'; } catch (e) {}
  if (new URLSearchParams(location.search).get('demo') === 'drin') drin = true;
  if (!drin) { app.hidden = true; $('#edGate').hidden = false; return; }
  $('#edAus').onclick = () => { try { sessionStorage.removeItem('cloudvibe-editor'); } catch (e) {} location.href = Z.login; };

  /* ---- Startwerte (wie die gebauten Seiten) ---- */
  const STANDARD = {
    team: [
      // echte Namen (Leon 14.12.2026, Chat 29); Rollen von Oliver Wachter und Maurice Hau sowie drei weitere Personen folgen (Ersteinrichtung)
      ['Lukas M. Kowal', 'Geschäftsführung'], ['Robert Peerenboom', 'Datenschutzbeauftragter'], ['Oliver Wachter', ''], ['Maurice Hau', ''],
    ].map(([name, rolle]) => ({ name, rolle, sichtbar: true, foto: '' })),
    arten: [
      { id: 'word', titel: 'Grundschulung Word', text: 'Briefe, Vorlagen und lange Dokumente, ohne Formatierungschaos.', dauer: '3 Stunden', icon: 'word' },
      { id: 'excel', titel: 'Grundschulung Excel', text: 'Listen, Formeln und Auswertungen, die man versteht.', dauer: '3 Stunden', icon: 'excel' },
      { id: 'cyber', titel: 'Cybersecurity fürs Team', text: 'Phishing erkennen, sichere Passwörter, richtig reagieren.', dauer: '2 Stunden', icon: 'cyber' },
    ],
    // Termine wie die Termin-Seite sie heute aus dem Rhythmus rechnet (termin.html → .t36-kursdaten): nächste drei Monate
    termine: (() => {
      const R = [['word', 3, [2, 4], '09:00', '3 Stunden', 'Vor Ort in Goch'], ['excel', 2, [1, 3], '09:00', '3 Stunden', 'Online'], ['cyber', 4, [2], '14:00', '2 Stunden', 'Vor Ort in Goch']];
      const h = new Date(); h.setHours(0, 0, 0, 0); const l = [];
      const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      R.forEach(([art, wt, wochen, zeit, dauer, ort]) => { for (let i = 0; i < 3; i++) wochen.forEach((w) => {
        const erster = new Date(h.getFullYear(), h.getMonth() + i, 1), d = new Date(erster.getFullYear(), erster.getMonth(), 1 + ((wt - erster.getDay() + 7) % 7) + (w - 1) * 7);
        if (d.getMonth() === erster.getMonth() && d > h) l.push({ art, datum: iso(d), zeit, dauer, ort, hinweis: '', sichtbar: true });
      }); });
      return l.sort((a, b) => a.datum.localeCompare(b.datum));
    })(),
    news: [
      ['Datensicherung in der Praxis: drei Fragen, die du dir stellen solltest', '2026-11-12', 'Gesundheitswesen', ['hc', 'backup'], 'Wann hast du zuletzt geprüft, ob sich deine Sicherung auch wirklich zurückspielen lässt?'],
      ['DATEV von unterwegs: sicher arbeiten außerhalb der Kanzlei', '2026-11-05', 'Kanzleien', ['kanzlei', 'sicherheit'], 'Worauf es beim Zugriff von zu Hause oder beim Mandanten ankommt.'],
      ['Das Team wächst: IT mitdenken statt nachrüsten', '2026-10-29', 'Unternehmen', ['unternehmen'], 'Neue Arbeitsplätze, mehr Daten, mehr Zugänge. So bleibt die Technik einen Schritt voraus.'],
      ['Phishing erkennen: woran gefälschte E-Mails sich verraten', '2026-10-22', 'IT-Sicherheit', ['hc', 'kanzlei', 'unternehmen', 'sicherheit'], 'Absender, Links, Zeitdruck: die typischen Zeichen, die dein Team kennen sollte.'],
      ['Konnektor oder TI-Gateway: was der Unterschied im Alltag bedeutet', '2026-10-15', 'Telematikinfrastruktur', ['hc', 'ti'], 'Zwei Wege in die TI, einfach erklärt, und woran du erkennst, welcher zu dir passt.'],
      ['Copilot im Betrieb: erst aufräumen, dann einschalten', '2026-10-08', 'Microsoft 365', ['unternehmen', 'kanzlei'], 'Warum Freigaben und Berechtigungen vor dem Start wichtiger sind als jede Einstellung.'],
    ].map(([titel, datum, rubrik, kat, text]) => ({ titel, datum, rubrik, kat, text, beispiel: true, sichtbar: true })),
    stimmen: (START.stimmen || []).map((s) => ({ sichtbar: true, ...s })),
    banner: [],
    social: { linkedin: '', facebook: '', instagram: '', youtube: 'https://www.youtube.com/@cloudvibegmbh' }, // Xing entfernt; YouTube-Kanal bekannt (Leon 14.12.2026, Chat 29)
    // Telekonnekt-Shops (Leon 16.12.2026: „gibt es nur die beiden, also Neu in der TI und Schon angebunden“); leer = Knopf ausgeblendet (basis/inhalte.js, data-shop)
    shops: { neu: 'https://direkt.telekonnekt.de/partner/cloudvibe/praxen', wechsler: 'https://direkt.telekonnekt.de/partner/cloudvibe/praxen/wechsler' },
    werbung: { ga: '', ads: '', gtm: '', meta: '' },
    dateien: {
      // Fernwartungs-Programme (Leon 15.12.2026): Liste statt einer Datei, Ausgangsstand nur die mitgebrachte Windows-Datei (basis/inhalte.js FW_START)
      prog: kopie(I.FW_START),
      // Dokumente (Leon 15.12.2026): k = Schlüssel für data-dok an den Knöpfen, datei = Name unter /dokumente/, fest = nicht entfernbar
      dok: [{ k: 'kurzanleitung', name: 'Kurzanleitung für dein Team', datei: 'kurzanleitung-team.pdf', wo: 'Support-Seite und Ticket-Seite', daten: '', datum: '', sichtbar: true, fest: true }],
    },
    recht: { impressum: { stand: '', fassungen: [] }, datenschutz: { stand: '', fassungen: [] }, agb: { stand: '2026-12-01', notiz: 'Version 3.5', fassungen: [] } }, // AGB eingepflegt 15.12.2026 (Stand 01.12.2026, Version 3.5)
    seo: {},
    alt: {},
    // Alle Adressen der bisherigen cloudvibe.de (erfasst 14.12.2026, basis/weiterleitungen.json über START.weiter); anker = Abschnitt auf der Zielseite, z. B. ein Lexikon-Begriff
    weiter: (START.weiter || []).map(([alt, ziel, anker, hinweis, warum, an]) => ({ alt, ziel, anker: anker || '', hinweis: hinweis || '', warum: warum || '', sichtbar: an !== false })),
    // Lexikon (Chat 28): Begriffe aus basis/lexikon.js und lexikon_lang.json über START.lex; k = Schlüssel (data-lx, Anker lx-k), d = Kurztext, l = Langtext, q = Quellen
    lexikon: (START.lex || []).map((e) => ({ sichtbar: true, ...e, q: e.q || [] })),
    kontakt: kopie(I.START_KONTAKT), // Nummern, Bürozeiten (Tage und Uhrzeiten), Büro, E-Mails je Zweck
    // Ersteinrichtung (Chat 29): Firmenzahlen aus der Checkliste (Über uns, foundingDate) und Status je Punkt { id: Datum erledigt }
    firma: { gruendung: '', kunden: '' },
    // Leon 14.12.2026: KI-Crawler alle zulassen (Variante A); Einwilligungen Teamfotos liegen vor; Odoo ist Enterprise, Social Marketing nicht installiert, Postiz bleibt
    // Endabnahme 16.12.2026: Notfallnummer -99 ist echt, Kontaktdaten bestätigt (-60 Vertrieb), SEO-Prüfung ohne Fehler
    einrichtung: { 'ki-crawler': '2026-12-14', teamfoto: '2026-12-14', notfall: '2026-12-16', kontakt: '2026-12-16', 'seo-titel': '2026-12-16', 'ns-edition': '2026-12-14', 'ns-weg': '2026-12-14' },
  };
  // Übernommener Stand (basis/inhalte_start.json) ist der neue Ausgangsstand: „Zurücksetzen“ führt dorthin
  Object.assign(STANDARD, kopie(I.start));
  const SKEY = 'cloudvibe-karriere-stellen';
  const gespeichert = I.lokal;
  const D = {};
  Object.keys(STANDARD).forEach((k) => (D[k] = kopie(gespeichert[k] || STANDARD[k])));
  D.kontakt = I.kontaktDaten(D.kontakt); // ältere Stände (Bürozeiten als Text, ohne E-Mails) ergänzen
  try { D.stellen = JSON.parse(localStorage.getItem(SKEY)) || kopie(START.stellen || []); } catch (e) { D.stellen = kopie(START.stellen || []); }

  /* ---- Änderungsprotokoll (Leon 15.12.2026: „damit man nachvollziehen kann, was gemacht wurde“) ----
     Jede Speicherung schreibt einen Eintrag { z: Zeitpunkt, wer, b: Bereich, was } nach localStorage 'cloudvibe-protokoll' (neueste zuerst, max. 500).
     Live: serverseitig in Odoo (mail.tracking / Chatter des Website-Datensatzes), Benutzer aus der Anmeldung. */
  const PKEY = 'cloudvibe-protokoll';
  const wer = () => { try { return sessionStorage.getItem('cloudvibe-editor-name') || 'admin'; } catch (e) { return 'admin'; } };
  const protokoll = (bereich, was) => {
    try { const l = JSON.parse(localStorage.getItem(PKEY) || '[]'); l.unshift({ z: new Date().toISOString(), wer: wer(), b: bereich, was }); localStorage.setItem(PKEY, JSON.stringify(l.slice(0, 500))); } catch (e) {}
  };
  const eTitel = (x) => (x && (x.titel || x.name || x.frage || x.t || x.alt || x.k || x.datum)) || 'Eintrag';
  const eTitelE = (id) => { const p = (typeof EINRICHTUNG !== 'undefined' ? EINRICHTUNG : []).concat(typeof NS !== 'undefined' ? NS : []).find((x) => x.id === id); return p ? p.t : id; };
  // Bereichsname wie in der Navigation, ohne die Zahl der offenen Punkte; Schlüssel ohne eigenen Menüpunkt stehen in OHNE_NAV
  const OHNE_NAV = { alt: 'bilder', firma: 'einrichtung' };
  const navTitel = (v) => { const a = document.querySelector(`#edNav a[data-v="${OHNE_NAV[v] || v}"]`); return a ? [...a.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').trim() : v; };
  // Einträge lesen; Namen aus der Zeit vor dem 16.12.2026 („Ersteinrichtung25“, „alt“, „firma“) geraderücken
  const pLese = () => { let l = []; try { l = JSON.parse(localStorage.getItem(PKEY) || '[]'); } catch (e) {} return l.map((x) => ({ ...x, b: OHNE_NAV[x.b] ? navTitel(x.b) : String(x.b).replace(/^(Ersteinrichtung)\d+$/, '$1') })); };
  // „LinkedIn eingetragen, Facebook entfernt“; null = nichts geändert (dann kein Eintrag)
  const wasNeu = (alt, neu, namen) => namen.filter(([k]) => String((alt || {})[k] || '') !== String((neu || {})[k] || '')).map(([k, t]) => `${t} ${!(neu || {})[k] ? 'entfernt' : (alt || {})[k] ? 'geändert' : 'eingetragen'}`).join(', ') || null;
  // was = Text fürs Protokoll, null = speichern ohne Eintrag, weil sich nichts geändert hat
  function sichern(liste, was) {
    if (was !== null) protokoll(navTitel(liste), was || 'Gespeichert');
    if (liste === 'stellen') { try { localStorage.setItem(SKEY, JSON.stringify(D.stellen)); } catch (e) {} return; }
    gespeichert[liste] = D[liste];
    I.speichern(gespeichert);
  }
  function zuruecksetzen(liste) {
    protokoll(navTitel(liste), 'Zurückgesetzt auf den Ausgangsstand');
    if (liste === 'stellen') { try { localStorage.removeItem(SKEY); } catch (e) {} D.stellen = kopie(START.stellen || []); }
    else { delete gespeichert[liste]; I.speichern(gespeichert); D[liste] = kopie(STANDARD[liste]); }
  }
  const geaendert = (liste) => (liste === 'stellen' ? (() => { try { return !!localStorage.getItem(SKEY); } catch (e) { return false; } })() : !!gespeichert[liste]);

  /* ---- Bausteine ---- */
  const IC = {
    stift: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z M14 6l4 4"/></svg>',
    weg: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    hoch: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    zur: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    auge: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.7 3.3M6.5 7.6C4.3 9.2 3 12 3 12s4 6 9 6c1.6 0 3-.4 4.3-1.1M9.9 10a3 3 0 0 0 4.2 4.2"/></svg>',
    raus: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    haken: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    pfeil: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };
  const toast = (t) => {
    let el = $('#edToast');
    if (!el) { el = document.createElement('div'); el.id = 'edToast'; el.className = 'ed-toast'; document.body.appendChild(el); }
    el.textContent = t; el.classList.add('an'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('an'), 2600);
  };
  const schalter = (an, i, txt = true) => `<button type="button" class="ed-sch${an ? ' an' : ''}" data-a="sicht" data-i="${i}" aria-pressed="${an}"><i></i>${txt ? `<span>${an ? 'sichtbar' : 'versteckt'}</span>` : ''}</button>`;
  // Leon 15.12.2026: nicht nur nach vorne, auch wieder zurück schieben
  const RUNTER = '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
  const knoepfe = (i, n) => `<span class="ed-akt"><button type="button" data-a="hoch" data-i="${i}" title="Nach oben"${i ? '' : ' disabled'}>${IC.hoch}</button>${n ? `<button type="button" data-a="runter" data-i="${i}" title="Nach unten"${i < n - 1 ? '' : ' disabled'}>${RUNTER}</button>` : ''}<button type="button" data-a="bearb" data-i="${i}" title="Bearbeiten">${IC.stift}</button><button type="button" class="weg" data-a="weg" data-i="${i}" title="Entfernen">${IC.weg}</button></span>`;
  const kopf = (titel, zusatz, neu, ziel) => `<div class="ed-kopf"><h2>${titel}${zusatz ? ` <small>${zusatz}</small>` : ''}</h2><div class="ed-kopf-r">${ziel ? `<a class="ed-ansehen" href="${ziel}" target="_blank" rel="noopener">Auf der Website${IC.raus}</a>` : ''}${neu ? `<button type="button" class="btn ed-neu" data-a="neu">${IC.plus}${neu}</button>` : ''}</div></div>`;
  const fuss = (liste) => (geaendert(liste) ? `<p class="ed-fuss"><button type="button" class="ed-reset" data-a="reset" data-l="${liste}">Ausgangsstand wiederherstellen</button></p>` : '');
  const artVon = (id) => D.arten.find((a) => a.id === id) || { titel: 'Schulung', icon: 'hut', text: '', dauer: '' };
  const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const datKurz = (iso) => { const d = new Date(iso + 'T12:00'); return isNaN(d) ? '' : `${WT[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; };
  const heuteIso = new Date().toISOString().slice(0, 10);
  const KAT = [['hc', 'Gesundheitswesen'], ['kanzlei', 'Kanzleien'], ['unternehmen', 'Unternehmen'], ['sicherheit', 'IT-Sicherheit'], ['backup', 'Datensicherung'], ['ti', 'Telematikinfrastruktur']];
  const RUBRIK = ['Gesundheitswesen', 'Kanzleien', 'Unternehmen', 'IT-Sicherheit', 'Datensicherung', 'Telematikinfrastruktur', 'Microsoft 365', 'DATEV'];
  const BRANCHE = [['gesundheit', 'Gesundheitswesen'], ['kanzlei', 'Kanzleien'], ['unternehmen', 'Unternehmen']];
  const UNTER = [['', 'kein Unterbereich'], ['arztpraxis', 'Arztpraxis'], ['apotheke', 'Apotheke'], ['pflege', 'Pflege'], ['datev', 'DATEV'], ['selectline', 'SelectLine']];

  /* ---- Listen: Spalten, Formularfelder, neuer Eintrag ---- */
  const LISTEN = {
    team: {
      titel: 'Team', neu: 'Person hinzufügen', ziel: Z.team, zusatz: () => `${D.team.filter((p) => p.sichtbar !== false).length} auf der Website`,
      kopf: ['', 'Foto', 'Name', 'Rolle', 'Website', ''], spalten: '28px 52px 1.1fr 1.3fr 128px 116px',
      zeile: (p, i) => `<span></span><span class="ed-foto${p.foto ? ' mit' : ''}"${p.foto ? ` style="background-image:url(${p.foto})"` : ''}>${p.foto ? '' : esc((p.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join(''))}</span><b>${esc(p.name) || '<em>Ohne Namen</em>'}</b><span class="ed-leise">${esc(p.rolle)}</span>${schalter(p.sichtbar !== false, i)}`,
      leer: () => ({ name: '', rolle: '', sichtbar: true, foto: '' }),
      felder: [['foto', 'Foto', 'foto'], ['name', 'Name', 'text', 'voll'], ['rolle', 'Rolle', 'text', 'voll'], ['alt', 'Bildbeschreibung (leer: Name und Rolle)', 'text', 'voll'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
    },
    termine: {
      titel: 'Schulungstermine', neu: 'Termin hinzufügen', ziel: Z.termin + '?art=schulung', zusatz: () => `${D.termine.filter((t) => t.sichtbar !== false && t.datum >= heuteIso).length} kommende auf der Website`,
      kopf: ['', 'Schulung', 'Datum', 'Ort', 'Website', ''], spalten: '28px 1.4fr 1fr 1fr 128px 116px', sortiert: true,
      zeile: (t, i) => { const a = artVon(t.art); return `<span></span><span class="ed-art"><span class="ed-ic">${I.svg(a.icon)}</span><b>${esc(a.titel)}</b></span><span>${datKurz(t.datum)}<small class="ed-leise"> · ${esc(t.zeit)}</small>${t.datum < heuteIso ? ' <em class="ed-vorbei">vorbei</em>' : ''}</span><span class="ed-leise">${esc(t.ort)}</span>${schalter(t.sichtbar !== false, i)}`; },
      leer: () => { const a = D.arten[0] || {}; return { art: a.id || '', datum: '', zeit: '09:00', dauer: a.dauer || '', ort: 'Vor Ort in Goch', hinweis: '', sichtbar: true }; },
      felder: [['art', 'Schulungsart', 'art', 'voll'], ['datum', 'Datum', 'date'], ['zeit', 'Uhrzeit', 'time'], ['dauer', 'Dauer', 'text'], ['ort', 'Ort', 'seg:Vor Ort in Goch|Online'], ['hinweis', 'Hinweis (optional)', 'text', 'voll'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
      vorschau: true,
    },
    arten: {
      titel: 'Schulungsarten', neu: 'Art hinzufügen', oben: () => '<p class="ed-wo ed-wo-l">Arten erscheinen in der Terminbuchung. Auf der Seite Schulungen stehen feste Texte, die ändert ihr unter <a href="#seiten">Seiten und Texte</a>. Eine neue Art kommt dort erst mit der Anbindung an Odoo dazu.</p>', ziel: Z.termin + '?art=schulung', zusatz: () => `${D.arten.length} Arten`,
      kopf: ['', 'Schulungsart', 'Kurztext', 'Termine', ''], spalten: '28px 1.2fr 1.6fr 96px 116px',
      zeile: (a, i) => { const n = D.termine.filter((t) => t.art === a.id && t.datum >= heuteIso).length; return `<span></span><span class="ed-art"><span class="ed-ic">${I.svg(a.icon)}</span><b>${esc(a.titel) || '<em>Ohne Namen</em>'}</b></span><span class="ed-leise ed-kurz">${esc(a.text)}</span><span class="ed-leise">${n || 'keine'}</span>`; },
      leer: () => ({ id: 'art' + Date.now().toString(36), titel: '', text: '', dauer: '2 Stunden', icon: 'hut' }),
      felder: [['titel', 'Name', 'text'], ['dauer', 'Übliche Dauer', 'text'], ['text', 'Kurztext', 'text', 'voll'], ['icon', 'Icon', 'icon', 'voll']],
      vorEntfernen: (a) => (D.termine.some((t) => t.art === a.id) ? 'Zu dieser Art gibt es Termine. Erst die Termine entfernen.' : ''),
    },
    news: {
      titel: 'News', neu: 'Beitrag hinzufügen', oben: () => '<p class="ed-wo ed-wo-l">Hier pflegt ihr die Karten auf News und Startseite. Einen eigenen Beitrag mit Text gibt es noch nicht, jede Karte öffnet den Beispielbeitrag. Mit Odoo schreibt ihr den Beitrag im Blog, die Karte entsteht dort von selbst. Ist Bild oder Text mit KI erstellt, setzt den Haken: Die Karte zeigt dann den Hinweis.</p>', ziel: Z.news, zusatz: () => `${D.news.filter((n) => n.sichtbar !== false).length} auf der Website`,
      kopf: ['', 'Titel', 'Datum', 'Rubrik', 'Website', ''], spalten: '28px 2fr 0.9fr 1fr 128px 116px', sortiert: 'neu',
      zeile: (n, i) => `<span></span><b class="ed-kurz">${esc(n.titel) || '<em>Ohne Titel</em>'}</b><span>${esc(I.datumLang(n.datum))}</span><span class="ed-leise">${esc(n.rubrik)}</span>${schalter(n.sichtbar !== false, i)}`,
      leer: () => ({ titel: '', datum: heuteIso, rubrik: 'Unternehmen', kat: ['unternehmen'], text: '', bild: '', bildAlt: '', bildKi: false, textKi: false, quelle: '', quelleLink: '', beispiel: false, sichtbar: true }),
      /* Bild, Quelle und KI-Hinweise (Leon 17.12.2026: „wenn das Bild generiert ist bitte einen Verweis dran schreiben genauso für den Text“).
         Gleiche Felder beim Eintragen hier und beim Einspielen (Inhalte sichern → inhalte_uebernehmen, später Odoo-Blog und Modul „News-Quellen“). */
      felder: [['titel', 'Titel', 'text', 'voll'], ['datum', 'Datum', 'date'], ['rubrik', 'Rubrik', 'select:' + RUBRIK.join('|')], ['text', 'Kurztext', 'textarea', 'voll'], ['kat', 'Filter auf der News-Seite', 'kat', 'voll'],
        ['bild', 'Titelbild', 'newsbild'], ['bildAlt', 'Bildbeschreibung (für Screenreader und Google)', 'text', 'voll'], ['quelle', 'Quelle (Name)', 'text'], ['quelleLink', 'Link zur Quelle', 'url'],
        ['ki', 'Mit KI erstellt', 'ki'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
      pruefe: (w) => (w.quelleLink && !/^https?:\/\/\S+\.\S+/.test(w.quelleLink) ? ['quelleLink', 'Bitte den Link vollständig eintragen, mit https://'] : w.quelleLink && !w.quelle ? ['quelle', 'Bitte zum Link auch den Namen der Quelle eintragen'] : null),
    },
    stellen: {
      titel: 'Stellen', neu: 'Stelle hinzufügen', ziel: Z.karriere + '#stellen', zusatz: () => `${D.stellen.length} ausgeschrieben`,
      kopf: ['', 'Titel', 'Ort', 'Art', ''], spalten: '28px 1.8fr 1fr 1fr 116px',
      zeile: (s, i) => `<span></span><b>${esc(s.titel) || '<em>Ohne Titel</em>'}${s.beispiel ? ' <em class="ed-bsp">Beispiel</em>' : ''}</b><span class="ed-leise">${esc(s.ort)}</span><span class="ed-leise">${esc(s.art)}</span>`,
      leer: () => ({ titel: 'Neue Stelle (m/w/d)', ort: 'Goch', art: 'Vollzeit', kurz: '', aufgaben: '', profil: '', beispiel: false }),
      felder: [['titel', 'Titel', 'text', 'voll'], ['ort', 'Ort', 'text'], ['art', 'Art', 'text'], ['kurz', 'Kurzbeschreibung', 'textarea', 'voll'], ['aufgaben', 'Aufgaben (eine Zeile je Punkt)', 'textarea', 'voll'], ['profil', 'Profil (eine Zeile je Punkt)', 'textarea', 'voll']],
    },
    stimmen: {
      titel: 'Kundenstimmen', neu: 'Stimme hinzufügen', ziel: Z.referenzen, zusatz: () => `${D.stimmen.filter((s) => s.sichtbar !== false).length} auf der Website`,
      kopf: ['', 'Name', 'Betrieb', 'Bereich', 'Website', ''], spalten: '28px 1.1fr 1.4fr 1fr 128px 116px',
      zeile: (s, i) => `<span></span><b>${esc(s.name) || '<em>Ohne Namen</em>'}${s.beispiel ? ' <em class="ed-bsp">Beispiel</em>' : ''}</b><span class="ed-leise">${esc(s.betrieb)}</span><span class="ed-leise">${esc((BRANCHE.find((b) => b[0] === s.branche) || ['', ''])[1])}</span>${schalter(s.sichtbar !== false, i)}`,
      leer: () => ({ branche: 'unternehmen', unterbereich: '', zitat: '', name: '', rolle: '', betrieb: '', ort: 'Niederrhein', beispiel: false, sichtbar: true }),
      felder: [['zitat', 'Zitat', 'textarea', 'voll'], ['name', 'Name', 'text'], ['rolle', 'Rolle', 'text'], ['betrieb', 'Betrieb', 'text'], ['ort', 'Ort', 'text'], ['branche', 'Bereich', 'select:' + BRANCHE.map((b) => b.join('=')).join('|')], ['unterbereich', 'Unterbereich', 'select:' + UNTER.map((b) => b.join('=')).join('|')], ['freigabe', 'Freigabe am', 'date'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
    },
  };

  /* ---- Karten statt Zeilen (Leon 14.12.2026, Chat 26): Team, Schulungsarten, News, Stellen, Kundenstimmen ----
     karte(eintrag) liefert den Inhalt, unten im Kartenfuß stehen Schalter bzw. Angabe und die Knöpfe */
  const ohne = (t) => `<em class="ed-k-ohne">${t}</em>`;
  LISTEN.team.karte = (p) => `<div class="ed-k-bild ed-k-person${p.foto ? ' mit' : ''}"${p.foto ? ` style="background-image:url(${p.foto})"` : ''}>${p.foto ? '' : `<span>${esc((p.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join(''))}</span>`}</div><div class="ed-k-in"><b>${esc(p.name) || ohne('Ohne Namen')}</b><span class="ed-leise">${esc(p.rolle)}</span></div>`;
  /* Chat 30 (Leon 15.12.2026: „Texte in den Karten so zeigen, wie sie auf den Seiten ausgegeben werden“): Schulungsarten, News, Stellen und
     Kundenstimmen nutzen die Schrift und Anordnung der Website (Comfortaa-Titel, Zitat mit Anführungszeichen, Kategoriezeile in Großbuchstaben),
     Text ungekürzt bzw. bei Zitaten bis 10 Zeilen. Hinweise „Beispiel“ und „Angaben fehlen“ stehen in der Zeile darüber. */
  const QZ = '<svg class="ed-k-q" viewBox="0 0 32 24" aria-hidden="true"><path d="M0 24V13.6C0 5.9 4.3 1.2 12 0l1.3 3.4C8.6 4.6 6.6 7.3 6.4 11H12v13H0zm19 0V13.6C19 5.9 23.3 1.2 31 0l1 3.4c-4.7 1.2-6.7 3.9-6.9 7.6H31v13H19z"/></svg>';
  LISTEN.arten.karte = (a) => `<div class="ed-k-in ed-k-web"><span class="ed-ic gross">${I.svg(a.icon)}</span><h3 class="ed-k-h">${esc(a.titel) || ohne('Ohne Namen')}</h3><p class="ed-k-p">${esc(a.text)}</p><span class="ed-k-zeile">${esc(a.dauer)}</span></div>`;
  LISTEN.arten.fussText = (a) => { const n = D.termine.filter((t) => t.art === a.id && t.datum >= heuteIso).length; return n ? `${n} ${n === 1 ? 'Termin' : 'Termine'}` : 'keine Termine'; };
  // Bild und Hinweise wie auf der Website (basis/inhalte.js: I.newsBild, I.newsHinweis)
  LISTEN.news.karte = (n) => `<span class="ed-k-nkbild${n.bild ? ' mit' : ''}"${n.bild ? ` style="background-image:url(${esc(n.bild)})"` : ''} aria-hidden="true">${n.bild && n.bildKi ? '<span class="nk-ki">Bild: KI-generiert</span>' : ''}</span><div class="ed-k-in ed-k-web"><span class="ed-k-gross"><span>${esc(n.rubrik)}</span><span>${esc(I.datumLang(n.datum))}</span>${n.beispiel ? '<em class="ed-bsp">Beispiel</em>' : ''}${n.bild && !n.bildAlt ? '<em class="ed-bsp ed-fehlt">Bildbeschreibung fehlt</em>' : ''}</span><h3 class="ed-k-h">${esc(n.titel) || ohne('Ohne Titel')}</h3><p class="ed-k-p">${esc(n.text)}</p>${I.newsHinweis(n)}</div>`;
  LISTEN.stellen.karte = (s) => `<div class="ed-k-in ed-k-web">${s.beispiel ? '<span class="ed-k-gross"><em class="ed-bsp">Beispiel</em></span>' : ''}<h3 class="ed-k-h">${esc(s.titel) || ohne('Ohne Titel')}</h3><span class="ed-k-zeile">${esc([s.ort, s.art].filter(Boolean).join(' · '))}</span><p class="ed-k-p">${esc(s.kurz)}</p></div>`;
  LISTEN.stellen.fussText = () => '';
  LISTEN.stimmen.karte = (s) => { const br = (BRANCHE.find((b) => b[0] === s.branche) || ['', ''])[1], un = (UNTER.find((b) => b[0] === s.unterbereich) || ['', ''])[1]; const fehlt = !s.rolle || !s.ort || (s.offen && !s.freigabe); return `<div class="ed-k-in ed-k-web"><span class="ed-k-gross"><span>${esc([br, s.unterbereich ? un : ''].filter(Boolean).join(' · '))}</span>${s.beispiel ? '<em class="ed-bsp">Beispiel</em>' : ''}${fehlt && !s.beispiel ? '<em class="ed-bsp ed-fehlt">Angaben fehlen</em>' : ''}</span>${QZ}<blockquote class="ed-k-zit">„${esc(s.zitat)}“</blockquote><span class="ed-k-wer"><b>${esc(s.name) || ohne('Ohne Namen')}</b>${[s.rolle, s.betrieb, s.ort].some(Boolean) ? `<span>${esc([s.rolle, s.betrieb, s.ort].filter(Boolean).join(', '))}</span>` : ''}</span></div>`; };

  LISTEN.banner = {
    titel: 'Hinweisbanner', neu: 'Hinweis hinzufügen', ziel: Z.startseite, zusatz: () => { const h = new Date().toISOString().slice(0, 10); const a = D.banner.filter((b) => b.sichtbar !== false && (!b.von || b.von <= h) && (!b.bis || b.bis >= h)); return a.length ? '1 aktiv auf der Website' : 'keiner aktiv'; },
    kopf: ['', 'Hinweis', 'Zeitraum', 'Art', 'Website', ''], spalten: '28px 2fr 1.1fr 0.7fr 128px 116px',
    zeile: (b, i) => `<span></span><b class="ed-kurz">${esc(b.text) || '<em>Ohne Text</em>'}</b><span class="ed-leise">${b.von || b.bis ? `${b.von ? datKurz(b.von).slice(4) : 'ab sofort'} bis ${b.bis ? datKurz(b.bis).slice(4) : 'offen'}` : 'immer'}</span><span class="ed-leise">${esc(b.art)}</span>${schalter(b.sichtbar !== false, i)}`,
    leer: () => ({ text: '', linktext: '', link: '', von: heuteIso, bis: '', art: 'Hinweis', sichtbar: true }),
    felder: [['text', 'Text', 'textarea', 'voll'], ['von', 'Sichtbar ab', 'date'], ['bis', 'Sichtbar bis', 'date'], ['linktext', 'Linktext (optional)', 'text'], ['link', 'Link (optional)', 'text'], ['art', 'Art', 'seg:Hinweis|Wichtig'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
  };

  /* ---- Vorschau beim Bearbeiten (Leon 15.12.2026: „beim Infobanner würde ich sehen, was ich da erstelle, bevor es auftaucht“) ----
     vorschau(w) liefert die Darstellung wie auf der Website; sie aktualisiert sich bei jeder Eingabe. */
  const dLang = (iso) => (iso ? I.datumLang(iso) : '');
  LISTEN.banner.vorschau = (b) => {
    const h = heuteIso, aktivJetzt = b.sichtbar !== false && b.text && (!b.von || b.von <= h) && (!b.bis || b.bis >= h);
    const andere = D.banner.find((x, i) => (!form || i !== form.i) && x.sichtbar !== false && x.text && (!x.von || x.von <= h) && (!x.bis || x.bis >= h));
    const wann = b.sichtbar === false ? 'Ausgeschaltet: erscheint nicht.' : !b.text ? 'Ohne Text erscheint nichts.' : aktivJetzt ? (b.bis ? `Sofort sichtbar, bis ${dLang(b.bis)}.` : 'Sofort sichtbar, ohne Ende.') : b.von > h ? `Erscheint ab ${dLang(b.von)}${b.bis ? ' bis ' + dLang(b.bis) : ''}.` : 'Zeitraum ist vorbei: erscheint nicht.';
    return `<div class="ed-vb-seite"><div class="ed-vb${b.art === 'Wichtig' ? ' wichtig' : ''}"><span>${esc(b.text) || '<i>Dein Hinweistext</i>'}${b.link || b.linktext ? ` <u>${esc(b.linktext || 'Mehr')}</u>` : ''}</span><b aria-hidden="true">×</b></div>
      <div class="ed-vb-kopf"><i class="ed-vb-logo"></i><i></i><i></i><i></i><i class="ed-vb-knopf"></i></div><div class="ed-vb-inhalt"><i></i><i></i><i class="k"></i></div></div>
      <p class="ed-vb-info">${esc(wann)}</p>${andere && aktivJetzt && D.banner.indexOf(andere) < (form ? form.i : D.banner.length) ? `<p class="ed-vb-info warn">Es ist schon ein anderer Hinweis aktiv. Gezeigt wird immer nur der oberste aktive.</p>` : ''}
      <p class="ed-vb-info">Oben über jeder Seite, auf dem Handy linksbündig. Besucher können ihn schließen.</p>`;
  };
  LISTEN.news.vorschau = (n) => `<article class="ed-vn"><span class="ed-vn-bild${n.bild ? ' mit' : ''}"${n.bild ? ` style="background-image:url(${esc(n.bild)})"` : ''}>${n.bild && n.bildKi ? '<span class="nk-ki">Bild: KI-generiert</span>' : ''}</span><div><span class="ed-k-meta">${esc(n.rubrik)} · ${esc(dLang(n.datum))}</span><b>${esc(n.titel) || '<i>Titel</i>'}</b><p>${esc(n.text) || '<i>Kurztext</i>'}</p>${I.newsHinweis(n)}<span class="ed-anf">Weiterlesen →</span></div></article><p class="ed-vb-info">Karte auf der News-Seite und in „Aktuelles“ auf der Startseite.${n.bildKi && !n.bild ? ' Der Haken „Bild“ wirkt erst, wenn ein Titelbild gewählt ist.' : ''}</p>`;
  LISTEN.team.vorschau = (p) => `<div class="ed-vt"><span class="ed-vt-foto${p.foto ? ' mit' : ''}"${p.foto ? ` style="background-image:url(${p.foto})"` : ''}>${p.foto ? '' : esc((p.name || '?').split(' ').map((x) => x[0]).slice(0, 2).join(''))}</span><b>${esc(p.name) || '<i>Name</i>'}</b><span>${esc(p.rolle) || '<i>Rolle</i>'}</span></div><p class="ed-vb-info">${p.sichtbar === false ? 'Ausgeblendet: erscheint nicht auf der Team-Seite.' : 'So steht die Person auf der Team-Seite.'}</p>`;
  LISTEN.stimmen.vorschau = (s) => `<figure class="ed-vs"><blockquote>„${esc(s.zitat) || '<i>Zitat</i>'}“</blockquote><figcaption><b>${esc(s.name) || '<i>Name</i>'}</b><span>${esc([s.rolle, s.betrieb, s.ort].filter(Boolean).join(', '))}</span></figcaption></figure><p class="ed-vb-info">${s.freigabe ? 'Freigabe liegt vor.' : 'Ohne Freigabedatum bitte nicht veröffentlichen.'}</p>`;
  LISTEN.arten.vorschau = (a) => `<div class="ed-vk"><span class="ed-ic gross">${I.svg(a.icon || 'hut')}</span><div><b>${esc(a.titel) || '<i>Name</i>'}</b><p>${esc(a.text) || '<i>Kurztext</i>'}</p><em>${esc(a.dauer)}</em></div></div>`;
  LISTEN.stellen.vorschau = (s) => { const pk = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean); return `<div class="ed-vst"><span class="ed-k-meta">${esc([s.ort, s.art].filter(Boolean).join(' · '))}</span><b>${esc(s.titel) || '<i>Titel</i>'}</b><p>${esc(s.kurz)}</p>${pk(s.aufgaben).length ? `<span class="ed-lab">Aufgaben</span><ul>${pk(s.aufgaben).slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${pk(s.profil).length ? `<span class="ed-lab">Profil</span><ul>${pk(s.profil).slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`; };

  /* ---- Weitere Bereiche: Bausteine, SEO, Social Media, Dateien, Rechtliches ---- */
  const SEITEN = START.seiten || {};
  const DATEI = Object.fromEntries([['startseite', Z.startseite]].concat(CV_SEITEN.map((s) => [s.id, s.f])));
  const schl = (id) => decodeURIComponent(String(DATEI[id] || '').split('/').pop()).replace(/_v\d+\.html$/, '');
  /* ---- Seiten nach Bereichen (Leon 14.12.2026: „alle Startseiten zusammen und dann je Abschnitt, damit man diese schneller findet“) ----
     Oben die Hauptseiten in der Reihenfolge der Kopfleiste (basis/kopf.html), darunter je Bereich die Unterseiten nach Elternseite (CV_SEITEN.e).
     Ohne Elternseite: Sicherheits-Check zum Gesundheitswesen, KI zu den Leistungen (Kopfleiste „Leistungen“), alles Übrige zu „Service und Rechtliches“. */
  const KOPF = ['startseite', 'gesundheitswesen', 'kanzleien', 'unternehmen', 'managed', 'ueber', 'niederrhein', 'news', 'support'];
  const ZU = { sicherheitscheck: 'gesundheitswesen', ki: 'managed' };
  const SINFO = Object.fromEntries([['startseite', { t: 'Startseite', e: '' }]].concat(CV_SEITEN.map((s) => [s.id, s])));
  const bereichVon = (id) => {
    if (KOPF.includes(id)) return 'haupt';
    let e = ZU[id] || (SINFO[id] || {}).e || '', n = 0;
    while (e && !KOPF.includes(e) && SINFO[e] && n++ < 5) e = SINFO[e].e;
    return KOPF.includes(e) ? e : 'service';
  };
  const gruppen = (ids) => {
    const g = [{ k: 'haupt', n: 'Hauptseiten', ids: [] }].concat(KOPF.map((k) => ({ k, n: (SINFO[k] || {}).t || k, ids: [] })), [{ k: 'service', n: 'Service und Rechtliches', ids: [] }]);
    ids.forEach((id) => { const b = bereichVon(id); (g.find((x) => x.k === b) || g[g.length - 1]).ids.push(id); });
    g[0].ids.sort((a, b) => KOPF.indexOf(a) - KOPF.indexOf(b));
    return g.filter((x) => x.ids.length);
  };
  const grName = (k) => (k === 'haupt' ? 'Hauptseiten' : k === 'service' ? 'Service und Rechtliches' : (SINFO[k] || {}).t || k);
  const grKopf = (g, info) => `<button type="button" class="ed-z ed-gr-k" data-gk="${g.k}" aria-expanded="false"><b>${esc(g.n)}</b><span class="ed-gr-n">${info}</span><svg class="ed-gr-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`;
  const GR_AUF = {}; // je Ansicht die offenen Gruppen, bleibt beim Neuzeichnen erhalten
  // Auf- und Zuklappen; die Suche findet auch über den Bereichsnamen, Gruppen ohne Treffer verschwinden
  const gruppenBinden = (root, ansicht) => {
    const auf = GR_AUF[ansicht] || (GR_AUF[ansicht] = new Set(['haupt']));
    const such = $('#edSuche'), q0 = () => (such ? such.value.trim().toLowerCase() : '');
    const neu = () => {
      const q = q0();
      $$('.ed-gr-k', root).forEach((k) => {
        const g = k.dataset.gk; let treffer = 0;
        $$(`.ed-z[data-gr="${g}"]`, root).forEach((r) => { const m = !q || (r.dataset.such || '').includes(q); if (m) treffer++; r.hidden = q ? !m : !auf.has(g); });
        const offen = q ? treffer > 0 : auf.has(g);
        k.hidden = !!q && !treffer; k.setAttribute('aria-expanded', offen); k.classList.toggle('zu', !offen);
      });
    };
    $$('.ed-gr-k', root).forEach((k) => (k.onclick = () => { if (q0()) return; const g = k.dataset.gk; if (auf.has(g)) auf.delete(g); else auf.add(g); neu(); }));
    if (such) such.oninput = neu;
    neu();
  };
  let bsSeite = null, bsWahl = '', seoForm = null, bsZuletzt = ''; // Bausteine: bsSeite null = Schritt 1 Seite wählen, bsWahl = gewählte Art (Schritt 3 Platz)
  // Stand wie basis.js → „Module je Seite“; neu = im Editor hinzugefügte Bausteine [{id, art, t}] (Chat 27)
  const modStand = (id) => {
    const S = SEITEN[id]; if (!S) return null;
    const std = { o: S.m.map((m) => m.id), an: S.m.filter((m) => m.an).map((m) => m.id) };
    let st = null; try { st = JSON.parse(localStorage.getItem('cloudvibe-module-' + schl(id))); } catch (e) {}
    if (!st && CV_START_INHALT && CV_START_INHALT.module[schl(id)]) st = kopie(CV_START_INHALT.module[schl(id)]);
    if (!st || !Array.isArray(st.o)) return { st: { ...kopie(std), neu: [] }, std, eigen: false };
    st.neu = Array.isArray(st.neu) ? st.neu : [];
    const gibt = std.o.concat(st.neu.map((b) => b.id));
    st.o = st.o.filter((x) => gibt.includes(x)).concat(gibt.filter((x) => !st.o.includes(x)));
    return { st, std, eigen: true };
  };
  /* ---- Baustein-Bibliothek (Chat 27): alle Arten aus dem Werkzeugkasten, Vorlagen in basis/bausteine.html ----
     [art, Name, kurz, Vorschau]; Vorschau = Rechtecke im Feld 120 × 72: [Klasse, x, y, b, h] (h Überschrift, b Blau, t Text, k Fläche, l Linie) */
  const ARTEN = [
    ['hero', 'Hero', 'Große Überschrift mit Knopf', [['k', 8, 10, 104, 52], ['h', 16, 20, 62, 7], ['b', 16, 30, 40, 7], ['t', 16, 42, 70, 3], ['b', 16, 50, 26, 6]]],
    ['text', 'Text', 'Überschrift und Text', [['h', 8, 16, 44, 5], ['b', 8, 24, 30, 5], ['t', 64, 16, 48, 3], ['t', 64, 23, 44, 3], ['t', 64, 30, 46, 3], ['t', 64, 37, 38, 3]]],
    ['textbild', 'Text mit Bild', 'Text neben einem Bild', [['h', 8, 18, 44, 5], ['b', 8, 26, 30, 5], ['t', 8, 36, 46, 3], ['t', 8, 42, 40, 3], ['k', 64, 10, 48, 52], ['bild', 64, 10, 48, 52]]],
    ['kacheln', 'Kacheln', 'Drei Punkte mit Symbol', [['h', 8, 9, 48, 5], ['k', 8, 22, 104, 42], ['b', 14, 29, 8, 8], ['b', 49, 29, 8, 8], ['b', 84, 29, 8, 8], ['t', 14, 42, 26, 3], ['t', 49, 42, 26, 3], ['t', 84, 42, 22, 3], ['l', 43, 22, 1, 42], ['l', 78, 22, 1, 42]]],
    ['fakten', 'Fakten', 'Vier Zahlen oder Stichworte', [['h', 8, 10, 48, 5], ['l', 8, 26, 104, 1], ['h', 8, 33, 18, 7], ['h', 35, 33, 18, 7], ['h', 62, 33, 18, 7], ['h', 89, 33, 18, 7], ['t', 8, 45, 22, 3], ['t', 35, 45, 22, 3], ['t', 62, 45, 22, 3], ['t', 89, 45, 20, 3], ['l', 8, 56, 104, 1]]],
    ['ablauf', 'Ablauf', 'Drei Schritte nebeneinander', [['h', 8, 10, 40, 5], ['l', 8, 24, 104, 1], ['h', 8, 32, 26, 5], ['h', 44, 32, 26, 5], ['h', 80, 32, 26, 5], ['t', 8, 42, 30, 3], ['t', 44, 42, 30, 3], ['t', 80, 42, 28, 3], ['l', 40, 24, 1, 34], ['l', 76, 24, 1, 34], ['l', 8, 58, 104, 1]]],
    ['faq', 'Häufige Fragen', 'Fragen zum Aufklappen', [['h', 8, 14, 36, 5], ['b', 8, 22, 26, 5], ['t', 8, 32, 34, 3], ['k', 54, 10, 58, 11], ['k', 54, 24, 58, 11], ['k', 54, 38, 58, 11], ['k', 54, 52, 58, 11], ['b', 104, 14, 3, 3], ['b', 104, 28, 3, 3], ['b', 104, 42, 3, 3], ['b', 104, 56, 3, 3]]],
    ['stimmen', 'Kundenstimmen', 'Zitate aus der Liste Kundenstimmen', [['h', 8, 14, 36, 5], ['b', 8, 22, 26, 5], ['k', 54, 10, 58, 52], ['b', 60, 17, 10, 7], ['t', 60, 30, 46, 3], ['t', 60, 37, 42, 3], ['t', 60, 44, 36, 3], ['h', 60, 53, 22, 3]]],
    ['software', 'Softwarekarten', 'Karten zu DATEV und SelectLine', [['h', 8, 10, 60, 5], ['k', 8, 24, 50, 38], ['k', 62, 24, 50, 38], ['b', 14, 30, 10, 10], ['b', 68, 30, 10, 10], ['h', 14, 46, 28, 4], ['h', 68, 46, 28, 4], ['t', 14, 53, 36, 3], ['t', 68, 53, 36, 3]]],
    ['ld', 'Leistungen im Detail', 'Leistungen zum Aufklappen', [['h', 8, 10, 52, 5], ['t', 8, 19, 40, 3], ['l', 8, 28, 104, 1], ['h', 8, 33, 34, 4], ['t', 60, 34, 44, 3], ['l', 8, 43, 104, 1], ['h', 8, 48, 30, 4], ['t', 60, 49, 40, 3], ['l', 8, 58, 104, 1]]],
    ['start', 'So starten wir', 'Vier Schritte als Zeitleiste', [['h', 8, 10, 48, 5], ['l', 8, 33, 104, 1], ['b', 10, 30, 7, 7], ['b', 38, 30, 7, 7], ['b', 66, 30, 7, 7], ['b', 94, 30, 7, 7], ['h', 8, 44, 20, 4], ['h', 36, 44, 20, 4], ['h', 64, 44, 20, 4], ['h', 92, 44, 18, 4], ['t', 8, 51, 22, 3], ['t', 36, 51, 22, 3], ['t', 64, 51, 22, 3], ['t', 92, 51, 18, 3]]],
    ['managed', 'Managed Services kurz', 'Die vier Bereiche im Überblick', [['h', 8, 10, 52, 5], ['k', 8, 24, 104, 38], ['b', 14, 31, 8, 8], ['b', 40, 31, 8, 8], ['b', 66, 31, 8, 8], ['b', 92, 31, 8, 8], ['t', 14, 46, 18, 3], ['t', 40, 46, 18, 3], ['t', 66, 46, 18, 3], ['t', 92, 46, 16, 3]]],
    ['news', 'News', 'Die drei neuesten Beiträge', [['h', 8, 9, 44, 5], ['k', 8, 21, 32, 42], ['k', 44, 21, 32, 42], ['k', 80, 21, 32, 42], ['bildf', 8, 21, 32, 16], ['bildf', 44, 21, 32, 16], ['bildf', 80, 21, 32, 16], ['h', 12, 43, 22, 3], ['h', 48, 43, 22, 3], ['h', 84, 43, 22, 3], ['t', 12, 50, 24, 3], ['t', 48, 50, 24, 3], ['t', 84, 50, 24, 3]]],
    ['karriere', 'Karriere', 'Hinweis auf Jobs und Ausbildung', [['h', 8, 18, 40, 5], ['b', 8, 26, 30, 5], ['t', 64, 18, 48, 3], ['t', 64, 25, 44, 3], ['t', 64, 32, 40, 3], ['b', 64, 42, 26, 3]]],
    ['newsletter', 'Newsletter', 'Anmeldung mit Themenwahl', [['k', 8, 10, 104, 52], ['h', 16, 18, 40, 5], ['t', 16, 27, 52, 3], ['k', 16, 38, 58, 10], ['b', 78, 38, 26, 10], ['t', 16, 53, 40, 3]]],
    ['abschluss', 'Abschluss', 'Kurzer Aufruf mit Termin', [['k', 8, 18, 104, 36], ['h', 16, 27, 44, 5], ['t', 16, 36, 50, 3], ['b', 74, 30, 16, 8], ['k', 92, 30, 14, 8]]],
    ['kontakt', 'Kontaktblock', 'Formular mit Telefon und E-Mail', [['h', 8, 12, 40, 5], ['b', 8, 20, 30, 5], ['t', 8, 30, 40, 3], ['t', 8, 36, 34, 3], ['k', 58, 10, 54, 10], ['k', 58, 24, 54, 10], ['k', 58, 38, 54, 14], ['b', 58, 56, 22, 7]]],
  ];
  const ART = Object.fromEntries(ARTEN.map(([a, n, k, v]) => [a, { n, k, v }]));
  const vorschau = (v) => `<svg class="ed-tn" viewBox="0 0 120 72" aria-hidden="true">${v.map(([c, x, y, w, h]) => c === 'bild' ? `<path class="bl" d="M${x + 12} ${y + h - 12}l${w * 0.22} ${-h * 0.3} ${w * 0.16} ${h * 0.16} ${w * 0.12} ${-h * 0.1} ${w * 0.16} ${h * 0.24}"/><circle class="bl" cx="${x + w * 0.32}" cy="${y + h * 0.32}" r="3.5"/>` : c === 'bildf' ? `<rect class="bf" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>` : `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${c === 'k' ? 5 : c === 'l' ? 0 : Math.min(h, w) / 2}"/>`).join('')}</svg>`;
  // Hintergrund je Abschnitt wie basis.js: Ausgangsstand = wie gebaut (f), sonst Wechsel hell/Fläche, nach eigenem Hintergrund wieder hell, feste Wahl (st.bg) zählt mit
  const EIG = new Set(START.bsEigen || []);
  const bgFolge = (S, M, ids, neu) => {
    const info = Object.fromEntries(S.m.map((m) => [m.id, m])), st = M.st, w = st.bg || {};
    const std = !st.neu.some((b) => st.an.includes(b.id)) && JSON.stringify(st.o) === JSON.stringify(M.std.o) && [...st.an].sort().join() === [...M.std.an].sort().join();
    let k = 0; const r = {};
    ids.forEach((id) => {
      if (neu[id] ? EIG.has(neu[id].art) : (info[id] || {}).e) { r[id] = 'e'; k = 0; return; }
      const fl = w[id] === 'f' ? true : w[id] === 'h' ? false : std ? !!(info[id] || {}).f : k % 2 === 1;
      if (!std) k = fl ? 0 : 1;
      r[id] = fl ? 'f' : 'h';
    });
    return r;
  };
  const modSichern = (id, st) => { try { localStorage.setItem('cloudvibe-module-' + schl(id), JSON.stringify(st)); } catch (e) {} };

  const EXTRA = {
    bausteine() {
      /* Ablauf (Leon 14.12.2026: „erst die Seite auswählen, dann das Modul und es dann korrekt in der Reihenfolge platzieren“):
         1 Seite wählen (nach Bereichen) · 2 Baustein aus der Bibliothek wählen · 3 Platz in der Reihenfolge anklicken.
         Je Abschnitt zeigt ein Farbfeld den Hintergrund (hell, Fläche, eigener), gerechnet wie basis.js (Wechsel nach jedem Einfügen neu). */
      const schritte = (n, seite) => `<ol class="ed-schritte">${[['Seite', seite], ['Baustein wählen'], ['Platz wählen']].map(([t, w], i) => `<li class="${i + 1 < n ? 'ok' : i + 1 === n ? 'akt' : ''}"><i>${i + 1}</i><span>${t}${w ? `: <b>${esc(w)}</b>` : ''}</span>${i === 0 && w ? '<button type="button" class="ed-reset" data-a="bsseiten">Andere Seite</button>' : ''}</li>`).join('')}</ol>`;
      const waehlbar = Object.keys(SEITEN).filter((id) => SEITEN[id].m.length > 0);
      if (!SEITEN[bsSeite]) {
        bsSeite = null; bsWahl = '';
        haupt.innerHTML = kopf('Bausteine je Seite', `${waehlbar.length} Seiten`, '', '') + schritte(1) +
          `<div class="ed-suche"><input type="search" id="edSuche" placeholder="Seite oder Bereich suchen" aria-label="Seite oder Bereich suchen"></div>
          <div class="ed-liste ed-gr" style="--sp:1.5fr 1fr 150px"><div class="ed-z ed-zk"><span>Seite</span><span>Abschnitte</span><span></span></div>` +
          gruppen(waehlbar).map((g) => grKopf(g, `${g.ids.length} ${g.ids.length === 1 ? 'Seite' : 'Seiten'}`) + g.ids.map((id) => { const s = SEITEN[id], M = modStand(id), n = s.m.filter((m) => !m.alt).length + M.st.neu.length; return `<div class="ed-z" data-gr="${g.k}" data-such="${esc((s.t + ' ' + g.n).toLowerCase())}"><b>${esc(s.t)}</b><span class="ed-leise">${n} ${n === 1 ? 'Abschnitt' : 'Abschnitte'}${M.st.neu.length ? ` · ${M.st.neu.length} neu` : ''}</span><span class="ed-akt ed-akt-s"><button type="button" class="btn zw ed-bearb" data-a="bsseite" data-s="${id}">Auswählen</button></span></div>`; }).join('')).join('') + '</div>';
        gruppenBinden(haupt, 'bausteine');
        return;
      }
      const S = SEITEN[bsSeite], M = modStand(bsSeite);
      // Links: Abschnitte der Seite mit sauberen Namen (Altvarianten ausgeblendet), dazu die hinzugefügten Bausteine (neu)
      const alt = new Set(S.m.filter((m) => m.alt).map((m) => m.id));
      const neu = Object.fromEntries(M.st.neu.map((b) => [b.id, b]));
      const nr = {}; M.st.neu.forEach((b) => { nr[b.art] = (nr[b.art] || 0) + 1; b._n = nr[b.art]; });
      const name = (id) => (neu[id] ? (ART[neu[id].art] || { n: 'Baustein' }).n + (nr[neu[id].art] > 1 ? ' ' + neu[id]._n : '') : (S.m.find((m) => m.id === id) || {}).n || id);
      const zeigbar = M.st.o.filter((x) => !alt.has(x));
      const an = zeigbar.filter((x) => M.st.an.includes(x)), aus = zeigbar.filter((x) => !M.st.an.includes(x) && !neu[x]);
      const bg = bgFolge(S, M, an, neu);
      const BGT = { h: 'Hintergrund hell', f: 'Hintergrund Fläche', e: 'eigener Hintergrund' };
      const runter = RUNTER;
      const bearbLink = (id) => `${esc(DATEI[bsSeite])}?bearbeiten=1&amp;vom=editor#${esc(id)}`;
      const platz = (i) => (bsWahl ? `<button type="button" class="ed-bs-platz" data-a="bsplatz" data-pos="${i}">${IC.plus}<span>${esc(ART[bsWahl].n)} hier einfügen</span></button>` : '');
      const zeile = (id, i) => platz(i) + `<div class="ed-z${neu[id] ? ' ed-bs-neu' : ''}" data-bs="${esc(id)}"><span class="ed-bs-n"><i>${i + 1}</i><em class="ed-bs-bg ${bg[id]}" title="${BGT[bg[id]]}"></em><b>${esc(name(id))}</b>${neu[id] ? '<em class="ed-bs-tag">neu</em>' : ''}</span><span class="ed-akt"><button type="button" data-a="bshoch" data-m="${esc(id)}" title="Nach oben"${i ? '' : ' disabled'}>${IC.hoch}</button><button type="button" data-a="bsrunter" data-m="${esc(id)}" title="Nach unten"${i < an.length - 1 ? '' : ' disabled'}>${runter}</button><a class="ed-akt-a" href="${bearbLink(id)}" title="Texte auf der Seite bearbeiten">${IC.stift}</a>${neu[id] ? `<button type="button" class="weg" data-a="bsweg" data-m="${esc(id)}" title="Baustein entfernen">${IC.weg}</button>` : `<button type="button" data-a="bsaus" data-m="${esc(id)}" title="Ausblenden">${IC.auge}</button>`}</span></div>`;
      haupt.innerHTML = kopf('Bausteine je Seite', `${an.length} auf der Seite`, '', DATEI[bsSeite]) + schritte(bsWahl ? 3 : 2, S.t) +
        `<div class="ed-bs${bsWahl ? ' platzieren' : ''}"><div class="ed-bs-links">
        ${bsWahl ? `<div class="ed-bs-wahl"><span><b>${esc(ART[bsWahl].n)}</b> gewählt: Platz in der Liste anklicken</span><button type="button" class="ed-reset" data-a="bsabbr">Abbrechen</button></div>` : ''}
        <h3 class="ed-h3">Auf der Seite</h3><div class="ed-liste ed-bs-l">${an.map(zeile).join('') + platz(an.length) || '<p class="ed-leer">Keine Abschnitte sichtbar.</p>'}</div>
        <p class="ed-bs-leg"><span><em class="ed-bs-bg h"></em>hell</span><span><em class="ed-bs-bg f"></em>Fläche</span><span><em class="ed-bs-bg e"></em>eigener Hintergrund</span></p>
        ${aus.length ? `<h3 class="ed-h3">Ausgeblendet</h3><div class="ed-liste ed-bs-l">${aus.map((id) => `<div class="ed-z aus" data-bs="${esc(id)}"><span class="ed-bs-n"><b>${esc(name(id))}</b></span><button type="button" class="btn zw ed-bearb" data-a="bsan" data-m="${esc(id)}">Zeigen</button></div>`).join('')}</div>` : ''}
        ${M.eigen ? '<p class="ed-fuss"><button type="button" class="ed-reset" data-a="bsreset">Ausgangsstand wiederherstellen</button></p>' : ''}</div>
        <section class="ed-bib" aria-label="Baustein-Bibliothek"><h3 class="ed-h3">Bibliothek</h3><div class="ed-bib-raster">${ARTEN.map(([a, n, k, v]) => `<button type="button" class="ed-bib-k${bsWahl === a ? ' gewaehlt' : ''}" data-a="bswahl" data-art="${a}" aria-pressed="${bsWahl === a}" aria-label="${esc(n)} wählen">${vorschau(v)}<b>${esc(n)}</b><small>${esc(k)}</small><span class="ed-bib-plus">${bsWahl === a ? 'Gewählt' : IC.plus + 'Wählen'}</span></button>`).join('')}</div></section></div>`;
      if (bsZuletzt) { const z = $(`[data-bs="${CSS.escape(bsZuletzt)}"]`, haupt); bsZuletzt = ''; if (z) { z.classList.add('blitz'); z.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
      else if (bsWahl) { const p = $('.ed-bs-wahl', haupt); if (p && innerWidth < 900) p.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    },
    seo() {
      if (seoForm) return seoFormular();
      const l = Object.entries(SEITEN);
      const note = (id) => { const c = seoCheck(id), ok = c.filter((x) => x[1]).length; return { ok, n: c.length, kl: ok === c.length ? 'gruen' : ok >= c.length * 0.7 ? 'gelb' : 'rot' }; };
      const alle = l.map(([id]) => note(id)), gut = alle.filter((x) => x.kl === 'gruen').length;
      haupt.innerHTML = kopf('SEO je Seite', `${gut} von ${l.length} Seiten ohne Hinweis`, '', '') +
        `<div class="ed-suche"><input type="search" id="edSuche" placeholder="Seite oder Bereich suchen" aria-label="Seite oder Bereich suchen"></div>
        <div class="ed-liste ed-gr" style="--sp:1.1fr 2fr 96px 120px 50px"><div class="ed-z ed-zk"><span>Seite</span><span>Titel in Google</span><span>Check</span><span>Suche</span><span></span></div>` +
        gruppen(l.map(([id]) => id)).map((g) => { return grKopf(g, `${g.ids.length} ${g.ids.length === 1 ? 'Seite' : 'Seiten'}`) + g.ids.map((id) => { const s = SEITEN[id], w = seoWert(id), c = alle[l.findIndex(([x]) => x === id)]; return `<div class="ed-z" data-gr="${g.k}" data-such="${esc((s.t + ' ' + g.n).toLowerCase())}"><b>${esc(s.t)}</b><span class="ed-leise ed-kurz">${esc(w.seo)}</span><span class="ed-ampel ${c.kl}">${c.ok} von ${c.n}</span><span class="ed-leise">${w.ni ? 'nicht in Google' : 'in Google'}</span><span class="ed-akt"><button type="button" data-a="seobearb" data-s="${id}" title="Bearbeiten">${IC.stift}</button></span></div>`; }).join(''); }).join('') + '</div>' + fuss('seo');
      gruppenBinden(haupt, 'seo');
    },
    bilder() {
      const zeilen = [];
      Object.entries(SEITEN).forEach(([id, s]) => (s.bilder || []).forEach((b, i) => zeilen.push({ id, i, seite: s.t, art: b.t, datei: b.s, orig: b.a, wert: ((D.alt[id] || {})[i] ?? b.a) })));
      D.team.forEach((p, i) => { if (p.foto) zeilen.push({ id: 'team', team: i, seite: 'Team', art: 'Foto', datei: p.name, orig: '', wert: p.alt || '', auto: `${p.name}, ${p.rolle}`, foto: p.foto }); });
      const bGr = gruppen([...new Set(zeilen.map((z) => z.id))]).map((g) => ({ ...g, z: zeilen.map((z, k) => [z, k]).filter(([z]) => g.ids.includes(z.id)) }));
      const fehlt = zeilen.filter((z) => !z.wert && !z.auto).length;
      haupt.innerHTML = kopf('Bilder und Alt-Texte', zeilen.length ? `${zeilen.length} Bilder${fehlt ? `, ${fehlt} ohne Beschreibung` : ', alle beschrieben'}` : 'keine Bilder', '', '') +
        `<form id="edBilder" novalidate><div class="ed-liste ed-bilder ed-gr" style="--sp:150px 64px 1fr 120px"><div class="ed-z ed-zk"><span>Seite</span><span>Bild</span><span>Beschreibung für Google und Screenreader</span><span></span></div>` +
        (bGr.map((g) => { const f = g.z.filter(([z]) => !z.wert && !z.auto).length; return grKopf(g, `${g.z.length} ${g.z.length === 1 ? 'Bild' : 'Bilder'}${f ? ` · <em class="ed-rot">${f} ohne Beschreibung</em>` : ''}`) + g.z.map(([z, k]) => `<div class="ed-z" data-gr="${g.k}"><b>${esc(z.seite)}</b><span class="ed-bild-v${z.foto ? ' mit' : ''}"${z.foto ? ` style="background-image:url(${z.foto})"` : ''} title="${esc(z.datei || z.art)}">${z.foto ? '' : esc(z.art)}</span>${z.id === 'team' ? `<span class="ed-leise">${esc(z.wert || z.auto)} <a href="#team">Im Team bearbeiten</a></span>` : `<input type="text" aria-label="Beschreibung Bild ${k + 1}" data-k="${k}" value="${esc(z.wert)}" placeholder="${esc(z.auto || 'Was ist zu sehen?')}">`}<span class="ed-ampel ${z.wert ? 'gruen' : z.auto ? 'gelb' : 'rot'}">${z.wert ? 'beschrieben' : z.auto ? 'automatisch' : 'fehlt'}</span></div>`).join(''); }).join('') || '<p class="ed-leer">Noch keine Bilder auf der Website.</p>') +
        `</div>${zeilen.length ? '<div class="ed-fb ed-fb-l"><button class="btn" type="submit">Speichern</button></div>' : ''}</form>` + fuss('alt');
      const f = $('#edBilder');
      // offen: Hauptseiten und jede Gruppe, in der eine Beschreibung fehlt
      if (!GR_AUF.bilder) GR_AUF.bilder = new Set(['haupt'].concat(bGr.filter((g) => g.z.some(([z]) => !z.wert && !z.auto)).map((g) => g.k)));
      gruppenBinden(f, 'bilder');
      f.onsubmit = (e) => {
        e.preventDefault();
        const alt = {}; let team = false;
        $$('input[data-k]', f).forEach((x) => {
          const z = zeilen[+x.dataset.k], v = x.value.trim();
          if (z.team !== undefined) { if ((D.team[z.team].alt || '') !== v) { D.team[z.team].alt = v; team = true; } return; }
          if (v !== z.orig) (alt[z.id] = alt[z.id] || {})[z.i] = v;
        });
        const anders = [...new Set(Object.keys(alt).concat(Object.keys(D.alt || {})))].filter((id) => JSON.stringify(alt[id] || {}) !== JSON.stringify((D.alt || {})[id] || {}));
        D.alt = alt; sichern('alt', anders.length ? 'Beschreibung geändert: ' + anders.map((id) => (SEITEN[id] || {}).t || id).join(', ') : null); if (team) sichern('team', 'Bildbeschreibung geändert');
        toast('Gespeichert'); zeige();
      };
      f.addEventListener('input', (e) => { const x = e.target.closest('input[data-k]'); if (!x) return; const st = x.nextElementSibling, z = zeilen[+x.dataset.k]; const v = x.value.trim(); st.className = 'ed-ampel ' + (v ? 'gruen' : z.auto ? 'gelb' : 'rot'); st.textContent = v ? 'beschrieben' : z.auto ? 'automatisch' : 'fehlt'; });
    },
    social() {
      const s = D.social, N = [['linkedin', 'LinkedIn'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube']];
      haupt.innerHTML = kopf('Social Media', `${N.filter(([k]) => s[k]).length} verlinkt`, '', Z.startseite) +
        `<form class="ed-form ed-form-k" id="edSocial" novalidate><div class="ed-felder">${N.map(([k, t]) => `<div class="ed-feld voll"><label for="ed-${k}">${t}</label><input id="ed-${k}" data-f="${k}" type="url" placeholder="https://www.${k}.com/…" value="${esc(s[k])}"></div>`).join('')}</div><div class="ed-fb"><button class="btn" type="submit">Speichern</button></div></form>` + fuss('social');
      $('#edSocial').onsubmit = (e) => {
        e.preventDefault();
        const neu = Object.fromEntries($$('[data-f]', e.target).map((x) => [x.dataset.f, x.value.trim()]));
        const falsch = Object.entries(neu).find(([, v]) => v && !/^https:\/\/[^\s.]+\.[^\s]+$/.test(v));
        if (falsch) { const x = $(`[data-f="${falsch[0]}"]`, e.target); x.closest('.ed-feld').classList.add('fehlt'); x.focus(); toast('Adresse bitte mit https:// beginnen'); return; }
        const was = wasNeu(D.social, neu, N); D.social = neu; sichern('social', was); toast('Gespeichert'); zeige();
      };
    },
    shops() {
      // Leon 16.12.2026: zwei Adressen (Neukunden, Wechsler), speisen die Knöpfe auf Gesundheitswesen und Telematikinfrastruktur
      const s = D.shops, N = [['neu', 'Neukunden-Shop', 'Neu in der TI'], ['wechsler', 'Wechsler-Shop', 'Schon angebunden']];
      haupt.innerHTML = kopf('Telekonnekt-Shops', `${N.filter(([k]) => s[k]).length} verlinkt`, '', DATEI.gesundheitswesen ? DATEI.gesundheitswesen + '#shop' : '') +
        `<form class="ed-form ed-form-k" id="edShops" novalidate><div class="ed-felder">${N.map(([k, t, knopf]) => `<div class="ed-feld voll"><label for="ed-shop-${k}">${t}</label><input id="ed-shop-${k}" data-f="${k}" type="url" placeholder="https://direkt.telekonnekt.de/…" value="${esc(s[k])}"><small class="ed-shop-wo"><span>Knopf „${knopf}“ auf Gesundheitswesen und Telematikinfrastruktur</span>${s[k] ? `<a class="ed-reset" href="${esc(s[k])}" target="_blank" rel="noopener">Link testen ↗</a>` : ''}</small></div>`).join('')}</div>
        <p class="ed-leise ed-shop-hinweis">Ein leeres Feld blendet den Shop auf beiden Seiten aus. Nur Adressen, die mit https:// beginnen.</p>
        <div class="ed-fb"><button class="btn" type="submit">Speichern</button></div></form>` + fuss('shops');
      $('#edShops').onsubmit = (e) => {
        e.preventDefault();
        const neu = Object.fromEntries($$('[data-f]', e.target).map((x) => [x.dataset.f, x.value.trim()]));
        const falsch = Object.entries(neu).find(([, v]) => v && !/^https:\/\/[^\s.]+\.[^\s]+$/.test(v));
        if (falsch) { const x = $(`[data-f="${falsch[0]}"]`, e.target); x.closest('.ed-feld').classList.add('fehlt'); x.focus(); toast('Adresse bitte mit https:// beginnen'); return; }
        const was = wasNeu(D.shops, neu, N); D.shops = neu; sichern('shops', was); toast('Gespeichert'); zeige();
      };
    },
    werbung() {
      // Leon 14.12.2026 (Chat 26): Meta-Pixel, Google-Tag, GTM; neue Cookie-Kategorie Marketing; Consent Mode v2 (basis.js)
      const w = D.werbung;
      const T = [
        ['ga', 'Google Analytics', 'G-XXXXXXXXXX', ['Statistik'], /^G-[A-Z0-9]{4,}$/],
        ['ads', 'Google Ads', 'AW-XXXXXXXXX', ['Marketing'], /^AW-\d{6,}$/],
        ['gtm', 'Google Tag Manager', 'GTM-XXXXXXX', ['Statistik', 'Marketing'], /^GTM-[A-Z0-9]{4,}$/],
        ['meta', 'Meta-Pixel (Facebook, Instagram)', '15 bis 16 Ziffern', ['Marketing'], /^\d{15,16}$/],
      ];
      const aktiv = T.filter(([k]) => w[k]);
      haupt.innerHTML = kopf('Werbung und Statistik', aktiv.length ? `${aktiv.length} eingebunden` : 'nichts eingebunden', '', Z.startseite) +
        `<form class="ed-form ed-form-k" id="edWerbung" novalidate><div class="ed-felder">${T.map(([k, t, ph, z]) => `<div class="ed-feld voll"><label for="ed-w-${k}">${t} <span class="ed-zust" title="Lädt erst nach Zustimmung in der Cookie-Abfrage">nach Zustimmung zu ${z.join(' oder ')}</span></label><input id="ed-w-${k}" data-f="${k}" type="text" placeholder="${ph}" value="${esc(w[k])}" autocomplete="off" spellcheck="false"></div>`).join('')}</div>
        <div class="ed-fb"><button class="btn" type="submit">Speichern</button><span class="ed-ampel gruen ed-cm">Consent Mode v2 aktiv</span></div></form>` + fuss('werbung');
      $('#edWerbung').onsubmit = (e) => {
        e.preventDefault();
        const neu = {}; let falsch = null;
        T.forEach(([k, t, ph, z, re]) => { const x = $(`[data-f="${k}"]`, e.target), v = x.value.trim().replace(/\s/g, '').toUpperCase(); x.value = v; neu[k] = v; if (v && !re.test(v) && !falsch) falsch = [x, `${t}: bitte im Format ${ph}`]; });
        if (falsch) { falsch[0].closest('.ed-feld').classList.add('fehlt'); falsch[0].focus(); toast(falsch[1]); return; }
        const was = wasNeu(w, neu, T); D.werbung = neu; sichern('werbung', was); toast('Gespeichert'); zeige();
      };
    },
    protokoll() {
      // Leon 15.12.2026: nachvollziehen, wer wann was geändert hat. Filter nach Bereich und Suche, Export als CSV.
      const l = pLese();
      const bereiche = [...new Set(l.map((x) => x.b))].sort();
      const zeit = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
      haupt.innerHTML = kopf('Änderungsprotokoll', `${l.length} ${l.length === 1 ? 'Eintrag' : 'Einträge'}`, '', '') +
        `<p class="ed-leise ed-prot-l">Jede gespeicherte Änderung im Editor mit Zeitpunkt, Person und Bereich, die neueste oben.</p>
        <div class="ed-prot-f"><div class="ed-suche"><input type="search" id="edPSuche" placeholder="Im Protokoll suchen" aria-label="Im Protokoll suchen"></div>
        <label class="ed-wahl-s"><span class="ed-lab">Bereich</span><select id="edPBer"><option value="">Alle Bereiche</option>${bereiche.map((b) => `<option>${esc(b)}</option>`).join('')}</select></label>
        ${l.length ? '<button type="button" class="btn zw" id="edPCsv">Als CSV herunterladen</button>' : ''}</div>` +
        (l.length ? `<div class="ed-liste ed-prot" style="--sp:150px 110px 190px 1fr"><div class="ed-z ed-zk"><span>Zeitpunkt</span><span>Wer</span><span>Bereich</span><span>Was</span></div>${l.map((x) => `<div class="ed-z" data-b="${esc(x.b)}" data-such="${esc((x.b + ' ' + x.was + ' ' + x.wer).toLowerCase())}"><span class="ed-mono">${esc(zeit(x.z))}</span><span>${esc(x.wer)}</span><span>${esc(x.b)}</span><span>${esc(x.was)}</span></div>`).join('')}</div><p class="ed-leer" id="edPLeer" hidden>Keine Einträge zu diesem Filter.</p>`
          : '<div class="ed-leer">Noch keine Änderungen. Sobald im Editor etwas gespeichert wird, steht es hier.</div>');
      const filt = () => { const q = $('#edPSuche').value.trim().toLowerCase(), b = $('#edPBer').value; let n = 0; $$('.ed-prot .ed-z:not(.ed-zk)', haupt).forEach((z) => { const zeigen = (!b || z.dataset.b === b) && (!q || z.dataset.such.includes(q)); z.hidden = !zeigen; if (zeigen) n++; }); const leer = $('#edPLeer'); if (leer) leer.hidden = n > 0; };
      $('#edPSuche').oninput = filt; $('#edPBer').onchange = filt;
      const csv = $('#edPCsv'); if (csv) csv.onclick = () => {
        const q = (t) => '"' + String(t).replace(/"/g, '""') + '"';
        const text = '﻿' + [['Zeitpunkt', 'Wer', 'Bereich', 'Was']].concat(l.map((x) => [zeit(x.z), x.wer, x.b, x.was])).map((r) => r.map(q).join(';')).join('\r\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = `cloudvibe-aenderungsprotokoll-${heuteIso}.csv`; a.click();
      };
    },
    dateien() {
      /* Fernwartung (Leon 14.12.2026: „ja dann bitte so umstellen“): Adresse fest wie auf der alten cloudvibe.de (START.fwPfad, seiten.json „fernwartung“),
         damit alte Lesezeichen und Verknüpfungen weiter laufen. Kein Adressfeld mehr: „Datei ersetzen“ tauscht nur die Datei hinter derselben Adresse, dazu Version und Stand. */
      // Leon 15.12.2026: Fernwartung wahlweise Datei ODER Link (z. B. RustDesk vom eigenen Server); Dokumente (PDF) mit fester Adresse
      if (!Array.isArray(D.dateien.dok)) D.dateien.dok = kopie(STANDARD.dateien.dok);
      STANDARD.dateien.dok.forEach((s) => { if (!D.dateien.dok.some((x) => x.k === s.k)) D.dateien.dok.unshift(kopie(s)); });
      /* Fernwartungs-Programme (Leon 15.12.2026, Vorlage sichtpruefung/Fernwartung/vorlage_leon.png): volle Breite über den Dokumenten.
         Links die Programme (System, Prozessor, Datei oder Link), Hochladen und Ziehfläche; rechts „Wer bekommt welche Datei?“ aus derselben Regel wie die Website (CV_INHALT.fwWahl). */
      if (!Array.isArray(D.dateien.prog)) D.dateien.prog = I.fwListe({ dateien: D.dateien });
      delete D.dateien.fw;
      const P = D.dateien.prog, pfad = START.fwPfad || '/fernwartung/cloudvibe-quicksupport.exe';
      const kb = (daten) => Math.max(1, Math.round(daten.length * 0.75 / 1024)) + ' KB';
      const dokPfad = (x) => '/dokumente/' + x.datei;
      const SYS = { win: 'Windows', mac: 'macOS', linux: 'Linux' };
      const CPU = { win: [['x64', '64-Bit (x64)'], ['x86', '32-Bit (x86), läuft auf jedem Windows'], ['arm64', 'ARM (arm64)'], ['alle', 'jeder Prozessor']],
        mac: [['arm64', 'Apple Silicon (arm64)'], ['x64', 'Intel (x64)'], ['alle', 'jeder Prozessor']],
        linux: [['x64', '64-Bit (x64)'], ['arm64', 'ARM (arm64)'], ['alle', 'jeder Prozessor']] };
      const ENDUNG = [[/\.(exe|msi)$/i, 'win'], [/\.(dmg|pkg)$/i, 'mac'], [/\.(deb|rpm|appimage)$/i, 'linux']];
      const sysVon = (n) => (ENDUNG.find(([r]) => r.test(n)) || [])[1];
      const cpuVon = (n, s) => (/arm64|aarch64/i.test(n) ? 'arm64' : /x86_64|amd64|x64|win64/i.test(n) ? 'x64' : /x86|i386|i686|win32|32bit/i.test(n) ? (s === 'win' ? 'x86' : 'alle') : s === 'win' ? 'x64' : 'alle');
      const winZahl = P.filter((e) => e.sys === 'win').length;
      const TAB = [['Windows, 64-Bit', 'win', 'x64'], ['Windows, 32-Bit', 'win', 'x86'], ['Windows auf ARM', 'win', 'arm64'], ['Mac mit Apple Silicon (Chrome, Edge)', 'mac', 'arm64'], ['Mac mit Intel (Chrome, Edge)', 'mac', 'x64'],
        ['Mac in Safari oder Firefox (sie nennen den Prozessor nicht)', 'mac', ''], ['Linux, 64-Bit', 'linux', 'x64'], ['Linux auf ARM', 'linux', 'arm64'], ['Handy oder Tablet', 'mobil', '']];
      const pName = (e) => (e.art === 'link' ? e.link.replace(/^https:\/\//, '') : e.name);
      const progZ = (e, i) => `<div class="ed-fwp-z" data-i="${i}">
          <b class="ed-fwp-sys">${SYS[e.sys]}</b>
          <select class="ed-fwp-cpu" data-a="cpu" data-i="${i}" aria-label="Prozessor für ${esc(pName(e))}">${CPU[e.sys].map(([k, t]) => `<option value="${k}"${e.cpu === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
          <span class="ed-fwp-n"><span class="ed-mono">${esc(pName(e))}</span><small>${e.art === 'link' ? 'Link' : e.daten ? kb(e.daten) + (e.datum ? ' · ' + esc(datKurz(e.datum)) : '') : e.start ? 'von der Website mitgebracht' : ''}</small></span>
          <span class="ed-fwp-a">${e.art === 'link' ? `<a class="ed-reset" href="${esc(e.link)}" target="_blank" rel="noopener">Link testen</a><button type="button" class="ed-reset" data-a="linkneu" data-i="${i}">Link ändern</button>`
            : `${e.daten ? `<a class="ed-reset" href="${esc(e.daten)}" download="${esc(e.name)}">Herunterladen</a>` : e.start ? `<a class="ed-reset" href="#" data-a="mitgebracht">Herunterladen</a>` : ''}<label class="ed-reset ed-fwp-ers">Ersetzen<input type="file" data-ers="${i}" accept=".exe,.msi,.dmg,.pkg,.deb,.rpm,.AppImage" hidden></label>`}
            ${P.length > 1 ? `<button type="button" class="ed-fwp-pf" data-a="hoch" data-i="${i}" title="Nach oben"${i ? '' : ' disabled'}>${IC.hoch}</button>` : ''}
            ${e.sys === 'win' && winZahl < 2 ? '' : `<button type="button" class="ed-reset ed-fwp-weg" data-a="weg" data-i="${i}">Entfernen</button>`}</span></div>`;
      const linkForm = (e, i) => `<div class="ed-fwp-link" id="edFwLink" data-i="${i == null ? '' : i}"><h4 class="ed-fwp-h4">${i == null ? 'Link eintragen' : 'Link ändern'}</h4>
          <div class="ed-felder"><div class="ed-feld"><label for="ed-fwl-sys">System</label><select id="ed-fwl-sys">${Object.entries(SYS).map(([k, t]) => `<option value="${k}"${(e.sys || 'win') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
          <div class="ed-feld"><label for="ed-fwl-cpu">Prozessor</label><select id="ed-fwl-cpu">${CPU[e.sys || 'win'].map(([k, t]) => `<option value="${k}"${(e.cpu || 'x64') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
          ${feld('fwlink', 'Link zum Programm (https://…)', 'url', e.link || '', 'voll')}</div>
          <p class="ed-leise ed-dat-l">Zum Beispiel der Download von eurem RustDesk-Server. Die Knöpfe zeigen dann direkt auf diesen Link.</p>
          <div class="ed-fb"><button type="button" class="btn" data-a="linkok">Link speichern</button><button type="button" class="ed-reset" data-a="linkab">Abbrechen</button></div></div>`;
      haupt.innerHTML = kopf('Dateien', '', '', Z.support) + `<div class="ed-dat-raster">
        <section class="ed-form ed-fwp" id="edDatei"><h3 class="ed-h3 ed-h3-f">Fernwartungs-Programme</h3>
        <p class="ed-leise ed-dat-l">Die Programme hinter „Fernwartung“ in der Kopfleiste, auf der Support-Seite und im Kundenportal. Die Website erkennt das System des Besuchers und gibt ihm das passende; passt keins, bittet ein Hinweis um einen Anruf.</p>
        <div class="ed-fwp-raster"><div class="ed-fwp-links">
          <div class="ed-fwp-l">${P.map(progZ).join('')}</div>
          <div id="edFwLinkOrt"></div>
          <div class="ed-fwp-drop" id="edFwDrop"><div class="ed-fb"><label class="btn">${IC.hoch}Programm hochladen<input type="file" id="edFwNeu" accept=".exe,.msi,.dmg,.pkg,.deb,.rpm,.AppImage" multiple hidden></label><button type="button" class="ed-reset" data-a="linkneu">Link eintragen</button></div>
          <p class="ed-leise">oder Dateien hierher ziehen: .exe und .msi (Windows), .dmg und .pkg (macOS), .deb, .rpm und .AppImage (Linux), je höchstens 64 MB. Sie sind sofort gespeichert.</p></div>
          <div class="ed-feld"><span class="ed-lab">Feste Adresse für Windows (alte Lesezeichen)</span><span class="ed-fest ed-mono" id="edFwPfad">cloudvibe.de${esc(pfad)}</span></div>
        </div>
        <div class="ed-fwp-tab"><h4 class="ed-h3">Wer bekommt welche Datei?</h4>
          <div class="ed-fwp-t">${TAB.map(([t, s, c]) => { const e = I.fwWahl(P, s, c); return `<div><span>${t}</span><b${e ? '' : ' class="ed-fwp-keins"'}>${e ? esc(pName(e)) : 'keine Datei, der Hinweis bittet um einen Anruf'}</b></div>`; }).join('')}</div>
          <p class="ed-leise ed-fwp-regel">Wo der Browser das System nicht verrät, bekommt der Besucher das Programm für Windows mit 64-Bit. Gibt es für ein System mehrere passende Dateien, gilt die Reihenfolge der Liste.</p>
        </div></div>
        <p class="ed-leise ed-fwp-fuss">Besucher führen diese Programme auf ihrem Rechner aus. Lade nur Dateien hoch, die du selbst vom Hersteller bezogen hast. Wer sie wann hochgeladen hat, steht im Protokoll.</p></section>
        <section class="ed-form ed-form-k ed-dok"><div class="ed-dok-k"><h3 class="ed-h3 ed-h3-f">Dokumente (PDF)</h3><label class="btn zw">${IC.plus}PDF hinzufügen<input type="file" accept="application/pdf" id="edDokNeu" hidden></label></div>
        <p class="ed-leise ed-dat-l">Jedes PDF bekommt eine feste Adresse. Ersetzt du die Datei, bleiben alle Links gültig. Eigene PDFs verlinkst du in „Seiten und Texte“ mit „Link kopieren“.</p>
        <div class="ed-dok-l">${D.dateien.dok.map((x, i) => `<div class="ed-dok-z${x.sichtbar === false ? ' aus' : ''}">
          <span class="ed-dok-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 3h7l4 4v14H7zM14 3v4h4"/></svg></span>
          <span class="ed-dok-t"><b>${esc(x.name)}</b><small class="ed-mono">cloudvibe.de${esc(dokPfad(x))}</small><small>${x.daten ? `${kb(x.daten)}${x.datum ? ' · ' + esc(datKurz(x.datum)) : ''}` : '<span class="ed-fehlt-t">Noch keine Datei</span>'}${x.wo ? ' · ' + esc(x.wo) : ''}</small></span>
          <span class="ed-dok-a"><label class="btn zw">${x.daten ? 'Ersetzen' : 'Hochladen'}<input type="file" accept="application/pdf" data-dok="${i}" hidden></label>
          <button type="button" class="ed-reset" data-a="dokkopie" data-i="${i}">Link kopieren</button>
          ${x.daten ? `<a class="ed-reset" href="${esc(x.daten)}" target="_blank" rel="noopener">Ansehen</a>` : ''}
          <button type="button" class="ed-sch${x.sichtbar !== false ? ' an' : ''}" data-a="doksicht" data-i="${i}" aria-pressed="${x.sichtbar !== false}" aria-label="Auf der Website zeigen"><i></i></button>
          ${x.fest ? '' : `<button type="button" class="ed-reset" data-a="dokweg" data-i="${i}">Entfernen</button>`}</span></div>`).join('')}</div></section></div>` + fuss('dateien');
      const frm = $('#edDatei');
      // Mockup: Speicher im Browser, daher 1,5 MB statt der live geltenden 64 MB
      const lade = (d, fertig) => { if (d.size > 1.5 * 1024 * 1024) { toast('Im Mockup nur bis 1,5 MB'); return; } const r = new FileReader(); r.onload = () => fertig(r.result); r.readAsDataURL(d); };
      const fwSichern = (was, t) => { sichern('dateien', 'Fernwartung: ' + was); toast(t); zeige(); };
      const neueDateien = (liste) => {
        const ok = [...liste].filter((d) => sysVon(d.name));
        if (!ok.length) { toast('Nur .exe, .msi, .dmg, .pkg, .deb, .rpm oder .AppImage'); return; }
        ok.forEach((d) => lade(d, (daten) => {
          const sys = sysVon(d.name);
          P.push({ sys, cpu: cpuVon(d.name, sys), art: 'datei', name: d.name, daten, link: '', datum: heuteIso });
          fwSichern(`Programm hochgeladen (${SYS[sys]}, ${d.name})`, 'Programm gespeichert');
        }));
      };
      $('#edFwNeu').onchange = (e) => neueDateien(e.target.files);
      const drop = $('#edFwDrop');
      ['dragenter', 'dragover'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.add('ziel'); }));
      ['dragleave', 'drop'].forEach((n) => drop.addEventListener(n, () => drop.classList.remove('ziel')));
      drop.addEventListener('drop', (e) => { e.preventDefault(); neueDateien(e.dataTransfer.files); });
      $$('input[data-ers]', frm).forEach((inp) => (inp.onchange = (e) => {
        const d = e.target.files[0]; if (!d) return; const x = P[+inp.dataset.ers];
        if (sysVon(d.name) !== x.sys) { toast(`Für ${SYS[x.sys]} bitte eine passende Datei wählen`); return; }
        lade(d, (daten) => { Object.assign(x, { art: 'datei', name: x.start ? x.name : d.name, daten, datum: heuteIso, link: '' }); fwSichern(`Datei ersetzt (${SYS[x.sys]}, ${d.name})`, 'Datei ersetzt'); });
      }));
      const linkZeigen = (i) => {
        const ort = $('#edFwLinkOrt'); ort.innerHTML = linkForm(i == null ? {} : P[i], i);
        const s = $('#ed-fwl-sys'), c = $('#ed-fwl-cpu');
        s.onchange = () => { c.innerHTML = CPU[s.value].map(([k, t]) => `<option value="${k}">${t}</option>`).join(''); };
        $('#ed-fwlink').focus();
      };
      frm.onclick = (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        const i = b.dataset.i === undefined || b.dataset.i === '' ? null : +b.dataset.i, x = i == null ? null : P[i];
        const a = b.dataset.a;
        if (a === 'mitgebracht') { e.preventDefault(); toast('Im Mockup liegt die mitgebrachte Datei nicht bei'); }
        if (a === 'linkneu') linkZeigen(i);
        if (a === 'linkab') $('#edFwLinkOrt').innerHTML = '';
        if (a === 'linkok') {
          const box = $('#edFwLink'), j = box.dataset.i === '' ? null : +box.dataset.i, url = $('#ed-fwlink').value.trim();
          if (!/^https:\/\/\S+$/.test(url)) { $('#ed-fwlink').closest('.ed-feld').classList.add('fehlt'); toast('Bitte einen Link mit https:// eintragen'); return; }
          const w = { sys: $('#ed-fwl-sys').value, cpu: $('#ed-fwl-cpu').value, art: 'link', link: url, daten: '', datum: heuteIso };
          if (j == null) P.push(Object.assign({ name: '' }, w)); else Object.assign(P[j], w);
          fwSichern(`Link ${j == null ? 'eingetragen' : 'geändert'} (${SYS[w.sys]})`, 'Link gespeichert');
        }
        if (a === 'hoch' && i) { P.splice(i - 1, 0, P.splice(i, 1)[0]); fwSichern('Reihenfolge geändert', 'Verschoben'); }
        if (a === 'weg' && confirm(`„${pName(x)}“ entfernen? Besucher mit ${SYS[x.sys]} bekommen dann eine andere Datei oder den Hinweis.`)) { P.splice(i, 1); fwSichern(`Programm entfernt (${SYS[x.sys]}, ${pName(x)})`, 'Entfernt'); }
      };
      frm.onchange = (e) => {
        const s = e.target.closest('select[data-a="cpu"]'); if (!s) return; const x = P[+s.dataset.i];
        x.cpu = s.value; fwSichern(`Prozessor geändert (${SYS[x.sys]}, ${pName(x)}: ${s.selectedOptions[0].textContent})`, 'Gespeichert');
      };
      $('#edDokNeu').onchange = (e) => {
        const d = e.target.files[0]; if (!d) return;
        const name = d.name.replace(/\.pdf$/i, '');
        let slug = name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'dokument';
        while (D.dateien.dok.some((x) => x.datei === slug + '.pdf')) slug += '-2';
        lade(d, (daten) => { D.dateien.dok.push({ k: slug, name, datei: slug + '.pdf', daten, datum: heuteIso, sichtbar: true }); sichern('dateien', 'Dokument hinzugefügt: ' + name); toast('PDF hinzugefügt'); zeige(); });
      };
      $$('input[data-dok]', haupt).forEach((inp) => (inp.onchange = (e) => {
        const d = e.target.files[0]; if (!d) return; const x = D.dateien.dok[+inp.dataset.dok];
        lade(d, (daten) => { Object.assign(x, { daten, datum: heuteIso }); sichern('dateien', 'Dokument ersetzt: ' + x.name); toast('PDF gespeichert'); zeige(); });
      }));
      haupt.querySelector('.ed-dok-l').onclick = (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return; const x = D.dateien.dok[+b.dataset.i];
        if (b.dataset.a === 'dokkopie') { const u = 'https://cloudvibe.de' + dokPfad(x); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Link kopiert'), () => toast(u)); }
        if (b.dataset.a === 'doksicht') { x.sichtbar = x.sichtbar === false; sichern('dateien', `Dokument ${x.sichtbar ? 'eingeblendet' : 'ausgeblendet'}: ${x.name}`); zeige(); }
        if (b.dataset.a === 'dokweg' && confirm(`„${x.name}“ entfernen? Links darauf funktionieren dann nicht mehr.`)) { D.dateien.dok.splice(+b.dataset.i, 1); sichern('dateien', 'Dokument entfernt: ' + x.name); toast('Entfernt'); zeige(); }
      };
    },
    recht() {
      const T = [['impressum', 'Impressum'], ['datenschutz', 'Datenschutz'], ['agb', 'AGB']];
      const AUS = { impressum: 'Büro, Firmensitz und Support-Nummer', datenschutz: 'Firmensitz (verantwortliche Stelle), Büro (Datenschutzbeauftragter) und Support-Nummer', agb: 'Service-Zeiten (§ 8) und Büroanschrift (§ 10)' }; // Leon 16.12.2026: Kollegen sollen sehen, was von selbst mitzieht
      haupt.innerHTML = kopf('Rechtliches', '', '', Z.recht) + `<div class="ed-recht">${T.map(([k, t]) => { const r = D.recht[k]; return `<section class="ed-form ed-rk"><div class="ed-rk-k"><h3 class="ed-h3 ed-h3-f">${t}</h3><a class="btn zw ed-bearb" href="${esc(Z[k] || Z.recht)}?bearbeiten=1&amp;vom=editor#${k}">Text bearbeiten</a></div>
        <p class="ed-wo">${AUS[k]} kommen aus <a href="#kontakt">Kontakt und Zeiten</a> und ändern sich dort mit.${k === 'agb' ? ' Danach hier einen neuen Stand festlegen.' : ''}</p>
        <div class="ed-felder"><div class="ed-feld"><label for="ed-st-${k}">Stand</label><input id="ed-st-${k}" type="date" data-k="${k}" value="${esc(r.stand)}"></div><div class="ed-feld"><label for="ed-no-${k}">Notiz zur Fassung</label><input id="ed-no-${k}" type="text" data-n="${k}" placeholder="z. B. Newsletter ergänzt"></div></div>
        <div class="ed-fb"><label class="ed-rk-neu"><input type="checkbox" data-nf="${k}"${r.stand ? '' : ' disabled'}> Neue Fassung: bisherigen Stand unter „Frühere Fassungen“ aufheben</label><button type="button" class="btn" data-a="rspeichern" data-k="${k}">Speichern</button></div>
        ${r.fassungen.length ? `<div class="ed-fass"><span class="ed-lab">Frühere Fassungen</span><p class="ed-wo">Stehen vorerst nur hier. Auf der Website erscheinen sie erst mit der Anbindung an Odoo.</p>${r.fassungen.map((x) => `<div><b>${esc(datKurz(x.stand))}</b><span class="ed-leise">${esc(x.notiz || '')}</span></div>`).join('')}</div>` : ''}</section>`; }).join('')}</div>` + fuss('recht');
    },
  };
  /* ---- SEO: wirksame Werte und Check (Grundlage: Generator editorSeiten() in bauen.mjs) ---- */
  function seoWert(id) {
    const S = SEITEN[id];
    return Object.assign({ seo: S.seo || 'cloudvibe · ' + S.t, b: S.b, ni: S.ni, bild: '', fokus: '' }, D.seo[id] || {});
  }
  function seoCheck(id, w = seoWert(id)) {
    const S = SEITEN[id], k = (s) => String(s || '').toLowerCase();
    const titel = Object.keys(SEITEN).filter((x) => x !== id && k(seoWert(x).seo) === k(w.seo)).map((x) => SEITEN[x].t);
    const bilder = (S.bilder || []).map((b, i) => (D.alt[id] || {})[i] ?? b.a);
    const ohne = bilder.filter((a) => !String(a).trim()).length;
    const c = [
      ['Titel 30 bis 60 Zeichen', w.seo.length >= 30 && w.seo.length <= 60, `jetzt ${w.seo.length}`],
      ['Beschreibung 70 bis 155 Zeichen', w.b.length >= 70 && w.b.length <= 155, `jetzt ${w.b.length}`],
      ['Genau eine Hauptüberschrift', S.h1 === 1, S.h1 ? `${S.h1} gefunden` : 'keine gefunden'],
      ['Titel nur auf dieser Seite', !titel.length, titel.length ? 'auch bei ' + titel.slice(0, 2).join(', ') : ''],
      ['Alle Bilder beschrieben', !ohne, bilder.length ? (ohne ? `${ohne} von ${bilder.length} ohne Beschreibung` : '') : 'keine Bilder'],
    ];
    const f = k(w.fokus).trim();
    if (!f) c.push(['Hauptbegriff festgelegt', false, 'z. B. „IT für Arztpraxen“']);
    else c.push(['Hauptbegriff im Titel', k(w.seo).includes(f), ''], ['Hauptbegriff in der Beschreibung', k(w.b).includes(f), ''], ['Hauptbegriff in der Hauptüberschrift', k(S.h1t).includes(f), S.h1t ? `„${S.h1t.slice(0, 50)}“` : ''], ['Hauptbegriff im Text', k(S.txt + ' ' + S.h2).includes(f), '']);
    return c;
  }
  function seoFormular() {
    const id = seoForm, S = SEITEN[id], w = seoWert(id);
    haupt.innerHTML = `<div class="ed-kopf"><h2><button type="button" class="ed-zur" data-a="seozur" aria-label="Zurück zur Liste">${IC.zur}</button>SEO: ${esc(S.t)}</h2></div>
      <form class="ed-form mit-vorschau" id="edSeo" novalidate><div class="ed-felder">
       <div class="ed-feld voll"><label for="ed-fokus">Hauptbegriff</label><input id="ed-fokus" data-f="fokus" type="text" value="${esc(w.fokus)}" placeholder="Wonach sollen Kunden diese Seite finden?"></div>
       <div class="ed-feld voll"><label for="ed-seo">Titel in Google <small class="ed-zahl" id="edZ1"></small></label><input id="ed-seo" data-f="seo" type="text" value="${esc(w.seo)}"></div>
       <div class="ed-feld voll"><label for="ed-b">Beschreibung <small class="ed-zahl" id="edZ2"></small></label><textarea id="ed-b" data-f="b" rows="3">${esc(w.b)}</textarea></div>
       <div class="ed-feld voll ed-feld-foto"><span class="ed-foto gross ed-og${w.bild ? ' mit' : ''}" id="edOgB"${w.bild ? ` style="background-image:url(${w.bild})"` : ''}></span><span class="ed-foto-k"><label class="btn zw">Vorschaubild wählen<input type="file" accept="image/*" id="edOg" hidden></label>${w.bild ? '<button type="button" class="ed-reset" id="edOgWeg">Bild entfernen</button>' : ''}</span></div>
       <div class="ed-feld voll ed-feld-sch"><button type="button" class="ed-sch${w.ni ? '' : ' an'}" id="edNi" aria-pressed="${!w.ni}"><i></i></button><span>In Google auffindbar</span></div>
      </div>
      <aside class="ed-vor"><span class="ed-lab">So erscheint es in Google</span><div class="ed-google"><small>cloudvibe.de${esc(S.pfad === '/' ? '' : S.pfad)}</small><b id="edGT"></b><p id="edGB"></p></div>
       <span class="ed-lab ed-lab-c" id="edCk"></span><ul class="ed-check" id="edCheck"></ul></aside>
      <div class="ed-fb"><button class="btn" type="submit">Speichern</button><button type="button" class="btn zw" data-a="seozur">Abbrechen</button></div></form>`;
    const f = $('#edSeo');
    const jetzt = () => Object.assign({}, w, { seo: $('#ed-seo').value.trim(), b: $('#ed-b').value.trim(), fokus: $('#ed-fokus').value.trim() });
    const neu = () => {
      const t = $('#ed-seo').value, b = $('#ed-b').value;
      $('#edZ1').textContent = t.length + '/60'; $('#edZ2').textContent = b.length + '/155';
      $('#edZ1').className = 'ed-zahl' + (t.length > 60 ? ' zuviel' : ''); $('#edZ2').className = 'ed-zahl' + (b.length > 155 ? ' zuviel' : '');
      $('#edGT').textContent = t.length > 60 ? t.slice(0, 58) + ' …' : t || S.t; $('#edGB').textContent = b.length > 155 ? b.slice(0, 152) + ' …' : b;
      const c = seoCheck(id, jetzt()), ok = c.filter((x) => x[1]).length;
      $('#edCk').textContent = `Check: ${ok} von ${c.length} erfüllt`;
      $('#edCheck').innerHTML = c.map(([t2, o, h]) => `<li class="${o ? 'ok' : 'nein'}"><i>${o ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '!'}</i><span>${t2}${h && !o ? `<small>${esc(h)}</small>` : ''}</span></li>`).join('');
    };
    f.addEventListener('input', neu); neu();
    $('#edNi').onclick = (e) => { const b = e.currentTarget; b.classList.toggle('an'); b.setAttribute('aria-pressed', b.classList.contains('an')); };
    $('#edOg').onchange = (e) => {
      const d = e.target.files[0]; if (!d) return;
      const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), W = 1200, H = 630, r = Math.max(W / img.width, H / img.height); c.width = W; c.height = H; c.getContext('2d').drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r); D.seo[id] = Object.assign({}, D.seo[id], jetzt(), { bild: c.toDataURL('image/jpeg', 0.75) }); sichern('seo', 'Vorschaubild gesetzt: ' + S.t); seoFormular(); };
      img.src = URL.createObjectURL(d);
    };
    const ow = $('#edOgWeg'); if (ow) ow.onclick = () => { D.seo[id] = Object.assign({}, D.seo[id], jetzt(), { bild: '' }); sichern('seo', 'Vorschaubild entfernt: ' + S.t); seoFormular(); };
    f.onsubmit = (e) => {
      e.preventDefault();
      const j = jetzt();
      if (!j.seo) { $('#ed-seo').closest('.ed-feld').classList.add('fehlt'); $('#ed-seo').focus(); return; }
      D.seo[id] = { seo: j.seo, b: j.b, fokus: j.fokus, ni: !$('#edNi').classList.contains('an'), bild: (D.seo[id] || {}).bild || '' };
      sichern('seo', 'Geändert: ' + ((SEITEN[id] || {}).t || id)); seoForm = null; toast('Gespeichert'); zeige();
    };
  }

  /* ---- Weiterleitungen: alte Adresse → neue Seite (301 beim Livegang) ---- */
  LISTEN.weiter = {
    titel: 'Weiterleitungen', neu: 'Weiterleitung hinzufügen', ziel: '',
    oben: () => (START.weiterWarum ? `<div class="ed-warum"><b>Warum nötig?</b><p>${esc(START.weiterWarum)}</p></div>` : ''), zusatz: () => `${D.weiter.filter((x) => x.sichtbar !== false).length} aktiv`,
    kopf: ['', 'Alte Adresse und warum', 'Neue Seite', 'Aktiv', ''], spalten: '28px 1.6fr 1.3fr 128px 116px',
    zeile: (x, i) => { const S = SEITEN[x.ziel]; return `<span></span><span class="ed-wl-alt"><b class="ed-kurz ed-mono">${esc(x.alt)}</b>${x.warum ? `<small class="ed-leise">${esc(x.warum)}</small>` : ''}</span><span class="ed-kurz">${S ? `${esc(S.t)} <a class="ed-leise ed-mono" href="${esc((DATEI[x.ziel] || '#') + (x.anker ? '#' + x.anker : ''))}" target="_blank" rel="noopener">${esc(S.pfad + (x.anker ? '#' + x.anker : ''))}</a>` : '<em class="ed-rot">Zielseite fehlt</em>'}</span>${schalter(x.sichtbar !== false, i).replace(/>sichtbar<|>versteckt</, x.sichtbar !== false ? '>aktiv<' : '>aus<')}`; },
    leer: () => ({ alt: '/', ziel: 'startseite', anker: '', hinweis: '', warum: '', sichtbar: true }),
    felder: [['alt', 'Alte Adresse (Pfad, z. B. /it-fuer-arztpraxen)', 'text', 'voll'], ['ziel', 'Neue Seite', 'seite', 'voll'], ['anker', 'Abschnitt auf der Seite (optional, z. B. lx-backup)', 'text', 'voll'], ['hinweis', 'Notiz (optional)', 'text', 'voll'], ['warum', 'Warum nötig (z. B. bei Google gefunden, in Angeboten verlinkt)', 'text', 'voll'], ['sichtbar', 'Aktiv', 'schalter']],
    pruefe: (w, i) => {
      const a = String(w.alt).trim().replace(/^https?:\/\/(www\.)?cloudvibe\.de/, '').replace(/\/+$/, '') || '/';
      w.alt = a;
      if (!a.startsWith('/') || /\s/.test(a)) return ['alt', 'Alte Adresse bitte als Pfad, z. B. /it-fuer-arztpraxen'];
      const neuSeite = Object.values(SEITEN).find((s) => s.pfad === a);
      if (neuSeite) return ['alt', `Diese Adresse gehört zur neuen Seite „${neuSeite.t}“`];
      if (D.weiter.some((x, j) => j !== i && x.alt === a)) return ['alt', 'Für diese Adresse gibt es schon eine Weiterleitung'];
      if (!SEITEN[w.ziel]) return ['ziel', 'Bitte eine neue Seite wählen'];
      w.anker = String(w.anker || '').trim().replace(/^#/, '');
      if (/\s/.test(w.anker)) return ['anker', 'Abschnitt ohne Leerzeichen, z. B. lx-backup'];
      return null;
    },
  };

  /* ---- Lexikon (Leon 14.12.2026, Chat 28: „ja Lexikon im Editor bauen“): Begriffe nach Bereich gruppiert, Suche über Name, Bereich und Text.
     Vor dem Entfernen, Ausblenden oder Umbenennen des Schlüssels: Liste der Stellen (Seitentexte mit data-lx aus START.seiten[].lx, Weiterleitungen mit Anker lx-…). ---- */
  const LXB = ['Gesundheitswesen', 'Technik', 'Software', 'Recht'];
  const lxBereiche = () => [...new Set(LXB.concat(D.lexikon.map((e) => e.b).filter(Boolean)))];
  const lxSlug = (s) => String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const ohneTags = (s) => String(s || '').replace(/<[^>]+>/g, '');
  const lxStellen = (k) => (!k ? [] : Object.values(SEITEN).filter((s) => (s.lx || []).includes(k)).map((s) => ['Seite', s.t]).concat(D.weiter.filter((x) => x.anker === 'lx-' + k).map((x) => ['Weiterleitung', x.alt])));
  const lxLaenge = (n) => (n >= 800 && n <= 1000 ? 'gruen' : n ? 'gelb' : 'rot');
  LISTEN.lexikon = {
    titel: 'Lexikon', neu: 'Begriff hinzufügen', ziel: DATEI.lexikon || '', zusatz: () => `${D.lexikon.filter((e) => e.sichtbar !== false).length} auf der Website`,
    gruppiert: true, suche: 'Begriff, Bereich oder Text suchen',
    kopf: ['Begriff', 'Kurztext', 'Langtext', 'Website', ''], spalten: '1fr 2fr 118px 128px 80px',
    gruppen: () => lxBereiche().map((b) => ({ k: lxSlug(b), n: b, ids: D.lexikon.map((e, i) => i).filter((i) => (D.lexikon[i].b || 'Technik') === b).sort((x, y) => D.lexikon[x].t.localeCompare(D.lexikon[y].t, 'de')) })).filter((g) => g.ids.length),
    grInfo: (g) => `${g.ids.length} ${g.ids.length === 1 ? 'Begriff' : 'Begriffe'}`,
    such: (e) => [e.t, e.b, e.k, ohneTags(e.d), e.l].join(' '),
    zeile: (e, i) => { const n = (e.l || '').length; return `<b>${esc(e.t) || '<em>Ohne Namen</em>'}</b><span class="ed-leise ed-kurz">${esc(ohneTags(e.d))}</span><span class="ed-ampel ${lxLaenge(n)}" title="Ziel 800 bis 1000 Zeichen">${n ? n + ' Zeichen' : 'fehlt'}</span>${schalter(e.sichtbar !== false, i)}`; },
    leer: () => ({ k: '', t: '', b: 'Technik', d: '', l: '', q: [], sichtbar: true }),
    felder: [['t', 'Name', 'text'], ['k', 'Schlüssel (a–z, 0–9, -)', 'text'], ['b', 'Bereich', 'bereich'], ['d', 'Kurztext', 'textarea', 'voll'], ['l', 'Langtext', 'lang', 'voll'], ['q', 'Quellen (je Zeile eine Adresse)', 'zeilen', 'voll'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
    pruefe: (w, i) => {
      w.t = String(w.t).trim(); w.k = String(w.k || '').trim().toLowerCase() || lxSlug(w.t);
      if (!/^[a-z0-9-]+$/.test(w.k)) return ['k', 'Schlüssel nur mit a–z, 0–9 und -'];
      if (D.lexikon.some((x, j) => j !== i && x.k === w.k)) return ['k', 'Diesen Schlüssel gibt es schon'];
      if (!lxBereiche().includes(w.b)) return ['b', 'Bitte einen Bereich wählen'];
      w.d = String(w.d).trim(); w.l = String(w.l || '').trim();
      if (!w.d) return ['d', 'Bitte einen Kurztext eintragen'];
      w.q = (Array.isArray(w.q) ? w.q : String(w.q || '').split('\n')).map((s) => s.trim()).filter(Boolean);
      if (w.q.some((u) => !/^https?:\/\/\S+\.\S+$/.test(u))) return ['q', 'Quellen bitte als Adresse mit https://'];
      return null;
    },
    stellen: (e) => lxStellen(e.k),
  };
  // Warnung mit Liste der Stellen; weiter() erst nach „Trotzdem …“
  function warnen(titel, stellen, knopf, weiter) {
    const m = document.createElement('div');
    m.className = 'ed-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'edModalT');
    m.innerHTML = `<div class="ed-modal-k"><h3 id="edModalT">${esc(titel)}</h3><ul class="ed-stellen">${stellen.map(([a, t]) => `<li><span class="ed-leise">${esc(a)}</span><b class="${a === 'Weiterleitung' ? 'ed-mono' : ''}">${esc(t)}</b></li>`).join('')}</ul><div class="ed-fb"><button type="button" class="btn ed-btn-rot" data-m="ja">${esc(knopf)}</button><button type="button" class="btn zw" data-m="nein">Abbrechen</button></div></div>`;
    const taste = (e) => { if (e.key === 'Escape') zu(); };
    const zu = () => { m.remove(); removeEventListener('keydown', taste); };
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (e.target === m || (b && b.dataset.m === 'nein')) zu(); else if (b) { zu(); weiter(); } });
    addEventListener('keydown', taste);
    document.body.appendChild(m);
    $('[data-m="nein"]', m).focus();
  }
  const stellenTitel = (e, n) => `„${ohneTags(e.t)}“ wird an ${n === 1 ? 'einer Stelle' : n + ' Stellen'} verwendet`;

  function bsKlick(a, b) {
    const m = b.dataset.m;
    if (a.startsWith('bs')) {
      if (a === 'bsseite') { bsSeite = b.dataset.s; bsWahl = ''; zeige(); scrollTo(0, 0); return true; }
      if (a === 'bsseiten') { bsSeite = null; bsWahl = ''; zeige(); return true; }
      const M = modStand(bsSeite); if (!M) return true;
      const st = M.st, alt = new Set((SEITEN[bsSeite].m || []).filter((x) => x.alt).map((x) => x.id));
      const an = st.o.filter((x) => st.an.includes(x) && !alt.has(x));
      const ansHinter = (id) => { const letzt = an[an.length - 1]; st.o = st.o.filter((x) => x !== id); st.o.splice(letzt ? st.o.indexOf(letzt) + 1 : st.o.length, 0, id); };
      let txt = 'Verschoben';
      const bsName = () => { const x = SEITEN[bsSeite].m.find((y) => y.id === m), n = st.neu.find((y) => y.id === m); return x ? x.n : n && ART[n.art] ? ART[n.art].n : 'Baustein'; }, bsN = m ? bsName() : ''; // Name fürs Protokoll, vor dem Entfernen merken
      if (a === 'bswahl') { bsWahl = bsWahl === b.dataset.art ? '' : b.dataset.art; zeige(); return true; }
      if (a === 'bsabbr') { bsWahl = ''; zeige(); return true; }
      if (a === 'bsplatz') {
        const p = +b.dataset.pos, art = bsWahl, id = 'neu-' + Date.now().toString(36);
        if (!ART[art]) return true;
        st.neu.push({ id, art, t: {} }); st.an.push(id);
        if (p < an.length) st.o.splice(st.o.indexOf(an[p]), 0, id); else ansHinter(id);
        txt = `${ART[art].n} an Platz ${p + 1} eingefügt`; bsZuletzt = id; bsWahl = '';
      }
      if (a === 'bsreset') { try { localStorage.removeItem('cloudvibe-module-' + schl(bsSeite)); } catch (e) {} protokoll(navTitel('bausteine'), `${SEITEN[bsSeite].t}: Zurückgesetzt auf den Ausgangsstand`); toast('Ausgangsstand wiederhergestellt'); zeige(); return true; }
      if (a === 'bsaus') { st.an = st.an.filter((x) => x !== m); txt = 'Ausgeblendet'; }
      if (a === 'bsan') { st.an.push(m); ansHinter(m); txt = 'Wieder auf der Seite'; bsZuletzt = m; }
      if (a === 'bsweg') {
        if (wegBest !== b) { wegBest = b; b.classList.add('frage'); toast('Nochmal klicken zum Entfernen'); setTimeout(() => { if (wegBest === b) { wegBest = null; b.classList.remove('frage'); } }, 3000); return true; }
        wegBest = null; st.neu = st.neu.filter((x) => x.id !== m); st.o = st.o.filter((x) => x !== m); st.an = st.an.filter((x) => x !== m); txt = 'Baustein entfernt';
      }
      if (a === 'bshoch' || a === 'bsrunter') {
        const j = an.indexOf(m), k = a === 'bshoch' ? j - 1 : j + 1; if (k < 0 || k >= an.length) return true;
        const x = st.o.indexOf(m), y = st.o.indexOf(an[k]); st.o[x] = an[k]; st.o[y] = m; bsZuletzt = m;
      }
      st.neu.forEach((x) => delete x._n);
      modSichern(bsSeite, st); protokoll(navTitel('bausteine'), `${SEITEN[bsSeite].t}: ${a === 'bsplatz' ? txt : `„${bsN}“ ${{ bsaus: 'ausgeblendet', bsan: 'wieder eingeblendet', bsweg: 'entfernt', bshoch: 'nach oben geschoben', bsrunter: 'nach unten geschoben' }[a] || 'geändert'}`}`); toast(txt); zeige(); return true;
    }
    if (a === 'seobearb') { seoForm = b.dataset.s; zeige(); scrollTo(0, 0); return true; }
    if (a === 'seozur') { seoForm = null; zeige(); return true; }
    if (a === 'rspeichern') {
      const k = b.dataset.k, r = D.recht[k], neu = $(`[data-k="${k}"]`, haupt).value, notiz = $(`[data-n="${k}"]`, haupt).value.trim();
      const nf = $(`[data-nf="${k}"]`, haupt), fass = !!(nf && nf.checked);
      if (!neu) { toast('Bitte ein Datum wählen'); return true; }
      if (fass && r.stand && r.stand !== neu) r.fassungen.unshift({ stand: r.stand, notiz: r.notiz || '' });
      const RN = { impressum: 'Impressum', datenschutz: 'Datenschutz', agb: 'AGB' }[k], warSo = r.stand === neu && (!notiz || notiz === r.notiz);
      r.stand = neu; if (notiz) r.notiz = notiz;
      sichern('recht', warSo ? null : `${RN}: Stand ${I.datumLang(neu)}${fass ? ', neue Fassung' : ''}${notiz ? ', ' + notiz : ''}`); toast(fass ? 'Neue Fassung festgelegt' : 'Gespeichert'); zeige(); return true;
    }
    return false;
  }

  /* ================= Ersteinrichtung (Chat 29, Leon 14.12.2026: „Alles, was Demo oder Platzhalter ist oder vor der Ersteinrichtung gemacht werden muss,
     … als Funktion in den Editor, die unter Ersteinrichtung oder Inbetriebnahme gemacht werden muss, bevor es live geht bzw. wenn es live geht“) =================
     Checkliste in drei Gruppen. NEUE PUNKTE: eine Zeile in EINRICHTUNG ergänzen, sonst nichts.
       id    eindeutig und fest (der Status hängt daran)
       gr    'vor' | 'beim' | 'nach'
       t, d  Titel und ein bis zwei Sätze (du, ohne Gedankenstriche)
       wo    Liste: Editor-Bereich (data-v aus der Navigation, z. B. 'team', 'weiter') wird zum Sprung-Knopf,
             alles andere ist ein Hinweis, wer es macht ('Programmierer', 'Odoo-Einstellungen', 'Intern klären')
       feld  optional 'firma': Eingabe direkt im Punkt (Gründungsjahr und Kundenzahl gibt es nur hier). Alles, was einen eigenen Bereich hat, nur per Sprung (keine doppelten Felder).
       info  optional: kurzer Stand aus den Editor-Daten
       q     Fundstelle im Projekt (nur für Programmierer, wird nicht angezeigt)
     Status: D.einrichtung = { id: Datum erledigt } im Browser (CV_INHALT, Schlüssel einrichtung). In Odoo: kleine Checkliste im Backend oder als Aufgabenliste im Projekt. */
  const zahl = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;
  const EINRICHTUNG = [
    // ---- Vor dem Livegang: Beispiele und Platzhalter ersetzen, Entscheidungen und Technik vorbereiten
    { id: 'firma', gr: 'vor', t: 'Gründungsjahr und Kundenzahl eintragen', d: 'Belegbare Zahlen für Über uns und die Firmendaten in Google. Nur eintragen, was ihr nachweisen könnt.', feld: 'firma', wo: [],
      info: () => [D.firma.gruendung && 'Gegründet ' + D.firma.gruendung, D.firma.kunden && D.firma.kunden + ' Kunden'].filter(Boolean).join(' · ') || 'noch leer', q: 'Projektstand „Von Leon nachzureichen“, SEO_GEO_Luecken.md (foundingDate)' },
    { id: 'social', gr: 'vor', t: 'Social-Media-Adressen eintragen', d: 'LinkedIn, Facebook, Instagram und YouTube. Ein leeres Feld blendet das Symbol aus. Die Adressen gehen auch als sameAs in die Firmendaten.', wo: ['social'],
      info: () => `${['linkedin', 'facebook', 'instagram', 'youtube'].filter((k) => D.social[k]).length} von 4 eingetragen`, q: 'basis/fuss.html, seiten/startseite.html, niederrhein.html und Ortsseiten: href="#"' },
    { id: 'shops', gr: 'vor', t: 'Telekonnekt-Shops prüfen', d: 'Zwei Adressen: Neukunden („Neu in der TI“) und Wechsler („Schon angebunden“). Sie speisen die Knöpfe auf Gesundheitswesen und Telematikinfrastruktur.', wo: ['shops'],
      info: () => `${['neu', 'wechsler'].filter((k) => D.shops[k]).length} von 2 verlinkt`, q: 'seiten/gesundheitswesen.html #shop, seiten/ti.html (data-shop), basis/inhalte.js' },
    { id: 'team', gr: 'vor', t: 'Team vervollständigen', d: 'Rollen von Oliver Wachter und Maurice Hau eintragen, dazu Namen und Rollen der drei weiteren Personen. Einzelfotos nur mit schriftlicher Einwilligung.', wo: ['team'],
      info: () => zahl(D.team.length, 'Person', 'Personen') + (D.team.filter((p) => !p.rolle).length ? `, ${D.team.filter((p) => !p.rolle).length} ohne Rolle` : ''), q: 'seiten/team.html (Kommentar Z. 32 f.), Dokumente/Alte_Website/README.md' },
    { id: 'teamfoto', gr: 'vor', t: 'Einwilligungen für Teamfotos', d: 'Die Einwilligungen liegen vor. Die Gruppenfotos sind auf Team und Über uns als Baustein „Teamfoto“ eingeschaltet.', wo: ['bausteine'], q: 'assets/team/alt, Module auf team.html und ueber.html (Helfer Recht/Team)' },
    { id: 'stimmen', gr: 'vor', t: 'Kundenstimmen freigeben lassen', d: 'Name, Funktion und Ort fehlen noch. Online nur mit schriftlicher Freigabe des Kunden, Datum im Feld „Freigabe am“.', wo: ['stimmen'],
      info: () => zahl(D.stimmen.filter((s) => s.sichtbar !== false && (s.beispiel || !s.freigabe)).length, 'Stimme', 'Stimmen') + ' ohne Freigabe', q: 'basis/stimmen.json (Feld offen, kein freigabe)' },
    { id: 'news', gr: 'vor', t: 'Beispielbeiträge ersetzen', d: 'Die News und der ausgearbeitete Beitrag mit Beispielbildern sind fiktiv. Echte Beiträge mit Datum und Autor anlegen, Beispiele entfernen.', wo: ['news'],
      info: () => zahl(D.news.filter((n) => n.beispiel).length, 'Beispiel', 'Beispiele'), q: 'seiten/news.html, startseite.html, newsbeitrag.html, basis/zusatzmodule.html' },
    { id: 'stellen', gr: 'vor', t: 'Stellen prüfen', d: 'Die ausgeschriebenen Stellen sind Beispiele. Echte Stellen eintragen oder die Beispiele entfernen.', wo: ['stellen'],
      info: () => zahl(D.stellen.filter((s) => s.beispiel).length, 'Beispiel', 'Beispiele'), q: 'seiten/karriere.html #stellen-daten ("beispiel":true)' },
    { id: 'termine', gr: 'vor', t: 'Schulungstermine eintragen', d: 'Die Termine werden heute aus einem festen Rhythmus berechnet. Echte Termine eintragen und die Schulungsarten prüfen.', wo: ['termine', 'arten'],
      info: () => zahl(D.termine.filter((t) => t.sichtbar !== false && t.datum >= heuteIso).length, 'kommender Termin', 'kommende Termine'), q: 'seiten/termin.html .t36-kursdaten' },
    { id: 'inhalte', gr: 'vor', t: 'Offene Inhalte liefern', d: 'Partner-Logos, Inhalte der SLA, Umfang des Praxis-Checks und die offenen Fragen zu Backup, Microsoft-365-Backup, WLAN und Telefonie. Auf der Website fehlt ohne sie nichts Sichtbares.', wo: ['seiten'], q: 'Uebergabe_Coding/README.md „Noch offen“, Startprompt Chat 29 Punkt 5' },
    { id: 'fakten', gr: 'vor', t: 'Fristen und Zahlen prüfen', d: 'TI-Fristen, BSI-Zahlen und die unsicheren Angaben im Lexikon mit aktuellen, möglichst amtlichen Quellen prüfen.', wo: ['lexikon', 'seiten'], q: 'README „Noch offen“, Startprompt Chat 29 Punkt 7' },
    { id: 'recht', gr: 'vor', t: 'Rechtstexte fertigstellen', d: 'Die Datenschutzerklärung stammt noch von der bisherigen Website. Die neue Fassung fügt ihr selbst ein; sie muss Ticket, Terminbuchung, Sicherheits-Check, Cookie-Kategorien, Kundenportal und Fernwartung nennen. AGB eingepflegt (Stand 01.12.2026, Version 3.5). Ladungsfähige Anschrift im Impressum klären.', wo: ['recht'],
      info: () => `${['impressum', 'datenschutz', 'agb'].filter((k) => D.recht[k].stand).length} von 3 mit Stand`, q: 'seiten/impressum.html, datenschutz.html, agb.html' },
    { id: 'notfall', gr: 'vor', t: 'Notfallnummer prüfen', d: 'Die Notfallnummer mit der Endung -99 ist die echte Nummer. Ändert sie sich, unter Kontakt und Zeiten eintragen.', wo: ['kontakt'],
      info: () => 'eingetragen: ' + D.kontakt.notfall, q: 'seiten.json → notfall, OPTIONEN.md „Support-Menü und Notfallnummer“' },
    { id: 'kontakt', gr: 'vor', t: 'Kontaktdaten bestätigen', d: 'Bestätigt: Vertrieb mit der Endung -60, support@ und die Bürozeiten.', wo: ['kontakt'], q: 'README „Noch offen“ (Bestätigung Sales-Nummer, support@)' },
    { id: 'postfach', gr: 'vor', t: 'E-Mail-Postfächer prüfen', d: 'Jede Adresse unter Kontakt und Zeiten steht auf der Website. An jede eine Testmail schicken und festlegen, wer sie liest. Impressum und Datenschutzerklärung nennen dazu impressum@ und datenschutz@.', wo: ['kontakt', 'Intern klären'], q: 'basis/inhalte.js START_KONTAKT, seiten/impressum.html, datenschutz.html' },
    { id: 'fw', gr: 'vor', t: 'Fernwartungsdatei prüfen und hinterlegen', d: 'Die heutige Datei unter /fernwartung/cloudvibe-quicksupport.exe hat nur rund 183 KB, für RustDesk ungewöhnlich klein. Versionsangaben und Signatur lesen, ohne sie zu starten. Dann die neue Datei hinterlegen, die Adresse bleibt.', wo: ['dateien'],
      info: () => { const l = I.fwListe({ dateien: D.dateien }), neu = l.filter((e) => !e.start || e.daten || e.art === 'link').length; return neu ? (neu === 1 ? '1 Programm hinterlegt' : neu + ' Programme hinterlegt') : 'noch keine neue Datei'; }, q: 'Dokumente/Alte_Website/README.md „Fernwartung“, seiten.json fernwartung, basis.js data-fw-pfad' },
    { id: 'pdf', gr: 'vor', t: 'Kurzanleitung als PDF hinterlegen', d: 'Die Kurzanleitung ist fertig (dokumente/kurzanleitung-team.pdf im Übergabeordner). Unter Dateien, Dokumente hochladen, dann laden die Knöpfe auf der Support-Seite und auf der Ticket-Seite diese Datei.', wo: ['dateien'],
      info: () => { const k = ((D.dateien && D.dateien.dok) || []).find((x) => x.k === 'kurzanleitung'); return k && k.daten ? 'hochgeladen' : 'noch nicht hochgeladen'; }, q: 'seiten/support.html, seiten/ticket.html (data-dok)' },
    { id: 'seiten-odoo', gr: 'vor', t: 'Seiten in Odoo nachbauen', d: 'Vorlage sind die fertigen Seiten im Übergabeordner, Aussehen, Texte und Verhalten genau so. Ausgeblendete Bausteine gehören nicht dazu. Die Klassen, die das Skript am body setzt, fest ins HTML schreiben, sonst springt die Seite beim Laden. Zuerst in einem Testsystem.', wo: ['Programmierer'], q: 'Uebergabe_Coding/README.md, seiten/, quellen/' },
    { id: 'technik', gr: 'vor', t: 'Sicherung, Anmeldung und Spamschutz', d: 'Tägliche Sicherung für Odoo und Postiz, Anmeldung in zwei Schritten für alle, die pflegen, Spamschutz für alle Formulare.', wo: ['Programmierer'], q: 'Recherche_Editor_vollwertig.md Z. 163 (Turnstile)' },
    { id: 'kontaktform', gr: 'vor', t: 'Kontaktformular und Sicherheits-Check anbinden', d: 'Anfragen landen als Lead in Odoo CRM. Festlegen, welches Postfach je Bereich eine Nachricht bekommt. Bewerbungen kommen per E-Mail an hire@.', wo: ['Programmierer', 'Intern klären'], q: 'basis/kontakt.html, sicherheitscheck.js, bauen.mjs FUSSMAIL' },
    { id: 'ticket-odoo', gr: 'vor', t: 'Ticket an Odoo Helpdesk anbinden', d: 'Vorher festlegen: welches Team die Tickets bekommt und welche Priorität aus „Kannst du weiterarbeiten?“ wird. Die Ticketnummer vergibt Odoo.', wo: ['Programmierer', 'Intern klären'], q: 'seiten/ticket.html, ticket.js, OPTIONEN.md Z. 33 und 56' },
    { id: 'newsletter-odoo', gr: 'vor', t: 'Newsletter anbinden', d: 'Odoo E-Mail-Marketing mit einer Liste für alle und drei Listen je Bereich. Pflicht ist die Bestätigung per E-Mail (Double-Opt-in), Abmelden geht ohne Konto.', wo: ['Programmierer'], q: 'seiten/newsletter.html, basis/newsletter.html' },
    { id: 'inhalte-odoo', gr: 'vor', t: 'Pflege der Inhalte in Odoo einrichten', d: 'Alles, was dieser Editor kann, braucht in Odoo einen Platz: Team, Schulungen, News, Stellen, Kundenstimmen, Lexikon, Hinweisbanner, Kontakt und Zeiten. Danach den Stand aus „Inhalte sichern“ eintragen.', wo: ['Programmierer'], q: 'OPTIONEN.md „Inhalte pflegen“' },
    { id: 'login', gr: 'vor', t: 'Ziele nach dem Login festlegen', d: 'Adressen der Kundenplattform und von „Tickets und Belege“ (Odoo /my) eintragen. Ein Konto für beides (Single Sign-on) mit dem Anbieter klären.', wo: ['Programmierer'], q: 'seiten/login.html (href="#" data-zu), OPTIONEN.md „Kundenlogin“' },
    { id: 'demo', gr: 'vor', t: 'Beispielangaben aus Ticket und Termin entfernen', d: 'Die Ticketnummer CV-48217 ist noch fest und kommt live aus Odoo. Beispielperson und Beispielgerät erscheinen nur über Prüfadressen und entfallen mit der Anbindung.', wo: ['Programmierer'], q: 'seiten/ticket.js (INVENTAR, Z. 511, 535, 553), support.js Z. 81 und 104 f., termin.js Z. 453, newsletter.html Z. 186' },
    { id: 'anbindung', gr: 'vor', t: 'Terminbuchung anbinden', d: 'Zehn Terminarten mit Dauer und Gesprächsweg an den echten Kalender und das Video-Tool. Die freien Zeiten sind heute Beispielwerte. Schulungen sind Anfragen, ohne Platzzahl.', wo: ['Programmierer'], q: 'seiten/termin.js Z. 51 (Beispiel-Slots), README „Noch offen“ (Buchungssystem und Video-Tool)' },
    { id: 'cookie', gr: 'vor', t: 'Cookie-Abfrage mit Kategorien bauen', d: 'Notwendig, Statistik, Marketing und Externe Medien, mit Consent Mode v2. Die Wahl dauerhaft speichern, heute gilt sie nur bis zum Schließen des Browsers. Der Odoo-Standard kennt keine Kategorien je Anbieter, im Testsystem prüfen.', wo: ['Programmierer'], q: 'OPTIONEN.md „Werbung und Statistik“' },
    { id: 'schema', gr: 'vor', t: 'Firmendaten für Google ergänzen', d: 'Schulungstermine als Event und der Autor bei News fehlen noch in den strukturierten Daten. Social-Adressen und Gründungsjahr kommen dazu, sobald sie eingetragen sind.', wo: ['Programmierer'], q: 'OPTIONEN.md „Ohne Pflege, beim Bau … noch ergänzen“' },
    { id: 'og', gr: 'vor', t: 'Vorschaubild beim Teilen übernehmen', d: 'Entschieden und auf allen Seiten eingebunden (Bild B). In Odoo genauso hinterlegen, News bekommen ihr eigenes Titelbild.', wo: ['Programmierer'], q: 'OPTIONEN.md Konzept 45, assets/og/' },
    { id: 'rolle', gr: 'vor', t: 'Odoo-Rolle „Eingeschränkter Editor“ prüfen', d: 'Laut einer Fremdquelle darf die Rolle keine Bausteine einfügen, Weiterleitungen gehen nur im Entwicklermodus. Im Testsystem klären.', wo: ['Odoo-Einstellungen'], q: 'OPTIONEN.md „Bausteine je Seite“, Recherche_Editor_vollwertig.md' },
    { id: 'ablauf', gr: 'vor', t: 'Ablauf News und Social Media starten', d: 'Die Anträge bei Meta und LinkedIn dauern teils Wochen. Die Schritte stehen im Ablaufplan.', wo: ['ns'],
      info: () => `${NS.filter((p) => eErl(p.id)).length} von ${NS.length} Schritten erledigt`, q: 'Recherche_News_Schnittstellen_2026-12-14.md Abschnitte 2 und 3' },
    { id: 'ki-crawler', gr: 'vor', t: 'KI-Crawler: alle zulassen', d: 'Entschieden: Suche und Training durch KI-Dienste sind erlaubt (robots.txt Variante A). Beim Livegang so eintragen.', wo: ['Programmierer'], q: 'SEO_GEO_Plan_2026-12-14.md Abschnitt 3' },
    { id: 'gbp', gr: 'vor', t: 'Google-Unternehmensprofil abgleichen', d: 'Name, Adresse und Telefon exakt wie auf der Website, dazu Kategorien, Leistungen und Einsatzgebiet. Koordinaten und Kartenlink für die Firmendaten daraus übernehmen.', wo: ['kontakt', 'Programmierer'], q: 'SEO_GEO_Plan Abschnitt 5 (geo, hasMap)' },
    { id: 'seo-titel', gr: 'vor', t: 'Titel und SEO-Prüfung', d: 'Erledigt: Alle Titel sind kurz genug, die Prüfung läuft ohne Fehler. Nach dem Umbau in Odoo einmal wiederholen.', wo: ['seo', 'Programmierer'], q: 'SEO_GEO_Plan Abschnitt 5, seo-pruefen.cjs' },
    { id: 'weiter', gr: 'vor', t: 'Weiterleitungen bestätigen', d: 'Jede alte Adresse hat ein Ziel, 48 Weiterleitungen insgesamt. Die Ziele durchsehen, besonders /ti-fuer-apotheken.', wo: ['weiter'],
      info: () => `${D.weiter.filter((x) => x.sichtbar !== false).length} aktiv`, q: 'basis/weiterleitungen.json, livegang/weiterleitungen.csv' },
    { id: 'sichern', gr: 'vor', t: 'Eingaben sichern und übergeben', d: 'Der Editor speichert nur in diesem Browser. Mit „Inhalte sichern“ oben auf dieser Seite lädst du alles als Datei herunter. Die Datei an den Programmierer geben, er liest sie mit dem Werkzeug inhalte_uebernehmen aus (Ordner werkzeuge). Sobald Odoo läuft, pflegt ihr dort.', wo: ['Intern klären'], q: 'Endabnahme_2026-12.md „Wie Editor-Eingaben in die echte Seite kommen“' },
    // ---- Beim Livegang: am Tag der Umstellung
    { id: 'noindex', gr: 'beim', t: 'Sperre für Suchmaschinen aufheben', d: 'Die Testfassung trägt auf allen Seiten noindex. Live entfällt das Tag, nur Login und „Inhalte pflegen“ bleiben gesperrt.', wo: ['Programmierer'], q: 'README „Staging, nicht indexieren“' },
    { id: 'adressen', gr: 'beim', t: 'Echte Adressen, robots.txt und llms.txt', d: 'Seiten unter den echten Pfaden von cloudvibe.de ausliefern. Den Inhalt der robots.txt in Odoo eintragen und dort /my und /web/login zusätzlich sperren. llms.txt über eine eigene Route ausliefern. Die sitemap.xml erzeugt Odoo selbst, die mitgelieferte dient zum Vergleich.', wo: ['Programmierer'], q: 'Uebergabe_Coding/livegang/, Projektstand „flache Dateinamen → Canonical“' },
    { id: 'weiter-ein', gr: 'beim', t: 'Weiterleitungen einspielen', d: 'Die 48 Zeilen mit „301“ in Odoo importieren (Website, Konfiguration, Weiterleitungen), die 7 Zeilen mit „bleibt“ weglassen. Parameter wie utm_source müssen erhalten bleiben. Vorher testen, ob /appointment, /event und /helpdesk eigene Seiten von Odoo überdecken.', wo: ['weiter', 'Odoo-Einstellungen'], q: 'livegang/weiterleitungen.csv, OPTIONEN.md „Weiterleitungen alte Seite“' },
    { id: 'seite404', gr: 'beim', t: 'Fehlerseite 404 einrichten', d: 'Wer eine Adresse aufruft, die es nicht gibt, soll Kopfleiste und Footer sehen und zur Startseite, zum Support und zur Kontaktanfrage kommen. Den Odoo-Standard dafür anpassen.', wo: ['Programmierer'], q: 'Endabnahme_2026-12.md Nr. 18' },
    { id: 'fw-test', gr: 'beim', t: 'Fernwartung unter der alten Adresse testen', d: 'Download über /fernwartung/cloudvibe-quicksupport.exe aufrufen, auch über den Knopf in der Kopfleiste.', wo: ['dateien', 'Programmierer'], q: 'OPTIONEN.md „Dateien“' },
    // Leon 15.12.2026: „schreib das direkt mit rein in den code“ (Schriften lokal, Datenschutz)
    { id: 'fonts-lokal', gr: 'beim', t: 'Schriften nicht über Google laden', d: 'Comfortaa und Mozilla Text liegen in assets/schriften.css und kommen vom eigenen Server. Bei der Übernahme, z. B. in Odoo, keine Einbindung über fonts.googleapis.com oder fonts.gstatic.com zulassen (Themes tun das oft von Haus aus). Prüfen: Entwicklerwerkzeuge, Netzwerk, Filter „fonts.g“, es darf kein Eintrag erscheinen.', wo: ['Programmierer'], q: 'LG München I, 20.01.2022' },
    { id: 'stoerung', gr: 'beim', t: 'Abruf der Störungsdaten starten', d: 'Alle 5 Minuten mit Versatz bei der gematik abrufen und als /status/lage.json ablegen, nie öfter. Danach liest die Störungsseite nur noch diese Datei.', wo: ['Programmierer'], q: 'seiten/status_lage.js (LAGE_QUELLE leer), quellen/status/abruf.mjs, OPTIONEN.md Konzept 49' },
    { id: 'zugang', gr: 'beim', t: 'Eigene Konten statt Testzugang', d: 'Den Testzugang zu „Inhalte pflegen“ nicht übernehmen. Wer pflegt, meldet sich mit dem eigenen Odoo-Konto an.', wo: ['Odoo-Einstellungen'], q: 'OPTIONEN.md „Klickbarer Editor im Mockup … Nicht übernehmen“' },
    { id: 'werbung', gr: 'beim', t: 'Statistik und Werbung einbinden', d: 'IDs für Google Analytics, Ads, Tag Manager und Meta-Pixel eintragen, erst wenn die Datenschutzerklärung sie nennt.', wo: ['werbung'],
      info: () => `${['ga', 'ads', 'gtm', 'meta'].filter((k) => D.werbung[k]).length} von 4 eingetragen`, q: 'OPTIONEN.md „Werbung und Statistik“' },
    { id: 'formulare', gr: 'beim', t: 'Formulare einmal echt testen', d: 'Kontakt, Termin, Ticket, Newsletter und Sicherheits-Check absenden und prüfen, ob alles im richtigen Postfach oder in Odoo ankommt.', wo: ['Programmierer'] },
    { id: 'indexnow', gr: 'beim', t: 'IndexNow einrichten', d: 'Schlüssel erzeugen und eine Meldung testen, Antwort 200 oder 202. Gilt für Bing und andere Suchmaschinen, nicht für Google.', wo: ['Programmierer'], q: 'SEO_GEO_Plan Abschnitt 4 Punkt 9' },
    { id: 'rich', gr: 'beim', t: 'Strukturierte Daten stichprobenartig prüfen', d: 'Rich-Results-Test von Google und validator.schema.org mit Startseite, einer Leistungsseite, einem Beitrag und dem Lexikon.', wo: ['Programmierer'], q: 'SEO_GEO_Plan Abschnitt 5' },
    { id: 'search', gr: 'beim', t: 'Search Console und Bing verknüpfen', d: 'Domain bei Google Search Console und Bing Webmaster Tools bestätigen, die Sitemap einreichen.', wo: ['Programmierer'], q: 'Projektstand „Search Console erst nach Livegang“, Recherche_Editor_vollwertig.md' },
    // ---- Nach dem Livegang: in den ersten Wochen
    { id: 'fehler', gr: 'nach', t: 'Alte Adressen und Fehler beobachten', d: 'In den ersten Wochen wöchentlich Indexierung, Fehlerseiten und Weiterleitungen in der Search Console prüfen, fehlende Weiterleitungen ergänzen.', wo: ['weiter'] },
    { id: 'speed', gr: 'nach', t: 'Ladezeit messen', d: 'PageSpeed Insights und Core Web Vitals für Startseite und Bereichsseiten prüfen.', wo: ['Programmierer'], q: 'Projektstand „Nicht geprüft: Ladezeit, Core Web Vitals“' },
    { id: 'postiz-utm', gr: 'nach', t: 'Links aus Postiz kennzeichnen', d: 'UTM-Angaben je Kanal setzen. Ausgewertet wird in Google Analytics, sofern eingebunden.', wo: ['Intern klären'], q: 'OPTIONEN.md „Postiz“ Punkt 3' },
    { id: 'bewertungen', gr: 'nach', t: 'Bewertungen nur im Google-Profil sammeln', d: 'Auf der Website keine Sternebewertung auszeichnen. Eigene Kundenstimmen zählen bei Google nicht als Bewertung.', wo: ['Intern klären'], q: 'SEO_GEO_Plan Abschnitt 5' },
    { id: 'crawler-liste', gr: 'nach', t: 'Crawler-Liste zweimal im Jahr prüfen', d: 'Neue KI-Dienste in robots.txt ergänzen, ab 2027 auch das angekündigte Signal von Google.', wo: ['Programmierer'], q: 'SEO_GEO_Plan Abschnitt 3 und 5' },
    { id: 'lexikon-url', gr: 'nach', t: 'Eigene Adressen für Lexikon-Begriffe prüfen', d: 'Je Begriff eine eigene Seite unter /lexikon/ kann bei der Suche helfen. Nach den ersten Wochen entscheiden.', wo: ['lexikon', 'Programmierer'], q: 'OPTIONEN.md „Lexikon: Langtexte“' },
    { id: 'datev', gr: 'nach', t: 'DATEV-Status anfragen', d: 'Die Schnittstelle von DATEV nur mit schriftlicher Zustimmung nutzen. Bis dahin zeigt die Störungsseite nur den Link.', wo: ['Intern klären'], q: 'Recherche_Statusquellen_2026-12-14.md, OPTIONEN.md Konzept 49' },
  ];
  /* Ablaufplan „News und Social Media“ (Leon 14.12.2026, Zusatzauftrag): Postiz selbst gehostet, Odoo selbst gehostet, vermutlich Enterprise.
     Grundlage Recherche_News_Schnittstellen_2026-12-14.md (Abschnitte 2 und 3). Gleicher Aufbau wie EINRICHTUNG, dazu wer (Liste),
     Reihenfolge = Reihenfolge der Zeilen. Status ebenfalls in D.einrichtung (ids mit 'ns-'). Neue Schritte: eine Zeile ergänzen. */
  const NS = [
    { id: 'ns-edition', gr: 'vor', wer: ['Leon'], t: 'Odoo-Edition prüfen', d: 'Bestätigt: Odoo Enterprise, selbst gehostet. Damit sind eigene Module möglich. Zur Kontrolle steht die Version unter Einstellungen ganz unten, Enterprise endet auf „+e“.', q: 'Recherche Abschnitt 3 (eigenes Modul nur Odoo.sh oder selbst gehostet), Offene Frage 1' },
    { id: 'ns-weg', gr: 'vor', wer: ['Leon'], t: 'Weg festlegen: Postiz', d: 'Entschieden: Postiz. Die App Social Marketing von Odoo ist nicht installiert, Postiz ist freier bei Kanälen und Planung.', q: 'Recherche Abschnitt 2 „Alternative in Odoo selbst“' },
    { id: 'ns-adresse', gr: 'vor', wer: ['Server/IT'], t: 'Eigene Adresse für Postiz', d: 'Adresse festlegen und mit HTTPS einrichten. Zuerst, denn Meta und LinkedIn fragen sie im Antrag ab.' },
    { id: 'ns-meta', gr: 'vor', wer: ['Leon'], t: 'Meta: Entwickler-App beantragen', d: 'Selbst gehostet braucht Postiz für Facebook und Instagram eine eigene App, die Meta prüft. Das dauert laut Postiz teils Wochen, deshalb früh beantragen.', q: 'Recherche Abschnitt 2 „Haken beim Selbsthosting“' },
    { id: 'ns-linkedin', gr: 'vor', wer: ['Leon'], t: 'LinkedIn: App verifizieren lassen', d: 'Nur wenn eine LinkedIn-Unternehmensseite gepflegt wird. Die App braucht eine Verifizierung und den Antrag „Advertising API“, sonst laufen die Zugänge ab.', q: 'Recherche Abschnitt 2, docs.postiz.com/self-host/providers/linkedin-page' },
    { id: 'ns-server', gr: 'vor', wer: ['Server/IT'], t: 'Server für Postiz bereitstellen', d: 'Docker mit PostgreSQL, Redis und Temporal, dazu Speicher für Bilder und E-Mail-Versand.', q: 'Recherche Abschnitt 2 „Selbsthosting“' },
    { id: 'ns-kanaele', gr: 'vor', wer: ['Leon'], t: 'Kanäle in Postiz verbinden', d: 'Nach der Freigabe der Apps die Facebook-Seite, Instagram und, falls gepflegt, die LinkedIn-Seite verbinden.', q: 'Recherche Abschnitt 2 „Kanäle“' },
    { id: 'ns-modul', gr: 'vor', wer: ['Programmierer'], t: 'Odoo-Modul „News-Quellen“ beauftragen', d: 'Odoo liest keine fremden Feeds ein. Das Modul holt die Feeds stündlich ab, listet die Meldungen und legt per Knopf „Als News übernehmen“ einen Blog-Entwurf an. Quelle und Link füllt es dabei vor. Der Entwurf braucht dieselben Felder wie die News im Editor: Titelbild mit Bildbeschreibung, Quelle mit Link und je einen Haken „Bild mit KI erstellt“ und „Text mit KI erstellt“, die als Hinweis an Karte und Beitrag erscheinen. Geschätzt 2 bis 3 Tage.', q: 'Recherche Abschnitt 3, Schritte 1 und 2, Tabelle „Fremde Feeds einlesen“' },
    { id: 'ns-quellen', gr: 'vor', wer: ['Leon'], t: 'Startquellen festlegen', d: 'Vorschlag: heise Security, Bürger-CERT, Allianz für Cyber-Sicherheit, gematik, KBV, DATEV, dazu BRAK beA, falls Anwälte Zielgruppe sind.', q: 'Recherche Abschnitt 1 „Vorschlag Startauswahl“' },
    { id: 'ns-regeln', gr: 'vor', wer: ['Leon'], t: 'Regeln für Übernahmen festlegen', d: 'Überschrift, Datum, Link und eine eigene Einordnung in zwei bis vier Sätzen. Keine ganzen Artikel. Nur bei heise darf zusätzlich der Anreißer aus dem Feed stehen, mit Link zum Artikel. Bilder nie aus Feeds, eigenes Titelbild.', q: 'Recherche Abschnitte 3 und 4' },
    { id: 'ns-feed', gr: 'beim', wer: ['Programmierer'], t: 'Blog-Feed der News prüfen', d: 'Odoo liefert den Feed des News-Blogs von Haus aus unter /blog/<blog>/feed. Die News sollen unter /news liegen, deshalb die Adresse des Feeds, die Links darin und das Bild prüfen.', q: 'Recherche Abschnitt 3, Tabelle „Atom-Feed“' },
    { id: 'ns-autopost', gr: 'beim', wer: ['Leon'], t: 'Blog-Feed in Postiz „Auto Post“ eintragen', d: 'Feed-Adresse eintragen und Kanäle wählen. Postiz legt je neuem Beitrag nur einen Entwurf an und veröffentlicht nie selbst.', q: 'Recherche Abschnitt 2 „Auto Post per RSS“, Abschnitt 3 Schritt 5' },
    { id: 'ns-freigabe', gr: 'beim', wer: ['Leon'], t: 'Freigabe in Postiz festlegen', d: 'Festlegen, wer die Entwürfe prüft und freigibt. Abrufintervall und übernommene Felder im Tool prüfen.', q: 'Recherche Abschnitt 2 („nicht dokumentiert, im Tool prüfen“)' },
    { id: 'ns-probe', gr: 'beim', wer: ['Leon', 'Programmierer'], t: 'Probelauf', d: 'Eine Meldung übernehmen, Einordnung schreiben, veröffentlichen, den Entwurf in Postiz prüfen und freigeben. Die Vorschau beim Teilen mit dem Sharing Debugger von Meta und dem Post Inspector von LinkedIn prüfen.', q: 'Recherche Abschnitt 3, OPTIONEN.md „Postiz“ Punkt 2' },
    { id: 'ns-takt', gr: 'nach', wer: ['Leon'], t: 'Takt und Redaktion festlegen', d: 'Wie oft News erscheinen und wer die Einordnung schreibt.', q: 'Recherche Offene Frage 6' },
    { id: 'ns-warnungen', gr: 'nach', wer: ['Leon', 'Programmierer'], t: 'Optional: Block „Aktuelle Sicherheitswarnungen“', d: 'Nur Überschrift, Datum und Link aus heise Alerts und Bürger-CERT, aus den gespeicherten Meldungen. Erst entscheiden, dann bauen.', q: 'Recherche Abschnitt 3 Schritt 6, Offene Frage 5' },
  ];
  let eTab = 'liste'; // 'liste' = Checkliste Livegang, 'ns' = Ablauf News und Social Media
  const EGR = [['vor', 'Vor dem Livegang', 'Muss erledigt sein, bevor die neue Seite öffentlich wird.'], ['beim', 'Beim Livegang', 'Am Tag der Umstellung.'], ['nach', 'Nach dem Livegang', 'In den ersten Wochen danach.']];
  const eErl = (id) => !!(D.einrichtung || {})[id];
  const eOffen = (gr) => EINRICHTUNG.filter((p) => (!gr || p.gr === gr) && !eErl(p.id));
  const istBereich = (w) => w !== 'ns' && !!(LISTEN[w] || EXTRA[w] || w === 'kontakt' || w === 'seiten');
  const EIN_AUF = new Set(); // Punkte mit geöffnetem Eingabefeld
  const eFeld = (p) => {
    const F = [['gruendung', 'Gründungsjahr', D.firma.gruendung, 'vierstellig', ' inputmode="numeric" maxlength="4"'], ['kunden', 'Anzahl Kunden', D.firma.kunden, 'nur belegbare Zahl', '']];
    return `<form class="ed-e-form" data-ef="${p.feld}" data-id="${p.id}" novalidate><div class="ed-felder">${F.map(([k, t, w, ph, x]) => `<div class="ed-feld"><label for="ed-e-${k}">${t}</label><input id="ed-e-${k}" data-f="${k}" value="${esc(w)}" placeholder="${esc(ph)}"${x || ' type="text"'} autocomplete="off"></div>`).join('')}</div><div class="ed-fb"><button class="btn" type="submit">Speichern</button></div></form>`;
  };
  EXTRA.einrichtung = () => {
    const L0 = eTab === 'ns' ? NS : EINRICHTUNG, n = L0.length, ok = L0.filter((p) => eErl(p.id)).length;
    const wo = (p) => (p.wo || []).map((w) => (w === 'ns' ? `<button type="button" class="ed-e-zu" data-a="etab" data-t="ns">Ablaufplan${IC.pfeil}</button>` : istBereich(w) ? `<a class="ed-e-zu" href="#${w}">${esc(navTitel(w))}${IC.pfeil}</a>` : `<span class="ed-e-tag">${esc(w)}</span>`)).join('')
      + (p.wer || []).map((w) => `<span class="ed-e-tag ed-e-wer">${esc(w)}</span>`).join('');
    const L = eTab === 'ns' ? NS : EINRICHTUNG, nr = (p) => (eTab === 'ns' ? `<i class="ed-e-nr">${NS.indexOf(p) + 1}</i>` : '');
    const zeile = (p) => {
      const e = eErl(p.id), info = p.info ? p.info() : '', auf = EIN_AUF.has(p.id);
      return `<div class="ed-e${e ? ' erl' : ''}" data-eid="${p.id}"><button type="button" class="ed-e-ck" data-a="eck" data-id="${p.id}" aria-pressed="${e}" aria-label="${esc(p.t)}: ${e ? 'erledigt' : 'offen'}" title="${e ? 'Erledigt, zum Zurücksetzen klicken' : 'Als erledigt abhaken'}">${e ? IC.haken : ''}</button>` +
        `<div class="ed-e-in"><b>${nr(p)}${esc(p.t)}</b><p>${esc(p.d)}</p>${info ? `<small class="ed-e-info">${esc(info)}</small>` : ''}${p.feld && auf ? eFeld(p) : ''}</div>` +
        `<div class="ed-e-wo">${p.feld ? `<button type="button" class="btn zw ed-bearb" data-a="eauf" data-id="${p.id}" aria-expanded="${auf}">${auf ? 'Schließen' : 'Eintragen'}</button>` : ''}${wo(p)}</div></div>`;
    };
    haupt.innerHTML = kopf('Ersteinrichtung', `${ok} von ${n} erledigt`, '', '') +
      `<div class="ed-seg ed-e-tabs" role="group" aria-label="Ansicht">${[['liste', 'Checkliste Livegang'], ['ns', 'News und Social Media']].map(([k, t]) => `<button type="button" data-a="etab" data-t="${k}" class="${eTab === k ? 'an' : ''}" aria-pressed="${eTab === k}">${t}</button>`).join('')}</div>` +
      `<div class="ed-e-kopf"><p>${eTab === 'ns' ? 'Ablauf für Postiz und Odoo, beide selbst gehostet: Meldungen aus Fachquellen auswählen, als News einordnen, über Postiz auf Facebook, Instagram und LinkedIn teilen. Die Schritte der Reihe nach, je Schritt wer.' : 'Was vor, beim und nach dem Livegang zu tun ist: Beispiele und Platzhalter ersetzen, Technik umstellen, danach prüfen. Hake ab, was erledigt ist.'}</p>
      ${eTab === 'ns' ? '' : '<div class="ed-e-sich"><button type="button" class="btn zw" id="edSichern">Inhalte sichern</button><span>Lädt alle Eingaben aus diesem Browser als Datei herunter. Nur so kommen sie in die Website.</span></div>'}
      <div class="ed-e-bar" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${ok}"><i style="width:${n ? Math.round((ok / n) * 100) : 0}%"></i></div>
      <div class="ed-e-gr">${EGR.map(([g, t]) => { const a = L.filter((p) => p.gr === g), o = a.filter((p) => eErl(p.id)).length; return `<button type="button" data-a="egr" data-g="${g}" class="${o === a.length ? 'fertig' : ''}"><b>${t}</b><span>${o} von ${a.length} erledigt</span></button>`; }).join('')}</div></div>` +
      EGR.map(([g, t, s]) => `<section class="ed-e-sek" id="ein-${g}" aria-labelledby="ein-${g}-t"><div class="ed-e-sk"><h3 class="ed-h3 ed-h3-f" id="ein-${g}-t">${t}</h3><span class="ed-leise">${s}</span></div><div class="ed-liste">${L.filter((p) => p.gr === g).map(zeile).join('')}</div></section>`).join('') + (eTab === 'ns' ? '' : fuss('einrichtung'));
    /* Inhalte sichern (Leon 16.12.2026): alle Editor-Eingaben dieses Browsers (localStorage 'cloudvibe-…') als eine JSON-Datei.
       Die Datei wird in die Quellen übernommen; live ersetzt die Odoo-Datenbank diesen Weg. */
    const sich = $('#edSichern'); if (sich) sich.onclick = () => {
      const daten = {};
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('cloudvibe-') === 0) daten[k] = localStorage.getItem(k); } } catch (e) {}
      const text = JSON.stringify({ art: 'cloudvibe-inhalte-sicherung', stand: new Date().toISOString(), wer: wer(), daten }, null, 1);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = `cloudvibe-inhalte-${heuteIso}.json`; a.click();
      toast(`Gesichert: ${Object.keys(daten).length} Bereiche in einer Datei`);
    };
    $$('.ed-e-form', haupt).forEach((f) => (f.onsubmit = (ev) => {
      ev.preventDefault();
      const id = f.dataset.id, neu = Object.fromEntries($$('[data-f]', f).map((x) => [x.dataset.f, x.value.trim()]));
      const fehler = (k, t) => { const x = $(`[data-f="${k}"]`, f); x.closest('.ed-feld').classList.add('fehlt'); x.focus(); toast(t); };
      if (neu.gruendung && (!/^(19|20)\d\d$/.test(neu.gruendung) || +neu.gruendung > new Date().getFullYear())) return fehler('gruendung', 'Gründungsjahr bitte vierstellig');
      if (neu.kunden && !/\d/.test(neu.kunden)) return fehler('kunden', 'Anzahl Kunden bitte als Zahl');
      const was = wasNeu(D.firma, neu, [['gruendung', 'Gründungsjahr'], ['kunden', 'Kundenzahl']]); D.firma = neu; sichern('firma', was);
      // alle Felder gefüllt → Punkt gilt als erledigt (lässt sich wieder öffnen)
      const voll = Object.values(neu).every(Boolean);
      if (voll && !eErl(id)) { D.einrichtung[id] = heuteIso; sichern('einrichtung', 'Erledigt: ' + eTitelE(id)); }
      EIN_AUF.delete(id); toast(voll ? 'Gespeichert und abgehakt' : 'Gespeichert'); zeige();
    }));
  };
  function eKlick(a, b) {
    const id = b.dataset.id;
    if (a === 'eck') { const warErl = eErl(id); if (warErl) delete D.einrichtung[id]; else D.einrichtung[id] = heuteIso; sichern('einrichtung', (warErl ? 'Wieder offen: ' : 'Erledigt: ') + eTitelE(id)); zeige(); const z = $(`[data-eid="${id}"] .ed-e-ck`, haupt); if (z) z.focus({ preventScroll: true }); return true; }
    if (a === 'eauf') { if (EIN_AUF.has(id)) EIN_AUF.delete(id); else EIN_AUF.add(id); zeige(); const x = $(`[data-eid="${id}"] input`, haupt); if (x) x.focus({ preventScroll: true }); return true; }
    if (a === 'etab') { eTab = b.dataset.t; zeige(); if (location.hash !== '#einrichtung') location.hash = 'einrichtung'; else scrollTo(0, 0); return true; }
    if (a === 'egr') { const s = $('#ein-' + b.dataset.g); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; }
    return false;
  }
  const eNavZahl = () => { const z = $('#edNavZ'); if (!z) return; const o = eOffen('vor').length; z.textContent = o; z.hidden = !o; z.setAttribute('aria-label', `${o} offen vor dem Livegang`); };

  /* ---- Ansichten ---- */
  let ansicht = 'seiten', form = null; // form: { liste, i (−1 = neu), wert }
  function zeige() {
    $$('#edNav a').forEach((a) => { const an = a.dataset.v === ansicht; a.classList.toggle('on', an); if (an) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#edNavJetzt').textContent = navTitel(ansicht);
    eNavZahl();
    const selten = $('#edNavSelten'); if (selten && $('a.on', selten)) selten.open = true; // Gruppe „Selten genutzt“ geht auf, wenn man dort ist
    if (form) return zeigeForm();
    if (ansicht === 'seiten') return zeigeSeiten();
    if (ansicht === 'kontakt') return zeigeKontakt();
    if (EXTRA[ansicht]) return EXTRA[ansicht]();
    zeigeListe(ansicht);
  }
  function reihenfolge(liste) {
    const L = LISTEN[liste], idx = D[liste].map((x, i) => i);
    if (L.sortiert === true) idx.sort((a, b) => String(D[liste][a].datum).localeCompare(String(D[liste][b].datum)));
    if (L.sortiert === 'neu') idx.sort((a, b) => String(D[liste][b].datum).localeCompare(String(D[liste][a].datum)));
    return idx;
  }
  function zeigeListe(liste) {
    const L = LISTEN[liste], idx = reihenfolge(liste);
    if (L.gruppiert) {
      const gr = L.gruppen(), ohneHoch = (i) => knoepfe(i).replace(/<button type="button" data-a="hoch"[\s\S]*?<\/button>/, '');
      haupt.innerHTML = kopf(L.titel, L.zusatz(), L.neu, L.ziel) +
        `<div class="ed-suche"><input type="search" id="edSuche" placeholder="${L.suche}" aria-label="${L.suche}"></div>
        <div class="ed-liste ed-gr ed-gr-${liste}" style="--sp:${L.spalten}"><div class="ed-z ed-zk">${L.kopf.map((k) => `<span>${k}</span>`).join('')}</div>` +
        (gr.length ? gr.map((g) => grKopf(g, L.grInfo(g)) + g.ids.map((i) => { const x = D[liste][i]; return `<div class="ed-z${x.sichtbar === false ? ' aus' : ''}" data-gr="${g.k}" data-such="${esc(L.such(x).toLowerCase())}">${L.zeile(x, i)}${ohneHoch(i)}</div>`; }).join('')).join('') : '<p class="ed-leer">Noch keine Einträge.</p>') + '</div>' + fuss(liste);
      if (!GR_AUF[liste] && gr.length) GR_AUF[liste] = new Set([gr[0].k]);
      gruppenBinden(haupt, liste);
      return;
    }
    if (L.karte) {
      const kn = (i) => (L.sortiert ? knoepfe(i).replace(/<button type="button" data-a="hoch"[\s\S]*?<\/button>/, '') : knoepfe(i, D[liste].length).replace('title="Nach oben"', 'title="Nach vorne"').replace('title="Nach unten"', 'title="Nach hinten"'));
      const sch = (x, i) => schalter(x.sichtbar !== false, i).replace('<button ', `<button title="${x.sichtbar !== false ? 'Sichtbar, zum Verstecken klicken' : 'Versteckt, zum Zeigen klicken'}" `);
      haupt.innerHTML = kopf(L.titel, L.zusatz(), L.neu, L.ziel) + (L.oben ? L.oben() : '') +
        (idx.length ? `<div class="ed-karten ed-karten-${liste}">${idx.map((i) => { const x = D[liste][i]; return `<article class="ed-k${x.sichtbar === false ? ' aus' : ''}"><div class="ed-k-auf" role="button" tabindex="0" data-a="bearb" data-i="${i}" title="Bearbeiten">${L.karte(x, i)}</div><div class="ed-k-fuss">${L.fussText ? `<span class="ed-leise">${L.fussText(x)}</span>` : sch(x, i)}${kn(i)}</div></article>`; }).join('')}</div>`
          : '<div class="ed-liste"><p class="ed-leer">Noch keine Einträge.</p></div>') + fuss(liste);
      return;
    }
    haupt.innerHTML = kopf(L.titel, L.zusatz(), L.neu, L.ziel) + (L.oben ? L.oben() : '') +
      `<div class="ed-liste" style="--sp:${L.spalten.replace(/^28px /, '').replace(/116px$/, L.sortiert ? '116px' : '156px')}"><div class="ed-z ed-zk">${L.kopf.slice(1).map((k) => `<span>${k}</span>`).join('')}</div>` +
      (idx.length ? idx.map((i) => `<div class="ed-z${D[liste][i].sichtbar === false ? ' aus' : ''}">${L.zeile(D[liste][i], i).replace(/^<span><\/span>/, '')}${L.sortiert ? knoepfe(i).replace(/<button type="button" data-a="hoch"[\s\S]*?<\/button>/, '') : knoepfe(i, D[liste].length)}</div>`).join('')
        : '<p class="ed-leer">Noch keine Einträge.</p>') + '</div>' + fuss(liste);
  }
  function zeigeSeiten() {
    const sn = (f) => decodeURIComponent(f.split('/').pop()).replace(/_v\d+\.html$/, '');
    const n = (f) => { try { return Object.keys(JSON.parse(localStorage.getItem('cloudvibe-texte-' + sn(f))) || {}).length; } catch (e) { return 0; } };
    const titel = Object.fromEntries(CV_SEITEN.map((s) => [s.id, s.t]));
    const l = [{ id: 'startseite', t: 'Startseite', f: Z.startseite }].concat(CV_SEITEN.filter((s) => !['editor', 'login', 'konzepte', 'wellen', 'ticket'].includes(s.id)));
    const gesamt = l.reduce((a, s) => a + n(s.f), 0);
    haupt.innerHTML = kopf('Seiten und Texte', gesamt ? `${gesamt} ${gesamt === 1 ? 'Text' : 'Texte'} geändert` : `${l.length} Seiten`, '', '') +
      `<div class="ed-suche"><input type="search" id="edSuche" placeholder="Seite oder Bereich suchen" aria-label="Seite oder Bereich suchen"></div>` +
      `<div class="ed-liste ed-gr" style="--sp:1.6fr 110px 290px"><div class="ed-z ed-zk"><span>Seite</span><span>Geändert</span><span></span></div>` +
      gruppen(l.map((s) => s.id)).map((g) => { const ss = g.ids.map((id) => l.find((s) => s.id === id)), ge = ss.reduce((a, s) => a + n(s.f), 0); return grKopf(g, `${ss.length} ${ss.length === 1 ? 'Seite' : 'Seiten'}${ge ? ` · ${ge} ${ge === 1 ? 'Text' : 'Texte'} geändert` : ''}`) + ss.map((s) => { const c = n(s.f); return `<div class="ed-z" data-gr="${g.k}" data-such="${esc((s.t + ' ' + g.n + ' ' + (titel[s.e] || '')).toLowerCase())}"><b>${esc(s.t)}</b><span class="ed-leise">${c ? `${c} ${c === 1 ? 'Text' : 'Texte'}` : '–'}</span><span class="ed-akt ed-akt-s">${c ? `<button type="button" class="ed-reset" data-a="txreset" data-f="${esc(s.f)}">Zurücksetzen</button>` : ''}<a class="btn zw ed-bearb" href="${esc(s.f)}?bearbeiten=1&amp;vom=editor">Seite bearbeiten</a></span></div>`; }).join(''); }).join('') + '</div>';
    gruppenBinden(haupt, 'seiten');
  }
  function zeigeKontakt() {
    const k = D.kontakt, MAILS = [['mail', 'Allgemein'], ['mailHc', 'Gesundheitswesen'], ['mailKu', 'Kanzleien und Unternehmen'], ['mailSupport', 'Support'], ['mailJobs', 'Bewerbungen']];
    const zeile = ([t, lang]) => { const z = k.oeffnung[t], v = z || ['08:00', '17:00']; return `<div class="ed-tag${z ? '' : ' zu'}" data-tag="${t}"><button type="button" class="ed-sch${z ? ' an' : ''}" aria-pressed="${!!z}" aria-label="${lang} geöffnet"><i></i></button><b>${lang}</b><span class="ed-tag-z"><input type="time" value="${v[0]}" aria-label="${lang} von"><span>bis</span><input type="time" value="${v[1]}" aria-label="${lang} bis"></span><span class="ed-tag-g">geschlossen</span></div>`; };
    haupt.innerHTML = kopf('Kontakt und Zeiten', '', '', Z.startseite) +
      `<form class="ed-form ed-form-k" id="edKontakt" novalidate><div class="ed-felder">
        <h3 class="ed-kb">Telefon</h3>
        <p class="ed-wo">Ändert sich in: Menü, Knöpfe und Fußzeile aller Seiten, Ticket, Impressum, Datenschutzerklärung, Firmendaten für Google.</p>
        ${feld('sales', 'Vertrieb', 'tel', k.sales)}${feld('support', 'Support', 'tel', k.support)}${feld('notfall', 'Notfall', 'tel', k.notfall)}
        <h3 class="ed-kb">Bürozeiten</h3>
        <p class="ed-wo">Ändert sich in: Menü, Fußzeile, Support, Über uns, Aktuelle Störungen, Sicherheits-Check, AGB (§ 8 Service-Zeiten), Firmendaten für Google. Das Ticket zeigt in dieser Zeit die Support-Nummer, sonst die Notfallnummer.</p>
        <div class="ed-tage">${I.TAGE.map(zeile).join('')}</div>
        <h3 class="ed-kb">Büro</h3>
        <p class="ed-wo">Ändert sich in: Fußzeile, Über uns, Team, Niederrhein und Ortsseiten, Impressum, Datenschutzerklärung (Datenschutzbeauftragter), AGB (§ 10 Fahrtkosten), Firmendaten für Google. Sätze wie „Du findest uns in Goch“ ändert ihr unter <a href="#seiten">Seiten und Texte</a>.</p>
        ${feld('adresse', 'Straße', 'text', k.adresse)}${feld('ort', 'PLZ und Ort', 'text', k.ort)}
        <h3 class="ed-kb">Firmensitz</h3>
        <p class="ed-wo">Ändert sich in: Impressum (Anbieter), Datenschutzerklärung (verantwortliche Stelle), Fußzeile der Newsletter-Mail. Das Büro bleibt davon unberührt.</p>
        ${feld('sitz', 'Straße', 'text', k.sitz)}${feld('sitzOrt', 'PLZ und Ort', 'text', k.sitzOrt)}
        <h3 class="ed-kb">E-Mail</h3>
        <p class="ed-wo">Ändert sich in: E-Mail-Knöpfe der jeweiligen Seiten, Fußzeile, Karriere, Firmendaten für Google. Die Adressen impressum@ und datenschutz@ stehen fest in den Texten unter <a href="#recht">Rechtliches</a>.</p>
        ${MAILS.map(([n, t]) => feld(n, t, 'email', k[n])).join('')}
       </div><p class="ed-leise ed-k-hinweis">Bürozeiten und Büroadresse stehen auch in den AGB. Nach einer Änderung unter <a href="#recht">Rechtliches</a> einen neuen Stand festlegen.</p><div class="ed-fb"><button class="btn" type="submit">Speichern</button></div></form>` + fuss('kontakt');
    $$('#edKontakt .ed-tag .ed-sch').forEach((b) => (b.onclick = () => { const an = b.getAttribute('aria-pressed') !== 'true', z = b.closest('.ed-tag'); b.setAttribute('aria-pressed', an); b.classList.toggle('an', an); z.classList.toggle('zu', !an); z.classList.remove('fehlt'); }));
    $('#edKontakt').onsubmit = (e) => {
      e.preventDefault();
      const neu = Object.fromEntries($$('[data-f]', e.target).map((x) => [x.dataset.f, x.value.trim()]));
      $$('.fehlt', e.target).forEach((x) => x.classList.remove('fehlt'));
      const halt = (n, text) => { const x = $(`[data-f="${n}"]`, e.target); x.closest('.ed-feld').classList.add('fehlt'); x.focus(); toast(text); };
      const tel = ['sales', 'support', 'notfall'].find((n) => !/^0\d[\d\s-]{5,}$/.test(neu[n])), mail = MAILS.map(([n]) => n).find((n) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(neu[n]));
      if (tel) return halt(tel, 'Telefon bitte national, z. B. 02823 8901434-00');
      neu.oeffnung = {};
      for (const z of $$('.ed-tag', e.target)) {
        const [a, b] = $$('input', z), an = $('.ed-sch', z).getAttribute('aria-pressed') === 'true', name = $('b', z).textContent;
        if (an && (!a.value || !b.value || b.value <= a.value)) { z.classList.add('fehlt'); (a.value ? b : a).focus(); toast(a.value && b.value ? name + ': Das Ende muss nach dem Beginn liegen' : name + ': Bitte beide Uhrzeiten eintragen'); return; }
        neu.oeffnung[z.dataset.tag] = an ? [a.value, b.value] : null;
      }
      if (!Object.values(neu.oeffnung).some(Boolean)) { toast('Mindestens ein Tag muss geöffnet sein'); return; }
      if (!neu.adresse) return halt('adresse', 'Bitte die Straße eintragen');
      if (!neu.sitz) return halt('sitz', 'Bitte die Straße des Firmensitzes eintragen');
      if (!/^\d{5}\s+\S/.test(neu.ort)) return halt('ort', 'Bitte PLZ und Ort, z. B. 47574 Goch');
      if (!/^\d{5}\s+\S/.test(neu.sitzOrt)) return halt('sitzOrt', 'Bitte PLZ und Ort, z. B. 47574 Goch');
      if (mail) return halt(mail, 'Bitte eine gültige E-Mail-Adresse');
      const NAME = { sales: 'Vertrieb', support: 'Support', notfall: 'Notfall', adresse: 'Straße Büro', ort: 'Ort Büro', sitz: 'Straße Firmensitz', sitzOrt: 'Ort Firmensitz', oeffnung: 'Bürozeiten', ...Object.fromEntries(MAILS.map(([n, t]) => [n, 'E-Mail ' + t])) };
      const was = [...new Set(Object.keys(neu).filter((n) => JSON.stringify(neu[n]) !== JSON.stringify(k[n])).map((n) => NAME[n]))];
      D.kontakt = neu; sichern('kontakt', was.length ? 'Geändert: ' + was.join(', ') : null); toast('Gespeichert'); zeige();
    };
  }
  function feld(k, label, typ, wert, kl = '') {
    const id = 'ed-' + k;
    const ein = typ === 'textarea' ? `<textarea id="${id}" data-f="${k}" rows="${k === 'zitat' || k === 'text' || k === 'kurz' ? 3 : 4}">${esc(wert)}</textarea>`
      : `<input id="${id}" data-f="${k}" type="${typ}" value="${esc(wert)}">`;
    return `<div class="ed-feld ${kl}"><label for="${id}">${label}</label>${ein}</div>`;
  }
  function zeigeForm() {
    const L = LISTEN[form.liste], w = form.wert, neu = form.i < 0;
    const teile = L.felder.map(([k, label, typ, kl = '']) => {
      if (typ === 'schalter') return `<div class="ed-feld voll ed-feld-sch"><button type="button" class="ed-sch${w[k] !== false ? ' an' : ''}" data-f="${k}" data-typ="schalter" aria-pressed="${w[k] !== false}"><i></i></button><span>${label}</span></div>`;
      if (typ === 'foto') return `<div class="ed-feld voll ed-feld-foto"><span class="ed-foto gross${w.foto ? ' mit' : ''}" id="edFotoB"${w.foto ? ` style="background-image:url(${w.foto})"` : ''}></span><span class="ed-foto-k"><label class="btn zw">Foto wählen<input type="file" accept="image/*" id="edFoto" hidden></label>${w.foto ? '<button type="button" class="ed-reset" id="edFotoWeg">Foto entfernen</button>' : ''}</span></div>`;
      if (typ === 'newsbild') return `<div class="ed-feld voll ed-feld-nbild"><span class="ed-lab">${label}</span><span class="ed-nbild${w.bild ? ' mit' : ''}" id="edNBildB"${w.bild ? ` style="background-image:url(${esc(w.bild)})"` : ''}>${w.bild ? '' : 'Noch kein Bild. Am besten 1200 × 630 Pixel, eigenes oder lizenziertes Bild, nie eines aus der Quelle.'}</span><span class="ed-foto-k"><label class="btn zw">${w.bild ? 'Bild ersetzen' : 'Bild wählen'}<input type="file" accept="image/*" id="edNBild" hidden></label>${w.bild ? '<button type="button" class="ed-reset" id="edNBildWeg">Bild entfernen</button>' : ''}</span></div>`;
      if (typ === 'ki') return `<div class="ed-feld voll"><span class="ed-lab">${label}</span><div class="ed-chips">${[['bildKi', 'Bild'], ['textKi', 'Text']].map(([f, t]) => `<label class="ed-chip"><input type="checkbox" data-f="${f}" data-typ="haken"${w[f] ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div><small class="ed-hilfe">Die Karte zeigt dann „Bild: KI-generiert“ bzw. „Text mit KI erstellt“.</small></div>`;
      if (typ === 'art') return `<div class="ed-feld ${kl}"><label for="ed-art">${label}</label><span class="ed-wahl"><span class="ed-ic" id="edArtIc">${I.svg(artVon(w.art).icon)}</span><select id="ed-art" data-f="art">${D.arten.map((a) => `<option value="${esc(a.id)}"${a.id === w.art ? ' selected' : ''}>${esc(a.titel)}</option>`).join('')}</select></span></div>`;
      if (typ === 'icon') return `<div class="ed-feld ${kl}"><span class="ed-lab">${label}</span><div class="ed-icons" role="group" aria-label="Icon">${Object.keys(I.ICONS).map((n) => `<button type="button" class="ed-icon${w.icon === n ? ' an' : ''}" data-icon="${n}" aria-pressed="${w.icon === n}" aria-label="Icon ${n}">${I.svg(n)}</button>`).join('')}</div></div>`;
      if (typ === 'kat') return `<div class="ed-feld ${kl}"><span class="ed-lab">${label}</span><div class="ed-chips">${KAT.map(([v, t]) => `<label class="ed-chip"><input type="checkbox" data-kat="${v}"${(w.kat || []).includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></div>`;
      if (typ.startsWith('seg:')) return `<div class="ed-feld ${kl}"><span class="ed-lab">${label}</span><div class="ed-seg" data-f="${k}" data-typ="seg">${typ.slice(4).split('|').map((o) => `<button type="button" data-o="${esc(o)}" class="${w[k] === o ? 'an' : ''}" aria-pressed="${w[k] === o}">${esc(o)}</button>`).join('')}</div></div>`;
      if (typ === 'seite') return `<div class="ed-feld ${kl}"><label for="ed-${k}">${label}</label><select id="ed-${k}" data-f="${k}">${gruppen(Object.keys(SEITEN)).map((g) => `<optgroup label="${esc(g.n)}">${g.ids.map((id) => `<option value="${id}"${w[k] === id ? ' selected' : ''}>${esc(SEITEN[id].t)} (${esc(SEITEN[id].pfad)})</option>`).join('')}</optgroup>`).join('')}</select></div>`;
      if (typ === 'bereich') return `<div class="ed-feld ${kl}"><label for="ed-${k}">${label}</label><select id="ed-${k}" data-f="${k}">${lxBereiche().map((b) => `<option${w[k] === b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></div>`;
      if (typ === 'lang') return `<div class="ed-feld ${kl}"><label for="ed-${k}">${label} <small class="ed-zahl" id="edZL"></small></label><textarea id="ed-${k}" data-f="${k}" rows="9">${esc(w[k])}</textarea></div>`;
      if (typ === 'zeilen') return `<div class="ed-feld ${kl}"><label for="ed-${k}">${label}</label><textarea id="ed-${k}" data-f="${k}" rows="3" spellcheck="false" placeholder="https://…">${esc(Array.isArray(w[k]) ? w[k].join('\n') : w[k] || '')}</textarea></div>`;
      if (typ.startsWith('select:')) { const o = typ.slice(7).split('|').map((x) => x.split('=')); return `<div class="ed-feld ${kl}"><label for="ed-${k}">${label}</label><select id="ed-${k}" data-f="${k}">${o.map(([v, t]) => `<option value="${esc(v)}"${(w[k] || '') === v ? ' selected' : ''}>${esc(t || v)}</option>`).join('')}</select></div>`; }
      return feld(k, label, typ, w[k], kl);
    }).join('');
    const ttl = { team: ['Neue Person', 'Person bearbeiten'], termine: ['Neuer Schulungstermin', 'Termin bearbeiten'], arten: ['Neue Schulungsart', 'Schulungsart bearbeiten'], news: ['Neuer Beitrag', 'Beitrag bearbeiten'], stellen: ['Neue Stelle', 'Stelle bearbeiten'], stimmen: ['Neue Kundenstimme', 'Kundenstimme bearbeiten'], banner: ['Neuer Hinweis', 'Hinweis bearbeiten'], weiter: ['Neue Weiterleitung', 'Weiterleitung bearbeiten'], lexikon: ['Neuer Begriff', 'Begriff bearbeiten'] }[form.liste][neu ? 0 : 1];
    haupt.innerHTML = `<div class="ed-kopf"><h2><button type="button" class="ed-zur" data-a="abbr" aria-label="Zurück zur Liste">${IC.zur}</button>${ttl}</h2></div>
      <form class="ed-form${L.vorschau ? ' mit-vorschau' : ''}" id="edForm" novalidate><div class="ed-felder">${teile}</div>
      ${L.vorschau ? '<aside class="ed-vor"><span class="ed-lab">So steht es auf der Website</span><div id="edVor"></div></aside>' : ''}
      <div class="ed-fb"><button class="btn" type="submit">Speichern</button><button type="button" class="btn zw" data-a="abbr">Abbrechen</button>${neu ? '' : `<button type="button" class="ed-weg-t" data-a="weg" data-i="${form.i}">Entfernen</button>`}</div></form>`;
    const f = $('#edForm');
    const lies = () => {
      $$('[data-f]', f).forEach((x) => {
        const k = x.dataset.f;
        if (x.dataset.typ === 'schalter') w[k] = x.classList.contains('an');
        else if (x.dataset.typ === 'haken') w[k] = x.checked;
        else if (x.dataset.typ === 'seg') w[k] = ($('button.an', x) || {}).dataset?.o || '';
        else w[k] = x.value;
      });
      if (L.felder.some((x) => x[2] === 'kat')) w.kat = $$('[data-kat]', f).filter((c) => c.checked).map((c) => c.dataset.kat);
    };
    const vorschau = () => {
      if (!L.vorschau) return;
      lies();
      if (typeof L.vorschau === 'function') { $('#edVor').innerHTML = L.vorschau(w); return; }
      const a = artVon(w.art), d = w.datum ? new Date(w.datum + 'T12:00') : null;
      const dat = d && !isNaN(d) ? `${['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][d.getDay()]}, ${d.getDate()}. ${I.datumLang(w.datum).split(' ')[1]}` : 'Datum fehlt';
      $('#edVor').innerHTML = `<div class="ed-vk"><span class="ed-ic gross">${I.svg(a.icon)}</span><div><b>${esc(a.titel)}</b><p>${esc(a.text)}</p><em>${dat}</em><em>${esc(w.zeit)} Uhr · ${esc(w.dauer)}</em><em>${esc(w.ort)}${w.hinweis ? ' · ' + esc(w.hinweis) : ''}</em><span class="ed-anf">Anfragen →</span></div></div>`;
      $('#edArtIc').innerHTML = I.svg(a.icon);
    };
    f.addEventListener('input', vorschau);
    f.addEventListener('click', (e) => { if (e.target.closest('.ed-sch, .ed-seg button, .ed-icon')) setTimeout(vorschau); });
    f.addEventListener('change', (e) => {
      if (e.target.id === 'ed-art') { const a = artVon(e.target.value); const du = $('#ed-dauer'); if (du && a.dauer) du.value = a.dauer; }
      vorschau();
    });
    f.addEventListener('click', (e) => {
      const s = e.target.closest('[data-typ="schalter"]'); if (s) { s.classList.toggle('an'); s.setAttribute('aria-pressed', s.classList.contains('an')); }
      const o = e.target.closest('.ed-seg button'); if (o) { $$('button', o.parentNode).forEach((b) => { b.classList.toggle('an', b === o); b.setAttribute('aria-pressed', b === o); }); }
      const ic = e.target.closest('.ed-icon'); if (ic) { w.icon = ic.dataset.icon; $$('.ed-icon', f).forEach((b) => { b.classList.toggle('an', b === ic); b.setAttribute('aria-pressed', b === ic); }); }
      vorschau();
    });
    const fi = $('#edFoto');
    if (fi) fi.onchange = () => {
      const datei = fi.files[0]; if (!datei) return;
      const img = new Image(); img.onload = () => {
        const c = document.createElement('canvas'), W = 360, H = 450, r = Math.max(W / img.width, H / img.height);
        c.width = W; c.height = H; const x = c.getContext('2d');
        x.drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r);
        lies(); w.foto = c.toDataURL('image/jpeg', 0.82); zeigeForm();
      };
      img.src = URL.createObjectURL(datei);
    };
    const fw = $('#edFotoWeg'); if (fw) fw.onclick = () => { lies(); w.foto = ''; zeigeForm(); };
    // Titelbild der News: auf 1200 × 630 zugeschnitten (passt auch als Vorschaubild beim Teilen), als JPEG im Browser-Speicher
    const nb = $('#edNBild');
    if (nb) nb.onchange = () => {
      const datei = nb.files[0]; if (!datei) return;
      const img = new Image(); img.onload = () => {
        const c = document.createElement('canvas'), W = 1200, H = 630, r = Math.max(W / img.width, H / img.height);
        c.width = W; c.height = H; c.getContext('2d').drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r);
        lies(); w.bild = c.toDataURL('image/jpeg', 0.8); zeigeForm();
      };
      img.onerror = () => toast('Dieses Bild lässt sich nicht lesen');
      img.src = URL.createObjectURL(datei);
    };
    const nw = $('#edNBildWeg'); if (nw) nw.onclick = () => { lies(); w.bild = ''; w.bildKi = false; zeigeForm(); };
    f.onsubmit = (e) => {
      e.preventDefault(); lies();
      const pflicht = { team: 'name', termine: 'datum', arten: 'titel', news: 'titel', stellen: 'titel', stimmen: 'zitat', banner: 'text', weiter: 'alt', lexikon: 't' }[form.liste];
      if (!String(w[pflicht] || '').trim()) { const x = $(`[data-f="${pflicht}"]`, f); if (x) { x.closest('.ed-feld').classList.add('fehlt'); x.focus(); } return; }
      if (L.pruefe) { const p = L.pruefe(w, form.i); if (p) { const x = $(`[data-f="${p[0]}"]`, f); if (x) { x.closest('.ed-feld').classList.add('fehlt'); x.focus(); } toast(p[1]); return; } }
      // Lexikon: Schlüssel geändert oder ausgeblendet, obwohl der Begriff verwendet wird → erst warnen
      if (L.stellen && form.i >= 0 && !form.ok) {
        const alt = D[form.liste][form.i], st = L.stellen(alt);
        const was = alt.k !== w.k ? 'Trotzdem Schlüssel ändern' : alt.sichtbar !== false && w.sichtbar === false ? 'Trotzdem ausblenden' : '';
        if (was && st.length) { warnen(stellenTitel(alt, st.length), st, was, () => { form.ok = true; f.requestSubmit(); }); return; }
      }
      if (form.liste === 'stimmen' && w.freigabe) w.beispiel = false;
      const gleich = form.i >= 0 && JSON.stringify(D[form.liste][form.i]) === JSON.stringify(w);
      if (form.i < 0) D[form.liste].push(w); else D[form.liste][form.i] = w;
      sichern(form.liste, gleich ? null : (form.i < 0 ? 'Neu: ' : 'Geändert: ') + eTitel(w)); form = null; toast('Gespeichert'); zeige();
    };
    vorschau();
    const zl = $('#edZL');
    if (zl) { const zaehle = () => { const n = $('#ed-l').value.trim().length; zl.textContent = `${n} Zeichen · Ziel 800 bis 1000`; zl.className = 'ed-zahl' + (n >= 800 && n <= 1000 ? ' ok' : n > 1000 ? ' zuviel' : ''); }; f.addEventListener('input', zaehle); zaehle(); }
    const erst = $('input:not([type=file]),textarea', f); if (erst && neu) erst.focus({ preventScroll: true });
  }

  /* ---- Klicks in Listen und Formularen ---- */
  let wegBest = null;
  haupt.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, i = +b.dataset.i, liste = form ? form.liste : ansicht, L = LISTEN[liste];
    if (bsKlick(a, b) || eKlick(a, b)) return;
    if (a === 'neu') { form = { liste, i: -1, wert: L.leer() }; zeige(); return; }
    if (a === 'bearb') { form = { liste, i, wert: kopie(D[liste][i]) }; zeige(); return; }
    if (a === 'abbr') { form = null; zeige(); return; }
    if (a === 'sicht') {
      const x = D[liste][i], an = () => { x.sichtbar = x.sichtbar === false; sichern(liste, (x.sichtbar ? 'Eingeblendet: ' : 'Ausgeblendet: ') + eTitel(x)); zeige(); };
      const st = L.stellen && x.sichtbar !== false ? L.stellen(x) : [];
      if (st.length) { warnen(stellenTitel(x, st.length), st, 'Trotzdem ausblenden', () => { an(); toast('Ausgeblendet'); }); return; }
      an(); return;
    }
    if (a === 'hoch' && i > 0) { D[liste].splice(i - 1, 0, D[liste].splice(i, 1)[0]); sichern(liste, 'Nach vorne geschoben: ' + eTitel(D[liste][i - 1])); zeige(); return; }
    if (a === 'runter' && i < D[liste].length - 1) { D[liste].splice(i + 1, 0, D[liste].splice(i, 1)[0]); sichern(liste, 'Nach hinten geschoben: ' + eTitel(D[liste][i + 1])); zeige(); return; }
    if (a === 'weg') {
      const sperre = L.vorEntfernen && L.vorEntfernen(D[liste][i]); if (sperre) { toast(sperre); return; }
      const st = L.stellen ? L.stellen(D[liste][i]) : [];
      if (st.length) { warnen(stellenTitel(D[liste][i], st.length), st, 'Trotzdem entfernen', () => { const t = eTitel(D[liste][i]); D[liste].splice(i, 1); sichern(liste, 'Entfernt: ' + t); form = null; toast('Entfernt'); zeige(); }); return; }
      if (wegBest !== b) { wegBest = b; b.classList.add('frage'); b.title = 'Nochmal klicken zum Entfernen'; if (b.classList.contains('ed-weg-t')) b.textContent = 'Wirklich entfernen?'; else toast('Nochmal klicken zum Entfernen'); setTimeout(() => { if (wegBest === b) { wegBest = null; b.classList.remove('frage'); if (b.classList.contains('ed-weg-t')) b.textContent = 'Entfernen'; } }, 3000); return; }
      wegBest = null; const wt = eTitel(D[liste][i]); D[liste].splice(i, 1); sichern(liste, 'Entfernt: ' + wt); form = null; toast('Entfernt'); zeige(); return;
    }
    if (a === 'reset') { zuruecksetzen(b.dataset.l || ansicht); toast('Ausgangsstand wiederhergestellt'); zeige(); return; }
    if (a === 'txreset') { const sn = decodeURIComponent(b.dataset.f.split('/').pop()).replace(/_v\d+\.html$/, ''); try { localStorage.removeItem('cloudvibe-texte-' + sn); } catch (x) {} const sT = b.dataset.f === Z.startseite ? 'Startseite' : (CV_SEITEN.find((s) => s.f === b.dataset.f) || {}).t || sn; protokoll(navTitel('seiten'), sT + ': Texte zurückgesetzt auf den Ausgangsstand'); toast('Texte der Seite zurückgesetzt'); zeige(); }
  });
  haupt.addEventListener('input', (e) => e.target.closest('.ed-feld')?.classList.remove('fehlt'));
  haupt.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ed-k-auf')) { e.preventDefault(); e.target.click(); } });

  /* ---- Erweiterungen in eigenen Dateien (Chat 29: seiten/editor_saison.js), angemeldet über window.CV_ED_ERW = [fn(api)] ----
     liste(name, standard) legt eine gespeicherte Liste an (wie STANDARD/D), danach EXTRA[name] = () => {…} für die Ansicht. */
  const API = {
    EXTRA, D, sichern, zuruecksetzen, geaendert, kopf, fuss, esc, $, $$, haupt, toast, IC, kopie, zeige: () => zeige(), START,
    liste(name, std) { STANDARD[name] = std; D[name] = kopie(gespeichert[name] || std); },
  };
  (window.CV_ED_ERW || []).forEach((f) => { try { f(API); } catch (e) { console.error('Editor-Erweiterung', e); } });

  /* ---- Navigation per Adresse (#team, #termine …) ---- */
  const route = () => { const h = location.hash.slice(1); ansicht = h === 'kontakt' || h === 'seiten' || LISTEN[h] || EXTRA[h] ? h : 'seiten'; form = null; seoForm = null; zeige(); scrollTo(0, 0); };
  addEventListener('hashchange', route);
  // Handy und Tablet (bis 900 px): Menüknopf statt einer Reihe mit 22 Punkten zum Wischen
  const navAuf = $('#edNavAuf'), navZeige = (auf) => { app.classList.toggle('nav-auf', auf); navAuf.setAttribute('aria-expanded', String(auf)); if (auf) { const o = $('#edNav a.on'); if (o) o.scrollIntoView({ block: 'center' }); } };
  navAuf.onclick = () => navZeige(!app.classList.contains('nav-auf'));
  $('#edNav').addEventListener('click', (e) => { if (e.target.closest('a')) navZeige(false); });
  app.addEventListener('keydown', (e) => { if (e.key === 'Escape' && app.classList.contains('nav-auf')) { navZeige(false); navAuf.focus(); } });
  haupt.addEventListener('pointerdown', () => navZeige(false));
  route();
  const demo = new URLSearchParams(location.search).get('form'); // Prüfhilfe: ?demo=drin&form=termine
  if (demo && LISTEN[demo]) { ansicht = demo; form = { liste: demo, i: -1, wert: LISTEN[demo].leer() }; if (demo === 'termine') form.wert.datum = '2027-03-10'; zeige(); }
})();
