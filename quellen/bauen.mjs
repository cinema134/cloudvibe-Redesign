// Baut aus den Quellen eigenständige Mockup-Seiten (alles inline).
// Aufruf:  node bauen.mjs            -> alle Seiten aus seiten.json
//          node bauen.mjs startseite -> nur diese Seite
//
// Versionsregel: Die Version steht in seiten.json. Liegt im Ordner Mockup/ eine
// ältere Version derselben Seite, wird sie nach Archiv/Mockup/ verschoben.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const Q = path.dirname(fileURLToPath(import.meta.url));
const ZIEL = path.join(Q, '..');
const ARCHIV = path.join(Q, '..', '..', 'Archiv', 'Mockup');
const lies = (...p) => fs.readFileSync(path.join(Q, ...p), 'utf8');
const gibt = (...p) => fs.existsSync(path.join(Q, ...p));

const cfg = JSON.parse(lies('seiten.json'));
const nur = process.argv.slice(2).find((a) => !a.startsWith('--'));

const PFEIL = '<svg class="pf" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
const TEL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';

// Übergabe fürs Coding (Leon 24.11.2026): node bauen.mjs --uebergabe
// schreibt jede Seite ohne Mockup-Steuerung mit sprechendem Namen nach Uebergabe_Coding/seiten/ (Pfad /a/b -> a-b.html, / -> index.html),
// dazu sitemap.html und die Quellen. Abstimmungsseiten ohne Pfad (Welten, Wellen) bleiben draußen, Konzepte nur mit Optionen. Mockup/ bleibt unberührt.
const UEB = process.argv.includes('--uebergabe');
const UZ = path.join(Q, '..', '..', 'Uebergabe_Coding');
// Konzepte zur Abstimmung nur in seiten_mit_optionen (Leon 25.11.2026: ersetzt die Wellen-Varianten auf GitHub)
const uebName = (id) => { const s = cfg.seiten[id]; if (id === 'konzepte') return 'konzepte.html'; if (id === 'wellen') return 'wellen-varianten.html'; /* ohne Link auf der Startseite, nur Ziel aus Konzept 25 */ return s && s.pfad ? (s.pfad === '/' ? 'index' : s.pfad.slice(1).replaceAll('/', '-')) + '.html' : null; };

// Dateiname der aktuellen Version einer Seite (für Links zwischen den Mockups)
const dateiVon = (id) => {
  const s = cfg.seiten[id];
  if (UEB) return uebName(id) || '#';
  return s ? `cloudvibe_${s.datei}_v${String(s.version).padStart(2, '0')}.html` : '#';
};

// Footer-Mail je Bereich: allgemein kontakt@, Gesundheitswesen wecare@, Kanzleien/Unternehmen weenable@
const FUSSMAIL = {
  allgemein: ['kontakt@cloudvibe.de', 'Anfragen'],
  gesundheit: ['wecare@cloudvibe.de', '{{HC}}'],
  kanzlei: ['weenable@cloudvibe.de', 'Kanzleien'],
  unternehmen: ['weenable@cloudvibe.de', 'Unternehmen'],
  karriere: ['hire@cloudvibe.de', 'Karriere'],
};
const fussMail = (seite) => {
  const [m, l] = FUSSMAIL[seite.bereich || 'allgemein'];
  return `<li class="mail"><a href="mailto:${m}">${m}</a><small>${l}</small></li>`;
};

function ersetze(s, seite, id) {
  return s
    .replaceAll('{{FUSSMAIL}}', fussMail(seite))
    // Anfrage-Adresse je Bereich wie Footer und Hero (Auswertung 02.12.2026: E-Mail-Adressen je Zweck einheitlich), z. B. im kurzen Abschluss
    // (Karriere: Kundenanfrage geht an kontakt@, nicht an hire@)
    .replaceAll('{{ANFRAGEMAIL}}', FUSSMAIL[seite.bereich && seite.bereich !== 'karriere' ? seite.bereich : 'allgemein'][0])
    // Fernwartung: direkter Download der RustDesk-.exe (Leon 24.11.2026, keine eigene Seite); Link in seiten.json "fernwartung"
    // E-Mail-Button im Hero (Leon 26.11.2026: „im Hero Termin vereinbaren und E-Mail schreiben“), Adresse je Bereich wie im Footer
    .replaceAll('{{MAILBTN}}', () => { const m = FUSSMAIL[seite.bereich || 'allgemein'][0]; return `<a class="btn zw mail" href="mailto:${m}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg><span class="cw"><span class="c1">E-Mail schreiben</span><span class="c2">${m}</span></span></a>`; })
    // Selbsttest-Button im Hero statt E-Mail (Leon 26.11.2026, Variante A): führt zum Sicherheits-Check, Branche vorgewählt, Test startet sofort
    .replaceAll('{{CHECKBTN}}', () => { const b = { arztpraxen: 'praxis', apotheken: 'apotheke', pflege: 'pflege', gesundheitswesen: 'gesundheit', kanzleien: 'kanzlei', unternehmen: 'unternehmen' }[id]; return `<a class="btn zw selbsttest-btn" href="${dateiVon('sicherheitscheck')}${b ? '?branche=' + b : ''}#selbsttest"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/></svg>Selbsttest starten</a>`; })
    .replaceAll('{{FW}}', () => `href="${cfg.fernwartung || '#'}"${cfg.fernwartung && cfg.fernwartung !== '#' ? ' download' : ''} data-fw="${cfg.support.replace(/^\+49\s*/, '0')}"`)
    .replace(/\{\{LINK:([a-z_]+)\}\}/g, (_, x) => dateiVon(x))
    .replace(/\{\{ON:([a-z_]+)\}\}/g, (_, x) => (x === (seite.aktiv || id) ? ' class="on"' : ''))
    .replaceAll('{{QUELLE}}', seite.titel)
    // {{BILD:team/name.webp}} -> eingebettetes Bild aus assets/
    .replace(/\{\{BILD:([\w\/.-]+)\}\}/g, (_, f) => {
      const typ = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' }[f.split('.').pop().toLowerCase()];
      return `data:${typ};base64,` + fs.readFileSync(path.join(Q, 'assets', f)).toString('base64');
    })
    // {{PARTNERLOGO:telekonnekt}} -> Originallogo aus assets/partner/telekonnekt.(svg|png|webp|jpg), sonst sichtbarer Platzhalter
    .replace(/\{\{PARTNERLOGO:([a-z]+)\}\}/g, (_, n) => {
      // Bevorzugt: <name>_maske.png (einfarbige/weiße Datei) -> per CSS-Maske exakt in der Markenfarbe eingefärbt
      const mf = path.join(Q, 'assets', 'partner', `${n}_maske.png`);
      if (fs.existsSync(mf)) {
        const pb = fs.readFileSync(mf), w = pb.readUInt32BE(16), h = pb.readUInt32BE(20);
        const u = `url(data:image/png;base64,${pb.toString('base64')})`;
        return `<span class="logo-maske logo-${n}" role="img" aria-label="${n === 'telekonnekt' ? 'Telekonnekt' : n}" style="aspect-ratio:${w}/${h};-webkit-mask-image:${u};mask-image:${u}"></span>`;
      }
      const typen = { svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg' };
      for (const [e, t] of Object.entries(typen)) {
        const f = path.join(Q, 'assets', 'partner', `${n}.${e}`);
        if (fs.existsSync(f)) return `<img src="data:${t};base64,${fs.readFileSync(f).toString('base64')}" alt="${n === 'telekonnekt' ? 'Telekonnekt' : n}">`;
      }
      return `[[Platzhalter: Logo ${n === 'telekonnekt' ? 'Telekonnekt' : n}]]`; // Datei: _quellen/assets/partner/<name>.svg|png|webp|jpg
    })
    .replaceAll('{{HC}}', `<span class="hc">${cfg.begriff}</span>`)
    .replaceAll('{{BEGRIFF}}', cfg.begriff)
    .replaceAll('{{PFEIL}}', PFEIL)
    .replaceAll('{{CHEV}}', CHEV)
    .replaceAll('{{TEL}}', TEL)
    // Sichtbare Nummern national ohne +49 (Leon 24.11.2026), nur im Footer international; Links (tel:) immer international
    .replaceAll('{{SALES_INT}}', cfg.sales)
    .replaceAll('{{SUPPORT_INT}}', cfg.support)
    .replaceAll('{{SALES_TEL}}', cfg.sales.replace(/[^\d+]/g, ''))
    .replaceAll('{{SUPPORT_TEL}}', cfg.support.replace(/[^\d+]/g, ''))
    .replaceAll('{{SALES}}', cfg.sales.replace(/^\+49\s*/, '0'))
    .replaceAll('{{SUPPORT}}', cfg.support.replace(/^\+49\s*/, '0'))
    // Saison-Logos (Leon 26.11.2026), siehe basis.js „Saison“
    .replaceAll('{{LOGO_WEIHNACHTEN}}', () => 'data:image/png;base64,' + fs.readFileSync(path.join(Q, 'assets', 'saison', 'logo_weihnachten_web.png')).toString('base64'))
    .replaceAll('{{LOGO_OSTERN}}', () => 'data:image/png;base64,' + fs.readFileSync(path.join(Q, 'assets', 'saison', 'logo_ostern_web.png')).toString('base64'))
    .replaceAll('{{LOGO_KARNEVAL}}', () => 'data:image/png;base64,' + fs.readFileSync(path.join(Q, 'assets', 'saison', 'logo_karneval_web.png')).toString('base64'))
    .replaceAll('{{LOGO}}', lies('assets', 'logo.txt'))
    .replaceAll('{{VERSION}}', 'v' + String(seite.version).padStart(2, '0'))
    // [[Platzhalter: ...]] wird sichtbar markiert
    .replace(/\[\[(Platzhalter:[^\]]+)\]\]/g, '<span class="ph">[$1]</span>');
}

