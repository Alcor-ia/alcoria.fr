// The star dive: the hero stays pinned while you scroll; the text leaves, the camera flies all the way
// through the star of the symbol (scenes3d.js reads window.plonge), and what is behind the star is the papier
// of the next section. Only then does the next text show, already high on the screen (the next section overlaps
// the end of the pinned hero).
// Desktops with the live 3D only (main.js calls activerPlonge): on phones and machines without a GPU the hero
// simply plays its video and the sections follow, with no big scroll animation (Tom, 5 December 2026).
// Off with reduced motion.
export function activerPlonge() {
  const box = document.querySelector('[data-plonge]');
  if (!box || box.classList.contains('actif') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // the pinned hero gets taller once the page has loaded: a visitor already down the page (arrived on /#offre,
  // or scrolled) stays on the same line, with no jump
  const ancre = scrollY > 0 && ((location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))) || box.nextElementSibling);
  const avant = ancre && ancre.getBoundingClientRect().top;
  box.classList.add('actif');
  window.plonge = 0;
  const hero = box.querySelector('.hero'), sym = box.querySelector('.hero-sym'), suite = box.nextElementSibling;
  // the screen height, guarded against a host that sizes the page's frame to its content
  const V = () => Math.min(innerHeight, screen.height || innerHeight);
  const COURSE = 1.2;   // screens of scroll for the dive
  let attente = false;
  const maj = () => {
    attente = false;
    // a hero taller than the screen (very small phones) first scrolls to its bottom, then the dive starts
    const v = V(), r = box.getBoundingClientRect(), extra = Math.max(0, hero.offsetHeight - v);
    const p = Math.min(1, Math.max(0, (-r.top - extra) / (v * COURSE)));
    window.plonge = p;
    const t = p.toFixed(4);
    box.style.setProperty('--p', t);
    suite?.style.setProperty('--p', t);
    document.documentElement.classList.toggle('plonge-claire', p > 0.52);
    box.classList.toggle('fini', p >= 1);
    dispatchEvent(new Event('plonge'));
  };
  const mesure = () => {
    const v = V(), extra = Math.max(0, hero.offsetHeight - v);
    hero.style.top = `${-extra}px`;
    box.style.height = `${hero.offsetHeight + v * COURSE}px`;
    suite?.style.setProperty('--v', `${v}px`);
    if (!sym) return;
    // phones: how far the symbol box travels to reach the centre of the screen
    box.style.setProperty('--cx', `${(hero.clientWidth / 2 - (sym.offsetLeft + sym.offsetWidth / 2)).toFixed(1)}px`);
    box.style.setProperty('--cy', `${(extra + v / 2 - (sym.offsetTop + sym.offsetHeight / 2)).toFixed(1)}px`);
  };
  const demande = () => { if (!attente) { attente = true; requestAnimationFrame(maj); } };
  addEventListener('scroll', demande, { passive: true });
  addEventListener('resize', () => { mesure(); demande(); });
  mesure();
  if (ancre) scrollTo({ top: ancre.getBoundingClientRect().top + scrollY - avant, behavior: 'instant' });
  maj();
}
