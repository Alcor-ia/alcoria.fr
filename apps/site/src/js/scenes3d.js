// Live three.js scenes (desktops with a real GPU only, see main.js; phones get videos). One WebGL context per visible slot, released off screen.
// A slot of the first screen already plays its video (main.js): the live scene starts on the image the video shows, then replaces it.
import * as THREE from 'three';
import { createStage } from '../3d/core/stage.js';
import { FORMATS, formatDe } from './formats.js';
import { SEUILS, entier } from './debut.js';
import { fenetre } from './vue.js';
import { eclat } from './eclat.js';
import * as fusionOr from '../3d/scenes/fusion-or.js';
import * as modelesLocaux from '../3d/scenes/modeles-locaux.js';
import * as auditCarte from '../3d/scenes/audit-carte.js';
import * as agentLogiciels from '../3d/scenes/agent-logiciels.js';
import * as agentAnatomie from '../3d/scenes/agent-anatomie.js';
import * as offreFormation from '../3d/scenes/offre-formation.js';
import * as offreOutils from '../3d/scenes/offre-outils.js';
import * as offreSuivi from '../3d/scenes/offre-suivi.js';
import * as offreDonnees from '../3d/scenes/offre-donnees.js';
import * as introuvable from '../3d/scenes/introuvable.js';
import * as bigBang from '../3d/scenes/big-bang.js';

const SCENES = { 'fusion-or': fusionOr, 'modeles-locaux': modelesLocaux, 'audit-carte': auditCarte, 'agent-logiciels': agentLogiciels, 'agent-anatomie': agentAnatomie,
  'offre-formation': offreFormation, 'offre-outils': offreOutils, 'offre-suivi': offreSuivi, 'offre-donnees': offreDonnees, introuvable, 'big-bang': bigBang };

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => x * x * (3 - 2 * x);

function scrubProgress(sec) {
  const r = sec.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span > 0 ? clamp(-r.top / span) : 0;
}

