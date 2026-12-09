import { Tete, Bloc, Voisins, Prix, Suite, Fin, DemoOutil, lien } from './Offre.jsx';
import { Frise } from './Frise.jsx';
import { Faq } from './Faq.jsx';
import { Defile, Logo } from './Logos.jsx';
import { DEFINITIONS, ANNONCES, CONSTRUCTION_OUTIL, BRANCHE_LEGERE } from './commun.js';

// The techniques named in TECHNIQUE are the only ones Tom has confirmed; add one only from his written answer.
export const page = {
  chemin: 'outils-sur-mesure/',
  titre: "Des outils d'IA sur mesure pour votre entreprise",
  fil: 'Les outils sur mesure',
  description: "Un logiciel fait pour votre métier, avec une interface adaptée et des agents d'IA qui font l'essentiel du travail. Fabriqué près d'Avignon par Alcoria.",
  brouillon: false,
  offre: 'journee-conseil',
};

const EDITEUR = [
  { logo: 'cadenas', titre: 'Un agent écrit la première version', texte: 'À partir des comptes rendus, auxquels il accède de façon sécurisée.' },
  { logo: 'boucle', titre: "L'outil apprend de chaque rapport", texte: 'Chaque rapport complète la fiche du client et sert à écrire les suivants.' },
];

const TECHNIQUE = {
  tronc: [
    { titre: 'Vos documents', logos: ['document', 'document-sensible'], texte: 'Un modèle que nous préparons pour votre entreprise, ou branché sur vos documents (RAG).' },
    { titre: 'Des agents sur mesure', logos: ['tri'], texte: 'Open source comme Hermes, déjà dans un outil connu (Claude, Mistral, Codex), ou construits pour vous.' },
  ],
  chezVous: [
    { titre: 'Un petit modèle dédié, près des données', logos: ['mistral', 'serveur'], texte: 'Mistral, sur votre serveur.' },
  ],
  dehors: [
    { titre: 'Les données sensibles, anonymisées avant envoi', logos: ['anonymisation'] },
    { titre: 'Un grand modèle, avec un contrôle de ce qui sort', logos: ['europe', 'azure', 'aws'], texte: 'En Europe, chez Azure ou AWS.', frontiere: true },
  ],
};

const Noeud = ({ B, n }) => (
  <li className={`p-outils-noeud${n.frontiere ? ' p-outils-dehors' : ''}`}>
    {n.frontiere && <span className="p-outils-frontiere" aria-hidden="true"><Logo B={B} id="cadenas" /></span>}
    <p className="p-outils-logos">{n.logos.map(id => <Logo B={B} key={id} id={id} />)}</p>
    <h3>{n.titre}</h3>
    {n.texte && <p>{n.texte}</p>}
  </li>
);

const QUESTIONS = [
  { q: 'Combien de temps faut-il pour construire un outil ?', r: "En général, une semaine. Selon l'outil, d'un jour à plusieurs mois." },
  { q: "Qui maintient l'outil ensuite ?", r: "Nous, à un tarif à part qui dépend de l'outil." },
  { q: 'Pouvez-vous remplacer notre CRM ou notre ERP ?', r: "Oui, nous pouvons le repenser autour de l'IA. Des agents relient alors vos nouveaux outils aux logiciels que vous gardez." },
];

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p p-outils">
      <Tete B={B} demande="outils" bouton="Parlons de votre outil" fil={page.fil} titre={<>Des outils d'IA sur&nbsp;mesure</>}
        intro={DEFINITIONS.outil}
        scene={{ nom: 'offre-outils', poster: 'offre-outils.webp' }} />

      <Bloc id="interface" nom="L'interface" titre={<>Une interface adaptée, branchée sur vos&nbsp;logiciels</>} dessous={<Defile B={B} />}>
        <p>Vos équipes y trouvent le nécessaire pour adapter le travail des agents et prendre les bonnes décisions au bon&nbsp;moment.</p>
        <p>Ceux qui ne vous conviennent plus, nous les remplaçons par des outils à&nbsp;vous.</p>
      </Bloc>

      <Bloc id="demo" nom="La démo" fond large titre={<>L'exemple d'un éditeur de&nbsp;rapports</>}>
        <p>{ANNONCES.outil}.</p>
        <DemoOutil B={B} apercu />
        <p className="lien-detail demo-outil-lien"><a href={`${B}demo/outil/`} target="_blank" rel="noopener">Ouvrir la démo en plein écran <span aria-hidden="true">→</span></a></p>
        <ul className="p-outils-legendes">
          {EDITEUR.map(l => (
            <li key={l.titre}>
              <Logo B={B} id={l.logo} />
              <h3>{l.titre}</h3>
              <p>{l.texte}</p>
            </li>
          ))}
        </ul>
      </Bloc>

      <Bloc id="construction" nom="La construction" large titre={CONSTRUCTION_OUTIL.titre}>
        <Frise B={B} etapes={CONSTRUCTION_OUTIL.etapes} branche={{
          de: BRANCHE_LEGERE.depart,
          voie: CONSTRUCTION_OUTIL.voie,
          titre: BRANCHE_LEGERE.titre,
          etapes: BRANCHE_LEGERE.etapes,
          sortie: { lien: BRANCHE_LEGERE.sortie.lien, texte: BRANCHE_LEGERE.sortie.titre },
        }} />
      </Bloc>

      <Bloc id="technique" nom="La technique" fond large titre={<>Les modèles d'IA, et où ils sont&nbsp;installés</>}>
        <p>Le choix dépend de <a href={lien(B, pages, 'donnees-ia/', 'donnees')}>ce qui est confidentiel chez vous</a>, et du niveau technique de vos&nbsp;équipes.</p>
        <ol className="p-outils-schema">
          {TECHNIQUE.tronc.map(n => <Noeud B={B} key={n.titre} n={n} />)}
          <li className="p-outils-fourche">
            <ol className="p-outils-voie">{TECHNIQUE.chezVous.map(n => <Noeud B={B} key={n.titre} n={n} />)}</ol>
            <ol className="p-outils-voie">{TECHNIQUE.dehors.map(n => <Noeud B={B} key={n.titre} n={n} />)}</ol>
          </li>
        </ol>
      </Bloc>

      <Bloc id="questions" nom="Vos questions" titre={<>Avant de vous&nbsp;lancer</>}>
        <Faq questions={QUESTIONS} />
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'demo/audit/', 'formation-ia/', 'donnees-ia/', 'exemples/']} />

      <Prix B={B} lignes={[[
        'La fabrication de vos outils',
        <>Au temps passé, par jour et par personne qui développe. Nous estimons le nombre de jours avec&nbsp;vous.</>,
        'journee-conseil',
      ]]} />

      <Suite href={lien(B, pages, 'suivi-ia/', 'suivi')}>Et chaque mois, nous suivons l'IA pour&nbsp;vous</Suite>

      <Fin B={B} demande="outils" bouton="Parlons de votre outil" titre={<>Dites-nous quel outil vous&nbsp;manque</>} />
    </main>
  );
}
