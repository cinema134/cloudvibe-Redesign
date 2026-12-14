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
      ['Lukas M. Kowal', 'Geschäftsführung'], ['Anna Becker', 'Vertrieb und Beratung'], ['Jonas Hoffmann', 'Projektleitung Gesundheitswesen'],
      ['Sarah Peters', 'Systemadministration'], ['Tim Wagner', 'Support'], ['Laura Schmitz', 'Support und Kundenportal'], ['Max Jansen', 'Auszubildender Fachinformatik'],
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
    social: { linkedin: '', facebook: '', instagram: '', youtube: '', xing: '' },
    werbung: { ga: '', ads: '', gtm: '', meta: '' },
    dateien: { fw: { name: '', version: '', datum: '', url: '', daten: '' } },
    recht: { impressum: { stand: '', fassungen: [] }, datenschutz: { stand: '', fassungen: [] }, agb: { stand: '', fassungen: [] } },
    seo: {},
    alt: {},
    // Alte Adressen der bisherigen cloudvibe.de, die schon belegt sind (README Uebergabe_Coding, SEO_GEO_Luecken.md); Ziele vor Livegang bestätigen
    weiter: [['/gesundheitswesen/praxis-check', 'sicherheitscheck'], ['/it-fuer-arztpraxen', 'arztpraxen'], ['/ti-fuer-apotheken', 'apotheken'], ['/datev-support', 'datev'], ['/einsatzgebiet', 'niederrhein']]
      .map(([alt, ziel]) => ({ alt, ziel, sichtbar: true })),
    kontakt: { sales: I.START_TEL.sales, support: I.START_TEL.support, notfall: I.START_TEL.notfall, zeiten: I.START_ZEIT, adresse: I.START_ADR },
  };
  const SKEY = 'cloudvibe-karriere-stellen';
  const gespeichert = I.daten || {};
  const D = {};
  Object.keys(STANDARD).forEach((k) => (D[k] = kopie(gespeichert[k] || STANDARD[k])));
  try { D.stellen = JSON.parse(localStorage.getItem(SKEY)) || kopie(START.stellen || []); } catch (e) { D.stellen = kopie(START.stellen || []); }

  function sichern(liste) {
    if (liste === 'stellen') { try { localStorage.setItem(SKEY, JSON.stringify(D.stellen)); } catch (e) {} return; }
    gespeichert[liste] = D[liste];
    I.speichern(gespeichert);
  }
  function zuruecksetzen(liste) {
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
    raus: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  };
  const toast = (t) => {
    let el = $('#edToast');
    if (!el) { el = document.createElement('div'); el.id = 'edToast'; el.className = 'ed-toast'; document.body.appendChild(el); }
    el.textContent = t; el.classList.add('an'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('an'), 2600);
  };
  const schalter = (an, i, txt = true) => `<button type="button" class="ed-sch${an ? ' an' : ''}" data-a="sicht" data-i="${i}" aria-pressed="${an}"><i></i>${txt ? `<span>${an ? 'sichtbar' : 'versteckt'}</span>` : ''}</button>`;
  const knoepfe = (i, n) => `<span class="ed-akt"><button type="button" data-a="hoch" data-i="${i}" title="Nach oben"${i ? '' : ' disabled'}>${IC.hoch}</button><button type="button" data-a="bearb" data-i="${i}" title="Bearbeiten">${IC.stift}</button><button type="button" class="weg" data-a="weg" data-i="${i}" title="Entfernen">${IC.weg}</button></span>`;
  const kopf = (titel, zusatz, neu, ziel) => `<div class="ed-kopf"><h2>${titel}${zusatz ? ` <small>${zusatz}</small>` : ''}</h2><div class="ed-kopf-r">${ziel ? `<a class="ed-ansehen" href="${ziel}" target="_blank" rel="noopener">Auf der Website${IC.raus}</a>` : ''}${neu ? `<button type="button" class="btn ed-neu" data-a="neu">${IC.plus}${neu}</button>` : ''}</div></div>`;
  const fuss = (liste) => (geaendert(liste) ? `<p class="ed-fuss"><button type="button" class="ed-reset" data-a="reset">Ausgangsstand wiederherstellen</button></p>` : '');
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
      titel: 'Schulungsarten', neu: 'Art hinzufügen', ziel: Z.termin + '?art=schulung', zusatz: () => `${D.arten.length} Arten`,
      kopf: ['', 'Schulungsart', 'Kurztext', 'Termine', ''], spalten: '28px 1.2fr 1.6fr 96px 116px',
      zeile: (a, i) => { const n = D.termine.filter((t) => t.art === a.id && t.datum >= heuteIso).length; return `<span></span><span class="ed-art"><span class="ed-ic">${I.svg(a.icon)}</span><b>${esc(a.titel) || '<em>Ohne Namen</em>'}</b></span><span class="ed-leise ed-kurz">${esc(a.text)}</span><span class="ed-leise">${n || 'keine'}</span>`; },
      leer: () => ({ id: 'art' + Date.now().toString(36), titel: '', text: '', dauer: '2 Stunden', icon: 'hut' }),
      felder: [['titel', 'Name', 'text'], ['dauer', 'Übliche Dauer', 'text'], ['text', 'Kurztext', 'text', 'voll'], ['icon', 'Icon', 'icon', 'voll']],
      vorEntfernen: (a) => (D.termine.some((t) => t.art === a.id) ? 'Zu dieser Art gibt es Termine. Erst die Termine entfernen.' : ''),
    },
    news: {
      titel: 'News', neu: 'Beitrag hinzufügen', ziel: Z.news, zusatz: () => `${D.news.filter((n) => n.sichtbar !== false).length} auf der Website`,
      kopf: ['', 'Titel', 'Datum', 'Rubrik', 'Website', ''], spalten: '28px 2fr 0.9fr 1fr 128px 116px', sortiert: 'neu',
      zeile: (n, i) => `<span></span><b class="ed-kurz">${esc(n.titel) || '<em>Ohne Titel</em>'}</b><span>${esc(I.datumLang(n.datum))}</span><span class="ed-leise">${esc(n.rubrik)}</span>${schalter(n.sichtbar !== false, i)}`,
      leer: () => ({ titel: '', datum: heuteIso, rubrik: 'Unternehmen', kat: ['unternehmen'], text: '', beispiel: false, sichtbar: true }),
      felder: [['titel', 'Titel', 'text', 'voll'], ['datum', 'Datum', 'date'], ['rubrik', 'Rubrik', 'select:' + RUBRIK.join('|')], ['text', 'Kurztext', 'textarea', 'voll'], ['kat', 'Filter auf der News-Seite', 'kat', 'voll'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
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
  LISTEN.arten.karte = (a) => `<div class="ed-k-in"><span class="ed-ic gross">${I.svg(a.icon)}</span><b>${esc(a.titel) || ohne('Ohne Namen')}</b><p class="ed-leise ed-kurz">${esc(a.text)}</p><span class="ed-k-meta">${esc(a.dauer)}</span></div>`;
  LISTEN.arten.fussText = (a) => { const n = D.termine.filter((t) => t.art === a.id && t.datum >= heuteIso).length; return n ? `${n} ${n === 1 ? 'Termin' : 'Termine'}` : 'keine Termine'; };
  LISTEN.news.karte = (n) => `<div class="ed-k-in"><span class="ed-k-meta">${esc(n.rubrik)} · ${esc(I.datumLang(n.datum))}${n.beispiel ? ' <em class="ed-bsp">Beispiel</em>' : ''}</span><b class="ed-kurz">${esc(n.titel) || ohne('Ohne Titel')}</b><p class="ed-leise ed-kurz">${esc(n.text)}</p></div>`;
  LISTEN.stellen.karte = (s) => `<div class="ed-k-in"><span class="ed-k-meta">${esc([s.ort, s.art].filter(Boolean).join(' · '))}${s.beispiel ? ' <em class="ed-bsp">Beispiel</em>' : ''}</span><b>${esc(s.titel) || ohne('Ohne Titel')}</b><p class="ed-leise ed-kurz">${esc(s.kurz)}</p></div>`;
  LISTEN.stellen.fussText = () => '';
  LISTEN.stimmen.karte = (s) => { const br = (BRANCHE.find((b) => b[0] === s.branche) || ['', ''])[1], un = (UNTER.find((b) => b[0] === s.unterbereich) || ['', ''])[1]; const fehlt = !s.rolle || !s.ort || (s.offen && !s.freigabe); return `<div class="ed-k-in"><span class="ed-k-meta">${esc([br, s.unterbereich ? un : ''].filter(Boolean).join(' · '))}${s.beispiel ? ' <em class="ed-bsp">Beispiel</em>' : ''}${fehlt && !s.beispiel ? ' <em class="ed-bsp ed-fehlt">Angaben fehlen</em>' : ''}</span><blockquote class="ed-kurz ed-k-zitat">„${esc(s.zitat)}“</blockquote><b>${esc(s.name) || ohne('Ohne Namen')}</b><span class="ed-leise">${esc([s.rolle, s.betrieb, s.ort].filter(Boolean).join(', '))}</span></div>`; };

  LISTEN.banner = {
    titel: 'Hinweisbanner', neu: 'Hinweis hinzufügen', ziel: Z.startseite, zusatz: () => { const h = new Date().toISOString().slice(0, 10); const a = D.banner.filter((b) => b.sichtbar !== false && (!b.von || b.von <= h) && (!b.bis || b.bis >= h)); return a.length ? '1 aktiv auf der Website' : 'keiner aktiv'; },
    kopf: ['', 'Hinweis', 'Zeitraum', 'Art', 'Website', ''], spalten: '28px 2fr 1.1fr 0.7fr 128px 116px',
    zeile: (b, i) => `<span></span><b class="ed-kurz">${esc(b.text) || '<em>Ohne Text</em>'}</b><span class="ed-leise">${b.von || b.bis ? `${b.von ? datKurz(b.von).slice(4) : 'ab sofort'} bis ${b.bis ? datKurz(b.bis).slice(4) : 'offen'}` : 'immer'}</span><span class="ed-leise">${esc(b.art)}</span>${schalter(b.sichtbar !== false, i)}`,
    leer: () => ({ text: '', linktext: '', link: '', von: heuteIso, bis: '', art: 'Hinweis', sichtbar: true }),
    felder: [['text', 'Text', 'textarea', 'voll'], ['von', 'Sichtbar ab', 'date'], ['bis', 'Sichtbar bis', 'date'], ['linktext', 'Linktext (optional)', 'text'], ['link', 'Link (optional)', 'text'], ['art', 'Art', 'seg:Hinweis|Wichtig'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
  };

  /* ---- Weitere Bereiche: Bausteine, SEO, Social Media, Dateien, Rechtliches ---- */
  const SEITEN = START.seiten || {};
  const DATEI = Object.fromEntries([['startseite', Z.startseite]].concat(CV_SEITEN.map((s) => [s.id, s.f])));
  const schl = (id) => decodeURIComponent(String(DATEI[id] || '').split('/').pop()).replace(/_v\d+\.html$/, '');
  const seitenWahl = (aktiv, gruppe) => `<label class="ed-wahl-s"><span class="ed-lab">Seite</span><select id="edSeite">${Object.entries(SEITEN).filter(([id, s]) => !gruppe || s.m.length > 1).map(([id, s]) => `<option value="${id}"${id === aktiv ? ' selected' : ''}>${esc(s.t)}</option>`).join('')}</select></label>`;
  let bsSeite = 'startseite', seoForm = null;
  const modStand = (id) => {
    const S = SEITEN[id]; if (!S) return null;
    const std = { o: S.m.map((m) => m.id), an: S.m.filter((m) => m.an).map((m) => m.id) };
    let st = null; try { st = JSON.parse(localStorage.getItem('cloudvibe-module-' + schl(id))); } catch (e) {}
    if (!st || !Array.isArray(st.o)) return { st: std, std, eigen: false };
    st.o = st.o.filter((x) => std.o.includes(x)).concat(std.o.filter((x) => !st.o.includes(x)));
    return { st, std, eigen: true };
  };
  const modSichern = (id, st) => { try { localStorage.setItem('cloudvibe-module-' + schl(id), JSON.stringify(st)); } catch (e) {} };

  const EXTRA = {
    bausteine() {
      if (!SEITEN[bsSeite] || SEITEN[bsSeite].m.length < 2) bsSeite = Object.keys(SEITEN).find((k) => SEITEN[k].m.length > 1) || bsSeite;
      const S = SEITEN[bsSeite], M = modStand(bsSeite);
      if (!S || !M) { haupt.innerHTML = kopf('Bausteine je Seite', '', '', '') + '<p class="ed-leer">Keine Seiten gefunden.</p>'; return; }
      const name = (id) => (S.m.find((m) => m.id === id) || {}).n || id;
      const an = M.st.o.filter((x) => M.st.an.includes(x)), aus = M.st.o.filter((x) => !M.st.an.includes(x));
      // Bibliothek: Bausteine, die auf mehreren Seiten vorkommen
      const zaehl = {}; Object.values(SEITEN).forEach((s) => s.m.forEach((m) => { const n = m.n.replace(/\s*\((entfernt|bisher)\)$/, ''); (zaehl[n] = zaehl[n] || new Set()).add(s.t); }));
      const bib = Object.entries(zaehl).filter(([, v]) => v.size > 1).sort((a, b) => b[1].size - a[1].size).slice(0, 12);
      haupt.innerHTML = kopf('Bausteine je Seite', `${an.length} von ${S.m.length} sichtbar`, '', DATEI[bsSeite]) +
        `<div class="ed-bs"><div><div class="ed-werkzeug">${seitenWahl(bsSeite, true)}</div>
        <h3 class="ed-h3">Auf der Seite</h3><div class="ed-liste ed-bs-l">${an.map((id, i) => `<div class="ed-z"><span class="ed-bs-n"><i>${i + 1}</i><b>${esc(name(id))}</b></span><span class="ed-akt"><button type="button" data-a="bshoch" data-m="${esc(id)}" title="Nach oben"${i ? '' : ' disabled'}>${IC.hoch}</button><button type="button" data-a="bsrunter" data-m="${esc(id)}" title="Nach unten"${i < an.length - 1 ? '' : ' disabled'}>${IC.hoch.replace('M12 19V5M6 11l6-6 6 6', 'M12 5v14M6 13l6 6 6-6')}</button><button type="button" class="weg" data-a="bsaus" data-m="${esc(id)}" title="Von der Seite nehmen">${IC.weg}</button></span></div>`).join('') || '<p class="ed-leer">Keine Bausteine sichtbar.</p>'}</div>
        <h3 class="ed-h3">Verfügbar für diese Seite</h3><div class="ed-liste ed-bs-l">${aus.map((id) => `<div class="ed-z"><span class="ed-bs-n"><i>${IC.plus}</i><b>${esc(name(id))}</b></span><button type="button" class="btn zw ed-bearb" data-a="bsan" data-m="${esc(id)}">Hinzufügen</button></div>`).join('') || '<p class="ed-leer">Alle Bausteine sind auf der Seite.</p>'}</div>
        ${M.eigen ? '<p class="ed-fuss"><button type="button" class="ed-reset" data-a="bsreset">Ausgangsstand wiederherstellen</button></p>' : ''}</div>
        <aside class="ed-vor ed-bib"><span class="ed-lab">Bibliothek: Bausteine auf mehreren Seiten</span>${bib.map(([n, v]) => `<div class="ed-bib-z"><b>${esc(n)}</b><small>${v.size} Seiten</small></div>`).join('')}</aside></div>`;
      $('#edSeite').onchange = (e) => { bsSeite = e.target.value; zeige(); };
    },
    seo() {
      if (seoForm) return seoFormular();
      const l = Object.entries(SEITEN);
      const note = (id) => { const c = seoCheck(id), ok = c.filter((x) => x[1]).length; return { ok, n: c.length, kl: ok === c.length ? 'gruen' : ok >= c.length * 0.7 ? 'gelb' : 'rot' }; };
      const alle = l.map(([id]) => note(id)), gut = alle.filter((x) => x.kl === 'gruen').length;
      haupt.innerHTML = kopf('SEO je Seite', `${gut} von ${l.length} Seiten ohne Hinweis`, '', '') +
        `<div class="ed-suche"><input type="search" id="edSuche" placeholder="Seite suchen" aria-label="Seite suchen"></div>
        <div class="ed-liste" style="--sp:1.1fr 2fr 96px 120px 50px"><div class="ed-z ed-zk"><span>Seite</span><span>Titel in Google</span><span>Check</span><span>Suche</span><span></span></div>` +
        l.map(([id, s], i) => { const w = seoWert(id), c = alle[i]; return `<div class="ed-z" data-such="${esc(s.t.toLowerCase())}"><b>${esc(s.t)}</b><span class="ed-leise ed-kurz">${esc(w.seo)}</span><span class="ed-ampel ${c.kl}">${c.ok} von ${c.n}</span><span class="ed-leise">${w.ni ? 'nicht in Google' : 'in Google'}</span><span class="ed-akt"><button type="button" data-a="seobearb" data-s="${id}" title="Bearbeiten">${IC.stift}</button></span></div>`; }).join('') + '</div>' + fuss('seo');
      $('#edSuche').oninput = (e) => { const q = e.target.value.trim().toLowerCase(); $$('.ed-z[data-such]').forEach((z) => (z.hidden = q && !z.dataset.such.includes(q))); };
    },
    bilder() {
      const zeilen = [];
      Object.entries(SEITEN).forEach(([id, s]) => (s.bilder || []).forEach((b, i) => zeilen.push({ id, i, seite: s.t, art: b.t, datei: b.s, orig: b.a, wert: ((D.alt[id] || {})[i] ?? b.a) })));
      D.team.forEach((p, i) => { if (p.foto) zeilen.push({ team: i, seite: 'Team', art: 'Foto', datei: p.name, orig: '', wert: p.alt || '', auto: `${p.name}, ${p.rolle}`, foto: p.foto }); });
      const fehlt = zeilen.filter((z) => !z.wert && !z.auto).length;
      haupt.innerHTML = kopf('Bilder und Alt-Texte', zeilen.length ? `${zeilen.length} Bilder${fehlt ? `, ${fehlt} ohne Beschreibung` : ', alle beschrieben'}` : 'keine Bilder', '', '') +
        `<form id="edBilder" novalidate><div class="ed-liste ed-bilder" style="--sp:150px 64px 1fr 120px"><div class="ed-z ed-zk"><span>Seite</span><span>Bild</span><span>Beschreibung für Google und Screenreader</span><span></span></div>` +
        (zeilen.map((z, k) => `<div class="ed-z"><b>${esc(z.seite)}</b><span class="ed-bild-v${z.foto ? ' mit' : ''}"${z.foto ? ` style="background-image:url(${z.foto})"` : ''} title="${esc(z.datei || z.art)}">${z.foto ? '' : esc(z.art)}</span><input type="text" aria-label="Beschreibung Bild ${k + 1}" data-k="${k}" value="${esc(z.wert)}" placeholder="${esc(z.auto || 'Was ist zu sehen?')}"><span class="ed-ampel ${z.wert ? 'gruen' : z.auto ? 'gelb' : 'rot'}">${z.wert ? 'beschrieben' : z.auto ? 'automatisch' : 'fehlt'}</span></div>`).join('') || '<p class="ed-leer">Noch keine Bilder auf der Website.</p>') +
        `</div>${zeilen.length ? '<div class="ed-fb ed-fb-l"><button class="btn" type="submit">Speichern</button></div>' : ''}</form>` + fuss('alt');
      const f = $('#edBilder');
      f.onsubmit = (e) => {
        e.preventDefault();
        const alt = {}; let team = false;
        $$('input[data-k]', f).forEach((x) => {
          const z = zeilen[+x.dataset.k], v = x.value.trim();
          if (z.team !== undefined) { if ((D.team[z.team].alt || '') !== v) { D.team[z.team].alt = v; team = true; } return; }
          if (v !== z.orig) (alt[z.id] = alt[z.id] || {})[z.i] = v;
        });
        D.alt = alt; sichern('alt'); if (team) sichern('team');
        toast('Gespeichert'); zeige();
      };
      f.addEventListener('input', (e) => { const x = e.target.closest('input[data-k]'); if (!x) return; const st = x.nextElementSibling, z = zeilen[+x.dataset.k]; const v = x.value.trim(); st.className = 'ed-ampel ' + (v ? 'gruen' : z.auto ? 'gelb' : 'rot'); st.textContent = v ? 'beschrieben' : z.auto ? 'automatisch' : 'fehlt'; });
    },
    social() {
      const s = D.social, N = [['linkedin', 'LinkedIn'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['xing', 'Xing']];
      haupt.innerHTML = kopf('Social Media', `${N.filter(([k]) => s[k]).length} verlinkt`, '', Z.startseite) +
        `<form class="ed-form ed-form-k" id="edSocial" novalidate><div class="ed-felder">${N.map(([k, t]) => `<div class="ed-feld voll"><label for="ed-${k}">${t}</label><input id="ed-${k}" data-f="${k}" type="url" placeholder="https://www.${k}.com/…" value="${esc(s[k])}"></div>`).join('')}</div><div class="ed-fb"><button class="btn" type="submit">Speichern</button></div></form>` + fuss('social');
      $('#edSocial').onsubmit = (e) => {
        e.preventDefault();
        const neu = Object.fromEntries($$('[data-f]', e.target).map((x) => [x.dataset.f, x.value.trim()]));
        const falsch = Object.entries(neu).find(([, v]) => v && !/^https:\/\/[^\s.]+\.[^\s]+$/.test(v));
        if (falsch) { const x = $(`[data-f="${falsch[0]}"]`, e.target); x.closest('.ed-feld').classList.add('fehlt'); x.focus(); toast('Adresse bitte mit https:// beginnen'); return; }
        D.social = neu; sichern('social'); toast('Gespeichert'); zeige();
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
        D.werbung = neu; sichern('werbung'); toast('Gespeichert'); zeige();
      };
    },
    dateien() {
      const f = D.dateien.fw;
      haupt.innerHTML = kopf('Dateien', '', '', Z.support) +
        `<form class="ed-form ed-form-k" id="edDatei" novalidate><h3 class="ed-h3 ed-h3-f">Fernwartung</h3><div class="ed-felder">
        <div class="ed-feld voll ed-feld-foto"><span class="ed-datei">${f.name ? `<b>${esc(f.name)}</b><small>${f.daten ? Math.round(f.daten.length * 0.75 / 1024) + ' KB' : 'über Adresse'}${f.datum ? ' · ' + esc(datKurz(f.datum)) : ''}</small>` : '<b>Keine eigene Datei</b><small>Alle Download-Links nutzen die Adresse unten</small>'}</span><label class="btn zw">Datei ersetzen<input type="file" id="edFw" hidden></label></div>
        ${feld('url', 'Adresse der Datei', 'url', f.url, 'voll')}${feld('version', 'Version', 'text', f.version)}${feld('datum', 'Stand', 'date', f.datum)}
        </div><div class="ed-fb"><button class="btn" type="submit">Speichern</button><a class="ed-ansehen" href="${esc(f.daten || f.url || '#')}"${f.name ? ` download="${esc(f.name)}"` : ''}>Herunterladen testen${IC.raus}</a></div></form>` + fuss('dateien');
      const frm = $('#edDatei');
      $('#edFw').onchange = (e) => {
        const d = e.target.files[0]; if (!d) return;
        const lies2 = () => Object.fromEntries($$('[data-f]', frm).map((x) => [x.dataset.f, x.value.trim()]));
        const neu = Object.assign({}, f, lies2(), { name: d.name, datum: heuteIso });
        if (d.size > 1.5 * 1024 * 1024) { neu.daten = ''; D.dateien.fw = neu; sichern('dateien'); toast('Im Mockup nur bis 1,5 MB, bitte Adresse eintragen'); zeige(); return; }
        const r = new FileReader(); r.onload = () => { neu.daten = r.result; D.dateien.fw = neu; sichern('dateien'); toast('Datei ersetzt'); zeige(); }; r.readAsDataURL(d);
      };
      frm.onsubmit = (e) => {
        e.preventDefault();
        const w = Object.fromEntries($$('[data-f]', frm).map((x) => [x.dataset.f, x.value.trim()]));
        if (w.url && !/^https?:\/\//.test(w.url)) { $('[data-f="url"]', frm).closest('.ed-feld').classList.add('fehlt'); toast('Adresse bitte mit https:// beginnen'); return; }
        D.dateien.fw = Object.assign({}, f, w); sichern('dateien'); toast('Gespeichert'); zeige();
      };
    },
    recht() {
      const T = [['impressum', 'Impressum'], ['datenschutz', 'Datenschutz'], ['agb', 'AGB']];
      haupt.innerHTML = kopf('Rechtliches', '', '', Z.recht) + `<div class="ed-recht">${T.map(([k, t]) => { const r = D.recht[k]; return `<section class="ed-form ed-rk"><div class="ed-rk-k"><h3 class="ed-h3 ed-h3-f">${t}</h3><a class="btn zw ed-bearb" href="${esc(Z.recht)}?bearbeiten=1&amp;vom=editor#${k}">Text bearbeiten</a></div>
        <div class="ed-felder"><div class="ed-feld"><label for="ed-st-${k}">Stand</label><input id="ed-st-${k}" type="date" data-k="${k}" value="${esc(r.stand)}"></div><div class="ed-feld"><label for="ed-no-${k}">Notiz zur Fassung</label><input id="ed-no-${k}" type="text" data-n="${k}" placeholder="z. B. Newsletter ergänzt"></div></div>
        <div class="ed-fb"><button type="button" class="btn" data-a="rspeichern" data-k="${k}">Stand speichern</button><button type="button" class="btn zw" data-a="rfassung" data-k="${k}">Als neue Fassung festlegen</button></div>
        ${r.fassungen.length ? `<div class="ed-fass"><span class="ed-lab">Frühere Fassungen</span>${r.fassungen.map((x) => `<div><b>${esc(datKurz(x.stand))}</b><span class="ed-leise">${esc(x.notiz || '')}</span></div>`).join('')}</div>` : ''}</section>`; }).join('')}</div>` + fuss('recht');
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
      const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), W = 1200, H = 630, r = Math.max(W / img.width, H / img.height); c.width = W; c.height = H; c.getContext('2d').drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r); D.seo[id] = Object.assign({}, D.seo[id], jetzt(), { bild: c.toDataURL('image/jpeg', 0.75) }); sichern('seo'); seoFormular(); };
      img.src = URL.createObjectURL(d);
    };
    const ow = $('#edOgWeg'); if (ow) ow.onclick = () => { D.seo[id] = Object.assign({}, D.seo[id], jetzt(), { bild: '' }); sichern('seo'); seoFormular(); };
    f.onsubmit = (e) => {
      e.preventDefault();
      const j = jetzt();
      if (!j.seo) { $('#ed-seo').closest('.ed-feld').classList.add('fehlt'); $('#ed-seo').focus(); return; }
      D.seo[id] = { seo: j.seo, b: j.b, fokus: j.fokus, ni: !$('#edNi').classList.contains('an'), bild: (D.seo[id] || {}).bild || '' };
      sichern('seo'); seoForm = null; toast('Gespeichert'); zeige();
    };
  }

  /* ---- Weiterleitungen: alte Adresse → neue Seite (301 beim Livegang) ---- */
  LISTEN.weiter = {
    titel: 'Weiterleitungen', neu: 'Weiterleitung hinzufügen', ziel: '', zusatz: () => `${D.weiter.filter((x) => x.sichtbar !== false).length} aktiv`,
    kopf: ['', 'Alte Adresse', 'Neue Seite', 'Aktiv', ''], spalten: '28px 1.3fr 1.5fr 128px 116px',
    zeile: (x, i) => { const S = SEITEN[x.ziel]; return `<span></span><b class="ed-kurz ed-mono">${esc(x.alt)}</b><span class="ed-kurz">${S ? `${esc(S.t)} <a class="ed-leise ed-mono" href="${esc(DATEI[x.ziel] || '#')}" target="_blank" rel="noopener">${esc(S.pfad)}</a>` : '<em class="ed-rot">Zielseite fehlt</em>'}</span>${schalter(x.sichtbar !== false, i).replace(/>sichtbar<|>versteckt</, x.sichtbar !== false ? '>aktiv<' : '>aus<')}`; },
    leer: () => ({ alt: '/', ziel: 'startseite', sichtbar: true }),
    felder: [['alt', 'Alte Adresse (Pfad, z. B. /it-fuer-arztpraxen)', 'text', 'voll'], ['ziel', 'Neue Seite', 'select:' + Object.entries(SEITEN).map(([id, s]) => `${id}=${s.t} (${s.pfad})`).join('|'), 'voll'], ['sichtbar', 'Aktiv', 'schalter']],
    pruefe: (w, i) => {
      const a = String(w.alt).trim().replace(/^https?:\/\/(www\.)?cloudvibe\.de/, '').replace(/\/+$/, '') || '/';
      w.alt = a;
      if (!a.startsWith('/') || /\s/.test(a)) return ['alt', 'Alte Adresse bitte als Pfad, z. B. /it-fuer-arztpraxen'];
      const neuSeite = Object.values(SEITEN).find((s) => s.pfad === a);
      if (neuSeite) return ['alt', `Diese Adresse gehört zur neuen Seite „${neuSeite.t}“`];
      if (D.weiter.some((x, j) => j !== i && x.alt === a)) return ['alt', 'Für diese Adresse gibt es schon eine Weiterleitung'];
      if (!SEITEN[w.ziel]) return ['ziel', 'Bitte eine neue Seite wählen'];
      return null;
    },
  };

  function bsKlick(a, b) {
    const m = b.dataset.m;
    if (a.startsWith('bs')) {
      const M = modStand(bsSeite); if (!M) return true;
      const st = M.st, an = st.o.filter((x) => st.an.includes(x));
      if (a === 'bsreset') { try { localStorage.removeItem('cloudvibe-module-' + schl(bsSeite)); } catch (e) {} toast('Ausgangsstand wiederhergestellt'); zeige(); return true; }
      if (a === 'bsaus') st.an = st.an.filter((x) => x !== m);
      if (a === 'bsan') { st.an.push(m); const letzt = an[an.length - 1]; st.o = st.o.filter((x) => x !== m); st.o.splice(letzt ? st.o.indexOf(letzt) + 1 : st.o.length, 0, m); }
      if (a === 'bshoch' || a === 'bsrunter') {
        const j = an.indexOf(m), k = a === 'bshoch' ? j - 1 : j + 1; if (k < 0 || k >= an.length) return true;
        const x = st.o.indexOf(m), y = st.o.indexOf(an[k]); st.o[x] = an[k]; st.o[y] = m;
      }
      modSichern(bsSeite, st); toast(a === 'bsan' ? 'Hinzugefügt' : a === 'bsaus' ? 'Von der Seite genommen' : 'Verschoben'); zeige(); return true;
    }
    if (a === 'seobearb') { seoForm = b.dataset.s; zeige(); scrollTo(0, 0); return true; }
    if (a === 'seozur') { seoForm = null; zeige(); return true; }
    if (a === 'rspeichern' || a === 'rfassung') {
      const k = b.dataset.k, r = D.recht[k], neu = $(`[data-k="${k}"]`, haupt).value, notiz = $(`[data-n="${k}"]`, haupt).value.trim();
      if (!neu) { toast('Bitte ein Datum wählen'); return true; }
      if (a === 'rfassung' && r.stand && r.stand !== neu) r.fassungen.unshift({ stand: r.stand, notiz: r.notiz || '' });
      r.stand = neu; if (notiz) r.notiz = notiz;
      sichern('recht'); toast(a === 'rfassung' ? 'Neue Fassung festgelegt' : 'Gespeichert'); zeige(); return true;
    }
    return false;
  }

  /* ---- Ansichten ---- */
  let ansicht = 'seiten', form = null; // form: { liste, i (−1 = neu), wert }
  function zeige() {
    $$('#edNav a').forEach((a) => a.classList.toggle('on', a.dataset.v === ansicht));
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
    if (L.karte) {
      const kn = (i) => (L.sortiert ? knoepfe(i).replace(/<button type="button" data-a="hoch"[\s\S]*?<\/button>/, '') : knoepfe(i).replace('title="Nach oben"', 'title="Nach vorne"'));
      const sch = (x, i) => schalter(x.sichtbar !== false, i).replace('<button ', `<button title="${x.sichtbar !== false ? 'Sichtbar, zum Verstecken klicken' : 'Versteckt, zum Zeigen klicken'}" `);
      haupt.innerHTML = kopf(L.titel, L.zusatz(), L.neu, L.ziel) +
        (idx.length ? `<div class="ed-karten ed-karten-${liste}">${idx.map((i) => { const x = D[liste][i]; return `<article class="ed-k${x.sichtbar === false ? ' aus' : ''}"><div class="ed-k-auf" role="button" tabindex="0" data-a="bearb" data-i="${i}" title="Bearbeiten">${L.karte(x, i)}</div><div class="ed-k-fuss">${L.fussText ? `<span class="ed-leise">${L.fussText(x)}</span>` : sch(x, i)}${kn(i)}</div></article>`; }).join('')}</div>`
          : '<div class="ed-liste"><p class="ed-leer">Noch keine Einträge.</p></div>') + fuss(liste);
      return;
    }
    haupt.innerHTML = kopf(L.titel, L.zusatz(), L.neu, L.ziel) +
      `<div class="ed-liste" style="--sp:${L.spalten.replace(/^28px /, '')}"><div class="ed-z ed-zk">${L.kopf.slice(1).map((k) => `<span>${k}</span>`).join('')}</div>` +
      (idx.length ? idx.map((i) => `<div class="ed-z${D[liste][i].sichtbar === false ? ' aus' : ''}">${L.zeile(D[liste][i], i).replace(/^<span><\/span>/, '')}${L.sortiert ? knoepfe(i).replace(/<button type="button" data-a="hoch"[\s\S]*?<\/button>/, '') : knoepfe(i)}</div>`).join('')
        : '<p class="ed-leer">Noch keine Einträge.</p>') + '</div>' + fuss(liste);
  }
  function zeigeSeiten() {
    const sn = (f) => decodeURIComponent(f.split('/').pop()).replace(/_v\d+\.html$/, '');
    const n = (f) => { try { return Object.keys(JSON.parse(localStorage.getItem('cloudvibe-texte-' + sn(f))) || {}).length; } catch (e) { return 0; } };
    const titel = Object.fromEntries(CV_SEITEN.map((s) => [s.id, s.t]));
    const l = [{ id: 'startseite', t: 'Startseite', f: Z.startseite }].concat(CV_SEITEN.filter((s) => !['editor', 'login', 'konzepte', 'wellen', 'ticket'].includes(s.id)));
    const gesamt = l.reduce((a, s) => a + n(s.f), 0);
    haupt.innerHTML = kopf('Seiten und Texte', gesamt ? `${gesamt} ${gesamt === 1 ? 'Text' : 'Texte'} geändert` : `${l.length} Seiten`, '', '') +
      `<div class="ed-suche"><input type="search" id="edSuche" placeholder="Seite suchen" aria-label="Seite suchen"></div>` +
      `<div class="ed-liste" style="--sp:1.4fr 1fr 110px 290px"><div class="ed-z ed-zk"><span>Seite</span><span>Bereich</span><span>Geändert</span><span></span></div>` +
      l.map((s) => { const c = n(s.f); return `<div class="ed-z" data-such="${esc((s.t + ' ' + (titel[s.e] || '')).toLowerCase())}"><b>${esc(s.t)}</b><span class="ed-leise">${esc(titel[s.e] || 'Hauptseite')}</span><span class="ed-leise">${c ? `${c} ${c === 1 ? 'Text' : 'Texte'}` : '–'}</span><span class="ed-akt ed-akt-s">${c ? `<button type="button" class="ed-reset" data-a="txreset" data-f="${esc(s.f)}">Zurücksetzen</button>` : ''}<a class="btn zw ed-bearb" href="${esc(s.f)}?bearbeiten=1&amp;vom=editor">Seite bearbeiten</a></span></div>`; }).join('') + '</div>';
    $('#edSuche').oninput = (e) => { const q = e.target.value.trim().toLowerCase(); $$('.ed-z[data-such]').forEach((z) => (z.hidden = q && !z.dataset.such.includes(q))); };
  }
  function zeigeKontakt() {
    const k = D.kontakt;
    haupt.innerHTML = kopf('Kontakt und Zeiten', '', '', Z.startseite) +
      `<form class="ed-form ed-form-k" id="edKontakt"><div class="ed-felder">
        ${feld('sales', 'Telefon Beratung', 'text', k.sales)}${feld('support', 'Telefon Support', 'text', k.support)}${feld('notfall', 'Telefon Notfall', 'text', k.notfall)}
        ${feld('zeiten', 'Servicezeiten', 'text', k.zeiten)}${feld('adresse', 'Büro (Straße)', 'text', k.adresse, 'voll')}
       </div><div class="ed-fb"><button class="btn" type="submit">Speichern</button></div></form>` + fuss('kontakt');
    $('#edKontakt').onsubmit = (e) => {
      e.preventDefault();
      const neu = Object.fromEntries($$('[data-f]', e.target).map((x) => [x.dataset.f, x.value.trim()]));
      if (['sales', 'support', 'notfall'].some((n) => !/^0\d[\d\s-]{5,}$/.test(neu[n]))) { toast('Telefon bitte national, z. B. 02823 8901434-00'); return; }
      D.kontakt = neu; sichern('kontakt'); toast('Gespeichert'); zeige();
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
      if (typ === 'art') return `<div class="ed-feld ${kl}"><label for="ed-art">${label}</label><span class="ed-wahl"><span class="ed-ic" id="edArtIc">${I.svg(artVon(w.art).icon)}</span><select id="ed-art" data-f="art">${D.arten.map((a) => `<option value="${esc(a.id)}"${a.id === w.art ? ' selected' : ''}>${esc(a.titel)}</option>`).join('')}</select></span></div>`;
      if (typ === 'icon') return `<div class="ed-feld ${kl}"><span class="ed-lab">${label}</span><div class="ed-icons" role="group" aria-label="Icon">${Object.keys(I.ICONS).map((n) => `<button type="button" class="ed-icon${w.icon === n ? ' an' : ''}" data-icon="${n}" aria-pressed="${w.icon === n}" aria-label="Icon ${n}">${I.svg(n)}</button>`).join('')}</div></div>`;
      if (typ === 'kat') return `<div class="ed-feld ${kl}"><span class="ed-lab">${label}</span><div class="ed-chips">${KAT.map(([v, t]) => `<label class="ed-chip"><input type="checkbox" data-kat="${v}"${(w.kat || []).includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></div>`;
      if (typ.startsWith('seg:')) return `<div class="ed-feld ${kl}"><span class="ed-lab">${label}</span><div class="ed-seg" data-f="${k}" data-typ="seg">${typ.slice(4).split('|').map((o) => `<button type="button" data-o="${esc(o)}" class="${w[k] === o ? 'an' : ''}" aria-pressed="${w[k] === o}">${esc(o)}</button>`).join('')}</div></div>`;
      if (typ.startsWith('select:')) { const o = typ.slice(7).split('|').map((x) => x.split('=')); return `<div class="ed-feld ${kl}"><label for="ed-${k}">${label}</label><select id="ed-${k}" data-f="${k}">${o.map(([v, t]) => `<option value="${esc(v)}"${(w[k] || '') === v ? ' selected' : ''}>${esc(t || v)}</option>`).join('')}</select></div>`; }
      return feld(k, label, typ, w[k], kl);
    }).join('');
    const ttl = { team: ['Neue Person', 'Person bearbeiten'], termine: ['Neuer Schulungstermin', 'Termin bearbeiten'], arten: ['Neue Schulungsart', 'Schulungsart bearbeiten'], news: ['Neuer Beitrag', 'Beitrag bearbeiten'], stellen: ['Neue Stelle', 'Stelle bearbeiten'], stimmen: ['Neue Kundenstimme', 'Kundenstimme bearbeiten'], banner: ['Neuer Hinweis', 'Hinweis bearbeiten'], weiter: ['Neue Weiterleitung', 'Weiterleitung bearbeiten'] }[form.liste][neu ? 0 : 1];
    haupt.innerHTML = `<div class="ed-kopf"><h2><button type="button" class="ed-zur" data-a="abbr" aria-label="Zurück zur Liste">${IC.zur}</button>${ttl}</h2></div>
      <form class="ed-form${L.vorschau ? ' mit-vorschau' : ''}" id="edForm" novalidate><div class="ed-felder">${teile}</div>
      ${L.vorschau ? '<aside class="ed-vor"><span class="ed-lab">So steht es auf der Website</span><div id="edVor"></div></aside>' : ''}
      <div class="ed-fb"><button class="btn" type="submit">Speichern</button><button type="button" class="btn zw" data-a="abbr">Abbrechen</button>${neu ? '' : `<button type="button" class="ed-weg-t" data-a="weg" data-i="${form.i}">Entfernen</button>`}</div></form>`;
    const f = $('#edForm');
    const lies = () => {
      $$('[data-f]', f).forEach((x) => {
        const k = x.dataset.f;
        if (x.dataset.typ === 'schalter') w[k] = x.classList.contains('an');
        else if (x.dataset.typ === 'seg') w[k] = ($('button.an', x) || {}).dataset?.o || '';
        else w[k] = x.value;
      });
      if (L.felder.some((x) => x[2] === 'kat')) w.kat = $$('[data-kat]', f).filter((c) => c.checked).map((c) => c.dataset.kat);
    };
    const vorschau = () => {
      if (!L.vorschau) return;
      lies();
      const a = artVon(w.art), d = w.datum ? new Date(w.datum + 'T12:00') : null;
      const dat = d && !isNaN(d) ? `${['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][d.getDay()]}, ${d.getDate()}. ${I.datumLang(w.datum).split(' ')[1]}` : 'Datum fehlt';
      $('#edVor').innerHTML = `<div class="ed-vk"><span class="ed-ic gross">${I.svg(a.icon)}</span><div><b>${esc(a.titel)}</b><p>${esc(a.text)}</p><em>${dat}</em><em>${esc(w.zeit)} Uhr · ${esc(w.dauer)}</em><em>${esc(w.ort)}${w.hinweis ? ' · ' + esc(w.hinweis) : ''}</em><span class="ed-anf">Anfragen →</span></div></div>`;
      $('#edArtIc').innerHTML = I.svg(a.icon);
    };
    f.addEventListener('input', vorschau);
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
    f.onsubmit = (e) => {
      e.preventDefault(); lies();
      const pflicht = { team: 'name', termine: 'datum', arten: 'titel', news: 'titel', stellen: 'titel', stimmen: 'zitat', banner: 'text', weiter: 'alt' }[form.liste];
      if (!String(w[pflicht] || '').trim()) { const x = $(`[data-f="${pflicht}"]`, f); if (x) { x.closest('.ed-feld').classList.add('fehlt'); x.focus(); } return; }
      if (L.pruefe) { const p = L.pruefe(w, form.i); if (p) { const x = $(`[data-f="${p[0]}"]`, f); if (x) { x.closest('.ed-feld').classList.add('fehlt'); x.focus(); } toast(p[1]); return; } }
      if (form.liste === 'stimmen' && w.freigabe) w.beispiel = false;
      if (form.i < 0) D[form.liste].push(w); else D[form.liste][form.i] = w;
      sichern(form.liste); form = null; toast('Gespeichert'); zeige();
    };
    vorschau();
    const erst = $('input:not([type=file]),textarea', f); if (erst && neu) erst.focus({ preventScroll: true });
  }

  /* ---- Klicks in Listen und Formularen ---- */
  let wegBest = null;
  haupt.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, i = +b.dataset.i, liste = form ? form.liste : ansicht, L = LISTEN[liste];
    if (bsKlick(a, b)) return;
    if (a === 'neu') { form = { liste, i: -1, wert: L.leer() }; zeige(); return; }
    if (a === 'bearb') { form = { liste, i, wert: kopie(D[liste][i]) }; zeige(); return; }
    if (a === 'abbr') { form = null; zeige(); return; }
    if (a === 'sicht') { D[liste][i].sichtbar = D[liste][i].sichtbar === false; sichern(liste); zeige(); return; }
    if (a === 'hoch' && i > 0) { D[liste].splice(i - 1, 0, D[liste].splice(i, 1)[0]); sichern(liste); zeige(); return; }
    if (a === 'weg') {
      const sperre = L.vorEntfernen && L.vorEntfernen(D[liste][i]); if (sperre) { toast(sperre); return; }
      if (wegBest !== b) { wegBest = b; b.classList.add('frage'); b.title = 'Nochmal klicken zum Entfernen'; if (b.classList.contains('ed-weg-t')) b.textContent = 'Wirklich entfernen?'; else toast('Nochmal klicken zum Entfernen'); setTimeout(() => { if (wegBest === b) { wegBest = null; b.classList.remove('frage'); if (b.classList.contains('ed-weg-t')) b.textContent = 'Entfernen'; } }, 3000); return; }
      wegBest = null; D[liste].splice(i, 1); sichern(liste); form = null; toast('Entfernt'); zeige(); return;
    }
    if (a === 'reset') { zuruecksetzen(ansicht); toast('Ausgangsstand wiederhergestellt'); zeige(); return; }
    if (a === 'txreset') { const sn = decodeURIComponent(b.dataset.f.split('/').pop()).replace(/_v\d+\.html$/, ''); try { localStorage.removeItem('cloudvibe-texte-' + sn); } catch (x) {} toast('Texte der Seite zurückgesetzt'); zeige(); }
  });
  haupt.addEventListener('input', (e) => e.target.closest('.ed-feld')?.classList.remove('fehlt'));
  haupt.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ed-k-auf')) { e.preventDefault(); e.target.click(); } });

  /* ---- Navigation per Adresse (#team, #termine …) ---- */
  const route = () => { const h = location.hash.slice(1); ansicht = h === 'kontakt' || h === 'seiten' || LISTEN[h] || EXTRA[h] ? h : 'seiten'; form = null; seoForm = null; zeige(); scrollTo(0, 0); };
  addEventListener('hashchange', route);
  route();
  const demo = new URLSearchParams(location.search).get('form'); // Prüfhilfe: ?demo=drin&form=termine
  if (demo && LISTEN[demo]) { ansicht = demo; form = { liste: demo, i: -1, wert: LISTEN[demo].leer() }; if (demo === 'termine') form.wert.datum = '2027-03-10'; zeige(); }
})();
