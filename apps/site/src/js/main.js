import { activerPlonge } from './plonge.js';
import './ui.js';
import './nav.js';
import './webmcp.js';
import './sommaire.js';
import './frise.js';
import './schema.js';
import './ligne.js';
import './cartes.js';
import './agent-schema.js';
import './demo-echelle.js';
import './faq.js';
import './film.js';
import './vision.js';
import { formatDe } from './formats.js';
import { SEUILS, entier } from './debut.js';
import { eclat } from './eclat.js';

document.documentElement.classList.add('js');

// the contact form becomes interactive (React) only when its section comes near
const ile = document.querySelector('[data-ile]');
if (ile) new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); import('./contact.js'); } }, { rootMargin: '900px 0px' }).observe(ile);

// Decides how the scenes play. Each slot shows its poster first (a CSS background, so it paints with the page).
// - Light mode (phones, tablets, and any machine without a real GPU, with little memory or few cores, or
//   asking to save data): looping videos rendered from the same studio scenes. No three.js at all: building a
//   live scene froze a phone for seconds (5 December 2026).
// - Other desktops: the live three.js scenes (scenes3d.js), loaded once the page has loaded and is idle. The
//   scene of the first screen does not wait for them: its video starts with the page, and the live scene takes
//   over on the image the video shows (a header stayed still for a second or more, Gabriel, 9 December 2026).
// - Reduced motion, light mode: the posters stay, nothing is downloaded.
// The swap is invisible: each video starts on the poster's pose (tools/rendu-scene.js) and replaces it at
// once, on its first painted frame, with no fade (a fade over a moving video showed two images at once).
const slots = [...document.querySelectorAll('[data-scene]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 820;
const nav = navigator;
const modeste = () => nav.connection?.saveData || (nav.deviceMemory && nav.deviceMemory < 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency < 4);

// posters below the first screen (Scene differe): set when they come within two screens
const differes = document.querySelectorAll('[data-poster]');
if (differes.length) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.style.backgroundImage = (reduced && e.target.dataset.repos) || e.target.dataset.poster; io.unobserve(e.target);
    if (e.target.dataset.posterFormat) e.target.style.setProperty('--pf', e.target.dataset.posterFormat);
  }), { rootMargin: '200% 0px' });
  differes.forEach(el => io.observe(el));
}

// software rendering (SwiftShader, llvmpipe, Microsoft Basic Render...) or a GPU the browser itself flags as slow
function sansGPU() {
  try {
    const c = document.createElement('canvas'), o = { failIfMajorPerformanceCaveat: true };
    const gl = c.getContext('webgl2', o) || c.getContext('webgl', o);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r);
  } catch { return true; }
}

const apresChargement = f => {
  const go = () => (window.requestIdleCallback || (g => setTimeout(g, 200)))(f, { timeout: 2000 });
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
};

