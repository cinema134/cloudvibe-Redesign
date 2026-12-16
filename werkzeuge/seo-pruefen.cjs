// SEO/GEO-Prüfung über alle gebauten Seiten (Stand 14.12.2026, Chat 29).
// Aufruf:  node seo-pruefen.cjs <ordner> [--livegang <ordner>] [--kurz]
//   <ordner>    Mockup/ (cloudvibe_*_vNN.html) oder Uebergabe_Coding/seiten (alle *.html)
//   --livegang  prüft zusätzlich robots.txt, sitemap.xml und llms.txt in diesem Ordner
//   --kurz      nur Seiten mit Fehlern oder Hinweisen ausgeben
// Liest ALLE <script type="application/ld+json">-Blöcke (Kopf und Inhalt), flacht @graph ab und prüft:
// JSON gültig, Pflichtfelder je Typ, doppelte Typen und @id, offene @id-Verweise, Platzhalter, keine Bewertungen ohne Quelle,
// Titel- und Beschreibungslänge, genau eine H1 (Skripte zählen nicht), Canonical = og:url, alt-Texte, og:image.
// Ausgabe: FEHLER (muss vor dem Livegang weg), HINWEIS (prüfen), Exit-Code 1 bei Fehlern.
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const dir = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--livegang');
const lgDir = args.includes('--livegang') ? args[args.indexOf('--livegang') + 1] : null;
const KURZ = args.includes('--kurz');
if (!dir) { console.log('Aufruf: node seo-pruefen.cjs <ordner> [--livegang <ordner>] [--kurz]'); process.exit(2); }

const alle = fs.readdirSync(dir).filter((f) => f.endsWith('.html'));
const mock = alle.filter((f) => /^cloudvibe_.*_v\d+\.html$/.test(f) && !/Karte|Sitemap/.test(f));
const dateien = mock.length ? mock : alle;