// ---------- Kundenstimmen: eine Quelle (basis/stimmen.json), ausgespielt je Branche ----------
// <!--@stimmen:gesundheit|kanzlei|unternehmen[:alt]-->  Abschnitt mit bis zu 3 Stimmen der Branche (Hauptseiten)
// <!--@stimmen:arztpraxis|apotheke|pflege[:alt]-->      Abschnitt mit 1 Stimme des Unterbereichs (Unterseiten)
// <!--@stimmen:start-->  Streifen mit je 1 Stimme pro Branche; erscheint nur, wenn alle drei Branchen eine Stimme haben
// Gibt es keine passende Stimme, entfällt der Abschnitt ohne Platzhalter. Keine Review-/Sterne-Daten (Google lässt eigene Stimmen nicht zu).
const STIMMEN = JSON.parse(lies('basis', 'stimmen.json')).stimmen;
const ZITAT_IC = '<svg class="st-q" viewBox="0 0 32 24" aria-hidden="true"><path d="M0 24V13.6C0 5.9 4.3 1.2 12 0l1.3 3.4C8.6 4.6 6.6 7.3 6.4 11H12v13H0zm19 0V13.6C19 5.9 23.3 1.2 31 0l1 3.4c-4.7 1.2-6.7 3.9-6.9 7.6H31v13H19z"/></svg>';
const BRANCHE = { gesundheit: '{{HC}}', kanzlei: 'Kanzleien', unternehmen: 'Unternehmen' };
function stimme(s, mitBranche) {
  const wer = [s.rolle, s.betrieb, s.ort].filter(Boolean).join(', ');
  return `<figure class="st">${mitBranche ? `<span class="st-br">${BRANCHE[s.branche]}</span>` : ''}${ZITAT_IC}<blockquote>„${s.zitat}“</blockquote><figcaption><b>${s.name}</b><span>${wer}</span>${s.beispiel ? '<em class="st-bsp" title="Erfundene Beispielstimme, wird durch eine freigegebene Kundenstimme ersetzt">Beispiel</em>' : ''}</figcaption></figure>\n`;
}
// <!--@stimmen:alle-->  Referenzseite: alle Stimmen, je Branche ein Abschnitt mit eigener Überschrift (Abschnitte abwechselnd hell/Fläche)
const ALLE_KOPF = { gesundheit: ['{{HC}}', 'Aus Praxen, Apotheken <b>und Pflege</b>.'], kanzlei: ['Kanzleien', 'Aus Steuerberatung <b>und Anwaltskanzleien</b>.'], unternehmen: ['Unternehmen', 'Aus dem <b>Mittelstand</b>.'] };
// Konzept 32 A (Leon 30.11.2026: drei gleiche Abschnitte untereinander wirken doppelt; entschieden 01.12.2026):
// ein Block mit Filter und Zitatkarten statt drei Abschnitten je Bereich.
function stimmenFilter() {
  const da = Object.keys(ALLE_KOPF).filter((b) => STIMMEN.some((s) => s.branche === b));
  return `<section class="ab stimmen-alle" id="stimmen-filter" data-name="Kundenstimmen">
 <div class="wrap">
  <div class="kopfzeile">
   <div><div class="eb">Kundenstimmen</div><h2>Aus Praxen, Kanzleien <b>und Unternehmen</b>.</h2></div>
  </div>
  <div class="st-filter" role="group" aria-label="Kundenstimmen filtern"><button type="button" data-stf="alle" class="on" aria-pressed="true">Alle</button>${da.map((b) => `<button type="button" data-stf="${b}" aria-pressed="false">${ALLE_KOPF[b][0]}</button>`).join('')}</div>
  <div class="st-raster">
${STIMMEN.filter((s) => da.includes(s.branche)).map((s) => stimme(s, true).replace('<figure class="st">', `<figure class="st" data-b="${s.branche}">`)).join('')}  </div>
 </div>
</section>`;
}
function stimmenAlle() {
  return stimmenFilter();
}
// Standardblöcke (Kundenstimmen-Streifen und -Abschnitt, Kontakt, Abschluss, Newsletter, Managed-Band, Zusatzmodule) tragen ihre
// Überschrift als <p class="h2-gleich"> (sieht aus wie h2, ist keins; Auswertung 02.12.2026). Die Referenzseite (alle Stimmen) behält h2.
// Wo der Block der eigentliche Seiteninhalt ist (Kontakt-Seite, Newsletter-Seite), macht echtH2 wieder ein h2 daraus.
const echtH2 = (s) => s.replace(/<p class="h2-gleich">([\s\S]*?)<\/p>/g, '<h2>$1</h2>');
function stimmenHtml(was, klasse) {
  if (was === 'alle') return stimmenAlle();
  const cls = klasse ? ' ' + klasse : '';
  if (was === 'start') {
    const je = ['gesundheit', 'kanzlei', 'unternehmen'].map((b) => STIMMEN.find((s) => s.branche === b));
    if (je.some((s) => !s)) return '';
    return `<!-- ================= Kundenstimmen (Streifen, je Branche eine) ================= -->
<section class="ab stimmen-start${cls}" id="stimmen">
 <div class="wrap">
  <div class="kopfzeile">
   <div><div class="eb">Kundenstimmen</div><p class="h2-gleich">Was Praxen, Kanzleien und Unternehmen <b>sagen</b>.</p></div>
   <div class="rechts"><a class="link" href="{{LINK:referenzen}}">Alle Referenzen{{PFEIL}}</a></div>
  </div>
  <div class="st-streifen">
${je.map((s) => stimme(s, true)).join('')}  </div>
 </div>
</section>`;
  }
  const liste = BRANCHE[was] ? STIMMEN.filter((s) => s.branche === was).slice(0, 3) : STIMMEN.filter((s) => s.unterbereich === was).slice(0, 1);
  if (!liste.length) return '';
  return `<!-- ================= Kundenstimmen ================= -->
<section class="ab stimmen${cls}" id="stimmen">
 <div class="wrap st-in">
  <div class="st-kopf">
   <div class="eb">Kundenstimmen</div>
   <p class="h2-gleich">Was unsere Kunden <b>sagen</b>.</p>
   <a class="link" href="{{LINK:referenzen}}">Alle Referenzen{{PFEIL}}</a>
  </div>
  <div class="st-liste">
${liste.map((s) => stimme(s, false)).join('')}  </div>
 </div>
</section>`;
}

