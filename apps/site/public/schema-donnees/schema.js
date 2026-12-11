// The example of donnees.json as one line of numbered steps, for slide « Vos données » of public/demo/audit/: a static
// page that cannot import React, hence plain DOM. The pages of the site tell the same data with SchemaDonnees.jsx.
// Use: <link rel="stylesheet" href="…/schema-donnees/schema.css"> <div data-schema-donnees></div>
//      <script type="module" src="…/schema-donnees/schema.js"></script>
const ICI = new URL('./', import.meta.url);
const LOGOS = new URL('../logos/', import.meta.url);
const MARQUES = { Azure: 'azure', AWS: 'aws' };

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

function construire(racine, d) {
  racine.textContent = '';
  racine.classList.add('sd');
  const fig = el('figure', 'sd-fig'), etapes = el('ol', 'sd-etapes'), suite = el('p', 'sd-suite');
  fig.setAttribute('aria-label', d.titre);
  etapes.style.setProperty('--n', d.etapes.length);
  d.etapes.forEach((e, i) => {
    const li = el('li', 'sd-etape'), corps = el('div', 'sd-corps');
    corps.append(...e.logos.map(id => img(id, 'sd-logo')), el('p', '', e.texte));
    li.append(el('b', 'sd-num', String(i + 1)), el('h3', 'sd-nom', e.titre), corps);
    etapes.append(li);
  });
  for (const m of d.suite.split(/(Azure|AWS)/)) {
    if (!MARQUES[m]) { suite.append(m); continue; }
    const marque = el('span', 'sd-marque', m);
    marque.prepend(img(MARQUES[m], 'sd-logo'));
    suite.append(marque);
  }
  fig.append(etapes, suite);
  racine.append(fig);
}

const donnees = fetch(new URL('donnees.json', ICI)).then(r => r.json());
for (const racine of document.querySelectorAll('[data-schema-donnees]')) {
  donnees.then(d => construire(racine, d)).catch(e => console.error(e));
}
