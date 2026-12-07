import { Tete, Bloc, Liste, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Scene } from './Scene.jsx';
import { AgentSchema } from './AgentSchema.jsx';
import { AgentsConnus } from './AgentsConnus.jsx';

// « Un agent au quotidien », page /agent-ia/ (demandée par Tom le 5 décembre 2026).
// Faits : le message de Tom du 5 décembre 2026 (« automatiser des tâches complexes : trier et répondre au
// support, la gestion des commandes, des fournisseurs, la prospection, le marketing ; pas redévelopper des
// outils, juste un agent branché aux bons endroits » ; l'agent tourne chez le client ou chez un hébergeur
// cloud européen qu'Alcoria met en place), la Base Alcoria (comment Tom apprend une tâche à un agent :
// accès, tâche écrite comme il la fait, exemples, corrections jusqu'au bon résultat, validation humaine à
// chaque étape ; un outil testé presque le jour même) et ses commentaires sur l'accueil (n° 9 et 20 : l'IA
// exécute, l'humain supervise, juge et porte la responsabilité). Prix : celui de l'accueil, à valider par Gabriel.
//
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
//
// QUESTION: (Tom) que fait l'agent, concrètement, dans les commandes, les fournisseurs, la prospection et le
//   marketing ? Un exemple de tâche par ligne rendrait la liste plus parlante.
// QUESTION: (Tom) certaines tâches peuvent-elles tourner sans validation humaine, ou la personne valide-t-elle tout ?
// QUESTION: (Tom) « vous le testez presque le jour même » (Base Alcoria, outils sur mesure) vaut-il aussi pour un agent ?
//
// Sections « De quoi est fait un agent », « Les agents qui existent déjà » et « Ou un agent fait pour vous » :
// demandées par Tom le 7 décembre 2026 (« les logos de tous les types d'agents […] en expliquant qu'on peut aussi en
// construire des sur mesure adaptés au besoin »). La définition de l'agent est publique ; la liste vient des pages
// des éditeurs, lues le 7 décembre 2026 (liens dans AGENTS).
// QUESTION: (Tom) quand conseillez-vous un agent du marché, et quand en construisez-vous un ?
// QUESTION: (Tom) mettez-vous en place des agents qui tournent chez leur éditeur (Dots, Grok Bot) ? Le bloc
//   « logiciels » dit qu'il fonctionne sur votre serveur ou chez un hébergeur européen.
// QUESTION: (Tom) l'agent sur mesure part-il d'un outil de la liste (Hermes Agent, OpenClaw, n8n, Claude Code) ?
// QUESTION: (Gabriel) « à partir de 390 € HT par mois » vaut-il aussi pour un agent sur mesure ?
export const page = {
  chemin: 'agent-ia/',
  titre: 'Agent IA au quotidien, branché sur vos logiciels',
  fil: 'Un agent au quotidien',
  prix: { min: 390, mois: true },
  description: "Un agent d'IA branché sur vos logiciels trie le support et y répond, suit commandes et fournisseurs, prospecte. Vous validez son travail.",
  brouillon: false,
};

// the tasks: Tom's message of 5 December 2026
const TACHES = [
  'Trier les demandes de vos clients et y\u00a0répondre.',
  'Gérer les\u00a0commandes.',
  'Suivre vos\u00a0fournisseurs.',
  'Chercher de nouveaux\u00a0clients.',
  'Prendre en charge des tâches de\u00a0marketing.',
];

const AGENTS = [
  { nom: 'Hermes Agent', editeur: 'Nous Research', id: 'hermesagent', etiquette: 'Chez vous', texte: 'Un assistant qui garde la mémoire de son travail et se pilote par\u00a0messagerie.', lien: 'https://hermes-agent.nousresearch.com' },
  { nom: 'OpenClaw', editeur: 'OpenClaw Foundation', id: 'openclaw', etiquette: 'Chez vous', texte: 'Un assistant installé sur votre ordinateur, que vous pilotez depuis WhatsApp ou\u00a0Slack.', lien: 'https://openclaw.ai' },
  { nom: 'Claude Code', editeur: 'Anthropic', id: 'claude', etiquette: "Chez vous ou chez l'éditeur", texte: 'Un agent qui travaille surtout sur du code et des\u00a0fichiers.', lien: 'https://code.claude.com/docs/en/overview' },
  { nom: 'Claude Cowork', editeur: 'Anthropic', id: 'claude', etiquette: "Chez vous ou chez l'éditeur", texte: 'Il travaille dans les dossiers et les logiciels que vous\u00a0choisissez.', lien: 'https://claude.com/product/cowork' },
  { nom: 'Dots', editeur: 'OpenAI', id: 'openai', etiquette: "Chez l'éditeur", texte: 'Des agents toujours en marche, reliés à vos\u00a0applications.', lien: 'https://openai.com/index/introducing-dots/' },
  { nom: 'Codex', editeur: 'OpenAI', id: 'codex', etiquette: "Chez vous ou chez l'éditeur", texte: 'Un agent pour le\u00a0code.', lien: 'https://github.com/openai/codex' },
  { nom: 'Grok Bot', id: 'grokbot', etiquette: "Chez l'éditeur", texte: 'Des agents qui travaillent dans vos applications et vous demandent votre\u00a0accord.', lien: 'https://x.ai/news/introducing-grok-bot' },
  { nom: 'Vibe', editeur: 'Mistral AI', id: 'mistral', etiquette: "Chez vous ou chez l'éditeur", texte: 'Un agent pour le bureau et le code, qui présente son plan avant de\u00a0commencer.', lien: 'https://mistral.ai/fr/products/vibe/' },
  { nom: 'Manus', id: 'manus', etiquette: "Chez l'éditeur", texte: "Un agent qui mène une tâche jusqu'au\u00a0bout.", lien: 'https://manus.im/docs/introduction/welcome' },
  { nom: 'n8n', id: 'n8n', etiquette: "Chez vous ou chez l'éditeur", texte: 'Un atelier pour assembler vos propres agents et les relier à vos\u00a0logiciels.', lien: 'https://github.com/n8n-io/n8n' },
];

