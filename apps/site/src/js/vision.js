// The gold line of /vision/ (Vision.jsx, css/pages/vision.css): it reaches a horizon when that horizon's point is
// at mid-screen, and goes back up when the reader scrolls up. Without this script the line is drawn whole.
import { vue, suit } from './vue.js';

const rail = document.querySelector('[data-rail]');
if (rail && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const points = [...rail.querySelectorAll('.vi-point')];
  rail.dataset.suivi = '';
  let attente = false;
  const maj = () => {
    attente = false;
    const { haut, hauteur } = vue();
    const r = rail.getBoundingClientRect(), y0 = r.top + scrollY, mi = haut + hauteur / 2;
    rail.style.setProperty('--p', Math.min(1, Math.max(0, (mi - y0) / r.height)).toFixed(4));
    points.forEach(p => {
      const b = p.getBoundingClientRect();
      p.parentNode.classList.toggle('atteint', b.top + scrollY + b.height / 2 <= mi);
    });
  };
  const plus = () => { if (!attente) { attente = true; requestAnimationFrame(maj); } };
  addEventListener('scroll', plus, { passive: true });
  addEventListener('resize', plus);
  suit(plus);
  maj();
}
