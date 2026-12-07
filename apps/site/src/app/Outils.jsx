import { Tete, Bloc, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Button } from './ui/button.jsx';

// Les outils sur mesure, page /outils-sur-mesure/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
//
// Faits, tous écrits par Tom ou Gabriel :
// - la gamme, du skill aux applications complexes, jusqu'à la refonte d'un CRM, d'un ERP ou du système
//   d'information autour de l'IA ; un seul outil ou plusieurs ; des agents qui relient ces outils à ceux qu'on garde ;
//   l'IA exécute, l'humain supervise et garde le savoir, la responsabilité et le jugement (message de Tom du
//   5 décembre 2026) ;
// - un skill = une tâche (un rapport, un devis, une présentation) écrite pour que l'IA la refasse comme vous ;
//   un assistant sur vos documents peut rendre indépendant de Microsoft (Base Alcoria, Accueil.jsx) ;
// - hébergement : sur le serveur du client ou chez un hébergeur cloud européen qu'Alcoria met en place ; Alcoria
//   n'héberge rien elle-même (Tom, 5 décembre 2026) ;
// - applications d'IA mises en production, modèles déployés qui gardent les données en interne (.claude/rules/copy.md, règle 6) ;
// - la relecture humaine avant envoi (Accueil.jsx, section des outils).
// La façon de construire (cocréation, objectifs fixés ensemble, itérations rapides) est une intention non éprouvée
// chez un client (consigne de Tom du 5 décembre 2026) : une phrase, sans délai ni étapes.
// Prix : site.config.json, prestation « Outils sur mesure » (à partir de 1 500 € HT, sur devis au-delà).
//
// QUESTION: (Tom) qui maintient un outil après sa livraison ? La Base Alcoria dit qu'Alcoria ne prend pas la
//   maintenance lourde ni l'astreinte, et l'accueil que les petits ajustements sont compris dans le suivi.
//   Faut-il l'écrire ici, avec un lien vers /suivi-ia/ ?
// QUESTION: (Tom) l'assistant sur vos documents remplace quoi chez Microsoft (Copilot, SharePoint, la recherche
//   dans les fichiers) ? Un exemple rendrait la phrase plus parlante.
// QUESTION: (Gabriel) faut-il afficher le skill supplémentaire à 800 € HT (site.config.json, offres) ? La page
//   n'affiche que « à partir de 1 500 € HT ».
export const page = {
  chemin: 'outils-sur-mesure/',
  titre: "Des outils d'IA sur mesure pour votre entreprise",
  fil: 'Les outils sur mesure',
  description: "Tom et Gabriel fabriquent vos outils d'IA près d'Avignon, du skill pour une tâche à la refonte d'un CRM ou d'un ERP. 800 € HT par jour.",
  brouillon: true,
  prix: { min: 800 },
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} bouton="Parler de votre projet" fil={page.fil} titre={<>Des outils d'IA sur&nbsp;mesure</>}
        intro={<>Tom et Gabriel fabriquent vos outils d'IA. Cela va d'un outil pour une seule tâche, comme vos rapports, à la refonte de votre logiciel de gestion&nbsp;(ERP).</>}
        scene={{ nom: 'offre-outils', poster: 'offre-outils.webp' }} />

      {/* the range: Tom's message of 5 December 2026; the skill as defined on the landing page */}
      <Bloc id="fabrication" nom="Ce que nous fabriquons" titre={<>Ce que nous&nbsp;fabriquons</>}>
        <p>Le plus petit outil que nous fabriquons est un skill. Il décrit une de vos tâches, un rapport par exemple, pour que l'IA la fasse comme&nbsp;vous.</p>
        <p>Nous fabriquons aussi des applications plus grandes, jusqu'à repenser votre CRM ou votre ERP autour de l'IA. Des agents d'IA relient ces nouveaux outils aux logiciels que vous&nbsp;gardez.</p>
        <p>Pour garder vos logiciels tels qu'ils sont, <a href={lien(B, pages, 'agent-ia/', 'outils')}>un agent au quotidien</a> peut s'y&nbsp;brancher.</p>
      </Bloc>

      {/* Miralande Conseil is invented, like its data */}
      <Bloc id="exemple" nom="Un exemple" titre={<>Essayez l'outil de rapports d'un cabinet de&nbsp;conseil</>} large>
        <p>Chaque bouton fonctionne. Le cabinet Miralande et ses données sont&nbsp;inventés.</p>
        <div className="demo-outil">
          <iframe src={`${B}demo/outil/`} title="Démo : l'outil de rapports de Miralande Conseil" loading="lazy"></iframe>
        </div>
        <p className="lien-detail demo-outil-lien"><a href={`${B}demo/outil/`} target="_blank" rel="noopener">Ouvrir la démo en plein écran <span aria-hidden="true">→</span></a></p>
        <p className="demo-outil-tel"><Button asChild><a href={`${B}demo/outil/`}>Ouvrir la démo <span className="fl" aria-hidden="true">→</span></a></Button></p>
      </Bloc>

      {/* the central idea (Tom, 5 December 2026); the human review before sending (Accueil.jsx) */}
      <Bloc id="supervision" nom="Vos équipes" titre={<>Vos équipes gardent la main sur&nbsp;l'IA</>} fond>
        <p>Nous organisons vos outils pour que l'IA prépare le travail. La personne qui la contrôle connaît le métier. Elle juge ce que l'IA produit et en reste responsable. Par exemple, l'IA prépare un devis, et quelqu'un de chez vous le relit avant qu'il&nbsp;parte.</p>
      </Bloc>

      {/* hosting (Tom, 5 December 2026: Alcoria hosts nothing itself), the Microsoft line (Accueil.jsx), the
          deployed models (.claude/rules/copy.md, rule 6) */}
      <Bloc id="hebergement" nom="L'hébergement" titre={<>Où sont installés vos&nbsp;outils</>}>
        <p>Nous les installons sur votre serveur, ou chez un hébergeur européen où nous mettons tout en place. Le choix dépend de <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel chez&nbsp;vous</a>.</p>
        <p>Installé ainsi, un assistant sur vos documents peut vous rendre indépendant de&nbsp;Microsoft.</p>
      </Bloc>

      {/* applications in production (.claude/rules/copy.md, rule 6); the way of building is an untested intention
          (Base Alcoria, « Les outils sur mesure »): one sentence, no delay promised */}
      <Bloc id="construction" nom="La construction" titre={<>Comment nous construisons vos&nbsp;outils</>}>
        <p>Tom et Gabriel ont déjà construit et mis en service des applications d'IA. Nous fixons d'abord les objectifs avec vous. Ensuite, vous essayez l'outil pendant que nous le&nbsp;construisons.</p>
      </Bloc>

      <Prix B={B} note={<>Prix d'exemple. Nous estimons le nombre de jours avec&nbsp;vous.</>} lignes={[[
        'La fabrication de vos outils',
        <>Au temps passé, par jour et par&nbsp;personne.</>,
        <>800&nbsp;€<small>HT/jour</small></>,
      ]]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et chaque mois, nous vous disons ce qui&nbsp;change</Suite>

      <Fin B={B} bouton="Décrire votre besoin" titre={<>Dites-nous quel outil vous&nbsp;manque</>} />
    </main>
  );
}
