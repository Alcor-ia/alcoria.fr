// The star dive: the hero stays pinned while you scroll one screen; the text leaves, the camera flies into
// the star of the symbol (desktop, scenes3d.js reads window.plonge) or the video zooms in (phones), and the
// light behind the star fills the screen and becomes the papier of the next section. Off with reduced motion.
const box = document.querySelector('[data-plonge]');
if (box && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  box.classList.add('actif');
  window.plonge = 0;
  const hero = box.querySelector('.hero'), sym = box.querySelector('.hero-sym');
  let attente = false;
  const maj = () => {
    attente = false;
    // a hero taller than the screen (very small phones) first scrolls to its bottom, then the dive starts
    const r = box.getBoundingClientRect(), extra = Math.max(0, hero.offsetHeight - innerHeight);
    const p = Math.min(1, Math.max(0, (-r.top - extra) / innerHeight));
    window.plonge = p;
    box.style.setProperty('--p', p.toFixed(4));
    const claire = p > 0.8;
    if (claire !== document.documentElement.classList.contains('plonge-claire')) {
      document.documentElement.classList.toggle('plonge-claire', claire);
      dispatchEvent(new Event('plonge'));
    }
  };
  // phones: how far the symbol box travels to reach the centre of the screen
  const mesure = () => {
    const extra = Math.max(0, hero.offsetHeight - innerHeight);
    hero.style.top = `${-extra}px`;
    box.style.height = `${hero.offsetHeight + innerHeight}px`;
    if (!sym) return;
    box.style.setProperty('--cx', `${(hero.clientWidth / 2 - (sym.offsetLeft + sym.offsetWidth / 2)).toFixed(1)}px`);
    box.style.setProperty('--cy', `${(extra + innerHeight / 2 - (sym.offsetTop + sym.offsetHeight / 2)).toFixed(1)}px`);
  };
  const demande = () => { if (!attente) { attente = true; requestAnimationFrame(maj); } };
  addEventListener('scroll', demande, { passive: true });
  addEventListener('resize', () => { mesure(); demande(); });
  mesure(); maj();
}
