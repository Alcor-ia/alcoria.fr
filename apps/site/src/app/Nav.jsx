import { Button } from './ui/button.jsx';

const OFFRE = [
  { nom: "L'audit", chemin: 'audit/', ancre: 'audit', texte: "Nous regardons vos équipes travailler et repérons où l'IA peut les aider." },
  { nom: 'La formation', chemin: 'formation-ia/', ancre: 'formation', texte: 'De la première découverte à la pratique sur les outils que vous aurez choisis.' },
  { nom: 'Les outils sur mesure', chemin: 'outils-sur-mesure/', ancre: 'outils', texte: "Un outil pour une tâche précise, ou tous vos logiciels internes repensés avec l'IA." },
  { nom: 'Un agent au quotidien', chemin: 'agent-ia/', ancre: 'outils', texte: 'Branché sur vos logiciels actuels, il répond au support, suit les commandes, relance les fournisseurs ou prospecte.' },
  { nom: 'Le suivi', chemin: 'suivi-ia/', ancre: 'suivi', texte: "Chaque mois, ce qui a changé dans l'IA et ce que ça change chez vous." },
  { nom: 'Vos données', chemin: 'donnees-ia/', ancre: 'donnees', texte: 'Nous décidons avec vous ce qui peut sortir de chez vous, et ce qui reste.' },
];

const LIRE = [
  { nom: 'Formations', hub: 'formations', chemin: 'formations/', texte: 'Dans vos locaux, par groupes de 8 personnes au plus.' },
  { nom: "L'IA par métier", hub: 'metiers', chemin: 'ia-pour/', texte: "Ce que l'IA peut reprendre dans votre métier, des artisans aux cabinets." },
  { nom: "Exemples d'outils", hub: 'exemples', chemin: 'exemples/', texte: "Des outils d'IA que nous pouvons fabriquer pour une PME, montrés sur des données fictives." },
  { nom: 'Guides', hub: 'guides', chemin: 'guides/', texte: "Pour une PME qui démarre avec l'IA." },
  { nom: 'Blog', hub: 'blog', chemin: 'blog/', texte: "Articles de Tom Andrieu et Gabriel Desbouis sur l'IA en entreprise." },
  { nom: 'Le regard de Gabriel', page: true, chemin: 'regard-gabriel/', texte: "Quatre idées de son essai personnel sur ce que l'IA change pour nous." },
];

const Chevron = () => <svg className="nav-chevron" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// a link goes to its page when this build has it, to the section of the landing otherwise;
// "À lire" opens a panel only when it has more than one page to show
export function Nav({ B, hubs = {}, pages = {}, chemin = '' }) {
  const ici = c => (chemin === c ? 'page' : chemin.startsWith(c) ? 'true' : undefined);
  const offre = OFFRE.map(o => (pages[o.chemin] ? { ...o, href: `${B}${o.chemin}`, ici: ici(o.chemin) } : { ...o, href: `${B}#${o.ancre}` }));
  const lire = LIRE.filter(l => (l.page ? pages[l.chemin] : hubs[l.hub] > 0)).map(l => ({ ...l, href: `${B}${l.chemin}`, ici: ici(l.chemin) }));
  const autres = [{ nom: 'Les prix', href: `${B}#prix` }, { nom: 'À propos', href: `${B}a-propos/`, ici: ici('a-propos/') }];
  const Panneau = ({ id, nom, liens }) => (
    <div className="nav-panneau" id={id} popover="auto" aria-label={nom}>
      <div className="wrap">
        <ul className="nav-grille">
          {liens.map((l, i) => <li key={l.nom} style={{ '--i': i }}><a href={l.href} aria-current={l.ici}><span className="nav-nom">{l.nom}</span><span className="nav-texte">{l.texte}</span></a></li>)}
        </ul>
      </div>
    </div>
  );
  const Groupe = ({ id, nom, liens, i }) => (
    <div className="nav-groupe" style={{ '--i': i }}>
      {nom && <p className="nav-titre" id={id}>{nom}</p>}
      <ul aria-labelledby={nom ? id : undefined}>
        {liens.map(l => <li key={l.nom}><a href={l.href} aria-current={l.ici}>{l.nom}</a></li>)}
      </ul>
    </div>
  );
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="lockup" href={`${B}#top`} aria-label="Alcoria, accueil"><svg aria-hidden="true"><use href="#alc" /></svg>Alcoria</a>
        <nav className="nav-droite" aria-label="Navigation principale">
          <button type="button" className="nav-lien nav-bouton" popoverTarget="menu-offre">L'offre<Chevron /></button>
          {lire.length > 1 && <button type="button" className="nav-lien nav-bouton" popoverTarget="menu-lire">À lire<Chevron /></button>}
          {[...(lire.length === 1 ? lire : []), ...autres].map(l => <a key={l.nom} className="nav-lien" href={l.href} aria-current={l.ici}>{l.nom}</a>)}
          <Button asChild variant="petit"><a href={`${B}#contact`}><span className="long">Écrire à Tom et Gabriel</span><span className="court">Nous écrire</span></a></Button>
          <button type="button" className="nav-burger" popoverTarget="menu"><span className="nav-burger-ic" aria-hidden="true"></span>Menu</button>
        </nav>
      </div>
      <Panneau id="menu-offre" nom="L'offre" liens={offre} />
      {lire.length > 1 && <Panneau id="menu-lire" nom="À lire" liens={lire} />}
      <div className="nav-feuille" id="menu" popover="auto" aria-label="Menu">
        <div className="wrap nav-feuille-in">
          <Groupe id="menu-t-offre" nom="L'offre" liens={offre} i={0} />
          {lire.length > 0 && <Groupe id="menu-t-lire" nom="À lire" liens={lire} i={1} />}
          <Groupe liens={autres} i={2} />
          <Button asChild className="nav-feuille-cta"><a href={`${B}#contact`} style={{ '--i': 3 }}>Écrire à Tom et Gabriel</a></Button>
        </div>
      </div>
    </header>
  );
}
