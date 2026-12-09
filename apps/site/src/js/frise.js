// every frise of the page (the landing's example, the six months of /suivi-ia/) gets its own hand-drawn line
if ('ResizeObserver' in window && 'IntersectionObserver' in window) document.querySelectorAll('.frise').forEach((frise, no) => {
  const etapes = [...frise.children];
  const large = matchMedia('(min-width: 1000px)');
  // a frise-pile reads from top to bottom on a phone: one step per row, the line runs down the numbers
  const pile = () => frise.classList.contains('frise-pile') && !large.matches;
  const ns = 'http://www.w3.org/2000/svg';
  const el = (nom, attrs, parent) => {
    const e = document.createElementNS(ns, nom);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent?.append(e);
    return e;
  };
  // the same wobble at every load: sines of the distance along the line, no random
  const bruit = (s, g) => Math.sin(s * .0105 + g) * .55 + Math.sin(s * .027 + g * 2.7) * .3 + Math.sin(s * .071 + g * 5.1) * .15;
  const f = v => v.toFixed(1);

  const svg = el('svg', { class: 'frise-trace', 'aria-hidden': 'true' });
  const masque = el('mask', { id: `frise-masque-${no}`, maskUnits: 'userSpaceOnUse' }, svg);
  const fil = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 18 }, masque);
  const trait = el('path', { class: 'frise-trait', mask: `url(#frise-masque-${no})` }, svg);
  const ronds = etapes.map(() => el('path', { class: 'frise-rond' }, svg));
  const point = el('circle', { class: 'frise-point', r: 5 }, svg);

  let total = 0, seuils = [], abscisses = [], part = 1, anime = false;

  // the ideal line: each row in turn, a rounded turn at the end of a row, a short tail after the last step
  const ideal = () => {
    const css = getComputedStyle(frise);
    const y = parseFloat(css.getPropertyValue('--y')), n = parseFloat(css.getPropertyValue('--n')), r = parseFloat(css.getPropertyValue('--r'));
    const rangs = [];
    etapes.forEach(e => { const g = rangs.at(-1); if (g && Math.abs(g[0].offsetTop - e.offsetTop) < 4) g.push(e); else rangs.push([e]); });
    const cx = e => e.offsetLeft + n / 2;
    const pts = [];
    if (pile()) {
      const centres = etapes.map(e => [cx(e), e.offsetTop + n / 2]);
      pts.push(centres[0]);
      centres.slice(1).forEach(([x, yy]) => { const [x1, y1] = pts.at(-1), k = Math.max(1, Math.round((yy - y1) / 3)); for (let i = 1; i <= k; i++) pts.push([x1 + (x - x1) * i / k, y1 + (yy - y1) * i / k]); });
      centres.fin = pts.length - 1;
      return { pts, centres, n };
    }
    const vers = (x2, y2) => {
      const [x1, y1] = pts.at(-1), d = Math.hypot(x2 - x1, y2 - y1), k = Math.max(1, Math.round(d / 3));
      for (let i = 1; i <= k; i++) pts.push([x1 + (x2 - x1) * i / k, y1 + (y2 - y1) * i / k]);
    };
    const arc = (ox, oy, ray, a0, a1) => {
      const k = Math.max(4, Math.round(Math.abs(a1 - a0) * ray / 3));
      for (let i = 1; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; pts.push([ox + ray * Math.cos(a), oy + ray * Math.sin(a)]); }
    };
    const xd = frise.clientWidth - 3, q = Math.PI / 2;
    const centres = [];
    rangs.forEach((rang, i) => {
      const yi = rang[0].offsetTop + y;
      rang.forEach(e => centres.push([cx(e), yi]));
      if (!i) pts.push([cx(rang[0]), yi]);
      const suivant = rangs[i + 1];
      if (!suivant) {
        const dernier = rang.at(-1), queue = Math.min(dernier.offsetWidth * .62, 230);
        vers(cx(dernier), yi);
        centres.fin = pts.length - 1;
        vers(cx(dernier) + queue, yi);
        return;
      }
      // every row reads from left to right: the line goes back under the row it leaves, then down into the next one
      const bas = Math.max(...rang.map(e => e.offsetTop + e.offsetHeight)), yj = suivant[0].offsetTop + y;
      const ym = (bas + suivant[0].offsetTop) / 2, xg = n / 2 - r - 16;
      const r1 = Math.min(r * 1.1, (ym - yi) / 2), r2 = Math.min(r * .84, (yj - ym) / 2);
      vers(xd - r1, yi); arc(xd - r1, yi + r1, r1, -q, 0); vers(xd, ym - r1); arc(xd - r1, ym - r1, r1, 0, q);
      vers(xg + r2, ym); arc(xg + r2, ym + r2, r2, -q, -2 * q); vers(xg, yj - r2); arc(xg + r2, yj - r2, r2, 2 * q, q);
    });
    return { pts, centres, n };
  };

  const ruban = (pts, i0, i1, epais) => {
    const g = [], d = [];
    for (let i = i0; i <= i1; i++) {
      const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = epais(i) / 2;
      g.push(`${f(pts[i][0] + nx * w)} ${f(pts[i][1] + ny * w)}`);
      d.unshift(`${f(pts[i][0] - nx * w)} ${f(pts[i][1] - ny * w)}`);
    }
    return `M${g.join('L')}L${d.join('L')}Z`;
  };

  const rond = (x, y, ray, g) => {
    const a0 = -2.2 + g * .4, k = 72, tour = 2 * Math.PI + .35, c = [];
    for (let i = 0; i <= k; i++) {
      const a = a0 + tour * i / k, rr = ray * (1 + .028 * Math.sin(2 * a + g) + .016 * Math.sin(3 * a + g * 2.1)) + (i / k - .5);
      c.push(`${f(x + rr * Math.cos(a))} ${f(y + rr * Math.sin(a))}`);
    }
    return `M${c.join('L')}`;
  };

  const avancer = l => {
    fil.style.strokeDashoffset = total - l;
    if (!anime) return;
    const p = fil.getPointAtLength(l);
    point.setAttribute('cx', p.x); point.setAttribute('cy', p.y);
    etapes.forEach((e, i) => { if (l >= seuils[i] - 1) { e.classList.add('vu'); ronds[i].classList.add('vu'); } });
  };

  const dessiner = () => {
    svg.style.display = 'none';
    const larg = frise.scrollWidth, haut = frise.scrollHeight;
    svg.style.display = '';
    const { pts, centres, n } = ideal();
    const long = [0];
    for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const noeuds = centres.map(([x, y]) => { let m = 0, dm = Infinity; pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < dm) { dm = d; m = i; } }); return m; });
    // the line wanders between the steps and comes back to the centre of each number
    const main = pts.map((p, i) => {
      const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
      const pres = Math.min(...noeuds.map(m => Math.abs(long[i] - long[m]))), u = Math.min(1, pres / 80), libre = u * u * (3 - 2 * u);
      const e = 2 * (Math.sin(long[i] * .0105 + 1.7) * .7 + Math.sin(long[i] * .027 + 4.6) * .3) * libre;
      return [p[0] - ty * e, p[1] + tx * e];
    });
    const fin = centres.fin, bout = long.at(-1) - long[fin];
    let d = ruban(main, 0, fin, i => 2 + .35 * bruit(long[i] * 1.2, 9));
    for (let i = fin + 3; i < main.length - 2;) {
      let j = i;
      while (j < main.length - 1 && long[j] - long[i] < 9) j++;
      d += ruban(main, i, j, k => (2 + .35 * bruit(long[k] * 1.2, 9)) * (1 - .75 * (long[k] - long[fin]) / bout));
      while (j < main.length - 1 && long[j] - long[i] < 19) j++;
      i = j;
    }
    svg.setAttribute('width', larg); svg.setAttribute('height', haut);
    svg.style.left = `${-etapes[0].offsetLeft}px`; svg.style.top = `${-etapes[0].offsetTop}px`;
    for (const [k, v] of [['x', -60], ['y', -60], ['width', larg + 120], ['height', haut + 120]]) masque.setAttribute(k, v);
    fil.setAttribute('d', `M${main.map(p => `${f(p[0])} ${f(p[1])}`).join('L')}`);
    trait.setAttribute('d', d);
    centres.forEach(([x, y], i) => ronds[i].setAttribute('d', rond(x, y, n / 2 - 1, i * 1.9 + .6)));
    total = fil.getTotalLength();
    const echelle = total / long.at(-1);
    seuils = noeuds.map(m => long[m] * echelle);
    abscisses = main.map((p, i) => [p[0], long[i] * echelle]);
    fil.style.strokeDasharray = total;
    avancer(total * part);
  };

  etapes[0].append(svg);
  frise.classList.add('frise-main');
  const mouvement = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (mouvement) { frise.classList.add('frise-anim'); part = 0; anime = true; }
  dessiner();
  const tailles = new ResizeObserver(dessiner);
  [frise, ...etapes].forEach(e => tailles.observe(e));
  document.fonts?.ready.then(dessiner);

  if (mouvement) {
    const finir = () => {
      if (!anime) return;
      part = 1; avancer(total); anime = false;
      setTimeout(() => frise.classList.remove('frise-anim'), 600);
    };
    large.addEventListener('change', finir);

    // the line is drawn as far as the reader has scrolled, and never goes back: down the page on a computer and
    // in a frise-pile, sideways in the row a phone scrolls
    const cible = () => {
      if (large.matches || pile()) {
        const r = frise.getBoundingClientRect(), h = innerHeight;
        if (scrollY + h >= document.documentElement.scrollHeight - 2) return total;
        return total * Math.min(1, Math.max(0, (h * .85 - r.top) / (h * .3 + r.height)));
      }
      if (frise.scrollLeft >= frise.scrollWidth - frise.clientWidth - 2) return total;
      const x = frise.scrollLeft + frise.clientWidth * .88;
      return (abscisses.find(a => a[0] >= x) || [0, total])[1];
    };
    let tourne = false;
    const pas = () => {
      if (!anime) return;
      const l0 = total * part, c = Math.max(cible(), l0);
      const l = c - l0 < .5 ? c : l0 + Math.max((c - l0) * .07, 1.2);
      if (l >= c && c < total) { tourne = false; part = c / total; avancer(c); return; }
      part = Math.min(1, l / total);
      avancer(total * part);
      if (part < 1) requestAnimationFrame(pas); else finir();
    };
    const lancer = () => { if (anime && !tourne) { tourne = true; requestAnimationFrame(pas); } };
    new IntersectionObserver((es, o) => {
      if (!es.some(e => e.isIntersecting)) return;
      o.disconnect();
      frise.addEventListener('scroll', lancer, { passive: true });
      addEventListener('scroll', lancer, { passive: true });
      lancer();
    }).observe(frise);
  }

  // on a phone the page scroll drives the row sideways while it stays pinned on screen
  const piste = document.createElement('div');
  piste.className = 'frise-piste';
  frise.before(piste);
  piste.append(frise);
  let epingle = false;
  const caler = () => {
    epingle = !large.matches && mouvement && !pile();
    frise.classList.toggle('frise-epinglee', epingle);
    if (!epingle) { piste.style.height = frise.style.top = ''; return; }
    const course = frise.scrollWidth - frise.clientWidth, h = frise.offsetHeight;
    piste.style.height = `${h + course}px`;
    frise.style.top = `${Math.max(76, (innerHeight - h) / 2)}px`;
    suivre();
  };
  const suivre = () => {
    if (!epingle) return;
    const course = frise.scrollWidth - frise.clientWidth;
    const fait = Math.min(course, Math.max(0, frise.getBoundingClientRect().top - piste.getBoundingClientRect().top));
    frise.scrollLeft = fait;
  };
  addEventListener('scroll', suivre, { passive: true });
  addEventListener('resize', caler);
  large.addEventListener('change', caler);
  new ResizeObserver(caler).observe(frise);
  caler();
});
