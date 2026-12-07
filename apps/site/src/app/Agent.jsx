import { Tete, Bloc, Liste, Prix, Suite, Fin, lien } from './Offre.jsx';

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
  'Le tri des demandes de vos clients et les\u00a0réponses.',
  'La gestion des\u00a0commandes.',
  'Le suivi des\u00a0fournisseurs.',
  'La\u00a0prospection.',
  'Des tâches de\u00a0marketing.',
];

export function Agent({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} fil="Un agent au quotidien" titre={<>Un agent au&nbsp;quotidien</>}
        intro={<>Un agent d'IA reprend des tâches complexes dans les logiciels que vous utilisez&nbsp;déjà.</>}
        scene={{ nom: 'agent-logiciels', poster: 'agent-logiciels.webp' }} />

      <Bloc id="taches" nom="Ses tâches" titre={<>Ce que vous pouvez lui&nbsp;confier</>}>
        <Liste items={TACHES.map(t => [null, t])} />
        <p><a href={lien(B, pages, 'audit/', 'audit')}>L'audit</a> repère les tâches qu'il peut reprendre chez&nbsp;vous.</p>
      </Bloc>

      {/* Tom, 5 December 2026: no redevelopment, the agent is plugged in the right places; it runs on the
          client's server or at a European cloud host Alcoria sets up (Alcoria hosts nothing itself) */}
      <Bloc id="logiciels" nom="Vos logiciels" fond titre={<>Il se branche sur vos&nbsp;logiciels</>}>
        <p>Il tourne sur votre serveur ou chez un hébergeur cloud européen que nous mettons en&nbsp;place.</p>
        <p>Avant de le brancher, nous regardons avec vous <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel</a>.</p>
      </Bloc>

      {/* how Tom teaches a task to an agent (Base Alcoria): written here in broad strokes only, since no agent
          has been set up at a client yet (Tom, 5 December 2026: hypotheses, do not freeze them) */}
      <Bloc id="mise-en-place" nom="La mise en place" titre={<>Comment nous le mettons en&nbsp;place</>}>
        <p>Nous lui apprenons la tâche comme vous la faites, à partir de vos exemples. Puis nous le corrigeons jusqu'à ce que le résultat vous&nbsp;convienne.</p>
      </Bloc>

      {/* Tom's comments on the landing page (n° 9 and 20): the AI executes, the human supervises, judges and is responsible */}
      <Bloc id="validation" nom="Votre validation" titre={<>Vous validez ce qu'il&nbsp;prépare</>}>
        <p>Une personne de votre équipe valide son travail et en porte la responsabilité. L'agent peut attendre son accord avant de répondre à un&nbsp;client.</p>
      </Bloc>

      {/* QUESTION: (Gabriel) que comprend le prix mensuel (mise en place, hébergement, ajustements) ? Y a-t-il des frais
          de départ ? Rien n'est écrit tant qu'il n'a pas répondu. Le prix vient de l'accueil (#prix), à valider par Gabriel. */}
      <Prix B={B} lignes={[["Un agent au quotidien", null, <><small>à partir de </small>390&nbsp;€<small> HT par mois</small></>]]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et chaque mois, nous vous disons ce qui&nbsp;change</Suite>

      <Fin B={B} titre={<>Quelle tâche voulez-vous lui&nbsp;confier&nbsp;?</>} />
    </main>
  );
}

export const Page = Agent;
