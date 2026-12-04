// The swarm next to the training figure: one Alcoria symbol per person trained (data-essaim).
// The symbols light up when the block comes into view, then turn by a quarter (same shape after the turn)
// when the pointer passes near them, and now and then on their own. Nothing moves with reduced motion.
const E = document.querySelector('[data-essaim]');
if (E) {
  const n = +E.dataset.essaim || 0;
  let h = '';
  for (let i = 0; i < n; i++) h += `<svg style="--i:${i % 10 + Math.floor(i / 10) * 1.5};--r:${i * 137 % 360}deg"><use href="#alc"/></svg>`;
  E.innerHTML = h;
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { E.classList.add('vu'); o.disconnect(); } }, { threshold: 0.35 }).observe(E);

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const S = [...E.children], A = new Map();
    let actif = false, pret = false;
    const tourne = (s, sens = 1) => {
      const t = performance.now(); if (t - (s._t || 0) < 650) return; s._t = t;
      const a = (A.get(s) || 0) + 90 * sens; A.set(s, a); s.style.transform = `rotate(${a}deg)`;
    };
    new IntersectionObserver(([e]) => { actif = e.isIntersecting; if (actif && !pret) setTimeout(() => { pret = true; E.classList.add('pret'); }, 1800); }).observe(E);
    const vivre = () => {
      if (actif && pret && !document.hidden) { const k = Math.random() < .25 ? 2 : 1; for (let j = 0; j < k; j++) tourne(S[Math.random() * S.length | 0], Math.random() < .5 ? 1 : -1); }
      setTimeout(vivre, 500 + Math.random() * 1600);
    };
    vivre();
    E.addEventListener('pointermove', ev => {
      if (!pret) return;
      const R = Math.max(40, E.clientWidth / 7);
      for (const s of S) { const b = s.getBoundingClientRect(); if (Math.hypot(b.left + b.width / 2 - ev.clientX, b.top + b.height / 2 - ev.clientY) < R) tourne(s, ev.movementX < 0 ? -1 : 1); }
    }, { passive: true });
  }
}
