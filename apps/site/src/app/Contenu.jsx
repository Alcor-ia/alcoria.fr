// Content pages (blog, guides, formations, exemples, métiers) and their hubs. One layout for all: the
// reading column of the blog, a short fact sheet where the type has one, the Markdown body, then links.
// Every content page sits two folders deep (/<hub>/<slug>/), every hub one folder deep.
import { Button } from './ui/button.jsx';

export const TYPES = {
  blog: { url: 'blog', hub: 'Blog' },
  guides: { url: 'guides', hub: 'Guides' },
  formations: { url: 'formations', hub: 'Formations' },
  exemples: { url: 'exemples', hub: "Exemples d'outils" },
  metiers: { url: 'ia-pour', hub: "L'IA par métier" },
};

const NIVEAUX = { initiation: 'Initiation', pratique: 'Pratique', avance: 'Avancé' };
const DONNEES = { sensibles: 'Sensibles', internes: 'Internes', publiques: 'Publiques' };

function Fil({ type }) {
  return (
    <nav className="fil" aria-label="Fil d'Ariane">
      <a href="../../">Accueil</a> / <a href="../">{TYPES[type].hub}</a>
    </nav>
  );
}

function Meta({ c, auteur, dateFr, iso }) {
  if (!auteur || !c.date) return null;
  return (
    <p className="article-meta">
      <a href={auteur.linkedin} rel="author noopener">{auteur.nom}</a> · <time dateTime={iso(c.date)}>{dateFr(c.date)}</time>
      {c.maj && <> · mis à jour le <time dateTime={iso(c.maj)}>{dateFr(c.maj)}</time></>}
      {c.minutes && <> · {c.minutes} min</>}
    </p>
  );
}

// the facts of a formation or an example, and its price read from the grid (never written in the body)
function Fiche({ type, c, offre }) {
  const lignes = type === 'formations'
    ? [['Pour qui', c.public], ['Durée', c.duree], ['Format', c.format], ['Prérequis', c.prerequis]]
    : type === 'exemples' ? [['Pour qui', c.pour]] : [];
  if (!lignes.length) return null;
  return (
    <dl className="faits">
      {lignes.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      {type === 'formations' && c.objectifs?.length > 0 && (
        <div><dt>Vous saurez</dt><dd><ul>{c.objectifs.map(o => <li key={o}>{o}</li>)}</ul></dd></div>
      )}
      {offre && <div><dt>Prix</dt><dd>{type === 'exemples' && <>Ce skill se fabrique pendant la formation, c'est compris. </>}{offre.nom} : {offre.prix}</dd></div>}
    </dl>
  );
}

// métiers: the tasks table, placed by the build under "Ce que l'IA peut reprendre…"
export function Taches({ taches }) {
  const avant = taches.some(t => t.aujourdhui); // column shown only when sourced
  return (
    <table className="taches">
      <thead><tr><th>Tâche</th>{avant && <th>Aujourd'hui</th>}<th>Avec l'IA</th><th>Reste à vous</th><th>Données</th></tr></thead>
      <tbody>
        {taches.map(t => (
          <tr key={t.tache}><th scope="row">{t.tache}</th>{avant && <td>{t.aujourdhui}</td>}<td>{t.ia}</td><td>{t.reste}</td><td>{DONNEES[t.donnees] || t.donnees}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

function Liens({ titre, liens }) {
  if (!liens?.length) return null;
  return (
    <section className="liens">
      <h2>{titre}</h2>
      <ul>{liens.map(l => <li key={l.href}><a href={l.href}>{l.titre}</a></li>)}</ul>
    </section>
  );
}

function Sources({ sources, dateFr }) {
  if (!sources?.length) return null;
  return (
    <section className="liens sources">
      <h2>Sources</h2>
      <ul>{sources.map(s => <li key={s.url}><a href={s.url} rel="noopener">{s.titre || s.texte || s.url}</a>{s.date && <>, {dateFr(s.date)}</>}</li>)}</ul>
    </section>
  );
}

export function PageContenu({ type, c, auteur, offre, liens, lies, dateFr, iso }) {
  return (
    <main className="article-page">
      <article className="wrap article">
        <Fil type={type} />
        <header className="article-tete">
          <h1>{c.titre}</h1>
          <Meta c={c} auteur={auteur} dateFr={dateFr} iso={iso} />
        </header>
        <Fiche type={type} c={c} offre={offre} />
        <div className="prose" dangerouslySetInnerHTML={{ __html: c.html }} />
        <Liens titre={type === 'metiers' ? 'Pour aller plus loin' : 'Les métiers concernés'} liens={type === 'metiers' ? liens : lies} />
        {type !== 'metiers' && <Liens titre="Pour aller plus loin" liens={liens} />}
        <Sources sources={c.sources} dateFr={dateFr} />
        <footer className="article-fin">
          <p>Vous voulez savoir ce que ça donnerait chez vous&nbsp;?</p>
          <Button asChild><a href="../../#contact">{type === 'formations' ? 'Demander un devis' : type === 'metiers' ? 'Parlons de votre métier' : 'Parlons de votre entreprise'} <span className="fl" aria-hidden="true">→</span></a></Button>
        </footer>
      </article>
    </main>
  );
}

function Liste({ items, auteurs, dateFr, iso }) {
  return (
    <ol className="blog-liste">
      {items.map(c => (
        <li key={c.slug}><a href={`${c.slug}/`}><h2>{c.titre}</h2><p>{c.description}</p>
          {c.date && c.auteur && <span className="article-meta">{auteurs[c.auteur].nom} · <time dateTime={iso(c.date)}>{dateFr(c.date)}</time></span>}</a></li>
      ))}
    </ol>
  );
}

// a hub: the list of a type, grouped where the type has groups
export function Hub({ type, items, auteurs, dateFr, iso }) {
  const groupes = type === 'formations'
    ? Object.entries(NIVEAUX).map(([k, t]) => [t, items.filter(c => c.niveau === k)])
    : type === 'metiers'
      ? [['Les métiers de terrain', items.filter(c => c.famille === 'manuel')], ['Les métiers du dossier', items.filter(c => c.famille === 'dossier')]]
      : [[null, items]];
  return (
    <main className="article-page">
      <div className="wrap blog">
        <h1 className="h2">{TYPES[type].hub}</h1>
        {groupes.filter(([, l]) => l.length).map(([t, l]) => (
          <section key={t || 'tout'} className="hub-groupe">
            {t && <h2 className="hub-titre">{t}</h2>}
            <Liste items={l} auteurs={auteurs} dateFr={dateFr} iso={iso} />
          </section>
        ))}
      </div>
    </main>
  );
}
