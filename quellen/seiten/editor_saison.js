/* ================= Saisonschmuck im Editor (Chat 30, Helfer „saison“; Vorlage: drei Bilder von Leon, 15.12.2026) =================
   Oben der Modus (automatisch nach Datum, aus, immer ein Anlass) mit „Heute aktiv“ und „Danach“, darunter die Anlässe.
   Je Anlass: Zeitraum (fest oder bezogen auf 1. Advent, Ostersonntag, Weiberfastnacht, Aschermittwoch ± Tage), Logo, Effekte, Farben,
   Vorschau und „Auf der Website ansehen“ (Startseite mit ?saison=<id>&entwurf=1, zeigt auch noch nicht Gespeichertes).
   Gespeichert erst mit „Speichern“ in 'cloudvibe-inhalte'.saison; frühere Fassungen (bis 5) liegen mit im selben Eintrag.
   Standard, Datumsrechnung und alle Bilder kommen aus basis.js (window.CV_SAISON), damit Editor und Website gleich rechnen und zeichnen.
   Angedockt über window.CV_ED_ERW (editor.js). Eigene Klicks über data-s, nicht data-a (das wertet editor.js aus). */
(window.CV_ED_ERW = window.CV_ED_ERW || []).push(function (api) {
  const SZ = window.CV_SAISON;
  if (!SZ) return;
  const { esc, $, $$, haupt, toast, kopie } = api;
  const STD = kopie(SZ.STANDARD);
  api.liste('saison', STD);
  const ENTWURF = 'cloudvibe-saison-entwurf';
  const ZIEL = (document.getElementById('edZiele') || { dataset: {} }).dataset.startseite || '#';

  /* ---- Texte und Rechnen ---- */
  const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const WT = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
  const z2 = (n) => String(n).padStart(2, '0');
  const lang = (d) => `${d.getDate()}. ${MON[d.getMonth()]} ${d.getFullYear()}`;
  const mitTag = (d) => `${WT[d.getDay()]}, ${lang(d)}`;
  const kurz = (d) => `${z2(d.getDate())}.${z2(d.getMonth() + 1)}.${d.getFullYear()}`;
  const spanne = (b, e) => (+b === +e ? kurz(b) : b.getFullYear() === e.getFullYear() ? `${z2(b.getDate())}.${z2(b.getMonth() + 1)}.–${kurz(e)}` : `${kurz(b)} – ${kurz(e)}`);
  const BEZUG = [['fest', 'einem festen Datum'], ['advent1', 'dem 1. Advent'], ['ostersonntag', 'dem Ostersonntag'], ['weiberfastnacht', 'Weiberfastnacht'], ['aschermittwoch', 'Aschermittwoch']];
  const NAME = { advent1: '1. Advent', ostersonntag: 'Ostersonntag', weiberfastnacht: 'Weiberfastnacht', aschermittwoch: 'Aschermittwoch' };
  const NACH = { advent1: 'dem 1. Advent', ostersonntag: 'Ostersonntag', weiberfastnacht: 'Weiberfastnacht', aschermittwoch: 'Aschermittwoch' };
  // bekannte Tage mit eigenem Namen (nur für die Anzeige der Regel)
  const SONDER = { 'ostersonntag:-7': 'Palmsonntag', 'ostersonntag:1': 'Ostermontag', 'weiberfastnacht:4': 'Rosenmontag', 'aschermittwoch:-2': 'Rosenmontag' };
  const pName = (p) => (p.bezug === 'fest' ? `${p.tag}. ${MON[p.monat - 1]}` : SONDER[`${p.bezug}:${p.tage}`] || (p.tage ? `${Math.abs(p.tage)} ${Math.abs(p.tage) === 1 ? 'Tag' : 'Tage'} ${p.tage < 0 ? 'vor' : 'nach'} ${NACH[p.bezug]}` : NAME[p.bezug]));
  const regel = (a) => { const b = pName(a.beginn), e = pName(a.ende); return b === e ? `am ${b}` : `${b} bis ${e}`; };

  /* ---- Effekte und Logos (nur, was basis.js zeichnet) ---- */
  const FX = [
    ['kopf', 'Schnee, Konfetti oder Raketen im Kopfbereich', 'Im Kopfbereich der Startseite und der Standortseiten (nur auf größeren Bildschirmen, nicht bei „Bewegung reduzieren“).', [['weihnachten', 'Schnee'], ['karneval', 'Konfetti'], ['silvester', 'Raketen']]],
    ['folge', 'Figur bei „Folge uns“', 'Am YouTube-Knopf der Spalte „Folge uns“ auf der Startseite und den Standortseiten: hängt darunter oder schaut dahinter hervor.', [['weihnachten', 'Christbaumkugel'], ['karneval', 'Luftschlange'], ['ostern', 'Osterhase'], ['silvester', 'Goldstern']]],
    ['karten', 'Deko auf den großen Karten', 'Auf der Karte im Kopfbereich der Unterseiten und auf der Kontaktkarte. Bonbons nur auf der Kontaktkarte, Ostereier und Sterne hängen in der Karte.', [['weihnachten', 'Tannenzweig'], ['karneval', 'Bonbons'], ['ostern', 'Ostereier'], ['silvester', 'Sterne']]],
    ['anhaenger', 'Anhänger an den Karten', 'Hängen an der oberen Kante markierter Karten und der Einstiegskacheln der Startseite.', [['weihnachten', 'Christbaumkugeln'], ['karneval', 'Luftschlangen'], ['ostern', 'Ostereier'], ['silvester', 'Sterne']]],
    ['fuss', 'Anhänger unter den Social-Icons im Footer', 'Unter dem ersten, dritten und vierten Symbol im Footer jeder Seite.', [['weihnachten', 'Christbaumkugeln'], ['karneval', 'Luftschlangen'], ['ostern', 'Ostereier'], ['silvester', 'Sterne']]],
  ];
  const LOGOS = [['', 'Kein Saisonlogo'], ['weihnachten', 'Weihnachten'], ['karneval', 'Karneval'], ['ostern', 'Ostern'], ['silvester', 'Silvester']];
  const grundLogo = () => { const i = $('.ed-marke img') || $('img.lg'); return i ? i.src : ''; };
  const logoVon = (a) => (a.logo === 'eigen' ? a.logoBild : a.logo ? SZ.logo(a.logo) : '') || grundLogo();
  const STDFARBE = { haupt: '#2D6CDF', akzent: '#2EB329' };
  // ruhige Punkte bzw. Schnipsel für Schnee und Konfetti (Bild in der Auswahl und in der Vorschau)
  const flocken = (art, n = 14) => {
    const F = ['#D2353D', '#F2C230', '#2D6CDF', '#3FAE3A'];
    let h = '';
    for (let i = 0; i < n; i++) {
      const x = (i * 37 + 11) % 96, y = (i * 53 + 7) % 88;
      if (art === 'silvester') { const c = ['#D4A63A', '#2D6CDF', '#3FAE3A'][i % 3]; h += i % 2 ? `<i class="rk" style="left:${x}%;top:${y}%;--f:${c}"></i>` : `<i class="r" style="left:${x}%;top:${y}%;--f:${c}"></i>`; continue; }
      h += art === 'karneval' ?`<i style="left:${x}%;top:${y}%;background:${F[i % 4]};transform:rotate(${(i * 47) % 180}deg)" class="k"></i>` : `<i style="left:${x}%;top:${y}%"></i>`;
    }
    return `<span class="ssm-fl" aria-hidden="true">${h}</span>`;
  };
  const fussBild = (art) => {
    const d = art ? Object.fromEntries(SZ.BILD.fuss[art]()) : {};
    return `<span class="ssm-fu" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<span><i></i>${d[i] ? `<em>${d[i]}</em>` : ''}</span>`).join('')}</span>`;
  };
  const fxBild = (k, art) => (k === 'kopf' ? flocken(art, 9) : k === 'fuss' ? fussBild(art) : `<span class="ssm-svg ssm-svg-${k}" aria-hidden="true">${SZ.BILD[k][art]()}</span>`);

  /* ---- Stand: E = Entwurf, D.saison = gespeichert ---- */
  const norm = (s) => { s = s || {}; return { modus: s.modus || STD.modus, immer: s.immer || STD.immer, anlaesse: (s.anlaesse || STD.anlaesse).filter((a) => a.id !== 'elfter').map(SZ.normal) /* 11.11. entfällt (Leon 15.12.2026) */, fassungen: s.fassungen || [] }; };
  const kern = (s) => JSON.stringify({ modus: s.modus, immer: s.immer, anlaesse: s.anlaesse });
  let E = null, basis = '', offen = null, formAnsicht = false, wegFrage = '';
  const sync = () => { const j = JSON.stringify(api.D.saison); if (!E || j !== basis) { E = norm(kopie(api.D.saison)); basis = j; } };
  const dirty = () => kern(E) !== kern(norm(api.D.saison));
  const finde = (id) => E.anlaesse.find((a) => a.id === id);
  const heuteAktiv = () => (E.modus === 'aus' ? null : E.modus === 'immer' ? finde(E.immer) || null : SZ.aktivAm(E));
  const entwurfSichern = () => { try { localStorage.setItem(ENTWURF, JSON.stringify({ modus: E.modus, immer: E.immer, anlaesse: E.anlaesse })); } catch (e) {} };
  addEventListener('beforeunload', (e) => { if (E && dirty()) { e.preventDefault(); e.returnValue = ''; } });

  /* ---- Bausteine der Ansicht ---- */
  const sch = (an, attr, txt) => `<button type="button" class="ed-sch${an ? ' an' : ''}" ${attr} aria-pressed="${an}"><i></i><span>${txt}</span></button>`;
  const PF_AUF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const RAUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  const modusKarte = () => {
    const M = [['auto', 'Automatisch nach Datum', 'Jeder eingeschaltete Anlass erscheint in seinem Zeitraum von selbst.'], ['aus', 'Aus', 'Kein Saisonschmuck: normales Logo, normale Farben, keine Effekte.'], ['immer', 'Immer zeigen: …', 'Ein Anlass gilt ab sofort, egal welches Datum ist.']];
    const a = heuteAktiv(), t = a && SZ.termin(a);
    const naechst = E.modus === 'auto' ? E.anlaesse.filter((x) => x !== a && x.an !== false && SZ.gestaltet(x)).map((x) => [x, SZ.termin(x)]).filter(([, t2]) => t2 && !t2.laeuft).sort((p, q) => p[1].b - q[1].b)[0] : null;
    const zeile1 = E.modus === 'aus' ? 'Saisonschmuck ist <b>aus</b>. Die Website zeigt das normale Logo und die normalen Farben.'
      : E.modus === 'immer' ? (a ? `Immer aktiv: <b>${esc(a.name)}</b>, unabhängig vom Datum.` : 'Bitte einen Anlass wählen.')
      : a ? `Heute aktiv: <b>${esc(a.name)}</b> · ${lang(t.b)} bis ${lang(t.e)}` : 'Heute ist kein Anlass aktiv. Die Website zeigt das normale Logo.';
    const zeile2 = naechst ? `Danach: ${esc(naechst[0].name)} ab ${lang(naechst[1].b)}` : E.modus === 'immer' ? 'Zurück zur Automatik mit „Automatisch nach Datum“.' : '';
    return `<section class="ssm-karte" aria-label="Wann erscheint der Schmuck?"><div class="ssm-modi" role="radiogroup" aria-label="Saisonschmuck">${M.map(([k, t1, d]) => `<div class="ssm-modus${E.modus === k ? ' an' : ''}"><label><input type="radio" name="ssmModus" value="${k}" data-s="modus"${E.modus === k ? ' checked' : ''}><span><b>${k === 'immer' && E.modus === 'immer' ? 'Immer zeigen:' : t1}</b><small>${d}</small></span></label>${k === 'immer' && E.modus === 'immer' ? `<select data-s="immer" aria-label="Anlass, der immer gezeigt wird">${E.anlaesse.map((x) => `<option value="${esc(x.id)}"${x.id === E.immer ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}</div>`).join('')}</div>
      <div class="ssm-info${a ? ' aktiv' : ''}"><span class="ssm-logo-k"><img src="${esc(a ? logoVon(a) : grundLogo())}" alt=""></span><div><p>${zeile1}</p>${zeile2 ? `<small>${zeile2}</small>` : ''}</div></div></section>`;
  };

  const zeitpunkt = (a, w) => {
    const p = a[w], t = SZ.termin(a), d = t ? (w === 'beginn' ? t.b : t.e) : null;
    const opt = (l, v) => l.map(([k, n]) => `<option value="${k}"${String(v) === String(k) ? ' selected' : ''}>${n}</option>`).join('');
    const tage = Array.from({ length: 31 }, (_, i) => [i + 1, i + 1 + '.']);
    return `<fieldset class="ssm-zp"><legend>${w === 'beginn' ? 'Beginn' : 'Ende'}</legend>
      <label class="ssm-zp-z"><span>Bezogen auf</span><select data-s="bezug" data-w="${w}">${opt(BEZUG, p.bezug)}</select></label>
      ${p.bezug === 'fest' ? `<div class="ssm-zp-z ssm-zp-fest"><select data-s="tag" data-w="${w}" aria-label="${w === 'beginn' ? 'Beginn' : 'Ende'}: Tag">${opt(tage, p.tag)}</select><select data-s="monat" data-w="${w}" aria-label="${w === 'beginn' ? 'Beginn' : 'Ende'}: Monat">${opt(MON.map((m, i) => [i + 1, m]), p.monat)}</select></div>`
        : `<div class="ssm-zp-z ssm-tage"><span class="ssm-zahl"><button type="button" data-s="tage-" data-w="${w}" aria-label="Einen Tag weniger"${Math.abs(p.tage) ? '' : ' disabled'}>−</button><input type="number" min="0" max="120" inputmode="numeric" data-s="tage" data-w="${w}" value="${Math.abs(p.tage)}" aria-label="Anzahl Tage"><button type="button" data-s="tage+" data-w="${w}" aria-label="Einen Tag mehr">+</button></span><span>Tage</span><select data-s="richtung" data-w="${w}" aria-label="vor oder nach">${opt([['vor', 'vor'], ['nach', 'nach']], p.tage < 0 ? 'vor' : 'nach')}</select><span class="ssm-bez">${esc(BEZUG.find(([k]) => k === p.bezug)[1])}</span></div>`}
      <p class="ssm-zp-d">${p.bezug === 'fest' ? '' : `${NAME[p.bezug]} · `}${d ? `<b>${mitTag(d)}</b>` : ''}</p></fieldset>`;
  };

  const vorschau = (a) => {
    const f = a.fx, an = (k) => (f[k].an ? f[k].art : '');
    const h = a.farben.haupt || STDFARBE.haupt, ak = a.farben.akzent || STDFARBE.akzent;
    const K = an('karten'), H = an('anhaenger');
    const deko = K ? (K === 'ostern' ? `<span class="ssm-v-oben">${SZ.BILD.karten.ostern()}</span>` : `<span class="ssm-v-liegt ssm-v-${K}">${SZ.BILD.karten[K]()}</span>`) : '';
    return `<div class="ssm-vor" style="--h:${esc(h)};--a:${esc(ak)}"><div class="ssm-v-kopf">${an('kopf') ? flocken(an('kopf'), 18) : ''}
      <img class="ssm-v-logo" src="${esc(logoVon(a))}" alt="">
      <p class="ssm-v-h">Überschrift mit <span>Hauptfarbe</span></p>
      <p class="ssm-v-z"><span class="ssm-v-btn">Knopf</span><span class="ssm-v-akz"><i></i>Akzent</span></p>
      <div class="ssm-v-karte">${H ? `<span class="ssm-v-anh">${SZ.BILD.anhaenger[H]()}</span>` : ''}${deko}</div></div>
      <div class="ssm-v-fuss">${fussBild(an('fuss'))}</div></div>
      <p class="ssm-v-t">So ungefähr sieht es auf der Website aus: Logo, Farben, fallender Schnee oder Konfetti, Deko an einer Karte und Anhänger im Footer.</p>`;
  };

  const panel = (a) => {
    const fxKarte = ([k, t, d, arten]) => `<div class="ssm-fx${a.fx[k].an ? '' : ' aus'}"><div class="ssm-fx-k"><div><b>${t}</b><small>${d}</small></div>${sch(a.fx[k].an, `data-s="fx" data-k="${k}" title="${esc(t)}: ${a.fx[k].an ? 'an' : 'aus'}"`, a.fx[k].an ? 'An' : 'Aus')}</div>
      <div class="ssm-wahl" role="radiogroup" aria-label="${esc(t)}">${arten.map(([v, n]) => `<button type="button" class="ssm-w${a.fx[k].art === v ? ' an' : ''}" role="radio" aria-checked="${a.fx[k].art === v}" data-s="art" data-k="${k}" data-v="${v}"><span class="ssm-w-b">${fxBild(k, v)}</span><span class="ssm-w-n">${n}</span></button>`).join('')}</div></div>`;
    const farbe = (k, t, d) => { const v = a.farben[k]; return `<div class="ssm-farbe"><label class="ssm-swatch" style="background:${esc(v || STDFARBE[k])}"><input type="color" data-s="farbe" data-k="${k}" value="${esc(v || STDFARBE[k])}" aria-label="${t} wählen"></label><div><b>${t}</b><small>${v ? `Eigene Farbe ${esc(v.toUpperCase())}` : 'Standard'} · ${d}</small></div><button type="button" class="ssm-std" data-s="farbstd" data-k="${k}"${v ? '' : ' disabled'}>Standard</button></div>`; };
    const logos = LOGOS.concat(a.logoBild ? [['eigen', 'Eigenes Bild']] : []);
    return `<div class="ssm-p"><div class="ssm-p-l">
      <h4 class="ssm-h">Zeitraum</h4><div class="ssm-zr">${zeitpunkt(a, 'beginn')}${zeitpunkt(a, 'ende')}</div>
      <p class="ssm-hinw">Beide Tage zählen mit. Liegt das Ende vor dem Beginn, ist es im folgenden Jahr gemeint (wie 1. Advent bis 6. Januar).</p>
      <h4 class="ssm-h">Logo</h4>
      <div class="ssm-logo2"><figure><img src="${esc(logoVon(a))}" alt="Logo hell"><figcaption>Helle Ansicht</figcaption></figure><figure class="dunkel"><img src="${esc(logoVon(a))}" alt="Logo dunkel"><figcaption>Dunkle Ansicht</figcaption></figure></div>
      <div class="ssm-wahl ssm-wahl-logo" role="radiogroup" aria-label="Logo">${logos.map(([v, n]) => `<button type="button" class="ssm-w${(a.logo || '') === v ? ' an' : ''}" role="radio" aria-checked="${(a.logo || '') === v}" data-s="logo" data-v="${v}"><span class="ssm-w-b"><img src="${esc(v === 'eigen' ? a.logoBild : v ? SZ.logo(v) : grundLogo())}" alt=""></span><span class="ssm-w-n">${n}</span></button>`).join('')}</div>
      <label class="ssm-medien">Aus Medien wählen …<input type="file" accept="image/png,image/webp,image/svg+xml" data-s="medien" hidden></label>
      <h4 class="ssm-h">Effekte</h4>${FX.map(fxKarte).join('')}
      <h4 class="ssm-h">Farben</h4>${farbe('haupt', 'Hauptfarbe', 'Knöpfe, Links und hervorgehobene Wörter')}${farbe('akzent', 'Akzentfarbe', 'grüne Akzente wie Häkchen und Hinweise')}
      <details class="ssm-erw"><summary>Erweitert</summary><div class="ssm-erw-in">
        <label class="ssm-feld"><span>Name des Anlasses</span><input type="text" data-s="name" value="${esc(a.name)}" maxlength="60"></label>
        <p class="ssm-feld"><span>Adresse zum Prüfen</span><code>…/?saison=${esc(a.id)}</code><small>Zeigt die Website mit diesem Anlass, egal welches Datum ist.</small></p>
      </div></details>
    </div><aside class="ssm-p-r"><h4 class="ssm-h">Vorschau</h4>${vorschau(a)}</aside></div>`;
  };

  const zeile = (a, aktiv) => {
    const t = SZ.termin(a), auf = offen === a.id, ges = SZ.gestaltet(a);
    return `<article class="ssm-a${auf ? ' auf' : ''}${a.an === false ? ' aus' : ''}${ges ? '' : ' leer'}" data-id="${esc(a.id)}">
      <div class="ssm-a-k"><span class="ssm-logo-k"><img src="${esc(logoVon(a))}" alt=""></span>
      <div class="ssm-a-t"><h3>${esc(a.name)}${ges ? '' : ' <small>(nicht gestaltet)</small>'}${aktiv === a ? ' <em class="ssm-heute">Heute aktiv</em>' : ''}</h3>
        <p><span>${esc(regel(a))}</span>${t ? `<span>${t.laeuft ? 'läuft gerade' : 'nächstes Mal'}: <b>${spanne(t.b, t.e)}</b></span>` : ''}</p></div>
      <div class="ssm-a-r">${sch(a.an !== false, `data-s="an" title="${esc(a.name)}: automatisch zeigen ${a.an !== false ? 'an' : 'aus'}"`, 'Automatisch zeigen')}
        <a class="ssm-ans" href="${esc(ZIEL)}?saison=${encodeURIComponent(a.id)}&amp;entwurf=1" target="_blank" rel="noopener" data-s="ansehen" title="Startseite mit ${esc(a.name)} ansehen, auch wenn der Zeitraum gerade nicht läuft">Auf der Website${RAUS}</a>
        <button type="button" class="ssm-auf" data-s="auf" aria-expanded="${auf}">${auf ? 'Schließen' : 'Anpassen'}${PF_AUF}</button></div></div>
      ${auf ? panel(a) : ''}</article>`;
  };

  const formular = () => `<div class="ssm-form"><div class="ssm-form-k"><b>Anlässe bearbeiten</b><small>Namen ändern, Reihenfolge festlegen (oben gilt bei Überschneidung), Anlässe hinzufügen oder entfernen.</small></div>
    ${E.anlaesse.map((a, i) => `<div class="ssm-form-z" data-id="${esc(a.id)}"><span class="ssm-logo-k"><img src="${esc(logoVon(a))}" alt=""></span><input type="text" data-s="name" value="${esc(a.name)}" aria-label="Name" maxlength="60"><code>${esc(a.id)}</code>
      <span class="ed-akt"><button type="button" data-s="hoch" title="Nach oben"${i ? '' : ' disabled'}>${api.IC.hoch}</button><button type="button" class="weg${wegFrage === a.id ? ' frage' : ''}" data-s="weg" title="${wegFrage === a.id ? 'Nochmal klicken zum Entfernen' : 'Entfernen'}">${api.IC.weg}</button></span></div>`).join('')}
    <div class="ssm-form-f"><button type="button" class="btn zw" data-s="neu">${api.IC.plus}Anlass hinzufügen</button><button type="button" class="btn" data-s="formzu">Fertig</button></div></div>`;

  const fassungen = () => {
    const l = norm(api.D.saison).fassungen;
    const zeit = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${kurz(d)}, ${z2(d.getHours())}:${z2(d.getMinutes())} Uhr`; };
    const kurzInfo = (f) => `${f.modus === 'aus' ? 'Aus' : f.modus === 'immer' ? 'Immer: ' + esc((f.anlaesse.find((x) => x.id === f.immer) || {}).name || f.immer) : 'Automatisch'} · ${f.anlaesse.filter((x) => x.an !== false).length} von ${f.anlaesse.length} Anlässen an`;
    return `<details class="ssm-fass"${l.length ? '' : ''}><summary>Frühere Fassungen${l.length ? ` <small>${l.length}</small>` : ''}</summary><div class="ssm-fass-in">${l.length ? l.map((f, i) => `<div class="ssm-fass-z"><span><b>Bis ${zeit(f.zeit)}</b><small>${kurzInfo(f)}</small></span><button type="button" class="btn zw" data-s="fassung" data-i="${i}">Wiederherstellen</button></div>`).join('') : '<p class="ed-leise">Noch keine. Beim Speichern wird die vorige Fassung hier abgelegt.</p>'}</div></details>`;
  };

  function zeichne() {
    sync();
    const aktiv = heuteAktiv();
    if (offen === null) offen = aktiv ? aktiv.id : '';
    const d = dirty();
    const fokus = document.activeElement && haupt.contains(document.activeElement) ? document.activeElement : null;
    const fSel = fokus && fokus.dataset.s ? `[data-s="${fokus.dataset.s}"]${fokus.dataset.w ? `[data-w="${fokus.dataset.w}"]` : ''}${fokus.dataset.k ? `[data-k="${fokus.dataset.k}"]` : ''}${fokus.dataset.v != null ? `[data-v="${fokus.dataset.v}"]` : ''}` : '';
    const fId = fokus && fokus.closest('[data-id]') ? fokus.closest('[data-id]').dataset.id : '';
    const erwAuf = $$('.ssm-erw', haupt).filter((x) => x.open).map((x) => x.closest('[data-id]').dataset.id);
    const fassAuf = !!$('.ssm-fass[open]', haupt);
    haupt.innerHTML = `<div class="ssm">
      <div class="ed-kopf ssm-kopf"><h2>Saisonschmuck</h2><div class="ed-kopf-r ssm-leiste"><span class="ssm-stand${d ? ' offen' : ''}" role="status">${d ? 'Nicht gespeicherte Änderungen' : 'Alles gespeichert'}</span><button type="button" class="btn zw" data-s="verwerfen"${d ? '' : ' disabled'}>Verwerfen</button><button type="button" class="btn" data-s="speichern"${d ? '' : ' disabled'}>Speichern</button></div></div>
      ${modusKarte()}
      <div class="ssm-abs"><h3 class="ssm-h2">Anlässe</h3><p>Jeder Anlass hat einen Zeitraum, ein Logo, Effekte und auf Wunsch eigene Farben. Mit „Automatisch zeigen“ erscheint er von selbst, sobald sein Zeitraum beginnt. Überschneiden sich zwei Zeiträume, gilt der obere.</p></div>
      ${formAnsicht ? formular() : `<div class="ssm-liste">${E.anlaesse.map((a) => zeile(a, aktiv)).join('')}</div>
      <p class="ssm-unten"><button type="button" class="ssm-link" data-s="form">Erweitert: als Formular bearbeiten</button><span>Dort lassen sich auch Anlässe hinzufügen oder entfernen.</span></p>`}
      ${fassungen()}${api.fuss('saison')}</div>`;
    erwAuf.forEach((id) => { const x = $(`[data-id="${CSS.escape(id)}"] .ssm-erw`, haupt); if (x) x.open = true; });
    if (fassAuf) { const x = $('.ssm-fass', haupt); if (x) x.open = true; }
    if (fSel) { const wo = fId ? $(`[data-id="${CSS.escape(fId)}"]`, haupt) : haupt; const x = wo && $(fSel, wo); if (x) x.focus({ preventScroll: true }); }
  }
  api.EXTRA.saison = zeichne;

  /* ---- Bedienung ---- */
  const istHier = () => !!$('.ssm', haupt);
  const anl = (el) => { const z = el.closest('[data-id]'); return z ? finde(z.dataset.id) : null; };
  const neuZeichnen = () => { wegFrage = ''; zeichne(); };
  haupt.addEventListener('click', (e) => {
    if (!istHier()) return;
    const b = e.target.closest('[data-s]'); if (!b || b.disabled) return;
    const s = b.dataset.s, a = anl(b);
    if (s === 'ansehen') { entwurfSichern(); return; } // Link öffnet die Startseite in neuem Tab
    if (['modus', 'immer', 'bezug', 'tag', 'monat', 'tage', 'richtung', 'farbe', 'name', 'medien'].includes(s)) return; // über change
    if (s === 'speichern') {
      const alt = norm(api.D.saison);
      api.D.saison = Object.assign(kopie({ modus: E.modus, immer: E.immer, anlaesse: E.anlaesse }), { fassungen: [{ zeit: new Date().toISOString(), modus: alt.modus, immer: alt.immer, anlaesse: alt.anlaesse }].concat(alt.fassungen).slice(0, 5) });
      api.sichern('saison'); E = null; toast('Gespeichert. Die Website zeigt den neuen Stand.'); return neuZeichnen();
    }
    if (s === 'verwerfen') { E = null; basis = ''; toast('Änderungen verworfen'); return neuZeichnen(); }
    if (s === 'fassung') { const f = norm(api.D.saison).fassungen[+b.dataset.i]; if (f) { E.modus = f.modus; E.immer = f.immer; E.anlaesse = kopie(f.anlaesse).map(SZ.normal); toast('Fassung geladen. Zum Übernehmen speichern.'); } return neuZeichnen(); }
    if (s === 'form') { formAnsicht = true; return neuZeichnen(); }
    if (s === 'formzu') { formAnsicht = false; return neuZeichnen(); }
    if (s === 'neu') {
      let n = 1; while (finde('anlass-' + n)) n++;
      E.anlaesse.push(SZ.normal({ id: 'anlass-' + n, name: 'Neuer Anlass', an: false }));
      zeichne(); const x = $$('.ssm-form-z input', haupt).pop(); if (x) { x.focus(); x.select(); } return;
    }
    if (s === 'hoch' && a) { const i = E.anlaesse.indexOf(a); if (i > 0) E.anlaesse.splice(i - 1, 0, E.anlaesse.splice(i, 1)[0]); return neuZeichnen(); }
    if (s === 'weg' && a) {
      if (wegFrage !== a.id) { wegFrage = a.id; zeichne(); toast('Nochmal klicken zum Entfernen'); return; }
      E.anlaesse.splice(E.anlaesse.indexOf(a), 1); if (E.immer === a.id && E.anlaesse[0]) E.immer = E.anlaesse[0].id; if (offen === a.id) offen = ''; return neuZeichnen();
    }
    if (!a) return;
    if (s === 'auf') { offen = offen === a.id ? '' : a.id; neuZeichnen(); const z = $(`[data-id="${CSS.escape(a.id)}"]`, haupt); if (z && offen) z.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (s === 'an') { a.an = a.an === false; return neuZeichnen(); }
    if (s === 'fx') { const k = b.dataset.k; a.fx[k].an = !a.fx[k].an; return neuZeichnen(); }
    if (s === 'art') { const k = b.dataset.k; a.fx[k].art = b.dataset.v; a.fx[k].an = true; return neuZeichnen(); }
    if (s === 'logo') { a.logo = b.dataset.v; return neuZeichnen(); }
    if (s === 'farbstd') { a.farben[b.dataset.k] = ''; return neuZeichnen(); }
    if (s === 'tage-' || s === 'tage+') { const p = a[b.dataset.w], v = Math.max(0, Math.min(120, Math.abs(p.tage) + (s === 'tage+' ? 1 : -1))); p.tage = (p.tage < 0 ? -1 : 1) * v; return neuZeichnen(); }
  });
  haupt.addEventListener('change', (e) => {
    if (!istHier()) return;
    const x = e.target.closest('[data-s]'); if (!x) return;
    const s = x.dataset.s, a = anl(x), w = x.dataset.w;
    if (s === 'modus') { E.modus = x.value; if (E.modus === 'immer' && !finde(E.immer) && E.anlaesse[0]) E.immer = E.anlaesse[0].id; return neuZeichnen(); }
    if (s === 'immer') { E.immer = x.value; return neuZeichnen(); }
    if (!a) return;
    if (s === 'name') { a.name = x.value.trim() || a.name; return neuZeichnen(); }
    if (s === 'bezug') { const alt = a[w]; a[w] = x.value === 'fest' ? { bezug: 'fest', tage: 0, tag: alt.bezug === 'fest' ? alt.tag : 1, monat: alt.bezug === 'fest' ? alt.monat : 1 } : { bezug: x.value, tage: alt.bezug === 'fest' ? 0 : alt.tage, tag: 1, monat: 1 }; return neuZeichnen(); }
    if (s === 'tag' || s === 'monat') { a[w][s] = +x.value; return neuZeichnen(); }
    if (s === 'tage') { const v = Math.max(0, Math.min(120, Math.round(+x.value) || 0)); a[w].tage = (a[w].tage < 0 ? -1 : 1) * v; return neuZeichnen(); }
    if (s === 'richtung') { a[w].tage = (x.value === 'vor' ? -1 : 1) * Math.abs(a[w].tage); return neuZeichnen(); }
    if (s === 'farbe') { a.farben[x.dataset.k] = x.value.toUpperCase() === STDFARBE[x.dataset.k] ? '' : x.value; return neuZeichnen(); }
    if (s === 'medien') {
      const d = x.files[0]; if (!d) return;
      if (d.size > 400 * 1024) { toast('Bild bitte unter 400 KB'); x.value = ''; return; }
      const r = new FileReader(); r.onload = () => { a.logoBild = r.result; a.logo = 'eigen'; toast('Eigenes Logo gewählt'); neuZeichnen(); }; r.readAsDataURL(d);
    }
  });
  // Farbe: Vorschau beim Ziehen mitführen, gespeichert wird beim Loslassen (change)
  haupt.addEventListener('input', (e) => {
    const x = e.target; if (!istHier() || x.dataset.s !== 'farbe') return;
    const v = $('.ssm-vor', haupt); if (v) v.style.setProperty(x.dataset.k === 'haupt' ? '--h' : '--a', x.value);
    x.parentNode.style.background = x.value;
  });
  // Enter im Namensfeld übernimmt den Namen
  haupt.addEventListener('keydown', (e) => { if (istHier() && e.key === 'Enter' && e.target.dataset.s === 'name') { e.preventDefault(); e.target.blur(); } });
});
