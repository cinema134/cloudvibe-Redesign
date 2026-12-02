/* Konzept 40 „Branchenseiten mit eigenem Gesicht“ (Auswertung 02.12.2026: Arztpraxen, Apotheken und Pflege fast gleich aufgebaut).
   Arztpraxen: Rundgang durch die Praxis als Grundriss. Umschalter im Panel „Branchenseite (Konzept 40)“ bzw. ?branche40=bisher|a|b, Standard bisher.
   A: Grundriss im Abschnitt #rundgang, Raum wählen. B: Grundriss rechts im Hero, im Abschnitt alle Räume als Karten.
   Reihenfolge in A/B: Hero, Rundgang, TI, MVZ, Datensicherung, Managed Services, Kontakt (nur optisch per CSS order, wie das Modulsystem). */
(function () {
  const B = document.body, Q = new URLSearchParams(location.search), hatCV = typeof CV !== 'undefined';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('main'), sek = $('#rundgang');
  if (!main || !sek) return;
  const REIHE = ['rundgang', 'ti', 'leistungen', 'datensicherung', 'managed-services', 'kontakt'];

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

  /* ---- Raum wählen (A) ---- */
  function raum(r) {
    $$('.rg-r[data-raum]', sek).forEach((b) => { const an = b.dataset.raum === r; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
    $$('.rg-raum', sek).forEach((x) => x.classList.toggle('on', x.dataset.raum === r));
  }
  $$('.rg-r[data-raum]', sek).forEach((b) => b.addEventListener('click', () => raum(b.dataset.raum)));

  /* ---- B: Grundriss im Hero (Kopie, wird beim Speichern entfernt) ---- */
  const hk = $('.uhero-in.hk');
  if (hk && !$('.b40-held')) {
    const h = document.createElement('nav');
    h.className = 'b40-held glas';
    h.setAttribute('aria-label', 'Rundgang durch deine Praxis');
    h.innerHTML = '<span class="b40-ht">Rundgang durch deine Praxis</span>';
    const g = $('.rg-grund', sek).cloneNode(true);
    g.setAttribute('aria-label', 'Grundriss: Raum wählen');
    $$('.rg-r', g).forEach((b) => { b.classList.remove('on'); b.removeAttribute('aria-pressed'); });
    h.appendChild(g);
    h.insertAdjacentHTML('beforeend', '<span class="b40-hint">Wähl einen Raum, um zu sehen, was dort bei uns liegt.</span>');
    hk.appendChild(h);
    $$('.rg-r[data-raum]', g).forEach((b) => b.addEventListener('click', () => {
      const z = $('#raum-' + b.dataset.raum);
      if (!z) return;
      raum(b.dataset.raum);
      z.scrollIntoView({ behavior: 'smooth', block: 'start' });
      z.classList.add('blink'); setTimeout(() => z.classList.remove('blink'), 1600);
    }));
  }
  if (hatCV && CV.beimSpeichern) CV.beimSpeichern((d) => { d.querySelectorAll('.b40-held').forEach((e) => e.remove()); d.body.classList.remove('b40', 'b40A', 'b40B'); });

  /* ---- Umschalter ---- */
  function setze(v, merken) {
    v = ['a', 'b'].includes(v) ? v : 'bisher';
    B.classList.toggle('b40', v !== 'bisher'); B.classList.toggle('b40A', v === 'a'); B.classList.toggle('b40B', v === 'b');
    $$('[data-b40]').forEach((x) => x.classList.toggle('on', x.dataset.b40 === v));
    ordnen(v);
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
})();
