// The cards of the accompaniment (Accompagnement.jsx) get the outline of a pen instead of a ruled border: a rounded
// rectangle that wobbles a little, like the line of the drawing (js/ligne.js). Each card has its seed, so its outline is the same at every redraw, and it is redrawn when
// the card changes size. A picture that runs to the edge of its card (the data film) is cut along that same outline, and the stroke is drawn
// once more over it. Without the script the card keeps its plain border (.acc-carte in css/style.css).
import { el, bruit, lisse, d } from './plume.js';

const RAYON = 18, PAS = 4, AMPLEUR = 1.3, REPRISE = 48;

function contour(l, h, g, dx = 0, dy = 0) {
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
    pts.push([x + nx * w - dx, y + ny * w - dy]);
  }
  return `${d(pts)}Z`;
}

const cartes = [...document.querySelectorAll('.acc-carte')];
if (cartes.length) {
  const traits = new Map();
  const trace = carte => {
    const l = carte.offsetWidth, h = carte.offsetHeight, t = traits.get(carte);
    if (!l || !h || (t.l === l && t.h === h)) return;
    t.l = l; t.h = h;
    const trait = contour(l, h, t.g);
    for (const p of t.paths) { p.ownerSVGElement.setAttribute('viewBox', `0 0 ${l} ${h}`); p.setAttribute('d', trait); }
    if (t.image) t.image.style.clipPath = `path('${contour(l, h, t.g, t.image.offsetLeft + carte.clientLeft, t.image.offsetTop + carte.clientTop)}')`;
  };
  const suivi = new ResizeObserver(es => es.forEach(e => trace(e.target)));
  cartes.forEach((carte, i) => {
    const image = carte.querySelector(':scope > .film-donnees');
    const svgs = [el('svg', { class: 'acc-cadre', 'aria-hidden': 'true' })];
    carte.prepend(svgs[0]);
    if (image) { svgs.push(el('svg', { class: 'acc-cadre acc-cadre-dessus', 'aria-hidden': 'true' })); carte.append(svgs[1]); }
    traits.set(carte, { paths: svgs.map(svg => el('path', {}, svg)), image, g: 1.7 + i * 2.39 });
    carte.classList.add('acc-cadre-js');
    trace(carte);
    suivi.observe(carte);
  });
}
