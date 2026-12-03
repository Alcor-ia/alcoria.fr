import { Button } from './ui/button.jsx';

export function Article({ a, auteur, dateFr, iso }) {
  return (
    <main className="article-page">
      <article className="wrap article">
        <nav className="fil" aria-label="Fil d'Ariane"><a href="../../">Accueil</a> / <a href="../">Blog</a></nav>
        <header className="article-tete">
          <h1>{a.titre}</h1>
          <p className="article-meta">
            <a href={auteur.linkedin} rel="author noopener">{auteur.nom}</a> · <time dateTime={iso(a.date)}>{dateFr(a.date)}</time>
            {a.maj && <> · mis à jour le <time dateTime={iso(a.maj)}>{dateFr(a.maj)}</time></>} · {a.minutes} min
          </p>
        </header>
        <div className="prose" dangerouslySetInnerHTML={{ __html: a.html }} />
        <footer className="article-fin">
          <p>Vous voulez savoir ce que ça donnerait chez vous&nbsp;?</p>
          <Button asChild><a href="../../#contact">Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button>
        </footer>
      </article>
    </main>
  );
}

export function BlogIndex({ articles, auteurs, dateFr, iso }) {
  return (
    <main className="article-page">
      <div className="wrap blog">
        <h1 className="h2">Blog</h1>
        {articles.length ? (
          <ol className="blog-liste">
            {articles.map(a => (
              <li key={a.slug}><a href={`${a.slug}/`}><h2>{a.titre}</h2><p>{a.description}</p>
                <span className="article-meta">{auteurs[a.auteur].nom} · <time dateTime={iso(a.date)}>{dateFr(a.date)}</time></span></a></li>
            ))}
          </ol>
        ) : <p className="grand">Les premiers articles arrivent.</p>}
      </div>
    </main>
  );
}
