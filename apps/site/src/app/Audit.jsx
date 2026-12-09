import { Tete, Bloc, Liste, Liens, Voisins, Prix, Suite, Fin, DemoAudit, lien } from './Offre.jsx';

// /audit/ : what Alcoria does during and after the audit (asked by Tom, 5 December 2026).
// Facts, all from Tom's and Gabriel's written answers (Base Alcoria, « L'audit d'entreprise », « Les outils sur
// mesure », 3 December 2026) and from the landing (Accueil.jsx, #audit), the reference:
// - the first meeting (Tom, 7 December 2026): how the manager sees AI in his company, then our view of a company
//   that works with agents and what it would bring him, with examples taken from his own processes; two hours at
//   least, not invoiced, on site by preference, by video call if needed;
// - with the teams: hours with at least one person per service, what each receives, hands over to whom and the time
//   it takes, what he likes and what weighs on him (landing); a figure copied from one software to another as a
//   task a program can check (Gabriel's sorting); nothing forced on the teams for the sake of return (Tom,
//   7 December 2026, in place of the line on shared priorities);
// - two days, two of us, for a company of about ten people: an example, said as such; the price varies with the
//   size (more days, more processes to map) and can be deducted if custom tools follow, with no deadline (Tom,
//   6 and 7 December 2026);
// - the report (Tom and Gabriel): the agents placed on the map, for one person or for the team (Tom, 7 December 2026);
// - then objectives and measures, fast iterations, time measured again and the teams' opinion (Gabriel, Tom).
// The audit has never been run at a client (Tom, 5 December 2026): no detail of the sorting, no tool duration.
// No client, no figure of gain, no fact on the founders beyond .claude/rules/copy.md rule 6.
// The scene (audit-carte) draws the report: the map of who exchanges with whom, then the same map with the AI.

// the report, as Tom and Gabriel each described it (Base Alcoria, « Le document remis »), shortened
const DOCUMENT = [
  ['La carte de votre entreprise', 'Ce que fait chaque service, et qui échange avec qui.'],
  ["La même carte avec l'IA", "Nous y plaçons les agents qui reprennent des tâches, pour une personne ou pour toute l'équipe. En tête, ce qui est simple à mettre en place."],
  ['Votre entreprise dans les années qui viennent', "Ce que l'IA pourrait changer dans votre organisation et dans votre marché."],
  ['La suite', "Ce que nous vous proposons de mettre en place ensuite."],
];

