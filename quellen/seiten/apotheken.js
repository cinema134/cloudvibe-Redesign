/* Konzept 40 „Branchenseiten mit eigenem Gesicht“ (Auswertung 02.12.2026: Arztpraxen, Apotheken und Pflege fast gleich aufgebaut).
   Apotheken: ein Tag am HV-Tisch, vom Aufschließen bis zum Notdienst. Umschalter im Panel „Branchenseite (Konzept 40)“ bzw. ?branche40=bisher|a|b, Standard bisher.
   A: Tagesbogen mit vier Zeiten im Abschnitt #tag. B: Tagesbogen rechts im Hero, im Abschnitt alle vier Zeiten als Karten.
   Reihenfolge in A/B: Hero, Ein Tag, TI, Managed Services, Häufige Fragen, Kontakt („Was bei uns liegt“ und „Leistungen im Detail“ aus). */
(function () {
  const B = document.body, Q = new URLSearchParams(location.search), hatCV = typeof CV !== 'undefined';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('main'), sek = $('#tag');
  if (!main || !sek) return;
  const REIHE = ['tag', 'ti', 'managed-services', 'faq', 'kontakt'];

  /* ---- Reihenfolge und Hintergründe (hell/Fläche im Wechsel) ---- */
  const secs = [...main.children].filter((e) => e.tagName === 'SECTION' && !e.matches('.uhero,#top'));
  const seite = (location.pathname.split('/').pop() || '').replace(/_v\d+\.html$/, '');
  const eigenerAufbau = () => { if (Q.get('mod')) return true; try { return !!localStorage.getItem('cloudvibe-module-' + seite); } catch (e) { return false; } };
  let orig = null;
  function ordnen(v) {
    if (!orig) orig = secs.map((s) => [s, s.style.order, s.classList.contains('alt')]);
    orig.forEach(([s, o, a]) => { s.style.order = o; s.classList.toggle('alt', a); });
    if (v === 'bisher' || eigenerAufbau()) return;
    const vorne = REIHE.map((id) => document.getElementById(id)).filter(Boolean);
    secs.forEach((s) => { if (!vorne.includes(s)) s.style.order = 100 + (parseInt(s.style.order, 10) || 0); });
    vorne.forEach((s, i) => (s.style.order = i + 1));
    let k = 0;
    vorne.forEach((s) => {
      if (getComputedStyle(s).display === 'none' || s.matches('.kontakt,.abs-ab')) return;
      s.classList.toggle('alt', k % 2 === 1); k++;
    });
  }

  /* ---- Tagesbogen: Punkte und Sonne auf die Kurve setzen (Kurven wie im SVG, viewBox 1000 x 170) ---- */
  const ZEITEN = ['morgens', 'tagsueber', 'abends', 'notdienst'];
  const XS = [125, 375, 625, 875];
  const bez = (p, t) => { const u = 1 - t; return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3]; };
  function yBei(x) {
    const [px, py] = x <= 750 ? [[0, 170, 580, 750], [130, -20, -20, 130]] : [[750, 800, 950, 1000], [130, 170, 170, 130]];
    let lo = 0, hi = 1;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bez(px, m) < x) lo = m; else hi = m; }
    return bez(py, (lo + hi) / 2);
  }
  function punkte(bogen) {
    const h = bogen.offsetHeight || 170;
    $$('.tg-p', bogen).forEach((p) => { const i = +p.dataset.p; p.style.left = XS[i] / 10 + '%'; p.style.top = (yBei(XS[i]) * h) / 170 + 'px'; });
  }
  function sonne(bogen, z) {
    const i = Math.max(0, ZEITEN.indexOf(z)), h = bogen.offsetHeight || 170, s = $('.tg-sonne', bogen);
    if (!s) return;
    s.style.left = XS[i] / 10 + '%'; s.style.top = (yBei(XS[i]) * h) / 170 + 'px';
    s.classList.toggle('mond', z === 'notdienst');
  }
  function zeit(z) {
    $$('.tg-reiter button', sek).forEach((b) => { const an = b.dataset.zeit === z; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
    $$('.tg-z', sek).forEach((x) => x.classList.toggle('on', x.dataset.zeit === z));
    const bg = $('.tg-bogen', sek); if (bg) sonne(bg, z);
  }
  $$('.tg-reiter button', sek).forEach((b) => b.addEventListener('click', () => zeit(b.dataset.zeit)));

  /* ---- B: Tagesbogen im Hero (Kopie, wird beim Speichern entfernt) ---- */
  const hk = $('.uhero-in.hk');
  let held = null;
  if (hk && !$('.b40-held')) {
    held = document.createElement('nav');
    held.className = 'b40-held glas';
    held.setAttribute('aria-label', 'Ein Tag in deiner Apotheke');
    held.innerHTML = '<span class="b40-ht">Ein Tag in deiner Apotheke</span>';
    const k = $('.tg-kopf', sek).cloneNode(true);
    $$('.tg-reiter button', k).forEach((b) => { b.classList.remove('on'); b.removeAttribute('aria-pressed'); });
    held.appendChild(k);
    held.insertAdjacentHTML('beforeend', '<span class="b40-hint">Wähl eine Tageszeit, um zu sehen, was dann bei uns liegt.</span>');
    hk.appendChild(held);
    $$('.tg-reiter button', k).forEach((b) => {
      b.addEventListener('mouseenter', () => sonne($('.tg-bogen', k), b.dataset.zeit));
      b.addEventListener('click', () => {
        const z = $('#zeit-' + b.dataset.zeit);
        if (!z) return;
        zeit(b.dataset.zeit); sonne($('.tg-bogen', k), b.dataset.zeit);
        z.scrollIntoView({ behavior: 'smooth', block: 'start' });
        z.classList.add('blink'); setTimeout(() => z.classList.remove('blink'), 1600);
      });
    });
  }
  const neuZeichnen = () => {
    $$('.tg-bogen').forEach((bg) => punkte(bg));
    const an = $('.tg-reiter button.on', sek);
    const bg = $('.tg-bogen', sek); if (bg) sonne(bg, an ? an.dataset.zeit : 'morgens');
    if (held) sonne($('.tg-bogen', held), 'tagsueber');
  };
  addEventListener('resize', neuZeichnen);
  if (hatCV && CV.beimSpeichern) CV.beimSpeichern((d) => { d.querySelectorAll('.b40-held').forEach((e) => e.remove()); d.body.classList.remove('b40', 'b40A', 'b40B'); });

  /* ---- Umschalter ---- */
  function setze(v, merken) {
    v = ['a', 'b'].includes(v) ? v : 'bisher';
    B.classList.toggle('b40', v !== 'bisher'); B.classList.toggle('b40A', v === 'a'); B.classList.toggle('b40B', v === 'b');
    $$('[data-b40]').forEach((x) => x.classList.toggle('on', x.dataset.b40 === v));
    ordnen(v);
    neuZeichnen();
    if (merken && hatCV) { CV.merke('branche40', v); if (CV.geaendert) CV.geaendert(); }
  }
  if (hatCV && CV.panelZeile) {
    const z = document.createElement('div');
    z.className = 'stg-z'; z.dataset.ziel = '#top';
    z.innerHTML = '<span>Branchenseite (Konzept 40)</span><div class="seg"><button type="button" data-b40="bisher" class="on">Bisher</button><button type="button" data-b40="a">A</button><button type="button" data-b40="b">B mit Hero</button></div>';
    CV.panelZeile(z);
    z.querySelectorAll('[data-b40]').forEach((x) => (x.onclick = () => setze(x.dataset.b40, true)));
  }
  setze(hatCV ? CV.wert('branche40', Q.get('branche40'), 'bisher') : (Q.get('branche40') || 'bisher'), false);
  // Für Bilder: ?tagzeit=abends zeigt diese Zeit
  if (ZEITEN.includes(Q.get('tagzeit'))) zeit(Q.get('tagzeit'));
})();
