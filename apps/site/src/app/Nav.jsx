import { Button } from './ui/button.jsx';

// the hubs that have pages get a link (navigation order of docs/seo/strategie.md)
export function Nav({ B, hubs = {} }) {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="lockup" href={`${B}#top`} aria-label="Alcoria, accueil"><svg aria-hidden="true"><use href="#alc" /></svg>alcoria</a>
        <div className="nav-droite">
          {hubs.formations > 0 && <a className="nav-lien" href={`${B}formations/`}>Formations</a>}
          {hubs.metiers > 0 && <a className="nav-lien" href={`${B}ia-pour/`}>Métiers</a>}
          {hubs.blog > 0 && <a className="nav-lien" href={`${B}blog/`}>Blog</a>}
          <Button asChild variant="petit"><a href={`${B}#contact`}>Écrire à Tom et Gabriel</a></Button>
        </div>
      </div>
    </header>
  );
}
