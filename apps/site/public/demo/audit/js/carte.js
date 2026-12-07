// The company map. People are small pies (how their week splits between five kinds of work). Around them:
// the outside world, the tools and the data of the firm. Arrows say what travels, and in which direction.
// Used twice: as it is today (click a node or an arrow), and with the agents: they come in step by step as full
// nodes in the middle (the Alcoria symbol), the flows are redrawn through them, the pies change, a counter follows.
window.Carte = function (boite, fiche, opts) {
  const D = window.FICTIF, NS = 'http://www.w3.org/2000/svg', ia = !!(opts && opts.ia), FIN = D.reprises.length;
  const N = {}; // every node by id. sorte: p person, x outside, d data, o tool, a agent
  const AUJ = Object.fromEntries(D.personnes.map(p => { const v = [0, 0, 0, 0, 0]; p.taches.forEach(t => { v[t.c] += t.h; }); return [p.id, v]; }));
  const somme = l => l.reduce((s, v) => s.map((x, i) => x + v[i]), [0, 0, 0, 0, 0]);
  // the second map keeps the nodes placed in carteIA, and draws the missions team as one node
  const IA = ia ? D.carteIA : null, G = IA && IA.groupe;
  if (G) { AUJ[G.id] = somme(G.membres.map(m => AUJ[m])); N[G.id] = Object.assign({ sorte: 'p', ia: somme(D.personnes.filter(p => G.membres.includes(p.id)).map(p => p.ia)) }, G, IA.noeuds[G.id]); }
  [[D.personnes, 'p'], [D.externes, 'x'], [D.donnees, 'd'], [D.outils, 'o'], [ia ? D.agents : [], 'a']].forEach(([l, s]) => l.forEach(n => { if (!IA || IA.noeuds[n.id]) N[n.id] = Object.assign({ sorte: s }, n, IA && IA.noeuds[n.id]); }));
  const E = IA ? IA.echanges : D.echanges;
  const el = (n, a, parent) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const f1 = n => (+n).toFixed(1);
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const symbole = c => `<svg class="${c}" viewBox="0 0 100 100" aria-hidden="true"><use href="#alc"/></svg>`;

  let tete = null;
  if (ia) {
    tete = document.createElement('div'); tete.className = 'c-tete';
    tete.innerHTML = `<p class="c-compte"><span>Flux qui passent par un agent</span><b>0</b><em></em></p><span class="c-boutons"><button type="button" class="c-jouer"></button><button type="button" class="c-suivre" aria-label="Suivre une note d'entretien d'un agent à l'autre">Suivre une note</button></span>`;
    boite.parentNode.insertBefore(tete, boite);
  }
  boite.classList.toggle('c-ia', ia);
  boite.innerHTML = `<div class="c-plan"></div>
    <ul class="c-legende" aria-label="Légende de la carte">${D.categories.map((c, i) => `<li><i class="k${i}"></i>${c}</li>`).join('')}${ia ? `<li class="l-ag">${symbole('l-sym')}Agent</li><li class="l-ag"><i class="l-flux"></i>Flux par un agent</li><li class="l-ag"><i class="l-rempli"></i>Rempli par un agent</li><li class="l-ag l-amain"><i class="l-main"></i>Flux à la main</li>` : ''}</ul>`;
  // the card of the second map sits over the side panel (after the map on a phone)
  const plan = boite.querySelector('.c-plan'), bulle = ia ? document.createElement('div') : null;
  if (bulle) { bulle.className = 'c-bulle'; bulle.hidden = true; boite.parentNode.insertBefore(bulle, fiche); }
  let svg = null, W = 0, H = 0, etroit = null, sx = 1, sy = 1, g = 1, R = 15, RI = 11, RG = 22, tour = 56, RZ = 92;
  let choix = null, etape = 0, frais = -1, raf = 0, traces = {}, grain = null, suite = [], rafS = 0;
  let vu = null, epingle = null, intro = false, tv = 0;
  const etat = Object.fromEntries(D.personnes.map(p => [p.id, AUJ[p.id].slice()]));
  let parts = {};

  // ---- who is at each end of a flow
  const bouts = x => [].concat(x);
  const dans = (x, id) => bouts(x).some(b => b === id || (b === 'equipe' && D.equipe.includes(id)));
  const touche = (e, id) => dans(e.de, id) || dans(e.a, id);
  const visible = (e, n) => !ia || ((!e.deb || n >= e.deb) && (!e.fin || n < e.fin));
  const agent = x => !Array.isArray(x) && !!N[x] && N[x].sorte === 'a';
  const parAgent = e => bouts(e.de).concat(bouts(e.a)).some(agent);
  const rempli = (id, n) => E.some(e => visible(e, n) && e.a === id && agent(e.de));
  const compte = n => { const v = E.filter(e => visible(e, n)); return [v.filter(parAgent).length, v.length]; };
  const personne = x => !Array.isArray(x) && N[x] && N[x].sorte === 'p';
  const le = x => Array.isArray(x) ? 'les consultants' : x === 'equipe' ? "l'équipe des missions" : personne(x) ? N[x].nom : N[x].le;
  const vers = x => { const s = le(x); return personne(x) ? 'à ' + s : s.startsWith('les ') ? 'aux ' + s.slice(4) : s.startsWith('le ') ? 'au ' + s.slice(3) : 'à ' + s; };
  const venant = x => { const s = le(x); return personne(x) ? (/^[AEIOUYÉÈ]/.test(s) ? "d'" : 'de ') + s : s.startsWith('les ') ? 'des ' + s.slice(4) : s.startsWith('le ') ? 'du ' + s.slice(3) : 'de ' + s; };

  // ---- geometry: two frames (data.js), stretched to the room the map has
  const lieu = id => {
    if (ia) { const n = N[id], q = n[etroit ? 'M' : 'L']; return { x: q[0] * sx, y: q[1] * sy, r: n.membres ? RG + 6 : n.sorte === 'd' || n.sorte === 'o' ? RI + 6 : R + 7 }; }
    const z = D.zone[etroit ? 'M' : 'L'], zx = z[0] * sx, zy = z[1] * sy;
    if (id === 'equipe') return { x: zx, y: zy, r: RZ + 3 };
    const n = N[id];
    if (n.centre) return { x: zx, y: zy, r: R + 6 };
    if (n.tour !== undefined) { const a = n.tour * Math.PI / 180; return { x: zx + tour * Math.cos(a), y: zy + tour * Math.sin(a), r: R + 6 }; }
    const q = n[etroit ? 'M' : 'L'];
    return { x: q[0] * sx, y: q[1] * sy, r: n.sorte === 'p' ? R + 6 : n.sorte === 'a' ? R + 7 : RI + 6 };
  };
  function trace(a, b, c) {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    const sx0 = a.x + ux * a.r, sy0 = a.y + uy * a.r, ex = b.x - ux * (b.r + 2), ey = b.y - uy * (b.r + 2), ll = Math.hypot(ex - sx0, ey - sy0);
    const mx = (sx0 + ex) / 2 - uy * ll * c, my = (sy0 + ey) / 2 + ux * ll * c;
    const ang = Math.atan2(ey - my, ex - mx), ca = Math.cos(ang), sa = Math.sin(ang), fl = etroit ? 8 : 9.5 * g, fw = etroit ? 3.8 : 4.6 * g;
    return {
      d: `M${f1(sx0)} ${f1(sy0)}Q${f1(mx)} ${f1(my)} ${f1(ex - ca * 6)} ${f1(ey - sa * 6)}`,
      fleche: `${f1(ex)},${f1(ey)} ${f1(ex - ca * fl + sa * fw)},${f1(ey - sa * fl - ca * fw)} ${f1(ex - ca * fl - sa * fw)},${f1(ey - sa * fl + ca * fw)}`,
      pt: t => [(1 - t) * (1 - t) * sx0 + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) * (1 - t) * sy0 + 2 * t * (1 - t) * my + t * t * ey],
    };
  }
  // one agent to the next one in the lane: a bow on the side s (-1 left, 1 right) that goes around the names
  function arc(a, b, s) {
    const bas = b.y > a.y ? 1 : -1, th = (etroit ? 56 : 58) * Math.PI / 180, ox = s * Math.sin(th), oy = bas * Math.cos(th);
    const ventre = etroit ? 47 * sx + 9 : 76 * sx, k = (ventre - a.r * Math.sin(th)) / (.75 * Math.sin(th));
    const x0 = a.x + ox * a.r, y0 = a.y + oy * a.r, xf = b.x + ox * (b.r + 2), yf = b.y - oy * (b.r + 2);
    const x1 = x0 + ox * k, y1 = y0 + oy * k * .45, x2 = xf + ox * k, y2 = yf - oy * k * .45;
    const ang = Math.atan2(yf - y2, xf - x2), ca = Math.cos(ang), sa = Math.sin(ang), fl = etroit ? 8 : 9.5 * g, fw = etroit ? 3.8 : 4.6 * g;
    const x3 = xf - ca * 6, y3 = yf - sa * 6, bez = (t, p0, p1, p2, p3) => { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; };
    return {
      d: `M${f1(x0)} ${f1(y0)}C${f1(x1)} ${f1(y1)} ${f1(x2)} ${f1(y2)} ${f1(x3)} ${f1(y3)}`,
      fleche: `${f1(xf)},${f1(yf)} ${f1(xf - ca * fl + sa * fw)},${f1(yf - sa * fl - ca * fw)} ${f1(xf - ca * fl - sa * fw)},${f1(yf - sa * fl + ca * fw)}`,
      pt: t => [bez(t, x0, x1, x2, xf), bez(t, y0, y1, y2, yf)],
    };
  }
  function secteurs(v, cx, cy, r) {
    const S = v.reduce((a, b) => a + b, 0); let a0 = -Math.PI / 2;
    return v.map(x => {
      const q = x / S, a1 = a0 + q * 2 * Math.PI; let d = '';
      if (q > .9995) d = `M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-2 * r)} 0Z`;
      else if (q > .0005) d = `M${f1(cx)} ${f1(cy)}L${f1(cx + r * Math.cos(a0))} ${f1(cy + r * Math.sin(a0))}A${f1(r)} ${f1(r)} 0 ${q > .5 ? 1 : 0} 1 ${f1(cx + r * Math.cos(a1))} ${f1(cy + r * Math.sin(a1))}Z`;
      a0 = a1; return d;
    });
  }
  const camembert = (v, taille) => `<svg viewBox="-21 -21 42 42" width="${taille}" height="${taille}" aria-hidden="true">${secteurs(v, 0, 0, 20).map((d, i) => d ? `<path class="k${i}" d="${d}"/>` : '').join('')}</svg>`;

  // ---- drawing
  // a long name goes on two lines, cut at the space nearest to its middle
  function deuxLignes(s) {
    let best = -1; for (let i = s.indexOf(' '); i > -1; i = s.indexOf(' ', i + 1)) if (best < 0 || Math.abs(i - s.length / 2) <= Math.abs(best - s.length / 2)) best = i;
    return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
  }
  function etiquette(gr, o, r, lab, noms, cap) {
    const fn = etroit ? 12 : 13 * g, fc = etroit ? 10.5 : 11.5 * g, pas = fn * 1.18;
    const lignes = noms.map(t => [t, 'c-nom', fn]).concat(cap ? [[cap, 'c-cap', fc]] : []);
    const h = (lignes.length - 1) * pas + fn * .74, ecart = r + 4;
    const [x, y, anc] = { t: [o.x, o.y - ecart - h + fn * .74, 'middle'], b: [o.x, o.y + ecart + fn * .74 + 1, 'middle'], l: [o.x - ecart - 2, o.y - h / 2 + fn * .74, 'end'], r: [o.x + ecart + 2, o.y - h / 2 + fn * .74, 'start'] }[lab];
    lignes.forEach((l, i) => { el('text', { class: l[1], x: f1(x), y: f1(y + i * pas), 'text-anchor': anc, 'font-size': f1(l[2]) }, gr).textContent = l[0]; });
  }

  function dessine() {
    const w = plan.clientWidth, h = plan.clientHeight; if (!w || !h) return;
    if (svg && Math.abs(w - W) < 12 && Math.abs(h - H) < 12) return;
    W = w; H = h; etroit = H > W; sx = W / (etroit ? 360 : 1000); sy = H / (etroit ? (ia ? 540 : 800) : 560);
    g = etroit ? 1 : Math.max(.92, Math.min(1.5, Math.min(W / 800, H / 430)));
    R = etroit ? 13 : 15 * g; RI = R * .72; RG = R * 1.5; tour = R * 4.5; RZ = tour + R + (etroit ? 20 : 22 * g);
    finSuite(); plan.innerHTML = ''; parts = {}; traces = {}; frais = -1;
    svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': ia ? 'La carte du cabinet avec ses agents' : "La carte du cabinet : dix personnes, leurs outils, leurs données et l'extérieur" }, plan);
    svg.addEventListener('click', ev => { if (!ev.target.closest('.c-noeud, .c-lien')) choisir(null); });
    const fl = etroit ? 11.5 : 12 * g;

    // the three areas: outside, data, tools
    // on the second map: three columns, the agents in the middle one
    const cadres = ia
      ? (etroit
        ? [[0, 0, 132, 540, [['Vos équipes', 10, 20]]], [156, 0, 94, 540, [['Agents', 165, 20]], 'voie'], [254, 0, 106, 540, [['Données, outils', 260, 20]]]]
        : [[0, 0, 252, 560, [['Vos équipes', 16, 26]]], [404, 0, 192, 560, [['Agents', 420, 26]], 'voie'], [748, 0, 252, 560, [['Données et outils', 764, 26]]]])
      : etroit
        ? [[0, 0, 360, 100, [['Extérieur', 12, 18]]], [0, 612, 360, 188, [['Outils', 12, 630], ['Données', 12, 720]]]]
        : [[0, 0, 132, 560, [['Extérieur', 14, 24]]], [806, 0, 194, 560, [['Données', 820, 24], ['Outils', 820, 262]]]];
    for (const [x, y, cw, ch, titres, sorte] of cadres) {
      el('rect', { class: 'c-cadre' + (sorte ? ' ' + sorte : ''), x: f1(x * sx), y: f1(y * sy), width: f1(cw * sx), height: f1(ch * sy), rx: 12 }, svg);
      for (const [t, tx, ty] of titres) el('text', { class: 'c-service', x: f1(tx * sx), y: f1(ty * sy), 'font-size': f1(fl) }, svg).textContent = t;
    }
    const z = ia ? null : lieu('equipe');
    if (z) {
      el('circle', { class: 'c-zone', cx: f1(z.x), cy: f1(z.y), r: f1(RZ) }, svg);
      el('text', { class: 'c-service', x: f1(z.x), y: f1(z.y + RZ + fl + 3), 'text-anchor': 'middle', 'font-size': f1(fl) }, svg).textContent = "L'équipe des missions";
    }

    const gl = el('g', {}, svg), gn = el('g', {}, svg), gt = el('g', {}, svg), ordre = {};
    for (const e of E) {
      const gr = el('g', { class: 'c-lien', 'data-id': e.id, role: 'button', tabindex: 0, 'aria-label': e.obj + ', ' + venant(e.de) + ', ' + vers(e.a) }, gl);
      ordre[e.deb || 0] = (ordre[e.deb || 0] || 0) + 1; gr.style.setProperty('--o', ordre[e.deb || 0] - 1);
      let premier = null;
      for (const de of bouts(e.de)) for (const a of bouts(e.a)) {
        const c = (etroit && e.mc !== undefined ? e.mc : e.c !== undefined ? e.c : e.dedans ? .16 : .08), t = e.arc ? arc(lieu(de), lieu(a), e.arc) : trace(lieu(de), lieu(a), c); premier = premier || t;
        el('path', { class: 't', d: t.d }, gr); el('polygon', { class: 'f', points: t.fleche }, gr);
        el('path', { class: 'd', d: t.d, pathLength: 1 }, gr); el('path', { class: 'h', d: t.d }, gr);
      }
      traces[e.id] = premier;
      const [tx, ty] = e.arc ? [premier.pt(.5)[0] + e.arc * 7 * g, premier.pt(.5)[1]] : e.dedans ? [z.x, z.y + RZ + fl * 2.4 + 3] : premier.pt((etroit && e.mt) || e.t || (!personne(e.de) && N[e.de] && N[e.de].sorte === 'a' ? .64 : !personne(e.a) && N[e.a] && N[e.a].sorte === 'a' ? .36 : .5));
      const txt = el('text', { class: 'c-obj', 'data-id': e.id, x: f1(Math.max(4, Math.min(W - 4, tx + (e.dx || 0) * sx))), y: f1(ty + fl * .34 + ((etroit ? e.mdy : e.dy) || 0) * sy), 'text-anchor': e.arc ? (e.arc < 0 ? 'end' : 'start') : e.anc || 'middle', 'font-size': f1(fl) }, gt);
      txt.textContent = e.obj;
      gr.addEventListener('mouseenter', () => txt.classList.add('survol')); gr.addEventListener('mouseleave', () => txt.classList.remove('survol'));
      const agir = () => choisir({ lien: e.id });
      gr.addEventListener('click', agir); gr.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); agir(); } });
    }

    let i = 0;
    for (const id in N) {
      const n = N[id], o = lieu(id), lab = etroit ? n.mlab : n.lab;
      const gr = el('g', { class: 'c-noeud s-' + n.sorte, 'data-id': id, tabindex: 0, role: 'button', 'aria-label': n.nom + ', ' + (n.poste || n.genre).toLowerCase() }, gn);
      const pop = el('g', { class: n.sorte === 'a' ? 'c-pop2' : 'c-pop', style: '--i:' + (i++) }, gr);
      let r = RI;
      if (n.sorte === 'p') {
        const rp = n.membres ? RG : R; r = rp + 2;
        el('circle', { class: 'halo', cx: f1(o.x), cy: f1(o.y), r: f1(rp + 11) }, pop);
        el('circle', { class: 'fond', cx: f1(o.x), cy: f1(o.y), r: f1(rp + 1.5) }, pop);
        const gp = el('g', { class: 'c-parts' }, pop);
        parts[id] = { o, r: rp, els: D.categories.map((_, j) => el('path', { class: 'k' + j }, gp)) };
        el('circle', { class: 'anneau', cx: f1(o.x), cy: f1(o.y), r: f1(rp + 5) }, pop);
      } else if (n.sorte === 'a') {
        r = R + 3; const c = R * 1.22;
        el('circle', { class: 'fond', cx: f1(o.x), cy: f1(o.y), r: f1(R + 5) }, pop);
        el('use', { href: '#alc', class: 'sym', x: f1(o.x - c), y: f1(o.y - c), width: f1(2 * c), height: f1(2 * c) }, pop);
        el('circle', { class: 'anneau', cx: f1(o.x), cy: f1(o.y), r: f1(R + 7) }, pop);
      } else {
        el('circle', { class: 'halo', cx: f1(o.x), cy: f1(o.y), r: f1(RI + 9) }, pop);
        if (ia) el('circle', { class: 'pouls', cx: f1(o.x), cy: f1(o.y), r: f1(RI + 3) }, pop);
        if (n.sorte === 'x') { el('circle', { class: 'forme', cx: f1(o.x), cy: f1(o.y), r: f1(RI) }, pop); el('circle', { class: 'plein', cx: f1(o.x), cy: f1(o.y), r: f1(RI - 4.5) }, pop); }
        else if (n.sorte === 'o') {
          el('rect', { class: 'forme', x: f1(o.x - RI), y: f1(o.y - RI * .86), width: f1(2 * RI), height: f1(RI * 1.72), rx: 3 }, pop);
          el('path', { class: 'plein', d: `M${f1(o.x - RI)} ${f1(o.y - RI * .86 + 3)}a3 3 0 0 1 3 -3h${f1(2 * RI - 6)}a3 3 0 0 1 3 3v${f1(RI * .34)}h${f1(-2 * RI)}Z` }, pop);
        } else {
          const a = RI * .9, b = RI * .34, ht = RI * .62;
          el('path', { class: 'forme', d: `M${f1(o.x - a)} ${f1(o.y - ht)}v${f1(2 * ht)}a${f1(a)} ${f1(b)} 0 0 0 ${f1(2 * a)} 0v${f1(-2 * ht)}M${f1(o.x - a)} ${f1(o.y)}a${f1(a)} ${f1(b)} 0 0 0 ${f1(2 * a)} 0` }, pop);
          el('ellipse', { class: 'forme plein', cx: f1(o.x), cy: f1(o.y - ht), rx: f1(a), ry: f1(b) }, pop);
        }
        el('circle', { class: 'anneau', cx: f1(o.x), cy: f1(o.y), r: f1(RI + 6) }, pop);
      }
      const noms = n.sorte === 'a' || (etroit && n.sorte !== 'p' && n.nom.length > 12) || (ia && n.nom.length > 17) ? deuxLignes(n.nom) : [n.nom];
      etiquette(gr, o, r, lab, noms, etroit && !n.membres ? '' : n.cap);
      const agir = () => choisir({ qui: id });
      gr.addEventListener('click', agir); gr.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); agir(); } });
      gr.addEventListener('mouseenter', () => survol(id, true)); gr.addEventListener('mouseleave', () => survol(id, false));
      if (ia) { gr.addEventListener('focus', () => { if (gr.matches(':focus-visible')) regarde(id, true); }); gr.addEventListener('blur', () => regarde(id, false)); }
    }
    if (ia) grain = el('circle', { class: 'c-grain', r: f1(etroit ? 5 : 5.5 * g) }, svg);
    Object.keys(parts).forEach(peint);
    marque(); if (ia) bulleIA();
  }
  function survol(id, oui) {
    if (etroit) return;
    if (ia) { if (matchMedia('(hover: hover)').matches) regarde(id, oui); return; }
    E.forEach(e => { if (touche(e, id) && !e.dedans) svg.querySelector('.c-obj[data-id="' + e.id + '"]').classList.toggle('survol', oui && visible(e, etape)); });
  }

  // ---- pies
  function peint(id) { const q = parts[id]; if (!q) return; const d = secteurs(N[id].membres ? somme(N[id].membres.map(m => etat[m])) : etat[id], q.o.x, q.o.y, q.r); q.els.forEach((e, i) => e.setAttribute('d', d[i])); }
  function cible(p) {
    if (!ia) return AUJ[p.id];
    const tt = D.reprises.filter(r => r.noeuds.includes(p.id)), f = tt.length ? tt.filter(r => r.n <= etape).length / tt.length : 0;
    return AUJ[p.id].map((v, i) => v + (p.ia[i] - v) * f);
  }
  function camemberts() {
    const buts = {}, dep = {}; D.personnes.forEach(p => { buts[p.id] = cible(p); dep[p.id] = etat[p.id].slice(); });
    const t0 = performance.now(), fixe = calme(); cancelAnimationFrame(raf);
    (function pas(t) {
      const q = fixe ? 1 : Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - q, 3);
      D.personnes.forEach(p => { etat[p.id] = dep[p.id].map((v, i) => v + (buts[p.id][i] - v) * e); });
      Object.keys(parts).forEach(peint);
      if (q < 1) raf = requestAnimationFrame(pas);
    })(t0);
  }

  // ---- second map: the arrows of one thing at a time. The node under the pointer, else the one clicked, else the agent
  // picked in the list, else what the step shows: the work by hand (0), the agent that just came in, the chain (last step).
  const AG = Object.fromEntries(D.agents.map(a => [a.etape, a.id]));
  const pose = id => N[id].sorte !== 'a' || etape >= N[id].etape;
  function foyer() {
    if (vu && pose(vu)) return { qui: vu, isole: true };
    if (choix) return Object.assign({ isole: true }, choix);
    if (epingle && pose(epingle)) return { qui: epingle, isole: true };
    if (!etape) return { main: true };
    if (etape < FIN || intro) return { qui: AG[etape] };
    return { chaine: true };
  }
  const montre = (e, f) => f.lien ? e.id === f.lien : f.qui ? touche(e, f.qui) : f.chaine ? IA.chaine.includes(e.id) : !e.muet;
  function regarde(id, oui) {
    clearTimeout(tv);
    if (!oui) { tv = setTimeout(() => { if (vu) { vu = null; marque(); } }, 140); return; }
    if (vu === id || !pose(id)) return;
    if (suite.length) finSuite();
    vu = id; marque();
  }

  function marque() {
    if (!svg) return;
    const f = ia ? foyer() : null, isole = ia ? !!f.isole : !!choix;
    svg.classList.toggle('estompe', isole);
    const actifs = new Set(); let main = false;
    svg.querySelectorAll('.c-lien').forEach(gr => {
      const e = E.find(x => x.id === gr.dataset.id), t = svg.querySelector('.c-obj[data-id="' + e.id + '"]');
      const hors = !visible(e, etape), cache = hors || (ia && !montre(e, f)), or = ia && parAgent(e), vient = ia && !!e.deb && e.deb === etape;
      const ch = !cache && (ia ? isole : !!choix && (choix.lien === e.id || (!!choix.qui && touche(e, choix.qui))));
      if (!hors) bouts(e.de).concat(bouts(e.a)).forEach(b => (b === 'equipe' ? D.equipe.concat(b) : [b]).forEach(x => actifs.add(x)));
      if (!cache && !or) main = true;
      gr.classList.toggle('choisi', ch); gr.classList.toggle('ia', or); gr.classList.toggle('cache', cache);
      gr.classList.toggle('vient', vient && frais === etape); gr.setAttribute('tabindex', cache ? -1 : 0);
      t.classList.toggle('on', !cache && (ia ? !etroit : (ch && (!e.dedans || choix.lien === e.id)) || (!etroit && !choix && !!e.fixe)));
      t.classList.toggle('ia', or); t.classList.toggle('choisi', ch);
    });
    svg.querySelectorAll('.c-noeud').forEach(gr => {
      const id = gr.dataset.id, n = N[id], la = n.sorte !== 'a' || etape >= n.etape; let c = false, v = false;
      if (ia) { c = isole && f.qui === id; v = isole && E.some(x => visible(x, etape) && montre(x, f) && touche(x, id)); }
      else if (choix && choix.qui) { c = choix.qui === id; v = E.some(x => visible(x, etape) && touche(x, choix.qui) && touche(x, id)); }
      else if (choix && choix.lien) v = touche(E.find(x => x.id === choix.lien), id);
      gr.classList.toggle('choisi', c); gr.classList.toggle('voisin', v);
      gr.classList.toggle('libre', la && !actifs.has(id));
      if (n.sorte === 'a') { gr.classList.toggle('on', la); gr.setAttribute('tabindex', la ? 0 : -1); }
      if (ia && (n.sorte === 'd' || n.sorte === 'o')) {
        const ec = rempli(id, etape);
        gr.classList.toggle('ecrit', ec); gr.classList.toggle('vient', ec && frais === etape && !rempli(id, etape - 1));
      }
    });
    if (ia) {
      boite.querySelector('.l-amain').classList.toggle('on', main);
      const vise = f.qui && N[f.qui].sorte === 'a' ? N[f.qui].etape : 0, ouvert = epingle ? N[epingle].etape : etape;
      fiche.querySelectorAll('.reprises li').forEach(li => { li.classList.toggle('on', +li.dataset.n <= etape); li.classList.toggle('ici', +li.dataset.n === ouvert); li.classList.toggle('vise', +li.dataset.n === vise); });
    }
  }

  // ---- what a node sends and receives
  const flux = (l, f, mot) => l.length ? `<h4>${mot}</h4><ul class="flux">${l.map(e => `<li data-id="${e.id}"${parAgent(e) ? ' class="ia"' : ''}><b>${esc(e.obj)}</b> ${f(e)}</li>`).join('')}</ul>` : '';
  const partant = (id, n) => E.filter(e => visible(e, n) && dans(e.de, id)), arrivant = (id, n) => E.filter(e => visible(e, n) && dans(e.a, id));

  // ---- first map: the side panel
  function ficheCarte() {
    if (!choix) {
      const nb = new Set(D.personnes.flatMap(p => p.taches.map(t => t.t.replace(/^Mettre ses/, 'Mettre les')))).size;
      fiche.innerHTML = `<p class="aide">Touchez une personne, un outil ou une flèche pour voir le détail.</p>
        <dl><dt>${D.personnes.length}</dt><dd>personnes</dd><dt>${nb}</dt><dd>tâches relevées</dd><dt>${D.outils.length + D.donnees.length}</dt><dd>outils et jeux de données</dd><dt>${E.length}</dt><dd>flux réguliers</dd></dl>
        <p class="note">Chaque camembert montre où part la semaine d'une personne. Chaque flèche dit ce qui passe de l'un à l'autre.</p>
        <p class="note"><i class="pt-pese"></i>Dans chaque fiche, le point doré marque une tâche que la personne trouve pesante.</p>`;
      return;
    }
    if (choix.qui) {
      const n = N[choix.qui], p = n.sorte === 'p';
      const tete = p ? (() => { const max = Math.max(...n.taches.map(t => t.h)); return `<ul class="taches">${n.taches.map(t => `<li class="${t.pese ? 'pese' : ''}"><span>${esc(t.t)}</span><b>${t.h} h</b><i class="k${t.c}" style="--p:${t.h / max}"></i></li>`).join('')}</ul>
        <p class="note">Heures par semaine, relevées avec ${n.nom}. La couleur de chaque barre est celle du camembert.</p>`; })() : '';
      fiche.innerHTML = `<h3>${n.nom}</h3><p class="role">${p ? n.poste : n.genre}</p>${tete}
        ${flux(partant(n.id, 0), e => vers(e.a), p ? n.nom + ' envoie' : 'Ce qui en part')}${flux(arrivant(n.id, 0), e => venant(e.de), p ? n.nom + ' reçoit' : 'Ce qui y arrive')}`;
      fiche.querySelectorAll('.flux li').forEach(li => li.addEventListener('click', () => choisir({ lien: li.dataset.id })));
    } else {
      const e = E.find(x => x.id === choix.lien), de = le(e.de);
      fiche.innerHTML = `<h3>${esc(e.obj)}</h3><p class="qui">${de.charAt(0).toUpperCase() + de.slice(1)} → ${le(e.a)}</p><p>${esc(e.txt)}</p>${e.h ? `<p class="heures">${e.h}</p>` : ''}`;
    }
  }

  // ---- second map: the counter, the list of agents, and a card for whatever was touched
  let cumul = 0, anim = 0, file = [], enJeu = false;
  const arret = () => { file.forEach(clearTimeout); file = []; };
  // one note followed from hand to hand along IA.chaine: a dot runs each flow in turn, the rest of the map steps back
  function finSuite() {
    suite.forEach(clearTimeout); suite = []; cancelAnimationFrame(rafS); intro = false;
    if (!svg) return;
    svg.classList.remove('suit'); svg.querySelectorAll('.trace').forEach(x => x.classList.remove('trace'));
    if (grain) grain.classList.remove('on');
  }
  function suivre() {
    const libre = !vu;
    finSuite(); if (!svg || etape < FIN) return;
    choix = null; epingle = null; marque(); bulleIA();
    if (!libre || calme()) return;
    svg.classList.add('suit');
    const duree = 900, pas = 1100;
    IA.chaine.forEach((id, k) => suite.push(setTimeout(() => {
      svg.querySelectorAll('[data-id="' + id + '"]').forEach(x => x.classList.add('trace')); grain.classList.add('on');
      const t0 = performance.now(), tr = traces[id]; cancelAnimationFrame(rafS);
      (function va(t) {
        const q = Math.max(0, Math.min(1, (t - t0) / duree)), [x, y] = tr.pt(q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q));
        grain.setAttribute('cx', f1(x)); grain.setAttribute('cy', f1(y));
        if (q < 1) rafS = requestAnimationFrame(va);
      })(t0);
    }, k * pas)));
    suite.push(setTimeout(finSuite, IA.chaine.length * pas + 400));
  }
  function jouer() {
    arret(); finSuite();
    if (calme()) { opts.aller(etape >= FIN ? 0 : FIN); return; }
    enJeu = true; opts.aller(0); enJeu = false;
    for (let n = 1; n <= FIN; n++) file.push(setTimeout(() => { enJeu = true; opts.aller(n); enJeu = false; }, 600 + (n - 1) * 2000));
  }
  function ficheIA() {
    if (!fiche.firstChild) {
      fiche.innerHTML = `<ol class="reprises">${D.reprises.map(r => `<li data-n="${r.n}"><b>${r.n}</b><h3>${esc(r.titre)}</h3><em>${r.h} h</em><p>${esc(r.txt)}</p></li>`).join('')}</ol>
        <p class="total"><b>0</b><span>heures par semaine concernées,<br>sur 350 heures travaillées</span></p>
        <p class="garde" data-step="${FIN}">Vos équipes gardent la relecture de chaque rapport et la relation avec les clients.</p>`;
      fiche.querySelectorAll('.reprises li').forEach(li => {
        const n = +li.dataset.n, id = AG[n];
        li.addEventListener('click', () => {
          arret();
          if (n > etape) { opts.aller && opts.aller(n); return; }
          finSuite(); choix = null; epingle = epingle === id ? null : id; marque(); bulleIA();
        });
        li.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) regarde(id, true); });
        li.addEventListener('mouseleave', () => regarde(id, false));
      });
      tete.querySelector('.c-jouer').addEventListener('click', jouer);
      tete.querySelector('.c-suivre').addEventListener('click', () => { arret(); suivre(); });
    }
    fiche.querySelector('.garde').classList.toggle('on', etape >= FIN);
    const [na, nt] = compte(etape), cb = tete.querySelector('.c-compte b');
    if (cb.textContent !== String(na)) { cb.textContent = na; cb.classList.remove('bat'); void cb.offsetWidth; cb.classList.add('bat'); }
    tete.querySelector('.c-compte em').textContent = 'sur ' + nt;
    tete.classList.toggle('plein', etape >= FIN && !calme());
    tete.querySelector('.c-jouer').textContent = calme() ? (etape >= FIN ? "Revenir à aujourd'hui" : 'Voir avec les agents') : etape >= FIN ? 'Rejouer' : 'Voir la transformation';
    const but = D.reprises.slice(0, etape).reduce((s, r) => s + r.h, 0), dep = cumul, b = fiche.querySelector('.total b'), t0 = performance.now(), fixe = calme();
    cancelAnimationFrame(anim);
    (function pas(t) { const q = fixe ? 1 : Math.min(1, (t - t0) / 700); cumul = Math.round(dep + (but - dep) * (1 - Math.pow(1 - q, 3))); b.textContent = cumul; if (q < 1) anim = requestAnimationFrame(pas); })(t0);
  }
  const hh = n => (Math.round(n * 2) / 2 + ' h').replace('.5', ',5');
  function bulleIA() {
    if (!bulle) return;
    if (!choix || !choix.qui) { bulle.hidden = true; return; }
    const n = N[choix.qui]; let h;
    if (n.sorte === 'p') {
      const a = AUJ[n.id], avec = E.filter(e => visible(e, FIN) && parAgent(e) && touche(e, n.id));
      const ecarts = D.categories.map((c, i) => a[i] === n.ia[i] ? '' : `<li><i class="k${i}"></i><span>${c}</span><b>${hh(a[i])} → ${hh(n.ia[i])}</b></li>`).join('');
      h = `<h3>${n.nom}</h3><p class="role">${n.poste}</p>
        <div class="deux"><figure>${camembert(a, 54)}<figcaption>Aujourd'hui</figcaption></figure><figure>${camembert(n.ia, 54)}<figcaption>Avec les agents</figcaption></figure></div>
        <ul class="ecarts">${ecarts}</ul>${flux(avec, e => dans(e.de, n.id) ? vers(e.a) : venant(e.de), 'Ses échanges avec les agents')}`;
    } else if (n.sorte === 'a') {
      h = `<h3>${symbole('b-sym')}${n.nom}</h3><p class="role">${n.genre}</p><p>${esc(n.txt)}</p>
        ${flux(arrivant(n.id, etape), e => venant(e.de), 'Il reçoit')}${flux(partant(n.id, etape), e => vers(e.a), 'Il remet')}`;
    } else {
      const s = partant(n.id, etape), r = arrivant(n.id, etape);
      h = `<h3>${n.nom}</h3><p class="role">${n.genre}</p>${flux(r, e => venant(e.de), 'Ce qui y arrive')}${flux(s, e => vers(e.a), 'Ce qui en part')}${s.length + r.length ? '' : '<p>Plus aucun flux régulier ne passe par ici.</p>'}`;
    }
    bulle.innerHTML = `<button type="button" class="fermer" aria-label="Fermer">×</button>` + h;
    bulle.querySelector('.fermer').addEventListener('click', () => choisir(null));
    bulle.hidden = false; bulle.scrollTop = 0;
    if (etroit && bulle.scrollIntoView) bulle.scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' });
  }

  function choisir(c) {
    if (ia) { epingle = null; if (c) finSuite(); }
    if (c && c.qui && N[c.qui].sorte === 'a' && etape < N[c.qui].etape) c = null;
    choix = c && choix && c.qui === choix.qui && c.lien === choix.lien ? null : c;
    marque(); ia ? bulleIA() : ficheCarte();
  }

  dessine(); ia ? ficheIA() : ficheCarte();
  new ResizeObserver(dessine).observe(plan);
  return {
    etape(n) {
      if (n === etape) return;
      if (!enJeu) arret();
      if (ia) finSuite();
      frais = n > etape ? n : -1; etape = n; epingle = null;
      if (ia && frais === FIN && !calme()) { intro = true; suite.push(setTimeout(suivre, 2600)); }
      if (choix && ((choix.qui && N[choix.qui].sorte === 'a' && etape < N[choix.qui].etape) || (choix.lien && !visible(E.find(x => x.id === choix.lien), etape)))) choix = null;
      marque(); camemberts(); if (ia) { ficheIA(); bulleIA(); }
    },
    choisir,
  };
};
