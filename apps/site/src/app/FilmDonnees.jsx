/** the film that follows one request through an agent, the confidential data and the models (public/v/film-donnees.mp4,
    made by tools/film-blender/), in its night frame (none in a card of the accompaniment, where it runs to the edge). It has a voice, so it never starts alone: js/film.js lays the
    poster's words (`titre`, left out in the card) and a drawn player over it, and gives the native controls back once the reader starts it.
    Poster: tools/affiche-film.js */
export function FilmDonnees({ B = '', titre = true }) {
  return (
    <figure className="film-donnees">
      <video controls playsInline preload="none" width="1920" height="1080"
        poster={`${B}p/film-donnees.webp`} src={`${B}v/film-donnees.mp4`}
        aria-label="Film : une demande traitée par un agent, sans que les données confidentielles sortent"></video>
      <button type="button" className={`film-jouer${titre ? '' : ' film-sans-titre'}`} hidden>
        <span className="sr">Lire le film, 1 min 19, avec le son. </span>
        {titre && <span className="film-titre">L'IA peut travailler avec vos données confidentielles <span>sans qu'elles&nbsp;sortent</span></span>}
        <span className="film-barre" aria-hidden="true">
          <span className="film-lecture"><svg viewBox="0 0 12 14"><path d="M1 0l11 7-11 7z" fill="currentColor" /></svg></span>
          <span className="film-ligne"></span>
          <span className="film-duree">1:19</span>
          <svg className="film-son" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 18v-6a8 8 0 0 1 16 0v6" /><rect x="4" y="14" width="4" height="6" rx="1.5" /><rect x="16" y="14" width="4" height="6" rx="1.5" /></svg>
        </span>
      </button>
    </figure>
  );
}
