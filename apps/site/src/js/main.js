import './plonge.js';
import './ui.js';

// the contact form becomes interactive (React) only when its section comes near
const ile = document.querySelector('[data-ile]');
if (ile) new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); import('./contact.js'); } }, { rootMargin: '900px 0px' }).observe(ile);

// Decides how the scenes play. Each slot shows its poster first (a CSS background, so it paints with the page).
// - Light mode (phones, tablets, and any machine without a real GPU, with little memory or few cores, or
//   asking to save data): looping videos rendered from the same studio scenes. No three.js at all: building a
//   live scene froze a phone for seconds (5 December 2026).
// - Other desktops: the live three.js scenes (scenes3d.js), loaded once the page has loaded and is idle.
// - Reduced motion, light mode: the posters stay, nothing is downloaded.
// The swap is invisible: each video starts on the poster's pose (tools/videos-depart.js) and replaces it at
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
    e.target.style.backgroundImage = e.target.dataset.poster; io.unobserve(e.target);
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

function videos() {
  if (reduced || !slots.length) return;
  const visible = new Set(), vids = [];
  const parked = v => v.parentElement.hasAttribute('data-layer') && !v.parentElement.classList.contains('now');
  const tryPlay = v => {
    if (!v.src || document.hidden) return;
    if (parked(v)) { v.pause(); return; }
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  };
  // shown on the first frame actually painted (requestVideoFrameCallback), or a moment after 'playing' where it is missing
  const montre = v => {
    if (v.dataset.vu) return; v.dataset.vu = '1';
    const on = () => v.classList.add('on');
    if (v.requestVideoFrameCallback) { v.requestVideoFrameCallback(on); setTimeout(on, 400); }
    else setTimeout(on, 60);
  };
  // the file itself first (it streams, and Cloudflare answers Range requests); if the browser refuses it (a host
  // that ignores Range, which Safari needs), the whole file is fetched and played from a blob: URL
  const load = v => {
    if (v.dataset.etat) return; v.dataset.etat = 'direct';
    v.src = v.dataset.src; v.load();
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
  for (const el of slots) {
    const v = document.createElement('video');
    // iOS plays inline and without a tap only if these are set before the source
    v.setAttribute('muted', ''); v.muted = true; v.defaultMuted = true;
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.playsInline = true;
    v.setAttribute('loop', ''); v.loop = true;
    v.setAttribute('autoplay', '');
    v.setAttribute('preload', 'auto'); v.disablePictureInPicture = true;
    v.setAttribute('disableremoteplayback', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.dataset.src = el.dataset.video || `v/${el.dataset.scene}.mp4`;
    v.className = 'vid';
    v.addEventListener('playing', () => montre(v));
    v.addEventListener('canplay', () => { if (visible.has(v)) tryPlay(v); });
    v.addEventListener('error', () => repli(v));
    el.appendChild(v); vids.push(v);
    near.observe(v); seen.observe(v);
  }
  // autoplay refused (iOS Low Power Mode): the poster stays, and the first touch starts what is on screen
  const kick = () => visible.forEach(tryPlay);
  for (const ev of ['touchend', 'click', 'scroll']) addEventListener(ev, kick, { passive: true });
  addEventListener('couche', () => vids.forEach(v => visible.has(v) ? tryPlay(v) : v.pause()));
  document.addEventListener('visibilitychange', () => document.hidden ? vids.forEach(v => v.pause()) : kick());
}

// what is not on the first screen starts once the page has loaded: the first paint does not wait for it
// (one idle moment each, so none of them makes a long task with the others)
apresChargement(() => import('./essaim.js').then(() => apresChargement(() => import('./pied.js').then(() => apresChargement(() => import('./compagnon.js'))))));

// light mode is known at once on phones; elsewhere the GPU check waits for the page to have loaded
// ?3d=1 or ?3d=0 forces one mode, to check either on any machine
const force = new URLSearchParams(location.search).get('3d');
if (force === '1') apresChargement(() => import('./scenes3d.js'));
else if (force === '0' || coarse || modeste()) apresChargement(videos);
else apresChargement(() => { if (sansGPU()) videos(); else import('./scenes3d.js'); });
