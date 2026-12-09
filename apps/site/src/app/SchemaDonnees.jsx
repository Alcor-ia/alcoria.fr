import schema from '../../public/schema-donnees/donnees.json';

/** the diagram of public/schema-donnees/ (one task, its agents, the models they call), drawn by its schema.js; trajet: the id of the numbered path
    written under it (donnees.json, `trajets`). Until the script runs, and without JavaScript, the page shows its text */
export function SchemaDonnees({ B = '', trajet = schema.trajets[0].id }) {
  const t = schema.trajets.find(x => x.id === trajet);
  if (!t) throw new Error(`schéma des données : trajet inconnu « ${trajet} » (donnees.json)`);
  return (
    <>
      <link rel="stylesheet" href={`${B}schema-donnees/schema.css`} />
      <div className="sd" data-schema-donnees data-trajet={trajet}>
        <figure className="sd-fig sd-attente" aria-label={schema.titre}>
          <ul>{schema.noeuds.map(n => <li key={n.id}><b>{n.nom}</b> : {n.texte[0].toLowerCase() + n.texte.slice(1)}.</li>)}</ul>
          <div>
            {t.nom && <p>{t.nom}</p>}
            <ol>{t.etapes.map((e, i) => <li key={i}>{e.titre && <><b>{e.titre}</b> : </>}{e.texte}</li>)}</ol>
          </div>
        </figure>
      </div>
      <script type="module" src={`${B}schema-donnees/schema.js`}></script>
    </>
  );
}
