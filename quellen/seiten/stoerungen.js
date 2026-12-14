/* Aktuelle Störungen (Konzept 49, Ausbau 14.12.2026). Daten aus seiten/status_lage.js (CV_LAGE), alle 5 Minuten neu.
   Mit Daten: body.lg-da (zeigt Gesamtstatus, Symbolraster, Verlauf und Wartungen), ohne Daten nur die Link-Kacheln.
   Beim Speichern (Bearbeiten) wird der Live-Stand nicht in die Datei geschrieben. Prüfhilfe ?lage=demo | ?lage=aus. */
(function () {
  if (typeof CV_LAGE === 'undefined' || !document.querySelector('.lg-raster')) return;
  const B = document.body, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const el = (tag, kl, txt) => { const e = document.createElement(tag); if (kl) e.className = kl; if (txt != null) e.textContent = txt; return e; };
  const TAG = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const datum = (iso) => TAG.format(new Date(iso)).replace(',', '');
  function dauer(ms) {
    const m = Math.max(1, Math.round(ms / 60000));
    if (m < 60) return m + ' Min.';
    const h = Math.floor(m / 60), r = m % 60;
    return h + ' Std.' + (r ? ' ' + r + ' Min.' : '');
  }

  function zeichnen(d) {
    B.classList.toggle('lg-da', !!d);
    if (!d) return;
    // Gesamtstatus
    const g = CV_LAGE.gesamt(d), f = $('[data-lage="gesamt"]');
    f.dataset.s = g.s;
    $('.lg-gt', f).textContent = g.titel;
    $('.lg-gz', f).textContent = g.zusatz + ' · Stand ' + CV_LAGE.uhrzeit(d.stand) + ' Uhr';
    // Symbol je Dienst
    d.ti.dienste.forEach((x) => {
      const li = $(`.lg-dienste [data-d="${x.id}"]`);
      if (!li) return;
      li.dataset.s = x.s;
      $('.lg-st', li).textContent = CV_LAGE.TEXT[x.s];
    });
    // Verlauf
    const ol = $('[data-lage="verlauf"]');
    ol.replaceChildren();
    if (!d.verlauf.length) ol.append(el('li', 'lg-leer', 'Keine Störungen in den letzten 7 Tagen.'));
    d.verlauf.slice(0, 8).forEach((v) => {
      const li = el('li', 'lg-e'); li.dataset.s = v.s;
      const t = el('time', '', datum(v.start) + ' · ' + CV_LAGE.uhrzeit(v.start)); t.dateTime = v.start;
      const s = el('span', 'lg-es');
      s.append(el('b', '', CV_LAGE.TEXT[v.s]), ' · ' + (v.ende ? dauer(Date.parse(v.ende) - Date.parse(v.start)) : 'seit ' + dauer(Date.now() - Date.parse(v.start))));
      if (!v.ende) li.classList.add('offen');
      li.append(el('i', 'lg-ed'), t, el('span', 'lg-en', v.dienste.join(', ')), s);
      ol.append(li);
    });
    // Wartungen
    const w = $('[data-lage="wartungen"]');
    w.replaceChildren();
    if (!d.wartungen.length) w.append(el('p', 'lg-leer', 'Keine geplanten Wartungen gemeldet.'));
    d.wartungen.slice(0, 3).forEach((x) => {
      const k = el('div', 'lg-w');
      if (x.am) { const t = el('time', '', datum(x.am)); t.dateTime = x.am; k.append(t); }
      k.append(el('b', '', x.titel));
      const txt = x.text.length > 220 ? x.text.slice(0, 220).replace(/\s+\S*$/, '') + ' …' : x.text;
      k.append(el('p', '', txt));
      w.append(k);
    });
  }
  CV_LAGE.beobachten(zeichnen);

  if (typeof CV !== 'undefined' && CV.beimSpeichern) CV.beimSpeichern((doc) => {
    doc.body.classList.remove('lg-da');
    doc.querySelectorAll('[data-lage="verlauf"],[data-lage="wartungen"]').forEach((x) => x.replaceChildren());
    doc.querySelectorAll('.lg-gt,.lg-gz,.lg-st').forEach((x) => (x.textContent = ''));
    doc.querySelectorAll('[data-s]').forEach((x) => x.removeAttribute('data-s'));
  });
})();
