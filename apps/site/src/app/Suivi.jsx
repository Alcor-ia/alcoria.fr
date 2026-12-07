import { Tete, Bloc, Liens, Prix, Suite, Fin, lien } from './Offre.jsx';

// Le suivi, page /suivi-ia/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Faits, tous écrits par Tom ou Gabriel :
// - une des grandes propositions d'Alcoria ; l'IA bouge vite, ils suivent ce qui sort ; une newsletter chaque
//   mois (jamais « lettre ») ; un point fait pour l'entreprise sur ce que ces nouveautés changent à ce qui a été
//   mis en place ; petits ajustements compris ; reformer une équipe ou faire évoluer un outil = une proposition
//   (messages et commentaires de Tom, 4 et 5 décembre 2026 ; section suivi de l'accueil).
// - la newsletter : ce qui a changé dans l'IA, les skills utiles (Gabriel) ; le point : faut-il se former, que
//   peut-on ajouter aux outils en place (Tom) (Base Alcoria, « Suivi mensuel », 3 décembre 2026).
// - un skill = une tâche (un rapport, un devis) écrite pour que l'IA la refasse comme vous (Tom, 5 décembre 2026).
// Consigne de Tom du 5 décembre 2026 : le contenu exact de la newsletter et du point n'est pas éprouvé. Donc ni
// rubriques, ni fréquence de rendez-vous, ni livrable, ni durée.
// Prix : site.config.json, prestation « Suivi » (« à partir de 300 € HT par mois »).
//
// QUESTION: (Tom) le suivi est-il ouvert à une entreprise qui n'a encore rien mis en place avec Alcoria, ou
//   seulement après une formation ou un outil ? La page laisse entendre la seconde réponse.
// QUESTION: (Gabriel) la grille garde une ligne « Suivi des skills, 300 € HT par mois, engagement 12 mois »
//   (offres.suivi-skills). L'engagement de 12 mois vaut-il pour ce suivi ? La page n'en parle pas.
//
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
export const page = {
  chemin: 'suivi-ia/',
  titre: "Le suivi de l'IA chaque mois",
  fil: 'Le suivi',
  description: "Chaque mois, une newsletter sur les nouveautés de l'IA et un point sur ce qu'elles changent chez vous. Petits ajustements compris, dès 300 € HT.",
  brouillon: true,
  prix: { min: 300, mois: true },
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} bouton="Parler de votre suivi" fil={page.fil} titre={<>Le suivi de l'IA et de vos outils, chaque&nbsp;mois</>}
        intro={<>Nous suivons les nouveautés de l'IA et regardons ce qu'elles changent pour les outils installés chez&nbsp;vous.</>}
        scene={{ nom: 'offre-suivi', poster: 'offre-suivi.webp' }} />

      {/* newsletter: what changed in AI, useful skills (Gabriel) */}
      <Bloc id="newsletter" nom="La newsletter" titre={<>Une newsletter chaque&nbsp;mois</>}>
        <p>Elle fait le tour de ce qui a changé dans l'IA. Elle signale aussi les skills qui pourraient vous servir, ces tâches écrites pour que l'IA les refasse comme&nbsp;vous.</p>
      </Bloc>

      {/* the point made for the company: training needed? what to add to the tools in place (Tom) */}
      <Bloc id="point" nom="Le point" titre={<>Chaque mois, un point sur vos&nbsp;outils</>} fond>
        <p>Nous vous disons ce qu'il serait utile d'ajouter à vos outils, et si une équipe gagnerait à refaire une&nbsp;formation.</p>
      </Bloc>

      {/* small adjustments included, bigger change = a proposal (Tom, 4 and 5 December 2026) */}
      <Bloc id="ajustements" nom="Les ajustements" titre={<>Les petits ajustements sont compris dans le&nbsp;prix</>}>
        <p>Pour faire évoluer un outil ou former une équipe de nouveau, nous vous faisons une&nbsp;proposition.</p>
        <Liens liens={[
          [lien(B, pages, 'outils-sur-mesure/', 'outils'), 'Les outils sur mesure'],
          [lien(B, pages, 'formation-ia/', 'formation'), 'La formation de vos équipes'],
        ]} />
      </Bloc>

      <Prix B={B} note={<>Ce prix est donné à titre d'exemple.</>} lignes={[
        ['Le suivi', null, <><small>à partir de </small>300&nbsp;€<small>HT/mois</small></>],
      ]} />

      <Suite href={lien(B, pages, 'donnees-ia/', 'donnees')}>Vous savez ce qui peut sortir de chez&nbsp;vous</Suite>

      <Fin B={B} bouton="Demander le suivi" titre={<>Vous souhaitez un suivi de vos outils&nbsp;?</>} />
    </main>
  );
}
