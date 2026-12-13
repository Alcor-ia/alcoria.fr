// Alcoria's vision of AI, page /vision/, in the menu's « Vision » tab: a long text in the manner of Gabriel's essay,
// written as « nous », that does not sell (Tom, 13 December 2026). Every idea comes from Gabriel's essay, Tom's voice
// notes or their written answers; a public figure carries its link. The table of contents follows the reading
// (js/vision.js); without script or under reduced motion it is a plain list.
export const page = {
  chemin: 'vision/',
  titre: "Notre vision de l'IA : le travail, ce qui nous rend humains, et qui décide",
  fil: 'Vision',
  description: "Ce que Tom Andrieu et Gabriel Desbouis, les fondateurs d'Alcoria, pensent de l'IA : sa vitesse, le travail, ce qui nous rend humains, le pouvoir, la souveraineté, et leurs désaccords.",
  type: 'WebPage',
  brouillon: false,
};

const S = ({ href, children }) => <a href={href} rel="noopener">{children}</a>;

const CHAPITRES = [
  {
    id: 'tort',
    titre: <>Gabriel avait&nbsp;tort</>,
    corps: <>
      <p>Gabriel conçoit des modèles d'IA. Pendant longtemps, il a cru que son métier demandait une intelligence hors de portée des machines.</p>
      <p>En 2025, certains des meilleurs ingénieurs qu'il connaît confiaient déjà presque tout leur code à l'IA. Ce qu'il croyait le plus difficile à automatiser l'était beaucoup moins que&nbsp;prévu.</p>
      <p>Ce texte ne plaide pas contre l'IA. Il ne célèbre pas non plus ses promesses. Nous l'écrivons parce que ces questions nous occupent bien au-delà de notre&nbsp;travail.</p>
    </>,
  },
  {
    id: 'big-bang',
    titre: <>L'intelligence elle-même s'automatise</>,
    corps: <>
      <p>L'agriculture, l'écriture, l'imprimerie, la machine à vapeur, l'informatique : chaque grande révolution est née de l'intelligence humaine. L'intelligence était l'outil, et l'humain restait à l'origine de chaque&nbsp;invention.</p>
      <p>Avec l'IA, c'est l'intelligence elle-même qui devient automatisable. L'humain pourrait ne plus être celui qui invente. Pour Gabriel, c'est notre condition d'espèce qui&nbsp;change.</p>
      <p>Tom parle d'un big bang, le début de quelque chose. Il se propage dans toute la société. Personne ne fera une fois pour toutes sa « transition vers l'IA » : elle continuera de changer sous nos&nbsp;yeux.</p>
    </>,
  },
  {
    id: 'vitesse',
    titre: <>Tout va plus vite que nous le&nbsp;pensions</>,
    corps: <>
      <p>En 2022, les modèles peinaient à écrire une ligne de code qui fonctionne. Deux ans plus tard, ils produisaient des applications entières. Selon <S href="https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/">METR (mars 2025)</S>, la durée des tâches qu'une IA mène seule double environ tous les sept&nbsp;mois.</p>
      <p>La concurrence fera adopter l'IA très vite. Les révolutions industrielles ont mis des décennies à se diffuser. Celle-ci ira à la vitesse de la fibre optique. Un dirigeant à Tokyo lit le matin une réussite à San Francisco. L'après-midi, il lance sa propre&nbsp;transformation.</p>
      <p>Face à cela, beaucoup répondent « c'est de la science-fiction ». C'est le biais de normalité : croire que demain ressemblera à aujourd'hui. Une fusée vers la Lune ou une conversation avec une machine ont été de la science-fiction un&nbsp;jour.</p>
      <p>La courbe peut s'aplatir. Personne ne le sait. Cette incertitude devrait nous rendre&nbsp;attentifs.</p>
    </>,
  },
  {
    id: 'travail',
    titre: <>Le travail intellectuel perd de sa&nbsp;valeur</>,
    corps: <>
      <p>On dit souvent que l'IA ne fait que mimer le raisonnement. Mais une grande part de ce que nous appelons « savoir-faire » ressemble à de la reconnaissance de motifs. Rédiger selon des conventions ou analyser selon une méthode, l'IA le fait très&nbsp;bien.</p>
      <p>Elle touche à tout. Elle ne se fatigue pas et recommence autant qu'il le faut. Un poste qualifié coûte cher chaque année, une requête presque&nbsp;rien.</p>
      <p>Gabriel pense que l'IA va remplacer une immense partie du travail salarié. Pour Tom, c'est déjà le cas. Les métiers du corps et du soin semblent à l'abri, pour l'instant. Comme le dit Gabriel, les robots ne savent pas encore plier le&nbsp;linge.</p>
      <blockquote>Quand une erreur passe, personne ne se retourne contre le fabricant du modèle. On se retourne contre la personne qui l'a laissée&nbsp;passer.</blockquote>
      <p>Il restera donc des humains, ne serait-ce que pour porter la&nbsp;responsabilité.</p>
      <p>Ceux qui possèdent l'infrastructure, entreprises, investisseurs ou pays, risquent de s'enrichir très vite. Ceux qui vivent de leur travail intellectuel, beaucoup moins. Un revenu universel couvrirait peut-être les besoins matériels. Il ne répondrait pas au besoin de&nbsp;sens.</p>
    </>,
  },
  {
    id: 'humains',
    titre: <>Ce qui nous rend&nbsp;humains</>,
    corps: <>
      <p>Depuis Homo sapiens, la pensée nous distingue du reste du vivant. Si une machine fait le même travail intellectuel, et pour moins cher, que reste-t-il de nous ? Pour un avocat, un médecin ou un ingénieur, elle touche à son identité autant qu'à son&nbsp;salaire.</p>
      <p>La réponse de Gabriel : nous sommes humains parce que nous sommes vivants. Nous avons un corps, des désirs, nous souffrons et nous mourrons. Notre empathie a une base biologique, mais elle s'apprend aussi au contact des&nbsp;autres.</p>
      <p>Elle peut donc se désapprendre. Des enfants qui parlent sèchement à leur assistant vocal peuvent finir par parler ainsi aux gens. Pourquoi rester courtois avec les humains, si la machine obéit sans&nbsp;politesse ?</p>
      <p>Même le soin, pourtant, n'est plus un refuge évident. Dans une <S href="https://jamanetwork.com/journals/jamainternalmedicine/fullarticle/2804309">étude publiée dans JAMA Internal Medicine en 2023</S>, les réponses d'un chatbot à des questions de patients ont été jugées plus empathiques que celles de&nbsp;médecins.</p>
      <p>L'art pose la même question. Une œuvre relie deux personnes : l'artiste transmet quelque chose qui l'habite. L'IA peut produire un texte ou une image qu'on ne distingue plus d'une œuvre humaine. Mais il n'y a personne de l'autre côté. Si nous nous tournons vers elle, l'art devient un&nbsp;monologue.</p>
    </>,
  },
  {
    id: 'friction',
    titre: <>Une vie sans&nbsp;friction</>,
    corps: <>
      <p>Notre cerveau récompense ce qui nous a fait survivre. Les drogues et les réseaux sociaux ont appris à détourner ce circuit. Une IA personnelle, toujours disponible, jamais fatiguée de nous écouter, peut le faire mieux&nbsp;encore.</p>
      <p>Selon le <S href="https://cdt.org/insights/cdt-survey-research-finds-use-of-ai-in-k-12-schools-connected-to-negative-effects-on-students-including-their-real-life-relationships/">Center for Democracy &amp; Technology (octobre 2025)</S>, près d'un lycéen américain sur cinq est concerné. Il a eu une relation amoureuse avec une IA, ou connaît quelqu'un qui en a eu&nbsp;une.</p>
      <p>Apprendre passe par l'effort et par l'erreur. Une découverte a d'autant plus de valeur qu'elle a coûté à trouver. Un assistant qui retire chaque obstacle risque de former des adultes assistés, à l'aise mais vides. Et qui fixerait ce qu'il faut&nbsp;apprendre ?</p>
      <p>Nous n'avons pas la réponse. Personne ne l'a, et il faut se méfier de ceux qui prétendent le&nbsp;contraire.</p>
    </>,
  },
  {
    id: 'pouvoir',
    titre: <>Qui&nbsp;décide ?</>,
    corps: <>
      <p>Le pouvoir attire souvent les plus avides. Les dirigeants humains sont corruptibles, pressés, influençables. Une IA future, bien alignée sur nos valeurs, pourrait-elle décider plus justement, sans ego ? Gabriel pose la question sans dire que ce serait souhaitable, ni même&nbsp;possible.</p>
      <p>Car l'alignement a sa limite. Nous ne consultons pas les escargots avant de décider de leur sort. Une intelligence très supérieure à la nôtre pourrait nous traiter de la même façon, avec les meilleures intentions. Nous ne comprendrions pas ses raisons. Aligner une intelligence bien plus grande que la nôtre est peut-être une contradiction dans les&nbsp;termes.</p>
      <p>Saurons-nous encore la&nbsp;contrôler ?</p>
    </>,
  },
  {
    id: 'souverainete',
    titre: <>À qui appartient&nbsp;l'IA ?</>,
    corps: <>
      <p>Les grands modèles, les puces qui les font tourner et les serveurs qui les hébergent viennent surtout des États-Unis. Imaginez un seul pays qui posséderait toutes les moissonneuses-batteuses du monde. Les autres devraient les louer pour se nourrir, à ses prix et à ses&nbsp;conditions.</p>
      <p>Les chatbots ne sont pas neutres. Ceux qui les entraînent choisissent ce qu'ils mettent en avant et ce qu'ils laissent dans l'ombre. Quand ils deviennent l'intermédiaire entre chacun de nous et le réel, une influence douce, répétée des milliards de fois, devient possible. Gabriel n'y voit aucune paranoïa. La technique le permet&nbsp;déjà.</p>
      <p>Pour l'Europe, cette dépendance pèse plus lourd que celle au pétrole : elle touche notre capacité à penser et à décider.</p>
      <p>Avec une IA fermée, nous sommes locataires : le fournisseur peut changer ses prix, ses réponses, ou couper l'accès. Un modèle ouvert se télécharge, s'inspecte et se réentraîne : on en devient propriétaire. Il garde les biais de ceux qui l'ont entraîné, mais on peut les voir et les&nbsp;corriger.</p>
      <p>Pour Gabriel, l'Europe a là sa meilleure chance. Elle n'a pas besoin de créer son propre champion. Elle peut les faire tourner et les réentraîner chez elle. Cela demande des compétences, des serveurs et une volonté politique. Voilà pourquoi, chaque fois que c'est possible, nous faisons tourner l'IA dans l'entreprise elle-même ou en&nbsp;Europe.</p>
    </>,
  },
];

