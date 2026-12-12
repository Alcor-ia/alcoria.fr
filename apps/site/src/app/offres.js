import { DEFINITIONS } from './commun.js';

// The offer pages and the two demos, named once: the menu (Nav.jsx), the footer (Pied.jsx), the block of
// neighbouring pages (Offre.jsx, Voisins) and the links under a content page (build.js, liensDe) read this list.
// chemin: the page; ancre: the section of the landing that speaks of it, used while the page is still a draft.
// texte: the line of the menu. A skill is not a custom tool (.claude/rules/copy.md, rule 12).
export const OFFRES = [
  { nom: "L'audit", chemin: 'audit/', ancre: 'audit', texte: "Nous regardons vos tâches pour repérer où l'IA peut aider." },
  { nom: 'La formation', chemin: 'formation-ia/', ancre: 'formation', texte: 'De la première découverte à la pratique sur les outils que vous aurez choisis.' },
  { nom: 'Vos outils sur mesure', chemin: 'outils-sur-mesure/', ancre: 'outils', texte: "Un logiciel fait pour votre métier, où des agents d'IA prennent les tâches répétitives." },
  { nom: 'Les agents IA', chemin: 'agent-ia/', ancre: 'outils', texte: 'Dans vos logiciels, ils répondent à vos clients ou suivent vos commandes.' },
  { nom: 'Le rapport mensuel', chemin: 'suivi-ia/', ancre: 'suivi', texte: DEFINITIONS.rapport },
  { nom: 'Vos données', chemin: 'donnees-ia/', ancre: 'donnees', texte: 'Nous vous aidons à décider ce qui part vers une IA en ligne, et ce qui reste chez vous.' },
];

// the page of the menu's « L'offre »: the accompaniment as one drawing (Accompagnement.jsx), first line of the panel
export const ACCOMPAGNER = { nom: 'Notre accompagnement', chemin: 'accompagnement/', ancre: 'offre', texte: "De l'audit au rapport mensuel, à votre rythme." };

// standalone pages of public/demo/, always built; both are invented, and each demo says so itself
export const DEMOS = [
  { nom: "La démo d'un outil sur mesure", chemin: 'demo/outil/', texte: 'Un éditeur de rapports à essayer.' },
  { nom: "Un exemple de rapport d'audit", chemin: 'demo/audit/', texte: "Le rapport que nous remettons après l'audit." },
];

// the hubs of content/ (Contenu.jsx, TYPES); shown only when the build has pages of that type. A paused hub
// (site.config.json, enPause) has no entry here
export const RUBRIQUES = [
  { nom: 'Exemples', hub: 'exemples', chemin: 'exemples/', texte: 'Des skills fabriqués pendant la formation.' },
];

const TOUT = [ACCOMPAGNER, ...OFFRES, ...DEMOS, ...RUBRIQUES];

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
