import { Tete, Bloc, Voisins, Suite, Fin, lien } from './Offre.jsx';
import { Frise } from './Frise.jsx';
import { Faq } from './Faq.jsx';
import { Marque } from './Marque.jsx';
import { Bande, fournisseurs, outilsIA } from './Logos.jsx';
import { DEFINITIONS } from './commun.js';

// Sources of the facts:
// - one day per group of 8 at most, never half a day, in the client's offices by preference; remote if the company
//   chooses it, then for the whole group; same price with one or two trainers; the goal that everyone writes their
//   small skills alone, with help for the less technical: Tom, 7 December 2026;
// - the course of the day and the examples by trade (developers, HR, marketing): Base Alcoria, from the training
//   sheets paused on 7 December 2026; social media content for marketing: Tom, 9 December 2026;
// - the central promise is the landing's (#formation), the steps after the day are its former levels.
// No programme and no timetable: the content is decided with each company.
export const page = {
  chemin: 'formation-ia/',
  titre: "Formation IA pour vos équipes, près d'Avignon",
  fil: 'La formation',
  description: "Formation à l'IA dans vos bureaux, une journée par groupe de 8 personnes au plus, sur Claude, ChatGPT, Mistral ou une IA installée chez vous.",
  brouillon: false,
  offre: 'formation-intra',
};

const ETAPES = [
  { id: 'comprendre', titre: "Comprendre l'IA", texte: "Comment elle marche, où elle se trompe, et comment bien travailler avec elle, quel que soit l'outil.", logos: ['claude', 'openai', 'mistral'] },
  { id: 'tache', titre: 'Choisir une de ses tâches', texte: 'Chacun part de son propre travail, un devis ou un compte rendu.', logos: ['document'] },
  { id: 'automatiser', titre: "L'automatiser avec nous", texte: "Chacun en fait un skill, qui décrit sa façon de faire pour que l'IA la refasse.", logos: ['skill'] },
  { id: 'plus-loin', titre: 'Aller plus loin', texte: 'Des formations plus poussées existent, selon vos besoins.', logos: ['instructions'] },
  { id: 'outils', titre: 'Se servir de vos outils sur mesure', texte: "Nous formons chaque personne qui s'en sert, ou des référents.", lien: 'outils-sur-mesure/', logos: ['alcoria'] },
];

export function Page({ B, pages }) {
  const outils = lien(B, pages, 'outils-sur-mesure/', 'outils');
  return (
    <main id="top" className="audit-p p-formation">
      <Tete B={B} demande="formation" preuve bouton="Demander une formation" fil={page.fil} titre={<>Former vos équipes à&nbsp;l'IA</>}
        intro={<>Dans vos bureaux, une journée par groupe de 8 personnes au&nbsp;plus.</>}
        scene={{ nom: 'offre-formation', poster: 'offre-formation.webp' }} />

      <Bloc id="formation" nom="La formation" large titre={<>Du premier pas avec l'IA aux outils sur&nbsp;mesure</>}>
        <p>Chacun comprend ce que l'IA change dans son travail, puis repart avec une de ses tâches&nbsp;automatisée.</p>
        <Frise B={B} etapes={ETAPES} courte colonnes={5} />
      </Bloc>

      <Bloc id="ia" nom="Vos IA" fond large titre={<>Les IA que vous utilisez peut-être&nbsp;déjà</>} dessous={
        <div className="logiciels-bandes">
          <Bande B={B} nom="Fournisseurs d'IA" items={fournisseurs} noms />
          <Bande B={B} nom="Outils d'IA" items={outilsIA} />
        </div>
      }>
        <p>Nous vous apprenons à en tirer le meilleur, ou choisissons ensemble celles qui conviennent à votre&nbsp;entreprise.</p>
      </Bloc>

      <Bloc id="metiers" nom="Par métier" large titre={<>Des exemples pris dans votre&nbsp;métier</>}>
        <ul className="p-formation-metiers">
          <li><h3>Développeurs</h3><p>Coder avec <Marque B={B} nom="claude">Claude&nbsp;Code</Marque> et écrire les tests qui vérifient les&nbsp;agents.</p></li>
          <li><h3>RH</h3><p>Rédiger ses mails et planifier ses réunions depuis l'IA, reliée à <Marque B={B} nom="outlook">Outlook</Marque>.</p></li>
          <li><h3>Marketing</h3><p>Créer le contenu des réseaux sociaux et monter une vidéo avec <Marque B={B} nom="claude">Claude&nbsp;Code</Marque>.</p></li>
        </ul>
      </Bloc>

      <Bloc id="questions" nom="Questions" fond titre={<>Vos questions sur la&nbsp;formation</>}>
        <Faq questions={[
          { q: "Qu'est-ce qu'un skill ?", r: <>
            <p id="skill">{DEFINITIONS.skill} Chacun fabrique le sien avec nous pendant la journée, c'est&nbsp;compris.</p>
            <p>Pour un travail plus lourd, nous construisons un <a href={outils}>outil sur&nbsp;mesure</a>.</p>
            {pages?.['exemples/'] && <p><a href={`${B}exemples/`}>Voir des exemples de skills</a></p>}
          </> },
          { q: 'Sur quelle IA formez-vous ?', r: <>
            <p>La formation vaut pour toutes. Chacun y apprend comment travailler avec l'IA, avec le cadre « 4D » d'<a href="https://www.anthropic.com/learn" rel="noopener">Anthropic</a>. Si vos outils changent, vos équipes savent toujours s'en&nbsp;servir.</p>
            <p>Nous formons ensuite à vos outils : <Marque B={B} nom="claude">Claude</Marque>, <Marque B={B} nom="openai">ChatGPT</Marque>, <Marque B={B} nom="mistral">Mistral</Marque>, ou les nôtres. Nous les choisissons ensemble, selon <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel chez&nbsp;vous</a>.</p>
          </> },
          { q: 'Et à distance ?', r: 'Oui, pour tout le groupe à la fois. Nous préférons venir dans vos bureaux.' },
          { q: 'Que savent faire vos équipes ensuite ?', r: "Chacun sait quelles tâches confier à l'IA, et fait seul ses petits skills. Vos équipes les rangent dans un dossier commun, où chaque service trouve ceux des autres." },
        ]} />
      </Bloc>

      <Voisins B={B} pages={pages} vers={['exemples/', 'audit/', 'donnees-ia/', 'suivi-ia/']} />


      <Suite href={outils}>Vos outils sur mesure et vos agents</Suite>

      <Fin B={B} demande="formation" bouton="Demander une formation" titre={<>Dites-nous qui vous voulez&nbsp;former</>} />
    </main>
  );
}