function videos(slots) {
  if (reduced || !slots.length) return;
  const visible = new Set(), vids = [];
  const parked = v => v.parentElement.hasAttribute('data-layer') && !v.parentElement.classList.contains('now');
  // iOS refuses to start any video without a tap in Low Power Mode (Tom's iPhone, 5 December 2026: everything
  // stayed still). The slot then gets the same loop as an animated WebP, which every browser plays on its own in
  // every mode. Not AVIF: Safari shows an animated AVIF as a still image on some iPhones.
  const anime = v => {
    if (v.dataset.anim === 'oui' || !v.isConnected) return; v.dataset.anim = 'oui';
    const img = new Image(); img.className = 'vid'; img.alt = ''; img.decoding = 'async';
    img.src = v.dataset.animSrc;
    const pose = () => {
      if (!v.isConnected) return;
      v.parentElement.appendChild(img); visible.delete(v); v.pause(); v.removeAttribute('src'); v.load(); v.remove();
      requestAnimationFrame(() => { img.classList.add('on'); img.depuis = performance.now(); });
    };
    // Safari can reject decode() of a large animated WebP that still plays once in the page
    img.decode().then(pose, () => img.complete && img.naturalWidth ? pose() : img.addEventListener('load', pose, { once: true }));
  };
  const tryPlay = v => {
    if (!v.src || !v.isConnected || document.hidden) return;
    if (parked(v)) { v.pause(); return; }
    const p = v.play();
    if (p && p.catch) p.catch(e => { if (e && e.name === 'NotAllowedError') anime(v); });
    // a browser can also leave the video still without refusing anything
    clearTimeout(v.attente);
    v.attente = setTimeout(() => { if (v.paused && v.readyState >= 1 && visible.has(v) && !document.hidden && !parked(v)) anime(v); }, 2500);
  };
  // shown on the first frame actually painted (requestVideoFrameCallback), or a moment after 'playing' where it is missing
  const montre = v => {
    if (v.dataset.vu) return; v.dataset.vu = '1';
    const on = () => v.classList.add('on');
    if (v.requestVideoFrameCallback) { v.requestVideoFrameCallback(on); setTimeout(on, 400); }
    else setTimeout(on, 60);
  };
  // the file itself first (it streams, and Cloudflare answers Range requests); if the browser refuses it (a host
  // that ignores Range, which Safari needs), the whole file is fetched and played from a blob: URL.
  // play() is called right away: iOS loads nothing more than the metadata until it is asked to play, so waiting
  // for 'canplay' left every video still on iPhone.
  const load = v => {
    if (v.dataset.etat) return; v.dataset.etat = 'direct';
    v.src = v.dataset.src; v.load();
    if (visible.has(v)) tryPlay(v);
  };
  const repli = v => {
    if (v.dataset.etat !== 'direct') return; v.dataset.etat = 'blob';
    fetch(v.dataset.src).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(b => { v.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); v.load(); tryPlay(v); })
      .catch(() => {});
  };
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) load(e.target); }), { rootMargin: '600px 0px' });
  const seen = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { visible.add(v); tryPlay(v); } else { visible.delete(v); v.pause(); }
  }), { threshold: 0.01 });
  // data-debut: nothing plays before the whole slot is on screen; from then on it behaves like the others
  const enAttente = new Set();
  const part = v => { if (!enAttente.delete(v)) return; debut.unobserve(v); seen.observe(v); };
  const debut = new IntersectionObserver(es => es.forEach(e => { if (entier(e)) part(e.target); }), { threshold: SEUILS });
  // the same check from the box itself: inside an embedding frame or on some WebKit builds the observer never reports the full ratio
  const verifie = () => enAttente.forEach(v => {
    const r = v.getBoundingClientRect(), h = innerHeight;
    if (r.height && ((r.top >= -2 && r.bottom <= h + 2) || Math.min(r.bottom, h) - Math.max(r.top, 0) >= h * .8)) part(v);
  });
  for (const ev of ['scroll', 'resize', 'touchend']) addEventListener(ev, verifie, { passive: true });
  for (const el of slots) {
    const v = document.createElement('video');
    // iOS plays inline and without a tap only if these are set before the source
    v.setAttribute('muted', ''); v.muted = true; v.defaultMuted = true;
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.playsInline = true;
    v.setAttribute('loop', ''); v.loop = true;
    const attend = el.hasAttribute('data-debut');
    if (!attend) v.setAttribute('autoplay', '');
    v.setAttribute('preload', 'auto'); v.disablePictureInPicture = true;
    v.setAttribute('disableremoteplayback', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    const f = formatDe(el);
    v.dataset.src = (f && el.dataset.videoFormat) || el.dataset.video || `v/${el.dataset.scene}.mp4`;
    v.dataset.animSrc = (f && el.dataset.animFormat) || el.dataset.anim || `a/${el.dataset.scene}.webp`;
    v.className = 'vid';
    v.addEventListener('playing', () => montre(v));
    for (const ev of ['loadedmetadata', 'canplay']) v.addEventListener(ev, () => { if (visible.has(v) && v.paused) tryPlay(v); });
    v.addEventListener('error', () => repli(v));
    el.appendChild(v); vids.push(v);
    near.observe(v);
    if (attend) { enAttente.add(v); debut.observe(v); } else seen.observe(v);
  }
  // a tap also starts what is on screen (a browser that refused autoplay for another reason)
  const kick = () => visible.forEach(v => { if (v.paused) tryPlay(v); });
  for (const ev of ['touchend', 'click', 'scroll']) addEventListener(ev, kick, { passive: true });
  addEventListener('couche', () => vids.forEach(v => visible.has(v) ? tryPlay(v) : v.pause()));
  document.addEventListener('visibilitychange', () => document.hidden ? vids.forEach(v => v.pause()) : kick());
}

// a slot whose scene bursts over the whole window (data-eclat, js/eclat.js) and plays as a video: the burst follows
// the time of the video; of the animated WebP only the moment it was shown is known, and its loop lasts as long
function eclats(slots) {
  if (reduced) return;
  for (const el of slots.filter(el => el.dataset.eclat)) {
    const e = eclat(el);
    let vu = false, tourne = false;
    const temps = () => {
      const m = el.querySelector('.vid.on');
      if (!m) return -1;
      if (m.tagName === 'VIDEO') return m.paused ? -1 : m.currentTime;
      return m.depuis ? (performance.now() - m.depuis) / 1000 % e.boucle : -1;
    };
    const suit = () => {
      if (!vu) { tourne = false; e.passe(-1, false); return; }
      e.passe(temps(), true); requestAnimationFrame(suit);
    };
    new IntersectionObserver(es => { vu = es.at(-1).isIntersecting; if (vu && !tourne) { tourne = true; requestAnimationFrame(suit); } }).observe(el);
  }
}

// what is not on the first screen starts once the page has loaded: the first paint does not wait for it
// (one idle moment each, so none of them makes a long task with the others)
apresChargement(() => import('./essaim.js').then(() => apresChargement(() => import('./pied.js'))));

// light mode is known at once on phones; elsewhere the GPU check waits for the page to have loaded
// ?3d=1 or ?3d=0 forces one mode, to check either on any machine
const force = new URLSearchParams(location.search).get('3d');
// the star dive comes with the live 3D only
const enDirect = () => { activerPlonge(); import('./scenes3d.js'); };
// the scenes of the first screen a video can stand for: not the hero of the home page (the dive needs its canvas),
// nor a scene the scroll drives
const premiers = slots.filter(el => !el.dataset.poster && !el.hasAttribute('data-plein') && !el.hasAttribute('data-layer') && !el.closest('[data-scrub]'));
const autres = slots.filter(el => !premiers.includes(el));
if (force === '0' || (force !== '1' && (coarse || modeste()))) apresChargement(() => { videos(slots); eclats(slots); });
else {
  videos(premiers);
  apresChargement(() => { if (force !== '1' && sansGPU()) { videos(autres); eclats(autres); } else enDirect(); });
}
