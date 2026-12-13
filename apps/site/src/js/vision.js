// The table of contents of /vision/ (Vision.jsx, css/pages/vision.css): its gold line follows the reading, a
// chapter's point turns gold when the chapter reaches mid-screen, and the line goes back up with the scroll.
// Without this script every point is gold.
import { vue, suit } from './vue.js';

const liste = document.querySelector('.p-vision .vi-sommaire ol');
if (liste && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const items = [...liste.children];
  const chapitres = items.map(li => document.getElementById(li.querySelector('a').hash.slice(1)));
  liste.dataset.suivi = '';
  let attente = false;
  const maj = () => {
    attente = false;
    const { haut, hauteur } = vue();
    const mi = haut + hauteur / 2;
    const tops = chapitres.map(c => c.getBoundingClientRect().top + scrollY);
    const fin = chapitres.at(-1).getBoundingClientRect().bottom + scrollY;
    let i = -1;
    tops.forEach((t, k) => { if (t <= mi) i = k; });
    items.forEach((li, k) => { li.classList.toggle('atteint', k <= i); li.classList.toggle('ici', k === i); });
    let p = 0;
    if (i >= 0) {
      const bas = i + 1 < tops.length ? tops[i + 1] : fin;
      p = (i + Math.min(1, (mi - tops[i]) / Math.max(1, bas - tops[i]))) / (items.length - 1);
    }
    liste.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
  };
  const plus = () => { if (!attente) { attente = true; requestAnimationFrame(maj); } };
  addEventListener('scroll', plus, { passive: true });
  addEventListener('resize', plus);
  suit(plus);
  maj();
}
