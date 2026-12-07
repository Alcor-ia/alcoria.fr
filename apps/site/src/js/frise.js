const frise = document.querySelector('.frise');
if (frise && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const etapes = [...frise.children];
  const large = matchMedia('(min-width: 1000px)');
  let fini = false;
  const finir = delai => {
    if (fini) return;
    fini = true;
    etapes.forEach(e => e.classList.add('vu'));
    setTimeout(() => { frise.classList.remove('frise-anim'); frise.querySelector('.frise-trace')?.remove(); }, delai);
  };

  // the gold stroke follows the CSS rail: first row, the turn on the right, second row back to the last step
  const tracer = () => {
    const css = getComputedStyle(frise);
    const y = parseFloat(css.getPropertyValue('--y')), n = parseFloat(css.getPropertyValue('--n')) / 2;
    const r = parseFloat(css.getPropertyValue('--r')) - 1, xd = frise.clientWidth - 1;
    const x = e => e.offsetLeft + n;
    const retour = etapes.filter(e => e.offsetTop > etapes[0].offsetTop);
    const y1 = etapes[0].offsetTop + y, y2 = retour[0].offsetTop + y;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'), ligne = document.createElementNS(ns, 'path'), point = document.createElementNS(ns, 'circle');
    svg.setAttribute('class', 'frise-trace'); svg.setAttribute('aria-hidden', 'true');
    ligne.setAttribute('d', `M${x(etapes[0])} ${y1}H${xd - r}A${r} ${r} 0 0 1 ${xd} ${y1 + r}V${y2 - r}A${r} ${r} 0 0 1 ${xd - r} ${y2}H${x(etapes.at(-1))}`);
    ligne.setAttribute('fill', 'none'); ligne.setAttribute('stroke', css.getPropertyValue('--or')); ligne.setAttribute('stroke-width', '2');
    point.setAttribute('r', '5'); point.setAttribute('fill', css.getPropertyValue('--or'));
    svg.append(ligne, point); frise.append(svg);
    const total = ligne.getTotalLength();
    const seuils = etapes.map(e => retour.includes(e) ? total - (x(e) - x(etapes.at(-1))) : x(e) - x(etapes[0]));
    ligne.style.strokeDasharray = total;
    const duree = 3600, debut = performance.now();
    const pas = t => {
      if (fini) return;
      const p = Math.min(1, (t - debut) / duree);
      const l = total * (p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
      ligne.style.strokeDashoffset = total - l;
      const { x: px, y: py } = ligne.getPointAtLength(l);
      point.setAttribute('cx', px); point.setAttribute('cy', py);
      etapes.forEach((e, i) => { if (l >= seuils[i] - 1) e.classList.add('vu'); });
      if (p < 1) requestAnimationFrame(pas); else finir(700);
    };
    requestAnimationFrame(pas);
  };

  frise.classList.add('frise-anim');
  large.addEventListener('change', () => finir(0));
  if (large.matches) {
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); tracer(); } }, { threshold: .3 }).observe(frise);
  } else {
    const o = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('vu'); o.unobserve(e.target);
      if (etapes.every(el => el.classList.contains('vu'))) finir(800);
    }), { threshold: .6 });
    etapes.forEach(e => o.observe(e));
  }
}
