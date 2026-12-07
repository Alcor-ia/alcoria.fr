import tailles from './logos-tailles.json';

// The two figures of /agent-ia/ (Tom, 7 December 2026: « des diagrammes […] qui montrent comment se construit et
// de quoi est fait un agent, qu'est-ce que l'agentivité », « les logos de tous les types d'agents »).
// AnatomieAgent: the four parts of an agent feed one column (look, decide, act, check), then a person validates.
// C'est bon: straight down, the answer leaves. Ce n'est pas bon: a branch to the side, the person says why, the remark goes into the memory and the agent starts the
// task again; that refusal is the feedback loop (Tom, 7 December 2026: « c'est plutôt quand l'humain valide […]
// si l'humain n'est pas satisfait il dit pourquoi et l'agent s'améliore et alimente en live sa mémoire »).
// The text is in the page from the start; js/agent-schema.js draws the gold lines by hand over it, as js/frise.js
// does on the landing, and lights the steps in turn. Styles: .agent-*.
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
          <div className="agent-colonne">
            <p className="agent-encore">Tant que vous n'êtes pas satisfait, il&nbsp;recommence.</p>
            <ol className="agent-pas">
              {PAS.map(([t, p]) => <li key={t}><h3>{t}</h3><p>{p}</p></li>)}
            </ol>
            <div className="agent-valide">
              <i className="agent-noeud" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2.8 12.2c2.300-3.900 5.500-5.900 9.200-5.900s6.900 2 9.200 5.900c-2.300 3.800-5.500 5.700-9.200 5.700s-6.900-1.900-9.200-5.700z" /><circle cx="12" cy="12.1" r="2.900" /></svg></i>
              <h3>Vous validez</h3>
              <p>Une personne de votre équipe relit la&nbsp;réponse.</p>
            </div>
            <div className="agent-branche agent-non">
              <i className="agent-noeud" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.800 6.900l10.300 10.200M17.200 6.700 6.900 17.100" /></svg></i>
              <h3>Ce n'est pas bon</h3>
              <p>Elle dit&nbsp;pourquoi.</p>
            </div>
            <div className="agent-apprend">
              <i className="agent-noeud" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18.6 9.3A7.1 7.1 0 1 0 19 13.6" /><path d="M19.300 4.600l-.5 5-4.800-.9" /></svg></i>
              <h3>Il apprend</h3>
              <p>Sa remarque va tout de suite dans la mémoire de l'agent, et il reprend la&nbsp;tâche.</p>
            </div>
            <div className="agent-branche agent-oui">
              <i className="agent-noeud" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5.6 12.9c1.5 1.2 2.700 2.600 3.700 4.200 2.200-4.300 5-7.600 8.900-10.400" /></svg></i>
              <h3>C'est bon</h3>
              <p>La réponse part chez votre client.</p>
            </div>
          </div>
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
