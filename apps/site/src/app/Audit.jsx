import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';

// /audit/ : what Alcoria does during and after the audit (asked by Tom, 5 December 2026).
// Facts, all from Tom's and Gabriel's written answers (Base Alcoria, « L'audit d'entreprise », « Les outils sur
// mesure », 3 December 2026): the first talk with the manager (both; Tom for the cautious and the keen one,
// Gabriel for the organisation), watching the teams for hours, one person per service and two in big ones, the
// feelings about each task (Tom), each person's day with duration and frequency (Gabriel), Gabriel's sorting,
// then the managers and the gap between management and teams (Tom), the report (Tom and Gabriel), then the
// co-creation, fast iterations and measures (Gabriel, Tom). No duration: Tom does not want one on the site.
// No client, no figure of gain, no fact on the founders beyond .claude/rules/copy.md rule 6.
// The scene (audit-carte) draws the report: the map of who exchanges with whom, then the same map with the AI.
const SECTIONS = [
  {
    id: 'dirigeant', titre: 'On commence par une conversation avec vous',
    textes: [
      "Vous nous dites ce que vous pensez de l'IA, et on adapte notre discours à votre réponse.",
      'Si vous êtes méfiant, on vous montre une IA sur une tâche simple. Vous validez chaque étape.',
      "Si vous êtes enthousiaste, on parle tout de suite de l'avenir de votre marché.",
      "Vous nous parlez aussi de vos salariés, et de ce que vous êtes prêt à changer dans l'organisation.",
      "L'accord de confidentialité est signé dès le départ.",
    ],
  },
  {
    id: 'equipes', titre: "Puis on s'assoit à côté de vos équipes",
    textes: [
      'On suit au moins une personne par service, deux dans les plus gros. Pendant plusieurs heures, on la regarde travailler sans intervenir.',
      "Chacun nous raconte sa journée et ses responsabilités. Pour chaque tâche, il estime le temps qu'elle prend et combien de fois elle revient.",
      "Pour savoir où placer l'IA, on lui demande aussi quelles tâches il aime et lesquelles lui pèsent.",
    ],
  },
  {
    id: 'tri', titre: "On trie ce que l'IA peut reprendre",
    textes: [
      "On met à part ce qu'un programme peut vérifier, par exemple un montant recopié d'un logiciel à l'autre.",
      "On repère aussi ce qu'encadre une règle ou un contrôle, comme les données de santé.",
      "Le travail physique reste de côté, l'IA n'y intervient pas encore.",
      'Les tâches sont ensuite classées. En tête viennent celles qui se mettent en place facilement et vous font gagner le plus.',
    ],
  },
  {
    id: 'responsables', titre: 'Ensuite seulement, on parle à vos responsables',
    textes: [
      "On leur demande comment travaillent leurs équipes, et on compare avec ce qu'on a vu.",
      "On cherche aussi où les priorités de la direction s'écartent de celles des équipes. Là, vos équipes peuvent garder les tâches qu'elles aiment et laisser le rendement à l'IA.",
      "Vous pouvez aussi confier à l'IA les procédures pénibles ajoutées pour limiter la casse.",
    ],
  },
];

// the report, as Tom and Gabriel each described it (Base Alcoria, « Le document remis »)
const DOCUMENT = [
  ['La carte de votre entreprise', "Chaque service, ses tâches et les échanges entre les personnes, tels qu'on les a vus."],
  ["La même carte avec l'IA", "Plusieurs propositions, avec l'ordre dans lequel les mettre en place."],
  ['Vos prochaines années', "Comment votre entreprise pourrait s'organiser avec l'IA telle qu'elle existe aujourd'hui."],
  ['Votre place dans votre marché', "Une hypothèse sur la suite, qui peut aller jusqu'à revoir votre modèle économique."],
  ['La suite des travaux', "Ce qu'on vous propose de faire ensuite, selon les choix que vous aurez faits."],
];

