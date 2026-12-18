/* ================= Konzept 51: Inhalte aus dem Editor (Leon 14.12.2026, „im Kundenportal mit admin/admin“) =================
   Nur Mockup: Der Editor (seiten/editor.*, Login admin/admin) speichert in diesem Browser (localStorage 'cloudvibe-inhalte').
   Jede Seite liest hier beim Laden, was geändert wurde, und zeigt es an. Ohne Änderungen bleibt alles wie gebaut.
   Gespeichert wird je Liste nur, was im Editor wirklich geändert wurde: team, arten, termine, news, stimmen, kontakt, lexikon (Chat 28) und weitere.
   Stellen nutzen den Speicher der Karriere-Seite ('cloudvibe-karriere-stellen'), Seitentexte den Bearbeiten-Modus (basis.js).
   Umsetzung in Odoo: siehe OPTIONEN.md → „Inhalte pflegen (Konzept 51)“; dort kommen die Daten aus Odoo, nicht aus dem Browser. */
const CV_INHALT = (function () {
  const KEY = 'cloudvibe-inhalte';
  // Fester Icon-Satz für Schulungsarten (Strich wie termin.html); ohne Auswahl „hut“
  const ICONS = {
    word: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h6"/>',
    excel: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9.5h17M3.5 15h17M9.5 3.5v17"/>',
    cyber: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5z"/>',
    schloss: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    backup: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    team: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.7.2 4.5 2.2 4.5 5"/>',
    ki: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z M18 15l.9 2.1 2.1.9-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/>',
    wlan: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M9 16a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>',
    hut: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6"/>',
  };
  const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.hut}</svg>`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const datumLang = (iso) => { const [j, m, t] = String(iso || '').split('-').map(Number); return j ? `${t}. ${MON[m - 1]} ${j}` : ''; };
  // Telefon: national „02823 8901434-60“ → Anzeige international „+49 2823 8901434-60“ und tel:-Link „+492823890143460“
  const telIntl = (n) => '+49 ' + String(n).trim().replace(/^0/, '');
  const telHref = (n) => '+49' + String(n).replace(/\D/g, '').replace(/^0/, '');
  const START_TEL = { sales: '{{SALES}}', support: '{{SUPPORT}}', notfall: '{{NOTFALL}}' };
  /* Kontakt und Zeiten (Endabnahme 16.12.2026): eine Quelle für Nummern, Bürozeiten, Büro und E-Mails. Bürozeiten je Wochentag (Leon 16.12.2026: kürzerer Freitag muss gehen),
     daraus entstehen alle Schreibweisen der Seite, die Firmendaten für Google und die Nummernwahl im Ticket (tags Support, sonst Notfall). */
  const TAGE = [['Mo', 'Montag', 'Monday'], ['Di', 'Dienstag', 'Tuesday'], ['Mi', 'Mittwoch', 'Wednesday'], ['Do', 'Donnerstag', 'Thursday'], ['Fr', 'Freitag', 'Friday'], ['Sa', 'Samstag', 'Saturday'], ['So', 'Sonntag', 'Sunday']];
  const START_KONTAKT = { sales: START_TEL.sales, support: START_TEL.support, notfall: START_TEL.notfall, 
    oeffnung: { Mo: ['08:00', '17:00'], Di: ['08:00', '17:00'], Mi: ['08:00', '17:00'], Do: ['08:00', '17:00'], Fr: ['08:00', '17:00'], Sa: null, So: null }, // je Tag [von, bis] oder null = geschlossen
    adresse: 'Von-Monschaw-Str. 12a', ort: '47574 Goch', sitz: 'Maria-Niemann-Weg 10', sitzOrt: '47574 Goch', // Büro und Firmensitz sind zwei Adressen
    mail: 'kontakt@cloudvibe.de', mailHc: 'wecare@cloudvibe.de', mailKu: 'weenable@cloudvibe.de', mailSupport: 'support@cloudvibe.de', mailJobs: 'hire@cloudvibe.de' };
  const kontaktDaten = (k) => {
    const r = Object.assign({}, START_KONTAKT);
    Object.keys(START_KONTAKT).forEach((n) => { if (k && k[n]) r[n] = k[n]; });
    // Stand vor dem 16.12.2026: Bürozeiten als freier Text „Mo bis Fr 8 bis 17 Uhr“
    const m = k && !k.oeffnung && /^(Mo|Di|Mi|Do|Fr|Sa|So)[a-z]* bis (Mo|Di|Mi|Do|Fr|Sa|So)[a-z]*,? (?:von )?(\d{1,2})(?::(\d\d))? bis (\d{1,2})(?::(\d\d))?/.exec(k.tagVon ? `${k.tagVon} bis ${k.tagBis} ${k.zeitVon} bis ${k.zeitBis}` : k.zeiten || '');
    if (m) { const z = [m[3].padStart(2, '0') + ':' + (m[4] || '00'), m[5].padStart(2, '0') + ':' + (m[6] || '00')]; r.oeffnung = Object.fromEntries(TAGE.map(([t], i) => [t, i >= tagNr(m[1]) && i <= tagNr(m[2]) ? z : null])); }
    return r;
  };
  const tagNr = (t) => TAGE.findIndex((x) => x[0] === t);
  // Aufeinanderfolgende Tage mit gleichen Zeiten zusammenfassen: [{ tage: [0,1,2,3], von, bis }, { tage: [4], von, bis }]
  const zeitGruppen = (k) => TAGE.reduce((l, [t], i) => {
    const z = k.oeffnung[t], g = l[l.length - 1];
    if (!z) return l;
    if (g && g.tage[g.tage.length - 1] === i - 1 && g.von === z[0] && g.bis === z[1]) g.tage.push(i); else l.push({ tage: [i], von: z[0], bis: z[1] });
    return l;
  }, []);
  // Alle Schreibweisen der Seite. Text: ganze Wendungen zum Tauschen. html: für Stellen mit Zeilenumbruch (data-zeit="zeilen|fuss|liste")
  const zeitTexte = (k) => {
    const g = zeitGruppen(k), tage = (x, i) => (x.tage.length === 1 ? TAGE[x.tage[0]][i] : TAGE[x.tage[0]][i] + (x.tage.length === 2 ? ' und ' : ' bis ') + TAGE[x.tage[x.tage.length - 1]][i]);
    const kurz = (z) => { const [h, m] = z.split(':'); return +h + (m === '00' ? '' : ':' + m); }, lang = (z) => +z.split(':')[0] + ':' + z.split(':')[1], voll = (z) => z;
    const uhr = (x, f) => `${f(x.von)} bis ${f(x.bis)} Uhr`, reihe = (f, zw) => g.map(f).join(zw);
    const komma = g.length === 1 ? ', ' : ' ';
    return {
      text: { kurz: reihe((x) => tage(x, 0) + ' ' + uhr(x, kurz), ', '), komma: reihe((x) => tage(x, 0) + komma + uhr(x, kurz), ', '), langKomma: reihe((x) => tage(x, 1) + komma + uhr(x, kurz), ', '),
        lang: reihe((x) => tage(x, 1) + ' von ' + uhr(x, lang), ' und '), satz: reihe((x) => tage(x, 1) + ' von ' + uhr(x, kurz), ' und '), agb: reihe((x) => tage(x, 1) + ' ' + uhr(x, voll), ' und ') },
      html: { zeilen: reihe((x) => tage(x, 1) + '<br>' + uhr(x, kurz), '<br>'), fuss: reihe((x) => tage(x, 1) + '<br> von ' + uhr(x, lang), '<br>'), liste: reihe((x) => tage(x, 0) + ', ' + uhr(x, kurz), '<br>') },
    };
  };

  // lokal = in diesem Browser geändert; start = aus dem Editor übernommener Stand für alle (bauen.mjs ← basis/inhalte_start.json); d = beides zusammen, Browser geht vor
  let lokal = null;
  try { lokal = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  const start = (CV_START_INHALT && CV_START_INHALT.inhalte) || {};
  const d = lokal || Object.keys(start).length ? Object.assign({}, start, lokal) : null;
  if (lokal && lokal.seo && start.seo) { d.seo = Object.assign({}, start.seo); Object.entries(lokal.seo).forEach(([s, e]) => (d.seo[s] = Object.assign({}, start.seo[s], e))); }
  // Begriffe, die es im Lexikon nicht (mehr) gibt, sind im Text ohne Erklärung
  if (typeof LEX !== 'undefined') [...document.querySelectorAll('.lx')].forEach((el) => { if (!LEX[el.dataset.lx]) { el.classList.remove('lx', 'an'); el.removeAttribute('tabindex'); el.removeAttribute('role'); } });

  /* ---- Fernwartungs-Programme (Leon 15.12.2026, Vorlage „Fernwartungs-Programme“) ----
     Liste je Programm { sys: win|mac|linux, cpu: x64|x86|arm64|alle, art: datei|link, name, daten, link, datum, start }.
     Die Website erkennt System und Prozessor des Besuchers und gibt die erste passende Datei der Liste; passt keine, bittet ein Hinweis um einen Anruf (basis.js).
     Regeln: Verrät der Browser das System nicht → Windows 64-Bit. 32-Bit (x86) läuft auf jedem Windows. Ohne bekannten Prozessor (Mac in Safari/Firefox) passt nur „jeder Prozessor“.
     Feste Adresse /fernwartung/cloudvibe-quicksupport.exe (alte Lesezeichen) liefert live die Datei für Windows 64-Bit. Ausgangsstand: nur die mitgebrachte Windows-Datei. */
  const FW_START = [{ sys: 'win', cpu: 'x86', art: 'datei', name: 'cloudvibe-quicksupport.exe', daten: '', link: '', datum: '', start: true }];
  const fwListe = (x) => {
    const dd = x && x.dateien;
    if (dd && Array.isArray(dd.prog)) return dd.prog;
    const l = JSON.parse(JSON.stringify(FW_START)), alt = dd && dd.fw; // Stand vor dem 15.12.: eine Datei oder ein Link in dateien.fw
    if (alt && (alt.daten || (alt.art === 'link' && alt.link))) Object.assign(l[0], alt.art === 'link' ? { art: 'link', link: alt.link } : { name: alt.name || l[0].name, daten: alt.daten }, { datum: alt.datum || '' });
    return l;
  };
  const fwPasst = (e, sys, cpu) => e.sys === sys && (e.cpu === 'alle' || (cpu && e.cpu === cpu) || (sys === 'win' && e.cpu === 'x86'));
  const fwWahl = (liste, sys, cpu) => (sys === 'mobil' ? null : liste.find((e) => fwPasst(e, sys, cpu) && (e.art === 'link' ? /^https:\/\//.test(e.link || '') : true)) || null);
  // System des Besuchers: erst aus dem User-Agent (sofort), dann genauer über userAgentData (Chrome, Edge)
  const ua = navigator.userAgent || '';
  const fwSys = { sys: 'win', cpu: 'x64', name: 'Windows' };
  if (/iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) Object.assign(fwSys, { sys: 'mobil', cpu: '', name: 'Handy oder Tablet' });
  else if (/Macintosh|Mac OS X/.test(ua)) Object.assign(fwSys, { sys: 'mac', cpu: '', name: 'Mac' });
  else if (/Linux|X11|CrOS/.test(ua)) Object.assign(fwSys, { sys: 'linux', cpu: /aarch64|arm/i.test(ua) ? 'arm64' : 'x64', name: 'Linux' });
  else if (/Windows/.test(ua)) fwSys.cpu = /ARM64|aarch64/i.test(ua) ? 'arm64' : /WOW64|Win64|x64/i.test(ua) ? 'x64' : 'x86';
  const prob = new URLSearchParams(location.search).get('fwsys'); // nur Prüfhilfe im Mockup: ?fwsys=mac-arm64 | mac | linux-x64 | win-arm64 | mobil
  if (prob) { const [s, c] = prob.split('-'); Object.assign(fwSys, { sys: s, cpu: c || '', name: { win: 'Windows', mac: 'Mac', linux: 'Linux', mobil: 'Handy oder Tablet' }[s] || s }); }
  const fwSetzen = () => {
    const e = fwWahl(fwListe(d), fwSys.sys, fwSys.cpu);
    $$a('a[data-fw]').forEach((a) => {
      a.dataset.fwKeins = e ? '' : '1';
      if (!e) return;
      if (e.art === 'link') { a.href = e.link; a.removeAttribute('download'); a.target = '_blank'; a.rel = 'noopener'; return; }
      a.removeAttribute('target');
      // Mockup: hochgeladene Datei als data-URL; ohne Upload bleibt href="#" (Übergabe: feste Adresse bzw. /fernwartung/<Dateiname>)
      const fest = a.dataset.fwPfad || '', ziel = e.start && fest ? fest : '/fernwartung/' + e.name;
      if (e.daten) { a.href = e.daten; a.setAttribute('download', ziel.split('/').pop()); }
      else if (a.getAttribute('href') !== '#') { a.href = ziel; a.setAttribute('download', ''); }
    });
  };
  const $$a = (s) => [...document.querySelectorAll(s)];
  if (!prob && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues && fwSys.sys !== 'mobil') {
    navigator.userAgentData.getHighEntropyValues(['architecture', 'bitness']).then((h) => {
      const c = h.architecture === 'arm' ? 'arm64' : h.architecture === 'x86' ? (h.bitness === '32' ? 'x86' : 'x64') : '';
      if (c && fwSys.sys !== 'mobil') { fwSys.cpu = c; fwSetzen(); }
    }).catch(() => {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fwSetzen); else fwSetzen();

  // News: Quelle und KI-Hinweis unter dem Kurztext (Leon 17.12.2026). Nur Text, denn die ganze Karte ist ein Link; der Link zur Quelle steht im Beitrag.
  const newsHinweis = (n) => { const t = [n.quelle ? 'Quelle: ' + esc(n.quelle) : '', n.textKi ? 'Text mit KI erstellt' : ''].filter(Boolean).join(' · '); return t ? `<span class="nk-hw">${t}</span>` : ''; };
  const K = kontaktDaten(d && d.kontakt), minuten = (z) => +z.split(':')[0] * 60 + +z.split(':')[1];
  const api = { KEY, ICONS, svg, esc, datumLang, newsHinweis, telIntl, telHref, START_TEL, START_KONTAKT, TAGE, kontaktDaten, kontakt: K, daten: d || {}, lokal: lokal || {}, start,
    zeitSatz: () => zeitTexte(K).text.satz, // „Montag bis Freitag von 8 bis 17 Uhr“
    offen: (tag, min) => { const z = K.oeffnung[TAGE[tag][0]]; return !!z && min >= minuten(z[0]) && min < minuten(z[1]); }, // tag 0 = Montag, min = Minuten seit Mitternacht
    FW_START, fwListe, fwWahl, fwSys,
    speichern(x) { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) { return false; } return true; } };
  if (!d) { leiste(); return api; }
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ZAHL = ['Keine', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];

  /* ---- Team ---- */
  if (d.team) {
    const sicht = d.team.filter((p) => p.sichtbar !== false);
    $$('.team-raster .portraits').forEach((box) => {
      box.innerHTML = sicht.map((p) => `<figure class="pt"><div class="pt-bild${p.foto ? ' mit-foto' : ''}"${p.foto ? ` style="background:url(${p.foto}) center/cover" role="img" aria-label="${esc(p.alt || [p.name, p.rolle].filter(Boolean).join(', '))}"` : ''}></div><figcaption><b>${esc(p.name)}</b><span>${esc(p.rolle)}</span></figcaption></figure>`).join('');
    });
    $$('.uhero .lead').forEach((l) => { if (/^Sieben Menschen/.test(l.textContent)) l.textContent = l.textContent.replace(/^Sieben Menschen/, (ZAHL[sicht.length] || sicht.length) + (sicht.length === 1 ? ' Mensch' : ' Menschen')); });
  }

  /* ---- Kundenzahl (Ersteinrichtung): auf Über uns in „Auf einen Blick“, nur wenn eingetragen ---- */
  if (d.firma && d.firma.kunden) $$('[data-kunden]').forEach((e) => { e.textContent = 'betreuen wir ' + String(d.firma.kunden).replace(/\s*Kunden\s*$/i, '') + ' Kunden'; });

  /* ---- News: Übersicht (alle sichtbaren, neueste zuerst) und Startseite (die drei neuesten) ---- */
  if (d.news) {
    const l = d.news.filter((n) => n.sichtbar !== false).sort((a, b) => String(b.datum).localeCompare(String(a.datum)));
    // Ziel je Karte (17.12.2026): News mit eigener Beitragsseite (Feld „seite“, notfalls über den Titel aus dem Ausgangsstand) führen dorthin,
    // die übrigen (Beispiele) zur Vorlage „newsbeitrag“
    const SEI = typeof CV_SEITEN !== 'undefined' ? CV_SEITEN : [];
    const ziel = (SEI.find((s) => s.id === 'newsbeitrag') || {}).f || ($$('a.nk')[0] ? $$('a.nk')[0].getAttribute('href') : '#');
    const seiteNach = Object.fromEntries((start.news || []).filter((x) => x.seite).map((x) => [x.titel, x.seite]));
    const seiteVon = (n) => n.seite || seiteNach[n.titel] || '';
    const hrefVon = (n) => (SEI.find((s) => s.id === seiteVon(n)) || {}).f || ziel;
    const karte = (n, mitKat) => `<a class="nk" href="${esc(hrefVon(n))}"${mitKat ? ` data-kat="${esc((n.kat || []).join(' '))}"` : ''}>${n.bild ? `<div class="nk-bild mit" role="img" aria-label="${esc(n.bildAlt || n.titel)}" style="background-image:url(${esc(n.bild)})">${n.bildKi ? '<span class="nk-ki">Bild: KI-generiert</span>' : ''}</div>` : '<div class="nk-bild"></div>'}<div class="nk-txt"><div class="nk-meta"><span>${esc(n.rubrik === 'Gesundheitswesen' ? BEGRIFF_START : n.rubrik)}</span><span><time datetime="${esc(n.datum)}">${datumLang(n.datum)}</time></span>${n.beispiel ? '<em class="st-bsp">Beispiel</em>' : ''}</div><h3>${esc(n.titel)}</h3><p>${esc(n.text)}</p>${newsHinweis(n)}</div></a>`;
    $$('.news-alle').forEach((box) => (box.innerHTML = l.map((n) => karte(n, true)).join('')));
    if (CV_SEITE_ID === 'startseite' || $$('.news-reihe').some((r) => !r.classList.contains('news-alle') && r.closest('#news'))) {
      $$('#news .news-reihe').forEach((box) => { if (!box.classList.contains('news-alle')) box.innerHTML = l.slice(0, 3).map((n) => karte(n, false)).join(''); });
    }
    // im Editor hinzugefügter Baustein „News“ (basis.js, Chat 27): die drei neuesten
    $$('section[data-neu="news"] .news-reihe').forEach((box) => (box.innerHTML = l.slice(0, 3).map((n) => karte(n, false)).join('')));
    // Beitragsseiten: „Weitere Beiträge“ = die drei neuesten ohne den eigenen
    $$('.news-weitere').forEach((box) => (box.innerHTML = l.filter((n) => seiteVon(n) !== CV_SEITE_ID).slice(0, 3).map((n) => karte(n, false)).join('')));
  }

  /* ---- Kundenstimmen: jeder Abschnitt mit data-st wird aus der Liste neu gefüllt (wie bauen.mjs → stimmenHtml) ---- */
  if (d.stimmen) {
    const S = d.stimmen.filter((s) => s.sichtbar !== false);
    const BR = { gesundheit: BEGRIFF_START, kanzlei: 'Kanzleien', unternehmen: 'Unternehmen' };
    const Q = '<svg class="st-q" viewBox="0 0 32 24" aria-hidden="true"><path d="M0 24V13.6C0 5.9 4.3 1.2 12 0l1.3 3.4C8.6 4.6 6.6 7.3 6.4 11H12v13H0zm19 0V13.6C19 5.9 23.3 1.2 31 0l1 3.4c-4.7 1.2-6.7 3.9-6.9 7.6H31v13H19z"/></svg>';
    const st = (s, br) => `<figure class="st"${br === 'data' ? ` data-b="${esc(s.branche)}"` : ''}>${br === true ? `<span class="st-br">${BR[s.branche]}</span>` : ''}${Q}<blockquote>„${esc(s.zitat)}“</blockquote><figcaption><b>${esc(s.name)}</b>${[s.rolle, s.betrieb, s.ort].some(Boolean) ? `<span>${esc([s.rolle, s.betrieb, s.ort].filter(Boolean).join(', '))}</span>` : ''}${s.beispiel ? '<em class="st-bsp">Beispiel</em>' : ''}</figcaption></figure>`;
    $$('section[data-st]').forEach((sec) => {
      const was = sec.dataset.st;
      let l, box;
      if (was === 'alle') { l = S; box = sec.querySelector('.st-raster'); if (box) box.innerHTML = l.map((s) => st(s, 'data')).join(''); }
      else if (was === 'start') { l = ['gesundheit', 'kanzlei', 'unternehmen'].map((b) => S.find((s) => s.branche === b)); box = sec.querySelector('.st-streifen'); if (l.some((s) => !s)) { sec.hidden = true; return; } if (box) box.innerHTML = l.map((s) => st(s, true)).join(''); }
      else { l = BR[was] ? S.filter((s) => s.branche === was).slice(0, 3) : S.filter((s) => s.unterbereich === was).slice(0, 1); box = sec.querySelector('.st-liste'); if (box) box.innerHTML = l.map((s) => st(s, false)).join(''); }
      sec.hidden = !l.length;
    });
  }

  /* ---- Kontakt und Zeiten: Nummern, Bürozeiten, Büroadresse und E-Mails überall tauschen (Text, tel:- und mailto:-Links, Firmendaten im JSON-LD).
     Die AGB ziehen mit (Leon 16.12.2026): Service-Zeiten (§ 8) und Büroanschrift (§ 10); die Zuschläge (§ 9) beziehen sich auf „Beginn/Ende der Service-Zeit“ und bleiben.
     Der Ort wechselt nur im Block mit der passenden Straße, Büro und Firmensitz haben heute dieselbe PLZ. ---- */
  if (d.kontakt) {
    const S = START_KONTAKT, paare = new Map();
    const paar = (a, b) => { if (a !== b) paare.set(a, b); };
    ['sales', 'support', 'notfall'].forEach((n) => {
      if (K[n] === S[n]) return;
      paar(S[n], K[n]); paar(telIntl(S[n]), telIntl(K[n])); paar('+4928238901434' + S[n].slice(S[n].lastIndexOf('-')), telIntl(K[n]));
      $$(`a[href="tel:${telHref(S[n])}"]`).forEach((a) => { a.href = 'tel:' + telHref(K[n]); });
    });
    ['mail', 'mailHc', 'mailKu', 'mailSupport', 'mailJobs'].forEach((n) => {
      if (K[n] === S[n]) return;
      paar(S[n], K[n]);
      $$(`a[href^="mailto:${S[n]}"]`).forEach((a) => { a.href = a.getAttribute('href').replace(S[n], K[n]); });
    });
    const zA = zeitTexte(S), zN = zeitTexte(K);
    if (zA.text.kurz !== zN.text.kurz) {
      Object.keys(zA.text).forEach((n) => paar(zA.text[n], zN.text[n]));
      $$('[data-zeit]').forEach((e) => { e.innerHTML = zN.html[e.dataset.zeit]; });
    }
    paar(S.adresse, K.adresse); paar(S.sitz, K.sitz);
    const ortNeu = K.ort !== S.ort || K.sitzOrt !== S.sitzOrt;
    if (paare.size || ortNeu) {
      const muster = paare.size ? new RegExp([...paare.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : null;
      const bueros = new Map(), amBuero = (el) => { const b = el.closest('address,p,dd,li,td') || el; if (!bueros.has(b)) bueros.set(b, b.textContent.includes(S.adresse) ? [S.ort, K.ort] : b.textContent.includes(S.sitz) ? [S.sitzOrt, K.sitzOrt] : null); return bueros.get(b); };
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) {
        const el = t.parentElement;
        if (!el || el.closest('script,style')) continue;
        const buero = ortNeu && amBuero(el); // vor dem Tauschen merken
        let neu = muster ? t.nodeValue.replace(muster, (x) => paare.get(x)) : t.nodeValue;
        if (buero) neu = neu.split(buero[0]).join(buero[1]);
        if (neu !== t.nodeValue) t.nodeValue = neu;
      }
    }
  }

  /* ---- SEO je Seite: Titel, Beschreibung, noindex, Vorschaubild ---- */
  const seo = d.seo && typeof CV_SEITE_ID !== 'undefined' && d.seo[CV_SEITE_ID];
  if (seo) {
    const meta = (sel, attr, wert) => { let m = document.head.querySelector(sel); if (!m) { m = document.createElement('meta'); const [k, v] = attr; m.setAttribute(k, v); document.head.appendChild(m); } m.setAttribute('content', wert); };
    if (seo.seo) { document.title = seo.seo; meta('meta[property="og:title"]', ['property', 'og:title'], seo.seo); }
    if (seo.b) { meta('meta[name="description"]', ['name', 'description'], seo.b); meta('meta[property="og:description"]', ['property', 'og:description'], seo.b); }
    if (typeof seo.ni === 'boolean') meta('meta[name="robots"]', ['name', 'robots'], seo.ni ? 'noindex,nofollow' : 'index,follow,max-image-preview:large');
    if (seo.bild) meta('meta[property="og:image"]', ['property', 'og:image'], seo.bild);
  }

  /* ---- Alt-Texte: Beschreibungen der Bilder je Seite (Reihenfolge wie im Generator editorSeiten()) ---- */
  if (d.alt && typeof CV_SEITE_ID !== 'undefined' && d.alt[CV_SEITE_ID]) {
    const els = $$('main img, main [role="img"]:not(.pt-bild)');
    Object.entries(d.alt[CV_SEITE_ID]).forEach(([i, t]) => { const el = els[+i]; if (!el) return; if (el.tagName === 'IMG') el.alt = t; else el.setAttribute('aria-label', t); });
  }

  /* ---- Social Media: Adressen der Symbole in der Fußzeile; leer = Symbol ausgeblendet ---- */
  if (d.social) {
    // Xing entfernt (Leon 14.12.2026: „wir arbeiten aktiv nur mit Meta und Google“)
    $$('.fuss .sozial-r, [data-sozial], .sozial-hero').forEach((reihe) => {
      let sicht = 0;
      $$('a[aria-label]', reihe).forEach((a) => {
        const url = d.social[a.getAttribute('aria-label').toLowerCase()];
        a.hidden = !url; a.style.display = url ? '' : 'none';
        if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; sicht++; }
      });
      const box = reihe.closest('.sozial') || reihe;
      box.style.display = sicht ? '' : 'none';
    });
  }

  /* ---- Telekonnekt-Shops (Leon 16.12.2026): Adressen der Knöpfe mit data-shop="neu|wechsler" auf Gesundheitswesen und Telematikinfrastruktur.
     Leeres Feld = Knopf ausgeblendet; sind beide leer, verschwindet der ganze Kasten. Eigener Schlüssel, damit die Adressen nicht in sameAs landen. ---- */
  if (d.shops) {
    $$('a[data-shop]').forEach((a) => {
      const url = d.shops[a.dataset.shop], ok = /^https:\/\//.test(url || '');
      a.hidden = !ok; a.style.display = ok ? '' : 'none';
      if (ok) a.href = url;
    });
    $$('.tk-shops, .hk-rechts').forEach((box) => {
      const l = $$('a[data-shop]', box);
      if (l.length && l.every((a) => a.hidden)) (box.closest('#shop') || box).style.display = 'none';
    });
  }

  /* ---- Firmendaten im JSON-LD (Chat 29): Social-Adressen als sameAs, Gründungsjahr als foundingDate (aus der Ersteinrichtung) ---- */
  if (d.social || d.kontakt || (d.firma && d.firma.gruendung)) {
    $$('script[type="application/ld+json"]').forEach((s) => {
      let j; try { j = JSON.parse(s.textContent); } catch (e) { return; }
      let geaendert = false;
      const firmen = (j['@graph'] || [j]).filter((o) => o && typeof o['@id'] === 'string' && /#firma$/.test(o['@id']) && o.name);
      firmen.forEach((f) => {
        if (d.social) { const urls = Object.values(d.social).filter((u) => typeof u === 'string' && /^https?:\/\//.test(u)); if (urls.length) { f.sameAs = [...new Set(urls)]; geaendert = true; } }
        if (d.kontakt) { // Endabnahme 16.12.2026: Firmendaten für Google folgen „Kontakt und Zeiten“
          const tel = (n) => '+' + telHref(n).replace(/\D/g, ''), o = /^(\d{5})\s+(.+)$/.exec(K.ort);
          f.telephone = tel(K.sales); f.email = K.mail;
          if (f.address) { f.address.streetAddress = K.adresse; if (o) { f.address.postalCode = o[1]; f.address.addressLocality = o[2]; } }
          f.openingHoursSpecification = zeitGruppen(K).map((g) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: g.tage.map((i) => TAGE[i][2]), opens: g.von, closes: g.bis }));
          (f.contactPoint || []).forEach((c) => { const sup = c.contactType === 'technical support'; c.telephone = tel(sup ? K.support : K.sales); c.email = sup ? K.mailSupport : K.mail; });
          geaendert = true;
        }
        if (d.firma && /^\d{4}$/.test(String(d.firma.gruendung || ''))) { f.foundingDate = String(d.firma.gruendung); geaendert = true; }
      });
      if (geaendert) s.textContent = JSON.stringify(j);
    });
  }

  /* Fernwartung: siehe oben „Fernwartungs-Programme“ (fwSetzen). Bei einem Link zeigen die Knöpfe direkt darauf;
     live leitet die feste Adresse /fernwartung/cloudvibe-quicksupport.exe per 302 auf die Datei für Windows 64-Bit weiter. */

  /* ---- Dokumente (PDF, Leon 15.12.2026): feste Adresse /dokumente/<name>.pdf je Dokument; Knöpfe mit data-dok="<schlüssel>".
     Nur Mockup: hochgeladene Datei wirkt als data-URL. Ausgeblendete Dokumente blenden ihre Knöpfe aus. */
  if (d.dateien && Array.isArray(d.dateien.dok)) {
    d.dateien.dok.forEach((x) => {
      $$(`a[data-dok="${x.k}"]`).forEach((a) => {
        if (x.sichtbar === false) { (a.closest('.sp-karte,.tk-anl') || a).style.display = 'none'; return; } // ohne PDF auch keine leere Karte
        if (x.daten && a.hasAttribute('data-dok-ansicht')) { // Vorschau: im neuen Tab ansehen statt laden (Browser sperren data-Adressen im Tab)
          a.onclick = async (e) => { e.preventDefault(); const w = window.open('', '_blank'); const u = URL.createObjectURL(await (await fetch(x.daten)).blob()); if (w) w.location = u; };
          return;
        }
        if (x.daten) { a.href = x.daten; a.setAttribute('download', (a.dataset.dokPfad || '').split('/').pop() || x.datei || ''); }
      });
    });
  }

  /* ---- Rechtliches: Stand je Rechtstext unter der Überschrift ---- */
  if (d.recht) {
    ['impressum', 'datenschutz', 'agb'].forEach((k) => {
      const r = d.recht[k], sec = document.getElementById(k);
      if (!r || !r.stand || !sec || !sec.classList.contains('recht')) return;
      const h = sec.querySelector('h2'); // Einzelseiten (15.12.2026) haben die Überschrift als h1 im Kopf
      let p = sec.querySelector('.recht-stand');
      // im Textblock oben einsetzen (neben h2 würde die Zeile die rechte Spalte belegen und den Text nach links schieben)
      if (!p) { p = document.createElement('p'); p.className = 'leise recht-stand'; const tx = sec.querySelector('.recht-text'); if (tx) tx.prepend(p); else h.after(p); }
      p.textContent = 'Stand: ' + datumLang(r.stand);
    });
  }

  /* ---- Hinweisbanner: der erste sichtbare im Zeitraum, oben über der Kopfleiste, schließbar je Sitzung ---- */
  if (d.banner && !document.body.classList.contains('edseite')) {
    const heute = new Date().toISOString().slice(0, 10);
    const b = d.banner.find((x) => x.sichtbar !== false && x.text && (!x.von || x.von <= heute) && (!x.bis || x.bis >= heute));
    let zu = false; try { zu = sessionStorage.getItem('cloudvibe-banner-zu') === b?.text; } catch (e) {}
    if (b && !zu) {
      const el = document.createElement('div');
      el.className = 'cv-hinweis' + (b.art === 'Wichtig' ? ' wichtig' : '');
      el.setAttribute('role', 'status');
      el.innerHTML = `<span>${esc(b.text)}${b.link ? ` <a href="${esc(b.link)}">${esc(b.linktext || 'Mehr')}</a>` : ''}</span><button type="button" aria-label="Hinweis schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
      el.querySelector('button').onclick = () => { el.remove(); document.body.classList.remove('mit-hinweis'); try { sessionStorage.setItem('cloudvibe-banner-zu', b.text); } catch (e) {} };
      const css = document.createElement('style');
      css.textContent = '.cv-hinweis{position:fixed;top:0;left:0;right:0;z-index:60;min-height:40px;display:flex;align-items:center;justify-content:center;gap:14px;padding:8px 52px;background:#2D6CDF;color:#fff;font-size:14.5px;line-height:1.35;text-align:center}.cv-hinweis.wichtig{background:#C0392B}.cv-hinweis a{color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:3px}.cv-hinweis button{position:absolute;right:12px;top:50%;transform:translateY(-50%);width:30px;height:30px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;display:grid;place-items:center}.cv-hinweis svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}body.mit-hinweis{padding-top:40px}body.mit-hinweis .kopf{top:64px}@media(max-width:700px){.cv-hinweis{font-size:13.5px;padding:8px 46px 8px 14px;text-align:left;justify-content:flex-start}}';
      document.head.appendChild(css);
      document.body.prepend(el);
      document.body.classList.add('mit-hinweis');
    }
  }

  /* ---- Werbung und Statistik (Leon 14.12.2026, Chat 26): Tags erst nach Zustimmung (Cookie-Abfrage in basis.js, Consent Mode v2).
     Google Analytics → Statistik, Google Ads und Meta-Pixel → Marketing, Tag Manager → Statistik oder Marketing.
     Nur Mockup: statt der echten Skripte ein nicht ausgeführter Platzhalter <script type="text/plain" data-cv-tag>, damit nichts an Google oder Meta geht. ---- */
  if (d.werbung && !document.body.classList.contains('edseite')) {
    const w = d.werbung;
    const laden = (z) => {
      [['ga', w.ga, z.statistik], ['ads', w.ads, z.marketing], ['gtm', w.gtm, z.statistik || z.marketing], ['meta', w.meta, z.marketing]].forEach(([k, id, ok]) => {
        if (!id || !ok || document.querySelector(`script[data-cv-tag="${k}"]`)) return;
        const s = document.createElement('script');
        s.type = 'text/plain'; s.dataset.cvTag = k; s.dataset.id = id;
        s.textContent = `/* Mockup: live lädt hier ${{ ga: 'Google Analytics', ads: 'Google Ads', gtm: 'Google Tag Manager', meta: 'Meta-Pixel' }[k]} ${id} */`;
        document.head.appendChild(s);
      });
    };
    laden(window.CV_ZUSTIMMUNG || {});
    addEventListener('cv-zustimmung', (e) => laden(e.detail || {}));
  }

  /* ---- Lexikon (Chat 28): Erklärungen im Text (LEX aus basis/lexikon.js) und Lexikon-Seite aus der Editor-Liste.
     Ausgeblendete oder entfernte Begriffe: im Text ohne Erklärung, auf der Lexikon-Seite nicht gelistet. Aufbau der Seite wie bauen.mjs → lexikonHtml(). ---- */
  if (d.lexikon && typeof LEX !== 'undefined') {
    const escB = (s) => esc(s).replace(/&lt;(\/?)b&gt;/g, '<$1b>'); // <b> aus den Ausgangstexten bleibt
    const L = d.lexikon.filter((e) => e.sichtbar !== false && e.k && e.t).sort((a, b) => a.t.localeCompare(b.t, 'de'));
    Object.keys(LEX).forEach((k) => delete LEX[k]);
    L.forEach((e) => (LEX[e.k] = { t: escB(e.t), b: esc(e.b), d: escB(e.d) }));
    $$('.lx').forEach((el) => { if (!LEX[el.dataset.lx]) { el.classList.remove('lx', 'an'); el.removeAttribute('tabindex'); el.removeAttribute('role'); } });
    const box = document.getElementById('lxSuche') && document.querySelector('.lx-ab > .wrap');
    if (box) {
      const fest = (s) => s.replace(/§ (\d)/g, '§&nbsp;$1').replace(/SGB ([IVX]+)\b/g, 'SGB&nbsp;$1').replace(/Art\. (\d)/g, 'Art.&nbsp;$1').replace(/(\d) (GB|MB|TB|Mbit|Min\.?|Stunden|Tage|%)/g, '$1&nbsp;$2')
        .replace(/(\d{1,2})\. (Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b/g, '$1.&nbsp;$2');
      const absaetze = (s) => s.split(/\n\s*\n/).map((p) => `<p>${fest(escB(p.trim()))}</p>`).join('');
      const ohne = (s) => String(s).replace(/<[^>]+>/g, '');
      const ber = (b) => (b === 'Gesundheitswesen' ? BEGRIFF_START : esc(b));
      const buchst = (e) => { const c = e.t[0].toUpperCase(); return /[A-ZÄÖÜ]/.test(c) ? c.replace('Ä', 'A').replace('Ö', 'O').replace('Ü', 'U') : '#'; };
      const gr = {}; L.forEach((e) => (gr[buchst(e)] = gr[buchst(e)] || []).push(e));
      const REIHE = ['Gesundheitswesen', 'Technik', 'Software', 'Recht'], rang = (b) => (REIHE.includes(b) ? REIHE.indexOf(b) : 99);
      const bereiche = [...new Set(L.map((e) => e.b))].sort((a, b) => rang(a) - rang(b));
      const alle = (gr['#'] ? ['#'] : []).concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
      const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'cloudvibe IT-Lexikon', inLanguage: 'de-DE', hasDefinedTerm: L.map((e) => ({ '@type': 'DefinedTerm', '@id': '#lx-' + e.k, name: ohne(e.t), description: ohne(e.d), inDefinedTermSet: 'cloudvibe IT-Lexikon' })) };
      box.innerHTML = `<div class="lx-werkzeug">
  <label class="lx-suche"><span class="sr">Begriff suchen</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" id="lxSuche" placeholder="Begriff suchen" autocomplete="off"></label>
  <div class="nf" role="group" aria-label="Nach Bereich filtern"><button type="button" data-lxb="alle" class="on">Alle</button>${bereiche.map((b) => `<button type="button" data-lxb="${esc(b)}">${ber(b)}</button>`).join('')}</div>
 </div>
 <nav class="lx-abc" aria-label="Alphabet">${alle.map((c) => (gr[c] ? `<a href="#lx-${c === '#' ? '0' : c}">${c}</a>` : `<span>${c}</span>`)).join('')}</nav>
 <div class="lx-gruppen">${Object.keys(gr).sort((a, b) => a.localeCompare(b, 'de')).map((c) => `<section class="lx-gruppe" id="lx-${c === '#' ? '0' : c}" aria-label="Buchstabe ${c}"><div class="lx-bst" aria-hidden="true">${c}</div><dl>${gr[c].map((e) => `<div class="lx-eintrag" id="lx-${esc(e.k)}" data-lxb="${esc(e.b)}"><dt>${escB(e.t)}<span class="lx-ber">${ber(e.b)}</span></dt><dd>${fest(escB(e.d))}${e.l ? `<details class="lx-mehr"><summary>Mehr lesen<span class="sr"> zu ${esc(ohne(e.t))}</span></summary><div class="lx-lang">${absaetze(e.l)}${lexQuellen(e.q)}</div></details>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}</div>
 <p class="lx-leer leise" hidden>Kein Begriff gefunden. Schreib uns, wenn dir eine Erklärung fehlt.</p>`;
      const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); box.appendChild(s);
    }
  }

  leiste();
  return api;

  /* ---- Aus dem Editor geöffnet (?vom=editor): schmale Leiste „Zurück zum Editor“ ---- */
  function leiste() {
    if (new URLSearchParams(location.search).get('vom') !== 'editor' || typeof CV_SEITEN === 'undefined') return;
    const ed = CV_SEITEN.find((s) => s.id === 'editor');
    if (!ed) return;
    const b = document.createElement('div');
    b.className = 'ed-zurueck';
    b.innerHTML = '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Zurück zum Editor</button>';
    b.querySelector('button').onclick = () => { dispatchEvent(new Event('pagehide')); location.href = ed.f + '#seiten'; };
    const fertig = document.getElementById('edtFertig'); if (fertig) fertig.hidden = true; // ein Ausgang reicht: zurück zum Editor
    const css = document.createElement('style');
    css.textContent = '.ed-zurueck{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:9999}.ed-zurueck button{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:100px;background:#14171C;color:#fff;font:700 14.5px/1 inherit;font-family:inherit;padding:12px 20px 12px 16px;cursor:pointer;white-space:nowrap;box-shadow:0 18px 44px -18px rgba(0,0,0,.6)}.ed-zurueck svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#edtFertig[hidden]{display:none!important}';
    document.head.appendChild(css);
    document.body.appendChild(b);
  }
})();
