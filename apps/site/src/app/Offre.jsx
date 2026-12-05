import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';

// Building blocks shared by the offer pages (/formation-ia/, /outils-sur-mesure/, /agent-ia/, /suivi-ia/,
// /donnees-ia/), on the layout of /audit/: the header has the text on the left and the scene on the right
// (Tom, 5 December 2026: « met l'animation à droite du header tjrs »), then one section per block, the title
// on the left (sticky on desktop), the text on the right. Styles: .audit-p-* in style.css.

export const Contact = ({ B, children = 'Écrire à Tom et Gabriel' }) => (
  <Button asChild><a href={`${B}#contact`}>{children} <span className="fl" aria-hidden="true">→</span></a></Button>
);

/** header: breadcrumb, h1, one paragraph, the contact button (contact={false} drops it); the scene on the right */
export function Tete({ B, fil, titre, intro, scene, contact = true }) {
  return (
    <section className="audit-p-tete">
      <div className="audit-p-tete-grid">
        <div className="audit-p-tete-txt">
          <nav className="fil" aria-label="Fil d'Ariane"><a href={B || './'}>Accueil</a> / {fil}</nav>
          <h1>{titre}</h1>
          {intro && <p className="grand">{intro}</p>}
          {contact && <p><Contact B={B} /></p>}
        </div>
        <div className="audit-p-sym" aria-hidden="true">
          <Scene B={B} dpr="1.5" {...scene} />
        </div>
      </div>
    </section>
  );
}

/** one section: title on the left, content on the right; fond = the light grey background */
export function Bloc({ id, titre, fond, children }) {
  return (
    <section className={`audit-p-sec${fond ? ' audit-p-doc' : ''}`} id={id}>
      <div className="wrap audit-p-grid">
        <h2 className="audit-p-h2">{titre}</h2>
        <div className="audit-p-txt">{children}</div>
      </div>
    </section>
  );
}

/** a list of short items, each with an optional h3 */
export const Liste = ({ items }) => (
  <ul className="audit-p-liste">
    {items.map(([h, p]) => <li key={h || p}>{h && <h3>{h}</h3>}{p && <p>{p}</p>}</li>)}
  </ul>
);

/** links to the other offer pages */
export const Liens = ({ liens }) => (
  <ul className="audit-p-liens">{liens.map(([href, t]) => <li key={href}><a href={href}>{t}</a></li>)}</ul>
);

/** price block, figures from site.config.json only (rendered by the page with the config passed in) */
export function Prix({ lignes, note }) {
  return (
    <section className="audit-p-sec audit-p-prix" id="prix">
      <div className="wrap audit-p-grid">
        <h2 className="audit-p-h2">Le prix</h2>
        <div className="audit-p-txt">
          <ul className="tarifs">
            {lignes.map(([h, p, montant]) => <li key={h}><div><h3>{h}</h3>{p && <p>{p}</p>}</div><span className="montant">{montant}</span></li>)}
          </ul>
          {note && <p>{note}</p>}
        </div>
      </div>
    </section>
  );
}

/** the dark closing band with the contact button */
export function Fin({ B, titre }) {
  return (
    <section className="contact audit-p-fin">
      <div className="wrap">
        <h2 className="h2">{titre}</h2>
        <Contact B={B} />
      </div>
    </section>
  );
}

/** href of an offer page when it is part of this build, else the landing section that speaks of it */
export const lien = (B, pages, chemin, ancre) => (pages?.[chemin] ? `${B}${chemin}` : `${B}#${ancre}`);