// ---------- Lexikon-Seite: <!--@lexikon--> schreibt alle Begriffe aus basis/lexikon.js fest ins HTML (A–Z, mit DefinedTermSet für Suchmaschinen) ----------
function lexikonHtml() {
  const LEX = new Function(lies('basis', 'lexikon.js') + '\nreturn LEX;')();
  const ohne = (s) => s.replace(/<[^>]+>/g, '');
  const liste = Object.entries(LEX).map(([k, e]) => ({ k, ...e })).sort((a, b) => a.t.localeCompare(b.t, 'de'));
  const buchst = (e) => { const c = e.t[0].toUpperCase(); return /[A-ZÄÖÜ]/.test(c) ? c.replace('Ä', 'A').replace('Ö', 'O').replace('Ü', 'U') : '#'; };
  const gruppen = {};
  for (const e of liste) (gruppen[buchst(e)] ||= []).push(e);
  const REIHE = ['Gesundheitswesen', 'Technik', 'Software', 'Recht'];
  const bereiche = [...new Set(liste.map((e) => e.b))].sort((a, b) => (REIHE.indexOf(a) + 99 * (REIHE.indexOf(a) < 0)) - (REIHE.indexOf(b) + 99 * (REIHE.indexOf(b) < 0)));
  const alle = [...(gruppen['#'] ? ['#'] : []), ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];
  const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'cloudvibe IT-Lexikon', inLanguage: 'de-DE',
    hasDefinedTerm: liste.map((e) => ({ '@type': 'DefinedTerm', '@id': '#lx-' + e.k, name: ohne(e.t), description: ohne(e.d), inDefinedTermSet: 'cloudvibe IT-Lexikon' })) };
  return `<div class="lx-werkzeug">
  <label class="lx-suche"><span class="sr">Begriff suchen</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" id="lxSuche" placeholder="Begriff suchen" autocomplete="off"></label>
  <div class="nf" role="group" aria-label="Nach Bereich filtern"><button type="button" data-lxb="alle" class="on">Alle</button>${bereiche.map((b) => `<button type="button" data-lxb="${b}">${b === 'Gesundheitswesen' ? '{{HC}}' : b}</button>`).join('')}</div>
  <nav class="lx-abc" aria-label="Alphabet">${alle.map((c) => (gruppen[c] ? `<a href="#lx-${c === '#' ? '0' : c}">${c}</a>` : `<span>${c}</span>`)).join('')}</nav>
 </div>
 <div class="lx-gruppen">
${Object.keys(gruppen).sort((a, b) => a.localeCompare(b, 'de')).map((c) => ` <section class="lx-gruppe" id="lx-${c === '#' ? '0' : c}" aria-label="Buchstabe ${c}">
  <div class="lx-bst" aria-hidden="true">${c}</div>
  <dl>
${gruppen[c].map((e) => `   <div class="lx-eintrag" id="lx-${e.k}" data-lxb="${e.b}"><dt>${e.t}<span class="lx-ber">${e.b === 'Gesundheitswesen' ? '{{HC}}' : e.b}</span></dt><dd>${e.d}</dd></div>`).join('\n')}
  </dl>
 </section>`).join('\n')}
 </div>
 <p class="lx-leer leise" hidden>Kein Begriff gefunden. Schreib uns, wenn dir eine Erklärung fehlt.</p>
 <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

// ---------- SEO und GEO: Meta-Angaben und strukturierte Daten (schema.org, JSON-LD) ----------
// Werte für Odoo 1:1 übernehmbar. Adresse/Zeiten aus Projektstand (Servicezeiten noch bestätigen).
const textAus = (h) => h.replace(/<span class="ph">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&shy;/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/\s+([.,:;!?])/g, '$1').replace(/:\s*$/, '.').trim();
function seoKopf(id, seite, html) {
  const D = cfg.domain || 'https://cloudvibe.de';
  const url = D + (seite.pfad || '/');
  const titel = seite.seoTitel || `cloudvibe · ${seite.titel}`;
  const tel = (s) => s.replace(/[^\d+]/g, '');
  const firma = {
    '@type': 'ProfessionalService', '@id': D + '/#firma', name: 'cloudvibe GmbH', legalName: 'cloudvibe GmbH', alternateName: 'cloudvibe',
    slogan: 'Your IT. Our business.', url: D + '/', email: 'kontakt@cloudvibe.de', telephone: tel(cfg.sales), vatID: 'DE358683658',
    address: { '@type': 'PostalAddress', streetAddress: 'Von-Monschaw-Str. 12a', postalCode: '47574', addressLocality: 'Goch', addressRegion: 'Nordrhein-Westfalen', addressCountry: 'DE' },
    // Einsatzgebiet (Leon 30.11.2026: nur Niederrhein, „Kreis Kleve“ raus; Kunden deutschlandweit)
    areaServed: [{ '@type': 'City', name: 'Goch' }, { '@type': 'City', name: 'Kleve' }, { '@type': 'AdministrativeArea', name: 'Niederrhein' }, { '@type': 'Country', name: 'Deutschland' }],
    numberOfEmployees: { '@type': 'QuantitativeValue', value: 7 },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' }],
    contactPoint: [
      { '@type': 'ContactPoint', contactType: 'sales', telephone: tel(cfg.sales), email: 'kontakt@cloudvibe.de', availableLanguage: 'de' },
      { '@type': 'ContactPoint', contactType: 'technical support', telephone: tel(cfg.support), email: 'support@cloudvibe.de', availableLanguage: 'de' },
    ],
    // nur Belegtes (alte Website, Stand 27.11.2026): TI-Komponenten als Telekonnekt-Partner, Managed Services, Microsoft 365, Cloud-Telefonie, DATEV-Support, SelectLine
    knowsAbout: ['IT-Betreuung', 'Managed Services', 'Telematikinfrastruktur', 'TI-Anbindung', 'Konnektor', 'TI-Gateway', 'KIM', 'E-Rezept', 'Elektronische Patientenakte', 'Datensicherung', 'Firewall', 'IT-Sicherheit', 'Fernwartung', 'Microsoft 365', 'Cloud-Telefonie', 'DATEV', 'SelectLine'],
  };
  const graph = [firma,
    { '@type': 'WebSite', '@id': D + '/#website', url: D + '/', name: 'cloudvibe', inLanguage: 'de-DE', publisher: { '@id': D + '/#firma' } },
    { '@type': 'WebPage', '@id': url + '#seite', url, name: titel, description: seite.beschreibung || '', inLanguage: 'de-DE', isPartOf: { '@id': D + '/#website' }, about: { '@id': D + '/#firma' } }];
  if (seite.pfad && seite.pfad !== '/') {
    const kette = [['Startseite', D + '/']];
    if (seite.eltern) { const e = cfg.seiten[seite.eltern]; kette.push([e.titel === 'Gesundheitswesen' ? cfg.begriff : e.titel, D + e.pfad]); }
    kette.push([seite.titel === 'Gesundheitswesen' ? cfg.begriff : seite.titel, url]);
    graph.push({ '@type': 'BreadcrumbList', itemListElement: kette.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) });
  }
  if (seite.leistung) graph.push({ '@type': 'Service', name: seite.leistung, serviceType: seite.leistung, description: seite.beschreibung, provider: { '@id': D + '/#firma' }, areaServed: firma.areaServed, url });
  // FAQ automatisch aus der Seite: <details><summary> (FAQ-Baustein) und .fr h3+p (Kanzleien)
  const faq = [];
  // nur <details name="faq"> (sonst greift die Regel auch „Leistungen im Detail“ ab), Kommentare vor </details> erlaubt (Chat 19)
  for (const m of html.matchAll(/<details[^>]*name="faq"[^>]*><summary>((?:(?!<\/summary>)[\s\S])*?)<\/summary>\s*<div class="faq-a">([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/details>/g)) faq.push([m[1], m[2]]);
  for (const m of html.matchAll(/<div class="fr">\s*<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)) faq.push([m[1], m[2]]);
  if (faq.length) graph.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: textAus(q), acceptedAnswer: { '@type': 'Answer', text: textAus(a) } })) });
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return [
    `<title>${esc(titel)}</title>`,
    `<meta name="description" content="${esc(seite.beschreibung || '')}">`,
    seite.noindex ? '<meta name="robots" content="noindex,nofollow">' : '<meta name="robots" content="index,follow,max-image-preview:large">',
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="cloudvibe">',
    `<meta property="og:title" content="${esc(titel)}"><meta property="og:description" content="${esc(seite.beschreibung || '')}"><meta property="og:url" content="${url}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="cv-mockup" content="${seite.titel} v${String(seite.version).padStart(2, '0')}">`,
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');
}

