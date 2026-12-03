export function Pied({ B, blog }) {
  return (
    <footer className="pied">
      <div className="wrap pied-haut">
        <nav className="pied-col" aria-label="Pied de page">
          <a href={`${B}#audit`}>L'audit</a>
          <a href={`${B}#prestations`}>Formation, outils, suivi</a>
          <a href={`${B}#apres`}>Après l'audit</a>
          <a href={`${B}#prix`}>Les prix</a>
          {blog && <a href={`${B}blog/`}>Blog</a>}
        </nav>
        <div className="pied-col">
          <a href="https://www.linkedin.com/in/andrieu-tom/" rel="noopener">Tom sur LinkedIn <span aria-hidden="true">↗</span></a>
          <a href="https://www.linkedin.com/in/gabriel-desbouis/" rel="noopener">Gabriel sur LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
        <div className="pied-col heure">
          <span className="heure-h" data-heure="">--:--</span>
          <span data-moment="">à Avignon</span>
        </div>
        <a className="haut" href="#top">Haut de page <span aria-hidden="true">↑</span></a>
      </div>
      <div className="geant" aria-hidden="true"><canvas className="geant-c"></canvas><p className="ciel-msg">Il faut de bons yeux.</p></div>
      <div className="wrap pied-bas">
        <span>© 2026 Alcoria · SAS en cours d'immatriculation</span>
        <span>Vaucluse, France</span>
      </div>
    </footer>
  );
}
