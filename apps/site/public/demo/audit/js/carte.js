// The company map, one picture for two states: the firm today, and the same firm once a few agents work in the middle.
// People are small pies (how their week splits between five kinds of work). Around them: the outside world, the data
// and the tools. Every regular flow is one arrow. A switch moves the whole map from one state to the other: the agents
// come in, the arrows that were work by hand slide over to an agent, the pies change. Places and flows: data.js.
window.Carte = function (boite, fiche, opts) {
  opts = opts || {};
  const D = window.FICTIF, NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, parent) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const f1 = n => (+n).toFixed(1);
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = x => Math.max(0, Math.min(1, x));
  const doux = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const symbole = c => `<svg class="${c}" viewBox="0 0 100 100" aria-hidden="true"><use href="#alc"/></svg>`;
  const somme = l => l.reduce((s, v) => s.map((x, i) => x + v[i]), [0, 0, 0, 0, 0]);

  // ---- nodes. sorte: p a pie, g the box of the team, x outside, d data, o tool, a agent. zone: the band it lives in.
  const P = Object.fromEntries(D.personnes.map(p => { const v = [0, 0, 0, 0, 0]; p.taches.forEach(t => { v[t.c] += t.h; }); return [p.id, Object.assign({ auj: v }, p)]; }));
  const N = {};
  for (const id in D.carte.L.noeuds) if (P[id]) N[id] = Object.assign({ sorte: 'p', zone: 1 }, P[id]);
  D.groupes.forEach(g => {
    const m = g.membres.map(x => P[x]);
    N[g.id] = Object.assign({ sorte: g.boite ? 'g' : 'p', zone: 1, auj: somme(m.map(p => p.auj)), ia: somme(m.map(p => p.ia)), taches: g.boite ? null : m[0].taches }, g);
  });
  [[D.externes, 'x', 0], [D.agents, 'a', 2], [D.donnees, 'd', 3], [D.outils, 'o', 3]].forEach(([l, s, z]) => l.forEach(n => { N[n.id] = Object.assign({ sorte: s, zone: z }, n); }));
  const dedans = D.groupes.find(g => g.boite);
  const membresBoite = Object.keys(N).filter(id => id !== dedans.id && (dedans.membres.includes(id) || (N[id].membres && N[id].membres.every(m => dedans.membres.includes(m)))));
  const heures = D.personnes.reduce((s, p) => s + p.taches.reduce((a, t) => a + t.h, 0), 0);

  // ---- flows. Each one has up to two versions: today (auj) and with the agents (ia).
  const F = D.flux.map(f => ({
    id: f.id, fixe: !!f.fixe,
    auj: f.de ? { de: f.de, a: f.a, obj: f.obj, txt: f.txt, h: f.h, p: f.p, mp: f.mp } : null,
    ia: f.ia ? Object.assign({ de: f.de, a: f.a, obj: f.obj, txt: f.txt }, f.ia.de || f.ia.a ? {} : { p: f.p, mp: f.mp }, f.ia) : null,
  }));
  const V = ['auj', 'ia'];
  const agent = id => N[id].sorte === 'a';
  const parAgent = v => agent(v.de) || agent(v.a);
  const bout = (b, id) => b === id || (b === dedans.id && membresBoite.includes(id)) || (id === dedans.id && membresBoite.includes(b));
  const touche = (v, id) => bout(v.de, id) || bout(v.a, id);
  const le = id => N[id].le || (N[id].membres ? 'les consultants' : N[id].nom);
  const nomme = id => N[id].sorte === 'p' && !N[id].membres;
  const vers = id => { const s = le(id); return nomme(id) ? 'à ' + s : s.startsWith('les ') ? 'aux ' + s.slice(4) : s.startsWith('le ') ? 'au ' + s.slice(3) : 'à ' + s; };
  const venant = id => { const s = le(id); return nomme(id) ? 'de ' + s : s.startsWith('les ') ? 'des ' + s.slice(4) : s.startsWith('le ') ? 'du ' + s.slice(3) : 'de ' + s; };

  // ---- the frame: the switch and the counter, the map, the legend, and a card for whatever was touched
  boite.innerHTML = `<div class="c-tete">
      <div class="c-bascule" role="group" aria-label="État de la carte"><button type="button" data-v="0" aria-pressed="true">Aujourd'hui</button><button type="button" data-v="1" aria-pressed="false">${symbole('b-sym')}Avec l'IA</button><i aria-hidden="true"></i></div>
      <p class="c-compte" aria-live="polite"></p>
    </div>
    <div class="c-plan"></div>
    <ul class="c-legende" aria-label="Légende de la carte">${D.categories.map((c, i) => `<li><i class="k${i}"></i>${c}</li>`).join('')}<li class="l-ag">${symbole('l-sym')}Agent</li><li class="l-ag"><i class="l-flux"></i>Flux par un agent</li><li class="l-ag"><i class="l-rempli"></i>Rempli par un agent</li></ul>`;
  const plan = boite.querySelector('.c-plan'), compte = boite.querySelector('.c-compte'), bascule = boite.querySelector('.c-bascule');
  const bulle = document.createElement('div'); bulle.className = 'c-bulle'; bulle.hidden = true; boite.parentNode.insertBefore(bulle, fiche);
  const diapo = boite.closest('.slide');

  let svg = null, W = 0, H = 0, etroit = false, C = null, sx = 1, sy = 1, g = 1, R = 15, RI = 11;
  let avec = false, T = 0, raf = 0, choix = null, vu = null, tv = 0, auto = 0;
  let geo = [{}, {}], els = {}, parts = {}, obstacles = [], pret = false;

  // ---- geometry
  const COTE = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
  function lieu(id) {
    const n = N[id];
    if (n.sorte === 'g') { const b = C.boite; return { x: (b[0] + b[2] / 2) * sx, y: (b[1] + b[3] / 2) * sy, bw: b[2] * sx, bh: b[3] * sy }; }
    const q = C.noeuds[id];
    return { x: q[0] * sx, y: q[1] * sy, r: n.sorte === 'p' ? (n.membres ? R * 1.3 : R) + 4 : n.sorte === 'a' ? R + 8 : RI + 5 };
  }
  function cotes(v, A, B) {
    const o = etroit ? v.mp : v.p; if (o) return [o[0], o[1]];
    const dx = B.x - A.x, dy = B.y - A.y;
    const large = N[v.de].zone !== N[v.a].zone ? !etroit : Math.abs(dx) > Math.abs(dy);
    return large ? (dx > 0 ? ['r', 'l'] : ['l', 'r']) : (dy > 0 ? ['b', 't'] : ['t', 'b']);
  }
  function port(o, cote, dec) {
    const [ux, uy] = COTE[cote];
    if (o.bw) return { x: o.x + ux * o.bw / 2 + (ux ? 0 : dec), y: o.y + uy * o.bh / 2 + (uy ? 0 : dec) };
    const s = Math.sqrt(Math.max(1, o.r * o.r - dec * dec));
    return { x: o.x + ux * s + (ux ? 0 : dec), y: o.y + uy * s + (uy ? 0 : dec) };
  }
  // the arrows of one state: each leaves a node by one side and enters the other by one side; arrows that share a side spread along it
  function calcule(k) {
    const liens = F.filter(f => f[V[k]]).map((f, i) => {
      const v = f[V[k]], A = lieu(v.de), B = lieu(v.a), c = cotes(v, A, B), coude = 'lr'.includes(c[0]) !== 'lr'.includes(c[1]);
      return { f, v, A, B, ca: c[0], cb: c[1], da: 0, db: 0, rang: i + 1, inv: coude && (B.x - A.x) * (B.y - A.y) > 0 };
    });
    const pris = {};
    liens.forEach(l => {
      (pris[l.v.de + ' ' + l.ca] = pris[l.v.de + ' ' + l.ca] || []).push({ l, cle: 'da', o: l.A, autre: l.B });
      (pris[l.v.a + ' ' + l.cb] = pris[l.v.a + ' ' + l.cb] || []).push({ l, cle: 'db', o: l.B, autre: l.A });
    });
    for (const cle in pris) {
      const liste = pris[cle], horiz = 'lr'.includes(cle.slice(-1)), n = liste.length, o = liste[0].o;
      const rang = it => it.l.rang * (it.l.inv && it.cle === 'db' ? -1 : 1);
      liste.sort((a, b) => (horiz ? a.autre.y - b.autre.y || a.autre.x - b.autre.x : a.autre.x - b.autre.x || a.autre.y - b.autre.y) || rang(a) - rang(b));
      const place = o.bw ? (horiz ? o.bh : o.bw) * .62 : o.r * 1.5, pas = Math.min(o.bw ? 26 * g : etroit ? 6.5 : 8 * g, place / n);
      liste.forEach((it, i) => { it.l[it.cle] = (i - (n - 1) / 2) * pas; });
    }
    const out = {};
    liens.forEach(l => {
      const p0 = port(l.A, l.ca, l.da), fin = port(l.B, l.cb, l.db), ua = COTE[l.ca], ub = COTE[l.cb];
      const p3 = { x: fin.x + ub[0] * 2.5, y: fin.y + ub[1] * 2.5 }, dx = Math.abs(p3.x - p0.x), dy = Math.abs(p3.y - p0.y);
      const q = (ua[0] !== 0) !== (ub[0] !== 0) ? .62 : .46;
      const ka = Math.max(12, q * (ua[0] ? dx : dy)), kb = Math.max(12, q * (ub[0] ? dx : dy));
      out[l.f.id] = [p0, { x: p0.x + ua[0] * ka, y: p0.y + ua[1] * ka }, { x: p3.x + ub[0] * kb, y: p3.y + ub[1] * kb }, p3];
    });
    return out;
  }
  const melange = (a, b, u) => a.map((p, i) => ({ x: p.x + (b[i].x - p.x) * u, y: p.y + (b[i].y - p.y) * u }));
  const point = (q, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * q[0].x + b * q[1].x + c * q[2].x + d * q[3].x, a * q[0].y + b * q[1].y + c * q[2].y + d * q[3].y]; };
  function pose(e, q) {
    let ux = q[3].x - q[2].x, uy = q[3].y - q[2].y, l = Math.hypot(ux, uy); if (l < .5) { ux = q[3].x - q[0].x; uy = q[3].y - q[0].y; l = Math.hypot(ux, uy) || 1; } ux /= l; uy /= l;
    const fl = etroit ? 7.5 : 8.5 * g, fw = etroit ? 3.4 : 3.9 * g, x = q[3].x, y = q[3].y;
    const d = `M${f1(q[0].x)} ${f1(q[0].y)}C${f1(q[1].x)} ${f1(q[1].y)} ${f1(q[2].x)} ${f1(q[2].y)} ${f1(x - ux * fl * .7)} ${f1(y - uy * fl * .7)}`;
    e.t.setAttribute('d', d); e.h.setAttribute('d', d);
    e.f.setAttribute('points', `${f1(x)},${f1(y)} ${f1(x - ux * fl - uy * fw)},${f1(y - uy * fl + ux * fw)} ${f1(x - ux * fl + uy * fw)},${f1(y - uy * fl - ux * fw)}`);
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
  function deuxLignes(s) {
    let best = -1; for (let i = s.indexOf(' '); i > -1; i = s.indexOf(' ', i + 1)) if (best < 0 || Math.abs(i - s.length / 2) <= Math.abs(best - s.length / 2)) best = i;
    return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
  }
  function etiquette(gr, o, r, lab, noms) {
    const fn = etroit ? 12 : Math.max(12.5, 13 * g), pas = fn * 1.16, h = (noms.length - 1) * pas, e = r + 4, k = r * .72 + 3;
    const [x, y, anc] = {
      t: [o.x, o.y - e - h - fn * .2, 'middle'], b: [o.x, o.y + e + fn * .82, 'middle'], l: [o.x - e - 1, o.y - h / 2 + fn * .34, 'end'], r: [o.x + e + 1, o.y - h / 2 + fn * .34, 'start'],
      tl: [o.x - k, o.y - k - h - fn * .1, 'end'], tr: [o.x + k, o.y - k - h - fn * .1, 'start'], bl: [o.x - k, o.y + k + fn * .76, 'end'], br: [o.x + k, o.y + k + fn * .76, 'start'],
    }[lab];
    noms.forEach((t, i) => { el('text', { class: 'c-nom', x: f1(x), y: f1(y + i * pas), 'text-anchor': anc, 'font-size': f1(fn) }, gr).textContent = t; });
  }
  const boiteDe = e => { const b = e.getBBox(); return [b.x, b.y, b.x + b.width, b.y + b.height]; };

  function dessine() {
    const w = plan.clientWidth, h = plan.clientHeight; if (!pret || !w || !h) return;
    if (svg && Math.abs(w - W) < 2 && Math.abs(h - H) < 2) return;
    W = w; H = h; etroit = H > W || W < 560; C = D.carte[etroit ? 'M' : 'L']; sx = W / C.cadre[0]; sy = H / C.cadre[1];
    g = etroit ? 1 : Math.max(.8, Math.min(1.45, Math.min(W / 800, H / 440)));
    R = etroit ? 13 : 15 * g; RI = etroit ? 9.5 : R * .72;
    cancelAnimationFrame(raf); plan.innerHTML = ''; els = {}; parts = {}; obstacles = [];
    svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': "La carte du cabinet, aujourd'hui et avec l'IA" }, plan);
    svg.addEventListener('click', ev => { if (!ev.target.closest('.c-noeud:not(.s-g), .c-lien')) choisir(null); });
    const fs = etroit ? 12 : Math.max(12, 12.5 * g), titres = [];

    for (const [x, y, zw, zh, titre, tx, ty, sorte] of C.zones) {
      if (zh) el('rect', { class: 'c-cadre' + (sorte ? ' ' + sorte : ''), x: f1(x * sx), y: f1(y * sy), width: f1(zw * sx), height: f1(zh * sy), rx: 12 }, svg);
      const t = el('text', { class: 'c-service' + (sorte ? ' ' + sorte : ''), x: f1(tx * sx), y: f1(ty * sy), 'font-size': f1(fs) }, svg); t.textContent = titre;
      obstacles.push(boiteDe(t)); titres.push([t, zh ? sorte || 'zone' : '']);
    }
    const gb = el('g', {}, svg), gl = el('g', {}, svg), gn = el('g', {}, svg), gt = el('g', {}, svg);
    // on a phone the arrows have to cross the names of the bands: the names go over them, on a halo of the band's colour
    if (etroit) titres.forEach(([t, z]) => { t.setAttribute('class', t.getAttribute('class') + ' dessus' + (z ? ' sur-' + z : '')); svg.insertBefore(t, gn); });
    geo = [calcule(0), calcule(1)];
    for (const f of F) {
      const gr = el('g', { class: 'c-lien', 'data-id': f.id, role: 'button', tabindex: 0 }, gl);
      const e = els[f.id] = { g: gr, t: el('path', { class: 't' }, gr), f: el('polygon', { class: 'f' }, gr), h: el('path', { class: 'h' }, gr), long: 0 };
      e.txt = el('text', { class: 'c-obj', 'data-id': f.id, 'text-anchor': 'middle', 'font-size': f1(fs) }, gt);
      if (!geo[0][f.id]) { pose(e, geo[1][f.id]); e.long = e.t.getTotalLength(); }
      const agir = ev => { ev.stopPropagation(); choisir({ lien: f.id }); };
      gr.addEventListener('click', agir); gr.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); agir(ev); } });
      gr.addEventListener('mouseenter', () => regarde({ lien: f.id }, true)); gr.addEventListener('mouseleave', () => regarde(null, false));
    }

    let i = 0;
    for (const id in N) {
      const n = N[id], o = lieu(id);
      const gr = el('g', { class: 'c-noeud s-' + n.sorte, 'data-id': id, tabindex: 0, role: 'button', 'aria-label': n.nom + ', ' + (n.poste || n.genre).toLowerCase() }, n.sorte === 'g' ? gb : gn);
      const pop = el('g', { class: n.sorte === 'a' ? 'c-pop2' : 'c-pop', style: '--i:' + (i++) }, gr);
      const toucher = r => el('circle', { class: 'halo', cx: f1(o.x), cy: f1(o.y), r: f1(Math.max(21, r)) }, pop);
      let r = RI, noms = null;
      if (n.sorte === 'g') {
        el('rect', { class: 'c-zone', x: f1(o.x - o.bw / 2), y: f1(o.y - o.bh / 2), width: f1(o.bw), height: f1(o.bh), rx: 12 }, pop);
        const t = el('text', { class: 'c-service', x: f1(C.boite[4] * sx), y: f1(C.boite[5] * sy), 'font-size': f1(fs) }, pop); t.textContent = n.nom;
        obstacles.push(boiteDe(t));
      } else if (n.sorte === 'p') {
        const rp = n.membres ? R * 1.3 : R; r = rp + 1;
        toucher(rp + 8);
        el('circle', { class: 'fond', cx: f1(o.x), cy: f1(o.y), r: f1(rp + 1.5) }, pop);
        const gp = el('g', { class: 'c-parts' }, pop);
        parts[id] = { o, r: rp, els: D.categories.map((_, j) => el('path', { class: 'k' + j }, gp)) };
        el('circle', { class: 'anneau', cx: f1(o.x), cy: f1(o.y), r: f1(rp + 5) }, pop);
      } else if (n.sorte === 'a') {
        r = R + 5; const c = R * 1.2;
        toucher(R + 10);
        el('circle', { class: 'fond', cx: f1(o.x), cy: f1(o.y), r: f1(R + 5) }, pop);
        el('use', { href: '#alc', class: 'sym', x: f1(o.x - c), y: f1(o.y - c), width: f1(2 * c), height: f1(2 * c) }, pop);
        el('circle', { class: 'anneau', cx: f1(o.x), cy: f1(o.y), r: f1(R + 9) }, pop);
        noms = etroit ? [n.court] : deuxLignes(n.nom);
      } else {
        toucher(RI + 9);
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
      if (n.sorte !== 'g') {
        const lab = C.noeuds[id][2], gtxt = el('g', {}, gr);
        etiquette(gtxt, o, r, lab, noms || ((etroit ? n.sorte !== 'x' && n.nom.length > 9 : 'tb'.includes(lab) ? n.nom.length > 12 : n.nom.length > 19) && !n.membres ? deuxLignes(n.nom) : [n.nom]));
        const ro = r + 3; obstacles.push([o.x - ro, o.y - ro, o.x + ro, o.y + ro], boiteDe(gtxt));
      }
      const agir = ev => { ev.stopPropagation(); choisir({ qui: id }); };
      gr.addEventListener('click', agir); gr.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); agir(ev); } });
      if (n.sorte !== 'g') { gr.addEventListener('mouseenter', () => regarde({ qui: id }, true)); gr.addEventListener('mouseleave', () => regarde(null, false)); }
    }
    image(T); marque();
  }

  // ---- one picture of the map at T, from 0 (today) to 1 (with the agents). The same arrows all along: they move, they do not blink.
  const present = f => !!f[V[+avec]];
  function image(t) {
    if (!svg) return;
    const u = doux(borne((t - .06) / .7)), q = doux(borne((t - .58) / .42));
    for (const f of F) {
      const e = els[f.id], a = geo[0][f.id], b = geo[1][f.id];
      if (a && b) { pose(e, u <= 0 ? a : u >= 1 ? b : melange(a, b, u)); e.g.classList.toggle('ia', u > .4 && parAgent(f.ia)); }
      else if (b) {
        e.g.classList.add('ia'); e.g.style.visibility = q > 0 ? '' : 'hidden';
        e.t.style.strokeDasharray = q < 1 ? f1(e.long) + ' ' + f1(e.long) : ''; e.t.style.strokeDashoffset = q < 1 ? f1(e.long * (1 - q)) : '';
        e.f.style.opacity = q > .93 ? '' : 0;
      } else { e.g.style.opacity = f1(1 - borne(t / .4)); e.g.style.visibility = t < .4 ? '' : 'hidden'; }
    }
    const k = doux(borne(t));
    for (const id in parts) { const p = parts[id], n = N[id], d = secteurs(n.auj.map((v, i) => v + (n.ia[i] - v) * k), p.o.x, p.o.y, p.r); p.els.forEach((x, i) => x.setAttribute('d', d[i])); }
    svg.classList.toggle('avec', t > .01);
    const vivants = F.map(f => f[V[t > .5 ? 1 : 0]]).filter(Boolean);
    svg.querySelectorAll('.c-noeud').forEach(gr => {
      const id = gr.dataset.id, n = N[id];
      gr.classList.toggle('libre', n.sorte !== 'a' && !vivants.some(v => touche(v, id)));
      if (n.sorte === 'd' || n.sorte === 'o') gr.classList.toggle('ecrit', t > .8 && F.some(f => f.ia && f.ia.a === id && agent(f.ia.de)));
    });
  }
  function bouge(cible, vite) {
    cancelAnimationFrame(raf); clearTimeout(auto);
    avec = cible; bascule.classList.toggle('ia', avec); boite.classList.toggle('c-avec', avec);
    bascule.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === +avec)));
    if (choix && ((choix.lien && !present(F.find(f => f.id === choix.lien))) || (choix.qui && agent(choix.qui) && !avec))) choix = null;
    vu = null; panneau(); carteDe();
    const but = +avec;
    if (vite || calme() || !svg || !diapo.classList.contains('actif')) { T = but; if (svg) svg.classList.remove('bouge'); image(T); marque(); return; }
    const t0 = performance.now(), dep = T, duree = 1900 * Math.abs(but - dep);
    svg.classList.add('bouge'); marque();
    (function pas(t) {
      const x = duree ? Math.min(1, Math.max(0, t - t0) / duree) : 1; T = dep + (but - dep) * x; image(T);
      if (x < 1) raf = requestAnimationFrame(pas); else { svg.classList.remove('bouge'); marque(); }
    })(t0);
  }

  // ---- what is lit: the node under the pointer, else what was touched; then the names of the flows that fit
  function regarde(c, oui) {
    if (etroit || !matchMedia('(hover: hover)').matches) return;
    clearTimeout(tv);
    if (!oui) { tv = setTimeout(() => { if (vu) { vu = null; marque(); } }, 120); return; }
    if ((vu && vu.qui === c.qui && vu.lien === c.lien) || (c.qui && agent(c.qui) && !avec) || (c.lien && !present(F.find(f => f.id === c.lien)))) return;
    vu = c; marque();
  }
  function marque() {
    if (!svg) return;
    const k = +avec, f0 = vu || choix, isole = !!f0;
    svg.classList.toggle('estompe', isole);
    const lus = [];
    for (const f of F) {
      const e = els[f.id], v = f[V[k]], la = !!v, ch = la && isole && (f0.lien ? f0.lien === f.id : touche(v, f0.qui));
      e.g.classList.toggle('choisi', ch); e.g.classList.toggle('absent', !la); e.g.setAttribute('tabindex', la ? 0 : -1);
      if (la) { e.g.setAttribute('aria-label', v.obj + ', ' + venant(v.de) + ', ' + vers(v.a)); e.txt.textContent = v.obj; }
      e.txt.classList.toggle('ia', la && parAgent(v)); e.txt.classList.toggle('choisi', ch);
      if (la && (isole ? ch : !etroit)) lus.push([f, isole || (k ? parAgent(v) : f.fixe)]);
      e.txt.classList.remove('on');
    }
    svg.querySelectorAll('.c-noeud').forEach(gr => {
      const id = gr.dataset.id, n = N[id]; let c = false, voisin = false;
      if (isole && f0.qui) { c = f0.qui === id; voisin = F.some(f => f[V[k]] && touche(f[V[k]], f0.qui) && touche(f[V[k]], id)); }
      else if (isole) { const v = F.find(f => f.id === f0.lien)[V[k]]; voisin = !!v && touche(v, id); }
      gr.classList.toggle('choisi', c); gr.classList.toggle('voisin', voisin);
      if (n.sorte === 'a') gr.setAttribute('tabindex', avec ? 0 : -1);
    });
    fiche.querySelectorAll('.reprises > li').forEach(li => li.classList.toggle('vise', isole && f0.qui === li.dataset.id));
    if (svg.classList.contains('bouge')) return;
    // names of flows: each one looks for a free spot along its arrow, away from the nodes, their names and the names already placed
    const pris = obstacles.slice(), fs = etroit ? 12 : Math.max(12, 12.5 * g), seul = isole && !!f0.lien;
    lus.sort((a, b) => b[1] - a[1]);
    for (const [f, fort] of lus) {
      const e = els[f.id], q = geo[k][f.id], lw = e.txt.getComputedTextLength() / 2 + 4, lh = fs * .72;
      for (const t of (isole || fort ? [.5, .4, .6, .32, .68, .25, .75, .18, .82] : [.5, .4, .6])) {
        const [x0, y] = point(q, t), x = Math.max(lw + 1, Math.min(W - lw - 1, x0)), b = [x - lw, y - lh, x + lw, y + lh];
        if (!seul && pris.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
        e.txt.setAttribute('x', f1(x)); e.txt.setAttribute('y', f1(y + fs * .34)); e.txt.classList.add('on'); pris.push(b); break;
      }
    }
  }

  // ---- the side panel: the hours each person spends by hand today, the same hours by agent with the agents
  const hh = n => (Math.round(n * 2) / 2 + ' h').replace('.5', ',5');
  function panneau() {
    const vs = F.map(f => f[V[+avec]]).filter(Boolean), na = vs.filter(parAgent).length;
    compte.innerHTML = avec ? `<b>${na}</b> flux sur ${vs.length} passent par un agent` : `<b>${vs.length}</b> flux réguliers, aucun agent`;
    const ecoute = () => fiche.querySelectorAll('.reprises > li').forEach(li => {
      const agir = () => choisir({ qui: li.dataset.id });
      li.addEventListener('click', agir); li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); agir(); } });
      li.addEventListener('mouseenter', () => regarde({ qui: li.dataset.id }, true)); li.addEventListener('mouseleave', () => regarde(null, false));
    });
    const pied = (n, mots) => `<p class="total"><b>${n}</b><span>${mots},<br>sur ${heures} heures travaillées</span></p>`;
    if (!avec) {
      // the same hours as the list with the agents, by the person who spends them today
      const mains = Object.keys(N).filter(id => N[id].sorte === 'p').map(id => {
        const n = N[id], m = n.membres ? n.membres.length : 1, lignes = n.taches.filter(t => t.r).map(t => [t.r, t.h * m]);
        return { id, n, lignes, h: lignes.reduce((a, l) => a + l[1], 0) };
      }).filter(x => x.h).sort((a, b) => b.h - a.h);
      fiche.innerHTML = `<h3 class="f-tete">À la main aujourd'hui</h3><ol class="reprises">${mains.map(x => `<li data-id="${x.id}" role="button" tabindex="0">${camembert(x.n.auj, 24)}<h3>${esc(x.n.nom)}</h3><em>${x.h} h</em>
        <ul>${x.lignes.map(l => `<li><span>${esc(l[0])}</span><b>${l[1]} h</b></li>`).join('')}</ul></li>`).join('')}</ol>
      ${pied(mains.reduce((a, x) => a + x.h, 0), 'heures par semaine')}`;
      ecoute();
      return;
    }
    const total = D.reprises.reduce((s, r) => s + r.lignes.reduce((a, l) => a + l[1], 0), 0);
    fiche.innerHTML = `<h3 class="f-tete">${symbole('b-sym')}Confié aux agents</h3><ol class="reprises">${D.reprises.map(r => `<li data-id="${r.agent}" role="button" tabindex="0">${symbole('r-sym')}<h3>${esc(N[r.agent].nom)}</h3><em>${r.lignes.reduce((a, l) => a + l[1], 0)} h</em>
        <ul>${r.lignes.map(l => `<li><span>${esc(l[0])}</span><b>${l[1]} h</b></li>`).join('')}</ul></li>`).join('')}</ol>
      ${pied(total, 'heures par semaine')}
      <p class="garde">Vos équipes gardent la relecture de chaque rapport et la relation avec les clients.</p>`;
    ecoute();
  }

  // ---- the card of a node or of a flow
  const flux = (l, f, mot) => l.length ? `<h4>${mot}</h4><ul class="flux">${l.map(x => `<li data-id="${x.id}" role="button" tabindex="0"${parAgent(x.v) ? ' class="ia"' : ''}><span><b>${esc(x.v.obj)}</b> ${f(x.v)}</span></li>`).join('')}</ul>` : '';
  function carteDe() {
    const grille = boite.parentNode;
    if (choix && etroit && !diapo.classList.contains('c-ouverte')) grille.style.height = grille.offsetHeight + 'px';
    if (!choix) grille.style.height = '';
    diapo.classList.toggle('c-ouverte', !!choix);
    if (!choix) { bulle.hidden = true; return; }
    const k = +avec, vs = F.filter(f => f[V[k]]).map(f => ({ id: f.id, v: f[V[k]] })); let h;
    if (choix.lien) {
      const v = F.find(f => f.id === choix.lien)[V[k]], de = le(v.de);
      h = `<h3>${esc(v.obj)}</h3><p class="qui">${de.charAt(0).toUpperCase() + de.slice(1)} → ${le(v.a)}</p><p>${esc(v.txt)}</p>${v.h ? `<p class="heures">${v.h}</p>` : ''}${parAgent(v) ? `<p class="par">${symbole('b-sym')}Ce flux passe par un agent.</p>` : ''}`;
    } else {
      const id = choix.qui, n = N[id], pie = n.sorte === 'p' || n.sorte === 'g', gr = n.sorte === 'g';
      const part = vs.filter(x => bout(x.v.de, id) && !(gr && bout(x.v.a, id))), arr = vs.filter(x => bout(x.v.a, id) && !(gr && bout(x.v.de, id)));
      const entre = gr ? vs.filter(x => bout(x.v.de, id) && bout(x.v.a, id)) : [];
      const sujet = gr ? "L'équipe" : n.membres ? 'Les consultants' : n.nom, pl = n.membres && !gr;
      let tete = '';
      if (pie && !avec && n.taches) {
        const max = Math.max(...n.taches.map(t => t.h));
        tete = `<ul class="taches">${n.taches.map(t => `<li class="${t.pese ? 'pese' : ''}"><span>${esc(t.t)}</span><b>${t.h} h</b><i class="k${t.c}" style="--p:${t.h / max}"></i></li>`).join('')}</ul>
          <p class="note">Heures par semaine${pl ? ', pour chacun des cinq' : ', relevées avec ' + n.nom}. <i class="pt-pese"></i>Le point doré marque une tâche pesante.</p>`;
      } else if (pie) {
        const m = pl ? n.membres.length : 1, ecarts = D.categories.map((c, i) => n.auj[i] === n.ia[i] ? '' : `<li><i class="k${i}"></i><span>${c}</span><b>${hh(n.auj[i] / m)} → ${hh(n.ia[i] / m)}</b></li>`).join('');
        tete = `<div class="deux"><figure>${camembert(n.auj, 54)}<figcaption>Aujourd'hui</figcaption></figure><figure>${camembert(n.ia, 54)}<figcaption>Avec l'IA</figcaption></figure></div>
          <ul class="ecarts">${ecarts}</ul><p class="note">Heures par semaine${pl ? ', pour chacun des cinq' : gr ? ", pour toute l'équipe" : ''}. Estimation.</p>`;
      }
      const vide = !part.length && !arr.length && !entre.length ? `<p>${avec && n.sorte === 'o' ? "Plus aucun flux régulier ne passe par cet outil. Les agents font ce travail." : 'Aucun flux régulier ne passe par ici.'}</p>` : '';
      h = `<h3>${n.sorte === 'a' ? symbole('b-sym') : ''}${esc(n.nom)}</h3><p class="role">${esc(n.poste || n.genre)}</p>${n.txt ? `<p>${esc(n.txt)}</p>` : ''}${tete}
        ${flux(part, v => vers(v.a), pie ? sujet + (pl ? ' envoient' : ' envoie') : n.sorte === 'a' ? 'Il remet' : 'Ce qui en part')}${flux(arr, v => venant(v.de), pie ? sujet + (pl ? ' reçoivent' : ' reçoit') : n.sorte === 'a' ? 'Il reçoit' : 'Ce qui y arrive')}${flux(entre, v => venant(v.de) + ' ' + vers(v.a), "Dans l'équipe")}${vide}`;
    }
    bulle.innerHTML = `<button type="button" class="fermer" aria-label="Fermer la fiche">×</button>` + h;
    bulle.querySelector('.fermer').addEventListener('click', () => choisir(null));
    bulle.querySelectorAll('.flux li').forEach(li => {
      const agir = () => choisir({ lien: li.dataset.id });
      li.addEventListener('click', agir); li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); agir(); } });
    });
    bulle.hidden = false; bulle.scrollTop = 0;
    // on a phone the card is a sheet at the bottom of the screen: what was touched moves up if the sheet would cover it
    if (etroit && choix.qui && svg) {
      const cible = svg.querySelector('.c-noeud[data-id="' + choix.qui + '"] .halo, .c-noeud[data-id="' + choix.qui + '"] .c-zone').getBoundingClientRect(), haut = bulle.getBoundingClientRect().top;
      if (cible.bottom > haut - 16) diapo.scrollBy({ top: cible.bottom - haut + 28, behavior: calme() ? 'auto' : 'smooth' });
    }
  }
  function choisir(c) {
    if (c && c.qui && agent(c.qui) && !avec) c = null;
    if (c && c.lien && !present(F.find(f => f.id === c.lien))) c = null;
    choix = c && choix && c.qui === choix.qui && c.lien === choix.lien ? null : c;
    vu = null; marque(); carteDe();
  }

  bascule.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const v = b.dataset.v === '1'; clearTimeout(auto);
    if (opts.aller) opts.aller(+v); else bouge(v);
  });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && choix && diapo.classList.contains('actif')) choisir(null); });
  // the map is drawn once, with its fonts: a first drawing in the fallback font would be redrawn in front of the reader
  const partez = () => { if (!pret) { pret = true; dessine(); } };
  panneau();
  if (document.fonts && document.fonts.load) { Promise.all(['13px "Red Hat Text"', '500 13px "Sora"'].map(f => document.fonts.load(f))).then(partez, partez); setTimeout(partez, 1500); } else partez();
  new ResizeObserver(dessine).observe(plan);
  return {
    etat(v, vite) { if (!!v !== avec) bouge(!!v, vite); },
    arrive(joue) {
      clearTimeout(auto); if (choix) choisir(null);
      if (joue && !avec && opts.aller) auto = setTimeout(() => opts.aller(1), calme() ? 0 : 1300);
    },
    choisir,
  };
};
