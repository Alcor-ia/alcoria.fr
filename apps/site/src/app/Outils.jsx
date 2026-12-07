import { Tete, Bloc, Liste, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Button } from './ui/button.jsx';

// Les outils sur mesure, page /outils-sur-mesure/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
//
// Faits, tous écrits par Tom ou Gabriel :
// - ce qu'est un outil sur mesure (Tom, 7 décembre 2026) : un logiciel avec une interface simple et, derrière, des
//   agents qui font l'essentiel du travail à partir des consignes données à l'écran ; un gros logiciel refait en
//   plus simple ; des modèles faits ou entraînés par Alcoria, ou alimentés avec les documents de l'entreprise ;
//   l'outil est branché sur les autres logiciels de l'entreprise ; il part du travail réel de chacun, pour que le
//   temps de mise en forme et de suivi revienne au métier ;
// - l'exemple de l'éditeur de rapports (Tom, 7 décembre 2026) : boutons « Mettre en page » et « Améliorer cette
//   section », rapport écrit à partir des données recueillies chez le client et des comptes rendus de ce qui y a
//   été fait, résumés et avancement des projets pour les responsables, rapports qui apprennent les uns des autres
//   et enrichissent les données clients, partage sécurisé au client, suivi des signatures si besoin ;
// - un skill n'est pas un outil : il sert aux tâches simples de tous les jours et se fabrique pendant la formation
//   (Tom, 7 décembre 2026). Sa définition reprend celle de l'accueil ;
// - jusqu'à la refonte d'un CRM, d'un ERP ou du système d'information autour de l'IA ; des agents qui relient ces
//   outils à ceux qu'on garde ; l'IA exécute, l'humain supervise et garde le savoir, la responsabilité et le
//   jugement (message de Tom du 5 décembre 2026) ;
// - nous savons nous brancher sur les logiciels en place, et nous pouvons aussi les remplacer par des outils faits
//   pour l'entreprise, qui lui appartiennent (Tom, 7 décembre 2026 ; titre de l'accueil, #logiciels). Aucun
//   éditeur n'est nommé (copy.md, règle 12) ;
// - formation de ceux qui se servent de l'outil, petits ajustements compris dans le suivi (Accueil.jsx) ;
// - hébergement : sur le serveur du client ou chez un hébergeur cloud européen qu'Alcoria met en place ; Alcoria
//   n'héberge rien elle-même (Tom, 5 décembre 2026) ;
// - applications d'IA mises en production, modèles déployés qui gardent les données en interne (.claude/rules/copy.md, règle 6) ;
// - la relecture humaine avant envoi (Accueil.jsx, section des outils).
// La façon de construire (cocréation, objectifs fixés ensemble, itérations rapides) est une intention non éprouvée
// chez un client (consigne de Tom du 5 décembre 2026) : une phrase, sans délai ni étapes.
// Prix : site.config.json, offres.journee-conseil (800 € HT par jour, au temps passé, prix d'exemple ; plus de
// décompte à la demi-journée : Tom, 7 décembre 2026).
//
// QUESTION: (Tom) qui maintient un outil après sa livraison ? La Base Alcoria dit qu'Alcoria ne prend pas la
//   maintenance lourde ni l'astreinte, et l'accueil que les petits ajustements sont compris dans le suivi.
//   Faut-il l'écrire ici, avec un lien vers /suivi-ia/ ?
// QUESTION: (Tom) combien de temps prend un outil comme l'éditeur de rapports ? « D'une demi-journée à quelques
//   jours » (Base Alcoria) valait pour un skill ou un petit outil : la page ne donne aucun délai.
// QUESTION: (Gabriel) la grille disait « 800 € HT par jour et par personne » : par personne d'Alcoria ? L'accueil
//   affiche « 800 €/jour », la page et la grille aussi désormais.
export const page = {
  chemin: 'outils-sur-mesure/',
  titre: "Des outils d'IA sur mesure pour votre entreprise",
  fil: 'Les outils sur mesure',
  description: "Un logiciel fait pour votre métier, où des agents d'IA font l'essentiel du travail. Fabriqué près d'Avignon par Tom et Gabriel.",
  brouillon: true,
  offre: 'journee-conseil',
};