const ent = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const meta = (h, attr, name) => { const m = h.match(new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`, 'i')); return m ? ent(m[1]) : null; };
const typen = (n) => [].concat(n['@type'] || []);
const istTyp = (n, ...t) => typen(n).some((x) => t.includes(x));
const leer = (v) => v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
const ISO = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z))?$/;
// Typgruppen
const ORG = ['Organization', 'LocalBusiness', 'ProfessionalService', 'Corporation'];
const SEITE = ['WebPage', 'AboutPage', 'ContactPage', 'CollectionPage', 'FAQPage', 'ProfilePage', 'ItemPage', 'SearchResultsPage'];
const ARTIKEL = ['Article', 'BlogPosting', 'NewsArticle'];
// Typen, die je Seite höchstens einmal (ohne gleiche @id) vorkommen sollten
const EINMAL = ['WebSite', 'BreadcrumbList', 'FAQPage', 'WebPage', 'AboutPage', 'ContactPage', 'CollectionPage'];

let fehlerGesamt = 0, hinweiseGesamt = 0;
const ergebnisse = [];
const kanonisch = new Map(); // url -> datei (öffentliche Seiten), für den Abgleich mit sitemap.xml und llms.txt

for (const f of dateien) {
  const h = fs.readFileSync(path.join(dir, f), 'utf8');
  const F = [], H = [], info = [];
  const fehler = (s) => F.push(s), hinweis = (s) => H.push(s);
  const kopf = (h.split(/<\/head>/i)[0] || '');
  const body = (h.split(/<body/i)[1] || '');
  // sichtbarer Inhalt: ohne Skripte, Stile, Vorlagen und Kommentare (H1 in JS-Vorlagen zählen nicht)
  const sicht = body.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '').replace(/<template\b[\s\S]*?<\/template>/gi, '').replace(/<!--[\s\S]*?-->/g, '');

  // ---------- Kopf ----------
  const robots = meta(kopf, 'name', 'robots') || '';
  const noindex = /noindex/i.test(robots);
  const titel = ent((kopf.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1]).trim();
  const beschr = meta(kopf, 'name', 'description') || '';
  const canon = (kopf.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [, ''])[1];
  const ogUrl = meta(kopf, 'property', 'og:url');
  const ogImg = meta(kopf, 'property', 'og:image');
  if (!titel) fehler('kein <title>');
  else if (titel.length > 60) hinweis(`Titel ${titel.length} Zeichen (über 60, wird evtl. gekürzt)`);
  else if (titel.length < 25 && !noindex) hinweis(`Titel nur ${titel.length} Zeichen`);
  if (!noindex) {
    if (!beschr) fehler('keine meta description');
    else if (beschr.length > 160) hinweis(`Beschreibung ${beschr.length} Zeichen (über 160)`);
    else if (beschr.length < 70) hinweis(`Beschreibung nur ${beschr.length} Zeichen`);
    if (!canon) fehler('kein Canonical');
    else if (!/^https:\/\//.test(canon)) fehler('Canonical nicht absolut mit https: ' + canon);
    if (canon && ogUrl && canon !== ogUrl) fehler(`og:url (${ogUrl}) ungleich Canonical (${canon})`);
    if (!ogImg) hinweis('kein og:image');
    if (canon) { if (kanonisch.has(canon)) fehler(`Canonical doppelt mit ${kanonisch.get(canon)}`); kanonisch.set(canon, f); }
  }
  if (/[–—]/.test(titel + beschr)) hinweis('Gedankenstrich in Titel oder Beschreibung (Textregel)');
  if (/\[\[?Platzhalter/i.test(titel + beschr)) fehler('Platzhalter in Titel oder Beschreibung');

  // ---------- Inhalt ----------
  const h1 = (sicht.match(/<h1[\s>]/gi) || []).length;
  if (h1 !== 1 && !noindex) fehler(`${h1} H1 (genau eine erwartet)`);
  const imgs = [...sicht.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const ohneAlt = imgs.filter((i) => !/\balt=/i.test(i)).length;
  const leerAlt = imgs.filter((i) => /\balt=""/i.test(i)).length;
  if (ohneAlt) fehler(`${ohneAlt} Bild(er) ohne alt-Attribut`);
  if (leerAlt) info.push(`${leerAlt} Bild(er) mit alt="" (nur für Schmuckbilder richtig)`);

  // ---------- JSON-LD: alle Blöcke ----------
  const bloecke = [...h.matchAll(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const knoten = [];
  bloecke.forEach((roh, i) => {
    let j; try { j = JSON.parse(roh); } catch (e) { fehler(`JSON-LD Block ${i + 1} ungültig: ${e.message}`); return; }
    for (const top of [].concat(j)) {
      if (!top['@context'] || !/schema\.org/.test(String(top['@context']))) fehler(`JSON-LD Block ${i + 1} ohne @context schema.org`);
      const liste = top['@graph'] ? top['@graph'] : [top];
      for (const n of liste) knoten.push({ n, block: i + 1 });
    }
    if (/Platzhalter|\[\[|TODO|lorem/i.test(roh)) fehler(`Platzhalter im JSON-LD Block ${i + 1}`);
  });
  if (!bloecke.length && !noindex) fehler('kein JSON-LD');

  // alle verschachtelten Objekte durchgehen (für Bewertungen und @id-Verweise)
  const tief = [];
  const lauf = (o) => { if (Array.isArray(o)) o.forEach(lauf); else if (o && typeof o === 'object') { tief.push(o); Object.values(o).forEach(lauf); } };
  knoten.forEach(({ n }) => lauf(n));
  if (tief.some((o) => istTyp(o, 'AggregateRating', 'Review')) || tief.some((o) => o.aggregateRating || o.review))
    fehler('AggregateRating/Review im JSON-LD (nur mit echten, überprüfbaren Bewertungen, eigene Kundenstimmen zählen nicht)');

  // @id: doppelt mit anderem Typ, offene Verweise
  const ids = new Map();
  for (const o of tief) if (o['@id'] && o['@type']) {
    const t = typen(o).join('/');
    if (ids.has(o['@id']) && ids.get(o['@id']) !== t) {
      const paar = [ids.get(o['@id']), t];
      const beideOrg = paar.every((x) => x.split('/').some((y) => ORG.includes(y)));
      if (beideOrg && paar.includes('Organization')) continue; // Untertyp von Organization, verträglich
      (beideOrg ? hinweis : fehler)(`@id ${o['@id']} mit verschiedenen Typen (${ids.get(o['@id'])} und ${t})${beideOrg ? ', besser nur {"@id": …} verweisen' : ''}`);
    }
    ids.set(o['@id'], t);
  }
  const offen = new Set(tief.filter((o) => o['@id'] && !o['@type'] && Object.keys(o).length === 1 && !ids.has(o['@id'])).map((o) => o['@id']));
  // Verweise auf die eigene Seite oder die Website (#firma, #website) müssen hier stehen; Verweise auf andere Seiten (z. B. news#blog) sind erlaubt
  const basis = canon ? canon.split('#')[0] : '';
  for (const x of offen) {
    const eigen = (basis && x.startsWith(basis + '#')) || /^https:\/\/[^/]+\/#/.test(x);
    (eigen ? hinweis : (s) => info.push(s))(`@id-Verweis ohne Ziel auf der Seite: ${x}`);
  }

  // doppelte Typen (Knoten der obersten Ebene, verschiedene @id)
  for (const t of EINMAL) {
    const k = knoten.filter(({ n }) => typen(n).includes(t));
    const verschieden = new Set(k.map(({ n }) => n['@id'] || Math.random()));
    if (verschieden.size > 1) fehler(`${t} ${verschieden.size}x auf der Seite`);
  }
  const orgs = new Set(knoten.filter(({ n }) => istTyp(n, ...ORG)).map(({ n }) => n['@id'] || Math.random()));
  if (orgs.size > 1) hinweis(`${orgs.size} Organisationen ohne gemeinsame @id`);

  // Pflichtfelder je Typ (Google Search Central / schema.org; „empfohlen“ als Hinweis)
  const pf = (n, felder, wo, art = fehler) => felder.filter((x) => leer(n[x])).forEach((x) => art(`${wo}: ${x} fehlt`));
  for (const { n } of knoten) {
    const wo = typen(n).join('/') + (n['@id'] ? ' ' + n['@id'].replace(/^https:\/\/[^/]+/, '') : '');
    if (istTyp(n, ...ORG)) {
      pf(n, ['name', 'url'], wo);
      if (istTyp(n, 'LocalBusiness', 'ProfessionalService')) pf(n, ['address', 'telephone'], wo);
      pf(n, ['logo', 'description'], wo, hinweis);
      if (istTyp(n, 'ProfessionalService')) hinweis(`${wo}: ProfessionalService ist bei schema.org veraltet, LocalBusiness verwenden`);
      if (n.address && typeof n.address === 'object') pf(n.address, ['streetAddress', 'postalCode', 'addressLocality', 'addressCountry'], wo + ' address');
    }
    if (istTyp(n, 'WebSite')) pf(n, ['name', 'url'], wo);
    if (istTyp(n, ...SEITE.filter((t) => t !== 'FAQPage'))) { pf(n, ['url', 'name'], wo); pf(n, ['isPartOf', 'inLanguage'], wo, hinweis); if (canon && n.url && n.url !== canon) fehler(`${wo}: url ungleich Canonical`); }
    if (istTyp(n, 'BreadcrumbList')) {
      const l = n.itemListElement || [];
      if (!l.length) fehler(`${wo}: itemListElement leer`);
      l.forEach((e, i) => { if (e.position !== i + 1) fehler(`${wo}: position ${e.position} an Stelle ${i + 1}`); if (leer(e.name)) fehler(`${wo}: Eintrag ${i + 1} ohne name`); if (leer(e.item) && i < l.length - 1) fehler(`${wo}: Eintrag ${i + 1} ohne item`); });
      if (canon && l.length && l[l.length - 1].item && l[l.length - 1].item !== canon) hinweis(`${wo}: letzter Eintrag ist nicht die Seite selbst`);
    }
    if (istTyp(n, 'FAQPage')) {
      const q = n.mainEntity || [];
      if (!q.length) fehler(`${wo}: keine Fragen`);
      q.forEach((x, i) => { if (leer(x.name)) fehler(`${wo}: Frage ${i + 1} ohne Text`); if (!x.acceptedAnswer || leer(x.acceptedAnswer.text)) fehler(`${wo}: Frage ${i + 1} ohne Antwort`); });
      const namen = q.map((x) => x.name); const dopp = namen.filter((x, i) => namen.indexOf(x) !== i);
      if (dopp.length) fehler(`${wo}: Frage doppelt: ${dopp[0]}`);
    }
    if (istTyp(n, ...ARTIKEL)) {
      pf(n, ['headline', 'datePublished', 'author'], wo);
      pf(n, ['image', 'dateModified'], wo, hinweis);
      if (n.headline && n.headline.length > 110) hinweis(`${wo}: headline über 110 Zeichen`);
      for (const d of ['datePublished', 'dateModified']) if (n[d] && !ISO.test(n[d])) fehler(`${wo}: ${d} nicht ISO 8601`);
      for (const a of [].concat(n.author || [])) if (a && !a.name && !(a['@id'] && ids.has(a['@id']))) fehler(`${wo}: author ohne name`);
    }
    if (istTyp(n, 'Blog')) pf(n, ['name', 'url'], wo);
    if (istTyp(n, 'Service')) { pf(n, ['name', 'provider'], wo); pf(n, ['areaServed', 'description'], wo, hinweis); }
    if (istTyp(n, 'OfferCatalog')) pf(n, ['name', 'itemListElement'], wo);
    if (istTyp(n, 'DefinedTermSet')) { pf(n, ['name', 'hasDefinedTerm'], wo); (n.hasDefinedTerm || []).forEach((t, i) => { if (leer(t.name)) fehler(`${wo}: Begriff ${i + 1} ohne name`); }); }
    if (istTyp(n, 'Person')) pf(n, ['name'], wo);
  }
  // Angebote ohne Preis sind erlaubt, Preise im JSON-LD widersprechen der Projektregel
  if (tief.some((o) => o.price != null || o.priceRange || o.priceSpecification)) fehler('Preisangabe im JSON-LD (Projektregel: keine Preise)');

  const ts = [...new Set(knoten.map(({ n }) => typen(n).join('/')))];
  const faq = knoten.find(({ n }) => istTyp(n, 'FAQPage'));
  ergebnisse.push({ f, F, H, info, noindex, zeile: `Titel ${titel.length} Z | Beschr. ${beschr.length} Z | H1 ${h1} | JSON-LD ${bloecke.length} Block | Typen: ${ts.join(', ')}${faq ? ' | FAQ ' + faq.n.mainEntity.length : ''}` });
}

// ---------- Ausgabe: Meldungen, die auf (fast) allen Seiten gleich sind, nur einmal oben ----------
const zaehle = (art) => { const z = new Map(); ergebnisse.forEach((e) => new Set(e[art]).forEach((s) => z.set(s, (z.get(s) || 0) + 1))); return z; };
const ueberall = new Set();
for (const art of ['F', 'H']) for (const [s, n] of zaehle(art)) if (ergebnisse.length > 5 && n >= ergebnisse.length * 0.8) ueberall.add(art + s);
if (ueberall.size) {
  console.log(`Auf (fast) allen Seiten gleich (${ergebnisse.length} Seiten):`);
  for (const s of ueberall) { const [art, txt] = [s[0], s.slice(1)]; const n = zaehle(art).get(txt); console.log(`   ${art === 'F' ? '✗' : '!'} ${txt} (${n}x)`); }
}
for (const e of ergebnisse) {
  const F = e.F.filter((s) => !ueberall.has('F' + s)), H = e.H.filter((s) => !ueberall.has('H' + s));
  fehlerGesamt += e.F.length; hinweiseGesamt += e.H.length;
  if (KURZ && !F.length && !H.length) continue;
  console.log(`${F.length ? 'FEHLER ' : H.length ? 'HINWEIS' : 'ok     '} ${e.f}${e.noindex ? ' (noindex)' : ''}`);
  console.log('        ' + e.zeile);
  F.forEach((s) => console.log('   ✗ ' + s));
  H.forEach((s) => console.log('   ! ' + s));
  if (!KURZ) e.info.forEach((s) => console.log('   · ' + s));
}

// ---------- Livegang-Dateien ----------
if (lgDir) {
  const F = [], H = [];
  const lies = (n) => (fs.existsSync(path.join(lgDir, n)) ? fs.readFileSync(path.join(lgDir, n), 'utf8') : null);
  const rob = lies('robots.txt'), sm = lies('sitemap.xml'), llms = lies('llms.txt');
  const D = [...kanonisch.keys()][0] ? new URL([...kanonisch.keys()][0]).origin : 'https://cloudvibe.de';
  if (!rob) F.push('robots.txt fehlt');
  else {
    if (!/^Sitemap:\s*https:\/\/\S+$/im.test(rob)) F.push('robots.txt ohne Sitemap-Zeile');
    if (/^User-agent:\s*\*\s*\n(?:[^\n]+\n)*?Disallow:\s*\/\s*$/im.test(rob)) F.push('robots.txt sperrt die ganze Website für alle');
    const ki = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended'];
    const fehlt = ki.filter((b) => !new RegExp('User-agent:\\s*' + b + '\\b', 'i').test(rob));
    if (fehlt.length) H.push('robots.txt ohne eigene Regel für ' + fehlt.join(', ') + ' (es gilt dann User-agent: *)');
  }
  if (!sm) F.push('sitemap.xml fehlt');
  else {
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const lm = [...sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    if (new Set(locs).size !== locs.length) F.push('sitemap.xml mit doppelten URLs');
    if (lm.some((d) => !ISO.test(d))) F.push('sitemap.xml: lastmod nicht im W3C-Format');
    if (lm.length && new Set(lm).size === 1 && lm.length > 5) H.push(`sitemap.xml: alle ${lm.length} lastmod gleich (${lm[0]}), Google nutzt lastmod nur, wenn es stimmt`);
    if (/<priority>|<changefreq>/.test(sm)) H.push('sitemap.xml: priority/changefreq werden von Google ignoriert');
    const fehlen = [...kanonisch.keys()].filter((u) => !locs.includes(u));
    const zuviel = locs.filter((u) => kanonisch.size && !kanonisch.has(u));
    if (fehlen.length) H.push('nicht in sitemap.xml: ' + fehlen.join(', '));
    if (zuviel.length && mock.length === 0) H.push('in sitemap.xml, aber keine indexierbare Seite im Ordner: ' + zuviel.join(', '));
    console.log(`sitemap.xml: ${locs.length} URLs, lastmod ${[...new Set(lm)].length} verschiedene Daten`);
  }
  if (!llms) H.push('llms.txt fehlt');
  else {
    if (!/^# \S/.test(llms.replace(/^﻿/, ''))) F.push('llms.txt beginnt nicht mit einer H1');
    if (!/^> \S/m.test(llms)) H.push('llms.txt ohne Zusammenfassung (> Zitatblock)');
    const links = [...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((m) => m[1]);
    const fehlen = [...kanonisch.keys()].filter((u) => !links.includes(u));
    if (fehlen.length) H.push(`llms.txt: ${fehlen.length} öffentliche Seiten nicht verlinkt: ` + fehlen.map((u) => u.replace(D, '')).join(', '));
    if (/Platzhalter|\[\[/.test(llms)) F.push('llms.txt mit Platzhalter');
    console.log(`llms.txt: ${links.length} Links`);
  }
  fehlerGesamt += F.length; hinweiseGesamt += H.length;
  console.log(`${F.length ? 'FEHLER ' : H.length ? 'HINWEIS' : 'ok     '} Livegang-Dateien (${lgDir})`);
  F.forEach((s) => console.log('   ✗ ' + s));
  H.forEach((s) => console.log('   ! ' + s));
}

console.log(`\n${dateien.length} Seiten geprüft: ${fehlerGesamt} Fehler, ${hinweiseGesamt} Hinweise.`);
process.exitCode = fehlerGesamt ? 1 : 0;
