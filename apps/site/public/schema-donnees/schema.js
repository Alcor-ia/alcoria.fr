// The diagram of the data and of the work, shared by /donnees-ia/, /outils-sur-mesure/ and slide « Vos données » of
// public/demo/audit/: a static page that cannot import React, hence plain DOM. Its content lives only in donnees.json.
// Use: <link rel="stylesheet" href="…/schema-donnees/schema.css"> <div data-schema-donnees data-trajet="mails"></div>
//      <script type="module" src="…/schema-donnees/schema.js"></script>
// Agents are boxes on three lanes, one per level of sensitivity; models are the boxes an agent calls.
// A link is one straight stroke between two boxes that face each other. Packets run while the diagram is on screen.
// A slide sets data-joue on the element each time it shows it.
const ICI = new URL('./', import.meta.url);
const LOGOS = new URL('../logos/', import.meta.url);
const SVG = 'http://www.w3.org/2000/svg';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VITESSE = 105, PAUSE = 0.45, ECART = 3.2, FONDU = 12, PAR_LIEN = 4;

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
const genre = p => `sd-n${p.niveau ?? 0}${p.anonyme ? ' sd-anonyme' : ''}`;
const milieu = (a0, a1, b0, b1) => Math.min(a1, b1) > Math.max(a0, b0) ? (Math.max(a0, b0) + Math.min(a1, b1)) / 2 : null;