// the report editor, feature by feature (Tom, 7 December 2026)
const EDITEUR = [
  ['Il part des comptes rendus de mission', "Ils arrivent seuls dans l'éditeur. Le rapport s'écrit à partir d'eux et de ce qui a été relevé chez le client."],
  ['Quelques boutons suffisent', "Le consultant clique sur « Mettre en page » ou « Améliorer cette section ». Il relit, corrige et signe."],
  ['Les responsables suivent sans rien demander', "Ils reçoivent le résumé de chaque rapport et l'avancement des projets."],
  ['Chaque rapport sert aux suivants', "Ce qu'un rapport contient complète la fiche du client. Les rapports suivants s'en servent."],
  ['Le client reçoit son rapport', "Le cabinet le lui envoie par un partage sécurisé, et suit les signatures si besoin."],
];

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="outils" bouton="Parlons de votre projet" fil={page.fil} titre={<>Des outils d'IA sur&nbsp;mesure</>}
        intro={<>Un outil sur mesure est un logiciel fait pour votre métier. Vos salariés donnent leurs consignes sur un écran simple, et des agents d'IA font l'essentiel du&nbsp;travail.</>}
        scene={{ nom: 'offre-outils', poster: 'offre-outils.webp' }} />

      {/* what a custom tool is (Tom, 7 December 2026); up to the CRM or the ERP, agents linking to the software kept (Tom, 5 December 2026) */}
      <Bloc id="fabrication" nom="Ce que nous fabriquons" titre={<>Un logiciel simple, et des agents qui&nbsp;travaillent</>}>
        <p>Nous reprenons ce que fait un gros logiciel et le refaisons en plus simple, pour votre façon de travailler. À l'écran, il reste quelques boutons. Derrière, des agents d'IA exécutent les consignes et préparent le&nbsp;travail.</p>
        <p>L'outil est branché sur vos autres logiciels, donc personne ne recopie une information de l'un à&nbsp;l'autre.</p>
      </Bloc>

      {/* Tom, 7 December 2026: we know how to plug into the software in place, and we can also replace it with tools
          made for the company, so that it no longer depends on closed software; said with tact, no publisher named
          (.claude/rules/copy.md, rule 12). The landing's own title (#logiciels). */}
      <Bloc id="logiciels" nom="Vos logiciels" fond titre={<>Nous branchons l'IA sur vos logiciels, ou les remplaçons par des outils à&nbsp;vous</>}>
        <p>Nous savons brancher l'IA sur les logiciels que vous utilisez. Quand l'un d'eux ne vous convient plus, nous pouvons le remplacer par un outil fait pour vous, qui vous&nbsp;appartient.</p>
        <p>Nous pouvons aller jusqu'à repenser votre CRM ou votre ERP autour de l'IA. Des agents relient alors vos nouveaux outils aux logiciels que vous&nbsp;gardez.</p>
      </Bloc>

      {/* the example Tom gave on 7 December 2026; imagined, no client */}
      <Bloc id="exemple" nom="Un exemple" titre={<>L'exemple d'un éditeur de&nbsp;rapports</>}>
        <p>Imaginons un cabinet qui remet un rapport à son client après chaque&nbsp;mission.</p>
        <Liste items={EDITEUR} />
        <p>Nous construisons un outil comme celui-ci pour que le temps de mise en forme et de suivi revienne au métier de&nbsp;chacun.</p>
      </Bloc>

      {/* Miralande Conseil is invented, like its data */}
      <Bloc id="demo" nom="La démo" titre={<>Essayez cet éditeur de&nbsp;rapports</>} fond large>
        <p>Chaque bouton fonctionne. Le cabinet Miralande et ses données sont&nbsp;inventés.</p>
        <div className="demo-outil">
          <iframe src={`${B}demo/outil/?integre`} title="Démo : l'outil de rapports de Miralande Conseil" loading="lazy"></iframe>
        </div>
        <p className="lien-detail demo-outil-lien"><a href={`${B}demo/outil/`} target="_blank" rel="noopener">Ouvrir la démo en plein écran <span aria-hidden="true">→</span></a></p>
        <p className="demo-outil-tel"><Button asChild><a href={`${B}demo/outil/`}>Ouvrir la démo <span className="fl" aria-hidden="true">→</span></a></Button></p>
      </Bloc>

      {/* models built, trained or fed with the company's documents (Tom, 7 December 2026) */}
      <Bloc id="modeles" nom="Les modèles d'IA" titre={<>Des modèles d'IA préparés pour votre&nbsp;entreprise</>}>
        <p>Selon la tâche, nous construisons le modèle d'IA, l'entraînons, ou le faisons travailler sur vos documents. Il répond alors à partir de vos rapports et de vos&nbsp;règles.</p>
      </Bloc>

      {/* the central idea (Tom, 5 December 2026); the human review before sending (Accueil.jsx) */}
      <Bloc id="supervision" nom="Vos équipes" titre={<>Vos équipes gardent la main sur&nbsp;l'IA</>} fond>
        <p>Nous organisons vos outils pour que l'IA prépare le travail. La personne qui la contrôle connaît le métier. Elle juge ce que l'IA produit et en reste responsable. Par exemple, l'IA prépare un devis, et quelqu'un de chez vous le relit avant qu'il&nbsp;parte.</p>
      </Bloc>

      {/* hosting (Tom, 5 December 2026: Alcoria hosts nothing itself), a tool installed this way belongs to the company (Accueil.jsx, « qui vous appartient »), the
          deployed models (.claude/rules/copy.md, rule 6) */}
      <Bloc id="hebergement" nom="L'hébergement" titre={<>Où sont installés vos&nbsp;outils</>}>
        <p>Nous les installons sur votre serveur, ou chez un hébergeur européen où nous mettons tout en place. Le choix dépend de <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel chez&nbsp;vous</a>.</p>
        <p>Un assistant sur vos documents, installé ainsi, vous&nbsp;appartient.</p>
      </Bloc>

      {/* applications in production (.claude/rules/copy.md, rule 6); built from each person's real work (Tom,
          7 December 2026); the way of building is an untested intention (Base Alcoria, « Les outils sur mesure »):
          no delay promised */}
      <Bloc id="construction" nom="La construction" titre={<>Comment nous construisons vos&nbsp;outils</>} fond>
        <p>Tom et Gabriel ont déjà construit et mis en service des applications d'IA. Nous partons de <a href={`${B}audit/`}>l'audit</a>, donc du travail réel de chacun, et fixons les objectifs avec vous. Ensuite, vous essayez l'outil pendant que nous le&nbsp;construisons.</p>
        <p>Après la livraison, nous formons ceux qui s'en servent. Le <a href={lien(B, pages, 'suivi-ia/', 'suivi')}>suivi</a> comprend ses petits&nbsp;ajustements.</p>
      </Bloc>

      {/* a skill is not a tool: simple everyday tasks, built during the training (Tom, 7 December 2026) */}
      <Bloc id="skill" nom="Sans outil" titre={<>Vous n'avez pas toujours besoin d'un&nbsp;outil</>}>
        <p>Pour une tâche simple de tous les jours, un skill suffit. Il décrit votre façon de faire un devis ou un compte rendu, pour que l'IA la refasse comme vous. Nous le fabriquons avec vous pendant <a href={lien(B, pages, 'formation-ia/', 'formation')}>la&nbsp;formation</a>.</p>
        <p>Pour garder vos logiciels tels qu'ils sont, <a href={lien(B, pages, 'agent-ia/', 'outils')}>un agent au quotidien</a> peut s'y&nbsp;brancher.</p>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'demo/audit/', 'formation-ia/', 'donnees-ia/', 'exemples/', 'ia-pour/']} />

      <Prix B={B} demande="outils" lignes={[[
        'La fabrication de vos outils',
        <>Au temps passé. Nous estimons le nombre de jours avec&nbsp;vous.</>,
        'journee-conseil',
      ]]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et chaque mois, nous vous disons ce qui&nbsp;change</Suite>

      <Fin B={B} demande="outils" bouton="Parlons de votre outil" titre={<>Dites-nous quel outil vous&nbsp;manque</>} />
    </main>
  );
}
