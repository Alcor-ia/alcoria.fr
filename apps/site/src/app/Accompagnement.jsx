import { ACCOMPAGNEMENT } from './commun.js';

// The accompaniment as one tree read from top to bottom: where AI starts, where the reader stands, the audit, what
// we set up (branches, in no order), then the two ways we stay. The lines follow the scroll (js/schema.js).
// Styles: css/pages/accueil.css.

const RAYONS = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8, r = [46, 26, 36, 26][i % 4];
  return [Math.cos(a) * 13, Math.sin(a) * 13, Math.cos(a) * r, Math.sin(a) * r].map(v => v.toFixed(2));
});

const Origine = () => (
  <svg className="p-accueil-origine" viewBox="-50 -50 100 100" aria-hidden="true">
    {RAYONS.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />)}
    <circle r="6.5" />
  </svg>
);

const Lien = ({ nom, href }) => <a href={href}>{nom}<span aria-hidden="true">&nbsp;→</span></a>;

export function Accompagnement() {
  return (
    <ol className="p-accueil-schema" data-schema>
      {ACCOMPAGNEMENT.map((e, i) => (
        <li key={e.id} className={i ? 'p-accueil-pas' : 'p-accueil-depart'}>
          {!i && <Origine />}
          <h3>{e.titre}</h3>
          {e.questions && <ul className="p-accueil-questions">{e.questions.map(q => <li key={q}>«&nbsp;{q.replace(/ \?$/, ' ?')}&nbsp;»</li>)}</ul>}
          {e.texte && <p>{e.texte}</p>}
          {e.lien && <p className="p-accueil-lien"><Lien {...e.lien} /></p>}
          {e.branches && (
            <ul className="p-accueil-branches" style={{ '--nb': e.branches.length }}>
              {e.branches.map(b => (
                <li key={b.nom}>
                  <h4>{b.href ? <Lien {...b} /> : b.nom}</h4>
                  <p>{b.texte}</p>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
