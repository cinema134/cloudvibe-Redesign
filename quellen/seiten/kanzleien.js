/* Kanzleien: Branche vorbelegen; eigener Hero */
(function () {
  const s = document.getElementById('f-branche');
  if (s) s.value = 'Kanzlei';
  document.body.classList.remove('hvA'); // eigener Hero ohne Wellenkante der Unterseiten
  // Paragraf-Neigung fest 5,5° in kanzleien.html (Leon 26.11.2026 per Regler ermittelt, Regler danach entfernt)
})();
