/* Umkreis-Karte, Konzept 28 (30.11.2026): Variante A „Karte und Orte“ (Standard) | B „nur Orte“ (Karte aus).
   Panel „Diese Seite“ → „Umkreis-Karte“, Adresse ?rkarte=karte|liste, Option rkarte (gilt für Niederrhein und Kreis Kleve). */
(function () {
  if (typeof CV === 'undefined') return;
  const V = { karte: 'A Karte und Orte', liste: 'B Nur Orte' };
  const z = document.createElement('div');
  z.className = 'stg-z'; z.dataset.ziel = '#region';
  z.style.cssText = 'flex-direction:column;align-items:stretch;gap:8px;padding:6px 0';
  z.innerHTML = `<span>Umkreis-Karte</span><div class="seg" style="display:flex;flex-wrap:wrap;gap:2px;flex:1 1 auto;border-radius:18px">${Object.entries(V).map(([k, t]) => `<button type="button" data-rkarte="${k}">${t}</button>`).join('')}</div>`;
  CV.panelZeile(z);
  const setze = (v, m) => {
    if (!V[v]) v = 'karte';
    document.body.classList.toggle('rkListe', v === 'liste');
    z.querySelectorAll('[data-rkarte]').forEach((b) => b.classList.toggle('on', b.dataset.rkarte === v));
    if (m) CV.merke('rkarte', v);
  };
  z.querySelectorAll('[data-rkarte]').forEach((b) => (b.onclick = () => setze(b.dataset.rkarte, true)));
  setze(CV.wert('rkarte', CV.Q.get('rkarte'), 'karte'), false);
})();
