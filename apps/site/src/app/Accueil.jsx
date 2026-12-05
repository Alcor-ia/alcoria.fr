import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';

// The landing as a path (Tom, 5 December 2026): the hook, two readers (the manager, then anyone who uses
// ChatGPT), what Alcoria sets up, one section per offer (audit, training, tools, data), why they do it,
// who they are, then the prices and the contact. Facts: Tom's and Gabriel's written answers (Base Alcoria,
// 3 December 2026, and Tom's messages of 4 and 5 December 2026) and .claude/rules/copy.md.
export function Accueil({ B, contact }) {
  return (
    <main id="top">
      {/* 1. hero: scrolling down dives into the star of the symbol and comes out in the light (next section) */}
      <div className="plonge" data-plonge="">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <h1>On vient voir avec vous où l'IA fait vraiment gagner du&nbsp;temps</h1>
              <p className="sous">Conseil et formation IA, dans le Vaucluse et alentours. On commence par un audit avec vos équipes, puis on les forme et, si besoin, on fabrique vos&nbsp;outils.</p>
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
              <p>Vos équipes perdent des heures entre deux services. Un mail attend sa réponse, un fichier est recopié d'un logiciel à l'autre. On vous parle d'IA partout, et vous vous demandez ce que vos concurrents en font déjà. Vous voulez aussi savoir où partent vos données, et en rester maître. Entre les effets de mode et le manque de temps pour tester, difficile de savoir par où&nbsp;commencer.</p>
            </div>
            <div>
              <h2 className="fort">Vous utilisez déjà ChatGPT&nbsp;?</h2>
              <p>Vous lui posez une question, il répond, et vous recopiez la réponse ailleurs. Une IA peut aussi faire le travail elle-même, puis vous demander de&nbsp;valider.</p>
              <p>Vous vous demandez peut-être si elle va vous remplacer. Vos tâches vont changer, c'est&nbsp;vrai.</p>
              <p>Pour nous, votre travail sera de guider l'IA et de répondre de ce qu'elle&nbsp;produit.</p>
              <p>Si votre entreprise ou celle d'un ami s'y intéresse, envoyez-leur cette&nbsp;page.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. what Alcoria sets up: the view of each partner (Base Alcoria), then one line per offer, each a link */}
      <section className="offre" id="offre">
        <div className="wrap offre-grid">
          <div className="offre-txt">
            <h2 className="h2">Ce qu'on met en place chez&nbsp;vous</h2>
            <p className="grand">Pour Gabriel, l'IA va restructurer l'économie. Pour Tom, les entreprises qui la mettent en place proprement en tireront le&nbsp;plus.</p>
            <p>Vous pouvez tout nous confier, ou une seule&nbsp;étape.</p>
          </div>
          <ol className="liste offre-liste">
            <li><a href="#audit"><h3>L'audit</h3><p>On regarde vos équipes travailler, et on repère où l'IA peut les&nbsp;aider.</p></a></li>
            <li><a href="#formation"><h3>La formation</h3><p>De la première découverte à la pratique sur les outils que vous aurez&nbsp;choisis.</p></a></li>
            <li><a href="#outils"><h3>Les outils sur mesure</h3><p>Un outil pour une tâche précise, ou tous vos logiciels internes repensés avec&nbsp;l'IA.</p></a></li>
            <li><a href="#suivi"><h3>Le suivi</h3><p>Chaque mois, ce qui a changé dans l'IA et ce que ça change chez&nbsp;vous.</p></a></li>
            <li><a href="#donnees"><h3>Vos données</h3><p>Ce qui est confidentiel reste chez vous. Le reste part anonymisé, ou chez un hébergeur&nbsp;européen.</p></a></li>
            <li><a href="#pourquoi"><h3>Votre équipe</h3><p>On réfléchit avec vous à ce que l'IA change pour vos salariés et votre&nbsp;activité.</p></a></li>
          </ol>
        </div>
      </section>

      {/* 4. the audit: on site, with the employees (Tom's and Gabriel's method), and the report (Base Alcoria) */}
      <section className="audit" id="audit">
        <div className="audit-grid">
          <div className="audit-txt">
            <h2 className="h2">D'abord, on passe du temps avec vos&nbsp;équipes</h2>
            <p className="grand">Dans vos locaux, on regarde travailler au moins une personne par service, pendant des&nbsp;heures.</p>
            <p>Chacun nous raconte sa journée&nbsp;: ce qu'il reçoit, ce qu'il transmet à qui, et le temps que ça&nbsp;prend.</p>
            <p>On vous demande ce que vous pensez de l'IA. Puis on regarde si ce qui compte pour la direction compte aussi pour les&nbsp;équipes.</p>
            <div className="cr">
              <h3>Ce que vous recevez ensuite</h3>
              <ul>
                <li>La carte de qui fait quoi, et de qui échange avec&nbsp;qui.</li>
                <li>La même carte avec l'IA, en plusieurs propositions classées par&nbsp;priorité.</li>
                <li>Ce que l'IA pourrait changer dans votre activité ces prochaines années, jusqu'à votre modèle&nbsp;économique.</li>
                <li>Une proposition de travaux pour la&nbsp;suite.</li>
              </ul>
            </div>
          </div>
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-audit" poster="marque-conseil-audit.jpg" dpr="1.5" />
          </div>
        </div>
      </section>

      {/* 5. training: the levels Tom listed on 5 December 2026, then the proof (one symbol per person trained) */}
      <section className="presta" id="formation">
        <div className="presta-grid">
          <div className="presta-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-formation" poster="marque-conseil-formation.webp" dpr="1.5" />
          </div>
          <div className="presta-txt">
            <h2 className="h2">Ensuite, on forme vos&nbsp;équipes</h2>
            <ol className="liste">
              <li><div><h3>Pour mettre un pied dans l'IA.</h3><p>Une formation courte pour comprendre comment elle marche, ses forces et ses&nbsp;failles.</p></div></li>
              <li><div><h3>Pour choisir vos outils.</h3><p>On essaie avec vous les outils disponibles, et on voit lesquels conviennent à votre&nbsp;entreprise.</p></div></li>
              <li><div><h3>Pour s'en servir tous les jours.</h3><p>Une fois l'outil choisi, théorie et pratique. Chacun mène une de ses propres tâches au bout avec l'IA, et on l'aide à y&nbsp;arriver.</p></div></li>
              <li><div><h3>Pour vos outils sur mesure.</h3><p>Chaque personne qui s'en sert est formée, ou des référents qui aideront les&nbsp;autres.</p></div></li>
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
              <p className="grand">Tom et Gabriel ont déjà mis en production des applications d'IA complexes. Chez vous, ils peuvent repenser tous vos logiciels internes autour de l'IA, jusqu'à votre CRM ou votre&nbsp;ERP.</p>
              <p>L'IA fait le travail d'exécution. Vos équipes gardent le savoir du métier, jugent ce qu'elle produit et en portent la&nbsp;responsabilité.</p>
              <p>On passe une journée avec chaque équipe pour fabriquer des outils faits pour sa façon de&nbsp;travailler.</p>
              <p>Ces outils se parlent entre eux, donc ce qu'une équipe transmet à une autre n'est plus recopié à la&nbsp;main.</p>
              <p>Vous testez chaque outil presque le jour même, et on l'ajuste avec vous. Quelqu'un de chez vous relit chaque document préparé par l'IA avant qu'il&nbsp;parte.</p>
            </div>
            <ul className="outils-liste">
              <li><h3>Une skill</h3><p>Votre façon de faire une tâche (un rapport, un devis, une présentation…), écrite pour que l'IA la refasse comme&nbsp;vous.</p></li>
              <li><h3>Un assistant sur vos documents</h3><p>Il est branché sur tous vos documents et peut vous rendre indépendant de Microsoft. Il tourne sur votre serveur ou chez un hébergeur&nbsp;européen.</p></li>
              <li><h3>Des applications sur mesure</h3><p>Selon le besoin, on fabrique un outil ou plusieurs, et des agents les relient aux logiciels que vous&nbsp;gardez.</p></li>
              <li><h3>Un agent au quotidien</h3><p>Branché sur vos logiciels, il prend en charge des tâches complexes, comme répondre au support, suivre les commandes ou&nbsp;prospecter.</p></li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6b. the monthly follow-up (Base Alcoria, « Suivi mensuel »: Gabriel's letter, Tom's additions) */}
      <section className="outils suivi" id="suivi">
        <div className="wrap outils-grid">
          <div className="outils-txt">
            <h2 className="h2">Et chaque mois, on vous dit ce qui&nbsp;change</h2>
            <p className="grand">Vous recevez une lettre sur ce qui a changé dans l'IA, et sur ce que ça change pour votre&nbsp;activité.</p>
          </div>
          <ul className="outils-liste suivi-liste">
            <li><p>Les nouveaux outils et les skills qui peuvent vous&nbsp;servir.</p></li>
            <li><p>S'il faut former vos équipes à une&nbsp;nouveauté.</p></li>
            <li><p>Ce qu'on peut ajouter à vos outils et à vos façons de&nbsp;travailler.</p></li>
            <li><p>Une proposition de mission, quand une nouveauté en vaut la&nbsp;peine.</p></li>
          </ul>
        </div>
      </section>

      {/* 7. governance and local models (Tom and Gabriel, Base Alcoria: classification, NDA, local models,
          anonymisation, providers hosted in Europe) */}
      <section className="audit donnees" id="donnees">
        <div className="audit-grid">
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" dpr="1.5" zoom="1.2" />
          </div>
          <div className="audit-txt">
            <h2 className="h2">Vous savez ce qui peut sortir de chez&nbsp;vous</h2>
            <p className="grand">Avant de choisir un outil, on regarde avec vous ce qui est confidentiel, document par&nbsp;document.</p>
            <p>On suit vos règles internes et les lois qui s'appliquent, comme le RGPD, ou HDS pour les données de&nbsp;santé. L'accord de confidentialité est signé dès le&nbsp;départ.</p>
            <p>Les dossiers qui ne doivent pas sortir restent sur une IA installée chez vous. Les autres peuvent être anonymisés avant de&nbsp;partir.</p>
            <p>Pour le reste, on prend Mistral, ou Claude et ChatGPT hébergés en Europe, qui ne s'entraînent pas sur vos&nbsp;données.</p>
          </div>
        </div>
      </section>

      {/* 8. what they think: where Tom and Gabriel differ, then where they agree (Base Alcoria, « Ce qu'ils pensent »
          and « Là où ils divergent »). Each view stays with its author. */}
      <section className="nous" id="pourquoi">
        <div className="wrap">
          <h2 className="h2">Ce qu'on pense de&nbsp;l'IA</h2>
          <div className="deux nous-avis">
            <div>
              <h3 className="fort">Gabriel</h3>
              <p>Il pense que l'IA n'est pas forcément une bonne chose. Pour lui, c'est un choix de société, à expliquer au plus grand&nbsp;nombre.</p>
            </div>
            <div>
              <h3 className="fort">Tom</h3>
              <p>Il pense qu'elle arrive de toute façon, et que la société va la prendre de plein&nbsp;fouet.</p>
            </div>
          </div>
          <div className="nous-accord">
            <p className="grand">Tous deux pensent qu'elle va reprendre une grande partie du travail&nbsp;salarié.</p>
            <div className="nous-suite">
              <p>Des personnes resteront, ne serait-ce que pour porter la responsabilité de ce que l'IA&nbsp;produit.</p>
              <p>Mise en place sans accompagnement, elle remplace des gens et laisse des outils&nbsp;fragiles.</p>
              <p>Vous choisissez quoi faire du temps gagné, par exemple soigner le travail ou chercher de nouveaux&nbsp;marchés.</p>
              <p>On en parle dès l'audit, puis on vous aide à conduire ce changement avec votre&nbsp;équipe.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. who they are (Base Alcoria, « Tom Andrieu » and « Gabriel Desbouis »; Tom's comments of 5 December 2026: only what supports the mission, both run the audits) */}
      <section className="equipe" id="equipe">
        <div className="wrap">
          <h2 className="h2">Tom et&nbsp;Gabriel</h2>
          <p className="equipe-intro">Ils mènent les audits ensemble et suivent tous les deux ce qui sort en&nbsp;IA.</p>
          <div className="deux">
            <div>
              <h3 className="fort">Tom Andrieu</h3>
              <p>Directeur général. Chez Itesoft, il a travaillé sur l'architecture d'un logiciel en ligne. Avec l'application RideMyPark, il a appris à monter une&nbsp;entreprise.</p>
              <p>Il fabrique avec l'IA des applications iOS et FAKT, un logiciel libre de devis et de factures. Le marketing de RideMyPark tourne avec des outils qu'il a construits avec Claude&nbsp;Code.</p>
              <p>Chez Alcoria, il est sur le terrain et fabrique les outils et les&nbsp;applications.</p>
              <p><a href="https://www.linkedin.com/in/andrieu-tom/" rel="noopener">Tom sur LinkedIn <span aria-hidden="true">↗</span></a></p>
            </div>
            <div>
              <h3 className="fort">Gabriel Desbouis</h3>
              <p>Président. Passionné de sciences et de philosophie, il a choisi l'informatique parce qu'elle ouvre sur tout le reste. Il s'est tourné vers l'IA juste avant la sortie de&nbsp;ChatGPT.</p>
              <p>Il connaît en profondeur le fonctionnement des modèles, les systèmes d'agents et leur déploiement. Il réfléchit aussi à ce que l'IA change pour l'avenir des&nbsp;entreprises.</p>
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
            <li><div><h3>L'audit</h3><p>Il peut être déduit du prix si vous nous confiez ensuite vos outils sur&nbsp;mesure.</p></div><span className="montant">2&nbsp;400&nbsp;€</span></li>
            <li><div><h3><a href="#formation">La formation</a></h3><p>Une demi-journée pour découvrir l'IA, 500&nbsp;€. Une journée pour aller plus loin, 1&nbsp;000&nbsp;€. Par groupes de huit au&nbsp;plus.</p></div><span className="montant"><small>à partir de </small>500&nbsp;€</span></li>
            <li><div><h3><a href="#outils">Les outils sur mesure</a></h3><p>D'une skill pour une tâche jusqu'à la refonte de votre CRM ou de votre ERP autour de l'IA. On les chiffre avec&nbsp;vous.</p></div><span className="montant"><small>à partir de </small>1&nbsp;500&nbsp;€</span></li>
            <li><div><h3>Un agent au quotidien</h3><p>Il est branché sur vos logiciels et automatise des tâches complexes, comme répondre au support ou suivre les commandes. Pour une PME, 490&nbsp;€ par&nbsp;mois.</p></div><span className="montant"><small>à partir de </small>390&nbsp;€<small>/mois</small></span></li>
            <li><div><h3><a href="#suivi">Le suivi</a></h3><p>Vos outils restent à jour quand les modèles&nbsp;changent.</p></div><span className="montant">300&nbsp;€<small>/mois</small></span></li>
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
