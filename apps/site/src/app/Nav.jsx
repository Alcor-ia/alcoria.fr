import { Button } from './ui/button.jsx';
import { ACCOMPAGNER, OFFRES, DEMOS, RUBRIQUES, versPage } from './offres.js';

// "À lire": the hubs of content/ that are not paused ("enPause" in site.config.json), then the two demos.
// "Vision": Alcoria's vision of AI, which starts from Gabriel's essay; a tab of its own
const VISION = { nom: 'Vision', chemin: 'vision/' };

const Chevron = () => <svg className="nav-chevron" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// a link goes to its page when this build has it, to the section of the landing otherwise;
// « L'offre » is a link to the page of the accompaniment, with a button next to it that opens the panel (js/nav.js);
// "À lire" opens a panel only when it has more than one page to show
export function Nav({ B, hubs = {}, pages = {}, chemin = '' }) {
  const ici = c => (chemin === c ? 'page' : chemin.startsWith(c) ? 'true' : undefined);
  const offre = [ACCOMPAGNER, ...OFFRES].map(o => ({ ...versPage(B, pages, o.chemin), ici: pages[o.chemin] ? ici(o.chemin) : undefined }));
  const lire = [...RUBRIQUES.filter(l => hubs[l.hub] > 0), ...DEMOS].map(l => ({ ...l, href: `${B}${l.chemin}`, ici: ici(l.chemin) }));
  const autres = [...(pages[VISION.chemin] ? [{ nom: VISION.nom, href: `${B}${VISION.chemin}`, ici: ici(VISION.chemin) }] : []), { nom: 'Les prix', href: `${B}#prix` }, { nom: 'À propos', href: `${B}a-propos/`, ici: ici('a-propos/') }];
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
          <span className="nav-duo">
            <a className="nav-lien" href={offre[0].href} aria-current={offre[0].ici}>L'offre</a>
            <button type="button" className="nav-bouton nav-fleche" popoverTarget="menu-offre" aria-label="Toute l'offre"><Chevron /></button>
          </span>
          {lire.length > 1 && <button type="button" className="nav-lien nav-bouton" popoverTarget="menu-lire">À lire<Chevron /></button>}
          {[...(lire.length === 1 ? lire : []), ...autres].map(l => <a key={l.nom} className="nav-lien" href={l.href} aria-current={l.ici}>{l.nom}</a>)}
          <Button asChild variant="petit"><a href={`${B}#contact`}><span className="long">Parlons de votre projet</span><span className="court">Nous écrire</span></a></Button>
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
          <Button asChild className="nav-feuille-cta"><a href={`${B}#contact`} style={{ '--i': 3 }}>Parlons de votre projet</a></Button>
        </div>
      </div>
    </header>
  );
}
