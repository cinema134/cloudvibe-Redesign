/* ================= Statuslage (Aktuelle Störungen, Startseite Konzept 50), 14.12.2026 =================
   Gemeinsam für seiten/stoerungen.js und seiten/startseite.js (über "skript" in seiten.json) und für den Abrufdienst status/abruf.mjs.

   Datenweg im Betrieb (Leon 14.12.2026, Empfehlung „TI echt, DATEV nur Link“):
   1. Ein Abrufdienst bei uns (status/abruf.mjs, Cronjob oder Serverless-Funktion alle 5 Minuten) holt die gematik-Daten
      und schreibt sie im eigenen Format nach /status/lage.json. Besucher fragen nie direkt bei der gematik an.
   2. Die Seiten lesen nur diese Datei (LAGE_QUELLE). Ist sie älter als 30 Minuten oder unlesbar, gilt: keine Daten,
      die Kacheln zeigen nur die Links. Lieber kein Status als ein falsches „läuft“.
   3. DATEV: keine offizielle Schnittstelle, deshalb nur Link, bis DATEV schriftlich zustimmt. Microsoft 365: nur Link.
   Mockup (Hosting offen, kein Server): LAGE_QUELLE ist leer, dann fragt der Browser ersatzweise direkt die gematik ab,
   mit demselben Umwandler. Beim Livegang LAGE_QUELLE auf '/status/lage.json' setzen. Pflicht vor dem Livegang:
   gematik-Doku (github.com/gematik/api-tilage, content/tilage.md) erlaubt automatischen Abruf höchstens alle 5 Minuten
   und behält sich vor, Nutzer mit hoher Last auszuschließen. Viele Besucher, die direkt abfragen, wären genau das.
   Nutzungsrecht geprüft 14.12.2026: öffentlich, ohne Anmeldung, Repository unter Apache 2.0, „as is“, kann jederzeit entfallen.

   Eigenes Format (Version 1):
   { v:1, stand:ISO, quelle:'gematik',
     ti:{ dienste:[{ id, name, s:'ok'|'teil'|'aus'|'wartung' }] },
     verlauf:[{ start:ISO, ende:ISO|null, dienste:[name], s:'teil'|'aus' }]   (neueste zuerst, 7 Tage)
     wartungen:[{ titel, text, am:ISO|null }] }                                (nur kommende)
   Prüfhilfe: ?lage=demo (E-Rezept teilweise gestört, KIM Ausfall, Wartung) · ?lage=aus (keine Daten). */
