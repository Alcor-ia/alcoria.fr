// The big bang of a scene, drawn over the whole window: a slot with data-eclat ("when in the loop, how long, how far
// down the slot its centre is, the length of the loop": Scene.jsx) throws, from that centre, two thin rings, a hairline
// spiral that winds out past the edges of the window, and a many-armed spiral of small dots, gold over ink, which
// all fall back into the centre. A 2D canvas laid over the page for that moment only: it takes no click, changes no
// layout and is removed afterwards. It needs no three.js, so a phone playing the video of the scene gets it too
// (main.js gives it the time of the video, scenes3d.js the time of the live scene).
// Only the first time the moment comes while the slot is on screen: every few seconds over the text would tire.
import { fenetre } from './vue.js';

const FOIS = 1, BRAS = 17, RANGS = 64, TOURS = 9, TAU = Math.PI * 2, OR = '#FABB3C', ENCRE = '#151514';
const seg = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const lisse = x => x * x * (3 - 2 * x);
const jaillit = x => x >= 1 ? 1 : 1 - 2 ** (-10 * x);

export function eclat(el) {
  const [de, duree, haut, boucle] = el.dataset.eclat.split(' ').map(Number);
  let c = null, g = null, faits = 0, en = false, vu = false;

  const retire = () => { c?.remove(); c = g = null; en = false; };
  // the canvas takes the place of the window; in a frame as tall as the page, of the part of it on screen
  const pose = () => {
    const f = fenetre(), d = Math.min(devicePixelRatio || 1, 2), y = f.y + scrollY, h = f.h;
    if (!c) {
      c = document.createElement('canvas'); c.className = 'eclat'; c.setAttribute('aria-hidden', 'true');
      document.body.append(c); g = c.getContext('2d');
    }
    if (c.width !== Math.round(f.w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(f.w * d); c.height = Math.round(h * d); }
    Object.assign(c.style, { position: f.cadre ? 'absolute' : 'fixed', top: `${f.cadre ? y : 0}px`, width: `${f.w}px`, height: `${h}px` });
    const r = el.getBoundingClientRect();
    return { d, w: f.w, h, x: r.left + r.width / 2, y: r.top + r.height * haut - (f.cadre ? y - scrollY : 0) };
  };
  const centreVu = () => { const f = fenetre(), r = el.getBoundingClientRect(), y = r.top + r.height * haut - f.y; return y > 0 && y < f.h; };

  const dessine = x => {
    const { d, w, h, x: cx, y: cy } = pose();
    const loin = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    // out in a fifth of a second, held a moment, back in half a second: the pace of the flower in the scene
    const jet = jaillit(seg(x, 0, .2)) * (1 - lisse(seg(x, .26, duree))) ** 2, R = loin * 1.05 * jet, q = x / duree;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    g.translate(cx, cy);

    g.beginPath(); g.strokeStyle = ENCRE; g.globalAlpha = .3; g.lineWidth = .8;
    const fin = TOURS * TAU, tourne = -1.1 * q;
    for (let i = 0; i <= TOURS * 80; i++) {
      const a = fin * i / (TOURS * 80), r = R * 1.25 * a / fin;
      g.lineTo(r * Math.cos(a + tourne), r * Math.sin(a + tourne));
    }
    g.stroke();

    const vrille = .7 + 1.3 * q, tour = 1.2 * q;
    for (const or of [false, true]) {
      g.beginPath(); g.fillStyle = or ? OR : ENCRE; g.globalAlpha = or ? 1 : .78;
      for (let b = 0; b < BRAS; b++) for (let j = 1; j <= RANGS; j++) {
        if (((b + j) % 3 === 0) !== or) continue;
        const p = j / RANGS, r = R * p ** 1.15 * (1 + .03 * Math.sin(b * 7.1 + j * 3.7));
        if (r < 4) continue;
        const a = b * TAU / BRAS + vrille * Math.log(1 + 5 * p) + tour, t = (or ? 1.35 : 1) * (.65 + .8 * p);
        const px = r * Math.cos(a), py = r * Math.sin(a);
        g.moveTo(px + t, py); g.arc(px, py, t, 0, TAU);
      }
      g.fill();
    }

    // the rings never come back: they run past the edges and thin out to nothing, gold on top
    [ENCRE, OR].forEach((couleur, i) => {
      const o = 1 - i, k = seg(x, .04 * o, .5 + .2 * o), l = (2.4 - 1.5 * o) * (1 - k) ** 1.5;
      if (k <= 0 || l < .05) return;
      g.beginPath(); g.strokeStyle = couleur; g.globalAlpha = o ? .8 : 1; g.lineWidth = l;
      g.arc(0, 0, loin * 1.1 * (.95 - .2 * o) * jaillit(k), 0, TAU); g.stroke();
    });
  };

  return {
    boucle,
    /** t: where the scene is in its loop; visible: its slot is on screen and playing. True while the burst is drawn. */
    passe(t, visible) {
      if (!visible) { faits = 0; vu = false; if (c) retire(); return false; }
      if (!(t >= de && t < de + duree)) { vu = false; if (c) retire(); return false; }
      if (!vu) { vu = true; en = t - de < .15 && faits < FOIS && centreVu(); if (en) faits++; }
      if (en) dessine(t - de);
      return en;
    },
  };
}
