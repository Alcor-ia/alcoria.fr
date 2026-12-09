// A link to an anchor inside a folded answer (/formation-ia/#skill) opens its question: not every browser does it alone.
function ouvre() {
  let cible;
  try { cible = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
  const d = cible?.closest('details');
  if (d && !d.open) { d.open = true; cible.scrollIntoView(); }
}
addEventListener('hashchange', ouvre);
ouvre();
