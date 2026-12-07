import { Tete, Bloc, Liste, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';
import { Scene } from './Scene.jsx';
import { AnatomieAgent, AgentsConnus } from './AgentSchema.jsx';
import { AGENTS } from './agents-connus.js';

// « Un agent au quotidien », page /agent-ia/ (demandée par Tom le 5 décembre 2026).
// Faits : le message de Tom du 5 décembre 2026 (« automatiser des tâches complexes : trier et répondre au
// support, la gestion des commandes, des fournisseurs, la prospection, le marketing ; pas redévelopper des
// outils, juste un agent branché aux bons endroits » ; l'agent tourne chez le client ou chez un hébergeur
// cloud européen qu'Alcoria met en place), la Base Alcoria (comment Tom apprend une tâche à un agent :
// accès, tâche écrite comme il la fait, exemples, corrections jusqu'au bon résultat, validation humaine à
// chaque étape ; un outil testé presque le jour même) et ses commentaires sur l'accueil (n° 9 et 20 : l'IA
// exécute, l'humain supervise, juge et porte la responsabilité). Prix : site.config.json, offres.agent-quotidien,
// donné comme exemple ; Gabriel ne l'a pas encore validé.
// Les agents du marché et le sur-mesure : commentaire de Tom sur cette page (7 décembre 2026 : « rajouter les
// logos de tous les types d'agents », « on peut aussi en construire des sur mesure adaptés au besoin ») et son
// message du 2 décembre 2026 (quand un skill ne suffit pas, Alcoria construit une interface, un serveur ou des
// agents sur mesure, par exemple avec un Mistral hébergé chez le client, puis forme l'équipe). Les faits sur
// chaque agent du marché sont dans agents-connus.js, avec leur source.
//
// Publiée (`brouillon: false`).
//
// QUESTION: (Tom) que fait l'agent, concrètement, dans les commandes, les fournisseurs, la prospection et le
//   marketing ? Un exemple de tâche par ligne rendrait la liste plus parlante.
// QUESTION: (Tom) certaines tâches peuvent-elles tourner sans validation humaine, ou la personne valide-t-elle tout ?
// QUESTION: (Tom) « vous le testez presque le jour même » (Base Alcoria, outils sur mesure) vaut-il aussi pour un agent ?
export const page = {
  chemin: 'agent-ia/',
  titre: 'Agent IA au quotidien, branché sur vos logiciels',
  fil: 'Un agent au quotidien',
  offre: 'agent-quotidien',
  description: "Ce qu'est un agent d'IA, de quoi il est fait et ce qu'il fait dans vos logiciels. Nous branchons un agent du marché ou en construisons un sur mesure.",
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

export function Agent({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="agent" bouton="Demander un agent" fil="Un agent au quotidien" titre={<>Un agent au&nbsp;quotidien</>}
        intro={<>Un agent d'IA est un programme qui fait certaines de vos tâches, dans les logiciels que vous utilisez&nbsp;déjà.</>}
        scene={{ nom: 'agent-logiciels', poster: 'agent-logiciels.webp' }} />

      {/* what an agent is, on a task from Tom's list (support, orders) */}
      <Bloc id="agent" nom="Un agent" titre={<>Ce qu'est un&nbsp;agent</>}>
        <p>Vous posez une question à <Marque B={B} nom="openai">ChatGPT</Marque>, il vous répond. Un agent reçoit une tâche et la mène jusqu'au&nbsp;bout.</p>
        <p>Prenez une demande de client reçue par mail. L'agent la lit, retrouve la commande dans votre logiciel et prépare la réponse. Puis il vous la&nbsp;soumet.</p>
        <p>Il décide lui-même de l'étape suivante et vérifie son résultat. Cette capacité s'appelle l'agentivité.</p>
      </Bloc>

      <Bloc id="anatomie" nom="De quoi il est fait" fond large titre={<>De quoi est fait un&nbsp;agent</>}>
        <AnatomieAgent B={B} />
        <div className="agent-anatomie" aria-hidden="true"><Scene B={B} nom="agent-anatomie" poster="agent-anatomie.webp" differe /></div>
      </Bloc>

      <Bloc id="taches" nom="Ses tâches" titre={<>Ce que vous pouvez confier à un&nbsp;agent</>}>
        <Liste items={TACHES.map(t => [null, t])} />
        <p>Pendant <a href={lien(B, pages, 'audit/', 'audit')}>l'audit</a>, nous repérons les tâches qu'un agent peut reprendre chez&nbsp;vous.</p>
      </Bloc>

      {/* the agents on the market (agents-connus.js); Alcoria first plugs into what the client already has */}
      <Bloc id="marche" nom="Les agents du marché" fond large titre={<>Les agents qui existent&nbsp;déjà</>}>
        <p>Plusieurs éditeurs proposent des agents prêts à l'emploi.</p>
        <AgentsConnus B={B} items={AGENTS} />
        <p>Si votre équipe en utilise déjà un, nous partons de&nbsp;celui-là.</p>
      </Bloc>

      {/* Tom, 7 December 2026 (custom agents, fitted to the need) and 2 December 2026 (a self-hosted Mistral
          when the data must stay in, then the team is trained) */}
      <Bloc id="sur-mesure" nom="Sur mesure" titre={<>Nous construisons aussi des agents sur&nbsp;mesure</>}>
        <p>Les agents intégrés aux logiciels se résument souvent à une fenêtre de discussion. Nous pouvons construire un <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outil autour de l'IA</a>, avec une interface faite pour votre métier. Vous pouvez en <a href={`${B}demo/outil/`}>essayer un&nbsp;exemple</a>.</p>
        <p>Le choix dépend de votre budget et de ce que vous voulez faire construire pour&nbsp;vous.</p>
        <p>Si vos données doivent rester chez vous, il peut fonctionner avec un modèle <Marque B={B} nom="mistral">Mistral</Marque> installé sur votre&nbsp;serveur.</p>
        <p>Ensuite, nous <a href={lien(B, pages, 'formation-ia/', 'formation')}>formons votre équipe</a> à travailler avec&nbsp;lui.</p>
      </Bloc>

      {/* Tom, 5 December 2026: no redevelopment, the agent is plugged in the right places; it runs on the
          client's server or at a European cloud host Alcoria sets up (Alcoria hosts nothing itself) */}
      <Bloc id="logiciels" nom="Vos logiciels" fond titre={<>L'agent se branche sur vos&nbsp;logiciels</>}>
        <p>L'agent que nous installons fonctionne sur votre serveur, ou chez un hébergeur&nbsp;européen.</p>
        <p>Si les données d'une tâche peuvent quitter la France et que vous êtes d'accord, nous utilisons aussi un agent hébergé par son éditeur. Il se met en place plus&nbsp;vite.</p>
        <p>Avant de le brancher, nous faisons le point avec vous sur <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>vos données confidentielles</a>.</p>
      </Bloc>

      {/* how Tom teaches a task to an agent (Base Alcoria): written here in broad strokes only, since no agent
          has been set up at a client yet (Tom, 5 December 2026: hypotheses, do not freeze them) */}
      <Bloc id="mise-en-place" nom="La mise en place" titre={<>Comment nous le mettons en&nbsp;place</>}>
        <p>Nous lui apprenons la tâche comme vous la faites, à partir de vos exemples. Puis nous le corrigeons jusqu'à ce que le résultat vous&nbsp;convienne.</p>
      </Bloc>

      {/* Tom's comments on the landing page (n° 9 and 20): the AI executes, the human supervises, judges and is responsible */}
      <Bloc id="validation" nom="Votre validation" titre={<>Vous validez ce que l'agent&nbsp;prépare</>}>
        <p>Une personne de votre équipe vérifie son travail et en reste responsable. L'agent peut attendre son accord avant de répondre à un&nbsp;client.</p>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'outils-sur-mesure/', 'demo/outil/', 'formation-ia/', 'donnees-ia/', 'ia-pour/']} />

      {/* QUESTION: (Gabriel) que comprend le prix mensuel (mise en place, hébergement, ajustements) ? Y a-t-il des frais
          de départ ? Rien n'est écrit tant qu'il n'a pas répondu. 390 € est aussi l'abonnement de l'assistant documentaire
          de la grille : est-ce le bon prix d'exemple pour un agent ? */}
      <Prix B={B} demande="agent" lignes={[["Un agent au quotidien", null, 'agent-quotidien']]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et chaque mois, nous vous disons ce qui&nbsp;change</Suite>

      <Fin B={B} demande="agent" bouton="Parlons de votre tâche" titre={<>Quelle tâche voulez-vous confier à un&nbsp;agent&nbsp;?</>} />
    </main>
  );
}

export const Page = Agent;
