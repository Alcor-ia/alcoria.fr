import tailles from './logos-tailles.json';

/** the agents on the market: 3D logo (public/logos/, tools/logos-3d.js), name, publisher, one tag, one line.
    items: [{ nom, editeur, id, etiquette, texte, lien }]; an id without a logo shows the name alone. Styles: .agents-connus */
export function AgentsConnus({ B = '', items, nom = 'Agents qui existent déjà' }) {
  return (
    <ul className="agents-connus" aria-label={nom}>
      {items.map(({ nom, editeur, id, etiquette, texte, lien }) => {
        const [l, h] = tailles[id] || [];
        return (
          <li key={nom}>
            <span className="agents-connus-logo" aria-hidden="true">
              {l && <img src={`${B}logos/${id}.webp`} alt="" width={l} height={h} loading="lazy" decoding="async" style={{ width: `${l / 16}em` }} />}
            </span>
            <h3>{lien ? <a href={lien} rel="noopener">{nom}</a> : nom}</h3>
            {(editeur || etiquette) && <p className="agents-connus-ed">{editeur && <span>{editeur}</span>}{etiquette && <span>{etiquette}</span>}</p>}
            {texte && <p>{texte}</p>}
          </li>
        );
      })}
    </ul>
  );
}
