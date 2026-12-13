import { Fin, lien } from './Offre.jsx';

// Alcoria's vision of AI, page /vision/, in the menu's « Vision » tab. Every idea comes from Tom's or Gabriel's own
// words (their written answers, Gabriel's essay, Tom's voice notes); the page adds none. The three horizons are
// read from the nearest to the farthest: the gold point grows at each one, and the line between them follows the
// scroll (js/vision.js, css/pages/vision.css). Without script or under reduced motion, it is drawn whole.
export const page = {
  chemin: 'vision/',
  titre: "Notre vision de l'IA, de votre entreprise à l'humanité",
  fil: 'Vision',
  description: "Comment Alcoria voit l'IA : ce qu'elle change dans votre entreprise ces prochaines années, puis dans le travail, puis pour l'humanité.",
  type: 'WebPage',
  brouillon: false,
};

const HORIZONS = [
  {
    id: 'entreprise',
    titre: <>Ces prochaines années, des agents prennent vos tâches&nbsp;répétitives</>,
    texte: [
      <>Une grande partie du travail de bureau suit des règles, comme rédiger selon vos usages ou analyser selon une méthode. C'est ce que l'IA fait le&nbsp;mieux.</>,
      <>Vos logiciels restent, l'IA s'y intègre. Chacun garde le travail qui demande du jugement, et vous décidez quoi faire du temps&nbsp;gagné.</>,
      <>Avec une IA fermée, vous êtes locataire. Le fournisseur peut changer ses prix ou vous couper l'accès. Une IA ouverte peut tourner sur vos serveurs, et elle vous&nbsp;appartient.</>,
    ],
    fort: <>Mal mise en place, l'IA laisse de la dette. Bien accompagnée, elle décuple&nbsp;tout.</>,
  },
  {
    id: 'travail',
    titre: <>Plus loin, le métier de vos équipes change de&nbsp;nature</>,
    texte: [
      <>Beaucoup de tâches salariées vont passer à l'IA, et c'est déjà commencé. Le lien avec les autres et le travail des mains comptent davantage, au moins pour un&nbsp;temps.</>,
      <>Vos équipes doivent trouver leur compte dans ce travail qui change. Nous n'imposons rien au nom du seul&nbsp;rendement.</>,
      <>On comprend en se trompant. Si l'IA donne toutes les réponses, comment former son propre jugement&nbsp;? Personne n'a encore la&nbsp;réponse.</>,
    ],
    fort: <>Quand une erreur passe, quelqu'un doit en répondre. Ce sera toujours une&nbsp;personne.</>,
  },
  {
    id: 'humanite',
    titre: <>Bien plus loin, ce qui nous rend&nbsp;humains</>,
    texte: [
      <>Penser et décider avec l'IA d'un autre pays, c'est dépendre de lui. Les modèles ouverts, hébergés et réentraînés en Europe, sont notre meilleure&nbsp;chance.</>,
      <>Une IA bien plus intelligente que nous, saurons-nous encore la contrôler&nbsp;? La question reste&nbsp;ouverte.</>,
    ],
    fort: <>Si les machines pensent aussi bien que nous, qu'est-ce qui nous définit&nbsp;? Pour Gabriel, nous sommes humains parce que nous sommes vivants. Vulnérables, et capables d'empathie.</>,
  },
];

export function Page({ B, pages }) {
  return (
    <main id="top" className="p-vision">
      <section className="vi-tete" data-sommaire={page.fil}>
        <div className="wrap vi-tete-txt">
          <nav className="fil" aria-label="Fil d'Ariane"><a href={B || './'}>Accueil</a> / {page.fil}</nav>
          <h1>L'IA est un big&nbsp;bang</h1>
          <p className="grand">Jusqu'ici, chaque grande invention est née de l'intelligence humaine. Cette fois, c'est l'intelligence elle-même qui&nbsp;s'automatise.</p>
        </div>
      </section>

      <section className="vi-sec vi-metier" id="metier" data-sommaire="Le point de départ">
        <div className="wrap">
          <h2>Gabriel croyait son métier hors de portée des&nbsp;machines</h2>
          <p>Il conçoit des modèles d'IA. En 2025, certains des meilleurs ingénieurs qu'il connaît confiaient déjà presque tout leur code à&nbsp;l'IA.</p>
        </div>
      </section>

      <section className="vi-horizons" id="horizons" data-sommaire="Nos trois horizons">
        <div className="wrap">
          <ol className="vi-rail" data-rail>
            {HORIZONS.map((h, i) => (
              <li key={h.id} id={h.id} className="vi-horizon" style={{ '--n': i }}>
                <span className="vi-point" aria-hidden="true" />
                <h2>{h.titre}</h2>
                <div className="vi-txt">
                  {h.texte.map((t, k) => <p key={k}>{t}</p>)}
                  <p className="vi-fort">{h.fort}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="vi-sec vi-avis" id="avis" data-sommaire="Nos deux avis">
        <div className="wrap">
          <h2>Sur un point, nos avis divergent</h2>
          <div className="vi-deux">
            <div><p className="vi-qui">Tom</p><p>Pour Tom, ce changement est inévitable. La société va le prendre de plein&nbsp;fouet.</p></div>
            <div><p className="vi-qui">Gabriel</p><p>Pour Gabriel, c'est un choix de société. L'IA peut nous libérer des tâches ingrates, ou nous rendre&nbsp;passifs.</p></div>
          </div>
          <p className="vi-suite"><a href={lien(B, pages, 'accompagnement/', 'offre')}>Voir comment nous vous accompagnons <span aria-hidden="true">→</span></a></p>
        </div>
      </section>

      <Fin B={B} titre={<>Ces choix se font maintenant, dans votre&nbsp;entreprise</>} bouton="Parlons de votre entreprise" />
    </main>
  );
}
