// The offer pages and the two demos, named once: the menu (Nav.jsx), the footer (Pied.jsx), the block of
// neighbouring pages (Offre.jsx, Voisins) and the links under a content page (build.js, liensDe) read this list.
// chemin: the page; ancre: the section of the landing that speaks of it, used while the page is still a draft.
// texte: the line of the menu. A skill is not a custom tool (.claude/rules/copy.md, rule 12).
export const OFFRES = [
  { nom: "L'audit", chemin: 'audit/', ancre: 'audit', texte: "Nous passons du temps avec vos équipes pour repérer où l'IA peut les aider." },
  { nom: 'La formation', chemin: 'formation-ia/', ancre: 'formation', texte: 'De la première découverte à la pratique sur les outils que vous aurez choisis.' },
  { nom: 'Les outils sur mesure', chemin: 'outils-sur-mesure/', ancre: 'outils', texte: "Un logiciel fait pour votre métier, où des agents d'IA font l'essentiel du travail." },
  { nom: 'Un agent au quotidien', chemin: 'agent-ia/', ancre: 'outils', texte: 'Branché sur vos logiciels actuels, il répond au support, suit les commandes, relance les fournisseurs ou prospecte.' },
  { nom: 'Le suivi', chemin: 'suivi-ia/', ancre: 'suivi', texte: "Chaque mois, ce qui a changé dans l'IA et ce que ça change chez vous." },
  { nom: 'Vos données', chemin: 'donnees-ia/', ancre: 'donnees', texte: 'Nous vous aidons à décider ce qui part vers une IA en ligne, et ce qui reste chez vous.' },
];

// standalone pages of public/demo/, always built; both are invented and say so
export const DEMOS = [
  { nom: "La démo d'un outil sur mesure", chemin: 'demo/outil/', texte: "Un éditeur de rapports à essayer, avec les données d'un cabinet inventé." },
  { nom: "Un exemple de document d'audit", chemin: 'demo/audit/', texte: "Le document que nous remettons après l'audit, pour un cabinet inventé." },
];

// the hubs of content/ (Contenu.jsx, TYPES); shown only when the build has pages of that type
export const RUBRIQUES = [
  { nom: 'Formations', hub: 'formations', chemin: 'formations/', texte: 'Les fiches de nos formations, par groupes de 8 personnes au plus.' },
  { nom: "L'IA par métier", hub: 'metiers', chemin: 'ia-pour/', texte: "Ce que l'IA peut reprendre dans votre métier, des artisans aux cabinets." },
  { nom: 'Exemples', hub: 'exemples', chemin: 'exemples/', texte: 'Des skills fabriqués pendant la formation, montrés sur des données inventées.' },
];

const TOUT = [...OFFRES, ...DEMOS, ...RUBRIQUES];

/** { href, nom, texte } of a page of this list, from a page whose way back to the root is B. An offer page that this
    build does not have falls back to its section of the landing; a hub without pages gives null.
    pages: chemin -> true for every offer page and hub of this build (build.js) */
export function versPage(B, pages, chemin) {
  const p = TOUT.find(x => x.chemin === chemin);
  if (!p) throw new Error(`page inconnue : ${chemin}`);
  if (p.hub) return pages?.[chemin] ? { ...p, href: `${B}${chemin}` } : null;
  if (p.ancre) return { ...p, href: pages?.[chemin] ? `${B}${chemin}` : `${B}#${p.ancre}` };
  return { ...p, href: `${B}${chemin}` };
}
