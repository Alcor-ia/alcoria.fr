/** the film that follows one request through an agent, the confidential data and the models (public/v/film-donnees.mp4,
    made by tools/film-blender/), in its night frame. It has a voice, so it never starts alone: js/film.js swaps the
    native controls for the button until the reader starts it */
export function FilmDonnees({ B = '' }) {
  return (
    <figure className="film-donnees">
      <video controls playsInline preload="none" width="1920" height="1080"
        poster={`${B}p/film-donnees.webp`} src={`${B}v/film-donnees.mp4`}
        aria-label="Film : une demande traitée par un agent, sans que les données confidentielles sortent"></video>
      <button type="button" className="btn or film-jouer" hidden>
        <svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true"><path d="M0 0l12 7-12 7z" fill="currentColor" /></svg>
        Voir le film<small>1 min 19, avec le son</small>
      </button>
    </figure>
  );
}
