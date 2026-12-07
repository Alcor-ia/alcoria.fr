import { Tete, Bloc, Prix, Suite, Fin, lien } from './Offre.jsx';
import cfg from '../../site.config.json';

// La formation, page /formation-ia/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
//
// Sources de chaque fait :
// - En-tête : plus de 150 personnes formées, du développement aux RH en passant par le marketing, note moyenne
//   de 4,81/5 au questionnaire de fin de formation (.claude/rules/copy.md règle 6, chiffres de l'accueil).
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
//   sur mesure), en un paragraphe et pas en fiches ; les skills : plutôt pour les profils techniques, mais on
//   peut accompagner n'importe qui (Tom) ; la définition d'un skill reprend celle de l'accueil.
// - Prix : lus dans site.config.json (grille de Gabriel : offres « atelier-decouverte » et « formation-intra »),
//   groupes de 8 personnes au plus (copy.md règle 7). Rien sur Qualiopi, l'OPCO ou le CPF (copy.md règle 5).
//
// QUESTION: (Gabriel) l'AI Act (règlement (UE) 2024/1689, article 4) demande aux entreprises qui utilisent l'IA
//   de veiller à la maîtrise de l'IA de leur personnel depuis le 2 février 2025. Le « Digital Omnibus » de la
//   Commission (novembre 2025) proposait d'alléger cette obligation : où en est-il ? On ne l'écrit qu'avec un
//   lien et une date sûrs.
// QUESTION: (Tom) la formation se fait-elle toujours dans les locaux du client ? La grille dit « Formation dans
//   vos locaux » (offres.formation-intra), la page ne l'écrit pas pour ne rien figer.
// QUESTION: (Gabriel) le prix d'une journée s'entend-il par groupe de 8 personnes au plus ? La page dit
//   seulement « par groupes de 8 personnes au plus », comme l'accueil.
export const page = {
  chemin: 'formation-ia/',
  titre: "Formation IA pour vos équipes, près d'Avignon",
  fil: 'La formation',
  description: "Formation à l'IA pour vos équipes, sur Claude, ChatGPT, Mistral ou un modèle installé chez vous. Par groupes de 8 au plus, 1 000 € HT la journée.",
  brouillon: true,
  prix: { min: 1000 },
};

// "1 000 € HT la journée, …" -> "1 000", spaces made non-breaking
const montant = s => {
  const n = s.match(/^[\d\s  ]+(?=\s*€)/)[0].trim().replace(/\s/g, ' ');
  return <>{n}&nbsp;€<small>HT</small></>;
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} fil={page.fil} titre={<>Former vos équipes à&nbsp;l'IA</>}
        intro={<>Tom et Gabriel ont formé plus de 150 personnes à l'IA, du développement aux RH en passant par le marketing. Les participants leur ont donné 4,81 sur 5 en moyenne au questionnaire de fin de&nbsp;formation.</>}
        scene={{ nom: 'offre-formation', poster: 'offre-formation.webp' }} />

      <Bloc id="deja" nom="Déjà donnée" titre={<>Une formation que nous avons déjà&nbsp;donnée</>}>
        <p>La première partie expliquait comment marche l'IA, ce qu'elle fait bien et où elle se trompe. Chacun choisissait ensuite une de ses tâches et nous l'aidions à la mener au bout avec&nbsp;l'IA.</p>
      </Bloc>

      <Bloc id="contenu" nom="Le contenu" fond titre={<>Le contenu dépend de votre&nbsp;entreprise</>}>
        <p>Souvent après <a href={`${B}audit/`}>l'audit</a>, nous choisissons avec vous le contenu et l'outil. Nous formons sur Claude, ChatGPT, Mistral ou sur un modèle installé chez&nbsp;vous.</p>
      </Bloc>

      <Bloc id="niveaux" nom="Les niveaux" titre={<>De la découverte aux outils sur&nbsp;mesure</>}>
        <p>Une équipe peut découvrir l'IA et ses failles, choisir ses outils avec nous ou apprendre à s'en servir chaque&nbsp;jour. Si nous vous fabriquons des <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outils sur mesure</a>, nous formons ceux qui s'en servent, ou des référents qui aideront les&nbsp;autres.</p>
      </Bloc>

      <Prix B={B}
        lignes={[
          ['Une journée de formation', null, montant(cfg.offres['formation-intra'].prix)],
        ]}
        note={<>Prix d'exemple, par groupe de 8 personnes au&nbsp;plus.</>} />

      <Suite href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>Puis nous fabriquons vos&nbsp;outils</Suite>

      <Fin B={B} titre={<>Dites-nous qui vous voulez&nbsp;former</>} />
    </main>
  );
}
