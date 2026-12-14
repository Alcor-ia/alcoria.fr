// What the hand-drawn strokes share (js/ligne.js, js/cartes.js): an SVG element, and a smooth noise that makes a
// stroke wobble like a pen's. s is the distance along the stroke in px, g a seed: one seed always gives one stroke.
const ns = 'http://www.w3.org/2000/svg';
export const el = (nom, attrs, parent) => {
  const e = document.createElementNS(ns, nom);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.append(e);
  return e;
};
export const bruit = (s, g) => Math.sin(s * .011 + g) * .55 + Math.sin(s * .029 + g * 2.7) * .3 + Math.sin(s * .067 + g * 5.1) * .15;
export const lisse = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
export const d = pts => pts.length < 2 ? '' : pts.map(([x, y, leve], i) => `${i && !leve ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
