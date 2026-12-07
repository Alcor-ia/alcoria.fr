// The agent's anatomy on /agent-ia/ (AgentSchema.jsx), drawn over the text as js/frise.js draws the landing's
// steps: gold lines by hand from the four parts to the column, the column down to the person who validates and on
// to « C'est bon ». « Ce n'est pas bon » leaves the column on its own track, through « Il apprend », then climbs
// back up the side: into the first step, and to the memory. An arrow head on each line says which way it goes.
// With motion allowed, the lines draw themselves when the figure comes on screen, then a point runs the column, is
// refused, learns, climbs back while a second point carries the remark to the memory, runs the column again and
// ends on « C'est bon »; each step lights as the point reaches it. Pointing at the loop plays it again.
const racine = document.querySelector('[data-agent-schema]');
if (racine && 'ResizeObserver' in window && 'IntersectionObserver' in window) {
  const ns = 'http://www.w3.org/2000/svg';
  const el = (nom, attrs, parent) => {
    const e = document.createElementNS(ns, nom);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent?.append(e);
    return e;
  };
  const bruit = (s, g) => Math.sin(s * .0105 + g) * .55 + Math.sin(s * .027 + g * 2.7) * .3 + Math.sin(s * .071 + g * 5.1) * .15;
  const f = v => v.toFixed(1);
  const doux = p => (p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);

  const parts = [...racine.querySelectorAll('.agent-parts > li')];
  const tour = racine.querySelector('.agent-tour'), liste = racine.querySelector('.agent-pas');
  const pas = [...liste.children], valide = racine.querySelector('.agent-valide'), apprend = racine.querySelector('.agent-apprend');
  const oui = racine.querySelector('.agent-oui'), non = racine.querySelector('.agent-non');
  const marche = racine.querySelector('.agent-marche'), logoMemoire = parts.at(-1).querySelector('.agent-logos img');
  const cibles = [...parts, ...pas, valide, oui, non, apprend];

  const svg = el('svg', { class: 'agent-trace', 'aria-hidden': 'true' });
  const traits = el('g', {}, svg);
  // one arrow head under each part, one on the loop's way back up, one where the remark reaches the memory, one on the way out
  const fleches = [...parts, 'tour', 'memoire', 'oui'].map(() => el('path', { class: 'agent-fleche' }, svg));
  const [flecheTour, flecheMemoire, flecheOui] = fleches.slice(parts.length);
  const ronds = cibles.map((c, i) => el('path', { class: `agent-rond${i < parts.length ? ' agent-rond-part' : c === valide || c === apprend || c === oui || c === non ? ' agent-rond-valide' : ''}` }, svg));
  const point = el('circle', { class: 'agent-point', r: 5 }, svg), point2 = el('circle', { class: 'agent-point', r: 4 }, svg);
  let fils = {}, arrets = {}, lJ = 0, lD = 0, etat = 'attente', enVue = false;

  const droite = (pts, x2, y2) => {
    const [x1, y1] = pts.at(-1), k = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 3));
    for (let i = 1; i <= k; i++) pts.push([x1 + (x2 - x1) * i / k, y1 + (y2 - y1) * i / k]);
  };
  const arc = (pts, ox, oy, r, a0, a1) => {
    const k = Math.max(2, Math.round(Math.abs(a1 - a0) * r / 3));
    for (let i = 1; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]); }
  };
  // from the last point, leaving and arriving straight down
  const coule = (pts, x2, y2, t1 = .55, t2 = .7) => {
    const [x1, y1] = pts.at(-1), h = y2 - y1, k = Math.max(8, Math.round((Math.abs(x2 - x1) + Math.abs(h)) / 4));
    for (let i = 1; i <= k; i++) {
      const t = i / k, u = 1 - t;
      pts.push([u * u * u * x1 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x2, u * u * u * y1 + 3 * u * u * t * (y1 + h * t1) + 3 * u * t * t * (y2 - h * t2) + t * t * t * y2]);
    }
  };
  // the same line as a hand would draw it: it wanders between its anchors and comes back on each of them
  const aLaMain = (pts, ancres, amp, g) => {
    const long = [0];
    for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const la = [0, long.at(-1), ...ancres.map(([x, y]) => { let m = 0, dm = Infinity; pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < dm) { dm = d; m = i; } }); return long[m]; })];
    const main = pts.map((p, i) => {
      const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const u = Math.min(1, Math.min(...la.map(v => Math.abs(long[i] - v))) / 46), e = amp * bruit(long[i], g) * u * u * (3 - 2 * u);
      return [p[0] + (b[1] - a[1]) / l * e, p[1] - (b[0] - a[0]) / l * e];
    });
    return { main, long };
  };
  const ruban = ({ main, long }, g) => {
    const gauche = [], dr = [];
    main.forEach((p, i) => {
      const a = main[Math.max(i - 1, 0)], b = main[Math.min(i + 1, main.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = (2 + .7 * bruit(long[i] * 2.3, g)) / 2;
      gauche.push(`${f(p[0] + nx * w)} ${f(p[1] + ny * w)}`);
      dr.unshift(`${f(p[0] - nx * w)} ${f(p[1] - ny * w)}`);
    });
    return `M${gauche.join('L')}L${dr.join('L')}Z`;
  };
  const rond = (x, y, ray, g) => {
    const a0 = -2.2 + g * .4, k = 72, tourComplet = 2 * Math.PI + .35, c = [];
    for (let i = 0; i <= k; i++) {
      const a = a0 + tourComplet * i / k, rr = ray * (1 + .028 * Math.sin(2 * a + g) + .016 * Math.sin(3 * a + g * 2.1)) + (i / k - .5) * Math.min(1, ray / 12);
      c.push(`${f(x + rr * Math.cos(a))} ${f(y + rr * Math.sin(a))}`);
    }
    return `M${c.join('L')}`;
  };

  // an arrow head across the line c, its tip a little after the length s, turned the way the line goes
  const pointe = ({ main, long }, s) => {
    let i = long.findIndex(v => v >= s);
    if (i < 0) i = main.length - 1;
    const a = main[Math.max(i - 3, 0)], b = main[Math.min(i + 3, main.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [x, y] = main[i], tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
    const pt = (u, v) => `${f(x + tx * u - ty * v)} ${f(y + ty * u + tx * v)}`;
    return `M${pt(-5.5, -6.5)}L${pt(3.5, .4)}L${pt(-6.5, 6)}`;
  };

  const montrer = (nom, l) => { const p = fils[nom]; p.vu = l; p.el.style.strokeDashoffset = Math.max(0, p.total - l); };
  const toutMontrer = () => { for (const nom in fils) montrer(nom, fils[nom].total); };

  const dessiner = () => {
    const o = racine.getBoundingClientRect(), q = Math.PI / 2;
    const boite = e => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, l: r.width, h: r.height }; };
    const centre = e => { const b = boite(e); return [b.x + b.l / 2, b.y + b.h / 2]; };
    const n = parseFloat(getComputedStyle(tour).getPropertyValue('--n')), nb = parseFloat(getComputedStyle(tour).getPropertyValue('--nb')), t = boite(tour);
    const xs = boite(liste).x, rho = parseFloat(getComputedStyle(tour).getPropertyValue('--rho')), yh = t.y;
    const P = parts.map(p => centre(p.querySelector('.agent-noeud')));
    const N = pas.map(p => [xs, boite(p).y + n / 2]), V = [xs, boite(valide).y + n / 2];
    const bn = boite(non), ba = boite(apprend), X = [bn.x, bn.y + nb / 2], A = [ba.x, ba.y + n / 2], Y = [xs, boite(oui).y + nb / 2];
    const S = [xs, yh - 6], J = [xs, yh + rho], D = [xs, boite(valide).y + boite(valide).h + 4], E = [A[0], ba.y + ba.h + 12];

    const chemins = {};
    const enRang = Math.abs(P[0][1] - P.at(-1)[1]) < 4;
    if (enRang) P.forEach((p, i) => { const pts = [p]; coule(pts, ...S, .5, .72); chemins[`entree${i}`] = aLaMain(pts, [], 3.2, i * 2.3 + .4); });
    else {
      const pts = [P[0]];
      P.slice(1).forEach(p => droite(pts, ...p));
      const bas = boite(parts.at(-1)).y + boite(parts.at(-1)).h;
      droite(pts, P.at(-1)[0], bas);
      coule(pts, ...S, .6, .6);
      chemins.entree0 = aLaMain(pts, P, 2.4, .4);
      const total = chemins.entree0.long.at(-1), y0 = P[0][1];
      P.forEach((p, i) => fleches[i].setAttribute('d', pointe(chemins.entree0, i < P.length - 1 ? (p[1] + P[i + 1][1]) / 2 - y0 : (bas - y0 + total) / 2)));
    }
    if (enRang) P.forEach((p, i) => fleches[i].setAttribute('d', pointe(chemins[`entree${i}`], 38)));
    // « C'est bon » goes on straight down the column to the end
    const epine = [S]; droite(epine, ...Y);
    chemins.epine = aLaMain(epine, [J, ...N, V, D, Y], 2, 3.1);
    // « Ce n'est pas bon » leaves the column under the person, on its own track, through « Il apprend »
    const branche = [D]; coule(branche, ...X, .5, .5); droite(branche, ...A); droite(branche, ...E);
    chemins.non = aLaMain(branche, [X, A], 1.8, 4.4);
    // from there it climbs back: right, up the side, and left into the first step
    const m = boite(marche), r = Math.min(rho, 26);
    const xl = m.x + m.l - 8;
    const retour = [E];
    arc(retour, E[0] + r, E[1], r, Math.PI, Math.PI / 2); droite(retour, xl - r, E[1] + r);
    arc(retour, xl - r, E[1], r, Math.PI / 2, 0); droite(retour, xl, yh + r);
    arc(retour, xl - r, yh + r, r, 0, -Math.PI / 2); droite(retour, xs + rho, yh);
    arc(retour, xs + rho, yh + rho, rho, -Math.PI / 2, -Math.PI);
    chemins.retour = aLaMain(retour, [], 2.6, 5.7);
    // the remark climbs to the memory along the same side
    const lm = boite(logoMemoire), xm = lm.x + lm.l - 2, ym = lm.y + lm.h * .44;
    const xc = enRang ? Math.min(o.width - 5, Math.max(m.x + m.l + 22, xm + 66)) : xl;
    const memoire = [E];
    arc(memoire, E[0] + r, E[1], r, Math.PI, Math.PI / 2); droite(memoire, xc - r, E[1] + r);
    arc(memoire, xc - r, E[1], r, Math.PI / 2, 0); droite(memoire, xc, ym + r);
    arc(memoire, xc - r, ym + r, r, 0, -Math.PI / 2); droite(memoire, xm, ym);
    chemins.memoire = aLaMain(memoire, [], 2.4, 6.6);

    // each line under its own mask: a wide stroke along it, uncovered as the line is drawn
    traits.replaceChildren();
    fils = {};
    Object.entries(chemins).forEach(([nom, c], i) => {
      const masque = el('mask', { id: `agent-masque-${nom}`, maskUnits: 'userSpaceOnUse', x: -40, y: -40, width: o.width + 80, height: o.height + 80 }, traits);
      const p = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 14, d: `M${c.main.map(v => `${f(v[0])} ${f(v[1])}`).join('L')}` }, masque);
      el('path', { class: 'agent-trait', mask: `url(#agent-masque-${nom})`, d: ruban(c, 9 + i) }, traits);
      const total = p.getTotalLength();
      p.style.strokeDasharray = total;
      fils[nom] = { el: p, total, echelle: total / c.long.at(-1) };
    });
    svg.setAttribute('width', o.width); svg.setAttribute('height', o.height);
    const sur = p => (p[1] - S[1]) * fils.epine.echelle;
    const surNon = p => { const c = chemins.non; let k = 0, dm = Infinity; c.main.forEach((v, i) => { const d = Math.hypot(v[0] - p[0], v[1] - p[1]); if (d < dm) { dm = d; k = i; } }); return c.long[k] * fils.non.echelle; };
    arrets = { epine: [...pas.map((c, i) => [sur(N[i]), c, 420]), [sur(V), valide, 900], [fils.epine.total, oui, 600]], non: [[surNon(X), non, 700], [surNon(A), apprend, 520]] };
    lJ = sur(J); lD = sur(D);
    const haut = chemins.retour.main.reduce((k, v, i, a) => (Math.abs(v[1] - yh) < 3 && Math.abs(v[0] - (xl + xs) / 2) < Math.abs(a[k][0] - (xl + xs) / 2) ? i : k), 0);
    flecheTour.setAttribute('d', pointe(chemins.retour, chemins.retour.long[haut]));
    flecheMemoire.setAttribute('d', pointe(chemins.memoire, chemins.memoire.long.at(-1) - 4));
    flecheOui.setAttribute('d', pointe(chemins.epine, chemins.epine.long.at(-1) - nb / 2 - 4));
    [...P, ...N, V, Y, X, A].forEach(([x, y], i) => ronds[i].setAttribute('d', rond(x, y, i < P.length ? 6.5 : i === P.length + N.length + 1 || i === P.length + N.length + 2 ? nb / 2 - 1 : n / 2 - 1, i * 1.9 + .6)));
    if (etat !== 'attente') finir(); else for (const nom in fils) montrer(nom, 0);
  };

  const allumer = (c, actif) => {
    const i = cibles.indexOf(c);
    c.classList.add('vu'); ronds[i].classList.add('vu');
    pas.forEach((p, k) => { const a = p === c && actif; p.classList.toggle('actif', a); ronds[parts.length + k].classList.toggle('actif', a); });
  };
  const finir = () => {
    etat = 'fini';
    toutMontrer();
    cibles.forEach(c => allumer(c, false));
    fleches.forEach(e => e.classList.add('vu'));
    point.style.opacity = point2.style.opacity = 0;
  };

  // the point's run: down the column to the person, who says not yet; it leaves by « Ce n'est pas bon », learns,
  // climbs back while a second point carries the remark to the memory, runs the column again and ends on « C'est bon »
  const course = premier => {
    const { retour, memoire } = fils;
    const etapes = [['epine', 0, lD], ['non', 0, fils.non.total], ['retour', 0, retour.total], ['epine', lJ, fils.epine.total]];
    let k = 0, l = 0, pause = 0, avant = 0, vus = 0;
    etat = 'course';
    point.style.opacity = 1;
    const place = (pt, nom, v) => { const p = fils[nom].el.getPointAtLength(v); pt.setAttribute('cx', p.x); pt.setAttribute('cy', p.y); };
    const image = t => {
      if (etat !== 'course') return;
      const dt = Math.min(48, t - (avant || t)); avant = t;
      if (pause > 0) { pause -= dt; return requestAnimationFrame(image); }
      const [nom, de, a] = etapes[k], ici = arrets[nom] || [];
      l = Math.max(l, de) + dt * .3;
      while (vus < ici.length && ici[vus][0] < de) vus++;
      if (vus < ici.length && ici[vus][0] <= a && l >= ici[vus][0]) {
        const [v, c, duree] = ici[vus++];
        l = v; pause = duree; allumer(c, true);
      }
      const fin = l >= a;
      if (fin) l = a;
      if (premier) montrer(nom, Math.max(l, fils[nom].vu || 0));
      place(point, nom, l);
      if (nom === 'retour') {
        const v = memoire.total * l / retour.total;
        if (premier) montrer('memoire', v);
        place(point2, 'memoire', v);
        point2.style.opacity = fin ? 0 : 1;
        if (l > retour.total * .6) flecheTour.classList.add('vu');
        if (fin) flecheMemoire.classList.add('vu');
      }
      if (fin) {
        if (k === 3) flecheOui.classList.add('vu');
        if (++k === etapes.length) return finir();
        l = 0; vus = 0;
      }
      requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  };

  racine.prepend(svg);
  racine.classList.add('agent-main');
  const mouvement = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (mouvement) racine.classList.add('agent-anim'); else etat = 'fini';
  dessiner();
  let largeur = racine.clientWidth;
  new ResizeObserver(() => { if (etat === 'attente' || etat === 'fini' || racine.clientWidth !== largeur) { largeur = racine.clientWidth; dessiner(); } }).observe(racine);
  document.fonts?.ready.then(dessiner);

  if (mouvement) {
    // the lines from the parts first, then the run once the loop itself is on screen
    const entrees = () => {
      etat = 'entrees';
      let debut = 0;
      const noms = Object.keys(fils).filter(nom => nom.startsWith('entree'));
      const image = t => {
        if (etat !== 'entrees') return;
        debut ||= t;
        const p = Math.min(1, (t - debut) / (noms.length > 1 ? 1100 : 1700)), e = doux(p);
        noms.forEach(nom => montrer(nom, fils[nom].total * e));
        parts.forEach((c, i) => { if (e >= (noms.length > 1 ? i * .06 : i * .2)) allumer(c, false); });
        if (p < 1) return requestAnimationFrame(image);
        parts.forEach((_, i) => fleches[i].classList.add('vu'));
        etat = 'pret';
        if (enVue) course(true);
      };
      requestAnimationFrame(image);
    };
    new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); entrees(); } }, { rootMargin: '0px 0px -22% 0px' }).observe(racine);
    new IntersectionObserver((es, io) => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect(); enVue = true;
      if (etat === 'pret') course(true);
    }, { rootMargin: '0px 0px -30% 0px' }).observe(tour);
    const rejouer = () => { if (etat === 'fini') course(false); };
    tour.addEventListener('pointerenter', rejouer);
    tour.addEventListener('click', rejouer);
  }
}
