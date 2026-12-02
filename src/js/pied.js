// Footer: live time in Avignon, the Big Dipper with Alcor hidden next to Mizar (shown when the
// pointer comes close, the old eyesight test), and the gold spotlight on the giant wordmark.
const pied = document.querySelector('.pied');
if (pied) {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // time in Avignon
  const h = pied.querySelector('[data-heure]'), m = pied.querySelector('[data-moment]');
  const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
  const tic = () => {
    const [hh, mm] = fmt.format(new Date()).split(':');
    h.innerHTML = `${hh}<span class="sep">:</span>${mm}`;
    const n = +hh;
    m.textContent = n < 7 || n >= 21 ? 'à Avignon. Il fait nuit, les étoiles sont là.' : 'à Avignon. On est sans doute chez un client.';
  };
  tic(); setInterval(tic, 15000);

  // spotlight on the wordmark
  const geant = pied.querySelector('.geant');
  geant.parentElement.addEventListener('pointermove', e => {
    const r = geant.getBoundingClientRect();
    geant.style.setProperty('--mx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
    geant.style.setProperty('--my', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
  });

  // Big Dipper (positions from the real asterism, x flipped to read left to right)
  const ciel = pied.querySelector('.ciel'), c = ciel.querySelector('canvas'), g = c.getContext('2d');
  const S = { dubhe: [.08, .22, 2.1], merak: [.1, .62, 1.9], phecda: [.33, .72, 1.9], megrez: [.4, .42, 1.6],
    alioth: [.56, .4, 2.1], mizar: [.71, .3, 2], alkaid: [.92, .52, 2] };
  const L = [['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'], ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid']];
  const fond = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random() * .9 + .2, Math.random() * 6.28]);
  let W = 0, H = 0, ptr = null, vu = 0, trouve = false, visible = false;
  const taille = () => { const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const pos = ([x, y]) => { const w = Math.min(W * .86, 1100), x0 = (W - w) / 2; return [x0 + x * w, H * .2 + y * H * .66]; };
  const dessin = t => {
    g.clearRect(0, 0, W, H);
    for (const [x, y, r, p] of fond) { g.globalAlpha = .12 + .1 * Math.sin(t / 900 + p); g.fillStyle = '#efede8'; g.beginPath(); g.arc(x * W, y * H, r * .6, 0, 6.29); g.fill(); }
    g.globalAlpha = .28; g.strokeStyle = '#efede8'; g.lineWidth = 1; g.setLineDash([3, 5]);
    for (const [a, b] of L) { const [x1, y1] = pos(S[a]), [x2, y2] = pos(S[b]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    g.setLineDash([]);
    for (const k in S) { const [x, y] = pos(S[k]); const r = S[k][2]; g.globalAlpha = .85 + .15 * Math.sin(t / 700 + x); g.fillStyle = '#efede8'; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); }
    // Alcor: appears as the pointer nears Mizar
    const [mx, my] = pos(S.mizar), ax = mx + 9, ay = my - 7;
    const cible = ptr ? Math.max(0, 1 - Math.hypot(ptr[0] - mx, ptr[1] - my) / 140) : 0;
    vu += ((trouve ? 1 : cible) - vu) * .08;
    if (vu > .02) {
      g.globalAlpha = vu * .35; g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(ax, ay, 9 * vu, 0, 6.29); g.fill();
      g.globalAlpha = vu; g.beginPath(); g.arc(ax, ay, 1.6, 0, 6.29); g.fill();
    }
    if (!trouve && cible > .82) { trouve = true; ciel.classList.add('trouve'); }
    g.globalAlpha = 1;
  };
  const boucle = t => { if (visible) dessin(t); if (!reduit) requestAnimationFrame(boucle); };
  new ResizeObserver(() => { taille(); dessin(0); }).observe(c);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(c);
  const ou = e => { const r = c.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; if (reduit) dessin(0); };
  c.addEventListener('pointermove', ou);
  c.addEventListener('pointerdown', ou);
  c.addEventListener('pointerleave', () => { ptr = null; });
  requestAnimationFrame(boucle);
}
