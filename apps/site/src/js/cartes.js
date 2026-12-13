// The cards of the accompaniment (Accompagnement.jsx) get the outline of a pen instead of a ruled border: a rounded
// rectangle that wobbles a little, like the line of the drawing (js/ligne.js). Each card has its seed, so its outline is the same at every redraw, and it is redrawn when
// the card changes size. A picture that runs to the edge of its card (the data film) is cut along that same outline.
// A second stroke, in gold, lies over the card for its hover (.acc-cadre-or in css/style.css): the same outline, started
// where the gold tick of the card touches it, so a dash that grows from its middle runs both ways round the card.
// Without the script the card keeps its plain border (.acc-carte in css/style.css).
import { el, bruit, lisse, d } from './plume.js';

const RAYON = 18, PAS = 4, AMPLEUR = 1.3, REPRISE = 48;

function contour(l, h, g) {
  const r = Math.min(RAYON, l / 2, h / 2), droit = [l - 2 * r, h - 2 * r], quart = Math.PI * r / 2;
  const tour = 2 * (droit[0] + droit[1]) + 4 * quart;
  // clockwise from the top edge, just after the top-left corner
  const point = s => {
    s = ((s % tour) + tour) % tour;
    for (let c = 0; c < 4; c++) {
      const a = c * Math.PI / 2, cote = droit[c % 2];
      const [ox, oy] = [[r, 0], [l, r], [l - r, h], [0, h - r]][c], [cx, cy] = [[l - r, r], [l - r, h - r], [r, h - r], [r, r]][c];
      if (s <= cote) return [ox + Math.cos(a) * s, oy + Math.sin(a) * s, Math.sin(a), -Math.cos(a)];
      s -= cote;
      if (s <= quart) { const t = a - Math.PI / 2 + s / r; return [cx + r * Math.cos(t), cy + r * Math.sin(t), Math.cos(t), Math.sin(t)]; }
      s -= quart;
    }
    return [r, 0, 0, -1];
  };
  // the last stretch slides back onto the start of the stroke, so the pen closes its shape without a step
  const pts = [], n = Math.round(tour / PAS);
  for (let i = 0; i < n; i++) {
    const s = i * tour / n, [x, y, nx, ny] = point(s), k = lisse((s - tour + REPRISE) / REPRISE);
    const w = AMPLEUR * (bruit(s * 1.3, g) * (1 - k) + bruit((s - tour) * 1.3, g) * k);
    pts.push([x + nx * w, y + ny * w]);
  }
  return pts;
}
const ferme = pts => `${d(pts)}Z`;
// the same outline, started on the left edge at the height y
function depuis(pts, y) {
  let k = 0;
  pts.forEach(([px, py], i) => { if (px < RAYON && Math.abs(py - y) < Math.abs(pts[k][1] - y)) k = i; });
  return [...pts.slice(k), ...pts.slice(0, k)];
}

const cartes = [...document.querySelectorAll('.acc-carte')];
if (cartes.length) {
  const traits = new Map();
  const trace = carte => {
    const l = carte.offsetWidth, h = carte.offsetHeight, t = traits.get(carte);
    if (!l || !h || (t.l === l && t.h === h)) return;
    t.l = l; t.h = h;
    const pts = contour(l, h, t.g);
    for (const p of [t.trait, t.or]) p?.ownerSVGElement.setAttribute('viewBox', `0 0 ${l} ${h}`);
    t.trait.setAttribute('d', ferme(pts));
    t.or?.setAttribute('d', ferme(depuis(pts, parseFloat(getComputedStyle(carte, '::after').top) + 5 || h / 2)));
    if (t.image) {
      const dx = t.image.offsetLeft + carte.clientLeft, dy = t.image.offsetTop + carte.clientTop;
      t.image.style.clipPath = `path('${ferme(pts.map(([x, y]) => [x - dx, y - dy]))}')`;
    }
  };
  const suivi = new ResizeObserver(es => es.forEach(e => trace(e.target)));
  cartes.forEach((carte, i) => {
    const cadre = el('svg', { class: 'acc-cadre', 'aria-hidden': 'true' });
    carte.prepend(cadre);
    const t = { trait: el('path', {}, cadre), image: carte.querySelector(':scope > .film-donnees'), g: 1.7 + i * 2.39 };
    if (!carte.classList.contains('acc-groupe')) {
      const dessus = el('svg', { class: 'acc-cadre acc-cadre-or', 'aria-hidden': 'true' });
      carte.append(dessus);
      t.or = el('path', { pathLength: 1 }, dessus);
    }
    traits.set(carte, t);
    carte.classList.add('acc-cadre-js');
    trace(carte);
    suivi.observe(carte);
  });
}
