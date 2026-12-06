import { TexteMentions, TexteDonnees } from './Legal.jsx';

export function Pied({ B, hubs = {} }) {
  return (
    <footer className="pied">
      {/* footer in sections, the clock on the right without its sentence (Tom, 5 December 2026) */}
      <div className="wrap pied-haut">
        <nav className="pied-col" aria-labelledby="pied-offre">
          <h2 className="pied-titre" id="pied-offre">L'offre</h2>
          <a href={`${B}audit/`}>L'audit</a>
          <a href={`${B}#formation`}>La formation</a>
          <a href={`${B}#outils`}>Les outils sur mesure</a>
          <a href={`${B}agent-ia/`}>Un agent au quotidien</a>
          <a href={`${B}#suivi`}>Le suivi</a>
          <a href={`${B}#donnees`}>Vos données</a>
          <a href={`${B}#prix`}>Les prix</a>
        </nav>
        <nav className="pied-col" aria-labelledby="pied-lire">
          <h2 className="pied-titre" id="pied-lire">À lire</h2>
          <a href={`${B}#pourquoi`}>Ce que nous pensons de l'IA</a>
          {hubs.formations > 0 && <a href={`${B}formations/`}>Formations</a>}
          {hubs.metiers > 0 && <a href={`${B}ia-pour/`}>L'IA par métier</a>}
          {hubs.exemples > 0 && <a href={`${B}exemples/`}>Exemples d'outils</a>}
          {hubs.guides > 0 && <a href={`${B}guides/`}>Guides</a>}
          {hubs.blog > 0 && <a href={`${B}blog/`}>Blog</a>}
          <a href={`${B}a-propos/`}>À propos</a>
        </nav>
        <div className="pied-col">
          <h2 className="pied-titre">Nous écrire</h2>
          <a href={`${B}#contact`}>Le formulaire</a>
          <a href="https://www.linkedin.com/in/andrieu-tom/" rel="noopener">Tom sur LinkedIn <span aria-hidden="true">↗</span></a>
          <a href="https://www.linkedin.com/in/gabriel-desbouis/" rel="noopener">Gabriel sur LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
        <div className="pied-col heure">
          <p><span className="heure-h" data-heure="">--:--</span> <span className="heure-lieu">à Avignon</span></p>
          <a className="haut" href="#top">Haut de page <span aria-hidden="true">↑</span></a>
        </div>
      </div>
      <div className="geant" aria-hidden="true"><canvas className="geant-c"></canvas><p className="ciel-msg">Il faut de bons yeux.</p></div>
      <div className="wrap pied-bas">
        <span>© 2026 Alcoria · SAS en cours d'immatriculation</span>
        <span className="legal-liens">
          <button type="button" popoverTarget="f-mentions">Mentions légales</button>
          <button type="button" popoverTarget="f-donnees">Données personnelles</button>
        </span>
        <span>Vaucluse, France</span>
      </div>
      {/* legal notice and privacy: native popovers, no JavaScript; the texts are in Legal.jsx (also on /confidentialite/) */}
      <div className="fiche" id="f-mentions" popover="auto">
        <h2>Mentions légales</h2>
        <TexteMentions />
        <button type="button" className="fermer" popoverTarget="f-mentions" popoverTargetAction="hide">Fermer</button>
      </div>
      <div className="fiche" id="f-donnees" popover="auto">
        <h2>Données personnelles</h2>
        <TexteDonnees />
        <button type="button" className="fermer" popoverTarget="f-donnees" popoverTargetAction="hide">Fermer</button>
      </div>
    </footer>
  );
}
