// The data-flow diagram, shared by /donnees-ia/, /outils-sur-mesure/ and slide « Vos données » of public/demo/audit/:
// a static page that cannot import React, hence plain DOM. Its content lives only in donnees.json.
// Use: <link rel="stylesheet" href="…/schema-donnees/schema.css"> <div data-schema-donnees data-trajet="mails"></div>
//      <script type="module" src="…/schema-donnees/schema.js"></script>
// One lane per level of sensitivity; a node may span several lanes. Packets run while the diagram is on screen.
// A slide sets data-joue on the element each time it shows it.
const ICI = new URL('./', import.meta.url);
const LOGOS = new URL('../logos/', import.meta.url);
const SVG = 'http://www.w3.org/2000/svg';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VITESSE = 105, PAUSE = 0.5, ECART = 2.3, FONDU = 12;

const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  return e;
};
const trace = (tag, cls) => {
  const e = document.createElementNS(SVG, tag);
  e.setAttribute('class', cls);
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

function construire(racine, d) {
  racine.textContent = '';
  racine.classList.add('sd');
  const fig = el('figure', 'sd-fig');
  fig.setAttribute('aria-label', d.titre);
  const grille = el('div', 'sd-grille');
  grille.style.setProperty('--sd-cols', Math.max(...d.noeuds.map(n => n.col)));
  grille.style.setProperty('--sd-voies', d.voies.length);
  const svg = trace('svg', 'sd-traits');
  svg.setAttribute('aria-hidden', 'true');
  grille.append(svg);

  const sources = new Set(d.voies.map(v => v.arrets[0]));
  const noeuds = new Map(), zones = new Map();
  let rang = 1, dehors = false;
  for (const n of d.noeuds) {
    const z = n.zone && d.zones.find(x => x.id === n.zone);
    if (n.zone && !z) throw new Error(`schema-donnees : zone inconnue « ${n.zone} »`);
    if (z && !zones.has(z.id)) {
      const cadre = el('div', 'sd-zone'), nom = el('h3', 'sd-zone-nom', z.nom);
      nom.style.setProperty('--r', rang);
      const zz = { cadre, nom, r1: rang++, c1: n.col, c2: n.col };
      grille.append(cadre, nom);
      if (z.verrou) {
        zz.verrou = img(z.verrou.icone, 'sd-verrou');
        zz.verrou.style.setProperty('--v', z.verrou.voie);
        grille.append(zz.verrou);
      }
      zones.set(z.id, zz);
    }
    const [v1, v2 = v1] = [].concat(n.voie);
    const lieu = `${z ? '' : ' sd-dehors'}${!z && !dehors && zones.size ? ' sd-sortie' : ''}`;
    dehors ||= !z;
    const ic = el('span', `sd-ic${sources.has(n.id) ? '' : ' sd-ia'}${lieu}`);
    ic.append(img(n.icone, 'sd-icone'));
    const txt = el('span', `sd-txt${lieu}`);
    txt.append(el('b', '', n.nom), el('small', '', n.texte));
    if (n.logos || n.hebergeurs) {
      const l = el('span', 'sd-logos');
      if (n.logos) l.append(logos(n.logos, 'sd-groupe'));
      if (n.hebergeurs) l.append(logos(n.hebergeurs, 'sd-groupe'));
      txt.append(l);
    }
    for (const e of [ic, txt]) {
      e.style.setProperty('--c', n.col);
      e.style.setProperty('--v1', v1);
      e.style.setProperty('--v2', v2);
      e.style.setProperty('--r', rang);
    }
    grille.append(ic, txt);
    noeuds.set(n.id, { ...n, ic });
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

  const voies = d.voies.map((v, k) => {
    const arrets = v.arrets.map(noeud);
    const troncons = arrets.slice(1).map(b => {
      const p = trace('line', `sd-trait sd-n${v.niveau}${b.accord ? ' sd-accord' : ''}`);
      svg.append(p);
      return { p };
    });
    // a packet stops at the last node, or one node earlier when the last one needs the owner's consent
    const fins = [troncons.length, ...(arrets.at(-1).accord && troncons.length > 1 ? [troncons.length - 1] : [])];
    return { ...v, k, arrets, troncons, fins, anonyme: v.anonymise ? arrets.indexOf(noeud(v.anonymise)) : Infinity, paquets: [] };
  });
  if (!calme) {
    for (const v of voies) {
      for (let i = 0; i < 8; i++) {
        const c = trace('circle', `sd-paquet sd-n${v.niveau}`);
        c.setAttribute('r', 5);
        svg.append(c);
        v.paquets.push(c);
      }
    }
  }

  fig.append(grille);
  const tr = d.trajets?.find(t => t.id === racine.dataset.trajet) || d.trajets?.[0];
  if (tr) {
    const bloc = el('div', 'sd-trajet'), ol = el('ol', 'sd-etapes');
    ol.style.setProperty('--n', tr.etapes.length);
    if (tr.nom) {
      const nom = el('p', 'sd-trajet-nom');
      if (tr.logos) nom.append(logos(tr.logos, 'sd-groupe'));
      nom.append(el('span', '', tr.nom));
      bloc.append(nom);
    }
    tr.etapes.forEach((e, i) => {
      const li = el('li', 'sd-etape'), t = el('span', 'sd-etape-txt'), surNoeud = el('b', 'sd-num', String(i + 1));
      if (e.titre) t.append(el('b', '', e.titre));
      t.append(el('span', '', e.texte));
      if (e.logos) t.append(logos(e.logos, 'sd-groupe'));
      li.append(el('b', 'sd-num', String(i + 1)), t);
      ol.append(li);
      surNoeud.setAttribute('aria-hidden', 'true');
      noeud(e.noeud).ic.append(surNoeud);
    });
    bloc.append(ol);
    fig.append(bloc);
  }
  racine.append(fig);

  // u runs along the reading direction (x when the diagram is wide, y when it is stacked), w across it
  let xy = null;
  const mesurer = () => {
    const g = grille.getBoundingClientRect();
    if (!g.width) return;
    const debout = getComputedStyle(grille).getPropertyValue('--sd-sens').trim() === 'v';
    xy = (u, w) => debout ? [w, u] : [u, w];
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    for (const n of noeuds.values()) {
      const r = n.ic.getBoundingClientRect();
      n.g = debout
        ? { u0: r.top - g.top, u1: r.bottom - g.top, w: r.left + r.width / 2 - g.left }
        : { u0: r.left - g.left, u1: r.right - g.left, w: r.top + r.height / 2 - g.top };
    }
    for (const v of voies) {
      v.w = v.arrets[0].g.w;
      v.troncons.forEach((t, i) => {
        t.u0 = v.arrets[i].g.u1;
        t.u1 = v.arrets[i + 1].g.u0;
        const [x1, y1] = xy(t.u0, v.w), [x2, y2] = xy(t.u1, v.w);
        for (const [a, val] of [['x1', x1], ['y1', y1], ['x2', x2], ['y2', y2]]) t.p.setAttribute(a, val);
      });
    }
  };

  const peindre = s => {
    if (!xy) return;
    for (const v of voies) {
      const depart = s - v.k * ECART / voies.length, dernier = Math.floor(depart / ECART);
      v.paquets.forEach((c, i) => {
        const k = dernier - i;
        let reste = depart - k * ECART, ou = null, opacite = 0, anonyme = false;
        if (k >= 0) {
          const fin = v.fins[k % 3 === 2 ? 0 : v.fins.length - 1];
          for (let j = 0; j < fin; j++) {
            const t = v.troncons[j], long = t.u1 - t.u0, duree = long / VITESSE;
            if (reste < duree) {
              const fait = reste * VITESSE;
              ou = xy(t.u0 + fait, v.w);
              opacite = Math.min(1, fait / FONDU, (long - fait) / FONDU);
              anonyme = j >= v.anonyme;
              break;
            }
            reste -= duree + PAUSE;
            if (reste < 0) break;
          }
        }
        c.style.opacity = opacite;
        if (!ou) return;
        c.setAttribute('cx', ou[0]);
        c.setAttribute('cy', ou[1]);
        c.classList.toggle('sd-anonyme', anonyme);
      });
    }
  };

  let tour = 0, vu = false, t0 = 0;
  const enMarche = () => vu && !calme && !racine.closest('[inert]');
  const pas = t => {
    if (!enMarche()) return peindre(-1);
    peindre((t - t0) / 1000);
    tour = requestAnimationFrame(pas);
  };
  const lancer = () => {
    cancelAnimationFrame(tour);
    t0 = performance.now();
    tour = requestAnimationFrame(pas);
  };

  mesurer();
  new ResizeObserver(mesurer).observe(grille);
  new IntersectionObserver(([e]) => { vu = e.isIntersecting; lancer(); }, { threshold: 0.12 }).observe(grille);
  new MutationObserver(lancer).observe(racine, { attributes: true, attributeFilter: ['data-joue'] });
}

const donnees = fetch(new URL('donnees.json', ICI)).then(r => r.json());
for (const racine of document.querySelectorAll('[data-schema-donnees]')) {
  donnees.then(d => construire(racine, d)).catch(e => console.error(e));
}