function construire(racine, d) {
  racine.textContent = '';
  racine.classList.add('sd');
  const fig = el('figure', 'sd-fig');
  fig.setAttribute('aria-label', d.titre);
  const grille = el('div', 'sd-grille');
  const svg = trace('svg', 'sd-traits');
  svg.setAttribute('aria-hidden', 'true');
  grille.append(svg);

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
    const lieu = `${z ? '' : ' sd-dehors'}${!z && !dehors && zones.size ? ' sd-sortie' : ''}${n.entreVoies ? ' sd-entre' : ''}`;
    dehors ||= !z;
    const place = e => {
      e.style.setProperty('--c', n.col);
      e.style.setProperty('--v1', v1);
      e.style.setProperty('--v2', v2);
      e.style.setProperty('--r', rang);
      return e;
    };
    const ics = n.sources
      ? n.sources.map((s, i) => {
        const ic = place(el('span', 'sd-ic sd-source'));
        ic.style.setProperty('--v1', v1 + i);
        ic.style.setProperty('--v2', v1 + i);
        ic.append(img(s, 'sd-icone'));
        return ic;
      })
      : [place(el('span', `sd-ic sd-case${n.modele ? ' sd-modele' : ''}${lieu}`))];
    if (!n.sources) ics[0].append(img(n.icone, 'sd-icone'));
    const txt = place(el('span', `sd-txt${lieu}${n.texteDessus ? ' sd-dessus' : ''}${z && (n.texteDessus || v2 === 3) && !n.entreVoies ? ' sd-double' : ''}`));
    txt.append(el('b', '', n.nom));
    if (n.recoit) {
      const r = el('span', 'sd-recus');
      for (const p of n.recoit) {
        const un = el('span', 'sd-recu');
        un.append(el('i', `sd-pt ${genre(p)}`), p.nom);
        r.append(un);
      }
      txt.append(r);
    }
    txt.append(el('small', '', n.texte));
    if (n.logos || n.hebergeurs) {
      const l = el('span', 'sd-logos');
      if (n.logos) l.append(logos(n.logos, 'sd-groupe'));
      if (n.hebergeurs) l.append(logos(n.hebergeurs, 'sd-groupe'));
      txt.append(l);
    }
    grille.append(...ics, txt);
    noeuds.set(n.id, { ...n, ics, ic: ics.at(-1) });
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
  const reperes = d.noeuds.find(n => n.sources);

  const liens = d.liens.map(l => {
    const a = noeud(l.de), b = noeud(l.vers), type = l.type || 'donnee';
    const cls = `sd-trait sd-${type}${type === 'donnee' ? ` ${genre(l)}` : ''}${l.accord ? ' sd-accord' : ''}`;
    const traits = (type === 'converge' ? a.ics : [a.ic]).map(ic => {
      const p = trace('line', cls);
      svg.append(p);
      return { p, ic, paquets: [] };
    });
    return { ...l, a, b, type, traits };
  });
  if (!calme) {
    for (const t of liens.flatMap(l => l.traits)) {
      for (let i = 0; i < PAR_LIEN; i++) {
        const c = trace('rect', 'sd-paquet');
        for (const [k, v] of [['x', -5], ['y', -5], ['width', 10], ['height', 10]]) c.setAttribute(k, v);
        svg.append(c);
        t.paquets.push(c);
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

  let pret = false;
  const mesurer = () => {
    const g = grille.getBoundingClientRect();
    if (!g.width) return;
    const debout = getComputedStyle(grille).getPropertyValue('--sd-sens').trim() === 'v';
    const boite = ic => {
      const r = ic.getBoundingClientRect();
      return { x0: r.left - g.left, x1: r.right - g.left, y0: r.top - g.top, y1: r.bottom - g.top, cx: r.left + r.width / 2 - g.left, cy: r.top + r.height / 2 - g.top };
    };
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    const voies = reperes ? noeuds.get(reperes.id).ics.map(ic => { const r = boite(ic); return debout ? r.cx : r.cy; }) : [];
    const arrivee = new Map(), rappel = new Map();
    for (const type of ['converge', 'donnee', 'appel', 'travail']) {
      for (const l of liens) {
        if (l.type !== type) continue;
        const b = boite(l.b.ic), depart = (arrivee.get(l.de) ?? -PAUSE) + PAUSE + (type === 'travail' ? rappel.get(l.de) ?? 0 : 0);
        for (const t of l.traits) {
          const a = boite(t.ic);
          let s = null;
          if (l.large && debout) s = null;
          else if (type === 'converge') s = debout ? [a.cx, a.y1, b.cx, b.y0] : [a.x1, a.cy, b.x0, b.cy];
          else {
            const voie = l.voie && voies[l.voie - 1];
            const y = !debout && voie ? voie : milieu(a.y0, a.y1, b.y0, b.y1), x = debout && voie ? voie : milieu(a.x0, a.x1, b.x0, b.x1);
            if (y !== null) s = a.x1 <= b.x0 ? [a.x1, y, b.x0, y] : [a.x0, y, b.x1, y];
            else if (x !== null) s = a.y1 <= b.y0 ? [x, a.y1, x, b.y0] : [x, a.y0, x, b.y1];
          }
          t.p.style.display = s ? '' : 'none';
          t.s = s;
          if (!s) continue;
          ['x1', 'y1', 'x2', 'y2'].forEach((k, i) => t.p.setAttribute(k, s[i]));
          t.long = Math.hypot(s[2] - s[0], s[3] - s[1]);
          t.duree = t.long / VITESSE;
          t.depart = depart;
          arrivee.set(l.vers, Math.max(arrivee.get(l.vers) ?? 0, depart + t.duree));
          if (type === 'appel') rappel.set(l.de, Math.max(rappel.get(l.de) ?? 0, 2 * t.duree + 2 * PAUSE));
        }
      }
    }
    pret = true;
  };

  const peindre = s => {
    if (!pret) return;
    for (const l of liens) {
      for (const t of l.traits) {
        const total = t.s ? (l.type === 'appel' ? 2 * t.duree + PAUSE : t.duree) : 0;
        const dernier = Math.floor((s - t.depart) / ECART);
        t.paquets.forEach((c, i) => {
          const k = dernier - i, reste = s - t.depart - k * ECART;
          if (!t.s || k < 0 || reste >= total || (l.accord && k % 3) || (reste >= t.duree && reste < t.duree + PAUSE)) { c.style.opacity = 0; return; }
          const retour = reste > t.duree, fait = (retour ? total - reste : reste) * VITESSE, f = fait / t.long;
          const travail = retour || l.type === 'travail';
          const p = l.type === 'appel' ? l.porte[k % l.porte.length] : l;
          c.style.opacity = Math.min(1, fait / FONDU, (t.long - fait) / FONDU);
          c.setAttribute('class', `sd-paquet ${travail ? 'sd-rendu' : l.type === 'converge' ? 'sd-n0' : genre(p)}`);
          c.setAttribute('rx', travail ? 1.5 : 5);
          c.setAttribute('transform', `translate(${t.s[0] + (t.s[2] - t.s[0]) * f} ${t.s[1] + (t.s[3] - t.s[1]) * f})${travail ? ' rotate(45)' : ''}`);
        });
      }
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
