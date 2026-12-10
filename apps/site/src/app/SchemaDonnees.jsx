import schema from '../../public/schema-donnees/donnees.json';
import { Frise } from './Frise.jsx';
import { Marque } from './Marque.jsx';

const MARQUES = { Azure: 'azure', AWS: 'aws' };

/** the example of public/schema-donnees/donnees.json (one task, across models installed in three places), told as one
    frise; the slide of public/demo/audit/, a static page, draws the same data with schema.js */
export function SchemaDonnees({ B = '' }) {
  return (
    <figure className="schema-donnees" aria-label={schema.titre}>
      <Frise B={B} courte colonnes={4} etapes={schema.etapes} />
      <p>{schema.suite.split(/(Azure|AWS)/).map((m, i) => (MARQUES[m] ? <Marque key={i} B={B} nom={MARQUES[m]}>{m}</Marque> : m))}</p>
    </figure>
  );
}
