import { Button } from './ui/button.jsx';

export function Nav({ B, blog }) {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="lockup" href={`${B}#top`} aria-label="Alcoria, accueil"><svg aria-hidden="true"><use href="#alc" /></svg>alcoria</a>
        <div className="nav-droite">
          {blog && <a className="nav-lien" href={`${B}blog/`}>Blog</a>}
          <Button asChild variant="petit"><a href={`${B}#contact`}>Écrire à Tom et Gabriel</a></Button>
        </div>
      </div>
    </header>
  );
}