export function Audit({ B }) {
  return (
    <main id="top" className="audit-p">
      <section className="audit-p-tete">
        <div className="audit-p-tete-grid">
          <div className="audit-p-tete-txt">
            <nav className="fil" aria-label="Fil d'Ariane"><a href={B || './'}>Accueil</a> / L'audit</nav>
            <h1>Comment se passe l'audit</h1>
            <p className="grand">Tom et Gabriel viennent dans vos locaux et passent du temps avec chaque service. Vous recevez ensuite la carte de votre entreprise, puis la même avec&nbsp;l'IA.</p>
            <p><Button asChild><a href={`${B}#contact`}>Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button></p>
          </div>
          <div className="audit-p-sym" aria-hidden="true">
            <Scene B={B} nom="audit-carte" poster="audit-carte.webp" dpr="1.5" zoom="1.1" />
          </div>
        </div>
      </section>

      {SECTIONS.map(s => (
        <section key={s.id} className="audit-p-sec" id={s.id}>
          <div className="wrap audit-p-grid">
            <h2 className="audit-p-h2">{s.titre}</h2>
            <div className="audit-p-txt">{s.textes.map(t => <p key={t}>{t}</p>)}</div>
          </div>
        </section>
      ))}

      <section className="audit-p-sec audit-p-doc" id="document">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">Le document qu'on vous&nbsp;remet</h2>
          <div className="audit-p-txt">
            <p>L'état des lieux y est aussi poussé et honnête que&nbsp;possible.</p>
            <ul className="audit-p-liste">
              {DOCUMENT.map(([h, p]) => <li key={h}><h3>{h}</h3><p>{p}</p></li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* after the audit: co-creation and measures (Gabriel), building fast with the client (Tom) */}
      <section className="audit-p-sec" id="apres">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">Si vous continuez avec&nbsp;nous</h2>
          <div className="audit-p-txt">
            <p>On fixe d'abord avec vous les objectifs, et ce qu'on mesurera pour savoir si l'outil&nbsp;marche.</p>
            <p>L'outil se construit avec vous, et il vous faudra du temps pour nous dire ce que vous&nbsp;attendez.</p>
            <p>Un outil prend d'une demi-journée à quelques jours. Vous l'essayez presque le jour&nbsp;même.</p>
            <p>Ensuite, on vous redemande combien de temps prend la même tâche. Une tâche plus rapide mais plus pénible n'est pas une réussite. Un questionnaire mesure donc aussi ce qu'en pensent vos&nbsp;équipes.</p>
            <ul className="audit-p-liens">
              <li><a href={`${B}#formation`}>La formation de vos équipes</a></li>
              <li><a href={`${B}#outils`}>Les outils sur mesure</a></li>
              <li><a href={`${B}#suivi`}>Le suivi chaque mois</a></li>
            </ul>
          </div>
        </div>
      </section>

      {/* price: Gabriel's grid (site.config.json, « Audit d'entreprise »), wording asked by Tom on 5 December 2026 */}
      {/* QUESTION: Gabriel valide-t-il « 2 400 € HT, peut être déduit si des outils sur mesure suivent » ? La grille
          (offres.diagnostic-dirigeant) dit encore « déduit de la mise en place si elle est signée dans les 3 mois ». */}
      {/* QUESTION: le prix est-il le même quelle que soit la taille de l'entreprise ? Gabriel dit que la durée en
          dépend (Base Alcoria, point non tranché n° 2). */}
      <section className="audit-p-sec audit-p-prix" id="prix">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">Le prix</h2>
          <ul className="tarifs">
            <li><div><h3>L'audit</h3><p>Il comprend l'état des lieux et la proposition de travaux. Il peut être déduit si des outils sur mesure&nbsp;suivent.</p></div><span className="montant">2&nbsp;400&nbsp;€<small>HT</small></span></li>
          </ul>
        </div>
      </section>

      <section className="contact audit-p-fin">
        <div className="wrap">
          <h2 className="h2">Vous voulez qu'on vienne chez&nbsp;vous&nbsp;?</h2>
          <Button asChild><a href={`${B}#contact`}>Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button>
        </div>
      </section>
    </main>
  );
}
