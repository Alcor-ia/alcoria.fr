/** the film that follows one request through an agent, the confidential data and the models (public/v/film-donnees.mp4,
    made by tools/film-blender/). It has a voice, so it never starts alone */
export function FilmDonnees({ B = '' }) {
  return (
    <video className="film-donnees" controls playsInline preload="none" width="1920" height="1080"
      poster={`${B}p/film-donnees.webp`} src={`${B}v/film-donnees.mp4`}
      aria-label="Film : une demande traitée par un agent, sans que les données confidentielles sortent"></video>
  );
}
