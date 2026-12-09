// Every frise of the page (app/Frise.jsx) gets its gold line, drawn as far as the reader has scrolled. The line
// is a set of strokes: the main one through the numbered steps, the branches that leave it in a fork, the loop that
// comes back to an earlier step. Every point of a stroke has its moment: where the scroll must be for the line to
// reach it. A stroke only ever grows: scrolling down goes on drawing a stroke that climbs back up the page.
if ('ResizeObserver' in window && 'IntersectionObserver' in window) document.querySelectorAll('.frise').forEach((frise, no) => {
  const enfants = [...frise.children];
  const voies = enfants.find(e => e.matches('.frise-voies'));
  const suite = voies?.querySelector('.frise-suite');
  const estEtape = e => !e.matches('.frise-voies, .frise-sortie');
  const avant = enfants.filter(estEtape);
  const etapes = [...avant, ...[...suite?.children || []].filter(estEtape)];
  const sortie = [...enfants, ...suite?.children || []].find(e => e.matches('.frise-sortie'));
  const branches = [...voies?.querySelectorAll('.frise-branche') || []].map(b => ({
    titre: b.querySelector('.frise-voie-titre'),
    rameau: [...b.querySelectorAll('.frise-rameau > li:not(.frise-sortie)')],
    sortie: b.querySelector('.frise-sortie'),
  }));
  const titreSuite = suite?.parentNode.querySelector('.frise-voie-titre');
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
      masque, noeuds: [], total: 0, moments: [[0, 0]], ronds: [],
      fil: el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 18 }, masque),
      ruban: el('path', { class: 'frise-trait', mask: `url(#frise-masque-${no}-${nom})` }, svg),
      fleche: fleche ? el('path', { class: 'frise-fleche' }, svg) : null,
    };
  };
  const traits = { tronc: trait('tronc', sortie) };
  branches.forEach((b, i) => { traits[`branche${i}`] = trait(`branche${i}`, b.sortie); });
  if (boucle) traits.boucle = trait('boucle', true);
  const point = el('circle', { class: 'frise-point', r: 5 }, svg);

  let s0 = 0, s1 = 0, fin = { l: 0, y: 0 }, abscisses = [], part = 1, anime = false;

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
  // a line that runs down leans over to another column and runs down again
  const courbe = (pts, x2, y2) => {
    const [x1, y1] = pts.at(-1), t = (y2 - y1) * .6, k = Math.max(8, Math.round(Math.hypot(x2 - x1, y2 - y1) / 3));
    for (let i = 1; i <= k; i++) {
      const u = i / k, v = 1 - u;
      pts.push([v * v * (v + 3 * u) * x1 + u * u * (u + 3 * v) * x2, v * v * v * y1 + 3 * v * v * u * (y1 + t) + 3 * v * u * u * (y2 - t) + u * u * u * y2]);
    }
  };
  // a line that runs down turns right and stops in front of the link of a way out
  const coude = (pts, li) => {
    const a = li.querySelector('a').getClientRects()[0], p = place(li), [x, y] = pts.at(-1);
    const ys = p.y + a.top - li.getBoundingClientRect().top + a.height / 2, r = Math.max(2, Math.min(10, (ys - y) / 2));
    vers(pts, x, ys - r); arc(pts, x + r, ys - r, r, 2 * q, q); vers(pts, x + 26, ys);
  };

  // the ideal strokes: { pts, noeuds: [{ p: [x, y], li, petit }], fin: the last point drawn as a full line }
  const ideal = () => {
    const css = getComputedStyle(frise);
    const y = parseFloat(css.getPropertyValue('--y')), n = parseFloat(css.getPropertyValue('--n')), r = parseFloat(css.getPropertyValue('--r'));
    const places = new Map([...etapes, sortie].filter(Boolean).map(e => [e, place(e)]));
    const cx = e => places.get(e).x + n / 2;
    const pts = [], centres = [];
    const tronc = { pts, noeuds: [] }, traces = { tronc };
    if (vertical()) {
      etapes.forEach(e => centres.push([cx(e), places.get(e).y + n / 2]));
      pts.push(centres[0]);
      centres.slice(1, avant.length).forEach(c => vers(pts, ...c));
      tronc.noeuds = centres.map((p, i) => ({ p, li: etapes[i] }));
      if (voies) {
        // the fork: under the last step before the choice, each arm leans over to the head of its column
        const tete = (titre, premier) => {
          if (!titre) return premier;
          const p = place(titre), h = Math.min(p.h, parseFloat(getComputedStyle(titre).lineHeight) || p.h);
          return [place(titre.parentNode).x + n / 2, p.y + h / 2];
        };
        const S = centres[avant.length - 1], bas = places.get(avant.at(-1)).y + places.get(avant.at(-1)).h;
        const A = suite ? tete(titreSuite, centres[avant.length]) : null;
        const bras = branches.map(b => {
          const pas = b.rameau.map(li => { const p = place(li); return [p.x + n / 2, p.y + 11]; });
          return { ...b, pas, B: tete(b.titre, pas[0]) };
        });
        const haut = Math.min(...[A, ...bras.map(b => b.B)].filter(Boolean).map(p => p[1]));
        const bascule = Math.max(Math.min(bas, haut - 20), haut - 110), chute = haut - bascule;
        vers(pts, S[0], bascule);
        if (A) {
          courbe(pts, ...A);
          if (titreSuite) tronc.noeuds.splice(avant.length, 0, { p: A, li: titreSuite, petit: true });
          centres.slice(avant.length).forEach(c => vers(pts, ...c));
        }
        bras.forEach(({ titre, rameau, sortie: issue, pas, B }, i) => {
          const b = [[S[0], bascule]];
          vers(b, S[0], B[1] - chute);
          courbe(b, ...B);
          pas.forEach(c => vers(b, ...c));
          if (issue) coude(b, issue);
          traces[`branche${i}`] = { pts: b, fin: b.length - 1, noeuds: [{ p: B, li: titre, petit: true }, ...pas.map((p, k) => ({ p, li: rameau[k], petit: true }))] };
        });
      }
      if (sortie) coude(pts, sortie);
      tronc.fin = pts.length - 1;
    } else {
      const rangs = [];
      [...places.keys()].forEach(e => { const g = rangs.at(-1); if (g && Math.abs(places.get(g[0]).y - places.get(e).y) < 4) g.push(e); else rangs.push([e]); });
      const xd = frise.clientWidth - 3;
      rangs.forEach((rang, i) => {
        const yi = places.get(rang[0]).y + y;
        rang.forEach(e => { if (e !== sortie) { centres.push([cx(e), yi]); tronc.noeuds.push({ p: centres.at(-1), li: e }); } });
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
    if (boucle) {
      const D = centres[boucle[0]], V = centres[boucle[1]], gx = D[0] - n / 2 - 16, ray = 10;
      const b = [D];
      vers(b, gx + ray, D[1]); arc(b, gx + ray, D[1] - ray, ray, q, 2 * q); vers(b, gx, V[1] + ray); arc(b, gx + ray, V[1] + ray, ray, 2 * q, 3 * q); vers(b, V[0] - n / 2 - 3, V[1]);
      traces.boucle = { pts: b, noeuds: [], fin: b.length - 1 };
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

  const longueur = (t, s) => {
    const m = t.moments;
    if (s <= m[0][0]) return 0;
    for (let i = 1; i < m.length; i++) if (s < m[i][0]) return m[i - 1][1] + (m[i][1] - m[i - 1][1]) * (s - m[i - 1][0]) / (m[i][0] - m[i - 1][0]);
    return t.total;
  };
  const avancer = s => {
    for (const t of Object.values(traits)) {
      const lt = longueur(t, s);
      t.fil.style.strokeDashoffset = t.total - lt;
      if (!anime) continue;
      t.noeuds.forEach(nd => { if (lt >= nd.seuil - 1) { nd.li.classList.add('vu'); nd.rond.classList.add('vu'); } });
      if (lt >= t.total - 1) t.fleche?.classList.add('vu');
    }
    if (!anime) return;
    const tr = traits.tronc, p = tr.fil.getPointAtLength(longueur(tr, s));
    point.setAttribute('cx', p.x); point.setAttribute('cy', p.y);
  };

  const dessiner = () => {
    svg.style.display = 'none';
    const larg = frise.scrollWidth, haut = frise.scrollHeight;
    svg.style.display = '';
    const { traces, n } = ideal();
    svg.setAttribute('width', larg); svg.setAttribute('height', haut);
    svg.style.left = `${-etapes[0].offsetLeft}px`; svg.style.top = `${-etapes[0].offsetTop}px`;
    const debout = vertical();
    Object.entries(traces).forEach(([nom, { pts, noeuds, fin: bout1 }], no) => {
      const t = traits[nom], long = [0];
      for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const proche = ([x, y]) => { let m = 0, dm = Infinity; pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < dm) { dm = d; m = i; } }); return m; };
      const index = noeuds.map(nd => proche(nd.p)), ancres = [0, bout1, ...index];
      // barely hand-drawn: the line strays by a pixel between its anchors and comes back on each of them
      const main = pts.map((p, i) => {
        const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const pres = Math.min(...ancres.map(m => Math.abs(long[i] - long[m]))), u = Math.min(1, pres / 80);
        const e = bruit(long[i], 1.7 + no * 2.3) * u * u * (3 - 2 * u);
        return [p[0] - (b[1] - a[1]) / l * e, p[1] + (b[0] - a[0]) / l * e];
      });
      const epais = i => 2 + .25 * bruit(long[i] * 1.2, 9 + no);
      let d = ruban(main, 0, bout1, epais);
      // after the last step of a row that leads nowhere, the line fades out in dashes
      const bout = long.at(-1) - long[bout1];
      for (let i = bout1 + 3; i < main.length - 2;) {
        let j = i;
        while (j < main.length - 1 && long[j] - long[i] < 9) j++;
        d += ruban(main, i, j, k => epais(k) * (1 - .75 * (long[k] - long[bout1]) / bout));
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
      while (t.ronds.length < noeuds.length) t.ronds.push(el('path', {}, svg));
      t.noeuds = noeuds.map((nd, i) => {
        t.ronds[i].setAttribute('class', `frise-rond${nd.petit ? ' frise-pastille' : ''}${t.ronds[i].classList.contains('vu') ? ' vu' : ''}`);
        t.ronds[i].setAttribute('d', rond(...nd.p, nd.petit ? 6.5 : n / 2 - 1, i * 1.9 + .6 + no));
        return { seuil: long[index[i]] * echelle, li: nd.li, rond: t.ronds[i] };
      });
      // standing, a point is due when the scroll reaches its height, and a little later when the line runs level
      // or climbs; lying down, it is due at its distance along the line
      let m = pts[0][1];
      t.moments = pts.map((p, i) => {
        if (i) m = Math.max(p[1], m + (p[1] > pts[i - 1][1] ? 0 : .35 * (long[i] - long[i - 1])));
        return [debout ? m : long[i] * echelle, long[i] * echelle];
      });
      if (nom === 'tronc') {
        abscisses = main.map((p, i) => [p[0], p[1], long[i] * echelle]);
        fin = { l: long[bout1] * echelle, y: pts[bout1][1] };
      }
    });
    const bornes = Object.values(traits).map(t => t.moments);
    s0 = Math.min(...bornes.map(m => m[0][0])); s1 = Math.max(...bornes.map(m => m.at(-1)[0]));
    avancer(s0 + (s1 - s0) * part);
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
      part = 1; avancer(s1); anime = false;
      setTimeout(() => frise.classList.remove('frise-anim'), 600);
    };
    large.addEventListener('change', finir);

    // the line is drawn as far as the reader has scrolled, and never goes back. Standing, it reaches a step just
    // before that step comes to the middle of the screen; lying down on a computer, it reaches the last step just
    // before the row of that step does. In the row a phone scrolls sideways, it follows the right edge.
    const cible = () => {
      if (large.matches || vertical()) {
        const haut = frise.getBoundingClientRect().top + frise.clientTop, h = innerHeight;
        if (scrollY + h >= document.documentElement.scrollHeight - 2) return s1;
        if (vertical()) return h * .64 - haut;
        return fin.l * Math.max(0, (h * .9 - haut) / (h * .32 + fin.y));
      }
      if (frise.scrollLeft >= frise.scrollWidth - frise.clientWidth - 2) return s1;
      const x = frise.scrollLeft + frise.clientWidth * .88;
      return (abscisses.find(a => a[0] >= x) || [0, 0, s1])[2];
    };
    let tourne = false;
    const pas = () => {
      if (!anime) return;
      const etendue = s1 - s0 || 1, a = s0 + etendue * part, c = Math.min(s1, Math.max(cible(), a));
      const s = c - a < .5 ? c : a + Math.max((c - a) * .1, 1.2);
      part = Math.min(1, (s - s0) / etendue);
      avancer(s0 + etendue * part);
      if (s >= c && c < s1) { tourne = false; return; }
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
