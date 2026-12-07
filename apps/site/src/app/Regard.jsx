import { Tete, Bloc, Liens, Fin, lien } from './Offre.jsx';

// La vision d'Alcoria sur l'IA, page /regard-gabriel/ (Gabriel, 5 décembre 2026 : « Pour remplir un peu plus le
// site, tu peux t'inspirer de mon manifeste, lisible ici : https://www.fellow.news/essai »).
// Source unique : son essai « Ce que l'IA révèle de notre condition humaine » (fellow.news/essai, 2026), qu'il a
// désigné. Page signée Gabriel, à la première personne. Dans le menu, c'est l'onglet « Vision » : la vision
// d'Alcoria sur l'IA, dans l'humanité et la société. Elle part de celle de Gabriel, que Tom partage (Tom,
// 7 décembre 2026) : le titre et le chapeau le disent, en « nous ». Le texte de Gabriel, sous le chapeau, ne se
// réécrit pas sans lui ; les liens vers l'audit et les outils sur mesure ont son accord (7 décembre 2026). Chaque
// bloc renvoie à une partie de l'essai :
// - j'avais tort sur mon métier : Préambule, II (les ingénieurs qui délèguent leur code), IV et X (tâches plus
//   simples que nous le pensions). Le chiffre METR de l'essai (II) est laissé de côté : sans lien dans l'essai.
// - locataire ou propriétaire : XVI (modèles ouverts, auditables, réentraînables ; les biais d'un modèle chinois).
// - apprendre : IX (l'erreur, le jugement) et XX (personne n'a la réponse).
// - à nous de choisir : XIX et XX.
// Laissé de côté aussi « ingénieur en data science » (copy.md, règle 6 : faits autorisés sur les fondateurs).
// Laissé de côté (à Gabriel de dire s'il le veut) : le pouvoir et l'alignement (XI, XII), la géopolitique
// (XIII à XV), les relations avec les IA (VI à VIII), le coût d'un poste face à l'IA et les inégalités (IV, X,
// XVII, XVIII). Raison : .claude/rules/copy.md, règle 4 (pas de peur) et le lecteur, un dirigeant de PME.
//
// La scène de l'en-tête (src/3d/scenes/regard-gabriel.js, Tom, 6 décembre 2026) montre les quatre blocs dans l'ordre,
// sans rien ajouter au texte : si un bloc change, sa part de la scène change aussi.
//
// Publiée : Gabriel, auteur, a relu les captures de la PR 14 et validé le 5 décembre 2026 (« Ok vasy merge »).
export const page = {
  chemin: 'regard-gabriel/',
  titre: "La vision d'Alcoria sur l'IA, par Gabriel Desbouis",
  fil: 'Vision',
  description: "Comment Alcoria voit l'IA, dans l'humanité et dans la société. Gabriel Desbouis, cofondateur, reprend quatre idées de son essai personnel.",
  brouillon: false,
  auteur: 'gabriel',
  essai: 'https://www.fellow.news/essai',
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      {/* no contact button up top: the reader has read nothing yet (copy-cutter and story-reviewer, 5 December 2026) */}
      <Tete B={B} fil={page.fil} titre={<>Notre vision de&nbsp;l'IA</>} contact={false}
        intro={<>Cette page dit comment nous voyons l'IA, dans l'humanité et dans la société. Elle part d'un essai personnel de Gabriel, cofondateur d'Alcoria, dont Tom partage la vision. Gabriel en reprend ici quatre&nbsp;idées.</>}
        scene={{ nom: 'regard-gabriel', poster: 'regard-gabriel.webp' }} />

      {/* essai : préambule (« j'admets que j'ai eu tort »), II (les ingénieurs qui délèguent leur code, 2025),
          IV §4 (tâches plus simples que nous le pensions), X §3 (textes rédigés selon des conventions, analyses
          selon des méthodologies codifiables : « exactement ce que les systèmes d'IA font de mieux ») */}
      <Bloc id="metier" titre="J'avais tort sur mon propre&nbsp;métier">
        <p>Mon métier, c'est concevoir des modèles d'IA et écrire du code. Je croyais ce travail hors de portée des&nbsp;machines.</p>
        <p>En 2025, certains des meilleurs ingénieurs que je connais confiaient déjà presque tout leur code à&nbsp;l'IA.</p>
        <p>La plupart de nos tâches intellectuelles sont peut-être plus simples que nous le pensions. Rédiger selon des conventions ou analyser selon une méthode, c'est ce que l'IA fait le&nbsp;mieux.</p>
      </Bloc>

      {/* essai, XVI §2, §4 et §5 (« le risque ne disparaît pas, il devient gérable » ; « Je ne dis pas que c'est
          simple. Cela suppose des compétences, des infrastructures ») */}
      <Bloc id="proprietaire" titre="Louer une IA ou la&nbsp;posséder" fond>
        <p>Avec une IA fermée, vous envoyez vos demandes à une machine que vous ne voyez pas. Le fournisseur peut changer ses prix ou ses réponses, ou vous couper l'accès. Vous êtes&nbsp;locataire.</p>
        <p>Une IA ouverte se télécharge. Elle tourne sur vos propres serveurs, et vous pouvez l'inspecter et la corriger. Vous devenez propriétaire de ce que vous&nbsp;installez.</p>
        <p>Elle garde les biais de ceux qui l'ont entraînée. Mais vous pouvez les voir et les corriger, et le risque devient gérable. Je ne dis pas que c'est simple. Il faut des compétences et des&nbsp;serveurs.</p>
        <Liens liens={[
          [lien(B, pages, 'outils-sur-mesure/', 'outils'), 'Les outils sur mesure, qui vous appartiennent'],
          [lien(B, pages, 'donnees-ia/', 'donnees'), "Vos données et l'IA"],
        ]} />
      </Bloc>

      {/* essai, IX §1 et §3 ; XX (« Je n'ai pas les réponses. Personne ne les a, et il faut se méfier de ceux qui
          prétendent le contraire. ») */}
      <Bloc id="apprendre" titre="Apprendre demande encore un&nbsp;effort">
        <p>On comprend en se trompant. Si l'IA donne toutes les réponses, comment former son propre&nbsp;jugement&nbsp;?</p>
        <p>Je n'ai pas la réponse. Personne ne l'a, et il faut se méfier de ceux qui prétendent le&nbsp;contraire.</p>
      </Bloc>

      {/* essai, XIX §3 et §4, XX ; l'essai complet : 6 663 mots, environ 30 minutes à 230 mots par minute */}
      <Bloc id="choix" titre="À nous de&nbsp;choisir" fond>
        <p>L'IA peut nous libérer de tâches ingrates et répétitives. Elle peut aussi nous rendre&nbsp;passifs.</p>
        <p>Tout dépendra des choix que nous ferons, ou que nous laisserons&nbsp;faire.</p>
        <p>L'essai va plus loin, jusqu'au pouvoir et à ce qui nous rend&nbsp;humains.</p>
        <p><a href={page.essai} rel="noopener">Lire l'essai complet, 30&nbsp;minutes <span aria-hidden="true">↗</span></a></p>
        <Liens liens={[[`${B}audit/`, "Comment se passe l'audit"]]} />
      </Bloc>

      <Fin B={B} bouton="Parlons de votre projet" titre="Parlons de votre&nbsp;entreprise" />
    </main>
  );
}
