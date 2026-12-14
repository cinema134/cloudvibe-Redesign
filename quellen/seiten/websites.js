/* Websites für Kunden: „Wo deine Website anschließt“ (Konzept 37 B, mit Konzept 52 erweitert und entschieden, Leon 14.12.2026).
   Umschalter Praxis | Kanzlei | Unternehmen; für Bilder ?k52fall=praxis|kanzlei|unternehmen und ?webdemo=gebucht (fertiger Zustand). */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const Q = new URLSearchParams(location.search);

  /* ---- Umschalter Praxis | Kanzlei | Unternehmen ---- */
  const FAELLE = ['praxis', 'kanzlei', 'unternehmen'];
  function zeigFall(f) {
    $$('.k52-reiter [data-fall]').forEach((b) => b.classList.toggle('on', b.dataset.fall === f));
    $$('.k52-fall').forEach((p) => (p.hidden = p.dataset.fall !== f));
  }
  $$('.k52-reiter [data-fall]').forEach((b) => b.addEventListener('click', () => zeigFall(b.dataset.fall)));
  zeigFall(FAELLE.includes(Q.get('k52fall')) ? Q.get('k52fall') : 'praxis');

  /* ---- Praxis: Weg eines Online-Termins ---- */
  const weg = $('.wsb-weg:not(.k52-weg)');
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
    if (Q.get('webdemo') === 'gebucht' && zeiten[2]) zeiten[2].click();
  }

  /* ---- Kanzlei (Link zu DATEV Unternehmen online) und Unternehmen (Formular ins gemeinsame Postfach) ---- */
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
})();
