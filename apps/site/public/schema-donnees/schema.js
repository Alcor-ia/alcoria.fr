// The data-flow diagram, shared by /donnees-ia/ and slide « Vos données » of public/demo/audit/: a static page that
// cannot import React, hence plain DOM. Its content lives only in donnees.json.
// Use: <link rel="stylesheet" href="…/schema-donnees/schema.css"> <div data-schema-donnees></div>
//      <script type="module" src="…/schema-donnees/schema.js"></script>
const ICI = new URL('./', import.meta.url);
const LOGOS = new URL('../logos/', import.meta.url);
const SVG = 'http://www.w3.org/2000/svg';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  i.loading = 'lazy';
  i.decoding = 'async';
  return i;
};
const logos = (ids, cls = 'sd-logos') => {
  const l = el('span', cls);
  for (const id of ids) l.append(img(id, 'sd-logo'));
  return l;
};

function construire(racine, d) {
  racine.textContent = '';
  racine.classList.add('sd');
  const fig = el('figure', 'sd-fig');
  fig.setAttribute('aria-label', d.titre);
  const grille = el('div', 'sd-grille');
  const noeuds = new Map();
  for (const c of d.couches) {
    const col = el('section', `sd-couche sd-${c.id}`);
    const tete = el('h3', 'sd-couche-nom');
    if (c.icone) tete.append(img(c.icone, 'sd-icone'));
    tete.append(c.nom);
    col.append(tete);
    for (const n of c.noeuds) {
      const b = el('div', `sd-noeud${n.niveau ? ` sd-n${n.niveau}` : ''}`);
      b.dataset.id = n.id;
      if (n.icone) b.append(img(n.icone, 'sd-icone'));
      const t = el('span', 'sd-txt');
      t.append(el('b', '', n.nom), el('small', '', n.texte));
      if (n.logos) t.append(logos(n.logos));
      if (n.hebergeurs) t.append(logos(n.hebergeurs, 'sd-logos sd-hebergeurs'));
      b.append(t);
      col.append(b);
      noeuds.set(n.id, b);
    }
    grille.append(col);
  }
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'sd-traits');
  svg.setAttribute('aria-hidden', 'true');
  const traits = d.liens.map(l => {
    for (const id of [l.de, l.vers]) if (!noeuds.has(id)) throw new Error(`schema-donnees : nœud inconnu « ${id} »`);
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('class', `sd-trait sd-n${l.niveau || 1}`);
    p.setAttribute('pathLength', '1');
    svg.append(p);
    return { ...l, p };
  });
  grille.prepend(svg);
  fig.append(grille);

  const etapes = [];
  for (const tr of d.trajets || []) {
    const bloc = el('div', 'sd-trajet');
    const nom = el('p', 'sd-trajet-nom');
    if (tr.logos) nom.append(logos(tr.logos));
    nom.append(tr.nom);
    const ol = el('ol', 'sd-etapes');
    for (const e of tr.etapes) {
      if (!noeuds.has(e.noeud)) throw new Error(`schema-donnees : nœud inconnu « ${e.noeud} »`);
      const li = el('li', 'sd-etape', e.texte);
      ol.append(li);
      etapes.push({ li, n: noeuds.get(e.noeud) });
    }
    bloc.append(nom, ol);
    fig.append(bloc);
  }
  racine.append(fig);

  const tracer = () => {
    const g = grille.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    for (const t of traits) {
      const a = noeuds.get(t.de).getBoundingClientRect(), b = noeuds.get(t.vers).getBoundingClientRect();
      const cote = b.left >= a.right - 1;
      const [x1, y1, x2, y2] = cote
        ? [a.right - g.left, a.top + a.height / 2 - g.top, b.left - g.left, b.top + b.height / 2 - g.top]
        : [a.left + a.width / 2 - g.left, a.bottom - g.top, b.left + b.width / 2 - g.left, b.top - g.top];
      const m = cote ? (x2 - x1) / 2 : (y2 - y1) / 2;
      t.p.setAttribute('d', cote
        ? `M${x1},${y1} C${x1 + m},${y1} ${x2 - m},${y2} ${x2},${y2}`
        : `M${x1},${y1} C${x1},${y1 + m} ${x2},${y2 - m} ${x2},${y2}`);
    }
  };
  tracer();
  new ResizeObserver(tracer).observe(grille);

  // progress follows the scroll and never goes back: the lines first, then the steps of each route
  let max = calme ? 1 : 0;
  const montrer = () => {
    const r = racine.getBoundingClientRect(), h = innerHeight;
    const p = Math.min(1, Math.max(0, (h * 0.85 - r.top) / (r.height + h * 0.25)));
    if (p > max) max = p;
    const nT = traits.length, nE = etapes.length, total = nT + nE;
    traits.forEach((t, i) => t.p.style.setProperty('--sd-p', Math.min(1, Math.max(0, max * total - i))));
    const atteintes = etapes.filter((e, i) => max * total >= nT + i + 0.5).length;
    etapes.forEach((e, i) => {
      e.li.classList.toggle('sd-fait', i < atteintes);
      e.li.classList.toggle('sd-actif', i === atteintes - 1);
      e.n.classList.toggle('sd-trajet-actif', i === atteintes - 1);
    });
  };
  montrer();
  if (!calme) addEventListener('scroll', montrer, { passive: true });
  addEventListener('resize', montrer);
}

for (const racine of document.querySelectorAll('[data-schema-donnees]')) {
  fetch(new URL(racine.dataset.src || 'donnees.json', ICI))
    .then(r => r.json())
    .then(d => construire(racine, d))
    .catch(e => console.error(e));
}
