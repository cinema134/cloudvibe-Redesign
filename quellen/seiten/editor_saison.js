/* ================= Saisonschmuck im Editor (Chat 30; neu geordnet nach Konzept 54, Leon 15.12.2026: „Ja, umsetzen“) =================
   Übersicht: Schalter „Saisonschmuck nach Kalender“ (Modus auto/aus), Statuskarte „Gerade zu sehen“, Jahresleiste der nächsten 12 Monate
   (eine Zeile je Anlass, Heute-Linie), Karten je Anlass mit „Kommt jedes Jahr“ und „Bearbeiten“, darunter frühere Fassungen und das Formular.
   Bearbeiten: drei Schritte (1 Wann, 2 Was erscheint, 3 Farben) mit Vorschau daneben und Speicherleiste unten.
   „Ab sofort, bis ich ausschalte“ in Schritt 1 entspricht dem früheren Modus „Immer zeigen“.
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

  /* ---- Übersicht (Konzept 54) ---- */
  const MONK = ['Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const tagK = (d) => `${d.getDate()}. ${MONK[d.getMonth()]}`;
  const bereichK = (b, e) => (+b === +e ? tagK(b) : b.getMonth() === e.getMonth() && b.getFullYear() === e.getFullYear() ? `${b.getDate()}. bis ${tagK(e)}` : `${tagK(b)} bis ${tagK(e)}`);
  const kurzWt = (d) => `${WT[d.getDay()].replace('.', '')}, ${kurz(d)}`;
  const FARBE = { weihnachten: '#C0392B', silvester: '#C99A2E', karneval: '#E0662A', ostern: '#5FA83A' };
  const farbeVon = (a, i) => FARBE[a.id] || a.farben.haupt || ['#2D6CDF', '#8E5BD0', '#1C9AA8', '#D6477F'][i % 4];
  const ARTNAME = Object.fromEntries(FX.map(([k, , , arten]) => [k, Object.fromEntries(arten)]));
  const artN = (k, art) => ARTNAME[k][art] || ARTNAME[k][Object.keys(ARTNAME[k])[0]];
  // ein Teil der Gestaltung in Worten, für Karten („Logo, Schnee, Tannenzweig …“) und für Schritt 2
  const TEIL = {
    kopf: [(n) => `${n} im Kopfbereich`, 'Startseite und Standortseiten, nur auf größeren Bildschirmen'],
    folge: [(n) => `${n} bei „Folge uns“`, 'Am YouTube-Knopf auf der Startseite und den Standortseiten'],
    karten: [(n) => `${n} auf den Karten`, 'Karte im Kopfbereich der Unterseiten und Kontaktkarte'],
    anhaenger: [(n) => `${n} an den Karten`, 'Hängen an markierten Karten und den Kacheln der Startseite'],
    fuss: [(n) => `${n} unter den Social-Icons`, 'Im Footer jeder Seite'],
  };
  // kurz für die Karte: Logo und die Motive ohne Doppelungen („Christbaumkugel“ steckt in „Christbaumkugeln“)
  const wasZeigt = (a) => {
    const n = [...new Set(SZ.FXK.filter((k) => a.fx[k].an).map((k) => artN(k, a.fx[k].art)))];
    const l = (a.logo ? ['Logo'] : []).concat(n.filter((x) => !n.some((y) => y !== x && y.startsWith(x))));
    return l.length ? l.join(', ') : 'Noch nichts eingeschaltet';
  };
  const tageBis = (d) => { const h = new Date(); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
  // hat dieser Anlass beim nächsten Termin Vorrang vor einem weiter unten stehenden, der sich überschneidet?
  const vorrang = (a) => { const t = SZ.termin(a); if (!t) return ''; const i = E.anlaesse.indexOf(a); const u = E.anlaesse.slice(i + 1).find((x) => x.an !== false && SZ.gestaltet(x) && [-1, 0, 1].some((dj) => { const [b, e] = SZ.zeitraum(x, t.b.getFullYear() + dj); return b <= t.e && e >= t.b; })); return u ? `hat Vorrang vor ${u.name}` : ''; };
  const allesLink = (a, txt) => `<a class="ssm-ans" href="${esc(ZIEL)}?saison=${encodeURIComponent(a.id)}&amp;entwurf=1" target="_blank" rel="noopener" data-s="ansehen" title="Startseite mit ${esc(a.name)} ansehen, auch wenn der Zeitraum gerade nicht läuft">${txt}${RAUS}</a>`;

  const statusKarte = (aktiv) => {
    const a = aktiv, t = a && SZ.termin(a);
    const naechst = E.modus === 'auto' ? E.anlaesse.filter((x) => x !== a && x.an !== false && SZ.gestaltet(x)).map((x) => [x, SZ.termin(x)]).filter(([, t2]) => t2 && !t2.laeuft).sort((p, q) => p[1].b - q[1].b)[0] : null;
    const titel = E.modus === 'aus' ? 'Saisonschmuck ist aus' : a ? `Gerade zu sehen: ${esc(a.name)}` : 'Gerade kein Saisonschmuck';
    const text = E.modus === 'aus' ? 'Die Website zeigt das normale Logo und die normalen Farben. Einschalten oben rechts.'
      : E.modus === 'immer' ? (a ? `Ab sofort, unabhängig vom Datum, bis du es ausschaltest oder zum Kalender zurückkehrst.` : 'Bitte einen Anlass wählen.')
      : (a && t ? `Seit ${tagK(t.b)}, noch bis ${lang(t.e)}.` : 'Die Website zeigt das normale Logo.') + (naechst ? ` Danach ${esc(naechst[0].name)} ab ${lang(naechst[1].b)}.` : '');
    const rechts = E.modus === 'immer' ? `<button type="button" class="btn zw" data-s="kalender-zurueck">Zurück zum Kalender</button>` : '';
    return `<section class="sn-status${a ? ' akt' : ''}${E.modus === 'aus' ? ' aus' : ''}"><span class="sn-status-logo"><img src="${esc(a ? logoVon(a) : grundLogo())}" alt=""></span>
      <div><h3><span class="sn-punkt"></span>${titel}</h3><p>${text}</p></div>
      <div class="sn-status-r">${a ? allesLink(a, 'Auf der Website ansehen') : ''}${rechts}</div></section>`;
  };

  // Jahresleiste: immer Januar bis Dezember des laufenden Jahres (Leon 15.12.2026: „sauber im Januar starten, nur heute bewegt sich“), je Anlass eine Zeile
  const jahresleiste = (aktiv) => {
    const h = new Date(), J = h.getFullYear(), start = new Date(J, 0, 1), ende = new Date(J + 1, 0, 1), heute0 = new Date(J, h.getMonth(), h.getDate());
    const gesamt = (ende - start) / 864e5, pct = (d) => Math.max(0, Math.min(100, ((d - start) / 864e5 / gesamt) * 100));
    const mon = Array.from({ length: 12 }, (_, i) => new Date(J, i, 1));
    const spalten = mon.map((m) => new Date(J, m.getMonth() + 1, 0).getDate() + 'fr').join(' ');
    const kopf = mon.map((m) => `<span${m.getMonth() === h.getMonth() ? ' class="j"' : ''}>${MONK[m.getMonth()]}</span>`).join('');
    const raster = '<span></span>'.repeat(12);
    const zeilen = E.anlaesse.map((a, i) => {
      const segs = [];
      [-1, 0, 1].forEach((dj) => { const [b, e] = SZ.zeitraum(a, start.getFullYear() + dj); const e1 = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1); if (e1 > start && b < ende && !segs.some((s) => +s.b === +b)) segs.push({ b, e, e1 }); });
      const an = a.an !== false && E.modus !== 'aus', ist = aktiv === a;
      const balken = segs.map((s, k) => {
        const l = pct(s.b), r = pct(s.e1), w = Math.max(r - l, 0.6), abgeschn = s.b < start, offen = s.e1 > ende;
        const vorbei = s.e < heute0, laeuft = s.b <= heute0 && s.e >= heute0;
        const txt = abgeschn ? `bis ${tagK(s.e)}` : offen ? `ab ${tagK(s.b)}` : bereichK(s.b, s.e);
        const vr = !vorbei && !abgeschn && !offen ? vorrang(a) : '';
        const inhalt = `${txt}${vr ? `, ${esc(vr)}` : ''}`;
        // rechts liegende Zeiträume: Datum links vom Balken; liegt die Heute-Linie knapp davor, links von der Linie, damit sie nichts überdeckt
        const hp = pct(heute0), rechtsBis = l > hp && l - hp < 14 ? hp : l;
        const lab = r < 70 ? `<span class="jl-t${vorbei ? ' vorbei' : ''}" style="left:calc(${r}% + 8px)">${inhalt}</span>` : `<span class="jl-t r${vorbei ? ' vorbei' : ''}" style="right:calc(${100 - rechtsBis}% + 8px)">${inhalt}</span>`;
        return `<i class="jl-b${vorbei ? ' vorbei' : ''}" style="left:${l}%;width:${w}%;border-radius:${abgeschn ? '0 6px 6px 0' : offen ? '6px 0 0 6px' : '6px'}"></i>${lab}`;
      }).join('');
      return `<div class="jl-zeile${ist ? ' akt' : ''}${an ? '' : ' aus'}" style="--f:${farbeVon(a, i)}"><span class="jl-name${ist ? ' akt' : ''}" title="${esc(a.name)}"><i></i><span class="jl-n-l">${esc(a.name)}</span><span class="jl-n-k">${esc(a.name.split(' ')[0])}</span></span><div class="jl-spur" style="grid-template-columns:${spalten}">${raster}${balken}</div></div>`;
    }).join('');
    return `<section class="sn-jahr" aria-label="Jahr ${J}"><div class="sn-jahr-t"><b>Jahr ${J}</b><span>Karneval und Ostern wandern mit dem Kalender, das rechnet der Editor selbst aus.</span></div>
      <div class="jl"><span></span><div class="jl-mon" style="grid-template-columns:${spalten}">${kopf}</div>${zeilen}<div class="jl-rahmen"><span class="jl-heute${pct(heute0) > 94 ? ' spaet' : pct(heute0) < 4 ? ' frueh' : ''}" style="left:${pct(new Date(J, h.getMonth(), h.getDate(), 12))}%"><b>heute</b></span></div></div></section>`;
  };

  const karte = (a, aktiv, i) => {
    const t = SZ.termin(a), ges = SZ.gestaltet(a), n = t ? tageBis(t.b) : 0;
    const mark = aktiv === a ? 'Läuft gerade' : a.an === false ? 'Ausgeschaltet' : !ges ? 'Nicht gestaltet' : !t ? '' : n === 1 ? 'morgen' : n <= 31 ? `in ${n} Tagen` : MON[t.b.getMonth()];
    const vr = vorrang(a);
    // eine Zeile in der gemeinsamen Karte „Anlässe“ (Leon 15.12.2026: „sauber in einer Karte zusammengefasst“)
    return `<article class="sn-z${aktiv === a ? ' akt' : ''}${a.an === false ? ' aus' : ''}" data-id="${esc(a.id)}" style="--f:${farbeVon(a, i)}">
      <span class="sn-z-logo"><img src="${esc(logoVon(a))}" alt=""></span>
      <div class="sn-z-name"><h4>${esc(a.name)}${mark ? ` <em class="sn-z-mark">${mark}</em>` : ''}</h4><span>${esc(regel(a))}</span></div>
      <div class="sn-z-dat">${t ? `<b>${kurz(t.b)} bis ${kurz(t.e)}</b>${vr ? `<span>${esc(vr)}</span>` : ''}` : ''}</div>
      <div class="sn-z-was">${esc(wasZeigt(a))}</div>
      <div class="sn-z-akt">${sch(a.an !== false, `data-s="an" title="${esc(a.name)}: kommt jedes Jahr ${a.an !== false ? 'an' : 'aus'}"`, 'Kommt jedes Jahr')}<button type="button" class="btn zw" data-s="bearbeiten">Bearbeiten</button></div></article>`;
  };

  const speicherLeiste = (d) => `<div class="sn-sp${d ? ' offen' : ''}"><span class="ssm-stand${d ? ' offen' : ''}" role="status">${d ? 'Nicht gespeicherte Änderungen' : 'Alles gespeichert'}</span><button type="button" class="btn zw" data-s="verwerfen"${d ? '' : ' disabled'}>Verwerfen</button><button type="button" class="btn" data-s="speichern"${d ? '' : ' disabled'}>Speichern</button></div>`;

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

  /* ---- Anlass bearbeiten: drei Schritte, Vorschau daneben ---- */
  // Tage mit Namen für den Satz „Von … bis …“; alles andere über „Ein paar Tage früher oder später …“
  const PUNKTE = [['advent1:0', '1. Advent'], ['weiberfastnacht:0', 'Weiberfastnacht'], ['weiberfastnacht:4', 'Rosenmontag'], ['aschermittwoch:0', 'Aschermittwoch'], ['ostersonntag:-7', 'Palmsonntag'], ['ostersonntag:-2', 'Karfreitag'], ['ostersonntag:0', 'Ostersonntag'], ['ostersonntag:1', 'Ostermontag'], ['fest', 'Datum']];
  const punktWert = (p) => (p.bezug === 'fest' ? 'fest' : `${p.bezug}:${+p.tage || 0}`);
  const punktWahl = (a, w) => {
    const p = a[w], v = punktWert(p), l = PUNKTE.some(([k]) => k === v) ? PUNKTE : [[v, pName(p)]].concat(PUNKTE);
    const opt = (lst, x) => lst.map(([k, n]) => `<option value="${k}"${String(x) === String(k) ? ' selected' : ''}>${esc(n)}</option>`).join('');
    const wort = w === 'beginn' ? 'Beginn' : 'Ende';
    return `<span class="sn-punkt-w"><select class="sn-sel" data-s="punkt" data-w="${w}" aria-label="${wort}">${opt(l, v)}</select>${p.bezug === 'fest' ? `<select class="sn-sel sn-sel-k" data-s="tag" data-w="${w}" aria-label="${wort}: Tag">${opt(Array.from({ length: 31 }, (_, i) => [i + 1, i + 1 + '.']), p.tag)}</select><select class="sn-sel" data-s="monat" data-w="${w}" aria-label="${wort}: Monat">${opt(MON.map((m, i) => [i + 1, m]), p.monat)}</select>` : ''}</span>`;
  };
  const LOGOMERK = {};
  const stdLogo = (a) => ((STD.anlaesse.find((x) => x.id === a.id) || {}).logo || (LOGOS.some(([k]) => k === a.id) ? a.id : 'weihnachten'));
  const FARBAUF = new Set();
  const bearbeiten = (a, aktiv) => {
    const t = SZ.termin(a), sofort = E.modus === 'immer' && E.immer === a.id, jahr = !sofort && a.an !== false;
    const unter = E.modus === 'aus' ? 'Saisonschmuck ist aus' : aktiv === a ? 'läuft gerade' : a.an === false && !sofort ? 'ausgeschaltet' : t ? `nächstes Mal ab ${lang(t.b)}` : '';
    const teil = (bild, titel, text, an, attr) => `<div class="sn-teil${an ? '' : ' aus'}"><span class="sn-teil-b">${bild}</span><div><b>${titel}</b><span>${text}</span></div>${sch(an, `${attr} title="${esc(titel)}: ${an ? 'an' : 'aus'}"`, an ? 'An' : 'Aus')}</div>`;
    const logoTeil = teil(`<img src="${esc(a.logo ? logoVon(a) : SZ.logo(LOGOMERK[a.id] || stdLogo(a)) || grundLogo())}" alt="">`, a.logo === 'eigen' ? 'Eigenes Logo' : 'Logo zum Anlass', 'Oben links auf jeder Seite', !!a.logo, 'data-s="logo-an"');
    const fxTeile = FX.map(([k]) => teil(fxBild(k, a.fx[k].art), TEIL[k][0](artN(k, a.fx[k].art)), TEIL[k][1], a.fx[k].an, `data-s="fx" data-k="${k}"`)).join('');
    // „Kein Saisonlogo“ steht nicht in der Motivwahl: ein- und ausgeschaltet wird das Logo nur über den Schalter in Schritt 2
    const logos = LOGOS.filter(([v]) => v).concat(a.logoBild ? [['eigen', 'Eigenes Bild']] : []);
    const motive = `<h4 class="ssm-h">Logo</h4><div class="ssm-wahl ssm-wahl-logo" role="radiogroup" aria-label="Logo">${logos.map(([v, n]) => `<button type="button" class="ssm-w${(a.logo || '') === v ? ' an' : ''}" role="radio" aria-checked="${(a.logo || '') === v}" data-s="logo" data-v="${v}"><span class="ssm-w-b"><img src="${esc(v === 'eigen' ? a.logoBild : v ? SZ.logo(v) : grundLogo())}" alt=""></span><span class="ssm-w-n">${n}</span></button>`).join('')}</div>
      <label class="ssm-medien">Eigenes Logo hochladen …<input type="file" accept="image/png,image/webp,image/svg+xml" data-s="medien" hidden></label>
      ${FX.map(([k, tt, , arten]) => `<h4 class="ssm-h">${esc(tt)}</h4><div class="ssm-wahl" role="radiogroup" aria-label="${esc(tt)}">${arten.map(([v, n]) => `<button type="button" class="ssm-w${a.fx[k].art === v ? ' an' : ''}" role="radio" aria-checked="${a.fx[k].art === v}" data-s="art" data-k="${k}" data-v="${v}"><span class="ssm-w-b">${fxBild(k, v)}</span><span class="ssm-w-n">${n}</span></button>`).join('')}</div>`).join('')}`;
    const eigen = !!(a.farben.haupt || a.farben.akzent) || FARBAUF.has(a.id);
    const farbe = (k, tt, d) => { const v = a.farben[k]; return `<div class="ssm-farbe"><label class="ssm-swatch" style="background:${esc(v || STDFARBE[k])}"><input type="color" data-s="farbe" data-k="${k}" value="${esc(v || STDFARBE[k])}" aria-label="${tt} wählen"></label><div><b>${tt}</b><small>${v ? `Eigene Farbe ${esc(v.toUpperCase())}` : 'Standard'} · ${d}</small></div><button type="button" class="ssm-std" data-s="farbstd" data-k="${k}"${v ? '' : ' disabled'}>Standard</button></div>`; };
    return `<div class="sn-bearb-w" data-id="${esc(a.id)}">
      <button type="button" class="ssm-link sn-zur" data-s="zurueck">← Alle Anlässe</button>
      <div class="ed-kopf sn-kopf"><h2>${esc(a.name)}${unter ? ` <small>${unter}</small>` : ''}</h2><div class="ed-kopf-r">${allesLink(a, 'Auf der Website ansehen')}</div></div>
      <div class="sn-bearb"><div class="sn-schritte">
      <section class="sn-schritt"><div class="sn-schritt-k"><span class="sn-nr">1</span><h3>Wann</h3></div><p>Wann der Schmuck auf der Website erscheint.</p>
        <div class="sn-wahl2"><button type="button" class="${jahr ? 'an' : ''}" data-s="wann" data-v="jahr" aria-pressed="${jahr}"><b>Jedes Jahr zur gleichen Zeit</b><span>Kommt und geht von selbst</span></button><button type="button" class="${sofort ? 'an' : ''}" data-s="wann" data-v="sofort" aria-pressed="${sofort}"><b>Ab sofort, bis ich ausschalte</b><span>Zum Testen oder für einen Sonderfall</span></button></div>
        ${sofort ? `<p class="sn-hinweis">Erscheint nach dem Speichern sofort, egal welches Datum ist. Zurück mit „Jedes Jahr zur gleichen Zeit“.</p>` : `${jahr ? '' : '<p class="sn-hinweis">Gerade ausgeschaltet. Mit „Jedes Jahr zur gleichen Zeit“ kommt er wieder von selbst.</p>'}
        <div class="sn-satz">Von ${punktWahl(a, 'beginn')} bis ${punktWahl(a, 'ende')}</div>
        ${t ? `<div class="sn-erg"><span>${t.laeuft ? 'Dieses Mal' : 'Nächstes Mal'}: <b>${kurzWt(t.b)} bis ${kurzWt(t.e)}</b></span><span>Beide Tage zählen mit.</span></div>` : ''}
        <details class="sn-gen" data-g="zeit"><summary>Ein paar Tage früher oder später …</summary><div class="ssm-zr">${zeitpunkt(a, 'beginn')}${zeitpunkt(a, 'ende')}</div><p class="ssm-hinw">Liegt das Ende vor dem Beginn, ist es im folgenden Jahr gemeint (wie 1. Advent bis 6. Januar). Überschneiden sich zwei Anlässe, gilt der weiter vorn in der Liste.</p></details>`}
      </section>
      <section class="sn-schritt"><div class="sn-schritt-k"><span class="sn-nr">2</span><h3>Was erscheint</h3><span class="sn-alle"><button type="button" class="ssm-link" data-s="alle" data-v="1">Alles an</button><button type="button" class="ssm-link" data-s="alle" data-v="0">Alles aus</button></span></div>
        <p>Die Gestaltung gehört zu ${esc(a.name)}. Schalte nur ab, was nicht erscheinen soll. Am Handy bleibt die große Karte oben ohne hängenden Schmuck, damit der Text frei bleibt. Das gilt für alle Anlässe.</p>
        <div class="sn-teile">${logoTeil}${fxTeile}</div>
        <details class="sn-gen" data-g="motive"><summary>Andere Motive oder eigenes Logo wählen …</summary><div class="sn-motive">${motive}</div></details>
      </section>
      <section class="sn-schritt"><div class="sn-schritt-k"><span class="sn-nr">3</span><h3>Farben</h3><span class="sn-alle">${sch(eigen, 'data-s="eigenfarben"', 'Eigene Farben')}</span></div>
        <p>Meist nicht nötig. Eingeschaltet färbt der Anlass Knöpfe und Akzente um.</p>
        ${eigen ? `<div class="sn-farben">${farbe('haupt', 'Hauptfarbe', 'Knöpfe, Links, hervorgehobene Wörter')}${farbe('akzent', 'Akzentfarbe', 'Häkchen und Hinweise')}</div>` : ''}
      </section></div>
      <aside class="sn-vor"><h4 class="ssm-h">So sieht es aus</h4>${vorschau(a)}</aside></div></div>`;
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
    const d = dirty();
    const fokus = document.activeElement && haupt.contains(document.activeElement) ? document.activeElement : null;
    const fSel = fokus && fokus.dataset.s ? `[data-s="${fokus.dataset.s}"]${fokus.dataset.w ? `[data-w="${fokus.dataset.w}"]` : ''}${fokus.dataset.k ? `[data-k="${fokus.dataset.k}"]` : ''}${fokus.dataset.v != null ? `[data-v="${fokus.dataset.v}"]` : ''}` : '';
    const fId = fokus && fokus.closest('[data-id]') ? fokus.closest('[data-id]').dataset.id : '';
    const gAuf = $$('details[data-g]', haupt).filter((x) => x.open).map((x) => x.dataset.g);
    const fassAuf = !!$('.ssm-fass[open]', haupt);
    const a = offen && finde(offen);
    if (!a) offen = '';
    haupt.innerHTML = a ? `<div class="ssm sn">${bearbeiten(a, aktiv)}${speicherLeiste(d)}</div>`
      : `<div class="ssm sn">
      <div class="ed-kopf sn-kopf"><h2>Saisonschmuck <small>${E.anlaesse.length} ${E.anlaesse.length === 1 ? 'Anlass' : 'Anlässe'} im Jahr</small></h2><div class="ed-kopf-r">${sch(E.modus !== 'aus', 'data-s="kalender" title="Aus: nirgends Saisonschmuck, normales Logo und normale Farben"', 'Saisonschmuck nach Kalender')}</div></div>
      ${statusKarte(aktiv)}${jahresleiste(aktiv)}
      ${formAnsicht ? formular() : `<section class="sn-anl" aria-label="Anlässe"><div class="sn-jahr-t"><b>Anlässe</b><span>Jeder Anlass bringt seine Gestaltung mit. Du legst nur fest, wann er kommt und was davon erscheint.</span></div>
        <div class="sn-zeilen">${E.anlaesse.map((x, i) => karte(x, aktiv, i)).join('')}</div>
        <div class="sn-anl-f"><button type="button" class="ssm-link" data-s="form">Anlässe hinzufügen, entfernen oder umsortieren</button></div></section>`}
      <div class="sn-unten">${fassungen()}</div>
      ${d ? speicherLeiste(d) : ''}${api.fuss('saison')}</div>`;
    gAuf.forEach((g) => { const x = $(`details[data-g="${g}"]`, haupt); if (x) x.open = true; });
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
    if (['modus', 'immer', 'punkt', 'bezug', 'tag', 'monat', 'tage', 'richtung', 'farbe', 'name', 'medien'].includes(s)) return; // über change
    if (s === 'speichern') {
      const alt = norm(api.D.saison);
      api.D.saison = Object.assign(kopie({ modus: E.modus, immer: E.immer, anlaesse: E.anlaesse }), { fassungen: [{ zeit: new Date().toISOString(), modus: alt.modus, immer: alt.immer, anlaesse: alt.anlaesse }].concat(alt.fassungen).slice(0, 5) });
      // Protokoll: was sich geändert hat
      const neu = norm(api.D.saison), was = [];
      if (neu.modus !== alt.modus || neu.immer !== alt.immer) was.push(neu.modus === 'aus' ? 'Saisonschmuck aus' : neu.modus === 'immer' ? 'sofort: ' + (finde(neu.immer) || {}).name : 'nach Kalender');
      neu.anlaesse.forEach((x) => { const v = alt.anlaesse.find((y) => y.id === x.id); if (!v) was.push('neu: ' + x.name); else if (JSON.stringify(v) !== JSON.stringify(x)) was.push(v.an !== x.an ? x.name + (x.an === false ? ' aus' : ' an') : x.name + ' geändert'); });
      alt.anlaesse.forEach((y) => { if (!neu.anlaesse.some((x) => x.id === y.id)) was.push(y.name + ' entfernt'); });
      if (!was.length && JSON.stringify(neu.anlaesse) !== JSON.stringify(alt.anlaesse)) was.push('Reihenfolge geändert');
      api.sichern('saison', was.join(', ') || null); E = null; toast('Gespeichert. Die Website zeigt den neuen Stand.'); return neuZeichnen();
    }
    if (s === 'verwerfen') { E = null; basis = ''; toast('Änderungen verworfen'); return neuZeichnen(); }
    if (s === 'fassung') { const f = norm(api.D.saison).fassungen[+b.dataset.i]; if (f) { E.modus = f.modus; E.immer = f.immer; E.anlaesse = kopie(f.anlaesse).map(SZ.normal); toast('Fassung geladen. Zum Übernehmen speichern.'); } return neuZeichnen(); }
    if (s === 'kalender') { E.modus = E.modus === 'aus' ? 'auto' : 'aus'; return neuZeichnen(); }
    if (s === 'kalender-zurueck') { E.modus = 'auto'; return neuZeichnen(); }
    if (s === 'zurueck') { offen = ''; neuZeichnen(); scrollTo(0, 0); return; }
    if (s === 'bearbeiten' && a) { offen = a.id; neuZeichnen(); scrollTo(0, 0); return; }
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
    if (s === 'an') { a.an = a.an === false; return neuZeichnen(); }
    if (s === 'wann') {
      if (b.dataset.v === 'sofort') { E.modus = 'immer'; E.immer = a.id; }
      else { if (E.modus === 'immer' && E.immer === a.id) E.modus = 'auto'; a.an = true; }
      return neuZeichnen();
    }
    if (s === 'logo-an') { if (a.logo) { LOGOMERK[a.id] = a.logo; a.logo = ''; } else a.logo = LOGOMERK[a.id] || stdLogo(a); return neuZeichnen(); }
    if (s === 'alle') { const an = b.dataset.v === '1'; SZ.FXK.forEach((k) => (a.fx[k].an = an)); if (an && !a.logo) a.logo = LOGOMERK[a.id] || stdLogo(a); if (!an && a.logo) { LOGOMERK[a.id] = a.logo; a.logo = ''; } return neuZeichnen(); }
    if (s === 'eigenfarben') { if (a.farben.haupt || a.farben.akzent || FARBAUF.has(a.id)) { FARBAUF.delete(a.id); a.farben.haupt = ''; a.farben.akzent = ''; } else FARBAUF.add(a.id); return neuZeichnen(); }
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
    if (s === 'punkt') {
      const alt = a[w];
      if (x.value === 'fest') { const dd = SZ.punkt(alt, new Date().getFullYear()); a[w] = { bezug: 'fest', tage: 0, tag: alt.bezug === 'fest' ? alt.tag : dd.getDate(), monat: alt.bezug === 'fest' ? alt.monat : dd.getMonth() + 1 }; }
      else { const [bz, tg] = x.value.split(':'); a[w] = { bezug: bz, tage: +tg || 0, tag: 1, monat: 1 }; }
      return neuZeichnen();
    }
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
