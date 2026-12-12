import { Tete, Bloc, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';
import { Frise } from './Frise.jsx';
import { Faq } from './Faq.jsx';
import { AnatomieAgent, AgentsConnus } from './AgentSchema.jsx';
import { AGENTS } from './agents-connus.js';
import { DEPLOIEMENT_AGENT } from './commun.js';

// Every fact here is Tom's (5 and 7 December 2026); no agent is installed at a client yet: no delay, no detailed
// example per task. The tasks, « pas redévelopper des outils, juste un agent branché aux bons endroits », Mistral on
// the client's server or an agent hosted by its publisher if the data may leave France, anonymised access, the price
// (from 400 € HT a month for hosting and maintenance, the setting up priced apart).
export const page = {
  chemin: 'agent-ia/',
  titre: 'Agents IA au quotidien, dans vos logiciels',
  fil: 'Les agents IA',
  offre: 'agent-quotidien',
  description: "Ce qu'est un agent d'IA, de quoi il est fait et ce qu'il fait dans vos logiciels. Nous adaptons un agent du marché à vos logiciels, ou en construisons un sur mesure.",
  brouillon: false,
};

export function Agent({ B, pages }) {
  const { titre, voie, etapes, depart, branches } = DEPLOIEMENT_AGENT;
  const questions = [
    {
      q: 'Quelles tâches confier à un agent ?',
      r: <p>Celles en plusieurs étapes, qui passent d'un logiciel à l'autre, comme répondre à vos clients ou suivre vos commandes. L'agent s'adapte à vos logiciels, sans que vous ayez à les&nbsp;refaire.</p>,
    },
    {
      q: 'Un agent du marché ou un agent sur mesure ?',
      r: <p>Quand la fenêtre de discussion d'un agent du marché ne suffit pas, nous construisons un agent pour votre tâche, ou <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>un outil sur mesure</a>. Le choix dépend de votre&nbsp;budget.</p>,
    },
    {
      q: 'Où vont vos données ?',
      r: <p>Si elles doivent rester chez vous, l'agent utilise un modèle <Marque B={B} nom="mistral">Mistral</Marque> installé sur votre serveur. Sinon, il tourne en Europe, ou chez son éditeur avec votre accord. S'il ne doit pas voir vos vraies données, il reçoit un accès&nbsp;anonymisé.</p>,
    },
  ];
  return (
    <main id="top" className="audit-p p-agent">
      <Tete B={B} demande="agent" bouton="Demander un agent" fil="Les agents IA" titre={<>Vos agents IA, au&nbsp;quotidien</>}
        intro={<>Un agent d'IA fait certaines de vos tâches, dans les logiciels que vous utilisez déjà. Nous adaptons un agent du marché à vos logiciels, ou en construisons un pour&nbsp;vous.</>}
        scene={{ nom: 'agent-logiciels', poster: 'agent-logiciels.webp' }} />

      <Bloc id="anatomie" nom="Un agent" fond large titre={<>Ce qu'est un agent, et de quoi il est&nbsp;fait</>}>
        <p>Vous posez une question à <Marque B={B} nom="openai">ChatGPT</Marque>, il vous répond. Un agent reçoit une tâche, ici répondre à vos clients, et la prépare jusqu'à ce que vous la&nbsp;validiez.</p>
        <AnatomieAgent B={B} />
      </Bloc>

      <Bloc id="marche" nom="Les agents du marché" large titre={<>Les agents qui existent&nbsp;déjà</>}>
        <p>Si votre équipe en utilise déjà un, nous partons de&nbsp;celui-là.</p>
        <AgentsConnus B={B} items={AGENTS} />
      </Bloc>

      <Bloc id="deploiement" nom="Le déploiement" fond large titre={titre}>
        <Frise B={B} etapes={etapes} fourche={{ de: depart, voie, branches: branches.map(b => ({ ...b, sortie: b.sortie && { lien: b.sortie.lien, texte: b.sortie.titre } })) }} />
      </Bloc>

      <Bloc id="questions" nom="Vos questions" titre={<>Vos questions</>}>
        <Faq questions={questions} />
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'outils-sur-mesure/', 'demo/outil/', 'donnees-ia/']} />

      <Prix B={B} note={<>Un agent agit plus souvent seul qu'un outil sur mesure et demande plus de maintenance, d'où un prix au&nbsp;mois.</>}
        lignes={[["Un agent IA", <>L'hébergement et la maintenance. Nous chiffrons la mise en place à&nbsp;part.</>, 'agent-quotidien']]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et nous restons à vos côtés, chaque&nbsp;mois</Suite>

      <Fin B={B} demande="agent" bouton="Demander un agent" titre={<>Quelle tâche voulez-vous confier à un&nbsp;agent&nbsp;?</>} />
    </main>
  );
}

export const Page = Agent;