// ---------- Zusatzmodule (Leon 24.11.2026): je Seite nur passende, anfangs aus, im Panel "Module" einschaltbar ----------
// Bereich ("Welt") der Seite bestimmt, welche Module sinnvoll sind (z. B. kein Gesundheitsmodul bei Kanzleien).
const WELT = { gesundheitswesen: 'gesundheit', arztpraxen: 'arztpraxis', apotheken: 'apotheke', pflege: 'pflege', ti: 'gesundheit',
  kanzleien: 'kanzlei', unternehmen: 'unternehmen', selectline: 'unternehmen', datev: 'kanzlei' };
const GESUNDHEIT = ['gesundheit', 'arztpraxis', 'apotheke', 'pflege'];
const OHNE_MODULE = ['startseite', 'konzepte', 'welten', 'wellen', 'ticket', 'termin', 'recht', 'lexikon', 'login', 'sicherheitscheck']; // Werkzeug-, Formular- und Rechtsseiten
function mitZusatz(id, seite, html) {
  if (OHNE_MODULE.includes(id) || seite.noindex) return html;
  const welt = WELT[id] || 'allgemein', gesund = GESUNDHEIT.includes(welt);
  const hat = (s) => html.includes(s);
  const BL = Object.fromEntries(lies('basis', 'zusatzmodule.html').split(/<!--#modul:(\w+)-->\n?/).slice(1).reduce((a, x, i, arr) => (i % 2 ? a : a.concat([[x, arr[i + 1]]])), []));
  const nimm = [];
  // Keine doppelten Blöcke (Auswertung 02.12.2026): hat die Seite den Block schon selbst (z. B. Regionsseiten mit News, Karriere
  // und Newsletter aus der Startseite per @von), kommt dasselbe Zusatzmodul nicht ein zweites Mal dazu.
  const hatAbschnitt = (sid) => new RegExp('<section[^>]*\\bid="' + sid + '"').test(html);
  if (!['news', 'newsbeitrag'].includes(id) && !hatAbschnitt('news')) nimm.push('news');
  // Newsletter nur auf Startseite und News (Leon 02.12.2026): auf Team, Karriere und Referenzen auch nicht mehr als Zusatzmodul
  if (!['newsletter', 'news', 'newsbeitrag', 'team', 'karriere', 'referenzen'].includes(id) && !hatAbschnitt('newsletter')) nimm.push('newsletter');
  if (id !== 'karriere' && !hatAbschnitt('karriere')) nimm.push('karriere');
  if (gesund) nimm.push('praxischeck'); // Zusatzmodul „Praxis-Check“ führt zum Sicherheits-Check (Branche vorgewählt)
  if (gesund && id !== 'ti' && id !== 'gesundheitswesen') nimm.push('ti');
  if (welt === 'unternehmen' && id !== 'selectline' && !hat('@softwarekarten')) nimm.push('software');
  if (welt === 'kanzlei' && id !== 'datev' && !hat('@softwarekarten')) nimm.push('datev');
  if (!hat('@stimmen') && welt !== 'allgemein') nimm.push('stimmen');
  if (!hat('@kontakt')) nimm.push('kontakt');
  if (!hat('@abschluss') && !hat('Lust auf ein <b>Gespräch</b>')) nimm.push('abschluss');
  let z = nimm.map((n) => BL[n] || '').join('');
  z = z.replace('<!--@kontakt-->', lies('basis', 'kontakt.html').replace('<section class="ab kontakt" id="kontakt">', '<section class="ab kontakt mod-aus" id="kontakt" data-modul="x-kontakt" data-extra data-name="Kontaktformular">'))
    .replace('<!--@stimmen:WELT:mod-aus-->', () => stimmenHtml(welt === 'allgemein' ? 'start' : welt, 'mod-aus').replace(/<section class="([^"]*)" id="stimmen">/, '<section class="$1" id="stimmen" data-modul="x-stimmen" data-extra data-name="Kundenstimmen">'));
  // Konzept 39: Standardblöcke, die in A/B entfallen, als „bisher“ markieren; neue Abschlüsse an die Stelle des Kontaktblocks setzen
  const typ = seitenTyp(id, seite);
  const k39Modul = (m) => { z = z.replace(new RegExp('<section(?=[^>]*data-modul="' + m + '")'), '<section data-k39="bisher"'); };
  if (!NL_SEITEN.includes(id)) { k39Modul('x-newsletter'); html = html.replace(/<section(?=[^>]*\bid="newsletter")(?![^>]*data-k39)/, '<section data-k39="bisher"'); } // auch der übernommene Newsletter der Regionsseiten
  if (typ) { k39Modul('x-kontakt'); k39Modul('x-abschluss'); }
  if (typ === 'branche') k39Modul('x-praxischeck'); // steckt im neuen Abschluss
  const k39 = k39Bloecke(id, seite);
  let k39Ende = '';
  if (k39) {
    if (html.includes('<!--@kontakt-->')) html = html.replace('<!--@kontakt-->', () => '<!--@kontakt:k39-->\n' + k39);
    else if (html.includes('<!--@abschluss-->')) html = html.replace('<!--@abschluss-->', () => '<!--@abschluss:k39-->\n' + k39);
    else k39Ende = '<!-- ================= Konzept 39: Seitenabschluss ================= -->\n' + k39 + '\n';
  }
  const ende = html.lastIndexOf('</main>');
  return ende < 0 ? html : html.slice(0, ende) + k39Ende + '<!-- ================= Zusatzmodule (anfangs aus) ================= -->\n' + z + html.slice(ende);
}

// ---------- Konzept 39 „Seitenabschluss je Seitentyp“ (Auswertung 02.12.2026, Maßnahme 3; Leon: neue Bausteine nur als Konzept) ----------
// Umschalter Design → „Seitenabschluss“, ?abschluss39=bisher|a|b (Standard bisher). Alle Fassungen stehen im HTML, basis.js blendet die
// nicht gewählten aus (k39-aus). data-k39="bisher" = Standardblock, der in A und B entfällt (Kontaktformular, kurzer Abschluss, Newsletter),
// data-k39="a" | "b" | "a b" = neuer Abschluss. Höchstens zwei Abschlussblöcke je Seite; Newsletter nur auf Startseite und News.
// A „je Seitentyp“: Bereich = Kontaktformular mit eigenem Kopf und Bereichs-Mail, Branche = nächster Schritt (Selbsttest, Check bzw. TI-Termin),
//   Leistung = verwandte Leistungen + Terminleiste, Region = vor Ort mit Büroadresse, Über-uns-Gruppe = Wege zu Team/Karriere statt Verkaufsblock.
// B „einheitlich kurz“: überall der kurze Abschluss, Text und Buttons je Seitentyp. Werkzeug-, Rechts-, News-Seiten und Startseite bleiben unverändert.
const SEITENTYP = {
  gesundheitswesen: 'bereich', kanzleien: 'bereich', unternehmen: 'bereich',
  arztpraxen: 'branche', apotheken: 'branche', pflege: 'branche', ti: 'branche',
  managed: 'leistung', ki: 'leistung', schulungen: 'leistung', datev: 'leistung', selectline: 'leistung', websites: 'leistung',
  backup: 'leistung', microsoft_backup: 'leistung', microsoftbackup: 'leistung', 'm365-backup': 'leistung', m365backup: 'leistung', firewall: 'leistung', wlan: 'leistung', telefonie: 'leistung',
  ueber: 'ueber', team: 'ueber', referenzen: 'ueber', karriere: 'ueber',
  niederrhein: 'region', kleve: 'region', emmerich: 'region', kalkar: 'region', goch: 'region', kevelaer: 'region', geldern: 'region',
};
// neue Leistungsseiten (Unterseiten von Managed Services) bekommen den Leistungs-Abschluss auch ohne Eintrag oben
const seitenTyp = (id, seite) => SEITENTYP[id] || (seite.eltern === 'managed' ? 'leistung' : null);
const NL_SEITEN = ['startseite', 'news', 'newsbeitrag', 'newsletter']; // Newsletter nur hier (Leon 02.12.2026)
const K39_IC = {
  test: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/></svg>',
  termin: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
};
// Bereichsseiten: Kopf des Kontaktformulars je Bereich (keine Namen: Menschen nur unter Über uns/Team, Leon 24.11.2026)
const K39_BEREICH = {
  gesundheitswesen: ['Kontakt {{HC}}', 'Was braucht <b>dein Betrieb</b>?', 'Ob Praxis, Apotheke oder Pflege: Schreib uns kurz, worum es geht, wir melden uns bei dir. Lieber direkt? Ruf an oder schreib uns eine E-Mail.'],
  kanzleien: ['Kontakt Kanzleien', 'Was braucht <b>deine Kanzlei</b>?', 'Schreib uns kurz, worum es geht. Wir behandeln deine Anfrage vertraulich und melden uns bei dir. Lieber direkt? Ruf an oder schreib uns eine E-Mail.'],
  unternehmen: ['Kontakt Unternehmen', 'Was braucht <b>dein Unternehmen</b>?', 'Schreib uns kurz, wo es hakt, wir melden uns bei dir. Lieber direkt? Ruf an oder schreib uns eine E-Mail.'],
};
// Branchen-Unterseiten: Titel, Selbsttest-Branche, Wort für den Betrieb; TI führt zuerst zum TI-Termin
const K39_BRANCHE = {
  arztpraxen: ['Wo steht <b>deine Praxis</b>?', 'praxis', 'deine Praxis'],
  apotheken: ['Wo steht <b>deine Apotheke</b>?', 'apotheke', 'deine Apotheke'],
  pflege: ['Wo steht <b>deine Einrichtung</b>?', 'pflege', 'deine Einrichtung'],
  ti: ['Deine TI, <b>sauber angebunden</b>.', 'gesundheit', 'dein Betrieb'],
};
// Leistungsseiten: verwandte Leistungen (die ersten drei, die es als Seite gibt), Frage in der Terminleiste, Terminart
const K39_LEISTUNG = {
  managed: [['backup', 'microsoft_backup', 'firewall', 'wlan', 'telefonie', 'sicherheitscheck', 'schulungen', 'ki'], 'Fragen zu Managed Services?', 'erst'],
  ki: [['schulungen', 'managed', 'sicherheitscheck'], 'Fragen zu KI im Betrieb?', 'ki'],
  schulungen: [['ki', 'sicherheitscheck', 'managed'], 'Eine Schulung für dein Team?', 'schulung'],
  datev: [['kanzleien', 'managed', 'backup', 'schulungen'], 'Fragen zu DATEV?', 'datev'],
  selectline: [['unternehmen', 'datev', 'managed'], 'Fragen zu SelectLine?', 'sl'],
  websites: [['managed', 'ki', 'unternehmen'], 'Eine neue Website geplant?', 'erst'],
  backup: [['microsoft_backup', 'firewall', 'managed', 'sicherheitscheck'], 'Fragen zur Datensicherung?', 'erst'],
  microsoft_backup: [['backup', 'firewall', 'managed', 'sicherheitscheck'], 'Fragen zur Sicherung von Microsoft 365?', 'erst'],
  firewall: [['wlan', 'backup', 'sicherheitscheck', 'managed'], 'Fragen zur Firewall?', 'erst'],
  wlan: [['firewall', 'telefonie', 'managed'], 'Fragen zum WLAN?', 'erst'],
  telefonie: [['wlan', 'firewall', 'managed'], 'Fragen zur Cloud-Telefonie?', 'erst'],
};
const K39_STD_VERWANDT = ['managed', 'sicherheitscheck', 'schulungen', 'ki'];
// Kurztexte der Karten „Passt dazu“ (aus den Seiten übernommen, nichts Neues behauptet)
const K39_TEASER = {
  managed: 'Deine IT laufend betreut: überwacht, aktuell gehalten und dokumentiert.',
  ki: 'KI-Richtlinie, Schulung fürs Team und Copilot mit geprüften Berechtigungen.',
  schulungen: 'Word, Excel und Cybersecurity für dein Team, vor Ort oder online.',
  datev: 'Updates in abgestimmten Wartungsfenstern, Datensicherung und Hilfe bei Fragen.',
  selectline: 'Warenwirtschaft und Rechnungswesen: Auswahl, Einführung, Schulung und Support.',
  websites: 'Neu entwickeln oder modernisieren, auf Wunsch mit Online-Terminbuchung.',
  sicherheitscheck: 'Selbsttest in zwei Minuten oder Prüfung durch uns.',
  kanzleien: 'IT für Steuerberatung und Anwaltskanzleien, vertraulich und verfügbar.',
  unternehmen: 'Betrieb, Backup, Security und Hardware für den Mittelstand.',
  backup: 'Server, NAS, virtuelle Maschinen und Microsoft 365, jede Sicherung kontrolliert.',
  microsoft_backup: 'E-Mails, Kalender und Dateien aus Microsoft 365 im Managed Backup.',
  firewall: 'Firewall, E-Mail-Security und Zugriffsrechte, laufend aktuell gehalten.',
  wlan: 'WLAN für dein Team und für Gäste, sauber getrennt und betreut.',
  telefonie: 'Cloud-Telefonie im Büro, unterwegs und an allen Standorten.',
};
const K39_KARRIERE_WEGE = { team: ['Team', 'Mit wem du arbeitest.'], ueber: ['Über uns', 'Wie wir arbeiten.'] };
const K39_REFERENZ_WEGE = { team: ['Team', 'Die Menschen hinter cloudvibe.'], ueber: ['Über uns', 'Wer wir sind und wie wir arbeiten.'], karriere: ['Karriere', 'Jobs und Ausbildung in Goch.'] };
const K39_TPL = () => Object.fromEntries(lies('basis', 'abschluss39.html').split(/<!--#k39:(\w+)-->\n?/).slice(1).reduce((a, x, i, arr) => (i % 2 ? a : a.concat([[x, arr[i + 1]]])), []));
const fuell = (t, m) => t.replace(/%%([A-Z]+)%%/g, (_, k) => (k in m ? m[k] : _));
const k39Karte = (href, ic, titel, text) => `   <a class="k39-karte glas" href="${href}">${ic ? `<span class="k39-ic" aria-hidden="true">${ic}</span>` : ''}<span class="k39-t"><b>${titel}</b><small>${text}</small></span><span class="go">{{PFEIL}}</span></a>`;
const ANRUF_BTN = '<a class="btn zw call" href="tel:{{SALES_TEL}}">{{TEL}}<span class="cw"><span class="c1">Anrufen</span><span class="c2">{{SALES}}</span></span></a>';
// Gibt die neuen Abschlussblöcke (A und B) einer Seite zurück, leer für Seiten ohne Seitentyp bzw. ohne neuen Block (Team, Über uns)
function k39Bloecke(id, seite) {
  const typ = seitenTyp(id, seite);
  if (!typ) return '';
  const T = K39_TPL();
  const ort = id === 'niederrhein' ? 'am Niederrhein' : 'in ' + seite.titel;
  if (typ === 'ueber') {
    const wege = id === 'referenzen' ? K39_REFERENZ_WEGE : id === 'karriere' ? K39_KARRIERE_WEGE : null;
    if (!wege) return ''; // Über uns (eigene Wege-Kachel) und Team (Karriere-Hinweis) haben ihren Abschluss schon
    const links = Object.entries(wege).map(([z, [t, s]]) => `   <a href="{{LINK:${z}}}"><span><b>${t}</b><small>${s}</small></span><span class="go">{{PFEIL}}</span></a>`).join('\n');
    return fuell(T.ueber, { KOPF: id === 'karriere' ? 'Lerne uns kennen' : 'Mehr über uns', LINKS: links });
  }
  let a = '', b = {};
  if (typ === 'bereich') {
    const [eb, titel, text] = K39_BEREICH[id];
    a = lies('basis', 'kontakt.html')
      .replace('<section class="ab kontakt" id="kontakt">', `<section class="ab kontakt k39 k39-bereich" id="abschluss39-a" data-k39="a" data-modul="k39-a" data-name="Abschluss: ${eb.replace('{{HC}}', '{{BEGRIFF}}')}" data-anker="kontakt">`)
      .replace(/<div class="eb">[^<]*<\/div>/, `<div class="eb">${eb}</div>`)
      .replace(/<p class="h2-gleich">[\s\S]*?<\/p>/, `<p class="h2-gleich">${titel}</p>`)
      .replace(/<p class="lead">[\s\S]*?<\/p>/, `<p class="lead">${text}</p>`)
      .replace(/(<div class="btns">[\s\S]*?)<\/div>/, '$1{{MAILBTN}}</div>');
    b = { EB: eb, TITEL: titel, TEXT: 'Unverbindlich, per Video, Telefon oder vor Ort am Niederrhein. Wir lernen dich und deinen Betrieb gern kennen.', ZUSATZ: '',
      BTNS: '<a class="btn" href="{{LINK:termin}}?art=erst">Termin vereinbaren</a>{{MAILBTN}}' };
  } else if (typ === 'branche') {
    const [titel, br, wer] = K39_BRANCHE[id];
    const test = k39Karte(`{{LINK:sicherheitscheck}}?branche=${br}#selbsttest`, K39_IC.test, 'Selbsttest in zwei Minuten', `Ein paar Fragen zu Sicherung, Updates und Zugängen. Danach weißt du, wo ${wer} steht.`);
    const check = id === 'ti'
      ? k39Karte('{{LINK:termin}}?art=ti', K39_IC.termin, 'TI-Termin vereinbaren', 'Wir klären, was du für Konnektor oder TI-Gateway, Kartenterminals und KIM brauchst.')
      : k39Karte('{{LINK:termin}}?art=check', K39_IC.termin, id === 'arztpraxen' ? 'Praxis-Check anfragen' : 'Sicherheits-Check anfragen', 'Wir schauen uns Datensicherung, Updates, Zugänge, Firewall und E-Mail-Schutz an und zeigen dir die nächsten Schritte.');
    a = fuell(T.schritt, { TITEL: titel, KARTEN: id === 'ti' ? check + '\n' + test : test + '\n' + check });
    b = { EB: 'Dein nächster Schritt', TITEL: titel, ZUSATZ: '',
      TEXT: id === 'ti' ? 'Wir klären mit dir, was deine Anbindung braucht, und kümmern uns um die Einrichtung gemeinsam mit Telekonnekt.' : `Der Selbsttest zeigt dir in zwei Minuten, wo ${wer} steht. Genauer wird es, wenn wir es uns gemeinsam ansehen.`,
      BTNS: id === 'ti' ? `<a class="btn" href="{{LINK:termin}}?art=ti">TI-Termin vereinbaren</a><a class="btn zw" href="{{LINK:sicherheitscheck}}?branche=${br}#selbsttest">Selbsttest starten</a>`
        : `<a class="btn" href="{{LINK:sicherheitscheck}}?branche=${br}#selbsttest">Selbsttest starten</a><a class="btn zw" href="{{LINK:termin}}?art=check">${id === 'arztpraxen' ? 'Praxis-Check' : 'Sicherheits-Check'} anfragen</a>` };
  } else if (typ === 'leistung') {
    const [kand, frage, art] = K39_LEISTUNG[id] || [K39_STD_VERWANDT, `Fragen zu ${seite.titel}?`, 'erst'];
    const verw = kand.filter((x) => x !== id && cfg.seiten[x] && K39_TEASER[x]).slice(0, 3);
    a = fuell(T.leistung, { FRAGE: frage, ART: art, KARTEN: verw.map((x) => k39Karte(`{{LINK:${x}}}`, '', cfg.seiten[x].titel, K39_TEASER[x])).join('\n') });
    b = { EB: 'Nächster Schritt', TITEL: /^Fragen zu[mr]? /.test(frage) ? frage.replace(/^(Fragen zu[mr]? )(.+)\?$/, '$1<b>$2</b>?') : frage.replace(/ ([^ ]+)\?$/, ' <b>$1</b>?'), TEXT: 'In einem kurzen Gespräch klären wir, was dein Betrieb braucht. Unverbindlich, per Video, Telefon oder vor Ort.',
      ZUSATZ: verw.length ? `    <p class="k39-passt">Passt dazu: ${verw.map((x) => `<a class="link-t" href="{{LINK:${x}}}">${cfg.seiten[x].titel}</a>`).join(' · ')}</p>` : '',
      BTNS: `<a class="btn" href="{{LINK:termin}}?art=${art}">Termin vereinbaren</a><a class="btn zw" href="mailto:{{ANFRAGEMAIL}}">E-Mail schreiben</a>` };
  } else if (typ === 'region') {
    const titel = id === 'goch' ? 'Wir sind <b>hier zu Hause</b>.' : 'Wir kommen <b>zu dir</b>.';
    const text = id === 'goch'
      ? 'Unser Büro ist hier in Goch. Von hier aus sind wir am ganzen Niederrhein bei dir vor Ort, vieles erledigen wir auch per <span class="lx" data-lx="fernwartung">Fernwartung</span>.'
      : 'Unser Büro ist in Goch. Von dort sind wir am ganzen Niederrhein bei dir vor Ort, vieles erledigen wir auch per <span class="lx" data-lx="fernwartung">Fernwartung</span>.';
    a = fuell(T.region, { EB: 'IT-Service ' + ort, TITEL: titel, TEXT: text });
    b = { EB: 'IT-Service ' + ort, TITEL: titel, ZUSATZ: '', TEXT: (id === 'goch' ? 'Unser Büro ist hier in Goch' : 'Unser Büro ist in Goch') + ', Von-Monschaw-Str. 12a. Am ganzen Niederrhein sind wir bei dir vor Ort.',
      BTNS: '<a class="btn" href="{{LINK:termin}}?art=erst">Termin vereinbaren</a>' + ANRUF_BTN };
  }
  return a + '\n' + fuell(T.kurz, b);
}
// Markiert einen Abschnitt (erstes <section … > im Text) als „bisher“: entfällt in A und B
const k39Bisher = (s) => s.replace(/<section(?![^>]*data-k39)/, '<section data-k39="bisher"');

let nlbNr = 0;
// Abschnitt einer anderen Quellseite übernehmen (30.11.2026, Regionsseiten = Module der Startseite):
// <!--@von:startseite#news--> setzt <section … id="news">…</section> aus seiten/startseite.html ein;
// :alt bzw. :hell erzwingt den Hintergrund (Klasse alt an/aus), damit sich Fläche und hell abwechseln.
function vonSeite(html) {
  return html.replace(/<!--@von:([\w-]+)#([\w-]+)(?::(alt|hell))?-->/g, (m, quelle, sid, bg) => {
    const q = lies('seiten', quelle + '.html');
    const a = q.search(new RegExp('<section[^>]*\\bid="' + sid + '"'));
    if (a < 0) throw new Error('Abschnitt nicht gefunden: ' + quelle + '#' + sid);
    let s = q.slice(a, q.indexOf('</section>', a) + '</section>'.length);
    if (bg) s = s.replace(/^<section class="([^"]*)"/, (x, k) => {
      const kl = k.split(/\s+/).filter((c) => c && c !== 'alt');
      if (bg === 'alt') kl.splice(1, 0, 'alt');
      return '<section class="' + kl.join(' ') + '"';
    });
    return `<!-- übernommen aus seiten/${quelle}.html#${sid} -->\n` + s;
  });
}
function baue(id, seite) {
  if (UEB && !uebName(id)) return;
  const vv = 'v' + String(seite.version).padStart(2, '0');
  const datei = `cloudvibe_${seite.datei}_${vv}.html`;
  const teil = (n) => (gibt('seiten', n) ? lies('seiten', n) : '');
  const q = seite.quelle || id; // mehrere Probeseiten können eine Quelle teilen
  // "stil" in seiten.json: CSS von Vorlagenseiten mitnehmen, mehrere mit Komma (z. B. "arztpraxen" oder "arztpraxen,unternehmen")
  const vorlagen = (seite.stil || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => teil(s + '.css')).join('');
  const css = lies('assets', 'schriften.css') + lies('basis', 'basis.css') + vorlagen + teil(q + '.css');
  const body =
    lies('basis', 'kopf.html') +
    mitZusatz(id, seite, vonSeite(teil(q + '.html')))
      .replace('<!--@kontakt-->', () => (id === 'kontakt' ? echtH2(lies('basis', 'kontakt.html')) : lies('basis', 'kontakt.html'))) // Kontakt-Seite: Formular ist der Inhalt, also h2
      .replace('<!--@kontakt:aus-->', lies('basis', 'kontakt.html').replace('<section class="ab kontakt"', '<section class="ab kontakt mod-aus"')) // Kontakt als Modul, anfangs aus (Startseite minimal, Leon 24.11.2026)
      .replace('<!--@abschluss-->', lies('basis', 'abschluss.html')) // kurzer Abschluss statt Formular
      .replace(/<!--@managed(:alt)?-->/g, (_, alt) => lies('basis', 'managed_kurz.html').replace('<section class="ab msk"', '<section class="ab' + (alt ? ' alt' : '') + ' msk"')) // Managed Services kurz (Leon 26.11.2026)
      .replace('<!--@abschluss:aus-->', () => { const s = lies('basis', 'abschluss.html').replace('<section class="ab abs-ab"', '<section class="ab abs-ab mod-aus"'); return seitenTyp(id, seite) ? k39Bisher(s) : s; }) // als Modul aus (Leon 26.11.2026, Team)
      // Konzept 39: bisheriger Kontakt- bzw. Abschlussblock, entfällt in A/B (die neuen Blöcke setzt mitZusatz direkt dahinter)
      .replace('<!--@kontakt:k39-->', () => k39Bisher(lies('basis', 'kontakt.html')))
      .replace('<!--@abschluss:k39-->', () => k39Bisher(lies('basis', 'abschluss.html')))
      .replace('<!--@lexikon-->', () => lexikonHtml())
      // Regionskarte als Inline-SVG (erzeugt von assets/karten/karten.mjs), z. B. <!--@karte:niederrhein--> (30.11.2026)
      .replace(/<!--@karte:([\w-]+)-->/g, (_, n) => lies('assets', 'karten', n + '.svg'))
      // Newsletter-Anmeldung: <!--@newsletter--> (Karte mit Themenwahl) oder <!--@newsletter:zeile--> (schmale Zeile); {{NLB}} macht IDs eindeutig
      .replace(/<!--@newsletter(?::(zeile))?-->/g, (_, z) => { const n = lies('basis', z ? 'newsletter_zeile.html' : 'newsletter.html').replaceAll('{{NLB}}', String(++nlbNr)); return id === 'newsletter' ? echtH2(n) : n; }) // Newsletter-Seite: Anmeldung ist Inhalt, also h2
      // :aus = als Modul aus („Kundenstimmen (entfernt)“), :alt-aus = dazu auf Fläche (Prüfdokument 24.11.2026)
      .replace(/<!--@stimmen:(\w+)(?::([\w-]+))?-->/g, (_, was, kl) => {
        if (!kl || !/(^|-)aus$/.test(kl)) return stimmenHtml(was, kl);
        const k = kl === 'aus' ? 'mod-aus' : kl.replace(/-aus$/, '') + ' mod-aus';
        return stimmenHtml(was, k).replace(/(<section class="[^"]*" id="stimmen")>/, '$1 data-name="Kundenstimmen (entfernt)">');
      })
      // Unterkarten Software: alle oder nur eine (z. B. <!--@softwarekarten:datev-->)
      .replace(/<!--@softwarekarten(?::(\w+))?-->/g, (_, nur) => {
        // DATEV-Karte führt zur passenden FAQ: Unternehmen (alle Karten) ?fuer=unternehmen, Kanzleien (nur DATEV) Standard Kanzleien
        const sk = lies('basis', 'softwarekarten.html');
        if (!nur) return sk.replace('{{LINK:datev}}"', '{{LINK:datev}}?fuer=unternehmen"');
        const karten = sk.match(/ <a class="uk[\s\S]*?<\/a>\n/g).filter((k) => k.includes('{{LINK:' + nur + '}}'));
        return '<div class="ukarten ukarten-1">\n' + karten.join('') + '</div>\n';
      }) +
    lies('basis', 'fuss.html') +
    (seite.regler ? lies('basis', 'steuerung_start.html') : lies('basis', 'steuerung.html'));
  // "skript" in seiten.json: JS von Vorlagenseiten mitnehmen (z. B. Regionsseiten im Startseiten-Aufbau: "startseite"), 30.11.2026
  const skripte = (seite.skript || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => teil(s + '.js') + '\n').join('');
  const js = lies('basis', 'lexikon.js') + '\n' + lies('basis', 'basis.js') + '\n' + skripte + teil(q + '.js');
  let html = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!--@seo-->
<style>${css}</style></head>
<body class="lgB ${seite.body || ''}${seite.hero === 'kompakt' ? ' heroK' : seite.hero === 'werkzeug' ? ' heroW' : ''}" data-welt="${WELT[id] || 'allgemein'}">
${body}
<script>const BEGRIFF_START=${JSON.stringify(cfg.begriff)};const CV_SEITE_ID=${JSON.stringify(id)};const CV_SEITEN=${JSON.stringify(Object.entries(cfg.seiten).filter(([k, s]) => s.pfad && k !== 'startseite').map(([k, s]) => ({ id: k, t: s.titel, e: s.eltern || '', f: dateiVon(k) })))};</script>
<script>${js}</script>
</body></html>`;
  html = ersetze(html, seite, id);
  html = html.replace('<!--@seo-->', () => seoKopf(id, seite, html));
  const rest = html.match(/\{\{[A-Z_]+(:[a-z_]+)?\}\}/g);
  if (rest) throw new Error(datei + ': unersetzte Marken ' + [...new Set(rest)].join(', '));
  if (UEB) {
    // Zwei Fassungen (Leon 24.11.2026: Optionen mit übergeben, final wird später entschieden):
    // seiten/ ohne Mockup-Steuerung (Standardwerte), seiten_mit_optionen/ mit Einstellungs-Panel und allen Umschaltern
    // Für alle festgelegte Einstellungen (Panel „Für alle festlegen“) liegen in ../einstellungen.js und gelten in beiden Fassungen
    const mit = html.replace(/<meta name="cv-mockup"[^>]*>\n?/, '').replace('</head>', '<script src="../einstellungen.js"></script>\n</head>')
      // Staging, beim Go-live entfernen: GitHub-Vorschau nicht in Suchmaschinen (Auswertung 02.12.2026). livegang/ bleibt unberührt.
      // Nur noindex, ohne nofollow und ohne robots.txt-Sperre, damit Claude und Prüfwerkzeuge die Seiten weiter abrufen (Leon 02.12.2026)
      .replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex">');
    const ohne = mit.replace(/<!-- =+ Mockup-Steuerung[\s\S]*?(?=<script>const BEGRIFF_START)/, '');
    if (ohne === mit) throw new Error(uebName(id) + ': Mockup-Steuerung nicht gefunden');
    for (const [ord, h] of [['seiten', ohne], ['seiten_mit_optionen', mit]]) {
      if ((id === 'konzepte' || id === 'wellen') && ord === 'seiten') continue;
      fs.mkdirSync(path.join(UZ, ord), { recursive: true });
      fs.writeFileSync(path.join(UZ, ord, uebName(id)), h);
    }
    console.log('Übergabe:', uebName(id));
    return;
  }

  // Schutz: Eine vorhandene Datei derselben Version wird nie überschrieben, wenn sie anders ist
  // (Leon kann Mockups direkt bearbeiten und speichern). Dann erst Änderungen übernehmen, Version erhöhen.
  const zielDatei = path.join(ZIEL, datei);
  if (fs.existsSync(zielDatei) && !process.argv.includes('--erzwingen')) {
    if (fs.readFileSync(zielDatei, 'utf8') === html) { console.log('unverändert:', datei); return; }
    console.log(`ÜBERSPRUNGEN: ${datei} existiert und weicht ab. Version in seiten.json erhöhen (oder --erzwingen).`);
    return;
  }
  fs.writeFileSync(zielDatei, html);
  // Ältere Versionen derselben Seite ins Archiv
  fs.mkdirSync(ARCHIV, { recursive: true });
  const muster = new RegExp(`^cloudvibe_${seite.datei}_v(\\d+)\\.html$`);
  for (const f of fs.readdirSync(ZIEL)) {
    const m = f.match(muster);
    if (m && +m[1] < seite.version) {
      fs.renameSync(path.join(ZIEL, f), path.join(ARCHIV, f));
      console.log('  archiviert:', f);
    }
  }
  console.log('gebaut:', datei, Math.round(html.length / 1024) + ' KB');
}

for (const [id, seite] of Object.entries(cfg.seiten)) {
  if (!nur || nur === id) baue(id, seite);
}

if (UEB) {
  // Sitemap mit Links auf die Übergabe-Dateien, ohne Abstimmungsseiten
  globalThis.SITEMAP_OPT = { ziel: path.join(UZ, 'sitemap.html'), link: (id) => (uebName(id) ? 'seiten/' + uebName(id) : null), link2: (id) => (uebName(id) ? 'seiten_mit_optionen/' + uebName(id) : null), ohneAbstimmung: true };
  await import('./sitemap.mjs');
  // einstellungen.js nur anlegen, wenn es sie noch nicht gibt (sonst würde der für alle festgelegte Stand überschrieben)
  const EJ = path.join(UZ, 'einstellungen.js');
  if (!fs.existsSync(EJ)) fs.writeFileSync(EJ, '/* cloudvibe: Einstellungen für alle Besucher. Wird über das Panel mit „Für alle festlegen“ erzeugt und hier ersetzt. Leer = Standard. */\nwindow.CV_EINST = { optionen: {}, module: {}, texte: {} };\n');
  fs.writeFileSync(path.join(UZ, '.nojekyll'), '');
  fs.writeFileSync(path.join(UZ, 'index.html'), `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><!-- Staging, beim Go-live entfernen; nur noindex ohne nofollow (Leon 02.12.2026) -->
<title>cloudvibe Redesign</title>
<style>body{margin:0;font:16px/1.55 system-ui,sans-serif;color:#14171C;background:linear-gradient(180deg,#fff,#E6EDF8) fixed;min-height:100vh}main{max-width:760px;margin:0 auto;padding:64px 24px}h1{font-weight:300;font-size:40px;margin:0 0 8px}h1 b{color:#2D6CDF}p{color:#4F5663}a.k{display:block;padding:20px 24px;margin:12px 0;border:1px solid #E3E8F0;border-radius:20px;background:#fff;text-decoration:none;color:#14171C}a.k:hover{border-color:#2D6CDF}a.k b{display:block;font-size:18px}a.k span{color:#4F5663;font-size:15px}</style></head>
<body><main>
<h1>cloudvibe <b>Redesign</b></h1>
<p>Neue Website von cloudvibe, Stand der Abstimmung. Optionen lassen sich in der Fassung „mit Optionen“ unten rechts unter „Einstellungen“ umschalten und werden im Browser gespeichert.</p>
<a class="k" href="seiten_mit_optionen/index.html"><b>Website mit Optionen</b><span>Mit Einstellungs-Panel: Welle, Footer, Module und mehr umschalten, Texte bearbeiten, alles wird im Browser gespeichert</span></a>
<a class="k" href="seiten/index.html"><b>Website</b><span>So, wie Besucher sie sehen (mit dem für alle festgelegten Stand)</span></a>
<a class="k" href="sitemap.html"><b>Sitemap und Seiteninhalte</b><span>Alle Seiten mit Aufbau, Buttons und offenen Punkten</span></a>
<a class="k" href="seiten_mit_optionen/konzepte.html"><b>Konzepte zur Abstimmung</b><span>Offene Entscheidungen mit Varianten zum Ausprobieren, Vor- und Nachteilen und einer Empfehlung</span></a>
</main></body></html>
`);
  // Livegang (SEO/GEO, 27.11.2026): robots.txt, sitemap.xml und llms.txt für cloudvibe.de, aus seiten.json erzeugt.
  // Liegen in livegang/, damit sie die GitHub-Vorschau nicht beeinflussen; beim Livegang ins Wurzelverzeichnis der Domain.
  {
    const D = cfg.domain || 'https://cloudvibe.de';
    const LG = path.join(UZ, 'livegang');
    fs.mkdirSync(LG, { recursive: true });
    const oeffentlich = Object.entries(cfg.seiten).filter(([, s]) => s.pfad && !s.noindex);
    const heute = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(path.join(LG, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /login\n\nSitemap: ${D}/sitemap.xml\n`);
    fs.writeFileSync(path.join(LG, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${oeffentlich.map(([, s]) => `  <url><loc>${D}${s.pfad}</loc><lastmod>${heute}</lastmod></url>`).join('\n')}\n</urlset>\n`);
    const gruppe = (ids) => oeffentlich.filter(([id]) => ids.includes(id)).map(([, s]) => `- [${s.seoTitel ? s.seoTitel.replace(/ \| cloudvibe.*$/, '') : s.titel}](${D}${s.pfad}): ${s.beschreibung || ''}`).join('\n');
    fs.writeFileSync(path.join(LG, 'llms.txt'), `# cloudvibe GmbH

> IT-Dienstleister aus Goch am Niederrhein mit einem siebenköpfigen Team. Betreut Arztpraxen, Zahnarztpraxen und MVZ, Apotheken, Pflegeeinrichtungen und SAPV-Teams, Kanzleien und Steuerberatung sowie mittelständische Unternehmen. Vor Ort am ganzen Niederrhein, Kunden in ganz Deutschland.

- Schwerpunkt Gesundheitswesen: Anbindung an die Telematikinfrastruktur (Konnektor oder TI-Gateway, Kartenterminals, KIM) als Partner von Telekonnekt.
- Managed Services: Datensicherung, Infrastruktur, Hardware und Netzwerke, IT-Sicherheit, laufend betreut mit schriftlichem SLA.
- Software: DATEV-Support (kein DATEV-Partner, kein Vertrieb) und SelectLine als zertifizierter Partner.
- Kontakt: kontakt@cloudvibe.de, Support support@cloudvibe.de, Büro Von-Monschaw-Str. 12a, 47574 Goch.

## Gesundheitswesen
${gruppe(['gesundheitswesen', 'arztpraxen', 'apotheken', 'pflege', 'ti'])}

## Kanzleien und Unternehmen
${gruppe(['kanzleien', 'unternehmen', 'datev', 'selectline'])}

## Leistungen
${gruppe(['managed', 'sicherheitscheck', 'ki', 'schulungen'])}

## Über cloudvibe
${gruppe(['ueber', 'team', 'referenzen', 'lexikon', 'news'])}
`);
  }
  // Quellen für die KI: Bausteine, Seitenteile, Assets, Konfiguration und Bauskript
  const QZ = path.join(UZ, 'quellen');
  fs.rmSync(QZ, { recursive: true, force: true });
  for (const x of ['basis', 'seiten', 'assets', 'seiten.json', 'karte.json', 'bauen.mjs', 'sitemap.mjs', 'sitemap.css']) fs.cpSync(path.join(Q, x), path.join(QZ, x), { recursive: true });
  console.log('Übergabe fertig:', UZ);
} else {
  // Sitemap aus dem aktuellen Stand erzeugen (Leon 24.11.2026), dann Mockup-Karte und Teilen-Ordner immer mit aktualisieren
  await import('./sitemap.mjs');
  await import('./karte.mjs');
}
