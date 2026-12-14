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
      felder: [['foto', 'Foto', 'foto'], ['name', 'Name', 'text', 'voll'], ['rolle', 'Rolle', 'text', 'voll'], ['sichtbar', 'Auf der Website zeigen', 'schalter']],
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

  /* ---- Ansichten ---- */
  let ansicht = 'seiten', form = null; // form: { liste, i (−1 = neu), wert }
  function zeige() {
    $$('#edNav a').forEach((a) => a.classList.toggle('on', a.dataset.v === ansicht));
    if (form) return zeigeForm();
    if (ansicht === 'seiten') return zeigeSeiten();
    if (ansicht === 'kontakt') return zeigeKontakt();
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
    const ttl = { team: ['Neue Person', 'Person bearbeiten'], termine: ['Neuer Schulungstermin', 'Termin bearbeiten'], arten: ['Neue Schulungsart', 'Schulungsart bearbeiten'], news: ['Neuer Beitrag', 'Beitrag bearbeiten'], stellen: ['Neue Stelle', 'Stelle bearbeiten'], stimmen: ['Neue Kundenstimme', 'Kundenstimme bearbeiten'] }[form.liste][neu ? 0 : 1];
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
      const pflicht = { team: 'name', termine: 'datum', arten: 'titel', news: 'titel', stellen: 'titel', stimmen: 'zitat' }[form.liste];
      if (!String(w[pflicht] || '').trim()) { const x = $(`[data-f="${pflicht}"]`, f); if (x) { x.closest('.ed-feld').classList.add('fehlt'); x.focus(); } return; }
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

  /* ---- Navigation per Adresse (#team, #termine …) ---- */
  const route = () => { const h = location.hash.slice(1); ansicht = h === 'kontakt' || h === 'seiten' || LISTEN[h] ? h : 'seiten'; form = null; zeige(); scrollTo(0, 0); };
  addEventListener('hashchange', route);
  route();
  const demo = new URLSearchParams(location.search).get('form'); // Prüfhilfe: ?demo=drin&form=termine
  if (demo && LISTEN[demo]) { ansicht = demo; form = { liste: demo, i: -1, wert: LISTEN[demo].leer() }; if (demo === 'termine') form.wert.datum = '2027-03-10'; zeige(); }
})();
