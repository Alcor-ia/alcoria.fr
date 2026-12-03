// The companion: the Alcoria symbol as a small creature that follows the pointer closely.
// Lessons from Tom's site (Blip): never replace the real pointer (a lagging sprite makes people click
// next to things), keep a critically damped spring so it arrives without wobbling, let speed show in the
// body (lean, stretch), and switch it off for touch screens and reduced motion.
// It rides just below-right of the pointer, like an agent at your shoulder, and keeps up quickly. It spins a little as it travels, leans toward links when the pointer hovers one, and hops on a click.
// Colours follow the lockup: gold over the dark sections, ink over the light ones.
const fin = matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (fin) {
  const NS = 'http://www.w3.org/2000/svg';
  const LAMES = ['M16 16 L52.87 6.81 A38 38 0 0 1 25.2 52.87Z', 'M84 16 L93.19 52.87 A38 38 0 0 1 47.13 25.2Z',
    'M84 84 L47.13 93.19 A38 38 0 0 1 74.8 47.13Z', 'M16 84 L6.81 47.13 A38 38 0 0 1 52.87 74.8Z'];
  const el = document.createElement('div');
  el.className = 'compagnon';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="cp-corps"><svg viewBox="4.8 4.8 90.4 90.4" width="100%" height="100%">
    <g class="cp-lames"><path d="${LAMES[0]}" fill="var(--la)"/><path d="${LAMES[1]}" fill="var(--lb)"/><path d="${LAMES[2]}" fill="var(--la)"/><path d="${LAMES[3]}" fill="var(--lb)"/>
    <clipPath id="cp-cp"><path d="${LAMES[3]}"/></clipPath><g clip-path="url(#cp-cp)"><path d="${LAMES[0]}" fill="var(--la)"/></g></g></svg></div>`;
  document.body.appendChild(el);
  const corps = el.firstChild, lames = el.querySelector('.cp-lames');

  const TAILLE = 22, DX = 22, DY = 24;     // px; it rides just below-right of the pointer, like an agent at your shoulder
  const K = 260, C = 2 * Math.sqrt(K);     // quick, critically damped: it keeps up without wobbling
  const SOMBRES = '.hero, .presta, .contact, .pied';
  const sombreSous = el => !!el?.closest(SOMBRES) && !(el.closest('.hero') && document.documentElement.classList.contains('plonge-claire'));
  let x = -100, y = -100, vx = 0, vy = 0, px = -1, py = -1, vu = false, angle = 0, penche = 0;
  let dernierMvt = 0, saut = 0, survol = false, sombre = true, prochainTeinte = 0;

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    px = e.clientX; py = e.clientY; dernierMvt = performance.now();
    if (!vu) { vu = true; x = px + DX; y = py + DY; el.classList.add('on'); }
    survol = !!e.target.closest?.('a, button, [role="button"], .pied canvas');
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => el.classList.remove('on'));
  document.documentElement.addEventListener('pointerenter', () => { if (vu) el.classList.add('on'); });
  addEventListener('pointerdown', () => { saut = 1; });

  let t0 = performance.now();
  function frame(t) {
    const dt = Math.min(1 / 30, (t - t0) / 1000); t0 = t;
    if (vu) {
      // where it wants to be: just below-right of the pointer, a bit closer when hovering a link
      const k = survol ? .8 : 1, cx = px + DX * k, cy = py + DY * k;
      vx += (K * (cx - x) - C * vx) * dt; vy += (K * (cy - y) - C * vy) * dt;
      x += vx * dt; y += vy * dt;
      const v = Math.hypot(vx, vy);
      angle += vx * dt * .35;                                         // rolls a little in the direction it goes
      penche += ((survol ? -10 * Math.sign(px - x || 1) : Math.max(-14, Math.min(14, vx * .02))) - penche) * .12;
      const etire = Math.min(.16, v / 5200);
      const repos = t - dernierMvt > 1800;
      const bob = repos ? Math.sin(t / 520) * 2 : 0;
      saut = Math.max(0, saut - dt * 3.2);
      const hop = Math.sin(saut * Math.PI) * 7, ecrase = 1 - Math.sin(saut * Math.PI) * .12;
      el.style.transform = `translate3d(${(x - TAILLE / 2).toFixed(1)}px,${(y - TAILLE / 2 + bob - hop).toFixed(1)}px,0)`;
      const ang = Math.atan2(vy, vx);
      corps.style.transform = `rotate(${penche.toFixed(2)}deg) rotate(${ang.toFixed(3)}rad) scale(${(1 + etire).toFixed(3)},${(1 / (1 + etire)).toFixed(3)}) rotate(${(-ang).toFixed(3)}rad) scale(${(survol ? 1.18 : 1) * (2 - ecrase)},${(survol ? 1.18 : 1) * ecrase})`;
      lames.setAttribute('transform', `rotate(${angle.toFixed(1)} 50 50)`);
      // gold over dark sections, ink over light ones (checked a few times per second)
      if (t > prochainTeinte) {
        prochainTeinte = t + 180;
        el.style.visibility = 'hidden';
        const sous = document.elementFromPoint(Math.max(0, Math.min(innerWidth - 1, x)), Math.max(0, Math.min(innerHeight - 1, y)));
        el.style.visibility = '';
        const s = sombreSous(sous);
        if (s !== sombre) { sombre = s; el.classList.toggle('clair', !s); }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