export function Audit({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="audit" bouton="Demander un audit" fil="L'audit" titre="Comment se passe l'audit"
        intro={<>Nous venons dans vos locaux et passons du temps avec vos équipes. Ensuite, nous vous remettons un document. Il montre comment votre entreprise travaille aujourd'hui, puis ce que l'IA peut&nbsp;reprendre.</>}
        scene={{ nom: 'audit-carte', poster: 'audit-carte.webp' }} />

      {/* the four steps, numbered along one gold line (style.css, .audit-p-etapes) */}
      <div className="audit-p-etapes">
      <Bloc id="dirigeant" nom="Avec vous" titre={<>Nous commençons par un rendez-vous avec&nbsp;vous</>}>
        <p>Vous nous dites comment vous voyez l'IA dans votre entreprise. Puis nous vous expliquons comment travaille une entreprise où des agents d'IA préparent une partie du&nbsp;travail.</p>
        <p>Nous prenons nos exemples chez vous, comme vos rapports ou vos relances clients. Vous voyez ainsi ce que l'IA vous&nbsp;apporterait.</p>
        <p>Ce rendez-vous dure deux heures au moins, et nous ne le facturons pas. Nous préférons venir vous voir, mais une visio est&nbsp;possible.</p>
      </Bloc>

      <Bloc id="equipes" nom="Avec vos équipes" titre="Ensuite, nous passons du temps avec vos équipes">
        <p>Nous venons à deux dans vos locaux, et passons plusieurs heures avec au moins une personne par service. Par exemple, deux jours pour une entreprise d'une dizaine de&nbsp;personnes.</p>
        <p>Chacun nous dit ce qu'il reçoit, ce qu'il transmet à qui et le temps que ça prend. Il nous dit aussi ce qu'il aime faire et ce qui lui&nbsp;pèse.</p>
        <p>Recopier un montant d'un logiciel à l'autre, par exemple, est une tâche que l'IA peut&nbsp;reprendre.</p>
        {/* Tom, 7 December 2026: nobody is forced for the sake of return, and people must still enjoy a job that changes a lot */}
        <p>Le travail de vos équipes va beaucoup changer. Nous ne leur imposons rien au nom du rendement, et faisons en sorte qu'elles y trouvent encore leur&nbsp;compte.</p>
      </Bloc>

      <Bloc id="document" nom="Le document" titre={<>Le document que nous vous remettons après&nbsp;l'audit</>} fond large>
        <Liste items={DOCUMENT} />
        {/* the example deck lives in public/demo/audit/: Miralande Conseil and its figures are invented */}
        <p>Voici un exemple, pour un cabinet que nous avons&nbsp;inventé.</p>
        <DemoAudit B={B} />
        <p className="lien-detail"><a href={`${B}demo/audit/`} target="_blank" rel="noopener">Ouvrir l'exemple en plein écran <span aria-hidden="true">→</span></a></p>
      </Bloc>

      {/* after the audit: objectives, measures and the teams' opinion (Gabriel), building fast with the client (Tom) */}
      <Bloc id="apres" nom="La suite" titre={<>Après l'audit, nous construisons avec&nbsp;vous</>}>
        <p>D'abord, nous décidons ensemble de ce que vous voulez obtenir et de ce que nous mesurerons. Ensuite, vous essayez chaque outil pendant que nous le&nbsp;construisons.</p>
        <Liens liens={[
          [lien(B, pages, 'formation-ia/', 'formation'), 'La formation de vos équipes'],
          [lien(B, pages, 'outils-sur-mesure/', 'outils'), 'Les outils sur mesure'],
          [lien(B, pages, 'suivi-ia/', 'suivi'), 'Le suivi chaque mois'],
          ['#exemple', 'Un exemple, du premier rendez-vous au suivi'],
        ]} />
      </Bloc>
      </div>

      {/* the imagined firm of the two demos, from the first meeting to the follow-up. The line is drawn by js/frise.js.
          The tool as Tom described it on 7 December 2026: a report editor, a few buttons, agents behind.
          GPT-Live-1: openai.com/index/introducing-gpt-live-1-in-the-api/ (2026-09-10); Claude Opus 5.5: anthropic.com/news/claude-opus-5-5 (2026-09-22); Voxtral 3: docs.mistral.ai/resources/release-note/2026-10-20-voxtral-3-audio-family-release (2026-10-20) */}
      <Bloc id="exemple" nom="Un exemple" titre={<>Un exemple, étape par&nbsp;étape</>} fond large>
        <p className="exemple-note">Un exemple imaginé, pour un cabinet de conseil de dix personnes qui passait des heures à mettre ses rapports en&nbsp;forme.</p>
        <ol className="frise">
          <li><h3>Le premier rendez-vous</h3><p>Nous avons demandé au dirigeant ce qu'il pensait de l'IA. Puis nous lui avons montré ce que des agents pourraient préparer chez lui, comme les rapports, les comptes rendus de réunion ou les relances&nbsp;clients.</p></li>
          <li><h3>L'audit, dans vos locaux</h3><p>Nous avons passé plusieurs heures avec un consultant, puis avec l'assistante. Chacun nous a raconté sa journée, ce qu'il aimait faire et ce qui lui pesait. Puis nous avons comparé avec ce que le dirigeant pensait de leur&nbsp;travail.</p></li>
          <li><h3>Le document et sa présentation</h3><p>Le document montrait qui faisait quoi, puis la même carte avec l'IA. Il classait les tâches à confier à l'IA, en commençant par la mise en forme des rapports. Le dirigeant a choisi ce qu'il&nbsp;lançait.</p></li>
          <li><h3><a href={lien(B, pages, 'formation-ia/', 'formation')}>La formation<span aria-hidden="true">&nbsp;→</span></a></h3><p className="frise-duree">Une journée par groupe</p><p>Une journée de pratique par groupe de huit. Chacun y a fabriqué avec nous un skill, sa façon de faire une tâche écrite pour que l'IA la refasse. L'assistante a choisi ses comptes rendus de&nbsp;réunion.</p></li>
          <li><h3><a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>L'outil<span aria-hidden="true">&nbsp;→</span></a></h3><p>Nous avons ensuite construit l'éditeur de rapports du cabinet. Le consultant cliquait sur «&nbsp;Mettre en page&nbsp;» ou «&nbsp;Améliorer cette section&nbsp;», et des agents faisaient le travail. L'éditeur reprenait seul les comptes rendus de mission et envoyait un résumé de chaque rapport au dirigeant. Les consultants l'essayaient au fur et à&nbsp;mesure.</p></li>
          <li><h3>La mesure</h3><p>Nous avons redemandé à chacun le temps que prenait la tâche, et s'il préférait la nouvelle façon de&nbsp;faire.</p></li>
          <li><h3><a href={lien(B, pages, 'suivi-ia/', 'suivi')}>Le suivi, mois&nbsp;1<span aria-hidden="true">&nbsp;→</span></a></h3><p className="frise-duree">Chaque mois</p><p>OpenAI a sorti GPT‑Live‑1, une voix qui écoute et parle en même temps. Nous avons proposé au cabinet de l'essayer pour l'accueil&nbsp;téléphonique.</p></li>
          <li><h3>Mois&nbsp;2</h3><p>Anthropic a sorti Claude Opus 5.5. Nous avons montré aux consultants comment lui confier leurs&nbsp;présentations.</p></li>
          <li><h3>Mois&nbsp;3</h3><p>Mistral a sorti Voxtral 3, qui transcrit les réunions. Nous l'avons proposé pour les comptes rendus clients, avec une heure de&nbsp;formation.</p></li>
        </ol>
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
