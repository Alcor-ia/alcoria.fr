// The tree of the landing (Accompagnement.jsx): its lines are drawn by the scroll and never rewind. Each step
// gets --f (how much of its segment is drawn) and each set of branches --q; a point turns gold (.vu) when the
// line reaches it. Under reduced motion nothing is set and the tree stays fully drawn (css/pages/accueil.css).
const borne = x => Math.min(1, Math.max(0, x));

for (const schema of matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : document.querySelectorAll('[data-schema]')) {
  const large = matchMedia('(min-width: 800px)');
  let tete = 0, demande = 0;
  const maj = () => {
    demande = 0;
    tete = Math.max(tete, scrollY + innerHeight * .6);
    const haut = e => e.getBoundingClientRect().top + scrollY;
    for (const pas of schema.children) {
      const trait = getComputedStyle(pas, '::before'), long = parseFloat(trait.height) || 0;
      const f = long ? borne((tete - haut(pas) - (parseFloat(trait.top) || 0)) / long) : 1;
      pas.style.setProperty('--f', f.toFixed(3));
      pas.classList.toggle('vu', large.matches ? f >= 1 : f > 0);
      const branches = pas.querySelector('ul[style]');
      if (!branches) continue;
      const q = borne((tete - haut(branches)) / 84);
      branches.style.setProperty('--q', q.toFixed(3));
      for (const b of branches.children) b.classList.toggle('vu', large.matches ? q >= 1 : tete >= haut(b) + 8);
    }
  };
  const plus_tard = () => { demande ||= requestAnimationFrame(maj); };
  schema.classList.add('p-accueil-anime');
  addEventListener('scroll', plus_tard, { passive: true });
  addEventListener('resize', plus_tard);
  maj();
}
