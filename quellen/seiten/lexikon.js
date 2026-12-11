/* Lexikon: Suche und Filter nach Bereich; leere Buchstaben-Gruppen ausblenden */
(function () {
  const suche = document.getElementById('lxSuche'), knoepfe = document.querySelectorAll('[data-lxb]:is(button)'), leer = document.querySelector('.lx-leer');
  if (!suche) return;
  let ber = 'alle';
  function filtern() {
    const q = suche.value.trim().toLowerCase();
    let n = 0;
    document.querySelectorAll('.lx-gruppe').forEach((g) => {
      let m = 0;
      g.querySelectorAll('.lx-eintrag').forEach((e) => {
        // Suche nur in Begriff und Kurztext, nicht im Langtext (sonst passt fast jeder Begriff)
        e.dataset.such ||= (e.querySelector('dt').textContent + ' ' + [...e.querySelector('dd').childNodes].filter((x) => !(x.matches && x.matches('.lx-mehr'))).map((x) => x.textContent).join(' ')).toLowerCase();
        const an = (ber === 'alle' || e.dataset.lxb === ber) && (!q || e.dataset.such.includes(q));
        e.hidden = !an; if (an) m++;
      });
      g.hidden = !m; n += m;
    });
    leer.hidden = n > 0;
    // A–Z an Suche und Filter gekoppelt (Prüfung 11.12.2026): Buchstaben ohne sichtbare Einträge grau und nicht anklickbar
    abc.forEach((a) => { const aus = !!a.grp && a.grp.hidden; a.classList.toggle('aus', aus); if (aus) { a.setAttribute('aria-disabled', 'true'); a.tabIndex = -1; } else { a.removeAttribute('aria-disabled'); a.removeAttribute('tabindex'); } });
    jetzt();
  }
  // A–Z bleibt beim Scrollen oben stehen; der Buchstabe des Abschnitts, in dem man gerade liest, ist hervorgehoben
  const abc = [...document.querySelectorAll('.lx-abc a')];
  abc.forEach((a) => { a.grp = document.getElementById(a.getAttribute('href').slice(1)); a.addEventListener('click', (ev) => { if (a.classList.contains('aus')) ev.preventDefault(); }); });
  const leiste = document.querySelector('.lx-abc');
  function jetzt() {
    if (!leiste) return;
    const steht = leiste.getBoundingClientRect().top <= parseFloat(getComputedStyle(leiste).top) + 1;
    leiste.classList.toggle('steht', steht);
    // Lesebereich: etwa das obere Drittel unter der Leiste
    const unten = leiste.getBoundingClientRect().bottom + Math.min(200, innerHeight / 4);
    let akt = null;
    if (steht) abc.forEach((a) => { if (a.grp && !a.grp.hidden && a.grp.getBoundingClientRect().top <= unten) akt = a; });
    abc.forEach((a) => a.classList.toggle('jetzt', a === akt));
    // mobil ist die Leiste seitlich wischbar: aktuellen Buchstaben mittig ins Bild holen
    if (akt && leiste.scrollWidth > leiste.clientWidth) leiste.scrollLeft = akt.offsetLeft - leiste.offsetLeft - leiste.clientWidth / 2 + akt.offsetWidth / 2;
  }
  addEventListener('scroll', jetzt, { passive: true }); addEventListener('resize', jetzt);
  suche.addEventListener('input', filtern);
  knoepfe.forEach((b) => (b.onclick = () => { ber = b.dataset.lxb; knoepfe.forEach((x) => x.classList.toggle('on', x === b)); filtern(); }));
  // Sprung von der Hover-Erklärung (#lx-<begriff>): Langtext gleich aufklappen
  function ziel() { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))), d = e && e.classList.contains('lx-eintrag') && e.querySelector('.lx-mehr'); if (d) d.open = true; }
  addEventListener('hashchange', ziel); ziel(); jetzt();
})();
