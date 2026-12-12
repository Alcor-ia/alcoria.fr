// The drawing of the accompaniment (Accompagnement.jsx): its lines are drawn by the scroll and never rewind. Each
// [data-trace] gets --y (the pixels of it the scroll has passed) and --f (the same as a share of its height, or of
// the length its attribute gives); it is .vu once fully drawn, and a [data-point] once the line reaches it. Under
// reduced motion nothing is set and everything stays drawn (css/style.css).
for (const schema of matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : document.querySelectorAll('[data-schema]')) {
  const traces = [...schema.querySelectorAll('[data-trace]')], points = [...schema.querySelectorAll('[data-point]')];
  let tete = 0, demande = 0;
  const maj = () => {
    demande = 0;
    tete = Math.max(tete, scrollY + innerHeight * .5);
    for (const t of traces) {
      const r = t.getBoundingClientRect(), long = Number(t.dataset.trace) || r.height;
      const y = Math.min(long, Math.max(0, tete - r.top - scrollY));
      t.style.setProperty('--y', `${y.toFixed(1)}px`);
      t.style.setProperty('--f', long ? (y / long).toFixed(3) : 1);
      t.classList.toggle('vu', y >= long);
    }
    for (const p of points) p.classList.toggle('vu', tete >= p.getBoundingClientRect().top + scrollY);
  };
  const plus_tard = () => { demande ||= requestAnimationFrame(maj); };
  schema.classList.add('acc-anime');
  addEventListener('scroll', plus_tard, { passive: true });
  addEventListener('resize', plus_tard);
  maj();
}
