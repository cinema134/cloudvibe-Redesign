/* Newsletter-Seite: Zustände (?nl=bestaetigt|einstellungen|abgemeldet), Einstellungen speichern (simuliert) */
(function () {
  const nl = CV.Q.get('nl');
  const zeige = (z) => document.querySelectorAll('.nl-zustand').forEach((x) => (x.hidden = x.dataset.zustand !== z));
  if (nl === 'bestaetigt' || nl === 'abgemeldet') zeige(nl);
  // Einstellungen-Abschnitt ist als Modul aus (Prüfdokument 24.11.2026); über den Link aus der Mail (?nl=einstellungen) trotzdem als Vorschau der Odoo-Seite zeigen
  if (nl === 'einstellungen') {
    const e = document.getElementById('einstellungen');
    e.classList.remove('mod-aus');
    setTimeout(() => e.scrollIntoView(), 300);
  }

  // Einstellungen speichern
  const einst = document.querySelector('.nl-einst');
  if (einst) einst.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = einst.querySelector('.nl-einst-ok');
    ok.hidden = false;
    setTimeout(() => (ok.hidden = true), 3000);
  });
})();