class Slot {
  constructor(el) {
    this.el = el; this.name = el.dataset.scene; this.mod = SCENES[this.name];
    this.meta = { duration: 8, loop: true, poster: 0, stage: {}, ...this.mod.meta };
    // without the film grain, like the poster and the video (tools/rendu-scene.js): the swap shows no change of texture
    if (this.meta.stage.post) this.meta.stage = { ...this.meta.stage, post: { ...this.meta.stage.post, grain: 0 } };
    this.scrub = el.closest('[data-scrub]');
    this.from = +(el.dataset.from ?? 0); this.to = +(el.dataset.to ?? this.meta.duration);
    this.t = this.meta.poster || 0; this.lastT = -1;
    this.active = false; this.loading = false; this.visible = false; this.failed = false;
    // data-debut: the scene stays on its first image until most of the slot is on screen
    this.parti = !el.hasAttribute('data-debut');
    // data-plein: the canvas covers the whole hero, the symbol is drawn where its box (the anchor) sits,
    // so the star dive can bring it to the centre and fly through it without any box edge showing
    this.ancre = el.hasAttribute('data-plein') ? el.parentElement : null;
    this.hero = this.ancre ? el.closest('.hero') : null;
    this.lastP = -1;
    this.eclat = el.dataset.eclat ? eclat(el) : null;
  }
  async activate() {
    if (this.active || this.loading || this.failed) return;
    this.loading = true;
    try {
      if (this.ancre) {
        // the poster stays on the anchor until the first frame
        this.ancre.style.backgroundImage = this.el.style.backgroundImage;
        this.hero.classList.add('plein-3d');
      }
      const c = document.createElement('canvas');
      this.el.appendChild(c); this.canvas = c;
      const cap = +(this.el.dataset.dpr || 1.5);
      this.stage = createStage(c, { ...this.meta.stage, pixelRatio: Math.min(devicePixelRatio || 1, cap) });
      this.ctx = { THREE, stage: this.stage, scene: this.stage.scene, camera: this.stage.camera, renderer: this.stage.renderer, params: {}, meta: this.meta, ancre: this.ancre, plonge: 0 };
      const inst = (await this.mod.setup(this.ctx)) || {};
      this.update = inst.update || (() => {});
      this.active = true; this.lastT = -1; this.fresh = true; this.rendus = 0;
      this.resize();
    } catch (e) {
      console.warn('scene', this.name, e); this.failed = true; this.canvas?.remove();
    }
    this.loading = false;
  }
  deactivate() {
    if (!this.active) return;
    this.active = false;
    try {
      this.stage.scene.traverse(o => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => x.dispose?.()); });
      this.stage.dispose(); this.stage.renderer.forceContextLoss();
    } catch {}
    this.zone = null; this.el.classList.remove('deborde');
    this.canvas.remove(); this.canvas = null; this.stage = null;
    if (this.ancre) { this.hero.classList.remove('plein-3d'); this.ancre.style.backgroundImage = ''; }
  }
  resize() {
    if (!this.active) return;
    const w = Math.max(1, this.el.clientWidth), h = Math.max(1, this.el.clientHeight), z = this.zone;
    this.stage.setSize(z ? z.w : w, z ? z.h : h);
    const cam = this.stage.camera, a = w / h, base = 16 / 9;
    if (this.ancre) {
      // same size and place as when the scene filled the anchor box
      const er = this.el.getBoundingClientRect(), ar = this.ancre.getBoundingClientRect();
      const aa = ar.width / Math.max(1, ar.height);
      const zb = (aa < base ? Math.max(0.42, Math.pow(aa / base, 0.8)) : 1) * +(this.el.dataset.zoom || 1);
      cam.zoom = zb * ar.height / h;
      this.dx = ar.left - er.left + ar.width / 2 - w / 2; this.dy = ar.top - er.top + ar.height / 2 - h / 2;
      this.w = w; this.h = h; this.lastP = -1; this.cadre(); this.lastT = -1;
      return;
    }
    // the same framing as the poster and the video: a frame of their shape (16:9, or the slot's format) that
    // covers the slot, cropped in its middle; a frame narrower than 16:9 is zoomed out like tools/rendu-scene.js
    const f = formatDe(this.el), r = f ? FORMATS[f].r : base;
    const vw = a < r ? h * r : w, vh = a < r ? h : w / r;
    cam.aspect = r; cam.zoom = (this.meta.video?.zoom || 1) * (r < base ? Math.max(0.42, Math.pow(r / base, 0.8)) : 1);
    this.vue = [vw, vh, (vw - w) / 2, (vh - h) / 2, w, h];
    this.stage.finishPass?.uniforms.cadre.value.set((vw - w) / 2 / vw, (vh - h) / 2 / vh, w / vw, h / vh);
    this.vise();
  }
  // the frame keeps its place and its size on the page, whether the canvas fills the slot or the window
  vise() {
    const [vw, vh, x, y, w, h] = this.vue, z = this.zone;
    this.stage.camera.setViewOffset(vw, vh, z ? x - z.x : x, z ? y - z.y : y, z ? z.w : w, z ? z.h : h);
    this.stage.camera.updateProjectionMatrix();
    this.lastT = -1;
  }
  // meta.deborde [from, to]: between these two moments of the loop the scene is drawn over the whole window, past the
  // edges of its slot. The canvas stays in the page, where the window is, so it scrolls with it, and goes back to the
  // slot afterwards. Only when the middle of the slot is on screen as the moment comes, or, for a slot with a burst
  // (js/eclat.js), when the burst is drawn: ample. In a frame as tall as the page the window is the part on screen.
  deborde(t, ample) {
    const [de, a] = this.meta.deborde, dedans = this.visible && !this.fresh && t >= de && t < a;
    if (!dedans) { this.vu = false; if (this.zone) this.rentre(); return; }
    const r = this.el.getBoundingClientRect(), { y, w, h } = fenetre(), haut = r.top - y, z = this.zone;
    if (!this.vu) { this.vu = true; const m = haut + r.height / 2; this.large = ample ?? (m > 0 && m < h); }
    if (!this.large || (z && z.x === r.left && z.y === haut && z.w === w && z.h === h)) return;
    this.zone = { x: r.left, y: haut, w, h };
    this.el.classList.add('deborde');
    Object.assign(this.canvas.style, { left: `${-r.left}px`, top: `${-haut}px`, width: `${w}px`, height: `${h}px` });
    if (z && z.w === w && z.h === h) this.vise(); else this.resize();
  }
  rentre() {
    this.zone = null; this.el.classList.remove('deborde');
    Object.assign(this.canvas.style, { left: '', top: '', width: '', height: '' });
    this.resize();
  }
  // the first frames keep what the slot shows, so the swap is invisible: the pose of the poster, or the moment
  // its video has reached (the video is the same loop, started on the poster: tools/rendu-scene.js)
  depart() {
    const v = this.el.querySelector('video.vid.on');
    return v && !v.paused ? ((this.meta.poster || 0) + v.currentTime) % this.meta.duration : this.t;
  }
  // during the dive the symbol slides from its box to the centre of the screen
  cadre() {
    const p = window.plonge || 0;
    if (p === this.lastP) return false;
    this.lastP = p; this.ctx.plonge = p;
    const k = 1 - smooth(clamp(p / 0.45));
    const cam = this.stage.camera;
    cam.setViewOffset(this.w, this.h, -this.dx * k, -this.dy * k, this.w, this.h);
    cam.updateProjectionMatrix();
    return true;
  }
  // a slow machine (average frame over 24 ms, twice in a row) gets fewer pixels, down to 1 pixel per CSS pixel
  mesure(dt) {
    this.n = (this.n || 0) + 1; this.acc = (this.acc || 0) + dt;
    if (this.n < 30) return;
    const moy = this.acc / this.n; this.n = this.acc = 0;
    this.lent = moy > 0.024 ? (this.lent || 0) + 1 : 0;
    if (this.lent < 2) return;
    this.lent = 0;
    const r = this.stage.renderer, d = r.getPixelRatio();
    if (d > 1) { r.setPixelRatio(Math.max(1, d * 0.8)); this.resize(); this.stage.render(); }
  }
  frame(dt) {
    if (this.active && this.zone && !this.visible) this.rentre();
    if (!this.visible) this.eclat?.passe(-1, false);
    if (!this.active || !this.visible) return;
    if (!this.ancre && window.plonge < 1) return;   // during the dive only the hero draws
    let t;
    if (this.scrub) t = this.from + (this.to - this.from) * scrubProgress(this.scrub);
    else if (REDUCED) t = this.meta.repos ?? (this.meta.poster || 0);
    else if (this.fresh) t = this.t = this.depart();
    else { if (this.parti) this.t = (this.t + dt) % this.meta.duration; t = this.t; }
    const ample = this.eclat?.passe(t, !this.fresh && this.parti && !REDUCED);
    this.ctx.ample = ample ?? true;
    if (this.meta.deborde) this.deborde(t, ample);
    const bouge = this.ancre ? this.cadre() : false;
    if (this.ancre && window.plonge >= 1 && this.lastT >= 0) return;   // the dive is over: only papier shows
    if (t === this.lastT && !bouge && !this.fresh) return;
    this.lastT = t;
    this.ctx.fige = this.fresh;   // the scene does not follow the pointer yet (the poster was drawn facing ahead)
    this.update(t, this.ctx); this.stage.render(); this.mesure(dt);
    if (this.fresh && ++this.rendus >= 2) {
      this.fresh = false;
      const c = this.canvas;
      if (this.ancre) {
        // the hero: the canvas replaces the poster at once, on the same pose. A fade showed the
        // two renders through each other for a moment, and the symbol looked doubled (Gabriel, 4 and 5 December 2026).
        // Everything changes in this same task, right after the render, so no frame paints both.
        c.style.transition = 'none'; c.classList.add('on');
        this.ancre.style.backgroundImage = 'none';
      } else if (this.el.querySelector('.vid')) {
        c.classList.add('on');
        this.el.querySelectorAll('.vid').forEach(v => { v.pause?.(); v.remove(); });
      } else requestAnimationFrame(() => c?.classList.add('on'));
    }
  }
}

