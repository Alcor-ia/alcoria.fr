// The line of the accompaniment (Accompagnement.jsx), drawn by hand instead of the straight CSS line: it leaves the
// foot of the curve under the scene, runs down the steps with a slight wobble (none where it meets a point, the
// reader's curve or the scene's curve), ink until the reader's curve joins it, gold from there on. On the landing it
// then goes down into the contact, winds once round the Alcoria symbol and runs into the progress bar of the form.
// Elsewhere it fades under the last step. The scroll draws it, back and forth, and the symbol fills in behind the
// line as it goes round. Under reduced motion it is drawn whole. Its colours and widths are those of css/style.css (.acc-ligne).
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
const d = pts => pts.length < 2 ? '' : 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

// outer edge of the symbol (#alc of Symbole.jsx), as the farthest point inside it along each ray from its centre
function contour() {
  const forme = document.querySelector('#alc path'), vb = document.querySelector('#alc')?.getAttribute('viewBox');
  if (!forme || !vb) return null;
  const pales = [...forme.getAttribute('d').matchAll(/M\s*([\d.]+)\s+([\d.]+)\s*L\s*([\d.]+)\s+([\d.]+)\s*A\s*([\d.]+)\s+[\d.]+\s+[\d.]+\s+[01]\s+[01]\s+([\d.]+)\s+([\d.]+)/g)]
    .map(m => m.slice(1).map(Number)).map(([cx, cy, ax, ay, r, bx, by]) => ({ cx, cy, r, a: Math.atan2(ay - cy, ax - cx), b: Math.atan2(by - cy, bx - cx) }));
  if (!pales.length) return null;
  const T = 2 * Math.PI;
  const dedans = (x, y) => pales.some(p => {
    const dx = x - p.cx, dy = y - p.cy;
    if (dx * dx + dy * dy > p.r * p.r) return false;
    return ((Math.atan2(dy, dx) - p.a) % T + T) % T <= ((p.b - p.a) % T + T) % T;
  });
  const [x0, y0, l] = vb.split(/\s+/).map(Number), c = x0 + l / 2;
  const rayons = [];
  for (let i = 0; i < 360; i++) {
    const a = i / 360 * T, ca = Math.cos(a), sa = Math.sin(a);
    let r = l / 2;
    while (r > 0 && !dedans(c + r * ca, c + r * sa)) r -= .25;
    rayons.push(r / l);
  }
  return rayons.map((_, i) => { let t = 0; for (let j = -3; j <= 3; j++) t += rayons[(i + j + 360) % 360]; return t / 7; });
}

