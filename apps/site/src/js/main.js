// Decides how the scenes play. Phones and tablets get light looping videos (rendered from the same
import './plonge.js';
import './ui.js';
import './pied.js';
import './compagnon.js';

// the contact form becomes interactive (React) only when its section comes near
const ile = document.querySelector('[data-ile]');
if (ile) new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); import('./contact.js'); } }, { rootMargin: '900px 0px' }).observe(ile);
// studio scenes); desktops get the live three.js scenes, loaded only then (app3d.js).
// iOS notes: each video is fetched whole and played from a blob: URL (Safari will not play mp4 from a
// server that ignores Range requests), attributes are set before the source, and if autoplay is refused
// (Low Power Mode) the first tap anywhere starts the visible ones. The poster stays visible meanwhile.
const slots = [...document.querySelectorAll('[data-scene]')];
const coarse = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 820;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (coarse) {
  const vids = [];
  const visible = new Set();
  const parked = v => v.parentElement.hasAttribute('data-layer') && !v.parentElement.classList.contains('now');
  const tryPlay = v => { if (!v.src) return; if (parked(v)) { v.pause(); return; } const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  const load = v => {
    if (v.dataset.loading) return; v.dataset.loading = '1';
    fetch(v.dataset.src).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(b => { v.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); v.load(); if (visible.has(v)) tryPlay(v); })
      .catch(() => { v.src = v.dataset.src; if (visible.has(v)) tryPlay(v); });
  };
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) load(e.target); }), { rootMargin: '700px 0px' });
  const seen = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { visible.add(v); tryPlay(v); } else { visible.delete(v); v.pause(); }
  }), { threshold: 0.05 });
  for (const el of slots) {
    const v = document.createElement('video');
    v.setAttribute('muted', ''); v.muted = true; v.defaultMuted = true;
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.playsInline = true;
    v.setAttribute('loop', ''); v.loop = true;
    v.setAttribute('autoplay', '');
    v.setAttribute('preload', 'auto'); v.disablePictureInPicture = true;
    v.dataset.src = `v/${el.dataset.scene}.mp4`;
    v.className = 'vid';
    v.addEventListener('playing', () => v.classList.add('on'));
    v.addEventListener('canplay', () => { if (visible.has(v)) tryPlay(v); });
    el.appendChild(v); vids.push(v);
    near.observe(v); seen.observe(v);
  }
  // autoplay refused (Low Power Mode): the first touch starts what is on screen
  const kick = () => visible.forEach(tryPlay);
  for (const ev of ['touchend', 'click', 'scroll']) addEventListener(ev, kick, { passive: true });
  addEventListener('couche', () => vids.forEach(v => visible.has(v) ? tryPlay(v) : v.pause()));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  // the hero video shows first; the live hero scene is then built in the background and takes over
  // (the dive zooms a lot on the star: a video frame blurs, real geometry stays sharp)
  if (!reduced && document.querySelector('[data-plein]')) {
    const go = () => setTimeout(() => { window.heroSeul = true; import('./scenes3d.js'); }, 600);
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  }
} else {
  import('./scenes3d.js');
}
