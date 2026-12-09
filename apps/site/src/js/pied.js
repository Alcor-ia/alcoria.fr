// Footer: live time in Avignon, and the giant "Alcoria" drawn as a field of stars in 3D.
// The word is sampled from the brand font into a few thousand points with a little depth. The "o" is
// replaced by the symbol, sampled the same way in gold. The seven stars of the Big Dipper sit on the
// letters themselves (top and foot of the l, the c, the arm of the r, the dot of the i, the a), and the
// dot of the i is Mizar: Alcor, the eyesight test the name comes from, shows up beside it in gold when the
// pointer comes close. The pointer tilts the field and pushes the stars aside; they spring back.
const pied = document.querySelector('.pied');
if (pied) {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // time in Avignon
  const h = pied.querySelector('[data-heure]');
  const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
  const tic = () => {
    const [hh, mm] = fmt.format(new Date()).split(':');
    h.innerHTML = `${hh}<span class="sep">:</span>${mm}`;
  };
  tic(); setInterval(tic, 15000);

  const boite = pied.querySelector('.geant'), c = boite.querySelector('canvas'), g = c.getContext('2d');
  const FONTE = '"Sora", "Helvetica Neue", Arial, sans-serif';
  // the symbol, as in the charte (viewBox 4.8 4.8 90.4 90.4); blade 1 is drawn again inside blade 4 (interlock)
  const LAMES = ['M16 16 L52.87 6.81 A38 38 0 0 1 25.2 52.87Z', 'M84 16 L93.19 52.87 A38 38 0 0 1 47.13 25.2Z',
    'M84 84 L47.13 93.19 A38 38 0 0 1 74.8 47.13Z', 'M16 84 L6.81 47.13 A38 38 0 0 1 52.87 74.8Z'];
  const TRAITS = [['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'], ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid']];
  const COUL = { mot: [239, 237, 232], a: [250, 187, 60], b: [250, 187, 60] };   // the symbol in one gold (no two-tone logo)

  let W = 0, H = 0, pts = [], ourse = {}, vise = [0, 0], cible = [0, 0], ptr = null, vu = 0, trouve = false, visible = false;

  async function construire() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight; if (!W || !H) return;
    c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    try { await document.fonts.load(`500 200px ${FONTE}`); } catch {}
    const off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true });
    const ow = Math.min(1400, Math.round(W)), oh = Math.round(ow * H / W);
    off.width = ow; off.height = oh;
    let fs = oh * 1.05;
    const police = () => { o.font = `500 ${fs}px ${FONTE}`; o.letterSpacing = '-0.05em'; };
    police();
    const largeur = s => o.measureText(s).width;
    // layout: "Alc", the symbol in place of the o (its own width, a small gap on each side), "ria"
    let xh, S, gap, wAlc, wRia, total;
    const mesure = () => {
      xh = o.measureText('o').actualBoundingBoxAscent; S = xh * 1.15; gap = xh * .1;
      wAlc = largeur('Alc'); wRia = largeur('ria'); total = wAlc + gap * 2 + S + wRia;
    };
    mesure();
    if (total > ow * .96) { fs *= ow * .96 / total; police(); mesure(); }
    const x0 = (ow - total) / 2, base = oh * .86, xRia = x0 + wAlc + gap * 2 + S;
    const bornes = { 0: [x0, x0 + largeur('A')], 1: [x0 + largeur('A'), x0 + largeur('Al')], 2: [x0 + largeur('Al'), x0 + wAlc],
      3: [x0 + wAlc, xRia], 4: [xRia, xRia + largeur('r')], 5: [xRia + largeur('r'), xRia + largeur('ri')], 6: [xRia + largeur('ri'), xRia + wRia] };
    o.fillStyle = '#fff'; o.textBaseline = 'alphabetic';
    o.fillText('Alc', x0, base); o.fillText('ria', xRia, base);
    const mot = o.getImageData(0, 0, ow, oh).data;
    // the symbol in the o's place, a little larger than the x-height, centred on it
    o.clearRect(0, 0, ow, oh);
    const cx0 = (bornes[3][0] + bornes[3][1]) / 2, cy0 = base - xh / 2;
    o.save(); o.translate(cx0 - S / 2, cy0 - S / 2); o.scale(S / 90.4, S / 90.4); o.translate(-4.8, -4.8);
    const P = LAMES.map(s => new Path2D(s));
    o.fillStyle = '#f00'; o.fill(P[0]); o.fill(P[2]); o.fillStyle = '#0f0'; o.fill(P[1]); o.fill(P[3]);
    o.clip(P[3]); o.fillStyle = '#f00'; o.fill(P[0]); o.restore();
    const sym = o.getImageData(0, 0, ow, oh).data;

    const pas = Math.max(3, Math.round(ow / 260)), k = W / ow;
    pts = [];
    const etoile = (x, y, ton, lettre) => ({ x, y, z: (Math.random() - .5) * W * .05, r: Math.random() < .06 ? 1.5 : .55 + Math.random() * .6, p: Math.random() * 6.28, ton, lettre, ox: 0, oy: 0, vx: 0, vy: 0 });
    const lettreDe = x => { for (const i in bornes) if (x >= bornes[i][0] && x < bornes[i][1]) return +i; return -1; };
    for (let y = 0; y < oh; y += pas) for (let x = 0; x < ow; x += pas) {
      const i = (y * ow + x) * 4, jx = x + (Math.random() - .5) * pas, jy = y + (Math.random() - .5) * pas;
      if (mot[i + 3] > 128) pts.push(etoile(jx, jy, 'mot', lettreDe(x)));
      else if (sym[i + 3] > 128) pts.push(etoile(jx, jy, sym[i] > sym[i + 1] ? 'a' : 'b', 3));
    }
    // fit the word to the box whatever the font metrics did, then move to centred screen units
    let a0 = Infinity, a1 = -Infinity; for (const q of pts) { if (q.x < a0) a0 = q.x; if (q.x > a1) a1 = q.x; }
    const sc = Math.min(1, ow * (W < 600 ? .84 : .94) / (a1 - a0)) * k, mx = (a0 + a1) / 2;
    for (const q of pts) { q.x = (q.x - mx) * sc; q.y = q.y * k - H / 2; }

    // the Big Dipper, on the letters' own stars
    const de = n => pts.filter(q => q.lettre === n);
    const plus = (arr, f) => arr.reduce((b, q) => (f(q) > f(b) ? q : b));
    const l = de(1), cc = de(2), r = de(4), ii = de(5), a = de(6);
    const pointI = ii.filter(q => q.y < Math.min(...ii.map(t => t.y)) + xh * k * .32);  // the dot of the i
    const mzx = pointI.reduce((s, q) => s + q.x, 0) / pointI.length, mzy = pointI.reduce((s, q) => s + q.y, 0) / pointI.length;
    ourse = {
      dubhe: plus(l, q => -q.y), merak: plus(l, q => q.y),
      phecda: plus(cc, q => q.x + q.y * .6), megrez: plus(cc, q => q.x - q.y * .6),
      alioth: plus(r, q => q.x - q.y), mizar: plus(pointI, q => -Math.hypot(q.x - mzx, q.y - mzy)),
      alkaid: plus(a, q => q.x - q.y * .4),
    };
    for (const n in ourse) { ourse[n].ourse = true; ourse[n].z = W * .015; }
    // a thin halo of loose stars around the word
    for (let i = 0; i < 160; i++) pts.push({ x: (Math.random() - .5) * W, y: (Math.random() - .5) * H, z: (Math.random() - .5) * W * .3, r: .4 + Math.random() * .5, p: Math.random() * 6.28, ton: 'mot', loin: true, ox: 0, oy: 0, vx: 0, vy: 0 });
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
  const halo = (X, Y, rayon, rgb, alpha) => {
    const gr = g.createRadialGradient(X, Y, 0, X, Y, rayon);
    gr.addColorStop(0, `rgba(${rgb},${alpha})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(X, Y, rayon, 0, 6.29); g.fill();
  };

  function dessin(t) {
    if (!pts.length) return;
    vise[0] += (cible[0] - vise[0]) * .06; vise[1] += (cible[1] - vise[1]) * .06;
    const auto = reduit ? 0 : Math.sin(t / 4200) * .07;
    const ry = vise[0] + auto, rx = vise[1] + (reduit ? 0 : Math.cos(t / 5300) * .03);
    g.clearRect(0, 0, W, H);
    const R = Math.max(70, W * .085);
    for (const s of pts) {
      let [X, Y, f] = proj(s.x, s.y, s.z, ry, rx);
      if (ptr && !reduit) {
        const dx = X + s.ox - ptr[0], dy = Y + s.oy - ptr[1], dd = Math.hypot(dx, dy) || 1;
        if (dd < R) { const q = (1 - dd / R) ** 2 * (s.loin ? 1.4 : s.ourse ? 1.2 : 2.6); s.vx += dx / dd * q; s.vy += dy / dd * q; }
      }
      s.vx = (s.vx - s.ox * .045) * .86; s.vy = (s.vy - s.oy * .045) * .86;
      s.ox += s.vx; s.oy += s.vy;
      s.X = X + s.ox; s.Y = Y + s.oy; s.f = f;
      if (s.ourse) continue;
      const vit = Math.min(1, Math.hypot(s.vx, s.vy) / 3);
      const or = ptr ? Math.max(0, 1 - Math.hypot(s.X - ptr[0], s.Y - ptr[1]) / (W * .14)) : 0;
      const sym = s.ton !== 'mot';
      g.globalAlpha = Math.min(1, (s.loin ? .25 : sym ? .62 : .5) + .3 * Math.sin(t / 800 + s.p) + vit * .4 + or * .6);
      const [cr, cg, cb] = COUL[s.ton];
      g.fillStyle = !sym && or > .05 ? `rgb(${cr - 6 * or | 0},${cg - 41 * or | 0},${cb - 126 * or | 0})` : `rgb(${cr},${cg},${cb})`;
      const rr = s.r * f * (1 + or * .8) * (sym ? 1.15 : 1);
      g.fillRect(s.X - rr, s.Y - rr, rr * 2, rr * 2);
    }
    // the Big Dipper: a fine line between letters' stars, which warms up as the pointer comes near
    const O = ourse, pres = n => ptr ? Math.max(0, 1 - Math.hypot(O[n].X - ptr[0], O[n].Y - ptr[1]) / (W * .2)) : 0;
    g.lineWidth = 1; g.lineCap = 'round';
    for (const [p, q] of TRAITS) {
      const chaud = Math.max(pres(p), pres(q));
      g.globalAlpha = .16 + chaud * .4; g.strokeStyle = chaud > .05 ? '#fabb3c' : '#efede8';
      g.beginPath(); g.moveTo(O[p].X, O[p].Y); g.lineTo(O[q].X, O[q].Y); g.stroke();
    }
    g.globalAlpha = 1;
    for (const n in O) {
      const s = O[n], sc = .85 + .15 * Math.sin(t / 900 + s.p), rayon = Math.max(9, W * .009) * s.f;
      halo(s.X, s.Y, rayon * 1.6 * sc, '239,237,232', .22);
      halo(s.X, s.Y, rayon * .45, '255,253,247', .95);
    }
    // Alcor, just beside Mizar (the dot of the i)
    const mz = O.mizar, ax = mz.X + Math.max(7, W * .007), ay = mz.Y - Math.max(6, W * .006);
    const proche = ptr ? Math.max(0, 1 - Math.hypot(ptr[0] - mz.X, ptr[1] - mz.Y) / 120) : 0;
    vu += ((trouve ? 1 : proche) - vu) * .1;
    if (vu > .02) { halo(ax, ay, 14 * vu, '250,187,60', .45 * vu); halo(ax, ay, 3, '246,231,189', vu); }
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
  // the star field is sampled only when the footer comes near (it read a 1400 px canvas pixel by pixel at page
  // load, a long task Lighthouse counted), then again after each resize
  let attente; const ro = new ResizeObserver(() => { clearTimeout(attente); attente = setTimeout(construire, 120); });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); ro.observe(c); } }, { rootMargin: '800px 0px' }).observe(c);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(c);
  requestAnimationFrame(boucle);
}
