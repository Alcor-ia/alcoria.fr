import { logiciels, fournisseurs, outilsIA } from './logos.js';
import tailles from './logos-tailles.json';

const NOMS = Object.fromEntries([...logiciels, ...fournisseurs, ...outilsIA].map(t => [t.id, t.nom]));

/** one 3D logo of public/logos/ (made by tools/logos-3d.js), sized in em from logos-tailles.json; nom: its title,
    read from logos.js when it is not given. An id without a size stops the build */
export function Logo({ B = '', id, nom = NOMS[id] }) {
  if (!tailles[id]) throw new Error(`logo inconnu : ${id} (logos-tailles.json)`);
  const [l, h] = tailles[id];
  return <img src={`${B}logos/${id}.webp`} alt="" title={nom} width={l} height={h} loading="lazy" decoding="async" style={{ width: `${l / 16}em` }} />;
}

/** the software a company already has, in three rows that drift sideways; their names are read aloud once.
    Styles: .logos3d */
export function Defile({ B = '', items = logiciels }) {
  const rangs = [0, 1, 2].map(r => items.filter((_, i) => i % 3 === r));
  return (
    <div className="logos3d">
      <ul className="sr">{items.map(t => <li key={t.id}>{t.nom}</li>)}</ul>
      <div className="logos3d-rangs" aria-hidden="true">
        {rangs.map((rang, r) => (
          <div className="logos3d-rang" key={r}>
            {[0, 1].map(copie => (
              <div className="logos3d-suite" key={copie}>
                {rang.map(t => <Logo B={B} key={t.id} {...t} />)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** a still row of logos; noms: each name is written next to its logo, unless the logo already spells it (typo).
    Styles: .bande */
export function Bande({ B = '', nom, items, noms }) {
  return (
    <ul className={`bande${noms ? ' bande-noms' : ''}`} aria-label={nom}>
      {items.map(t => (
        <li key={t.id}>
          <Logo B={B} {...t} />
          <span className={noms && !t.typo ? undefined : 'sr'}>{t.nom}</span>
        </li>
      ))}
    </ul>
  );
}

export { logiciels, fournisseurs, outilsIA };
