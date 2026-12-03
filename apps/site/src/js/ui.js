// Page behaviour: the nav turns papier once the dark hero is behind it. Nothing else moves on scroll.
const nav = document.querySelector('.nav');
const sombres = [...document.querySelectorAll('.hero, .presta, .contact, .pied')];
function maj() {
  const y = nav.offsetHeight / 2;
  const fini = document.documentElement.classList.contains('plonge-claire');
  const surSombre = sombres.some(s => {
    if (fini && s.classList.contains('hero')) return false; const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  nav.classList.toggle('clair', !surSombre);
  // no band over the star dive while the hero is pinned (window.plonge < 1)
  nav.classList.toggle('fond', scrollY > 8 && !(window.plonge !== undefined && window.plonge < 1));
}
addEventListener('scroll', maj, { passive: true });
addEventListener('resize', maj);
addEventListener('plonge', maj);
maj();
