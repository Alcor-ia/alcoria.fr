import { Tete, Bloc, Liste, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';

// La formation, page /formation-ia/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
//
// Sources de chaque fait :
// - En-tête : la phrase ne dit que qui a été formé (développeurs, RH, marketing : chiffres de l'accueil, Base
//   Alcoria). Le nombre (plus de 150) et la note (4,81/5, .claude/rules/copy.md règle 6) sont dans le bloc de
//   preuve de l'accueil, à côté du bouton (Tom, 7 décembre 2026 : « le nombre et la moyenne remet le social
//   proof comme landing page »).
// - « Une formation qu'on a déjà donnée » : Base Alcoria, 3 décembre 2026 (formation donnée en interne : théorie
//   sur le fonctionnement d'un modèle de langue, ses capacités, biais et failles, puis pratique accompagnée où
//   chacun mène une de ses tâches au bout ; profils développeurs, RH, marketing ; après, chacun sait quelles
//   tâches l'IA peut reprendre). Écrit au passé, sans lieu ni entreprise (copy.md règle 6).
// - « Le contenu dépend de votre entreprise » : Tom, 4 et 5 décembre 2026 (pas de format ni de programme figé ;
//   contenu et outil décidés pour chaque entreprise, souvent après l'audit ; Claude, ChatGPT, Mistral ou modèle
//   local). Activité future : écrite en grandes lignes, sans programme, durée ni déroulé (consigne de Tom du
//   5 décembre 2026 : ne pas figer ce qui n'a pas encore été testé chez un client).
// - « De la découverte aux outils sur mesure » : les niveaux cités par Tom sur l'accueil (mettre un pied dans
//   l'IA, choisir ses outils, travailler avec tous les jours, former les utilisateurs ou des référents des outils
//   sur mesure), en liste, avec les titres de l'accueil ; les skills : plutôt pour les profils techniques, mais on
//   peut accompagner n'importe qui (Tom) ; la définition d'un skill reprend celle de l'accueil.
// - « Chacun fabrique son skill » : Tom, 7 décembre 2026 (un skill se construit pendant la formation, c'est
//   compris : fabrication et formation sur le skill le plus rentable pour l'employé ; un skill n'est pas un
//   outil sur mesure, il sert aux tâches simples de tous les jours).
// - Prix : lu dans site.config.json (offres.formation-intra : 1 000 € HT la journée pour un groupe de 8, prix
//   d'exemple ; plus de demi-journée de découverte, Tom, 7 décembre 2026), groupes de 8 personnes au plus (copy.md règle 7). Rien sur Qualiopi, l'OPCO ou le CPF (copy.md règle 5).
//
// QUESTION: (Gabriel) l'AI Act (règlement (UE) 2024/1689, article 4) demande aux entreprises qui utilisent l'IA
//   de veiller à la maîtrise de l'IA de leur personnel depuis le 2 février 2025. Le « Digital Omnibus » de la
//   Commission (novembre 2025) proposait d'alléger cette obligation : où en est-il ? On ne l'écrit qu'avec un
//   lien et une date sûrs.
// QUESTION: (Gabriel) le skill fabriqué pendant la formation est compris dans le prix de la journée (Tom,
//   7 décembre 2026). La grille garde « Skill supplémentaire, hors formation, 800 € HT » (offres) : cette ligne
//   reste-t-elle ? La page ne l'affiche pas.
// QUESTION: (Tom) la formation se fait-elle toujours dans les locaux du client ? La grille dit « Formation dans
//   vos locaux » (offres.formation-intra), la page ne l'écrit pas pour ne rien figer.
// QUESTION: (Gabriel) le prix d'une journée s'entend-il par groupe de 8 personnes au plus ? La page dit
//   seulement « par groupes de 8 personnes au plus », comme l'accueil.
export const page = {
  chemin: 'formation-ia/',
  titre: "Formation IA pour vos équipes, près d'Avignon",
  fil: 'La formation',
  description: "Formation à l'IA pour vos équipes, sur Claude, ChatGPT, Mistral ou un modèle installé chez vous. Par groupes de 8 personnes au plus.",
  brouillon: true,
  offre: 'formation-intra',
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="formation" preuve bouton="Demander une formation" fil={page.fil} titre={<>Former vos équipes à&nbsp;l'IA</>}
        intro={<>Tom et Gabriel ont déjà formé à l'IA des développeurs, des RH et des équipes&nbsp;marketing.</>}
        scene={{ nom: 'offre-formation', poster: 'offre-formation.webp' }} />

      <Bloc id="deja" nom="Déjà donnée" titre={<>Le déroulé d'une formation que nous avons&nbsp;donnée</>}>
        <p>D'abord, nous expliquions comment marche l'IA, ce qu'elle fait bien et où elle se trompe. Ensuite, chacun choisissait une de ses tâches. Nous l'aidions à la mener à bien avec&nbsp;l'IA.</p>
      </Bloc>

      <Bloc id="contenu" nom="Le contenu" fond titre={<>Le contenu de la formation dépend de votre&nbsp;entreprise</>}>
        <p>Nous choisissons ensemble le contenu et l'outil d'IA, souvent après notre <a href={`${B}audit/`}>audit</a>. Nous formons vos équipes sur <Marque B={B} nom="claude">Claude</Marque>, <Marque B={B} nom="openai">ChatGPT</Marque>, <Marque B={B} nom="mistral">Mistral</Marque> ou une IA installée chez&nbsp;vous.</p>
        <p>Le choix de l'outil dépend aussi de <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel chez&nbsp;vous</a>.</p>
        {pages?.['formations/'] && <p className="lien-detail"><a href={`${B}formations/`}>Voir les fiches de nos formations <span aria-hidden="true">→</span></a></p>}
      </Bloc>

      {/* the four levels of the landing (Tom, 5 December 2026), same titles */}
      <Bloc id="niveaux" nom="Les niveaux" titre={<>Du premier pas avec l'IA aux outils sur&nbsp;mesure</>}>
        <Liste items={[
          ["Pour mettre un pied dans l'IA", <>Une formation courte pour comprendre comment elle marche, ses forces et ses&nbsp;failles.</>],
          ['Pour choisir vos outils', <>Nous essayons avec vous les outils&nbsp;disponibles.</>],
          ["Pour travailler avec l'IA tous les jours", <>Théorie et pratique sur l'outil choisi. Chacun y fabrique son&nbsp;skill.</>],
          ['Pour vos outils sur mesure', <>Nous formons chaque personne qui se sert de vos <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outils sur mesure</a>, ou des référents qui aideront les&nbsp;autres.</>],
        ]} />
      </Bloc>

      {/* Tom, 7 December 2026: the skill is built during the training, it is included; a skill is not a custom tool */}
      <Bloc id="skill" nom="Votre skill" fond titre={<>Chacun fabrique son skill pendant la&nbsp;formation</>}>
        <p>Un skill décrit votre façon de faire une tâche, un devis ou un compte rendu, pour que l'IA la refasse comme vous. Pendant la formation, chacun fabrique avec nous celui qui lui servira le plus, puis apprend à s'en servir. C'est compris dans la&nbsp;formation.</p>
        <p>Un skill sert aux tâches simples de tous les jours. Pour un travail plus lourd, nous fabriquons un <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outil sur&nbsp;mesure</a>.</p>
        {pages?.['exemples/'] && <p className="lien-detail"><a href={`${B}exemples/`}>Voir des exemples de skills <span aria-hidden="true">→</span></a></p>}
      </Bloc>

      <Voisins B={B} pages={pages} vers={['formations/', 'exemples/', 'audit/', 'donnees-ia/', 'suivi-ia/', 'ia-pour/']} />

      <Prix B={B} demande="formation"
        lignes={[
          ['Une journée de formation', <>Pour un groupe de 8 personnes au plus. Le skill que chacun fabrique est&nbsp;compris.</>, 'formation-intra'],
        ]} />

      <Suite href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>Puis nous fabriquons vos&nbsp;outils</Suite>

      <Fin B={B} demande="formation" bouton="Demander une formation" titre={<>Dites-nous qui vous voulez&nbsp;former</>} />
    </main>
  );
}
