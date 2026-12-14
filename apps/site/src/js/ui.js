// Page behaviour: the nav turns papier once the dark hero is behind it. Nothing else moves on scroll.
const nav = document.querySelector('.nav');
const sombres = [...document.querySelectorAll('.hero, .presta, .contact, .pied, .vi-tete')];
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
// the first state is set without a transition: on a page without a dark hero the nav would otherwise fade to
// papier on load (PageSpeed: "Avoid non-composited animations", 5 December 2026)
nav.classList.add('fige');
maj();
requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.remove('fige')));

// smooth scrolling for links inside the page, switched on only once the page has loaded: the jump to the #section
// of a link coming from another page stays instant (style.css, html.lisse)
const lisse = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('lisse')));
if (document.readyState === 'complete') lisse(); else addEventListener('load', lisse, { once: true });
