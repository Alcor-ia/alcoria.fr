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
  carte.style.setProperty('--n', d.lieux.length);
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'sd-traits');
  svg.setAttribute('aria-hidden', 'true');

  const agent = el('div', 'sd-agent'), source = img(d.agent.logo, 'sd-source');
  agent.append(source, texte(d.agent.nom, d.agent.texte));
  carte.append(svg, agent);

  const points = d.lieux.map((l, i) => {
    const lieu = el('div', 'sd-lieu'), pt = el('i', 'sd-pt'), logos = el('span', 'sd-logos');
    lieu.style.setProperty('--c', i + 1);
    logos.append(img(l.icone, 'sd-logo'), el('i', 'sd-filet'), ...l.logos.map(id => img(id, 'sd-logo')));
    lieu.append(pt, el('h3', 'sd-nom', l.nom), el('small', '', l.texte), logos);
    carte.append(lieu);
    if (i) {
      const f = el('i', 'sd-frontiere');
      f.style.setProperty('--c', i + 1);
      carte.append(f);
    }
    return pt;
  });

  carte.append(el('p', 'sd-exemple', d.exemple.nom));
  const rangs = d.exemple.etapes.map(e => d.lieux.findIndex(l => l.id === e.lieu));
  if (rangs.includes(-1)) throw new Error('schema-donnees : une étape de l’exemple nomme un lieu inconnu');
  const nums = [];
  d.lieux.forEach((l, i) => {
    const halte = el('div', 'sd-halte');
    halte.style.setProperty('--c', i + 1);
    d.exemple.etapes.forEach((e, k) => {
      if (rangs[k] !== i) return;
      const etape = el('div', 'sd-etape'), num = el('b', 'sd-num', String(k + 1)), corps = el('span', 'sd-corps');
      const t = texte(e.nom, e.texte);
      t.querySelector('b').after(el('small', 'sd-ou', l.nom));
      corps.append(img(e.icone, 'sd-logo'), t);
      etape.append(num, corps);
      halte.append(etape);
      nums.push(num);
    });
    if (!halte.children.length && i > Math.min(...rangs) && i < Math.max(...rangs)) {
      halte.classList.add('sd-passage');
      halte.append(img(d.exemple.passage.icone, 'sd-logo'), el('small', '', d.exemple.passage.nom));
    }
    carte.append(halte);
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

  const tracer = () => {
    const g = carte.getBoundingClientRect();
    if (!g.width) return;
    const boite = e => {
      const r = e.getBoundingClientRect();
      return { x: r.left + r.width / 2 - g.left, y: r.top + r.height / 2 - g.top, r: r.width / 2, bas: r.bottom - g.top };
    };
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    const o = boite(source), pts = points.map(boite), y0 = o.bas + 8, chemins = [];
    if (pts.every(p => Math.abs(p.x - pts[0].x) < 1)) chemins.push(`M${pts[0].x} ${y0}V${pts.at(-1).y}`);
    else {
      for (const p of pts) {
        const h = p.y - y0;
        chemins.push(Math.abs(p.x - o.x) < 1 ? `M${o.x} ${y0}V${p.y}` : `M${o.x} ${y0}v${h * 0.3}C${o.x} ${y0 + h * 0.64} ${p.x} ${y0 + h * 0.46} ${p.x} ${p.y}`);
      }
    }
    const ns = nums.map(boite);
    ns.slice(1).forEach((b, i) => {
      const a = ns[i], fin = i === ns.length - 2, f = 5;
      if (Math.abs(a.y - b.y) < 1) {
        chemins.push(`M${a.x + a.r} ${a.y}H${b.x - b.r}`);
        if (fin) chemins.push(`M${b.x - b.r - f - 3} ${b.y - f}l${f} ${f}l${-f} ${f}`);
      } else {
        chemins.push(`M${a.x} ${a.y + a.r}V${b.y - b.r}`);
        if (fin) chemins.push(`M${b.x - f} ${b.y - b.r - f - 3}l${f} ${f}l${f} ${-f}`);
      }
    });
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
