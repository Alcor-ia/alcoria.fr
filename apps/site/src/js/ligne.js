// The line of the accompaniment (Accompagnement.jsx), drawn by hand instead of the straight CSS line: it leaves the
// foot of the curve under the scene, runs down the steps with a slight wobble (none where it meets a point, the
// reader's curve or the scene's curve), ink until the reader's curve joins it, gold from there on. On the landing it
// then goes down into the contact, signs the Alcoria symbol in outline (a hook into its bottom-left corner, its edge in
// one stroke, its star) and runs into the progress bar of the form. Elsewhere it fades under the last step. The scroll
// draws it, back and forth; once it reaches the contact, the signature and the way into the bar play as one timed gesture. Under reduced motion it is drawn whole. Its colours and widths are those of css/style.css (.acc-ligne).
import { vue, suit } from './vue.js';

const ns = 'http://www.w3.org/2000/svg';
const el = (nom, attrs, parent) => {
  const e = document.createElementNS(ns, nom);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.append(e);
  return e;
};
const bruit = (s, g) => Math.sin(s * .011 + g) * .55 + Math.sin(s * .029 + g * 2.7) * .3 + Math.sin(s * .067 + g * 5.1) * .15;
const lisse = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const d = pts => pts.length < 2 ? '' : pts.map(([x, y, leve], i) => `${i && !leve ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const seme = (pts, pas) => pts.flatMap((p, i) => {
  if (!i) return [p];
  const q = pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / pas));
  return Array.from({ length: n }, (_, k) => [q[0] + (p[0] - q[0]) * (k + 1) / n, q[1] + (p[1] - q[1]) * (k + 1) / n]);
});

// the symbol (#alc of Symbole.jsx) as a pen signs it, in the units of its viewBox: the outer edge of the four blades
// as one piece, from the bottom-left corner round and back to it, then the hollow star
function signature() {
  const forme = document.querySelector('#alc path'), vb = document.querySelector('#alc')?.getAttribute('viewBox');
  if (!forme || !vb) return null;
  const pales = [...forme.getAttribute('d').matchAll(/M\s*([\d.]+)\s+([\d.]+)\s*L\s*([\d.]+)\s+([\d.]+)\s*A\s*([\d.]+)\s+[\d.]+\s+[\d.]+\s+[01]\s+[01]\s+([\d.]+)\s+([\d.]+)/g)]
    .map(m => m.slice(1).map(Number)).map(([ax, ay, tx, ty, r, ex, ey]) => ({ a: [ax, ay], t: [tx, ty], r, e: [ex, ey] }));
  if (pales.length !== 4) return null;
  const [x0, , l] = vb.split(/\s+/).map(Number), c = x0 + l / 2;
  const arc = (p, de, vers) => {
    const a0 = Math.atan2(de[1] - p.a[1], de[0] - p.a[0]);
    const da = ((Math.atan2(vers[1] - p.a[1], vers[0] - p.a[0]) - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    const n = Math.max(2, Math.ceil(Math.abs(da) * p.r / 1.5));
    return Array.from({ length: n + 1 }, (_, i) => [p.a[0] + p.r * Math.cos(a0 + da * i / n), p.a[1] + p.r * Math.sin(a0 + da * i / n)]);
  };
  const encoche = (p, q) => {
    const dx = q.e[0] - q.a[0], dy = q.e[1] - q.a[1], fx = q.a[0] - p.a[0], fy = q.a[1] - p.a[1];
    const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), t = (-B - Math.sqrt(B * B - 4 * A * (fx * fx + fy * fy - p.r * p.r))) / (2 * A);
    return t > 0 && t < 1 ? [q.a[0] + dx * t, q.a[1] + dy * t] : null;
  };
  const pointe = (p, q) => {
    const mx = (p.a[0] + q.a[0]) / 2, my = (p.a[1] + q.a[1]) / 2, h = Math.sqrt(p.r * p.r - ((p.a[0] - mx) ** 2 + (p.a[1] - my) ** 2)), k = h / Math.hypot(c - mx, c - my);
    return [mx + (c - mx) * k, my + (c - my) * k];
  };
  const k = pales.reduce((m, p, i) => p.a[1] - p.a[0] > pales[m].a[1] - pales[m].a[0] ? i : m, 0);
  const bord = [], etoile = [];
  for (let q = 0; q < 4; q++) {
    const p = pales[(k + q) % 4], suivante = pales[(k + q + 1) % 4], n = encoche(p, suivante);
    if (!n) return null;
    bord.push(p.a, ...arc(p, p.t, n));
    etoile.push(...arc(suivante, pointe(p, suivante), pointe(suivante, pales[(k + q + 2) % 4])));
  }
  bord.push(pales[k].a);
  bord.reverse(); etoile.reverse();
  const vers = (a, b) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / n, (b[1] - a[1]) / n]; };
  return { bord, etoile, c, l, entree: vers(bord[0], bord[1]), sortie: vers(bord.at(-2), bord.at(-1)), large: Math.max(...bord.map(p => p[0])) - bord[0][0] };
}

const trace = signature();

for (const schema of document.querySelectorAll('[data-schema]')) {
  const pas = [...schema.querySelectorAll(':scope > .acc-pas')];
  const descente = schema.querySelector('.acc-descente-fond'), montee = schema.querySelector('.acc-montee');
  if (!descente || !montee || pas.length < 3) continue;
  const immobile = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const contact = document.querySelector('#contact');
  schema.classList.add('acc-ligne-js');

  const svg = el('svg', { class: 'acc-ligne', 'aria-hidden': 'true' });
  const masque = el('mask', { id: 'acc-ligne-fin', maskUnits: 'userSpaceOnUse' }, svg);
  const degrade = el('linearGradient', { id: 'acc-ligne-fondu', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0 }, svg);
  el('stop', { offset: 0, 'stop-color': '#fff' }, degrade);
  el('stop', { offset: 1, 'stop-color': '#000' }, degrade);
  const voile = el('rect', { x: -9999, width: 99999, fill: 'url(#acc-ligne-fondu)' }, masque);
  const groupe = el('g', {}, svg);
  const pisteEncre = el('path', { class: 'acc-ligne-piste' }, groupe);
  const pistePapier = el('path', { class: 'acc-ligne-piste acc-ligne-or' }, groupe);
  const pisteNuit = el('path', { class: 'acc-ligne-piste acc-ligne-or acc-ligne-nuit' }, groupe);
  const encre = el('path', { class: 'acc-ligne-trait' }, groupe);
  const or = el('path', { class: 'acc-ligne-trait acc-ligne-or' }, groupe);
  document.body.append(svg);

  let pts = [], s = [], m = [], iJ = 0, iN = -1, boucle = null, demande = 0, geste = 0, vise = 0, lu = 0, horloge = 0, avant = 0;

  const page = r => ({ x: r.left + scrollX, y: r.top + scrollY, l: r.width, h: r.height, b: r.bottom + scrollY, d: r.right + scrollX });

  const construit = () => {
    const avantFin = pts.length && geste ? s[iN] + (s.at(-1) - s[iN]) * (.5 - Math.cos(Math.PI * geste) / 2) : 0;
    const rd = page(descente.getBoundingClientRect()), rm = page(montee.getBoundingClientRect());
    const x = rd.x, petit = innerWidth < 700, amp = petit ? 1.6 : 2.2;
    const points = [...schema.querySelectorAll('.acc-point')].map(p => { const r = p.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
    const ancres = [rd.b, rm.b, ...points];
    const barre = contact?.querySelector('.guide-barre');
    const rb = barre && barre.offsetParent && page(barre.getBoundingClientRect());
    const dernier = page(pas.at(-1).getBoundingClientRect());
    const fin = rb ? page(contact.getBoundingClientRect()).y : dernier.b - 48;
    pts = []; iJ = 0; iN = -1; boucle = null;

    for (let y = rd.b; y <= fin; y += 3) {
      const loin = Math.min(...ancres.map(a => Math.abs(y - a)));
      pts.push([x + amp * bruit(y, 1.3) * lisse(loin / 60), y]);
      if (!iJ && y >= rm.b) iJ = pts.length - 1;
    }
    if (rb && trace) {
      const h2 = contact.querySelector('h2'), texte = document.createRange();
      if (h2) texte.selectNodeContents(h2);
      const lignes = h2 ? [...texte.getClientRects()] : [];
      const cy = lignes.length ? lignes[0].top + scrollY + lignes[0].height / 2 : fin + 90;
      const droite = Math.min(innerWidth, ...lignes.map(r => r.left + scrollX)) - (petit ? 10 : 24), gauche = 10;
      const courbe = petit ? .3 : .44, place = k => k * ((1 - trace.entree[1]) * courbe + trace.large / trace.l);
      const L = Math.max(28, Math.min(petit ? 44 : 80, (droite - gauche) / place(1))), e = L / trace.l, r = courbe * L;
      const xe = Math.max(gauche, Math.min(x, droite - place(L)));
      const [ux, uy] = trace.entree, [vx, vy] = trace.sortie;
      const C = [xe + r * (1 - uy), cy + (trace.bord[0][1] - trace.c) * e], O = [C[0] + r * uy, C[1] - r * ux];
      const pose = ([px, py]) => [C[0] + (px - trace.bord[0][0]) * e, C[1] + (py - trace.bord[0][1]) * e];
      const [xa, y0] = pts.at(-1);
      for (let i = 1, k = Math.max(2, Math.round((O[1] - y0) / 3)); i <= k; i++) {
        const u = i / k;
        pts.push([xa + (xe - xa) * lisse(u) + amp * .6 * bruit(y0 + u * (O[1] - y0), 4.2) * Math.sin(Math.PI * u), y0 + (O[1] - y0) * u]);
      }
      iN = pts.findIndex(p => p[1] >= fin);
      const debut = pts.length - 1, a1 = Math.atan2(ux, -uy);
      for (let i = 1, k = Math.ceil((Math.PI - a1) * r / 2); i <= k; i++) {
        const a = Math.PI + (a1 - Math.PI) * i / k;
        pts.push([O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]);
      }
      const main = (forme, g) => seme(forme.map(pose), 2).map(([px, py], i, tous) => {
        const w = amp * .22 * Math.sin(Math.PI * i / (tous.length - 1));
        return [px + w * bruit(i * 5, g), py + w * bruit(i * 5, g + 3.1)];
      });
      pts.push(...main(trace.bord, 2.4).slice(1));
      main(trace.etoile, 6.3).forEach((p, i) => pts.push(i ? p : [...p, true]));
      pts.push([...C, true]);
      boucle = { debut, finale: pts.length - 1 };
      const by = rb.y + rb.h / 2;
      const courbe3 = (a, c1, c2, b, n, g) => {
        for (let i = 1; i <= n; i++) {
          const u = i / n, v = 1 - u;
          const px = v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0];
          const py = v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1];
          const w = amp * .8 * bruit(i * 3, g) * Math.sin(Math.PI * u);
          pts.push([px + w, py + w * .6]);
        }
      };
      const pas3 = (a, b) => Math.max(12, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
      if (rb.x < C[0] + 28) {
        // the bar starts under the symbol: the line loops back left over itself and ends on the very start of the bar
        const R = Math.max(10, Math.min((by - C[1]) * .42, rb.x - 4)), A = [rb.x - R, by - R], B = [rb.x, by], elan = (A[1] - C[1]) * .3;
        courbe3(C, [C[0] + vx * elan, C[1] + vy * elan], [A[0], A[1] - R * .9], A, pas3(C, A), 7.7);
        courbe3(A, [A[0], A[1] + R * .55], [B[0] - R * .55, by], B, pas3(A, B), 8.3);
      } else {
        const bx = rb.x, elan = (by - C[1]) * .6 / vy;
        courbe3(C, [C[0] + vx * elan, C[1] + vy * elan], [bx - Math.max(16, Math.abs(bx - C[0]) * .45), by], [bx, by], pas3(C, [bx, by]), 7.7);
      }
      // the line itself fills the bar up to the step the visitor is at (the bar's own fill is hidden, .guide-trace)
      const plein = rb.x + rb.l * Math.min(1, (parseFloat(barre.firstElementChild?.style.width) || 0) / 100);
      for (let px = rb.x + 3; px < plein; px += 3) pts.push([px, by]);
      if (plein > rb.x) pts.push([plein, by]);
      if (!contact.classList.contains('guide-trace')) contact.classList.add('guide-trace');
    }
    s = [0]; m = [pts[0][1]];
    for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + (pts[i][2] ? 0 : Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])));
    const allure = boucle ? Math.min(1.25, vue().hauteur * .3 / (s[boucle.finale] - s[boucle.debut])) : 1;
    for (let i = 1; i < pts.length; i++) {
      const ds = s[i] - s[i - 1], tour = boucle && i > boucle.debut && i <= boucle.finale, approche = boucle && i > iN && i <= boucle.debut;
      m.push(m[i - 1] + (tour ? ds * allure : approche ? ds * .35 : ds && Math.max(pts[i][1] - pts[i - 1][1], ds * .6)));
    }
    const plafond = document.documentElement.scrollHeight - vue().hauteur * .5 - 24;
    if (boucle && m.at(-1) > plafond) {
      const a = m[boucle.debut], k = Math.max(.2, (plafond - a) / (m.at(-1) - a));
      for (let i = boucle.debut + 1; i < m.length; i++) m[i] = a + (m[i] - a) * k;
    }
    const haut = Math.max(...pts.map(p => p[1])) + 20;
    svg.setAttribute('width', document.documentElement.scrollWidth);
    svg.setAttribute('height', haut);
    svg.style.height = `${haut}px`;
    const encrePts = pts.slice(0, iJ + 1), orPts = pts.slice(iJ);
    pisteEncre.setAttribute('d', d(encrePts));
    if (iN > 0) {
      pistePapier.setAttribute('d', d(pts.slice(iJ, iN + 1)));
      pisteNuit.setAttribute('d', '');
      groupe.removeAttribute('mask');
    } else {
      pistePapier.setAttribute('d', d(orPts));
      pisteNuit.setAttribute('d', '');
      degrade.setAttribute('y1', fin - 96); degrade.setAttribute('y2', fin);
      voile.setAttribute('y', -9999); voile.setAttribute('height', fin + 9999);
      groupe.setAttribute('mask', 'url(#acc-ligne-fin)');
    }
    // a new step of the form: the line goes on from where it stood to the new end of the fill
    if (avantFin && iN > 0 && geste === 1 && s.at(-1) > avantFin) geste = Math.acos(1 - 2 * (avantFin - s[iN]) / (s.at(-1) - s[iN])) / Math.PI;
    dessine();
  };

  // the drawn part is its own path, cut at length l: no dash pattern, which Safari draws in pieces on a long path
  const jusqua = (i0, l) => {
    const part = [];
    let i = i0;
    for (; i < pts.length && s[i] <= l; i++) part.push(pts[i]);
    if (i < pts.length && i > i0) { const u = (l - s[i - 1]) / (s[i] - s[i - 1]); part.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]); }
    return d(part);
  };

  const peint = () => {
    let l = lu;
    if (iN > 0) l = geste ? s[iN] + (s.at(-1) - s[iN]) * (.5 - Math.cos(Math.PI * geste) / 2) : Math.min(l, s[iN]);
    const lJ = s[iJ];
    encre.setAttribute('d', jusqua(0, Math.min(l, lJ)));
    or.setAttribute('d', l > lJ ? jusqua(iJ, l) : '');
  };

  // once the line reaches the contact, the rest (the signature and the way into the bar) is one timed gesture
  const joue = t => {
    const dt = avant ? (t - avant) / 1000 : 0, duree = Math.min(2.4, Math.max(1.4, (s.at(-1) - s[iN]) / 520));
    avant = t;
    geste = vise ? Math.min(1, geste + dt / duree) : Math.max(0, geste - dt / (duree * .45));
    peint();
    horloge = geste !== vise ? requestAnimationFrame(joue) : 0;
  };

  const dessine = () => {
    demande = 0;
    const v = vue(), y = immobile ? Infinity : v.haut + v.hauteur * .5;
    let i = 0;
    while (i < m.length - 1 && m[i + 1] <= y) i++;
    let l = s[i] ?? 0;
    if (i < m.length - 1 && m[i + 1] > m[i] && y > m[i]) l += (s[i + 1] - s[i]) * Math.min(1, (y - m[i]) / (m[i + 1] - m[i]));
    if (!pts.length) return;
    lu = l;
    if (iN > 0) {
      vise = y >= m[iN] ? 1 : 0;
      if (immobile) geste = vise;
      if (geste !== vise && !horloge) { avant = 0; horloge = requestAnimationFrame(joue); }
    }
    peint();
  };

  const plus_tard = () => { demande ||= requestAnimationFrame(dessine); };
  let attente = 0;
  const refait = () => { cancelAnimationFrame(attente); attente = requestAnimationFrame(construit); };
  new ResizeObserver(refait).observe(document.body);
  if (contact) new MutationObserver(refait).observe(contact, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  addEventListener('scroll', plus_tard, { passive: true });
  suit(plus_tard);
  addEventListener('load', refait);
  document.fonts?.ready.then(refait);
  construit();
}
