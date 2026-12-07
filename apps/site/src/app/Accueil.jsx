import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import { lien } from './Offre.jsx';
import { logiciels, fournisseurs, outilsIA } from './logos.js';
import tailles from './logos-tailles.json';
import { Marque } from './Marque.jsx';

// The landing as a path: the hook, two readers (the manager, then anyone who uses ChatGPT), the software the AI
// plugs into, what Alcoria sets up, one section per offer, an example from first meeting to follow-up, the data,
// who they are, the prices and the contact. Each section names itself for the side index (data-sommaire,
// js/sommaire.js). Facts: Base Alcoria and .claude/rules/copy.md.
export function Accueil({ B, contact, pages }) {
  const L = (chemin, ancre) => lien(B, pages, chemin, ancre);
  const Detail = ({ chemin, children }) => (chemin === 'audit/' || pages?.[chemin]) && (
    <p className="lien-detail"><a href={`${B}${chemin}`}>{children} <span aria-hidden="true">→</span></a></p>
  );
  return (
    <main id="top">
      {/* 1. hero: scrolling down dives into the star of the symbol and comes out in the light (next section) */}
      <div className="plonge" data-plonge="">
        <section className="hero" data-sommaire="Accueil">
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <h1>Trouvons ensemble où l'IA vous fait gagner du&nbsp;temps</h1>
              <p className="sous">Conseil et formation IA, dans le Vaucluse et alentours. Nous commençons par un audit, puis formons vos équipes et, si besoin, fabriquons vos&nbsp;outils.</p>
              <div className="hero-cta">
                <Button asChild><a href="#contact">Discutons de votre projet <span className="fl" aria-hidden="true">→</span></a></Button>
                {/* the proof, up from the training section (Tom, 6 December 2026): the two figures of .claude/rules/copy.md rule 6 */}
                <a className="preuve" href="#formation">
                  <span className="preuve-note">
                    <span className="etoiles" aria-hidden="true">★★★★★</span>
                    <span><strong>4,8</strong><small>/5</small><span className="sr"> de note moyenne en fin de formation</span></span>
                  </span>
                  <span className="preuve-nb"><strong>+150</strong><small>personnes&nbsp;formées</small></span>
                </a>
              </div>
            </div>
            <div className="hero-sym" aria-hidden="true">
              <Scene B={B} nom="fusion-or" poster="fusion-or.webp" plein dpr="2" zoom="1.75" />
            </div>
          </div>
          <a className="defile" href="#pour-vous"><span className="defile-txt">Défiler</span><span className="defile-trait" aria-hidden="true" /></a>
          <div className="plonge-voile" aria-hidden="true" />
        </section>
      </div>

      {/* 2. two readers: the manager (friction, the fear of missing out, the data), then anyone who uses ChatGPT */}
      <section className="pourqui" id="pour-vous" data-sommaire="Pour vous">
        <div className="wrap">
          <div className="deux">
            <div>
              <h2 className="fort">Vous dirigez l'entreprise&nbsp;?</h2>
              <p>Vos équipes perdent des heures entre deux services. Un mail attend sa réponse, un fichier est recopié d'un logiciel à l'autre. </p>
              <p>Certains de vos concurrents s'en servent déjà. Plus vous attendez, plus le retard sera dur à&nbsp;rattraper.</p>
              <p>Vous voulez aussi savoir où partent vos données. Entre les effets de mode et le manque de temps pour tester, difficile de savoir par où&nbsp;commencer.</p>
            </div>
            <div>
              <h2 className="fort">Vous utilisez déjà <Marque B={B} nom="openai">ChatGPT</Marque>&nbsp;?</h2>
              <p>Vous lui posez une question, puis vous recopiez sa réponse ailleurs. Une IA peut aussi faire le travail elle-même, puis vous demander de&nbsp;valider.</p>
              <p>Vous avez peut-être peur qu'elle vous remplace. Vos tâches vont changer, et votre travail sera de la guider, de juger ce qu'elle produit et d'en&nbsp;répondre.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="logiciels" id="logiciels" data-sommaire="Vos logiciels">
        <div className="wrap">
          <h2 className="h2">Nous branchons l'IA sur vos logiciels, ou les remplaçons par des outils à&nbsp;vous</h2>
        </div>
        <Defile B={B} />
        <div className="wrap logiciels-ia">
          <p className="grand">Nous avons déjà travaillé avec ces IA et ces outils. S'ils sont chez vous, nous vous apprenons à en tirer le meilleur. Sinon, nous choisissons ensemble celui qui convient à votre&nbsp;entreprise.</p>
          <Bande B={B} nom="Fournisseurs d'IA" items={fournisseurs} noms />
          <Bande B={B} nom="Outils d'IA" items={outilsIA} />
        </div>
      </section>

      {/* 3. what Alcoria sets up: the view of each partner (Base Alcoria), then one line per offer, each a link */}
      <section className="offre" id="offre" data-sommaire="Notre offre">
        <div className="wrap offre-grid">
          <div className="offre-txt">
            <h2 className="h2">Ce que nous mettons en place chez&nbsp;vous</h2>
            <p className="grand">Nous pensons que l'IA profite surtout aux entreprises qui prennent le temps de bien la mettre en&nbsp;place.</p>
            <p>Vous pouvez tout nous confier, ou une seule&nbsp;étape.</p>
          </div>
          <ol className="liste offre-liste">
            <li><a href="#audit"><h3>L'audit</h3><p>Nous regardons vos équipes travailler et repérons où l'IA peut les&nbsp;aider.</p></a></li>
            <li><a href="#formation"><h3>La formation</h3><p>De la première découverte à la pratique sur les outils que vous aurez&nbsp;choisis.</p></a></li>
            <li><a href="#outils"><h3>Les outils sur mesure</h3><p>Un logiciel fait pour votre métier, où l'IA prépare le travail et vos équipes&nbsp;décident.</p></a></li>
            <li><a href="#suivi"><h3>Le suivi</h3><p>Chaque mois, ce qui a changé dans l'IA et ce que ça change chez&nbsp;vous.</p></a></li>
            <li><a href="#donnees"><h3>Vos données</h3><p>Nous décidons avec vous ce qui peut sortir de chez vous, et ce qui&nbsp;reste.</p></a></li>
          </ol>
        </div>
      </section>

      <section className="exemple" id="exemple" data-sommaire="Un exemple">
        <div className="wrap exemple-grid">
          <div className="exemple-txt">
            <h2 className="h2">À quoi ça ressemble, sur un&nbsp;exemple</h2>
            <p className="grand">Un cabinet de conseil d'une dizaine de personnes. Ses consultants passaient beaucoup de temps à mettre leurs rapports en&nbsp;forme.</p>
            <p className="exemple-note">C'est un exemple imaginé. Nous adaptons les étapes, leur ordre et leur durée à chaque&nbsp;entreprise.</p>
          </div>
          <ol className="frise">
            <li><h3>Le premier rendez-vous</h3><p>Nous avons demandé au dirigeant ce qu'il pensait de l'IA. Puis nous lui avons montré ce que des agents pourraient préparer chez lui, comme les rapports, les comptes rendus de réunion ou les relances&nbsp;clients.</p></li>
            <li><h3>L'audit, dans vos locaux</h3><p className="frise-duree">Deux jours, à deux</p><p>Nous avons passé plusieurs heures avec un consultant, puis avec l'assistante. Chacun nous a raconté sa journée, ce qu'il aimait faire et ce qui lui pesait. Puis nous avons comparé avec ce que le dirigeant pensait de leur&nbsp;travail.</p></li>
            <li><h3>Le document et sa présentation</h3><p>Le document montrait qui faisait quoi, puis la même carte avec l'IA. Il classait les tâches à confier à l'IA, en commençant par la mise en forme des rapports. Le dirigeant a choisi ce qu'il&nbsp;lançait.</p></li>
            <li><h3>La formation</h3><p className="frise-duree">Une demi-journée, puis une journée par groupe</p><p>Une demi-journée pour toute l'équipe, puis une journée de pratique par groupe de huit. Chacun y a fabriqué avec nous un skill, sa façon de faire une tâche écrite pour que l'IA la refasse. L'assistante a choisi ses comptes rendus de&nbsp;réunion.</p></li>
            {/* the tool as Tom described it on 7 December 2026: a report editor, a few buttons, agents behind, plugged into the firm's other software */}
            <li><h3>L'outil</h3><p>Nous avons ensuite construit l'éditeur de rapports du cabinet. Le consultant cliquait sur «&nbsp;Mettre en page&nbsp;» ou «&nbsp;Améliorer cette section&nbsp;», et des agents faisaient le travail. L'éditeur reprenait seul les comptes rendus de mission et envoyait un résumé de chaque rapport au dirigeant. Les consultants l'essayaient au fur et à&nbsp;mesure.</p></li>
            <li><h3>La mesure</h3><p>Nous avons redemandé à chacun le temps que prenait la tâche, et s'il préférait la nouvelle façon de&nbsp;faire.</p></li>
            {/* GPT-Live-1: openai.com/index/introducing-gpt-live-1-in-the-api/ (2026-09-10); Claude Opus 5.5: anthropic.com/news/claude-opus-5-5 (2026-09-22); Voxtral 3: docs.mistral.ai/resources/release-note/2026-10-20-voxtral-3-audio-family-release (2026-10-20) */}
            <li><h3>Le suivi</h3><p className="frise-duree">Chaque mois</p><p>Chaque mois, nous avons dit au cabinet ce qui changeait pour ses outils et son&nbsp;équipe.</p><div className="frise-mois"><p><b>Mois 1.</b> OpenAI a sorti GPT‑Live‑1, une voix qui écoute et parle en même temps. Nous avons proposé de l'essayer pour l'accueil&nbsp;téléphonique.</p><p><b>Mois 2.</b> Anthropic a sorti Claude Opus 5.5, plus doué pour le design. Nous avons montré aux consultants comment animer leurs&nbsp;présentations.</p><p><b>Mois 3.</b> Mistral a sorti Voxtral 3, qui transcrit les réunions. Nous l'avons proposé pour les comptes rendus clients, avec une heure de&nbsp;formation.</p></div></li>
          </ol>
        </div>
      </section>

      {/* 4. the audit: on site, with the employees (Tom's and Gabriel's method), and the report (Base Alcoria) */}
      <section className="audit" id="audit" data-sommaire="L'audit">
        <div className="audit-grid">
          <div className="audit-txt">
            <h2 className="h2">D'abord, nous passons du temps avec vos&nbsp;équipes</h2>
            <p className="grand">Dans vos locaux, nous passons des heures à regarder travailler au moins une personne par&nbsp;service.</p>
            <p>Chacun nous dit ce qu'il reçoit, ce qu'il transmet à qui et le temps que ça&nbsp;prend.</p>
            <p>Nous vous demandons ce que vous pensez de l'IA, et vous aidons à conduire le changement avec vos&nbsp;salariés.</p>
            {/* Tom, 7 December 2026: nobody is forced for the sake of return, and people must still enjoy a job that changes a lot */}
            <p>Leur travail va beaucoup changer. Nous ne leur imposons rien au nom du rendement, et faisons en sorte qu'ils y trouvent encore leur&nbsp;compte.</p>
            <div className="cr">
              <h3>Ce que vous recevez ensuite</h3>
              <ul>
                <li>La carte de qui fait quoi, et de qui échange avec&nbsp;qui.</li>
                <li>La même carte avec l'IA, en plusieurs propositions classées par&nbsp;priorité.</li>
                <li>Ce que l'IA pourrait changer dans votre activité ces prochaines années, jusqu'à votre modèle&nbsp;économique.</li>
                <li>Une proposition de travaux pour la&nbsp;suite.</li>
              </ul>
              <Detail chemin="audit/">Le détail de l'audit</Detail>
            </div>
          </div>
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-audit" poster="marque-conseil-audit.webp" dpr="1.5" differe />
          </div>
        </div>
      </section>

      {/* 5. training: the levels Tom listed on 5 December 2026, the skill each person builds during the training (Tom, 7 December 2026), then the proof (one symbol per person trained) */}
      <section className="presta" id="formation" data-sommaire="La formation">
        <div className="presta-grid">
          <div className="presta-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-formation" poster="marque-conseil-formation.webp" dpr="1.5" differe />
          </div>
          <div className="presta-txt">
            <h2 className="h2">Ensuite, nous formons vos&nbsp;équipes</h2>
            <ol className="liste">
              <li><div><h3>Pour mettre un pied dans l'IA.</h3><p>Une formation courte pour comprendre comment elle marche, ses forces et ses&nbsp;failles.</p></div></li>
              <li><div><h3>Pour choisir vos outils.</h3><p>Nous essayons avec vous les outils&nbsp;disponibles.</p></div></li>
              <li><div><h3>Pour travailler avec l'IA tous les jours.</h3><p>Théorie et pratique sur l'outil choisi. Chacun fabrique avec nous le skill qui lui servira le plus. Un skill, c'est sa façon de faire une tâche, écrite pour que l'IA la refasse comme&nbsp;lui.</p></div></li>
              <li><div><h3>Pour vos outils sur mesure.</h3><p>Nous formons chaque personne qui s'en sert, ou des référents qui aideront les&nbsp;autres.</p></div></li>
            </ol>
            <Detail chemin="formation-ia/">Le détail des formations</Detail>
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

      {/* 6. custom tools, as Tom defined them on 7 December 2026: a software with a simple screen, agents behind doing
          most of the work, plugged into the company's other software; a skill is no longer a tool, it is built
          during the training. Earlier facts kept: Tom's message of 5 December 2026 and Base Alcoria. */}
      <section className="outils" id="outils" data-sommaire="Les outils">
        <div className="wrap">
          <h2 className="h2">Puis nous fabriquons vos&nbsp;outils</h2>
          <div className="outils-grid">
            <div className="outils-txt">
              <p className="grand">Un outil sur mesure est un logiciel fait pour votre métier. Vos salariés donnent leurs consignes sur un écran simple, et des agents font l'essentiel du&nbsp;travail.</p>
              <p>Il est branché sur vos autres logiciels. Ce qu'une équipe transmet à une autre n'est plus recopié à la main, et les responsables suivent chaque projet sans rien&nbsp;demander.</p>
              <p>Derrière, nous choisissons les modèles d'IA, les entraînons ou les faisons travailler sur vos documents. Vos équipes gardent le savoir du métier, jugent ce que l'IA produit et en portent la&nbsp;responsabilité.</p>
              <p>Tom et Gabriel ont déjà mis en production des applications d'IA complexes. Ils peuvent repenser tous vos logiciels internes autour de l'IA, jusqu'à votre CRM ou votre&nbsp;ERP.</p>
              <p>Pour une tâche simple, un skill suffit. Nous le fabriquons avec vous pendant <a href="#formation">la&nbsp;formation</a>.</p>
              <Detail chemin="outils-sur-mesure/">Le détail des outils sur mesure</Detail>
            </div>
            <ul className="outils-liste">
              <li><h3>Un éditeur de rapports</h3><p>Il prépare le rapport à partir de ce que vous avez relevé chez le client, puis le met en page. Votre salarié relit et&nbsp;signe.</p></li>
              <li><h3>Un assistant sur vos documents</h3><p>Il peut vous rendre indépendant de Microsoft. Il tourne sur votre serveur ou chez un hébergeur&nbsp;européen.</p></li>
              <li><h3>Des applications sur mesure</h3><p>Nous en fabriquons une ou plusieurs, que des agents relient aux logiciels que vous&nbsp;gardez.</p></li>
              <li><h3><a href={L('agent-ia/', 'outils')}>Un agent au quotidien</a></h3><p>Branché sur vos logiciels actuels, sans rien redévelopper, il répond au support, suit les commandes, relance les fournisseurs ou&nbsp;prospecte.</p></li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6b. the monthly follow-up (Base Alcoria, « Suivi mensuel »: Gabriel's letter, Tom's additions) */}
      <section className="outils suivi" id="suivi" data-sommaire="Le suivi">
        <div className="wrap outils-grid">
          <div className="outils-txt">
            <h2 className="h2">Et chaque mois, nous vous disons ce qui&nbsp;change</h2>
            <p className="grand">L'IA bouge très vite. Nous suivons ses nouveautés et regardons ce qu'elles changent à ce que nous avons mis en place&nbsp;ensemble.</p>
            <Detail chemin="suivi-ia/">Le détail du suivi</Detail>
          </div>
          <ul className="outils-liste suivi-liste">
            <li><p>Une newsletter chaque mois sur ce qui sort en&nbsp;IA.</p></li>
            <li><p>Un point fait pour votre entreprise&nbsp;: faut-il faire évoluer vos outils ou votre façon de&nbsp;travailler&nbsp;?</p></li>
            <li><p>Les petits ajustements de vos outils sont compris dans le&nbsp;prix.</p></li>
            <li><p>Pour un changement plus important, une nouvelle formation ou un outil à faire évoluer, nous vous faisons une&nbsp;proposition.</p></li>
          </ul>
        </div>
      </section>

      <section className="audit donnees" id="donnees" data-sommaire="Vos données">
        <div className="audit-grid">
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" dpr="1.5" zoom="1.2" differe />
          </div>
          <div className="audit-txt">
            <h2 className="h2">Vous savez ce qui peut sortir de chez&nbsp;vous</h2>
            <p className="grand">Nous vous aidons à décider ce qui peut partir vers une IA en ligne, et ce qui reste chez&nbsp;vous.</p>
            <p>Il n'y a pas de réponse unique. Tout dépend de ce que vous jugez confidentiel, des lois qui s'appliquent, de vos valeurs et de votre&nbsp;budget.</p>
            <ul className="donnees-liste">
              <li>Nous classons vos documents avec vous&nbsp;: ce qui peut partir, ce qui part anonymisé, ce qui ne sort&nbsp;jamais.</li>
              <li>Nous suivons vos règles internes et les textes qui s'appliquent, comme le RGPD, HDS pour la santé ou ISO&nbsp;27001.</li>
              <li>Nous montrons à vos équipes ce qu'elles peuvent confier à une IA en&nbsp;ligne.</li>
              <li>Un agent n'a que les accès dont sa tâche a besoin. Il lit les mails du support, sans pouvoir en supprimer ni ouvrir les&nbsp;autres.</li>
              <li>Les dossiers confidentiels restent sur une IA installée chez vous, qui vous&nbsp;appartient.</li>
              <li>Pour le reste, nous prenons <Marque B={B} nom="mistral">Mistral</Marque>, ou <Marque B={B} nom="claude">Claude</Marque> et <Marque B={B} nom="openai">ChatGPT</Marque> hébergés en Europe. Vos données ne servent pas à les&nbsp;entraîner.</li>
            </ul>
            <p>L'accord de confidentialité est signé dès le départ. Tom et Gabriel ont déjà déployé des modèles qui gardent les données en&nbsp;interne.</p>
            <Detail chemin="donnees-ia/">Le détail sur vos données</Detail>
          </div>
        </div>
      </section>

      {/* 9. who they are (Base Alcoria, « Tom Andrieu » and « Gabriel Desbouis »; Tom's comments of 5 December 2026: only what supports the mission, both run the audits) */}
      <section className="equipe" id="equipe" data-sommaire="Tom et Gabriel">
        <div className="wrap">
          <h2 className="h2">Tom et&nbsp;Gabriel</h2>
          <p className="equipe-intro">Nous menons les audits ensemble et suivons ce qui sort en&nbsp;IA.</p>
          <div className="deux">
            <div>
              <h3 className="fort">Tom Andrieu</h3>
              <p>Directeur général. Il a refait toute son application, RideMyPark, avec des agents IA. Elle est plus sûre et évolue&nbsp;facilement.</p>
              <p>Il expérimente et met en production des systèmes d'agents qui modèrent des contenus ou passent des&nbsp;appels.</p>
              <p><a href="https://www.linkedin.com/in/andrieu-tom/" rel="noopener">Tom sur LinkedIn <span aria-hidden="true">↗</span></a></p>
            </div>
            <div>
              <h3 className="fort">Gabriel Desbouis</h3>
              <p>Président. Passionné de sciences et de philosophie, il a choisi l'informatique parce qu'elle ouvre sur tout le reste. Il s'est tourné vers l'IA juste avant la sortie de&nbsp;<Marque B={B} nom="openai">ChatGPT</Marque>.</p>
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

      <section className="prix" id="prix" data-sommaire="Les prix">
        <div className="wrap">
          <h2 className="h2">Les prix</h2>
          <p className="prix-intro">Ce sont des prix d'exemple. Nous chiffrons le vôtre avec vous, selon votre taille et vos&nbsp;besoins.</p>
          <ul className="tarifs">
            <li><div><h3>L'audit</h3><p>Par exemple, deux jours chez vous, à deux, pour une entreprise d'une dizaine de personnes.</p><p className="tarif-lien"><a href={`${B}audit/`}>Ce que comprend l'audit <span aria-hidden="true">→</span></a></p></div><span className="montant">2&nbsp;400&nbsp;€</span></li>
            <li><div><h3>La formation</h3><p>Une journée pour un groupe de huit personnes au&nbsp;plus.</p><p className="tarif-lien"><a href={L('formation-ia/', 'formation')}>Ce que comprend la formation <span aria-hidden="true">→</span></a></p></div><span className="montant">1&nbsp;000&nbsp;€<small>/jour</small></span></li>
            <li><div><h3>La fabrication de vos outils</h3><p>Nous concevons et fabriquons vos outils, au temps&nbsp;passé.</p><p className="tarif-lien"><a href={L('outils-sur-mesure/', 'outils')}>Ce que nous fabriquons <span aria-hidden="true">→</span></a></p></div><span className="montant">800&nbsp;€<small>/jour</small></span></li>
            <li><div><h3>Le suivi</h3><p>La newsletter, un point chaque mois sur vos outils et leurs petits&nbsp;ajustements.</p><p className="tarif-lien"><a href={L('suivi-ia/', 'suivi')}>Ce que comprend le suivi <span aria-hidden="true">→</span></a></p></div><span className="montant">300&nbsp;€<small>/mois</small></span></li>
          </ul>
          <p className="tarifs-note">Prix hors&nbsp;taxes.</p>
          <p className="prix-devis"><Button asChild><a href="#contact">Demander un devis <span className="fl" aria-hidden="true">→</span></a></Button></p>
        </div>
      </section>

      {/* 11. contact: the form is filled in by the build (pre-rendered island, see build.js) */}
      <section className="contact" id="contact" data-sommaire="Nous écrire">
        <div className="wrap">
          <h2 className="h2">Dites-nous ce qui vous prend du temps</h2>
          <div className="w-full" data-ile="contact" data-action={contact} />
          <p className="relais">Nous vous répondons sous deux jours&nbsp;ouvrés.</p>
        </div>
      </section>
    </main>
  );
}

function Logo({ B, id, nom }) {
  const [l, h] = tailles[id];
  return <img src={`${B}logos/${id}.webp`} alt="" title={nom} width={l} height={h} loading="lazy" decoding="async" style={{ width: `${l / 16}em` }} />;
}

function Defile({ B }) {
  const rangs = [0, 1, 2].map(r => logiciels.filter((_, i) => i % 3 === r));
  return (
    <div className="logos3d">
      <ul className="sr">{logiciels.map(t => <li key={t.id}>{t.nom}</li>)}</ul>
      <div className="logos3d-rangs" aria-hidden="true">
        {rangs.map((rang, r) => (
          <div className="logos3d-rang" key={r}>
            {[0, 1].map(copie => (
              <div className="logos3d-suite" key={copie}>
                {rang.map(t => <Logo B={B} key={t.id} {...t} />)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Bande({ B, nom, items, noms }) {
  return (
    <ul className="bande" aria-label={nom}>
      {items.map(t => (
        <li key={t.id}>
          <Logo B={B} {...t} />
          <span className={noms && !t.typo ? undefined : 'sr'}>{t.nom}</span>
        </li>
      ))}
    </ul>
  );
}
