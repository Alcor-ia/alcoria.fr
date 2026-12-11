for (const cadre of document.querySelectorAll('.film-donnees')) {
  const film = cadre.querySelector('video'), bouton = cadre.querySelector('.film-jouer');
  film.controls = false; bouton.hidden = false;
  bouton.addEventListener('click', () => { bouton.hidden = true; film.controls = true; film.play(); film.focus(); });
}
