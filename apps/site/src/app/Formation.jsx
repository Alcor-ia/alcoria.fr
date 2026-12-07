import { Tete, Bloc, Liste, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';

// La formation, page /formation-ia/. Brouillon : construite seulement avec --drafts, en noindex.
// Sources de chaque fait :
// - une journée par groupe de 8 au plus, jamais de demi-journée, dans les bureaux du client de préférence (plus
//   efficace) ; à distance possible, au choix de l'entreprise, mais alors pour tout le groupe : pas de groupe
//   moitié sur place, moitié à distance ; prix indépendant du nombre de formateurs, but d'autonomie sur les petits skills, aide aux personnes peu techniques : réponses de Tom du
//   7 décembre 2026 ;
// - le déroulé déjà donné (théorie puis pratique accompagnée) et les exemples par profil (développeurs, RH,
//   marketing) : Base Alcoria, repris des fiches de formation, en pause depuis le 7 décembre 2026 ;
// - les niveaux : ceux de l'accueil ; les skills plutôt pour les profils techniques, tout le monde accompagné (Tom) ;
// - le nombre de personnes formées et la note sont dans le bloc de preuve, à côté du bouton, pas dans la phrase.
// Aucun programme, aucun horaire : le contenu se décide avec chaque entreprise.
export const page = {
  chemin: 'formation-ia/',
  titre: "Formation IA pour vos équipes, près d'Avignon",
  fil: 'La formation',
  description: "Formation à l'IA dans vos bureaux, une journée par groupe de 8 personnes au plus, sur Claude, ChatGPT, Mistral ou une IA installée chez vous.",
  brouillon: true,
  offre: 'formation-intra',
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="formation" preuve bouton="Demander une formation" fil={page.fil} titre={<>Former vos équipes à&nbsp;l'IA</>}
        intro={<>Nous formons vos équipes dans vos bureaux, une journée par groupe. Nous avons déjà formé des développeurs, des RH et des équipes&nbsp;marketing.</>}
        scene={{ nom: 'offre-formation', poster: 'offre-formation.webp' }} />

      <Bloc id="journee" nom="La journée" titre={<>Une journée par groupe, dans vos&nbsp;bureaux</>}>
        <p>Nous formons par groupes de 8 personnes au plus. Chaque groupe a sa journée&nbsp;entière.</p>
        <p>Nous préférons venir dans vos bureaux, où la journée est plus efficace. La formation peut aussi se faire à distance. C'est vous qui&nbsp;choisissez.</p>
        <p>Tout le groupe est alors sur place, ou tout le groupe à distance. Nous évitons de mélanger les&nbsp;deux.</p>
      </Bloc>

      <Bloc id="deja" nom="Le déroulé" fond titre={<>Le déroulé d'une formation que nous avons&nbsp;donnée</>}>
        <p>D'abord, nous expliquions comment marche l'IA, ce qu'elle fait bien et où elle se trompe. Ensuite, chacun choisissait une de ses tâches. Nous l'aidions à la mener à bien avec&nbsp;l'IA.</p>
        <p>Nous adaptons les exemples à chaque&nbsp;métier.</p>
        <Liste items={[
          ['Avec des développeurs', <>Écrire un ticket, rédiger le compte rendu d'un sprint, écrire un skill de tests automatisés. Coder avec <Marque B={B} nom="claude">Claude&nbsp;Code</Marque> plutôt que dans VS&nbsp;Code ou IntelliJ. Le développeur écrit moins de lignes, conçoit l'architecture et renforce les tests de bout en bout qui vérifient le travail des&nbsp;agents.</>],
          ['Avec des RH', <>Rédiger des mails, ou planifier des réunions depuis l'IA, reliée à <Marque B={B} nom="outlook">Outlook</Marque>.</>],
          ['Avec une équipe marketing', <>Monter une vidéo avec <Marque B={B} nom="claude">Claude&nbsp;Code</Marque>.</>],
        ]} />
      </Bloc>

      <Bloc id="contenu" nom="Le contenu" titre={<>Le contenu de la formation dépend de votre&nbsp;entreprise</>}>
        <p>Nous choisissons ensemble le contenu et l'outil d'IA, souvent après notre <a href={`${B}audit/`}>audit</a>. Nous formons vos équipes sur <Marque B={B} nom="claude">Claude</Marque>, <Marque B={B} nom="openai">ChatGPT</Marque>, <Marque B={B} nom="mistral">Mistral</Marque> ou une IA installée chez&nbsp;vous.</p>
        <p>Le choix de l'outil dépend aussi de <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel chez&nbsp;vous</a>.</p>
      </Bloc>

      <Bloc id="niveaux" nom="Les formations" fond titre={<>Du premier pas avec l'IA aux outils sur&nbsp;mesure</>}>
        <Liste items={[
          ["Pour mettre un pied dans l'IA", <>Pour toute l'équipe. Nous expliquons comment marche l'IA, ses forces et ses&nbsp;failles.</>],
          ['Pour choisir vos outils', <>Nous essayons avec vous les outils&nbsp;disponibles.</>],
          ["Pour travailler avec l'IA tous les jours", <>Théorie et pratique sur l'outil choisi. Chacun y fabrique son&nbsp;skill.</>],
          ['Sur vos propres documents', <>Vos rapports, vos devis ou vos relances. Nous partons des vôtres et voyons ce que l'IA peut en&nbsp;reprendre.</>],
          ['Pour écrire vos propres skills', <>Surtout pour les profils techniques. Nous y accompagnons aussi ceux qui ne le sont&nbsp;pas.</>],
          ['Pour vos outils sur mesure', <>Nous formons chaque personne qui se sert de vos <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outils sur mesure</a>, ou des référents qui aideront les&nbsp;autres.</>],
        ]} />
      </Bloc>

      <Bloc id="skill" nom="Votre skill" titre={<>Chacun fabrique son skill pendant la&nbsp;journée</>}>
        <p>Un skill décrit votre façon de faire une tâche, un devis ou un compte rendu, pour que l'IA la refasse comme vous. Pendant la journée, chacun fabrique avec nous celui qui lui servira le plus. C'est compris dans la&nbsp;formation.</p>
        <p>Nous voulons que chacun sache ensuite fabriquer seul ses petits skills. Nous aidons les personnes peu à l'aise avec la technique à faire les&nbsp;leurs.</p>
        <p>Un skill sert aux tâches simples de tous les jours. Pour un travail plus lourd, nous fabriquons un <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outil sur&nbsp;mesure</a>.</p>
        {pages?.['exemples/'] && <p className="lien-detail"><a href={`${B}exemples/`}>Voir des exemples de skills <span aria-hidden="true">→</span></a></p>}
      </Bloc>

      <Bloc id="apres" nom="Après" fond titre={<>Ce que vos équipes savent faire&nbsp;ensuite</>}>
        <p>Chacun sait quelles tâches il peut confier à l'IA. Vos équipes rangent leurs skills dans un dossier commun, où chaque service trouve ceux des&nbsp;autres.</p>
        <p>Chacun apprend aussi à repérer ce qu'il recopie d'un logiciel à l'autre. Une assistante qui ressaisit les commandes reçues par mail le signale à son&nbsp;responsable.</p>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['exemples/', 'audit/', 'donnees-ia/', 'suivi-ia/']} />

      <Prix B={B} demande="formation"
        lignes={[
          ['Une journée de formation', <>Pour un groupe de 8 personnes au plus. Le prix est le même, que nous venions à un ou à deux. Le skill que chacun fabrique est&nbsp;compris.</>, 'formation-intra'],
        ]} />

      <Suite href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>Puis nous fabriquons vos&nbsp;outils</Suite>

      <Fin B={B} demande="formation" bouton="Demander une formation" titre={<>Dites-nous qui vous voulez&nbsp;former</>} />
    </main>
  );
}
