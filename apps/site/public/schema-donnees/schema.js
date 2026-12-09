// The map of where the AI models run, shared by /donnees-ia/, /outils-sur-mesure/ and slide « Vos données » of
// public/demo/audit/: a static page that cannot import React, hence plain DOM. Its content lives only in donnees.json.
// Use: <link rel="stylesheet" href="…/schema-donnees/schema.css"> <div data-schema-donnees data-precisions="outil"></div>
//      <script type="module" src="…/schema-donnees/schema.js"></script>
const ICI = new URL('./', import.meta.url);
const LOGOS = new URL('../logos/', import.meta.url);
const SVG = 'http://www.w3.org/2000/svg';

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
const texte = (nom, txt) => {
  const t = el('span', 'sd-txt');
  t.append(el('b', '', nom));
  if (txt) t.append(el('small', '', txt));
  return t;
};

function construire(racine, d) {
  racine.textContent = '';
  racine.classList.add('sd');
  const fig = el('figure', 'sd-fig');
  fig.setAttribute('aria-label', d.titre);
  const carte = el('div', 'sd-carte');
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'sd-traits');
  svg.setAttribute('aria-hidden', 'true');
  const phrase = el('p', 'sd-phrase');
  phrase.append(texte(d.agent.nom, d.agent.texte));
  carte.append(svg, phrase, el('p', 'sd-exemple', d.exemple.nom));

  const rangs = d.exemple.etapes.map(e => d.lieux.findIndex(l => l.id === e.lieu));
  if (rangs.includes(-1)) throw new Error('schema-donnees : une étape de l’exemple nomme un lieu inconnu');
  const nums = [], points = [];
  let passage;
  d.lieux.forEach((l, i) => {
    const lieu = el('div', 'sd-lieu'), pt = el('i', 'sd-pt'), logos = el('span', 'sd-logos'), halte = el('div', 'sd-halte');
    lieu.style.setProperty('--c', i + 1);
    halte.style.setProperty('--c', i + 1);
    logos.append(img(l.icone, 'sd-logo'), el('i', 'sd-filet'), ...l.logos.map(id => img(id, 'sd-logo')));
    lieu.append(pt, el('h3', 'sd-nom', l.nom), el('small', '', l.texte), logos);
    points.push(pt);
    d.exemple.etapes.forEach((e, k) => {
      if (rangs[k] !== i) return;
      const etape = el('div', 'sd-etape'), num = el('b', 'sd-num', String(k + 1)), corps = el('span', 'sd-corps');
      corps.append(img(e.icone, 'sd-logo'), texte(e.nom, e.texte));
      etape.append(num, corps);
      halte.append(etape);
      nums.push(num);
    });
    if (!halte.children.length && i > Math.min(...rangs) && i < Math.max(...rangs)) {
      halte.classList.add('sd-passage');
      passage = img(d.exemple.passage.icone, 'sd-logo');
      halte.append(passage, el('small', '', d.exemple.passage.nom));
    }
    carte.append(lieu, halte);
    if (i) {
      const f = el('i', 'sd-frontiere');
      f.style.setProperty('--c', i + 1);
      carte.append(f);
    }
  });
  fig.append(carte);

  const precisions = d.precisions?.[racine.dataset.precisions];
  if (racine.dataset.precisions && !precisions) throw new Error(`schema-donnees : précisions inconnues « ${racine.dataset.precisions} »`);
  if (precisions) {
    const ul = el('ul', 'sd-precisions');
    ul.style.setProperty('--n', precisions.length);
    for (const p of precisions) {
      const li = el('li', 'sd-precision');
      li.append(texte(p.titre, p.texte));
      if (p.logos) {
        const l = el('span', 'sd-logos');
        l.append(...p.logos.map(id => img(id, 'sd-logo')));
        li.append(l);
      }
      ul.append(li);
    }
    fig.append(ul);
  }
  racine.append(fig);

  // one line, one direction: across the columns when the steps sit on one row, down the left edge when they are stacked
  const tracer = () => {
    const g = carte.getBoundingClientRect();
    if (!g.width) return;
    const boite = e => {
      const r = e.getBoundingClientRect();
      return { x: r.left + r.width / 2 - g.left, y: r.top + r.height / 2 - g.top, r: r.width / 2 };
    };
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    const ns = nums.map(boite), der = ns.at(-1), f = 5, chemins = [];
    if (ns.every(n => Math.abs(n.y - ns[0].y) < 1)) {
      const p = passage && boite(passage), trou = p && Math.abs(p.y - der.y) < 3 ? p : null;
      ns.slice(1).forEach((b, i) => {
        const a = ns[i], x0 = a.x + a.r, x1 = b.x - b.r;
        if (trou && trou.x > x0 && trou.x < x1) chemins.push(`M${x0} ${a.y}H${trou.x - trou.r - 10}`, `M${trou.x + trou.r + 10} ${a.y}H${x1}`);
        else chemins.push(`M${x0} ${a.y}H${x1}`);
      });
      chemins.push(`M${der.x - der.r - f - 3} ${der.y - f}l${f} ${f}l${-f} ${f}`);
    } else {
      const haut = boite(points[0]);
      [{ ...haut, r: 0 }, ...ns].slice(0, -1).forEach((a, i) => chemins.push(`M${ns[0].x} ${a.y + a.r}V${ns[i].y - ns[i].r}`));
      chemins.push(`M${der.x - f} ${der.y - der.r - f - 3}l${f} ${f}l${f} ${-f}`);
    }
    svg.replaceChildren(...chemins.map(c => {
      const p = document.createElementNS(SVG, 'path');
      p.setAttribute('d', c);
      return p;
    }));
  };
  tracer();
  new ResizeObserver(tracer).observe(carte);
  for (const i of carte.querySelectorAll('img')) i.addEventListener('load', tracer, { once: true });
  document.fonts?.ready.then(tracer);
}

const donnees = fetch(new URL('donnees.json', ICI)).then(r => r.json());
for (const racine of document.querySelectorAll('[data-schema-donnees]')) {
  donnees.then(d => construire(racine, d)).catch(e => console.error(e));
}
