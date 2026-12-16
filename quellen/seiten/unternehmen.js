/* Unternehmen: Branche vorbelegen; eigener Hero */
(function () {
  const s = document.getElementById('f-branche');
  if (s) s.value = 'Unternehmen';
  document.body.classList.remove('hvA'); // eigener Hero ohne Wellenkante der Unterseiten
})();
