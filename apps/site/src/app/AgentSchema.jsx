import tailles from './logos-tailles.json';

// The two figures of /agent-ia/ (Tom, 7 December 2026: « des diagrammes […] qui montrent comment se construit et
// de quoi est fait un agent, qu'est-ce que l'agentivité », « les logos de tous les types d'agents »).
// AnatomieAgent: the four parts of an agent feed one loop (look, decide, act, check) that turns until the result
// is right, then a person validates, and the corrections go back into the memory. The text is in the page from the start; js/agent-schema.js draws the gold
// lines by hand over it, as js/frise.js does on the landing, and lights the steps in turn. Styles: .agent-*.
// The example followed by the loop is the first task of the page (« Trier les demandes de vos clients et y répondre »).

const PARTS = [
  { titre: <>Un modèle d'IA</>, texte: <>Il lit une demande et rédige la&nbsp;réponse.</>, logos: [['claude', 'Claude'], ['openai', 'OpenAI'], ['mistral', 'Mistral AI']] },
  { titre: <>Vos instructions</>, texte: <>La tâche, écrite comme vous la&nbsp;faites.</>, logos: [['instructions', '']] },
  { titre: <>Vos logiciels</>, texte: <>Il y travaille avec les accès que vous lui donnez, ou dans un outil que nous fabriquons pour&nbsp;vous.</>, logos: [['gmail', 'Gmail'], ['excel', 'Excel'], ['slack', 'Slack'], ['notion', 'Notion'], ['alcoria', 'Un outil sur mesure, fait par Alcoria']] },
  { titre: <>Une mémoire</>, texte: <>Il garde vos exemples et vos&nbsp;corrections.</>, logos: [['memoire', '']] },
];

const PAS = [
  ['Il regarde', <>Il lit la demande d'un&nbsp;client.</>],
  ['Il décide', <>Il choisit quoi faire, selon vos&nbsp;instructions.</>],
  ['Il agit', <>Il prépare la réponse dans votre&nbsp;messagerie.</>],
  ['Il vérifie', <>Il relit ce qu'il a&nbsp;préparé.</>],
];

const Logo = ({ B, id, alt = "" }) => {
  const [l, h] = tailles[id];
  return <img src={`${B}logos/${id}.webp`} alt={alt} title={alt || undefined} width={l} height={h} loading="lazy" decoding="async" />;
};

export function AnatomieAgent({ B = '' }) {
  return (
    <div className="agent-schema" data-agent-schema>
      <ul className="agent-parts">
        {PARTS.map((p, i) => (
          <li key={i}>
            <h3>{p.titre}</h3>
            <p>{p.texte}</p>
            {p.logos && <p className="agent-logos">{p.logos.map(([id, nom]) => <Logo key={id} B={B} id={id} alt={nom} />)}</p>}
            <i className="agent-noeud" aria-hidden="true" />
          </li>
        ))}
      </ul>
      <div className="agent-marche">
        <div className="agent-tour">
          <p className="agent-encore">Tant que ce n'est pas bon, il&nbsp;recommence.</p>
          <ol className="agent-pas">
            {PAS.map(([t, p]) => <li key={t}><h3>{t}</h3><p>{p}</p></li>)}
          </ol>
        </div>
        <div className="agent-valide">
          <i className="agent-noeud" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5.6 12.9c1.5 1.2 2.7 2.6 3.7 4.2 2.2-4.3 5-7.6 8.9-10.4" /></svg></i>
          <h3>Vous validez</h3>
          <p>Une personne de votre équipe vérifie son&nbsp;travail.</p>
        </div>
        <div className="agent-apprend">
          <i className="agent-noeud" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18.6 9.3A7.1 7.1 0 1 0 19 13.6" /><path d="M19.3 4.6l-.5 5-4.8-.9" /></svg></i>
          <h3>Il apprend</h3>
          <p>Vos corrections vont dans sa mémoire. Il en tient compte à la tâche&nbsp;suivante.</p>
        </div>
      </div>
    </div>
  );
}

/** the agents sold or published by others: items = [{ nom, logo, editeur, ce }] (agents-connus.js); an item whose
    logo has no file in public/logos/ shows its name alone */
export function AgentsConnus({ B = '', items = [] }) {
  return (
    <div className="agent-connus">
      <ul>
        {items.map(a => (
          <li key={a.nom}>
            <span className="agent-connu-logo" aria-hidden="true">{tailles[a.logo] && <Logo B={B} id={a.logo} />}</span>
            <h3>{a.nom} <small>{a.editeur}</small></h3>
            <p>{a.ce}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
