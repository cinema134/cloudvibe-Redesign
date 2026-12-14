/* Konzept 52 (14.12.2026): Panel „Websites-Seite (Konzept 52)“ bzw. ?web52=neu|bisher (Standard neu), Bilder ?k52fall=praxis|kanzlei|unternehmen.
   Websites für Kunden: Konzept 37 „Website-Vorschau“ (Leon 01.12.2026: „etwas Neues als die Standard-Module“).
   Umschalter im Panel „Website-Vorschau (Konzept)“ bzw. ?webform=a|b|c (A Vorher/Nachher, B Weg eines Online-Termins, C Bausteine zuschalten), Standard b. */
(function () {
  const B = document.body;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hatCV = typeof CV !== 'undefined';
  const Q = new URLSearchParams(location.search);

  function setForm(v, merken) {
    v = ['a', 'b', 'c'].includes(v) ? v : 'b';
    B.classList.remove('wbA', 'wbB', 'wbC');
    B.classList.add('wb' + v.toUpperCase());
    $$('[data-webform]').forEach((x) => x.classList.toggle('on', x.dataset.webform === v));
    if (merken && hatCV) { CV.merke('webform', v); if (CV.geaendert) CV.geaendert(); }
  }
  const formGemerkt = () => (hatCV ? CV.wert('webform', Q.get('webform'), 'b') : (Q.get('webform') || 'b'));
  let zForm = null;
  if (hatCV && CV.panelZeile) {
    // Konzept 52 (14.12.2026): ganze Seite neu („Website als Teil deiner IT“) oder bisher
    const z52 = document.createElement('div');
    z52.className = 'stg-z'; z52.dataset.ziel = '#top';
    z52.innerHTML = '<span>Websites-Seite (Konzept 52)</span><div class="seg"><button type="button" data-web52="neu" class="on">Neu</button><button type="button" data-web52="bisher">Bisher</button></div>';
    CV.panelZeile(z52);
    z52.querySelectorAll('[data-web52]').forEach((x) => (x.onclick = () => setWeb52(x.dataset.web52, true)));
    zForm = document.createElement('div');
    zForm.className = 'stg-z'; zForm.dataset.ziel = '#vorschau';
    zForm.innerHTML = '<span>Website-Vorschau (Konzept 37)</span><div class="seg"><button type="button" data-webform="a">A Vorher/Nachher</button><button type="button" data-webform="b" class="on">B Terminweg</button><button type="button" data-webform="c">C Bausteine</button></div>';
    CV.panelZeile(zForm);
    zForm.querySelectorAll('[data-webform]').forEach((x) => (x.onclick = () => setForm(x.dataset.webform, true)));
  }

  /* ---- Konzept 52: Fassung neu (body.w52n) oder bisher; neu zeigt nur Variante B mit Umschalter Praxis | Kanzlei | Unternehmen ---- */
  const FAELLE = ['praxis', 'kanzlei', 'unternehmen'];
  let fall = FAELLE.includes(Q.get('k52fall')) ? Q.get('k52fall') : 'praxis';
  function zeigFall(f) {
    fall = f;
    $$('.k52-reiter [data-fall]').forEach((b) => b.classList.toggle('on', b.dataset.fall === f));
    $$('.k52-fall').forEach((p) => (p.hidden = p.dataset.fall !== f));
  }
  $$('.k52-reiter [data-fall]').forEach((b) => b.addEventListener('click', () => zeigFall(b.dataset.fall)));
  // Wechsel hell/Fläche für die sichtbare Fassung neu rechnen (gleiche Regel wie basis.js, Abschnitte nur einer Fassung zählen nicht)
  function wechsel() {
    const main = $('main');
    if (!main) return;
    const EIGEN = '.kontakt,.einstiege,.tk,.abs-ab,.stimmen-start,.k39';
    const secs = [...main.children].filter((e) => e.tagName === 'SECTION' && !e.matches('.uhero,.hero,#top'))
      .map((el, i) => ({ el, o: +el.style.order || i + 1 })).sort((a, b) => a.o - b.o).map((x) => x.el);
    let k = 0;
    secs.forEach((el) => {
      if (el.classList.contains('mod-aus') || getComputedStyle(el).display === 'none') return;
      if (el.matches(EIGEN)) { k = 0; return; }
      const fl = el.classList.contains('modbg-f') ? true : el.classList.contains('modbg-h') ? false : k % 2 === 1;
      el.classList.toggle('alt', fl); k = fl ? 0 : 1;
    });
  }
  function setWeb52(v, merken) {
    v = v === 'bisher' ? 'bisher' : 'neu';
    B.classList.toggle('w52n', v === 'neu');
    $$('[data-web52]').forEach((x) => x.classList.toggle('on', x.dataset.web52 === v));
    if (zForm) zForm.style.display = v === 'neu' ? 'none' : '';
    if (v === 'neu') { setForm('b', false); zeigFall(fall); }
    else { setForm(formGemerkt(), false); $$('.k52-fall').forEach((p) => (p.hidden = p.dataset.fall !== 'praxis')); }
    if (merken && hatCV) { CV.merke('web52', v); if (CV.geaendert) CV.geaendert(); }
    wechsel();
  }
  setWeb52(hatCV ? CV.wert('web52', Q.get('web52'), 'neu') : (Q.get('web52') || 'neu'), false);

  /* ---- A: Vorher/Nachher-Regler ---- */
  const bue = $('.wsb-vn-buehne'), reg = $('.wsb-regler');
  if (bue && reg) {
    const setz = () => bue.style.setProperty('--pos', reg.value + '%');
    reg.addEventListener('input', setz);
    setz();
  }

  /* ---- B: Weg eines Online-Termins ---- */
  const weg = $('.wsb-weg');
  if (weg) {
    let art = 'Sprechstunde';
    const zeiten = $$('.ww-zeiten button', weg), ok = $('.ww-ok', weg), neu = $('.ww-neu', weg);
    $$('.ww-arten button', weg).forEach((b) => b.addEventListener('click', () => {
      art = b.dataset.art;
      $$('.ww-arten button', weg).forEach((x) => x.classList.toggle('on', x === b));
    }));
    zeiten.forEach((b) => b.addEventListener('click', () => {
      const z = b.dataset.z;
      zeiten.forEach((x) => { x.classList.toggle('on', x === b); x.disabled = true; });
      weg.classList.remove('laeuft'); void weg.offsetWidth; weg.classList.add('laeuft');
      setTimeout(() => {
        const li = $(`.ww-tag li[data-z="${z}"] span`, weg);
        if (li) { li.className = 'neu'; li.textContent = art + ' · online gebucht'; }
        ok.hidden = false; neu.hidden = false;
      }, 1000);
    }));
    neu.addEventListener('click', () => {
      weg.classList.remove('laeuft');
      zeiten.forEach((x) => { x.classList.remove('on'); x.disabled = false; });
      $$('.ww-tag span.neu', weg).forEach((s) => { s.className = 'frei'; s.textContent = 'frei'; });
      ok.hidden = true; neu.hidden = true;
    });
    // Für Bilder und Vorführung: ?webdemo=gebucht zeigt den fertigen Zustand
    if (Q.get('webdemo') === 'gebucht') {
      const b = zeiten[2];
      if (b) { b.click(); }
    }
  }

  /* ---- Konzept 52: Kanzlei (Link zu DATEV Unternehmen online) und Unternehmen (Formular ins gemeinsame Postfach) ---- */
  $$('.k52-weg').forEach((w) => {
    const go = $('.k52-go', w), ok = $('.ww-ok', w), neu = $('.ww-neu', w), z = $('.k52-z', w);
    const zs = z && $('span', z), grund = zs ? zs.textContent : '';
    const arten = $$('.ww-arten button', w);
    let art = (arten.find((b) => b.classList.contains('on')) || {}).dataset?.art || '';
    arten.forEach((b) => b.addEventListener('click', () => {
      if (go.disabled) return;
      art = b.dataset.art;
      arten.forEach((x) => x.classList.toggle('on', x === b));
    }));
    go.addEventListener('click', () => {
      go.disabled = true;
      w.classList.remove('laeuft'); void w.offsetWidth; w.classList.add('laeuft');
      setTimeout(() => {
        if (zs) zs.textContent = art ? grund + ' · ' + art : grund;
        if (z) z.hidden = false;
        ok.hidden = false; neu.hidden = false;
      }, 1000);
    });
    neu.addEventListener('click', () => {
      w.classList.remove('laeuft');
      go.disabled = false;
      if (z) z.hidden = true;
      ok.hidden = true; neu.hidden = true;
    });
    if (Q.get('webdemo') === 'gebucht') go.click();
  });

  /* ---- C: Bausteine zuschalten ---- */
  const site = $('.wb-site');
  if (site) {
    const sw = $$('[data-bs]');
    const pvs = $('[data-bs="pvs"]');
    const lauf = () => {
      sw.forEach((s) => site.classList.toggle('mit-' + s.dataset.bs, s.checked));
      const t = $('[data-bs="termin"]').checked;
      pvs.disabled = !t; if (!t) { pvs.checked = false; site.classList.remove('mit-pvs'); }
    };
    sw.forEach((s) => s.addEventListener('change', lauf));
    if (Q.get('webdemo') === 'alle') sw.forEach((s) => { s.checked = true; });
    lauf();
  }
})();
