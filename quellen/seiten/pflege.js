/* Konzept 40 „Branchenseiten mit eigenem Gesicht“ (Auswertung 02.12.2026: Arztpraxen, Apotheken und Pflege fast gleich aufgebaut).
   Pflege: ein Weg im Haus und unterwegs. Umschalter im Panel „Branchenseite (Konzept 40)“ bzw. ?branche40=bisher|a|b, Standard bisher.
   A: Weg im Abschnitt #weg. B: zusätzlich rechts im Hero „Im Haus“ und „Unterwegs“ als Einstiege.
   Reihenfolge in A/B: Hero, Weg, Leistungen im Detail, TI, Managed Services, Häufige Fragen, Kontakt („Was bei uns liegt“ aus). */
(function () {
  const B = document.body, Q = new URLSearchParams(location.search), hatCV = typeof CV !== 'undefined';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('main'), sek = $('#weg');
  if (!main || !sek) return;
  const REIHE = ['weg', 'details', 'ti', 'managed-services', 'faq', 'kontakt'];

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

  /* ---- B: zwei Einstiege im Hero (wird beim Speichern entfernt) ---- */
  const hk = $('.uhero-in.hk');
  if (hk && !$('.b40-held')) {
    const h = document.createElement('nav');
    h.className = 'b40-held glas';
    h.setAttribute('aria-label', 'Im Haus und unterwegs');
    h.innerHTML = '<span class="b40-ht">Wo deine IT mitläuft</span>' +
      '<a class="wg-h" href="#im-haus"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-5h4v5"/></svg></span><span><b>Im Haus</b><small>Wohnbereich, Stationszimmer und Verwaltung</small></span></a>' +
      '<a class="wg-h" href="#unterwegs"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span><span><b>Unterwegs</b><small>Im Einsatz mit dem SAPV-Team</small></span></a>';
    hk.appendChild(h);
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
