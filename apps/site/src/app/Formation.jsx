import { Tete, Bloc, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Frise } from './Frise.jsx';
import { Faq } from './Faq.jsx';
import { Marque } from './Marque.jsx';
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
  { id: 'comprendre', titre: "Comprendre l'IA", texte: "Comment elle marche, ce qu'elle fait bien et où elle se trompe.", logos: ['claude', 'openai', 'mistral'] },
  { id: 'tache', titre: 'Choisir une de ses tâches', texte: 'Chacun part de son propre travail, un devis ou un compte rendu.', logos: ['document'] },
  { id: 'automatiser', titre: "L'automatiser avec nous", texte: "Chacun en fait un skill, même s'il est peu à l'aise avec la technique.", logos: ['skill'] },
  { id: 'skills', titre: 'Écrire ses propres skills', texte: 'Une autre formation, surtout pour les profils techniques.', logos: ['instructions', 'skill'] },
  { id: 'outils', titre: 'Se servir de vos outils sur mesure', texte: "Nous formons chaque personne qui s'en sert, ou des référents.", lien: 'outils-sur-mesure/', logos: ['alcoria'] },
];

// A link to an anchor inside a folded answer (/formation-ia/#skill) opens its question: not every browser does it alone.
const OUVRE_ANCRE = `(function(){function o(){var c;try{c=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch(e){}var d=c&&c.closest('details');if(d&&!d.open){d.open=true;c.scrollIntoView()}}addEventListener('hashchange',o);o()})()`;

export function Page({ B, pages }) {
  const outils = lien(B, pages, 'outils-sur-mesure/', 'outils');
  return (
    <main id="top" className="audit-p p-formation">
      <Tete B={B} demande="formation" preuve bouton="Demander une formation" fil={page.fil} titre={<>Former vos équipes à&nbsp;l'IA</>}
        intro={<>Dans vos bureaux, une journée par groupe de 8 personnes au&nbsp;plus.</>}
        scene={{ nom: 'offre-formation', poster: 'offre-formation.webp' }} />

      <Bloc id="formation" nom="La formation" large titre={<>Du premier pas avec l'IA aux outils sur&nbsp;mesure</>}>
        <p>Chacun comprend ce que l'IA change dans son travail, puis repart avec une de ses tâches automatisée. C'est notre formation de base, et nous en préparons d'autres selon vos&nbsp;besoins.</p>
        <Frise B={B} etapes={ETAPES} courte colonnes={5} />
      </Bloc>

      <Bloc id="metiers" nom="Par métier" fond large titre={<>Des exemples pris dans votre&nbsp;métier</>}>
        <ul className="p-formation-metiers">
          <li><h3>Développeurs</h3><p>Coder avec <Marque B={B} nom="claude">Claude&nbsp;Code</Marque> et écrire les tests qui vérifient les&nbsp;agents.</p></li>
          <li><h3>RH</h3><p>Rédiger ses mails et planifier ses réunions depuis l'IA, reliée à <Marque B={B} nom="outlook">Outlook</Marque>.</p></li>
          <li><h3>Marketing</h3><p>Créer le contenu des réseaux sociaux et monter une vidéo avec <Marque B={B} nom="claude">Claude&nbsp;Code</Marque>.</p></li>
        </ul>
      </Bloc>

      <Bloc id="questions" nom="Questions" titre={<>Vos questions sur la&nbsp;formation</>}>
        <Faq questions={[
          { q: "Qu'est-ce qu'un skill ?", r: <>
            <p id="skill">{DEFINITIONS.skill} Chacun fabrique le sien avec nous pendant la journée, c'est&nbsp;compris.</p>
            <p>Pour un travail plus lourd, nous construisons un <a href={outils}>outil sur&nbsp;mesure</a>.</p>
            {pages?.['exemples/'] && <p><a href={`${B}exemples/`}>Voir des exemples de skills</a></p>}
          </> },
          { q: 'Sur quelle IA formez-vous ?', r: <>
            <p>Sur <Marque B={B} nom="claude">Claude</Marque>, <Marque B={B} nom="openai">ChatGPT</Marque>, <Marque B={B} nom="mistral">Mistral</Marque> ou une IA installée chez vous. Nous la choisissons ensemble, souvent après l'<a href={`${B}audit/`}>audit</a>, selon <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel chez&nbsp;vous</a>.</p>
          </> },
          { q: 'Et à distance ?', r: "C'est possible si vous le préférez, pour tout le groupe à la fois. Dans vos bureaux, la journée est plus efficace." },
          { q: 'Que savent faire vos équipes ensuite ?', r: "Chacun sait quelles tâches confier à l'IA, et fait seul ses petits skills. Vos équipes les rangent dans un dossier commun, où chaque service trouve ceux des autres." },
        ]} />
      </Bloc>

      <script dangerouslySetInnerHTML={{ __html: OUVRE_ANCRE }} />

      <Voisins B={B} pages={pages} vers={['exemples/', 'audit/', 'donnees-ia/', 'suivi-ia/']} />

      <Prix B={B} demande="formation"
        lignes={[
          ['Une journée de formation', <>Pour un groupe de 8 personnes au plus, que nous venions à un ou à deux. Le skill de chacun est&nbsp;compris.</>, 'formation-intra'],
        ]} />

      <Suite href={outils}>Puis nous fabriquons vos&nbsp;outils</Suite>

      <Fin B={B} demande="formation" bouton="Demander une formation" titre={<>Dites-nous qui vous voulez&nbsp;former</>} />
    </main>
  );
}