var LAGE_QUELLE = '';
var CV_LAGE = (function () {
  var API = 'https://ti-lage.prod.ccs.gematik.solutions/lageapi/';
  var MAX_ALTER = 30 * 60 * 1000;
  // Reihenfolge und Namen wie im gematik-Fachportal, nur was Praxen, Apotheken und Pflege betrifft (ÖGD und WANDA weggelassen)
  var DIENSTE = [
    ['erezept', 'E-Rezept', 'E-Rezept'],
    ['epa', 'ePA', 'ePA'],
    ['kim', 'KIM', 'KIM'],
    ['vsdm', 'VSDM', 'VSDM'],
    ['tianschluss', 'TI-Anschluss', 'TI-Anschluss']
  ];
  var TEXT = { ok: 'Läuft', teil: 'Teilweise gestört', aus: 'Ausfall', wartung: 'Wartung' };
  var RANG = { ok: 0, wartung: 1, teil: 2, aus: 3 };
  var hoeher = function (a, b) { return RANG[b] > RANG[a] ? b : a; };

  // Doku (content/tilage.md): outage "none" | "partial" | "full"; hasMaintenance = Einschränkung kommt aus einem Wartungsfenster
  function ausOutage(w) {
    if (!w || w === 'none') return 'ok';
    if (w === 'full') return 'aus';
    return 'teil'; // "partial" und unbekannte Werte
  }
  function stufe(code) { return code === 1 ? 'aus' : code === 4 ? 'teil' : null; }
  function textOhneHtml(h) {
    return String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  }
  // letztes Datum TT.MM.JJJJ im Text, damit vorbei gemeldete Wartungen nicht als „geplant“ erscheinen
  function letztesDatum(t) {
    var m = String(t).match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/g);
    if (!m) return null;
    var p = m[m.length - 1].split('.');
    return new Date(+p[2], +p[1] - 1, +p[0], 23, 59).getTime();
  }

  /* gematik-Antworten → eigenes Format. tilage = v2/tilage, vorfaelle = v1/tistatus/incident (data), wartungen = v1/tistatus/maintenance (data) */
  function umwandeln(tilage, vorfaelle, wartungen, jetzt) {
    jetzt = jetzt || Date.now();
    var app = (tilage && tilage.appStatus) || null;
    if (!app) throw new Error('Format');
    var name2id = {};
    DIENSTE.forEach(function (d) { name2id[d[2]] = d[0]; });
    var stand = {};
    DIENSTE.forEach(function (d) {
      var a = app[d[0]] || {};
      var s = ausOutage(a.outage);
      if (a.hasMaintenance && s !== 'aus') s = 'wartung'; // eingeschränkt wegen Wartung, kein Vollausfall
      stand[d[0]] = s;
    });
    // offene Vorfälle heben den Stand an (letzter Schritt 1 = Ausfall, 4 = teilweise, 2 = erholt sich → teilweise)
    (vorfaelle || []).forEach(function (v) {
      if (v.closedAt) return;
      var letzter = (v.steps || [])[0];
      var s = stufe(letzter && letzter.status) || stufe(v.status) || 'teil';
      (v.app || []).forEach(function (n) { var id = name2id[n]; if (id) stand[id] = hoeher(stand[id], s); });
    });
    // Verlauf: 7 Tage, nur angezeigte Dienste; gleichzeitige Vorfälle (Beginn innerhalb 3 Minuten) zu einem Eintrag zusammen
    var grenze = jetzt - 7 * 864e5, roh = [];
    (vorfaelle || []).forEach(function (v) {
      var start = Date.parse(v.createdAt);
      if (!(start >= grenze)) return;
      var namen = (v.app || []).filter(function (n) { return name2id[n]; });
      if (!namen.length) return;
      var s = 'teil';
      (v.steps || []).forEach(function (st) { var x = stufe(st.status); if (x) s = hoeher(s, x); });
      if (stufe(v.status)) s = hoeher(s, stufe(v.status));
      roh.push({ start: start, ende: v.closedAt ? Date.parse(v.closedAt) : null, dienste: namen, s: s });
    });
    roh.sort(function (a, b) { return b.start - a.start; });
    var verlauf = [];
    roh.forEach(function (e) {
      var g = verlauf[verlauf.length - 1];
      if (g && Math.abs(g.start - e.start) < 3 * 60 * 1000 && (g.ende === null) === (e.ende === null)) {
        e.dienste.forEach(function (n) { if (g.dienste.indexOf(n) < 0) g.dienste.push(n); });
        g.s = hoeher(g.s, e.s);
        if (g.ende !== null) g.ende = Math.max(g.ende, e.ende);
        g.start = Math.min(g.start, e.start);
      } else verlauf.push({ start: e.start, ende: e.ende, dienste: e.dienste.slice(), s: e.s });
    });
    var reihe = DIENSTE.map(function (d) { return d[2]; });
    verlauf.forEach(function (g) { g.dienste.sort(function (a, b) { return reihe.indexOf(a) - reihe.indexOf(b); }); });
    var w = [];
    (wartungen || []).forEach(function (m) {
      var text = textOhneHtml(m.description), titel = textOhneHtml(m.title).replace(/[:\s]+$/, '');
      var bis = letztesDatum(titel + ' ' + text);
      if (bis !== null && bis < jetzt) return; // schon vorbei
      if (bis === null && Date.parse(m.publishAt) < jetzt - 14 * 864e5) return;
      w.push({ titel: titel, text: text, am: bis !== null ? new Date(bis).toISOString() : null });
    });
    return {
      v: 1, stand: new Date(jetzt).toISOString(), quelle: 'gematik',
      ti: { dienste: DIENSTE.map(function (d) { return { id: d[0], name: d[1], s: stand[d[0]] }; }) },
      verlauf: verlauf.slice(0, 12).map(function (g) { return { start: new Date(g.start).toISOString(), ende: g.ende === null ? null : new Date(g.ende).toISOString(), dienste: g.dienste, s: g.s }; }),
      wartungen: w
    };
  }

  function hole(pfad, ms) {
    var ab = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var t = setTimeout(function () { if (ab) ab.abort(); }, ms || 8000);
    return fetch(pfad, { signal: ab && ab.signal, cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).finally(function () { clearTimeout(t); });
  }
  function direkt() {
    return Promise.all([
      hole(API + 'v2/tilage'),
      hole(API + 'v1/tistatus/incident').then(function (j) { return j.data; }),
      hole(API + 'v1/tistatus/maintenance').then(function (j) { return j.data; }).catch(function () { return []; })
    ]).then(function (r) { return umwandeln(r[0], r[1], r[2]); });
  }
  function demo() {
    var n = Date.now(), m = 60000, iso = function (t) { return new Date(t).toISOString(); };
    return {
      v: 1, stand: iso(n), quelle: 'gematik',
      ti: { dienste: [{ id: 'erezept', name: 'E-Rezept', s: 'teil' }, { id: 'epa', name: 'ePA', s: 'ok' }, { id: 'kim', name: 'KIM', s: 'aus' }, { id: 'vsdm', name: 'VSDM', s: 'ok' }, { id: 'tianschluss', name: 'TI-Anschluss', s: 'ok' }] },
      verlauf: [
        { start: iso(n - 40 * m), ende: null, dienste: ['KIM'], s: 'aus' },
        { start: iso(n - 55 * m), ende: null, dienste: ['E-Rezept'], s: 'teil' },
        { start: iso(n - 26 * 60 * m), ende: iso(n - 25.8 * 60 * m), dienste: ['E-Rezept', 'ePA'], s: 'teil' },
        { start: iso(n - 50 * 60 * m), ende: iso(n - 49 * 60 * m), dienste: ['TI-Anschluss'], s: 'teil' },
        { start: iso(n - 74 * 60 * m), ende: iso(n - 73.75 * 60 * m), dienste: ['E-Rezept', 'ePA', 'VSDM'], s: 'teil' },
        { start: iso(n - 120 * 60 * m), ende: iso(n - 115 * 60 * m), dienste: ['ePA'], s: 'aus' }
      ],
      wartungen: [{ titel: 'Wartungsarbeiten am VSDM-Fachdienst', text: 'In der Nacht kann das Einlösen von E-Rezepten mit der Gesundheitskarte kurz gestört sein. Alternativ funktionieren die E-Rezept-App und der Papierausdruck.', am: iso(n + 2 * 864e5) }]
    };
  }
  // Liefert das eigene Format oder null (keine Daten, zu alt, Fehler)
  function laden() {
    var q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('lage') : null;
    if (q === 'demo') return Promise.resolve(demo());
    if (q === 'aus') return Promise.resolve(null);
    var weg = LAGE_QUELLE ? hole(LAGE_QUELLE, 6000) : direkt();
    return weg.then(function (d) {
      if (!d || d.v !== 1 || !d.ti || !Array.isArray(d.ti.dienste)) return null;
      if (!(Date.now() - Date.parse(d.stand) < MAX_ALTER)) return null;
      return d;
    }).catch(function () { return null; });
  }
  // Gestörte Dienste (Wartung zählt nicht als Störung)
  function gestoert(d) { return d ? d.ti.dienste.filter(function (x) { return x.s === 'teil' || x.s === 'aus'; }) : []; }
  function wartend(d) { return d ? d.ti.dienste.filter(function (x) { return x.s === 'wartung'; }) : []; }
  function uhrzeit(iso) { return new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); }
  // Kopfzeile des Gesamtstatus: { s, titel, zusatz }
  function gesamt(d) {
    var g = gestoert(d), w = wartend(d);
    if (g.length) return { s: g.some(function (x) { return x.s === 'aus'; }) ? 'aus' : 'teil', titel: (g.length === 1 ? '1 Störung' : g.length + ' Störungen') + ' bei der TI', zusatz: g.map(function (x) { return x.name; }).join(', ') };
    if (w.length) return { s: 'wartung', titel: 'Wartung bei der TI', zusatz: w.map(function (x) { return x.name; }).join(', ') };
    return { s: 'ok', titel: 'Die TI läuft', zusatz: 'Keine Störung gemeldet' };
  }
  // Alle 5 Minuten neu, solange die Seite sichtbar ist; fn(d) bekommt das Format oder null
  function beobachten(fn) {
    var lauf = 0, zuletzt = 0;
    var neu = function () { var nr = ++lauf; zuletzt = Date.now(); laden().then(function (d) { if (nr === lauf) fn(d); }); };
    neu();
    setInterval(function () { if (!document.hidden) neu(); }, 5 * 60 * 1000);
    // zurück auf dem Tab: neu laden, wenn der letzte Stand älter als eine Minute ist
    document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - zuletzt > 60000) neu(); });
  }
  return { DIENSTE: DIENSTE, TEXT: TEXT, umwandeln: umwandeln, laden: laden, gestoert: gestoert, gesamt: gesamt, uhrzeit: uhrzeit, beobachten: beobachten };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CV_LAGE;
