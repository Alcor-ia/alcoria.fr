// Footer: live time in Avignon, and the giant "alcoria" drawn as a field of stars in 3D.
// The word is sampled from the brand font into a few thousand points with a little depth; the
// pointer tilts the whole field and pushes the stars aside as it passes; they spring back. The seven stars of the Big Dipper sit brighter across the word,
// linked by a fine line, and Alcor (the eyesight test the name comes from) shows up in gold
// when the pointer comes close to Mizar.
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

  const boite = pied.querySelector('.geant'), c = boite.querySelector('canvas'), g = c.getContext('2d');
  const MOT = 'alcoria';
  // Big Dipper, x/y as fractions of the word box (real asterism shape, flipped to read left to right)
  const OURSE = { dubhe: [.04, .30], merak: [.06, .78], phecda: [.30, .88], megrez: [.37, .50],
    alioth: [.54, .44], mizar: [.70, .30], alkaid: [.95, .58] };
  const TRAITS = [['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'], ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid']];

  let W = 0, H = 0, pts = [], boiteMot = null, vise = [0, 0], cible = [0, 0], ptr = null, vu = 0, trouve = false, visible = false;

  async function construire() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight; if (!W || !H) return;
    c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    try { await document.fonts.load('500 200px "Instrument Sans"'); } catch {}
    // sample the word into points
    const off = document.createElement('canvas'), o = off.getContext('2d');
    const ow = Math.min(1400, Math.round(W)), oh = Math.round(ow * H / W);
    off.width = ow; off.height = oh;
    let fs = oh * 1.05; o.font = `500 ${fs}px "Instrument Sans", "Helvetica Neue", Arial, sans-serif`;
    o.letterSpacing = '-0.05em';
    const mw = o.measureText(MOT).width; if (mw > ow * .96) { fs *= ow * .96 / mw; o.font = `500 ${fs}px "Instrument Sans", "Helvetica Neue", Arial, sans-serif`; }
    const tw = o.measureText(MOT).width;
    o.fillStyle = '#fff'; o.textBaseline = 'alphabetic';
    const base = oh * .86; o.fillText(MOT, (ow - tw) / 2, base);
    const data = o.getImageData(0, 0, ow, oh).data;
    const pas = Math.max(3, Math.round(ow / 260)), k = W / ow;
    pts = [];
    for (let y = 0; y < oh; y += pas) for (let x = 0; x < ow; x += pas) {
      if (data[(y * ow + x) * 4 + 3] > 128) {
        const jx = x + (Math.random() - .5) * pas, jy = y + (Math.random() - .5) * pas;
        pts.push({ x: jx * k - W / 2, y: jy * k - H / 2, z: (Math.random() - .5) * W * .05, r: Math.random() < .06 ? 1.5 : .55 + Math.random() * .6, p: Math.random() * 6.28, ox: 0, oy: 0, vx: 0, vy: 0 });
      }
    }
    // fit the word to the box whatever the font metrics did (letter-spacing support varies)
    let x0 = Infinity, x1 = -Infinity; for (const q of pts) { if (q.x < x0) x0 = q.x; if (q.x > x1) x1 = q.x; }
    const sc = Math.min(1, W * .94 / (x1 - x0)), cx = (x0 + x1) / 2;
    for (const q of pts) q.x = (q.x - cx) * sc;
    const motW = (x1 - x0) * sc;
    // a thin halo of loose stars around the word
    for (let i = 0; i < 160; i++) pts.push({ x: (Math.random() - .5) * W, y: (Math.random() - .5) * H, z: (Math.random() - .5) * W * .3, r: .4 + Math.random() * .5, p: Math.random() * 6.28, loin: true, ox: 0, oy: 0, vx: 0, vy: 0 });
    boiteMot = { x: -motW / 2, y: base * k - fs * .78 * k - H / 2, w: motW, h: fs * .78 * k };
    dessin(0);
  }

  // 3D: rotate around y then x, perspective
  const proj = (x, y, z, ry, rx) => {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const f = W * 1.4 / (W * 1.4 + z2);
    return [W / 2 + x1 * f, H / 2 + y1 * f, f];
  };
  const ourse = k => { const [u, v] = OURSE[k]; return [boiteMot.x + u * boiteMot.w, boiteMot.y + v * boiteMot.h, W * .02]; };

  function dessin(t) {
    if (!pts.length) return;
    vise[0] += (cible[0] - vise[0]) * .06; vise[1] += (cible[1] - vise[1]) * .06;
    const auto = reduit ? 0 : Math.sin(t / 4200) * .07;
    const ry = vise[0] + auto, rx = vise[1] + (reduit ? 0 : Math.cos(t / 5300) * .03);
    g.clearRect(0, 0, W, H);
    // word stars: pushed aside by the pointer like a hand through dust, springing back after; gold near it
    const R = Math.max(70, W * .085);
    for (const s of pts) {
      let [X, Y, f] = proj(s.x, s.y, s.z, ry, rx);
      if (ptr && !reduit) {
        const dx = X + s.ox - ptr[0], dy = Y + s.oy - ptr[1], d = Math.hypot(dx, dy) || 1;
        if (d < R) { const q = (1 - d / R) ** 2 * (s.loin ? 1.4 : 2.6); s.vx += dx / d * q; s.vy += dy / d * q; }
      }
      s.vx = (s.vx - s.ox * .045) * .86; s.vy = (s.vy - s.oy * .045) * .86;
      s.ox += s.vx; s.oy += s.vy;
      X += s.ox; Y += s.oy;
      const vit = Math.min(1, Math.hypot(s.vx, s.vy) / 3);
      let a = (s.loin ? .25 : .5) + .3 * Math.sin(t / 800 + s.p) + vit * .4;
      let or = 0;
      if (ptr) { const dd = Math.hypot(X - ptr[0], Y - ptr[1]); or = Math.max(0, 1 - dd / (W * .14)); }
      g.globalAlpha = Math.min(1, a + or * .6);
      g.fillStyle = or > .05 ? `rgb(${239 - 6 * or | 0},${237 - 41 * or | 0},${232 - 126 * or | 0})` : '#efede8';
      const r = s.r * f * (1 + or * .8);
      g.fillRect(X - r, Y - r, r * 2, r * 2);
    }
    // Big Dipper over the word
    const P = {}; for (const k in OURSE) P[k] = proj(...ourse(k), ry, rx);
    g.globalAlpha = .45; g.strokeStyle = '#e9c46a'; g.lineWidth = 1; g.setLineDash([2, 6]);
    g.beginPath(); for (const [a, b] of TRAITS) { g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); } g.stroke(); g.setLineDash([]);
    for (const k in P) {
      const [X, Y] = P[k];
      g.globalAlpha = .25; g.fillStyle = '#efede8'; g.beginPath(); g.arc(X, Y, 7, 0, 6.29); g.fill();
      g.globalAlpha = 1; g.beginPath(); g.arc(X, Y, 2.4, 0, 6.29); g.fill();
    }
    // Alcor
    const [mx, my] = P.mizar, ax = mx + 11, ay = my - 9;
    const proche = ptr ? Math.max(0, 1 - Math.hypot(ptr[0] - mx, ptr[1] - my) / 120) : 0;
    vu += ((trouve ? 1 : proche) - vu) * .1;
    if (vu > .02) {
      g.globalAlpha = vu * .35; g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(ax, ay, 12 * vu, 0, 6.29); g.fill();
      g.globalAlpha = vu; g.beginPath(); g.arc(ax, ay, 2, 0, 6.29); g.fill();
    }
    if (!trouve && proche > .8) { trouve = true; boite.classList.add('trouve'); }
    g.globalAlpha = 1;
  }

  const boucle = t => { if (visible) dessin(t); requestAnimationFrame(boucle); };
  const ou = e => {
    const r = c.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top];
    cible = [(ptr[0] / W - .5) * .8, -(ptr[1] / H - .5) * .5];
  };
  // the whole footer listens, so the sky already leans while the pointer is on the links above it
  pied.addEventListener('pointermove', ou);
  pied.addEventListener('pointerdown', ou);
  pied.addEventListener('pointerleave', () => { ptr = null; cible = [0, 0]; });
  let attente; new ResizeObserver(() => { clearTimeout(attente); attente = setTimeout(construire, 120); }).observe(c);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(c);
  requestAnimationFrame(boucle);
}
