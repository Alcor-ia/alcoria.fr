import { vue, suit } from './vue.js';

// The drawing of the accompaniment (Accompagnement.jsx): its lines, bubbles and icons are moved by the scroll; the
// lines follow it back up, the bubbles and icons never close again. Each [data-trace] gets --y (the pixels of it the scroll has passed) and --f (the same as a share of
// its height, or of the length its attribute gives); it is .vu once fully drawn, and a [data-point] once the line
// reaches it. The scroll reaches an element at the middle of the screen, or at the share of its height that
// [data-seuil] gives. A [data-tour] names its strip of frames (tools/logos-3d.js --tours): it is loaded when the
// icon comes near, laid over the still picture, and --i is the frame shown. Under reduced motion nothing is set and
// everything stays drawn (css/style.css).
for (const schema of matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : document.querySelectorAll('[data-schema]')) {
  const traces = [...schema.querySelectorAll('[data-trace]')], points = [...schema.querySelectorAll('[data-point]')];
  const vues = Number(getComputedStyle(schema).getPropertyValue('--vues'));
  let tete = 0, demande = 0;
  const maj = () => {
    demande = 0;
    const v = vue();
    tete = Math.max(tete, v.haut);
    for (const t of traces) {
      const r = t.getBoundingClientRect(), long = Number(t.dataset.trace) || r.height;
      const y = Math.min(long, Math.max(0, (t.matches('svg') ? v.haut : tete) + v.hauteur * (Number(t.dataset.seuil) || .5) - r.top - scrollY));
      t.style.setProperty('--y', `${y.toFixed(1)}px`);
      t.style.setProperty('--f', long ? (y / long).toFixed(3) : 1);
      if (t.dataset.tour) t.style.setProperty('--i', Math.round((y / long) * (vues - 1)));
      t.classList.toggle('vu', y >= long);
    }
    for (const p of points) p.classList.toggle('vu', v.haut + v.hauteur * .5 >= p.getBoundingClientRect().top + scrollY);
  };
  const plus_tard = () => { demande ||= requestAnimationFrame(maj); };
  const proche = new IntersectionObserver(vus => {
    for (const { isIntersecting, target } of vus) {
      if (!isIntersecting) continue;
      proche.unobserve(target);
      const bande = new Image();
      bande.onload = () => { target.style.backgroundImage = `url("${bande.src}")`; target.classList.add('acc-tourne'); };
      bande.src = target.dataset.tour;
    }
  }, { rootMargin: '900px 0px' });
  for (const t of schema.querySelectorAll('[data-tour]')) proche.observe(t);
  schema.classList.add('acc-anime');
  addEventListener('scroll', plus_tard, { passive: true });
  suit(plus_tard);
  addEventListener('resize', plus_tard);
  maj();
}