const rayons = contour();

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
  const coupe = el('clipPath', { id: 'acc-ligne-part' }, svg);
  const part = el('path', {}, coupe);
  const symbole = el('use', { class: 'acc-ligne-symbole', href: '#alc' }, el('g', { 'clip-path': 'url(#acc-ligne-part)' }, svg));
  document.body.append(svg);

  let pts = [], s = [], m = [], iJ = 0, iN = -1, boucle = null, demande = 0;

  const page = r => ({ x: r.left + scrollX, y: r.top + scrollY, l: r.width, h: r.height, b: r.bottom + scrollY, d: r.right + scrollX });

  const construit = () => {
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
    if (rb && rayons) {
      const h2 = contact.querySelector('h2')?.getBoundingClientRect();
      const L = petit ? 40 : 56, p0 = petit ? 3 : 4, p1 = p0 + (petit ? 3 : 4);
      const cy = h2 ? h2.top + scrollY + Math.min(h2.height, parseFloat(getComputedStyle(contact.querySelector('h2')).lineHeight) || h2.height) / 2 : fin + 90;
      const anneau = (k, pad) => (rayons[k] * L + pad);
      let kE = 180;
      for (let k = 90; k <= 270; k++) if (anneau(k, p0) * Math.cos(k / 180 * Math.PI) < anneau(kE, p0) * Math.cos(kE / 180 * Math.PI)) kE = k;
      const aE = kE / 180 * Math.PI, cx = x - anneau(kE, p0) * Math.cos(aE), yE = cy + anneau(kE, p0) * Math.sin(aE);
      const [xa, y0] = pts.at(-1);
      for (let i = 1, k = Math.max(2, Math.round((yE - y0) / 3)); i <= k; i++) {
        const u = i / k;
        pts.push([xa + (x - xa) * lisse(u) + amp * .6 * bruit(y0 + u * (yE - y0), 4.2) * Math.sin(Math.PI * u), y0 + (yE - y0) * u]);
      }
      iN = pts.findIndex(p => p[1] >= fin);
      const debut = pts.length - 1;
      for (let i = 1; i <= 360; i++) {
        const k = ((kE - i) % 360 + 360) % 360, a = k / 180 * Math.PI, r = anneau(k, p0 + (p1 - p0) * i / 360);
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      boucle = { debut, finale: pts.length - 1, cx, cy, aE, R: L };
      const [ex, ey] = pts.at(-1), by = rb.y + rb.h / 2, bx = Math.max(rb.x, ex + 28);
      const c1 = [ex, ey + (by - ey) * .7], c2 = [bx - Math.max(16, Math.abs(bx - ex) * .45), by];
      const n = Math.max(12, Math.round(Math.hypot(bx - ex, by - ey) / 3));
      for (let i = 1; i <= n; i++) {
        const u = i / n, v = 1 - u;
        const px = v * v * v * ex + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * bx;
        const py = v * v * v * ey + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * by;
        const w = amp * .8 * bruit(i * 3, 7.7) * Math.sin(Math.PI * u);
        pts.push([px + w, py + w * .6]);
      }
      symbole.setAttribute('x', cx - L / 2); symbole.setAttribute('y', cy - L / 2);
      symbole.setAttribute('width', L); symbole.setAttribute('height', L);
    }
    s = [0]; m = [pts[0][1]];
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], ds = Math.hypot(dx, dy);
      s.push(s[i - 1] + ds);
      const tour = boucle && i > boucle.debut && i <= boucle.finale;
      m.push(m[i - 1] + (tour ? ds * 1.3 : Math.max(dy, ds * .6)));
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
      pisteNuit.setAttribute('d', d(pts.slice(iN)));
      groupe.removeAttribute('mask');
    } else {
      pistePapier.setAttribute('d', d(orPts));
      pisteNuit.setAttribute('d', '');
      degrade.setAttribute('y1', fin - 96); degrade.setAttribute('y2', fin);
      voile.setAttribute('y', -9999); voile.setAttribute('height', fin + 9999);
      groupe.setAttribute('mask', 'url(#acc-ligne-fin)');
    }
    svg.classList.toggle('acc-ligne-contact', !!boucle);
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

  const dessine = () => {
    demande = 0;
    const v = vue(), y = immobile ? Infinity : v.haut + v.hauteur * .5;
    let i = 0;
    while (i < m.length - 1 && m[i + 1] <= y) i++;
    let l = s[i] ?? 0;
    if (i < m.length - 1 && m[i + 1] > m[i] && y > m[i]) l += (s[i + 1] - s[i]) * Math.min(1, (y - m[i]) / (m[i + 1] - m[i]));
    if (!pts.length) return;
    const lJ = s[iJ];
    encre.setAttribute('d', jusqua(0, Math.min(l, lJ)));
    or.setAttribute('d', l > lJ ? jusqua(iJ, l) : '');
    if (boucle) {
      const { debut, finale, cx, cy, aE, R } = boucle;
      const q = Math.min(1, Math.max(0, (l - s[debut]) / (s[finale] - s[debut])));
      const arc = [];
      for (let i = 0; i <= 48; i++) { const a = aE - q * 2 * Math.PI * i / 48; arc.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
      part.setAttribute('d', q <= 0 ? '' : q >= 1 ? `M${cx - R} ${cy - R}h${2 * R}v${2 * R}h${-2 * R}Z` : `M${cx} ${cy}L${d(arc).slice(1)}Z`);
    }
  };

  const plus_tard = () => { demande ||= requestAnimationFrame(dessine); };
  let attente = 0;
  const refait = () => { cancelAnimationFrame(attente); attente = requestAnimationFrame(construit); };
  new ResizeObserver(refait).observe(document.body);
  if (contact) new MutationObserver(refait).observe(contact, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  addEventListener('scroll', plus_tard, { passive: true });
  suit(plus_tard);
  addEventListener('load', refait);
  document.fonts?.ready.then(refait);
  construit();
}
