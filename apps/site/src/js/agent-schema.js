// The agent's anatomy on /agent-ia/ (AgentSchema.jsx), drawn over the text as js/frise.js draws the landing's
// steps: gold lines by hand from the four parts to the column, the column down to the person who validates and on
// to « C'est bon ». « Ce n'est pas bon » leaves the column on its own track, through « Il apprend », then climbs
// back up the side: into the first step, and to the memory. An arrow head on each line says which way it goes.
// With motion allowed, the scroll draws all of it, in the order the agent works: the parts, the column down to the
// refusal, « Il apprend », the way back up with the remark carried to the memory, the column once more and
// « C'est bon ». The drawing only ever grows: scrolling down goes on drawing the line that climbs back up.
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

  const parts = [...racine.querySelectorAll('.agent-parts > li')];
  const tour = racine.querySelector('.agent-tour'), liste = racine.querySelector('.agent-pas');
  const pas = [...liste.children], valide = racine.querySelector('.agent-valide'), apprend = racine.querySelector('.agent-apprend');
  const oui = racine.querySelector('.agent-oui'), refus = racine.querySelector('.agent-refus'), dit = racine.querySelector('.agent-refus-dit');
  const logoMemoire = parts.at(-1).querySelector('.agent-logos img');
  const cibles = [...parts, ...pas, valide, oui, apprend];

  const svg = el('svg', { class: 'agent-trace', 'aria-hidden': 'true' });
  const traits = el('g', {}, svg);
  // one arrow head under each part, one on the loop's way back up, one where the remark reaches the memory, one on the way out
  const fleches = [...parts, 'tour', 'memoire', 'oui', 'non'].map(() => el('path', { class: 'agent-fleche' }, svg));
  const [flecheTour, flecheMemoire, flecheOui, flecheNon] = fleches.slice(parts.length);
  const ronds = cibles.map((c, i) => el('path', { class: `agent-rond${i < parts.length ? ' agent-rond-part' : c === valide || c === apprend || c === oui ? ' agent-rond-valide' : ''}` }, svg));
  const point = el('circle', { class: 'agent-point', r: 5 }, svg), point2 = el('circle', { class: 'agent-point', r: 4 }, svg);
  const mouvement = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fils = {}, segments = [], etapes = [], seuils = [], geo = {}, total = 0, part = mouvement ? 0 : 1;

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

  const dessiner = () => {
    const o = racine.getBoundingClientRect();
    const boite = e => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, l: r.width, h: r.height }; };
    const centre = e => { const b = boite(e); return [b.x + b.l / 2, b.y + b.h / 2]; };
    const n = parseFloat(getComputedStyle(tour).getPropertyValue('--n')), nb = parseFloat(getComputedStyle(tour).getPropertyValue('--nb')), t = boite(tour);
    const xs = boite(liste).x, rho = parseFloat(getComputedStyle(tour).getPropertyValue('--rho')), yh = t.y;
    const P = parts.map(p => centre(p.querySelector('.agent-noeud')));
    const N = pas.map(p => [xs, boite(p).y + n / 2]), V = [xs, boite(valide).y + n / 2];
    const na = boite(apprend.querySelector('.agent-noeud')), A = [na.x + na.l / 2, na.y + na.h / 2], Y = [xs, boite(oui).y + nb / 2];
    const S = [xs, yh - 6], J = [xs, yh + rho], r = Math.min(rho, 22), D = [xs, A[1] - r];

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
    // « Ce n'est pas bon » turns right at once, to « Il apprend » on the side
    const branche = [D]; arc(branche, xs + r, A[1] - r, r, Math.PI, Math.PI / 2); droite(branche, ...A);
    chemins.non = aLaMain(branche, [], 1.8, 4.4);
    // from there it climbs back up the side and left into the first step
    const xl = A[0];
    const retour = [A];
    droite(retour, xl, yh + r);
    arc(retour, xl - r, yh + r, r, 0, -Math.PI / 2); droite(retour, xs + rho, yh);
    arc(retour, xs + rho, yh + rho, rho, -Math.PI / 2, -Math.PI);
    chemins.retour = aLaMain(retour, [], 2.6, 5.7);
    // and the remark climbs on to the memory
    const lm = boite(logoMemoire), ym = lm.y + lm.h * .44, aDroite = lm.x + lm.l / 2 > xl;
    const xm = aDroite ? lm.x + 2 : lm.x + lm.l - 2, sg = aDroite ? 1 : -1;
    const memoire = [A];
    droite(memoire, xl, ym + r);
    arc(memoire, xl + sg * r, ym + r, r, aDroite ? Math.PI : 0, aDroite ? 1.5 * Math.PI : -Math.PI / 2); droite(memoire, xm, ym);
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
    etapes = [...pas.map((c, i) => [sur(N[i]), c]), [sur(V), valide], [fils.epine.total, oui]];
    const lJ = sur(J), lD = sur(D), entrees = Object.keys(fils).filter(nom => nom.startsWith('entree'));
    // the second run down the column is already drawn: it takes less of the scroll
    segments = [[Math.max(...entrees.map(nom => fils[nom].total))], [lD], [fils.non.total], [fils.retour.total], [lD - lJ, .35, lJ], [fils.epine.total - lD, 1, lD]];
    total = 0;
    segments = segments.map(([long, poids = 1, de = 0]) => { const s = { long, de, debut: total, duree: long * poids }; total += s.duree; return s; });
    seuils = P.map((p, i) => (enRang ? i * .12 : (p[1] - P[0][1]) / (S[1] - P[0][1])));
    geo = { entrees, enRang, lD, y0: Math.min(...P.map(p => p[1])), yS: S[1], yD: D[1], yh };
    const haut = chemins.retour.main.reduce((k, v, i, a) => (Math.abs(v[1] - yh) < 4 && Math.abs(v[0] - (xl + xs) / 2) < Math.abs(a[k][0] - (xl + xs) / 2) ? i : k), 0);
    flecheTour.setAttribute('d', pointe(chemins.retour, chemins.retour.long[haut]));
    flecheMemoire.setAttribute('d', pointe(chemins.memoire, chemins.memoire.long.at(-1) - 4));
    flecheOui.setAttribute('d', pointe(chemins.epine, chemins.epine.long.at(-1) - nb / 2 - 4));
    flecheNon.setAttribute('d', pointe(chemins.non, chemins.non.long.at(-1) - n / 2 - 4));
    [...P, ...N, V, Y, A].forEach(([x, y], i) => ronds[i].setAttribute('d', rond(x, y, i < P.length ? 6.5 : i === P.length + N.length + 1 ? nb / 2 - 1 : n / 2 - 1, i * 1.9 + .6)));
    appliquer(part * total);
  };

  const vu = (e, oui) => { e.classList.toggle('vu', oui); const i = cibles.indexOf(e); if (i >= 0) ronds[i].classList.toggle('vu', oui); };
  const place = (pt, nom, v) => { const p = fils[nom].el.getPointAtLength(v); pt.setAttribute('cx', p.x); pt.setAttribute('cy', p.y); };

  // the whole figure as it stands once the length l of the run is drawn
  const appliquer = l => {
    const dans = k => Math.min(1, Math.max(0, (l - segments[k].debut) / segments[k].duree));
    const [e, descente, non, retour, , sortie] = segments.map((_, k) => dans(k));
    const ici = segments.findIndex((s, k) => dans(k) < 1), n = parts.length;
    geo.entrees.forEach(nom => montrer(nom, fils[nom].total * e));
    parts.forEach((c, i) => {
      vu(c, l > 0 && e >= seuils[i]);
      fleches[i].classList.toggle('vu', e >= (geo.enRang ? .3 : i < n - 1 ? seuils[i + 1] : .95));
    });
    const epine = dans(4) < 1 ? descente * geo.lD : geo.lD + sortie * segments[5].long;
    montrer('epine', epine);
    etapes.forEach(([v, c]) => vu(c, epine >= v - .5));
    montrer('non', non * fils.non.total);
    vu(refus, non > 0); vu(apprend, non >= 1);
    flecheNon.classList.toggle('vu', non >= 1);
    montrer('retour', retour * fils.retour.total);
    montrer('memoire', retour * fils.memoire.total);
    flecheTour.classList.toggle('vu', retour > .6);
    flecheMemoire.classList.toggle('vu', retour >= 1);
    flecheOui.classList.toggle('vu', sortie >= 1);

    const enCours = l > 0 && ici > 0, colonne = ici === 1 || ici === 4;
    const tete = enCours ? segments[ici].de + dans(ici) * segments[ici].long : 0;
    if (enCours) place(point, ['', 'epine', 'non', 'retour', 'epine', 'epine'][ici], tete);
    point.style.opacity = enCours ? 1 : 0;
    if (ici === 3) place(point2, 'memoire', retour * fils.memoire.total);
    point2.style.opacity = ici === 3 && retour > 0 ? 1 : 0;
    const actif = colonne ? pas.findLastIndex((_, k) => etapes[k][0] <= tete + .5) : -1;
    pas.forEach((p, k) => { p.classList.toggle('actif', k === actif); ronds[n + k].classList.toggle('actif', k === actif); });
  };

  // how far the reader has scrolled: the line follows the bottom of the screen down to the refusal; the loop is
  // drawn over the next stretch of scroll, done before its top leaves the screen; then the second run and the way out
  const cible = () => {
    const h = innerHeight, vue = h * .86, s = vue - racine.getBoundingClientRect().top, { y0, yS, yD, yh } = geo;
    if (scrollY + h >= document.documentElement.scrollHeight - 2) return total;
    const a = segments[1].debut, b = segments[2].debut, c = segments[4].debut;
    const sR = Math.max(yD + 150, Math.min(vue + yh - 110, yD + h * .45)), sF = sR + h * .22;
    if (s <= y0) return 0;
    if (s <= yS) return a * (s - y0) / (yS - y0);
    if (s <= yD) return a + (b - a) * (s - yS) / (yD - yS);
    if (s <= sR) return b + (c - b) * (s - yD) / (sR - yD);
    return Math.min(total, c + (total - c) * (s - sR) / (sF - sR));
  };

  racine.prepend(svg);
  racine.classList.add('agent-main');
  if (mouvement) racine.classList.add('agent-anim');
  dessiner();
  new ResizeObserver(dessiner).observe(racine);
  document.fonts?.ready.then(dessiner);

  if (mouvement) {
    let attente = false;
    const image = () => {
      attente = false;
      const l0 = part * total, c = Math.max(cible(), l0);
      if (c === l0) return;
      const l = c - l0 < .5 ? c : Math.min(c, l0 + Math.max((c - l0) * .07, 1.5));
      part = l / total;
      appliquer(l);
      if (l < c) lancer();
    };
    const lancer = () => { if (!attente) { attente = true; requestAnimationFrame(image); } };
    addEventListener('scroll', lancer, { passive: true });
    addEventListener('resize', lancer);
    lancer();
  }
}
