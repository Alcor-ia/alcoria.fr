// The data-flow diagram, shared by /donnees-ia/ and slide « Vos données » of public/demo/audit/: a static page that
// cannot import React, hence plain DOM. Its content lives only in donnees.json.
// Use: <link rel="stylesheet" href="…/schema-donnees/schema.css"> <div data-schema-donnees></div>
//      <script type="module" src="…/schema-donnees/schema.js"></script>
// The lines follow the scroll and never go back. A slide sets data-joue on the element each time it shows it.
const ICI = new URL('./', import.meta.url);
const LOGOS = new URL('../logos/', import.meta.url);
const SVG = 'http://www.w3.org/2000/svg';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = x => Math.min(1, Math.max(0, x));

const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  return e;
};
const img = (id, cls) => {
  const i = el('img', cls);
  i.src = new URL(`${id}.webp`, LOGOS).href;
  i.alt = '';
  i.decoding = 'async';
  return i;
};
const logos = (ids, cls) => {
  const l = el('span', cls);
  for (const id of ids) l.append(img(id, 'sd-logo'));
  return l;
};

function arrondi(pts, rayon) {
  const d = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const vers = (a, b, r) => { const k = r / d(a, b); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  let s = `M${pts[0]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const r = Math.min(rayon, d(pts[i - 1], pts[i]) / 2, d(pts[i], pts[i + 1]) / 2);
    s += ` L${vers(pts[i], pts[i - 1], r)} Q${pts[i]} ${vers(pts[i], pts[i + 1], r)}`;
  }
  return `${s} L${pts.at(-1)}`;
}

function construire(racine, d) {
  racine.textContent = '';
  racine.classList.add('sd');
  const fig = el('figure', 'sd-fig');
  fig.setAttribute('aria-label', d.titre);
  const grille = el('div', 'sd-grille');
  grille.style.setProperty('--sd-cols', Math.max(...d.noeuds.map(n => n.col)));
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'sd-traits');
  svg.setAttribute('aria-hidden', 'true');
  grille.append(svg);

  // rows of the stacked layout: a zone name, then its nodes, in the order of the file
  const noeuds = new Map(), zones = new Map();
  let rang = 1;
  for (const n of d.noeuds) {
    const z = n.zone && d.zones.find(x => x.id === n.zone);
    if (n.zone && !z) throw new Error(`schema-donnees : zone inconnue « ${n.zone} »`);
    if (z && !zones.has(z.id)) {
      const cadre = el('div', 'sd-zone'), nom = el('h3', 'sd-zone-nom');
      nom.append(z.nom);
      nom.style.setProperty('--r', rang);
      const zz = { cadre, nom, r1: rang++, c1: n.col, c2: n.col };
      grille.append(cadre, nom);
      // the lock sits on the far edge of the zone, on the lane that never leaves it
      if (z.verrou) {
        zz.verrou = img(z.verrou.icone, 'sd-verrou');
        zz.verrou.style.setProperty('--v', z.verrou.voie);
        grille.append(zz.verrou);
      }
      zones.set(z.id, zz);
    }
    const b = el('div', `sd-noeud${!z && zones.size && [...noeuds.values()].at(-1)?.zone ? ' sd-sortie' : ''}`);
    b.style.setProperty('--c', n.col);
    b.style.setProperty('--v', n.voie);
    b.style.setProperty('--r', rang);
    const ic = el('span', 'sd-ic');
    ic.append(img(n.icone, 'sd-icone'));
    const t = el('span', 'sd-txt');
    t.append(el('b', '', n.nom), el('small', '', n.texte));
    b.append(ic, t);
    if (n.logos || n.hebergeurs) {
      const l = el('span', 'sd-logos');
      if (n.logos) l.append(logos(n.logos, 'sd-modeles'));
      if (n.hebergeurs) l.append(logos(n.hebergeurs, 'sd-hebergeurs'));
      b.append(l);
    }
    grille.append(b);
    noeuds.set(n.id, { ...n, b, ic });
    if (z) { const zz = zones.get(z.id); zz.c1 = Math.min(zz.c1, n.col); zz.c2 = Math.max(zz.c2, n.col); zz.r2 = rang; }
    rang++;
  }
  for (const z of zones.values()) {
    for (const e of [z.cadre, z.nom, z.verrou]) {
      e?.style.setProperty('--c1', z.c1);
      e?.style.setProperty('--c2', z.c2 + 1);
      e?.style.setProperty('--r1', z.r1);
      e?.style.setProperty('--r2', z.r2 + 1);
    }
  }
  const noeud = id => {
    if (!noeuds.has(id)) throw new Error(`schema-donnees : nœud inconnu « ${id} »`);
    return noeuds.get(id);
  };

  const traits = d.liens.map(l => {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('class', `sd-trait sd-n${l.niveau}`);
    p.setAttribute('pathLength', '1');
    svg.append(p);
    return { ...l, a: noeud(l.de), b: noeud(l.vers), p };
  });
  // lines of several levels that meet on one side of a node spread out, the most sensitive first
  const ecart = (n, cote, niveau) => new Set(traits.filter(t => t[cote] === n).map(t => t.niveau)).size > 1 ? 2 - niveau : 0;

  const etapes = [];
  let coursier = null, chaine = [];
  (d.trajets || []).forEach((tr, k) => {
    const bloc = el('div', 'sd-trajet'), nom = el('p', 'sd-trajet-nom'), ol = el('ol', 'sd-etapes');
    bloc.style.setProperty('--c', tr.col);
    bloc.style.setProperty('--r', rang++);
    if (tr.logos) nom.append(logos(tr.logos, 'sd-trajet-logos'));
    nom.append(el('span', '', tr.nom));
    tr.etapes.forEach((e, i) => {
      const n = noeud(e.noeud), li = el('li', 'sd-etape'), surNoeud = el('b', 'sd-num', String(i + 1));
      li.append(el('b', 'sd-num', String(i + 1)), el('span', '', e.texte));
      ol.append(li);
      surNoeud.setAttribute('aria-hidden', 'true');
      n.ic.append(surNoeud);
      etapes.push({ n, marques: [li, surNoeud] });
    });
    bloc.append(nom, ol);
    grille.append(bloc);
    if (k === 0 && tr.logos) {
      chaine = tr.etapes.slice(1).map((e, i) => {
        const t = traits.find(x => x.a.id === tr.etapes[i].noeud && x.b.id === e.noeud);
        if (!t) throw new Error(`schema-donnees : aucun lien de « ${tr.etapes[i].noeud} » vers « ${e.noeud} »`);
        return t;
      });
      coursier = img(tr.logos[0], 'sd-coursier');
      coursier.setAttribute('aria-hidden', 'true');
      grille.append(coursier);
    }
  });
  fig.append(grille);
  racine.append(fig);

  // u runs along the reading direction (x when the diagram is wide, y when it is stacked), w across it
  let geo = null;
  const mesurer = () => {
    const g = grille.getBoundingClientRect();
    if (!g.width) return;
    const css = getComputedStyle(grille);
    const debout = css.getPropertyValue('--sd-sens').trim() === 'v';
    const pas = parseFloat(css.getPropertyValue('--sd-ecart')) || 8, rayon = parseFloat(css.getPropertyValue('--sd-rayon')) || 12;
    const marge = debout ? parseFloat(css.getPropertyValue('--sd-coude')) || 14 : (parseFloat(css.columnGap) || 48) * 0.32;
    const xy = (u, w) => debout ? [w, u] : [u, w];
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    const voies = {};
    for (const n of noeuds.values()) {
      const i = n.ic.getBoundingClientRect(), c = n.b.getBoundingClientRect();
      n.g = debout
        ? { u0: i.top - g.top, u1: i.bottom - g.top, w: i.left + i.width / 2 - g.left, c0: i.top - g.top, c1: i.bottom - g.top }
        : { u0: i.left - g.left, u1: i.right - g.left, w: i.top + i.height / 2 - g.top, c0: c.left - g.left, c1: c.right - g.left };
      voies[n.voie] ??= n.g.w;
    }
    for (const t of traits) {
      const a = t.a.g, b = t.b.g;
      let w = a.w + ecart(t.a, 'a', t.niveau) * pas;
      const fin = b.w + ecart(t.b, 'b', t.niveau) * pas, pts = [[a.u1, w]];
      if (t.voie && Math.abs(voies[t.voie] - w) > 0.5) { pts.push([a.c1 + marge, w], [a.c1 + marge, voies[t.voie]]); w = voies[t.voie]; }
      if (Math.abs(fin - w) > 0.5) pts.push([b.c0 - marge, w], [b.c0 - marge, fin]);
      pts.push([b.u0, fin]);
      t.p.setAttribute('d', arrondi(pts.map(p => xy(...p)), rayon));
      t.u0 = a.u1; t.u1 = b.u0; t.long = t.p.getTotalLength();
    }
    geo = { debout, xy, u0: Math.min(...traits.map(t => t.u0)), u1: Math.max(...traits.map(t => t.u1)),
      bas: Math.max(...[...noeuds.values()].map(n => n.b.getBoundingClientRect().bottom)) - g.top };
  };

  let max = calme ? 1 : 0;
  const peindre = () => {
    if (!geo) return;
    const front = geo.u0 + max * (geo.u1 - geo.u0);
    for (const t of traits) {
      const k = borne((front - t.u0) / (t.u1 - t.u0));
      t.p.style.strokeDashoffset = 1 - k;
      t.p.style.visibility = k ? 'visible' : 'hidden';
    }
    for (const e of etapes) for (const m of e.marques) m.classList.toggle('sd-fait', front >= e.n.g.u0 - 1);
    if (!coursier) return;
    const enRoute = max < 1 && front >= chaine[0].u0;
    coursier.classList.toggle('sd-en-route', enRoute);
    if (!enRoute) return;
    const pt = (t, k) => { const p = t.p.getPointAtLength(k * t.long); return [p.x, p.y]; };
    let ou = pt(chaine.at(-1), 1);
    for (let i = 0; i < chaine.length; i++) {
      const t = chaine[i], suite = chaine[i + 1];
      if (front <= t.u1) { ou = pt(t, borne((front - t.u0) / (t.u1 - t.u0))); break; }
      if (suite && front < suite.u0) {
        const k = (front - t.u1) / (suite.u0 - t.u1), a = pt(t, 1), b = pt(suite, 0);
        ou = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
        break;
      }
    }
    coursier.style.transform = `translate(${ou[0]}px, ${ou[1]}px)`;
  };

  // a host that shows the diagram whole plays it once; when it is taller than the screen, the scroll draws it
  let tour = 0, joue = false;
  const suivre = () => {
    if (!geo || joue) return;
    const g = grille.getBoundingClientRect(), h = innerHeight;
    const p = geo.debout ? (h * 0.72 - g.top - geo.u0) / (geo.u1 - geo.u0) : (h * 0.85 - g.top) / (geo.bas + h * 0.15);
    if (p > max) { max = borne(p); peindre(); }
  };
  const jouer = () => {
    cancelAnimationFrame(tour);
    if (calme) return;
    joue = grille.getBoundingClientRect().bottom <= innerHeight;
    max = 0;
    if (!joue) { peindre(); suivre(); return; }
    const t0 = performance.now();
    const pas = t => {
      const k = borne((t - t0 - 350) / 2600);
      max = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
      peindre();
      if (k < 1) tour = requestAnimationFrame(pas);
    };
    tour = requestAnimationFrame(pas);
  };

  mesurer();
  peindre();
  new ResizeObserver(() => { mesurer(); peindre(); suivre(); }).observe(grille);
  if ('joue' in racine.dataset) jouer();
  new MutationObserver(jouer).observe(racine, { attributes: true, attributeFilter: ['data-joue'] });
  if (!calme) addEventListener('scroll', suivre, { passive: true, capture: true });
  addEventListener('resize', suivre);
  suivre();
}

for (const racine of document.querySelectorAll('[data-schema-donnees]')) {
  fetch(new URL(racine.dataset.src || 'donnees.json', ICI))
    .then(r => r.json())
    .then(d => construire(racine, d))
    .catch(e => console.error(e));
}
