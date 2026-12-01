/* Websites für Kunden: Konzept 37 „Website-Vorschau“ (Leon 01.12.2026: „etwas Neues als die Standard-Module“).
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
  if (hatCV && CV.panelZeile) {
    const z = document.createElement('div');
    z.className = 'stg-z'; z.dataset.ziel = '#vorschau';
    z.innerHTML = '<span>Website-Vorschau (Konzept)</span><div class="seg"><button type="button" data-webform="a">A Vorher/Nachher</button><button type="button" data-webform="b" class="on">B Terminweg</button><button type="button" data-webform="c">C Bausteine</button></div>';
    CV.panelZeile(z);
    z.querySelectorAll('[data-webform]').forEach((x) => (x.onclick = () => setForm(x.dataset.webform, true)));
  }
  setForm(hatCV ? CV.wert('webform', Q.get('webform'), 'b') : (Q.get('webform') || 'b'), false);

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
