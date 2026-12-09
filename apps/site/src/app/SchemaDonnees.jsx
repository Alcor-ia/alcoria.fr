import schema from '../../public/schema-donnees/donnees.json';

/** the map of public/schema-donnees/ (the three places where an agent's models run, one example across them), drawn by its schema.js;
    precisions: the id of the short list written under it (donnees.json, `precisions`). Until the script runs, and without
    JavaScript, the page shows its text */
export function SchemaDonnees({ B = '', precisions }) {
  const liste = precisions && schema.precisions[precisions];
  if (precisions && !liste) throw new Error(`schéma des données : précisions inconnues « ${precisions} » (donnees.json)`);
  return (
    <>
      <link rel="stylesheet" href={`${B}schema-donnees/schema.css`} />
      <div className="sd" data-schema-donnees data-precisions={precisions}>
        <figure className="sd-fig sd-attente" aria-label={schema.titre}>
          <p><b>{schema.agent.nom}</b> : {schema.agent.texte[0].toLowerCase() + schema.agent.texte.slice(1)}</p>
          <ul>{schema.lieux.map(l => <li key={l.id}><b>{l.nom}</b> : {l.texte[0].toLowerCase() + l.texte.slice(1)}</li>)}</ul>
          <p>{schema.exemple.nom}</p>
          <ol>{schema.exemple.etapes.map((e, i) => <li key={i}>{e.nom}.{e.texte && ` ${e.texte}`}</li>)}</ol>
          {liste && <ul>{liste.map((p, i) => <li key={i}><b>{p.titre}</b> : {p.texte}</li>)}</ul>}
        </figure>
      </div>
      <script type="module" src={`${B}schema-donnees/schema.js`}></script>
    </>
  );
}
