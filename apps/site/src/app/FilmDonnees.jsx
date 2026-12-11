import schema from '../../public/schema-donnees/donnees.json';

/** the film that follows one request through an agent, the confidential data and the models (public/v/film-donnees.mp4,
    made by tools/film-blender/). It has a voice, so it never starts alone. precisions: the id of the short list
    written under it (donnees.json, `precisions`) */
export function FilmDonnees({ B = '', precisions }) {
  const liste = precisions && schema.precisions[precisions];
  if (precisions && !liste) throw new Error(`film des données : précisions inconnues « ${precisions} » (donnees.json)`);
  return (
    <>
      <video className="film-donnees" controls playsInline preload="none" width="1920" height="1080"
        poster={`${B}p/film-donnees.webp`} src={`${B}v/film-donnees.mp4`}
        aria-label="Film : une demande traitée par un agent, sans que les données confidentielles sortent"></video>
      {liste && <ul className="film-precisions">{liste.map((p, i) => <li key={i}><b>{p.titre}</b>{p.texte}</li>)}</ul>}
    </>
  );
}