export function Page({ B, pages }) {
  return (
    <main id="top" className="p-vision">
      <section className="vi-tete" data-sommaire={page.fil}>
        <div className="wrap vi-tete-txt">
          <nav className="fil" aria-label="Fil d'Ariane"><a href={B || './'}>Accueil</a> / {page.fil}</nav>
          <h1>L'IA est un big&nbsp;bang</h1>
          <p className="grand">Ce que nous pensons de l'IA, du travail et de ce qui nous rend humains. Avec nos doutes, et nos&nbsp;désaccords.</p>
          <p className="vi-signe">Tom Andrieu et Gabriel Desbouis, fondateurs d'Alcoria · Décembre 2026 · 8&nbsp;minutes</p>
        </div>
      </section>

      <div className="wrap vi-corps">
        <nav className="vi-sommaire" aria-label="Sommaire">
          <ol>
            {CHAPITRES.map((c, i) => <li key={c.id}><a href={`#${c.id}`}><span className="vi-num">{romain(i + 1)}</span>{c.titre}</a></li>)}
            <li><a href="#desaccord"><span className="vi-num">{romain(CHAPITRES.length + 1)}</span>Là où nous divergeons</a></li>
            <li><a href="#choix"><span className="vi-num">{romain(CHAPITRES.length + 2)}</span>Ni catastrophe, ni naïveté</a></li>
          </ol>
        </nav>

        <article className="vi-texte">
          {CHAPITRES.map((c, i) => (
            <section key={c.id} id={c.id} className="vi-chap">
              <h2><span className="vi-num">{romain(i + 1)}</span>{c.titre}</h2>
              {c.corps}
            </section>
          ))}

          <section id="desaccord" className="vi-chap">
            <h2><span className="vi-num">{romain(CHAPITRES.length + 1)}</span>Là où nous divergeons</h2>
            <p>Sur l'IA en entreprise, nous sommes d'accord presque sur tout. Sur ce qu'elle fera de la société, beaucoup&nbsp;moins.</p>
            <div className="vi-deux">
              <div>
                <p className="vi-qui">Tom</p>
                <p>Ce changement est inévitable. La société va le prendre de plein fouet, et je doute que la France en tire son épingle du&nbsp;jeu.</p>
              </div>
              <div>
                <p className="vi-qui">Gabriel</p>
                <p>L'IA est un choix de société, et il faut l'éclairer en parlant au plus grand nombre. Elle n'est pas forcément bonne. Elle pourrait même causer notre&nbsp;perte.</p>
              </div>
            </div>
          </section>

          <section id="choix" className="vi-chap">
            <h2><span className="vi-num">{romain(CHAPITRES.length + 2)}</span>Ni catastrophe, ni naïveté</h2>
            <p>L'IA pourrait aider face au climat, aux maladies et à la faim, peut-être même au vieillissement. Elle pourrait aussi défaire les liens entre les gens, affaiblir la démocratie et nous retirer l'effort qui donne du&nbsp;sens. Elle peut nous libérer des tâches ingrates, ou nous rendre&nbsp;passifs.</p>
            <p>Tout dépendra des choix que nous ferons, ou que nous laisserons faire. Ces choix se font aussi dans chaque entreprise. Quoi confier à l'IA, quoi garder, qui décide, et que deviennent ceux qui y&nbsp;travaillent ?</p>
            <p>C'est pour cela que nous avons fondé Alcoria. Nous voulions être de ceux qui accompagnent ce changement plutôt que de le regarder&nbsp;passer.</p>
            <p>Nous n'avons pas de doctrine à vendre. Nous voulons que ces questions soient prises au&nbsp;sérieux.</p>
            <blockquote>Qu'est-ce qui nous rend humains, si ce n'est plus&nbsp;l'intelligence ?</blockquote>
            <p className="vi-suite">Si elles vous occupent aussi, <a href={`${B}contact/`}>écrivez-nous</a>. Et pour voir comment nous travaillons avec les entreprises : <a href={pages?.['accompagnement/'] ? `${B}accompagnement/` : `${B}#offre`}>notre accompagnement</a>.</p>
          </section>
        </article>
      </div>
    </main>
  );
}

function romain(n) {
  return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n];
}
