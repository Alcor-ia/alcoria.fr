import { Tete, Bloc, Voisins, Prix, Suite, Fin, DemoAudit, lien } from './Offre.jsx';
import { Frise } from './Frise.jsx';
import { Faq } from './Faq.jsx';
import { PARCOURS, ANNONCES } from './commun.js';

// Facts: Tom's and Gabriel's written answers (Base Alcoria, 3 December 2026), Tom's answers of 6, 7 and 9 December
// 2026, .claude/rules/copy.md. The audit has never been run at a client: no gain, no duration of a tool.

const etape = id => PARCOURS.find(e => e.id === id);

// the shared path (commun.js); on this page the audit step is the page itself, and the report step names what the
// example deck (public/demo/audit/) shows
const frise = B => [
  etape('rendez-vous'),
  { ...etape('audit'), lien: undefined },
  { ...etape('rapport-audit'), lien: undefined, texte: <>La carte de qui fait quoi, puis la même avec l'IA. Les heures par tâche, et par où commencer. <a href={`${B}demo/audit/`}>Voir l'exemple complet<span aria-hidden="true">&nbsp;→</span></a></> },
  etape('formation'),
  etape('outils'),
  { ...etape('formation-outil'), texte: "Nous formons chacun aux outils et aux agents mis en place, pour que personne ne reste de côté." },
  { ...etape('rapport-mensuel'), texte: "Chaque mois, un rapport adapté à ce que nous avons mis en place et à votre entreprise." },
];

const QUESTIONS = [
  { q: 'Le premier rendez-vous peut-il se faire en visio ?', r: 'Oui, même si nous préférons venir vous voir.' },
  { q: "Quelles tâches l'IA peut-elle reprendre ?", r: "Recopier un montant d'un logiciel à l'autre, par exemple. Le rapport d'audit les classe, des plus simples à mettre en place aux plus longues." },
  { q: "Qu'est-ce qui change pour vos équipes ?", r: "Nous ne leur imposons rien au nom du rendement, et faisons en sorte qu'elles trouvent encore leur compte dans un travail qui change." },
];

export function Audit({ B, pages }) {
  return (
    <main id="top" className="audit-p p-audit">
      <Tete B={B} demande="audit" bouton="Demander un audit" fil="L'audit" titre="Comment se passe l'audit"
        intro={<>Nous passons du temps avec vous et vos équipes, dans vos locaux. Puis nous vous remettons un rapport d'audit, qui montre ce que l'IA peut reprendre chez&nbsp;vous.</>}
        scene={{ nom: 'audit-carte', poster: 'audit-carte.webp' }} />

      <div className="audit-p-etapes">
        <Bloc id="dirigeant" nom="Avec vous" titre={<>Nous commençons par un rendez-vous avec&nbsp;vous</>}>
          <p>Vous nous dites comment vous voyez l'IA chez vous. Puis nous vous montrons, sur vos propres tâches, ce que des agents d'IA pourraient préparer. Ce rendez-vous dure au moins deux heures, et nous ne le facturons&nbsp;pas.</p>
        </Bloc>

        <Bloc id="equipes" nom="Avec vos équipes" titre="Ensuite, nous passons du temps avec vos équipes">
          <p>Nous venons à deux et passons plusieurs heures avec chaque service, de l'employé sur le terrain à celui qui gère l'administratif. Chacun nous dit ce qu'il fait, en combien de temps, et ce qui lui&nbsp;pèse.</p>
        </Bloc>

        {/* Miralande Conseil, in the example, is invented: the deck and the frame's title say so */}
        <Bloc id="document" nom="Le rapport d'audit" titre={<>Puis nous vous remettons le rapport d'audit</>} fond large>
          <p>{ANNONCES.audit}.</p>
          <DemoAudit B={B} apercu />
          <p className="lien-detail"><a href={`${B}demo/audit/`} target="_blank" rel="noopener">Ouvrir l'exemple en plein écran <span aria-hidden="true">→</span></a></p>
        </Bloc>

        <Bloc id="apres" nom="La suite" titre={<>Après l'audit, nous construisons avec&nbsp;vous</>} dessous={<Frise B={B} etapes={frise(B)} />}>
          <p>Nous décidons ensemble quels outils apportent le plus à votre activité. Puis nous les construisons avec vos&nbsp;équipes.</p>
          <p className="lien-detail"><a href={`${B}demo/outil/`}>Voir à quoi ressemble un outil sur mesure <span aria-hidden="true">→</span></a></p>
        </Bloc>
      </div>

      <Bloc id="questions" nom="En pratique" titre="L'audit en pratique">
        <Faq questions={QUESTIONS} />
      </Bloc>

      <Voisins B={B} pages={pages} vers={['donnees-ia/', 'agent-ia/', 'demo/outil/']} />

      <Prix B={B} demande="audit" note={<>Le prix varie avec la taille de votre entreprise. Une entreprise plus grande demande plus de jours d'audit, et plus de process à&nbsp;cartographier.</>} lignes={[
        ["L'audit", <>Par exemple, deux jours chez vous, à deux, pour une entreprise d'une dizaine de personnes. Si des outils sur mesure suivent, l'audit peut être déduit de leur&nbsp;prix.</>, 'diagnostic-dirigeant'],
      ]} />

      <Suite href={lien(B, pages, 'formation-ia/', 'formation')}>Ensuite, nous formons vos&nbsp;équipes</Suite>

      <Fin B={B} demande="audit" bouton="Demander un audit" titre={<>Parlons de l'audit de votre&nbsp;entreprise</>} />
    </main>
  );
}
