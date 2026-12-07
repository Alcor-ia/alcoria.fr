import { Tete, Bloc, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';
import { Scene } from './Scene.jsx';
import { AnatomieAgent, AgentsConnus } from './AgentSchema.jsx';
import { AGENTS } from './agents-connus.js';

// « Un agent au quotidien », page /agent-ia/. Publiée (Tom, 7 décembre 2026).
// Faits, tous de Tom :
// - les tâches (5 décembre 2026) : trier et répondre au support, la gestion des commandes, des fournisseurs, la
//   prospection, le marketing ; « pas redévelopper des outils, juste un agent branché aux bons endroits » ; l'agent
//   tourne chez le client ou chez un hébergeur cloud européen qu'Alcoria met en place ;
// - la mise en place (Base Alcoria) : accès, tâche écrite comme le client la fait, exemples, corrections jusqu'au
//   bon résultat ; le but est qu'il soit autonome avec le meilleur contexte possible (7 décembre 2026) ;
// - un agent n'a que les accès dont sa tâche a besoin, anonymisés quand il doit travailler sur les vraies données
//   sans les voir (7 décembre 2026) ;
// - l'IA exécute, l'humain supervise, juge et porte la responsabilité ; certaines tâches peuvent tourner sans
//   validation humaine (7 décembre 2026) ;
// - les agents du marché (agents-connus.js, avec leurs sources) et le sur-mesure, par exemple avec un Mistral
//   hébergé chez le client, puis l'équipe est formée ;
// - le prix : à partir de 400 € HT par mois, pour l'hébergement et la maintenance ; la mise en place a un prix de
//   départ, à part, que la grille ne chiffre pas ; un agent est plus libre qu'un outil sur mesure, des choses
//   peuvent casser, il demande plus de maintenance (7 décembre 2026) ;
// - l'agent peut être hébergé chez le client ; s'il a des personnes techniques, elles peuvent le maintenir et
//   Alcoria les forme à cette maintenance ; sinon Alcoria fait l'hébergement, la maintenance et toute la gestion
//   (7 décembre 2026).
// Aucun agent n'a encore été installé chez un client : pas de délai, pas d'exemple détaillé par tâche.
export const page = {
  chemin: 'agent-ia/',
  titre: 'Agent IA au quotidien, branché sur vos logiciels',
  fil: 'Un agent au quotidien',
  offre: 'agent-quotidien',
  description: "Ce qu'est un agent d'IA, de quoi il est fait et ce qu'il fait dans vos logiciels. Nous branchons un agent du marché ou en construisons un sur mesure.",
  brouillon: false,
};

export function Agent({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="agent" bouton="Demander un agent" fil="Un agent au quotidien" titre={<>Un agent au&nbsp;quotidien</>}
        intro={<>Un agent d'IA fait certaines de vos tâches dans les logiciels que vous utilisez déjà. Une personne de votre équipe supervise son&nbsp;travail.</>}
        scene={{ nom: 'agent-logiciels', poster: 'agent-logiciels.webp' }} />

      <Bloc id="agent" nom="Un agent" titre={<>Ce qu'est un&nbsp;agent</>}>
        <p>Vous posez une question à <Marque B={B} nom="openai">ChatGPT</Marque>, il vous répond. Un agent, lui, reçoit une tâche et la mène jusqu'au&nbsp;bout.</p>
        <p>Prenez une demande de client reçue par mail. L'agent la lit, retrouve la commande dans votre logiciel et prépare la réponse. Puis il vous la&nbsp;soumet.</p>
        <p>À chaque étape, il choisit seul la suivante, puis vérifie ce qu'il a fait. C'est ce qu'on appelle l'agentivité.</p>
      </Bloc>

      <Bloc id="anatomie" nom="De quoi il est fait" fond large titre={<>De quoi est fait un&nbsp;agent</>}>
        <AnatomieAgent B={B} />
        <div className="agent-anatomie" aria-hidden="true"><Scene B={B} nom="agent-anatomie" poster="agent-anatomie.webp" differe /></div>
      </Bloc>

      <Bloc id="taches" nom="Ses tâches" titre={<>Ce que vous pouvez confier à un&nbsp;agent</>}>
        <p>Un agent convient aux tâches en plusieurs étapes, qui passent d'un logiciel à l'autre. Par exemple, trier les demandes de vos clients et y répondre, ou suivre vos commandes et vos&nbsp;fournisseurs.</p>
        <p>Il peut aussi prendre en charge une partie de votre prospection et de votre&nbsp;marketing.</p>
        <p>Nous ne refaisons pas vos logiciels. Nous branchons l'agent aux bons endroits. Pendant <a href={lien(B, pages, 'audit/', 'audit')}>l'audit</a>, nous repérons les tâches qu'il peut reprendre chez&nbsp;vous.</p>
      </Bloc>

      <Bloc id="marche" nom="Les agents du marché" fond large titre={<>Les agents qui existent&nbsp;déjà</>}>
        <p>Plusieurs éditeurs proposent des agents prêts à l'emploi.</p>
        <AgentsConnus B={B} items={AGENTS} />
        <p>Si votre équipe en utilise déjà un, nous partons de&nbsp;celui-là.</p>
      </Bloc>

      <Bloc id="sur-mesure" nom="Sur mesure" titre={<>Nous construisons aussi des agents sur&nbsp;mesure</>}>
        <p>Un agent du marché se présente souvent comme une fenêtre de discussion. Quand elle ne suffit pas, nous construisons un agent pour votre&nbsp;tâche.</p>
        <p>Nous pouvons aussi construire un <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outil autour de l'IA</a>, avec une interface faite pour votre métier. Vous pouvez en <a href={`${B}demo/outil/`}>essayer un&nbsp;exemple</a>.</p>
        <p>Le choix dépend de votre budget et de ce que vous voulez faire construire pour&nbsp;vous.</p>
        <p>Ensuite, nous <a href={lien(B, pages, 'formation-ia/', 'formation')}>formons votre équipe</a> à travailler avec&nbsp;lui.</p>
      </Bloc>

      <Bloc id="logiciels" nom="Vos données" fond titre={<>Où l'agent fonctionne, et ce qu'il peut&nbsp;voir</>}>
        <p>L'agent que nous installons fonctionne sur votre serveur, ou chez un hébergeur européen. Si vos données doivent rester chez vous, il peut utiliser un modèle <Marque B={B} nom="mistral">Mistral</Marque> installé sur votre&nbsp;serveur.</p>
        <p>Si les données d'une tâche peuvent quitter la France et que vous êtes d'accord, nous utilisons aussi un agent hébergé par son&nbsp;éditeur.</p>
        <p>Un agent n'a que les accès dont sa tâche a besoin. Quand il doit travailler sur vos vraies données sans les voir, nous lui donnons un accès&nbsp;anonymisé.</p>
        <p>Avant de le brancher, nous faisons le point avec vous sur <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>vos données confidentielles</a>.</p>
      </Bloc>

      <Bloc id="mise-en-place" nom="La mise en place" titre={<>Comment nous le mettons en&nbsp;place</>}>
        <p>Nous écrivons la tâche comme vous la faites, avec vos exemples. Puis nous corrigeons l'agent jusqu'à ce que le résultat vous&nbsp;convienne.</p>
        <p>Plus nous lui donnons de contexte, plus il peut travailler&nbsp;seul.</p>
      </Bloc>

      <Bloc id="validation" nom="Votre validation" fond titre={<>Vous validez ce que l'agent&nbsp;prépare</>}>
        <p>Une personne de votre équipe vérifie son travail et en reste responsable. L'agent peut attendre son accord avant de répondre à un&nbsp;client.</p>
        <p>Certaines tâches peuvent aussi tourner sans&nbsp;validation.</p>
      </Bloc>

      <Bloc id="maintenance" nom="La maintenance" titre={<>Qui héberge et maintient&nbsp;l'agent</>}>
        <p>L'agent peut être hébergé chez vous. Si vous avez des personnes techniques, elles peuvent le maintenir. Nous les formons à cette&nbsp;maintenance.</p>
        <p>Sinon, nous nous chargeons de l'hébergement, de la maintenance et de toute la&nbsp;gestion.</p>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'outils-sur-mesure/', 'demo/outil/', 'formation-ia/', 'donnees-ia/']} />

      <Prix B={B} demande="agent" note={<>Un agent est plus libre qu'un outil sur mesure. Des choses peuvent casser, et il demande plus de maintenance. C'est ce qui explique un prix au&nbsp;mois.</>}
        lignes={[["Un agent au quotidien", <>Ce prix couvre l'hébergement et la maintenance. Nous chiffrons la mise en place à&nbsp;part.</>, 'agent-quotidien']]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et chaque mois, nous vous disons ce qui&nbsp;change</Suite>

      <Fin B={B} demande="agent" bouton="Parlons de votre tâche" titre={<>Quelle tâche voulez-vous confier à un&nbsp;agent&nbsp;?</>} />
    </main>
  );
}

export const Page = Agent;