const slots = [...document.querySelectorAll('[data-scene]')].filter(el => SCENES[el.dataset.scene]).map(el => new Slot(el));
const byEl = new Map(slots.map(s => [s.el, s]));

// stacked layers (offers stage): only the current one holds a WebGL context; the previous one is
// released once it has faded out
const sync = s => {
  if (!s.el.hasAttribute('data-layer')) { if (s.near) s.activate(); return; }   // kept once built: no rebuild hitch on the way back
  clearTimeout(s.off);
  if (s.near && s.el.classList.contains('now')) s.activate();
  else if (!s.near) s.deactivate();
  else s.off = setTimeout(() => { if (!s.el.classList.contains('now')) s.deactivate(); }, 1000);
};
const near = new IntersectionObserver(es => es.forEach(e => { const s = byEl.get(e.target); s.near = e.isIntersecting; sync(s); }), { rootMargin: '500px 0px 500px 0px' });
addEventListener('couche', () => slots.forEach(s => { if (s.el.hasAttribute('data-layer')) { s.lastT = -1; sync(s); } }));
const seen = new IntersectionObserver(es => es.forEach(e => { const s = byEl.get(e.target); s.visible = e.isIntersecting; s.lastT = -1; }), { rootMargin: '0px' });
const debut = new IntersectionObserver(es => es.forEach(e => { if (entier(e)) { byEl.get(e.target).parti = true; debut.unobserve(e.target); } }), { threshold: SEUILS });
const ro = new ResizeObserver(es => es.forEach(e => byEl.get(e.target)?.resize()));
slots.forEach(s => { near.observe(s.el); seen.observe(s.el); ro.observe(s.el); if (!s.parti) debut.observe(s.el); });
// build every scene ahead of time, one by one, while the page is idle, so none is built mid-scroll
(window.requestIdleCallback || (f => setTimeout(f, 1200)))(async () => {
  for (const s of slots) { await s.activate(); await new Promise(r => setTimeout(r, 300)); }
}, { timeout: 3000 });

// text steps inside scrubbed sections
const scrubs = [...document.querySelectorAll('[data-scrub]')];
function steps() {
  for (const sec of scrubs) {
    const p = scrubProgress(sec);
    sec.style.setProperty('--p', p.toFixed(4));
    const items = sec.querySelectorAll('[data-step]');
    if (!items.length) continue;
    const n = items.length, k = Math.min(n - 1, Math.floor(p * n * 0.999));
    items.forEach((it, i) => it.classList.toggle('now', i === k));
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  steps();
  for (const s of slots) s.frame(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

