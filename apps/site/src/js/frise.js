// Every frise of the page (app/Frise.jsx) gets its gold line, drawn as far as the reader has scrolled. The line
// is a set of strokes: the main one through the numbered steps, the branch that leaves a step, the loop that
// comes back to an earlier one. Each stroke starts when the main one reaches its origin and only ever grows:
// scrolling down goes on drawing a stroke that climbs back up the page.
if ('ResizeObserver' in window && 'IntersectionObserver' in window) document.querySelectorAll('.frise').forEach((frise, no) => {
  const enfants = [...frise.children];
  const etapes = enfants.filter(e => !e.matches('.frise-branche, .frise-sortie'));
  const sortie = enfants.find(e => e.matches('.frise-sortie'));
  const branche = enfants.find(e => e.matches('.frise-branche'));
  const rameau = branche ? [...branche.querySelectorAll('.frise-rameau > li:not(.frise-sortie)')] : [];
  const sortieBranche = branche?.querySelector('.frise-sortie');
  const boucle = frise.dataset.boucle?.split(' ').map(Number);
  const arbre = frise.classList.contains('frise-arbre');
  const large = matchMedia('(min-width: 1000px)');
  // a frise-pile reads from top to bottom on a phone, a frise-arbre on every screen: the line runs down the numbers
  const vertical = () => arbre || (frise.classList.contains('frise-pile') && !large.matches);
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
  const q = Math.PI / 2;

  const svg = el('svg', { class: 'frise-trace', 'aria-hidden': 'true' });
  const trait = (nom, fleche) => {
    const masque = el('mask', { id: `frise-masque-${no}-${nom}`, maskUnits: 'userSpaceOnUse' }, svg);
    return {
      masque, noeuds: [], total: 0, debut: 0,
      fil: el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 18 }, masque),
      ruban: el('path', { class: 'frise-trait', mask: `url(#frise-masque-${no}-${nom})` }, svg),
      fleche: fleche ? el('path', { class: 'frise-fleche' }, svg) : null,
    };
  };
  const traits = { tronc: trait('tronc', sortie) };
  if (branche) traits.branche = trait('branche', sortieBranche);
  if (boucle) traits.boucle = trait('boucle', true);
  const ronds = etapes.map(() => el('path', { class: 'frise-rond' }, svg));
  const pastilles = rameau.map(() => el('path', { class: 'frise-rond frise-pastille' }, svg));
  const point = el('circle', { class: 'frise-point', r: 5 }, svg);

  let total = 0, abscisses = [], part = 1, anime = false;

  const place = e => {
    const a = e.getBoundingClientRect(), b = frise.getBoundingClientRect();
    return { x: a.left - b.left + frise.scrollLeft - frise.clientLeft, y: a.top - b.top + frise.scrollTop - frise.clientTop, l: a.width, h: a.height };
  };
  const vers = (pts, x2, y2) => {
    const [x1, y1] = pts.at(-1), k = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 3));
    for (let i = 1; i <= k; i++) pts.push([x1 + (x2 - x1) * i / k, y1 + (y2 - y1) * i / k]);
  };
  const arc = (pts, ox, oy, ray, a0, a1) => {
    const k = Math.max(4, Math.round(Math.abs(a1 - a0) * ray / 3));
    for (let i = 1; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; pts.push([ox + ray * Math.cos(a), oy + ray * Math.sin(a)]); }
  };
  // a line that runs down turns right and stops in front of the link of a way out
  const coude = (pts, li) => {
    const a = li.querySelector('a').getClientRects()[0], p = place(li), [x, y] = pts.at(-1);
    const ys = p.y + a.top - li.getBoundingClientRect().top + a.height / 2, r = Math.max(2, Math.min(10, (ys - y) / 2));
    vers(pts, x, ys - r); arc(pts, x + r, ys - r, r, 2 * q, q); vers(pts, x + 26, ys);
  };

  // the ideal strokes: { pts, noeuds: [[x, y]], fin: the last point drawn as a full line, origine: where it leaves the main one }
  const ideal = () => {
    const css = getComputedStyle(frise);
    const y = parseFloat(css.getPropertyValue('--y')), n = parseFloat(css.getPropertyValue('--n')), r = parseFloat(css.getPropertyValue('--r'));
    const places = new Map([...etapes, sortie].filter(Boolean).map(e => [e, place(e)]));
    const cx = e => places.get(e).x + n / 2;
    const pts = [], centres = [];
    const tronc = { pts, noeuds: centres };
    if (vertical()) {
      etapes.forEach(e => centres.push([cx(e), places.get(e).y + n / 2]));
      pts.push(centres[0]);
      centres.slice(1).forEach(c => vers(pts, ...c));
      if (sortie) coude(pts, sortie);
      tronc.fin = pts.length - 1;
    } else {
      const rangs = [];
      [...places.keys()].forEach(e => { const g = rangs.at(-1); if (g && Math.abs(places.get(g[0]).y - places.get(e).y) < 4) g.push(e); else rangs.push([e]); });
      const xd = frise.clientWidth - 3;
      rangs.forEach((rang, i) => {
        const yi = places.get(rang[0]).y + y;
        rang.forEach(e => { if (e !== sortie) centres.push([cx(e), yi]); });
        if (!i) pts.push([cx(rang[0]), yi]);
        const suivant = rangs[i + 1];
        if (!suivant) {
          const dernier = rang.at(-1), p = places.get(dernier);
          if (dernier === sortie) { vers(pts, p.x + 30, yi); tronc.fin = pts.length - 1; return; }
          vers(pts, cx(dernier), yi);
          tronc.fin = pts.length - 1;
          vers(pts, cx(dernier) + Math.min(p.l * .62, 230), yi);
          return;
        }
        // every row reads from left to right: the line goes back under the row it leaves, then down into the next one
        const bas = Math.max(...rang.map(e => places.get(e).y + places.get(e).h)), haut = places.get(suivant[0]).y, yj = haut + y;
        const ym = (bas + haut) / 2, xg = n / 2 - r - 16;
        const r1 = Math.min(r * 1.1, (ym - yi) / 2), r2 = Math.min(r * .84, (yj - ym) / 2);
        vers(pts, xd - r1, yi); arc(pts, xd - r1, yi + r1, r1, -q, 0); vers(pts, xd, ym - r1); arc(pts, xd - r1, ym - r1, r1, 0, q);
        vers(pts, xg + r2, ym); arc(pts, xg + r2, ym + r2, r2, -q, -2 * q); vers(pts, xg, yj - r2); arc(pts, xg + r2, yj - r2, r2, 2 * q, q);
      });
    }
    const traces = { tronc };
    if (branche) {
      const S = centres[+branche.dataset.de], haut = place(branche), ray = 14;
      const rail = getComputedStyle(branche).getPropertyValue('--rail').trim() === '1';
      const pas = rameau.map(li => { const p = place(li); return [p.x + 9, p.y + (rail ? 9 : 11)]; });
      // the stroke starts where it leaves the main one, further down, so the two never run over each other
      const yf = rail && pas.length ? pas[0][1] : haut.y - 20, suite = +branche.dataset.de < etapes.length - 1 || sortie;
      const b = [suite ? [S[0], yf - ray] : S];
      vers(b, S[0], yf - ray); arc(b, S[0] + ray, yf - ray, ray, 2 * q, q);
      const trace = { pts: b, noeuds: pas, origine: b[0] };
      if (rail) {
        // the line runs to the right through the steps of the branch, to the arrow of its way out
        pas.forEach(c => vers(b, ...c));
        if (sortieBranche) {
          const a = sortieBranche.querySelector('a').getBoundingClientRect(), f = frise.getBoundingClientRect();
          vers(b, a.left - f.left - frise.clientLeft - 12, yf);
          trace.fin = b.length - 1;
        } else {
          trace.fin = b.length - 1;
          const p = place(rameau.at(-1));
          vers(b, b.at(-1)[0] + Math.min(p.l * .62, 230), yf);
        }
      } else {
        const bx = pas.length ? pas[0][0] : haut.x + 9, r2 = Math.max(2, Math.min(ray, (bx - S[0] - ray) / 2));
        vers(b, bx - r2, yf); arc(b, bx - r2, yf + r2, r2, -q, 0);
        pas.forEach(c => vers(b, ...c));
        if (sortieBranche) coude(b, sortieBranche);
        trace.fin = b.length - 1;
      }
      traces.branche = trace;
    }
    if (boucle) {
      const D = centres[boucle[0]], V = centres[boucle[1]], gx = D[0] - n / 2 - 16, ray = 10;
      const b = [D];
      vers(b, gx + ray, D[1]); arc(b, gx + ray, D[1] - ray, ray, q, 2 * q); vers(b, gx, V[1] + ray); arc(b, gx + ray, V[1] + ray, ray, 2 * q, 3 * q); vers(b, V[0] - n / 2 - 3, V[1]);
      traces.boucle = { pts: b, noeuds: [], fin: b.length - 1, origine: D };
    }
    return { traces, n };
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
      const a = a0 + tour * i / k, rr = ray * (1 + .028 * Math.sin(2 * a + g) + .016 * Math.sin(3 * a + g * 2.1)) + (i / k - .5) * Math.min(1, ray / 12);
      c.push(`${f(x + rr * Math.cos(a))} ${f(y + rr * Math.sin(a))}`);
    }
    return `M${c.join('L')}`;
  };

  // an arrow head at the end of a line, turned the way the line goes
  const pointe = main => {
    const i = main.length - 1, a = main[Math.max(i - 3, 0)], [x, y] = main[i], l = Math.hypot(x - a[0], y - a[1]) || 1;
    const tx = (x - a[0]) / l, ty = (y - a[1]) / l, pt = (u, v) => `${f(x + tx * u - ty * v)} ${f(y + ty * u + tx * v)}`;
    return `M${pt(-7, -6.5)}L${pt(2, 0)}L${pt(-7, 6.5)}`;
  };

  const avancer = l => {
    for (const t of Object.values(traits)) {
      const lt = Math.min(t.total, Math.max(0, l - t.debut));
      t.fil.style.strokeDashoffset = t.total - lt;
      if (!anime) continue;
      t.noeuds.forEach(nd => { if (lt >= nd.seuil - 1) { nd.li.classList.add('vu'); nd.rond.classList.add('vu'); } });
      if (lt >= t.total - 1) t.fleche?.classList.add('vu');
    }
    if (!anime) return;
    const tr = traits.tronc, p = tr.fil.getPointAtLength(Math.min(l, tr.total));
    point.setAttribute('cx', p.x); point.setAttribute('cy', p.y);
  };

  const dessiner = () => {
    svg.style.display = 'none';
    const larg = frise.scrollWidth, haut = frise.scrollHeight;
    svg.style.display = '';
    const { traces, n } = ideal();
    svg.setAttribute('width', larg); svg.setAttribute('height', haut);
    svg.style.left = `${-etapes[0].offsetLeft}px`; svg.style.top = `${-etapes[0].offsetTop}px`;
    Object.entries(traces).forEach(([nom, { pts, noeuds, fin, origine }], no) => {
      const t = traits[nom], long = [0];
      for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const proche = ([x, y]) => { let m = 0, dm = Infinity; pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < dm) { dm = d; m = i; } }); return m; };
      const index = noeuds.map(proche), ancres = [0, fin, ...index];
      // barely hand-drawn: the line strays by a pixel between its anchors and comes back on each of them
      const main = pts.map((p, i) => {
        const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const pres = Math.min(...ancres.map(m => Math.abs(long[i] - long[m]))), u = Math.min(1, pres / 80);
        const e = bruit(long[i], 1.7 + no * 2.3) * u * u * (3 - 2 * u);
        return [p[0] - (b[1] - a[1]) / l * e, p[1] + (b[0] - a[0]) / l * e];
      });
      const epais = i => 2 + .25 * bruit(long[i] * 1.2, 9 + no);
      let d = ruban(main, 0, fin, epais);
      // after the last step of a row that leads nowhere, the line fades out in dashes
      const bout = long.at(-1) - long[fin];
      for (let i = fin + 3; i < main.length - 2;) {
        let j = i;
        while (j < main.length - 1 && long[j] - long[i] < 9) j++;
        d += ruban(main, i, j, k => epais(k) * (1 - .75 * (long[k] - long[fin]) / bout));
        while (j < main.length - 1 && long[j] - long[i] < 19) j++;
        i = j;
      }
      for (const [k, v] of [['x', -60], ['y', -60], ['width', larg + 120], ['height', haut + 120]]) t.masque.setAttribute(k, v);
      t.fil.setAttribute('d', `M${main.map(p => `${f(p[0])} ${f(p[1])}`).join('L')}`);
      t.ruban.setAttribute('d', d);
      t.fleche?.setAttribute('d', pointe(main));
      t.total = t.fil.getTotalLength();
      t.fil.style.strokeDasharray = t.total;
      const echelle = t.total / long.at(-1);
      const lis = nom === 'tronc' ? etapes : rameau, cercles = nom === 'tronc' ? ronds : pastilles;
      t.noeuds = index.map((m, i) => ({ seuil: long[m] * echelle, li: lis[i], rond: cercles[i] }));
      noeuds.forEach(([x, y], i) => cercles[i].setAttribute('d', rond(x, y, nom === 'tronc' ? n / 2 - 1 : 6.5, i * 1.9 + .6 + no)));
      t.origine = origine;
      if (nom === 'tronc') abscisses = main.map((p, i) => [p[0], p[1], long[i] * echelle]);
    });
    for (const t of Object.values(traits)) {
      if (!t.origine) { t.debut = 0; continue; }
      let m = abscisses[0], dm = Infinity;
      for (const a of abscisses) { const d = Math.hypot(a[0] - t.origine[0], a[1] - t.origine[1]); if (d < dm) { dm = d; m = a; } }
      t.debut = m[2];
    }
    total = Math.max(...Object.values(traits).map(t => t.debut + t.total));
    avancer(total * part);
  };

  etapes[0].append(svg);
  frise.classList.add('frise-main');
  const mouvement = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (mouvement) { frise.classList.add('frise-anim'); part = 0; anime = true; }
  dessiner();
  const tailles = new ResizeObserver(dessiner);
  [frise, ...frise.querySelectorAll('li')].forEach(e => tailles.observe(e));
  document.fonts?.ready.then(dessiner);

  if (mouvement) {
    const finir = () => {
      if (!anime) return;
      part = 1; avancer(total); anime = false;
      setTimeout(() => frise.classList.remove('frise-anim'), 600);
    };
    large.addEventListener('change', finir);

    // the line is drawn as far as the reader has scrolled, and never goes back: down the page on a computer and
    // in a frise that stacks, sideways in the row a phone scrolls
    const cible = () => {
      if (large.matches || vertical()) {
        const r = frise.getBoundingClientRect(), h = innerHeight;
        if (scrollY + h >= document.documentElement.scrollHeight - 2) return total;
        return total * Math.min(1, Math.max(0, (h * .85 - r.top) / (h * .3 + r.height)));
      }
      if (frise.scrollLeft >= frise.scrollWidth - frise.clientWidth - 2) return total;
      const x = frise.scrollLeft + frise.clientWidth * .88;
      return (abscisses.find(a => a[0] >= x) || [0, 0, total])[2];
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
    epingle = !large.matches && mouvement && !vertical();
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
