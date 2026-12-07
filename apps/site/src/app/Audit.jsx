import { Tete, Bloc, Liste, Liens, Prix, Suite, Fin, lien } from './Offre.jsx';

// /audit/ : what Alcoria does during and after the audit (asked by Tom, 5 December 2026).
// Facts, all from Tom's and Gabriel's written answers (Base Alcoria, « L'audit d'entreprise », « Les outils sur
// mesure », 3 December 2026): the first talk with the manager, a simple task shown to the cautious one (Tom),
// watching the teams work, the time each task takes (Gabriel) and the tasks people dislike (Tom), the managers and
// the gap between management and teams (Tom), a figure copied from one software to another as a task a program can
// check (Gabriel's sorting), the report (Tom and Gabriel), then objectives and measures, fast iterations, time
// measured again and the teams' opinion (Gabriel, Tom).
// Kept vague on purpose (Tom, 5 December 2026: « c'étaient des hypothèses de ce qu'on imagine », the audit has
// never been run at a client; Gabriel's method was used in-house only): no number of people per service, no
// hours, no step order beyond « first a talk, then the teams », no detail of the sorting, no tool duration.
// No duration: Tom does not want one on the site. No client, no figure of gain, no fact on the founders beyond
// .claude/rules/copy.md rule 6.
// The scene (audit-carte) draws the report: the map of who exchanges with whom, then the same map with the AI.

// the report, as Tom and Gabriel each described it (Base Alcoria, « Le document remis »), shortened
const DOCUMENT = [
  ['La carte de votre entreprise', 'Chaque service, ses tâches et les échanges entre les personnes.'],
  ["La même carte avec l'IA", "Ce qu'elle peut reprendre, en commençant par ce qui est simple à mettre en place et vous fait gagner le plus."],
  ['Les années qui viennent', "Ce que l'IA pourrait changer dans votre organisation et dans votre marché."],
  ['La suite', "Les travaux que nous vous proposons."],
];

export function Audit({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} fil="L'audit" titre="Comment se passe l'audit"
        intro={<>Tom et Gabriel viennent dans vos locaux et passent du temps avec vos équipes. Ensuite, ils vous remettent la carte de votre entreprise et la même carte avec&nbsp;l'IA.</>}
        scene={{ nom: 'audit-carte', poster: 'audit-carte.webp', zoom: '1.1' }} />

      {/* the four steps, numbered along one gold line (style.css, .audit-p-etapes) */}
      <div className="audit-p-etapes">
      <Bloc id="dirigeant" nom="Avec vous" titre="Nous commençons par une conversation avec vous">
        <p>Vous nous dites ce que vous pensez de l'IA et ce que vous êtes prêt à changer dans votre organisation. Si vous êtes méfiant, nous commençons par vous montrer l'IA sur une tâche&nbsp;simple.</p>
      </Bloc>

      <Bloc id="equipes" nom="Avec vos équipes" titre="Puis nous nous asseyons à côté de vos équipes">
        <p>Nous regardons vos salariés travailler. Chacun nous dit quelles tâches lui prennent du temps et lesquelles lui pèsent. Recopier un montant d'un logiciel à l'autre, par exemple, est une tâche que l'IA peut&nbsp;reprendre.</p>
        <p>Avec vos responsables, nous regardons si les priorités de la direction sont aussi celles des&nbsp;équipes.</p>
      </Bloc>

      <Bloc id="document" nom="Le document" titre={<>Le document que nous vous&nbsp;remettons</>} fond large>
        <Liste items={DOCUMENT} />
      </Bloc>

      {/* after the audit: objectives, measures and the teams' opinion (Gabriel), building fast with the client (Tom) */}
      <Bloc id="apres" nom="La suite" titre={<>Si vous continuez avec&nbsp;nous</>}>
        <p>Nous fixons d'abord avec vous les objectifs et ce que nous mesurerons. Vous essayez ensuite chaque outil pendant que nous le&nbsp;construisons.</p>
        <Liens liens={[
          [lien(B, pages, 'formation-ia/', 'formation'), 'La formation de vos équipes'],
          [lien(B, pages, 'outils-sur-mesure/', 'outils'), 'Les outils sur mesure'],
          [lien(B, pages, 'suivi-ia/', 'suivi'), 'Le suivi chaque mois'],
        ]} />
      </Bloc>
      </div>

      {/* price: Gabriel's grid (site.config.json, « Audit d'entreprise »), wording asked by Tom on 5 December 2026 */}
      {/* QUESTION: Gabriel valide-t-il « 2 400 € HT, peut être déduit si des outils sur mesure suivent » ? La grille
          (offres.diagnostic-dirigeant) dit encore « déduit de la mise en place si elle est signée dans les 3 mois ». */}
      <Prix B={B} note={<>C'est un prix d'exemple. Pour une entreprise plus grande, le prix&nbsp;augmente.</>} lignes={[
        ["L'audit", <>Deux jours chez vous, à deux, pour une entreprise d'une dizaine de personnes. Il peut être déduit si des outils sur mesure&nbsp;suivent.</>, <>2&nbsp;400&nbsp;€<small>HT</small></>],
      ]} />

      <Suite href={lien(B, pages, 'formation-ia/', 'formation')}>Ensuite, nous formons vos&nbsp;équipes</Suite>

      <Fin B={B} titre={<>Vous voulez que nous venions chez&nbsp;vous&nbsp;?</>} />
    </main>
  );
}