export function Agent({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} bouton="Parler de votre agent" fil="Un agent au quotidien" titre={<>Un agent au&nbsp;quotidien</>}
        intro={<>Un agent d'IA est un programme qui fait certaines de vos tâches, dans les logiciels que vous utilisez&nbsp;déjà.</>}
        scene={{ nom: 'agent-logiciels', poster: 'agent-logiciels.webp' }} />

      <Bloc id="taches" nom="Ses tâches" titre={<>Ce que vous pouvez confier à un&nbsp;agent</>}>
        <Liste items={TACHES.map(t => [null, t])} />
        <p>Pendant <a href={lien(B, pages, 'audit/', 'audit')}>l'audit</a>, nous repérons les tâches qu'un agent peut reprendre chez&nbsp;vous.</p>
      </Bloc>

      <Bloc id="pieces" nom="Ses pièces" fond large titre={<>De quoi est fait un&nbsp;agent</>}>
        <p>ChatGPT répond à une question, puis attend la suivante. Un agent reçoit un but et choisit lui-même les étapes pour l'atteindre. Cette capacité s'appelle l'agentivité.</p>
        <AgentSchema />
        <div className="agent-anatomie" aria-hidden="true"><Scene B={B} nom="agent-anatomie" poster="agent-anatomie.webp" differe /></div>
      </Bloc>

      <Bloc id="agents-existants" nom="Ceux qui existent" large titre={<>Les agents qui existent&nbsp;déjà</>}>
        <p>Certains s'installent sur votre ordinateur ou votre serveur. D'autres travaillent sur les machines de leur&nbsp;éditeur.</p>
        <AgentsConnus B={B} items={AGENTS} />
        <p>Chez l'éditeur, vos messages et vos dossiers passent par ses machines. Installé chez vous, l'agent garde sa mémoire sur place. Mais s'il appelle une IA en ligne, ce qu'il lit part chez son&nbsp;fournisseur.</p>
      </Bloc>

      <Bloc id="sur-mesure" nom="Sur mesure" fond titre={<>Ou un agent fait pour&nbsp;vous</>}>
        <p>Nous pouvons aussi construire un agent pour une de vos&nbsp;tâches.</p>
        <p>Il est fait des mêmes pièces. Nous écrivons ses instructions et réglons ses accès, par exemple pour suivre vos&nbsp;commandes.</p>
      </Bloc>

      {/* Tom, 5 December 2026: no redevelopment, the agent is plugged in the right places; it runs on the
          client's server or at a European cloud host Alcoria sets up (Alcoria hosts nothing itself) */}
      <Bloc id="logiciels" nom="Vos logiciels" titre={<>L'agent se branche sur vos&nbsp;logiciels</>}>
        <p>Il fonctionne sur votre serveur. Sinon, nous l'installons chez un hébergeur&nbsp;européen.</p>
        <p>Avant de le brancher, nous faisons le point avec vous sur <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>vos données confidentielles</a>.</p>
      </Bloc>

      {/* how Tom teaches a task to an agent (Base Alcoria): written here in broad strokes only, since no agent
          has been set up at a client yet (Tom, 5 December 2026: hypotheses, do not freeze them) */}
      <Bloc id="mise-en-place" nom="La mise en place" fond titre={<>Comment nous le mettons en&nbsp;place</>}>
        <p>Nous lui apprenons la tâche comme vous la faites, à partir de vos exemples. Puis nous le corrigeons jusqu'à ce que le résultat vous&nbsp;convienne.</p>
      </Bloc>

      {/* Tom's comments on the landing page (n° 9 and 20): the AI executes, the human supervises, judges and is responsible */}
      <Bloc id="validation" nom="Votre validation" titre={<>Vous validez ce que l'agent&nbsp;prépare</>}>
        <p>Une personne de votre équipe vérifie son travail et en reste responsable. L'agent peut attendre son accord avant de répondre à un&nbsp;client.</p>
      </Bloc>

      {/* QUESTION: (Gabriel) que comprend le prix mensuel (mise en place, hébergement, ajustements) ? Y a-t-il des frais
          de départ ? Rien n'est écrit tant qu'il n'a pas répondu. Le prix vient de l'accueil (#prix), à valider par Gabriel. */}
      <Prix B={B} lignes={[["Un agent au quotidien", null, <><small>à partir de </small>390&nbsp;€<small> HT par mois</small></>]]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et chaque mois, nous vous disons ce qui&nbsp;change</Suite>

      <Fin B={B} bouton="Décrire votre tâche" titre={<>Quelle tâche voulez-vous confier à un&nbsp;agent&nbsp;?</>} />
    </main>
  );
}

export const Page = Agent;
