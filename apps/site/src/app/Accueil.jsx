import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import { lien } from './Offre.jsx';

// The landing as a path (Tom, 5 December 2026): the hook, two readers (the manager, then anyone who uses
// ChatGPT), what Alcoria sets up, one section per offer (audit, training, tools, data), why they do it,
// who they are, then the prices and the contact. Facts: Tom's and Gabriel's written answers (Base Alcoria,
// 3 December 2026, and Tom's messages of 4 and 5 December 2026) and .claude/rules/copy.md.
export function Accueil({ B, contact, pages }) {
  const L = (chemin, ancre) => lien(B, pages, chemin, ancre);
  return (
    <main id="top">
      {/* 1. hero: scrolling down dives into the star of the symbol and comes out in the light (next section) */}
      <div className="plonge" data-plonge="">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <h1>On vient voir avec vous où l'IA fait vraiment gagner du&nbsp;temps</h1>
              <p className="sous">Conseil et formation IA, dans le Vaucluse et alentours. On commence par un audit, puis on forme vos équipes et, si besoin, on fabrique vos&nbsp;outils.</p>
              <p><Button asChild><a href="#contact">Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button></p>
            </div>
            <div className="hero-sym" aria-hidden="true">
              <Scene B={B} nom="fusion-or" poster="fusion-or.webp" plein dpr="2" zoom="1.75" />
            </div>
          </div>
          <div className="plonge-voile" aria-hidden="true" />
        </section>
      </div>

      {/* 2. two readers: the manager (friction, the fear of missing out, the data), then anyone who uses ChatGPT */}
      <section className="pourqui">
        <div className="wrap">
          <div className="deux">
            <div>
              <h2 className="fort">Vous dirigez l'entreprise&nbsp;?</h2>
              <p>Vos équipes perdent des heures entre deux services. Un mail attend sa réponse, un fichier est recopié d'un logiciel à l'autre. </p>
              <p>On vous parle d'IA partout, et vous vous demandez ce que vos concurrents en font déjà. Vous voulez aussi savoir où partent vos données. Entre les effets de mode et le manque de temps pour tester, difficile de savoir par où&nbsp;commencer.</p>
            </div>
            <div>
              <h2 className="fort">Vous utilisez déjà ChatGPT&nbsp;?</h2>
              <p>Vous lui posez une question, puis vous recopiez sa réponse ailleurs. Une IA peut aussi faire le travail elle-même, puis vous demander de&nbsp;valider.</p>
              {/* Gabriel's essay, X §3: texts written to conventions, analyses that follow a codifiable method, "exactement ce que les systèmes d'IA font de mieux" */}
              <p>Elle réussit le mieux ce qui suit des règles, comme un courrier rédigé selon les usages ou une analyse qui reprend toujours la même&nbsp;méthode.</p>
              <p>Vous avez peut-être peur qu'elle vous remplace. Vos tâches vont changer, et votre travail sera de la guider, de juger ce qu'elle produit et d'en&nbsp;répondre.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. what Alcoria sets up: the view of each partner (Base Alcoria), then one line per offer, each a link */}
      <section className="offre" id="offre">
        <div className="wrap offre-grid">
          <div className="offre-txt">
            <h2 className="h2">Ce qu'on met en place chez&nbsp;vous</h2>
            <p className="grand">On pense que les entreprises qui mettent l'IA en place proprement en tireront le&nbsp;plus.</p>
            <p>Vous pouvez tout nous confier, ou une seule&nbsp;étape.</p>
          </div>
          <ol className="liste offre-liste">
            <li><a href={L('audit/', 'audit')}><h3>L'audit</h3><p>On regarde vos équipes travailler et on repère où l'IA peut les&nbsp;aider.</p></a></li>
            <li><a href={L('formation-ia/', 'formation')}><h3>La formation</h3><p>De la première découverte à la pratique sur les outils que vous aurez&nbsp;choisis.</p></a></li>
            <li><a href={L('outils-sur-mesure/', 'outils')}><h3>Les outils sur mesure</h3><p>Un outil pour une tâche précise, ou tous vos logiciels internes repensés avec&nbsp;l'IA.</p></a></li>
            <li><a href={L('suivi-ia/', 'suivi')}><h3>Le suivi</h3><p>Chaque mois, ce qui a changé dans l'IA et ce que ça change chez&nbsp;vous.</p></a></li>
            <li><a href={L('donnees-ia/', 'donnees')}><h3>Vos données</h3><p>Ce qui est confidentiel reste chez vous. Le reste part anonymisé, ou chez un hébergeur&nbsp;européen.</p></a></li>
            <li><a href="#pourquoi"><h3>Ce que ça change pour vos salariés</h3><p>Dès l'audit, on vous aide à conduire le&nbsp;changement.</p></a></li>
          </ol>
        </div>
      </section>

      {/* 4. the audit: on site, with the employees (Tom's and Gabriel's method), and the report (Base Alcoria) */}
      <section className="audit" id="audit">
        <div className="audit-grid">
          <div className="audit-txt">
            <h2 className="h2">D'abord, on passe du temps avec vos&nbsp;équipes</h2>
            <p className="grand">Dans vos locaux, on passe des heures à regarder travailler au moins une personne par&nbsp;service.</p>
            <p>Chacun nous dit ce qu'il reçoit, ce qu'il transmet à qui et le temps que ça&nbsp;prend.</p>
            <p>On vous demande ce que vous pensez de l'IA. Puis on regarde si ce qui compte pour la direction compte aussi pour les&nbsp;équipes.</p>
            <div className="cr">
              <h3>Ce que vous recevez ensuite</h3>
              <ul>
                <li>La carte de qui fait quoi, et de qui échange avec&nbsp;qui.</li>
                <li>La même carte avec l'IA, en plusieurs propositions classées par&nbsp;priorité.</li>
                <li>Ce que l'IA pourrait changer dans votre activité ces prochaines années, jusqu'à votre modèle&nbsp;économique.</li>
                <li>Une proposition de travaux pour la&nbsp;suite.</li>
              </ul>
              <p className="lien-detail"><a href={`${B}audit/`}>Le détail de l'audit <span aria-hidden="true">→</span></a></p>
            </div>
          </div>
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-audit" poster="marque-conseil-audit.webp" dpr="1.5" differe />
          </div>
        </div>
      </section>

      {/* 5. training: the levels Tom listed on 5 December 2026, then the proof (one symbol per person trained) */}
      <section className="presta" id="formation">
        <div className="presta-grid">
          <div className="presta-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-formation" poster="marque-conseil-formation.webp" dpr="1.5" differe />
          </div>
          <div className="presta-txt">
            <h2 className="h2">Ensuite, on forme vos&nbsp;équipes</h2>
            <ol className="liste">
              <li><div><h3>Pour mettre un pied dans l'IA.</h3><p>Une formation courte pour comprendre comment elle marche, ses forces et ses&nbsp;failles.</p></div></li>
              <li><div><h3>Pour choisir vos outils.</h3><p>On essaie avec vous les outils&nbsp;disponibles.</p></div></li>
              <li><div><h3>Pour travailler avec l'IA tous les jours.</h3><p>Théorie et pratique sur l'outil choisi. Chacun mène une de ses tâches au bout avec&nbsp;l'IA.</p></div></li>
              <li><div><h3>Pour vos outils sur mesure.</h3><p>On forme chaque personne qui s'en sert, ou des référents qui aideront les&nbsp;autres.</p></div></li>
            </ol>
          </div>
        </div>
        {/* one symbol per person trained (js/essaim.js); the figures are the ones allowed by .claude/rules/copy.md */}
        <div className="wrap chiffres">
          <div className="chiffres-txt">
            <p className="chiffre"><strong>Plus de 150</strong><span>personnes formées à l'IA par Tom et Gabriel, dans des métiers très différents, du développement aux RH en passant par le&nbsp;marketing</span></p>
            <p className="chiffre"><strong>4,81/5</strong><span>note moyenne au questionnaire de fin de&nbsp;formation</span></p>
          </div>
          <div className="essaim" aria-hidden="true" data-essaim="150" />
        </div>
      </section>

      {/* 6. custom tools: Tom's message of 5 December 2026 and Base Alcoria (skills, quick iterations, document assistant) */}
      <section className="outils" id="outils">
        <div className="wrap">
          <h2 className="h2">Puis on fabrique vos&nbsp;outils</h2>
          <div className="outils-grid">
            <div className="outils-txt">
              <p className="grand">Tom et Gabriel ont déjà mis en production des applications d'IA complexes. Ils peuvent repenser tous vos logiciels internes autour de l'IA, jusqu'à votre CRM ou votre&nbsp;ERP.</p>
              <p>L'IA fait le travail d'exécution. Vos équipes gardent le savoir du métier, jugent ce qu'elle produit et en portent la&nbsp;responsabilité.</p>
              <p>On passe une journée avec chaque équipe pour fabriquer des outils faits pour sa façon de&nbsp;travailler. Ces outils se parlent entre eux, donc ce qu'une équipe transmet à une autre n'est plus recopié à la main. Vous testez chaque outil presque le jour même et on l'ajuste. Quelqu'un de chez vous relit chaque document préparé par l'IA avant qu'il&nbsp;parte.</p>
            </div>
            <ul className="outils-liste">
              <li><h3>Un skill</h3><p>Votre façon de faire une tâche (un rapport, un devis, une présentation…), écrite pour que l'IA la refasse comme&nbsp;vous.</p></li>
              <li><h3>Un assistant sur vos documents</h3><p>Il peut vous rendre indépendant de Microsoft. Il tourne sur votre serveur ou chez un hébergeur&nbsp;européen.</p></li>
              <li><h3>Des applications sur mesure</h3><p>On en fabrique une ou plusieurs, que des agents relient aux logiciels que vous&nbsp;gardez.</p></li>
              <li><h3><a href={L('agent-ia/', 'outils')}>Un agent au quotidien</a></h3><p>Branché sur vos logiciels actuels, sans rien redévelopper, il répond au support, suit les commandes, relance les fournisseurs ou&nbsp;prospecte.</p></li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6b. the monthly follow-up (Base Alcoria, « Suivi mensuel »: Gabriel's letter, Tom's additions) */}
      <section className="outils suivi" id="suivi">
        <div className="wrap outils-grid">
          <div className="outils-txt">
            <h2 className="h2">Et chaque mois, on vous dit ce qui&nbsp;change</h2>
            <p className="grand">L'IA bouge très vite. On suit ses nouveautés et on regarde ce qu'elles changent à ce qu'on a mis en place&nbsp;ensemble.</p>
          </div>
          <ul className="outils-liste suivi-liste">
            <li><p>Une newsletter chaque mois sur ce qui sort en&nbsp;IA.</p></li>
            <li><p>Un point fait pour votre entreprise&nbsp;: faut-il faire évoluer vos outils ou votre façon de&nbsp;travailler&nbsp;?</p></li>
            <li><p>Les petits ajustements de vos outils sont compris dans le&nbsp;prix.</p></li>
            <li><p>Pour un changement plus important, une nouvelle formation ou un outil à faire évoluer, on vous fait une&nbsp;proposition.</p></li>
          </ul>
        </div>
      </section>

      {/* 7. governance and local models (Tom and Gabriel, Base Alcoria: classification, NDA, local models,
          anonymisation, providers hosted in Europe) */}
      <section className="audit donnees" id="donnees">
        <div className="audit-grid">
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" dpr="1.5" zoom="1.2" differe />
          </div>
          <div className="audit-txt">
            <h2 className="h2">Vous savez ce qui peut sortir de chez&nbsp;vous</h2>
            <p className="grand">Avant de choisir un outil, on repère ce qui est&nbsp;confidentiel.</p>
            <p>On suit vos règles internes et les lois qui s'appliquent, comme le RGPD, ou HDS pour les données de&nbsp;santé. L'accord de confidentialité est signé dès le&nbsp;départ.</p>
            <p>Les dossiers confidentiels restent sur une IA installée chez vous. Les autres peuvent être anonymisés avant de&nbsp;partir.</p>
            {/* Gabriel's essay, XVI: an open model runs on your servers, "on passe de locataire à propriétaire du déploiement" */}
            <p>Cette IA vous appartient. Personne ne peut en changer le prix ni vous en couper&nbsp;l'accès.</p>
            <p>Pour le reste, on prend Mistral, ou Claude et ChatGPT hébergés en Europe, qui ne s'entraînent pas sur vos&nbsp;données.</p>
          </div>
        </div>
      </section>

      {/* 8. what they think, together (Base Alcoria, « Ce qu'ils pensent »: work, support, the time saved). Tom asked on
          5 December 2026 to drop the separate views of each partner. */}
      <section className="nous" id="pourquoi">
        <div className="wrap">
          <h2 className="h2">Ce qu'on pense de&nbsp;l'IA</h2>
          <div className="nous-accord">
            <p className="grand">Elle va reprendre une grande partie du travail&nbsp;salarié.</p>
            <div className="nous-suite">
              <p>Mise en place sans accompagnement, elle remplace des gens et laisse des outils&nbsp;fragiles.</p>
              <p>Vous choisissez quoi faire du temps gagné, par exemple soigner le travail ou chercher de nouveaux&nbsp;marchés.</p>
              <p>On en parle dès l'audit, puis on vous aide à conduire ce changement avec votre&nbsp;équipe.</p>
            </div>
          </div>
          {/* Gabriel's own view, attributed to him (contenu.md: never merge Tom's and Gabriel's views). Essay, préambule and
              II (he thought his job out of reach; in 2025 some of the best engineers he knows handed almost all their code
              to AI), XIX §3-4 (free us from thankless tasks or make us passive; "des choix que nous ferons, ou que nous
              laisserons faire"). */}
          <div className="nous-gabriel">
            <p>Gabriel croyait son métier, écrire du code, hors de portée des machines. En 2025, certains des meilleurs ingénieurs qu'il connaît confiaient déjà presque tout leur code à&nbsp;l'IA.</p>
            <p>Dans son essai, il écrit qu'elle peut nous libérer des tâches répétitives, ou nous rendre passifs. Tout dépendra des choix que nous ferons, ou que nous laisserons&nbsp;faire.</p>
            {pages?.['regard-gabriel/'] && <p><a href={`${B}regard-gabriel/`}>Ce que pense Gabriel <span aria-hidden="true">→</span></a></p>}
          </div>
        </div>
      </section>

      {/* 9. who they are (Base Alcoria, « Tom Andrieu » and « Gabriel Desbouis »; Tom's comments of 5 December 2026: only what supports the mission, both run the audits) */}
      <section className="equipe" id="equipe">
        <div className="wrap">
          <h2 className="h2">Tom et&nbsp;Gabriel</h2>
          <p className="equipe-intro">Ils mènent les audits ensemble et suivent ce qui sort en&nbsp;IA.</p>
          <div className="deux">
            <div>
              <h3 className="fort">Tom Andrieu</h3>
              <p>Directeur général. Il a refait toute son application, RideMyPark, avec des agents IA. Elle est plus sûre et évolue&nbsp;facilement.</p>
              <p>Il expérimente et met en production des systèmes d'agents qui modèrent des contenus ou passent des&nbsp;appels.</p>
              <p><a href="https://www.linkedin.com/in/andrieu-tom/" rel="noopener">Tom sur LinkedIn <span aria-hidden="true">↗</span></a></p>
            </div>
            <div>
              <h3 className="fort">Gabriel Desbouis</h3>
              <p>Président. Passionné de sciences et de philosophie, il a choisi l'informatique parce qu'elle ouvre sur tout le reste. Il s'est tourné vers l'IA juste avant la sortie de&nbsp;ChatGPT.</p>
              <p>Il connaît le fonctionnement des modèles, les systèmes d'agents et leur déploiement. Il réfléchit aussi à ce que l'IA change pour l'avenir des&nbsp;entreprises.</p>
              {/* his essay (Gabriel, 5 December 2026); the /regard-gabriel/ page once published, the essay on Fellow until then */}
              <p>{pages?.['regard-gabriel/']
                ? <a href={`${B}regard-gabriel/`}>Ce qu'il pense de l'IA</a>
                : <a href="https://www.fellow.news/essai" rel="noopener">Son essai sur l'IA <span aria-hidden="true">↗</span></a>}</p>
              <p><a href="https://www.linkedin.com/in/gabriel-desbouis/" rel="noopener">Gabriel sur LinkedIn <span aria-hidden="true">↗</span></a></p>
            </div>
          </div>
        </div>
      </section>

      {/* 10. prices (Gabriel's grid, December 2026; training, tools, audit and agent reworded by Tom on 5 December 2026, to be approved by Gabriel) */}
      <section className="prix" id="prix">
        <div className="wrap">
          <h2 className="h2">Les prix</h2>
          <ul className="tarifs">
            <li><div><h3><a href={`${B}audit/`}>L'audit</a></h3><p>Il peut être déduit du prix si vous nous confiez ensuite vos outils sur&nbsp;mesure.</p></div><span className="montant">2&nbsp;400&nbsp;€</span></li>
            <li><div><h3><a href={L('formation-ia/', 'formation')}>La formation</a></h3><p>Une demi-journée pour découvrir l'IA, 500&nbsp;€. Une journée pour aller plus loin, 1&nbsp;000&nbsp;€. Par groupes de huit au&nbsp;plus.</p></div><span className="montant"><small>à partir de </small>500&nbsp;€</span></li>
            <li><div><h3><a href={L('outils-sur-mesure/', 'outils')}>Les outils sur mesure</a></h3><p>D'un skill pour une tâche jusqu'à la refonte de votre CRM ou de votre ERP autour de l'IA. On les chiffre avec&nbsp;vous.</p></div><span className="montant"><small>à partir de </small>1&nbsp;500&nbsp;€</span></li>
            <li><div><h3><a href={L('agent-ia/', 'outils')}>Un agent au quotidien</a></h3><p>Il est branché sur vos logiciels et automatise des tâches complexes, comme répondre au support ou suivre les commandes.</p></div><span className="montant"><small>à partir de </small>390&nbsp;€<small>/mois</small></span></li>
            <li><div><h3><a href={L('suivi-ia/', 'suivi')}>Le suivi</a></h3><p>On suit les nouveautés de l'IA pour vous et on vous propose de faire évoluer ce qu'on a mis en place. Les petits ajustements sont&nbsp;compris.</p></div><span className="montant">300&nbsp;€<small>/mois</small></span></li>
          </ul>
          <p className="tarifs-note">Prix hors taxes. Un projet plus large est chiffré après l'audit.</p>
        </div>
      </section>

      {/* 11. contact: the form is filled in by the build (pre-rendered island, see build.js) */}
      <section className="contact" id="contact">
        <div className="wrap">
          <h2 className="h2">Dites-nous ce qui vous prend du temps</h2>
          <div className="w-full" data-ile="contact" data-action={contact} />
          <p className="relais">On vous répond sous deux jours&nbsp;ouvrés.</p>
        </div>
      </section>
    </main>
  );
}
