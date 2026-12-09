import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import { lien, Preuve, Bloc, DemoAudit, DemoOutil } from './Offre.jsx';
import { logiciels, fournisseurs, outilsIA } from './logos.js';
import tailles from './logos-tailles.json';
import { Marque } from './Marque.jsx';

// The landing as a path: the hook, two readers (the manager, then anyone who uses ChatGPT), the software the AI
// plugs into, then each offer once, in a few lines, with its example shown in place (the audit document, the
// report editor) and a link to its own page, which holds the long text; who they are, the prices and the contact.
// Each section names itself for the side index (data-sommaire, js/sommaire.js). Facts: Base Alcoria and
// .claude/rules/copy.md.
export function Accueil({ B, contact, pages }) {
  const L = (chemin, ancre) => lien(B, pages, chemin, ancre);
  const Vers = ({ chemin, children }) => pages?.[chemin] && <a href={`${B}${chemin}`}>{children} <span aria-hidden="true">→</span></a>;
  const Detail = ({ chemin, children }) => pages?.[chemin] && <p className="lien-detail"><Vers chemin={chemin}>{children}</Vers></p>;
  return (
    <main id="top">
      {/* hero: scrolling down dives into the star of the symbol and comes out in the light (next section) */}
      <div className="plonge" data-plonge="">
        <section className="hero" data-sommaire="Accueil">
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <h1>Trouvons ensemble où l'IA vous fait gagner du&nbsp;temps</h1>
              <p className="sous">Conseil et formation IA, dans le Vaucluse et alentours. Nous commençons par un audit, puis formons vos équipes et, si besoin, fabriquons vos&nbsp;outils.</p>
              <div className="hero-cta">
                <Button asChild><a href="#contact">Parlons de votre projet <span className="fl" aria-hidden="true">→</span></a></Button>
                <Preuve href="#formation" />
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

      {/* two readers: whoever manages people (friction, the fear of missing out), then anyone who uses ChatGPT */}
      <section className="pourqui" id="pour-vous" data-sommaire="Pour vous">
        <div className="wrap">
          <div className="deux">
            <div>
              <h2 className="fort">Vous dirigez une entreprise ou une&nbsp;équipe&nbsp;?</h2>
              <p>Vos équipes perdent des heures entre deux services. Un mail attend sa réponse, un fichier est recopié d'un logiciel à&nbsp;l'autre.</p>
              <p>Certains de vos concurrents s'en servent déjà. Plus vous attendez, plus le retard sera dur à&nbsp;rattraper.</p>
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
        <div className="wrap logiciels-haut">
          <h2 className="h2">Nous branchons l'IA sur vos logiciels, ou les remplaçons par des outils à&nbsp;vous</h2>
          <Defile B={B} />
        </div>
        <div className="wrap logiciels-ia">
          <p className="grand">Nous avons déjà travaillé avec ces IA et ces outils. S'ils sont chez vous, nous vous apprenons à en tirer le meilleur. Sinon, nous choisissons ensemble celui qui convient à votre&nbsp;entreprise.</p>
          <div className="logiciels-bandes">
            <Bande B={B} nom="Fournisseurs d'IA" items={fournisseurs} noms />
            <Bande B={B} nom="Outils d'IA" items={outilsIA} />
          </div>
        </div>
      </section>

      {/* the offers, each once. The view on AI is the partners' (Base Alcoria) */}
      <Bloc id="offre" nom="Notre offre" titre={<>Ce que nous mettons en place chez&nbsp;vous</>}>
        <p>Nous pensons que l'IA profite surtout aux entreprises qui prennent le temps de bien la mettre en&nbsp;place.</p>
        <p>Vous pouvez tout nous confier, ou une seule&nbsp;étape.</p>
      </Bloc>

      {/* nobody is forced for the sake of return (.claude/rules/copy.md, rule 13). Miralande Conseil is invented */}
      <Bloc id="audit" nom="L'audit" fond inverse titre={<>D'abord, nous passons du temps avec vos&nbsp;équipes</>} dessous={<>
        <h3 className="demo-titre">Ce que vous recevez ensuite</h3>
        <p>La carte de qui fait quoi, et de qui échange avec qui. Puis la même carte avec l'IA, en plusieurs propositions classées par priorité. Voici un exemple, pour un cabinet que nous avons&nbsp;inventé.</p>
        <DemoAudit B={B} diapo="#4" apercu />
        <p className="lien-detail demo-liens">
          <a href={`${B}audit/`}>Le détail de l'audit <span aria-hidden="true">→</span></a>
          <a href={`${B}demo/audit/`} target="_blank" rel="noopener">Ouvrir l'exemple en plein écran <span aria-hidden="true">→</span></a>
        </p>
      </>}>
        <p>Dans vos locaux, nous passons des heures à regarder travailler au moins une personne par&nbsp;service.</p>
        <p>Leur travail va beaucoup changer. Nous ne leur imposons rien au nom du rendement, et faisons en sorte qu'ils y trouvent encore leur&nbsp;compte.</p>
      </Bloc>

      {/* one symbol per person trained (js/essaim.js); the figures are the ones allowed by .claude/rules/copy.md */}
      <section className="audit-p-sec presta" id="formation" data-sommaire="La formation">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">Ensuite, nous formons vos&nbsp;équipes</h2>
          <div className="audit-p-txt">
            <p>Dans vos bureaux, une journée par&nbsp;groupe.</p>
            <p>Chacun fabrique avec nous le skill qui lui servira le plus. Un skill, c'est sa façon de faire une tâche, écrite pour que l'IA la refasse comme&nbsp;lui.</p>
            <Detail chemin="formation-ia/">Le détail des formations</Detail>
          </div>
          <div className="chiffres">
            <div className="chiffres-txt">
              <p className="chiffre"><strong>Plus de 150</strong><span>personnes déjà formées à l'IA, dans des métiers très différents, du développement aux RH en passant par le&nbsp;marketing</span></p>
              <p className="chiffre"><strong>4,81/5</strong><span>note moyenne au questionnaire de fin de&nbsp;formation</span></p>
            </div>
            <div className="essaim" aria-hidden="true" data-essaim="150" />
          </div>
        </div>
      </section>

      <section className="moitie" id="donnees" data-sommaire="Vos données">
        <div className="moitie-grid">
          <div className="moitie-txt">
            <h2 className="h2">Vous savez ce qui peut sortir de chez&nbsp;vous</h2>
            <p className="grand">Nous vous aidons à décider ce qui peut partir vers une IA en ligne, et ce qui reste chez&nbsp;vous.</p>
            <p>Les dossiers confidentiels restent sur une IA installée chez vous, qui vous appartient. Nous avons déjà déployé des modèles qui gardent les données en interne. Pour le reste, nous prenons <Marque B={B} nom="mistral">Mistral</Marque>, ou <Marque B={B} nom="claude">Claude</Marque> et <Marque B={B} nom="openai">ChatGPT</Marque> hébergés en Europe. Vos données ne servent pas à les&nbsp;entraîner.</p>
            <p>Un agent n'a que les accès dont sa tâche a besoin. Il lit les mails du support, sans pouvoir en supprimer ni ouvrir les&nbsp;autres.</p>
            <p>Nous suivons vos règles internes et les textes qui s'appliquent, comme le RGPD, HDS pour la santé ou ISO&nbsp;27001. L'accord de confidentialité est signé dès le&nbsp;départ.</p>
            <Detail chemin="donnees-ia/">Le détail sur vos données</Detail>
          </div>
          <div className="moitie-sym" aria-hidden="true">
            <Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" dpr="1.5" format="haut" differe />
          </div>
        </div>
      </section>

      {/* a custom tool is a software, a skill is not one (.claude/rules/copy.md, rule 12) */}
      <Bloc id="outils" nom="Les outils" fond titre={<>Puis nous fabriquons vos&nbsp;outils</>} dessous={<>
        <h3 className="demo-titre">Un éditeur de rapports</h3>
        <p>Il prépare le rapport à partir de ce que vous avez relevé chez le client, puis le met en page. Votre salarié relit et signe. Le cabinet Miralande et ses données sont&nbsp;inventés.</p>
        <DemoOutil B={B} apercu />
        <p className="lien-detail demo-liens">
          <Vers chemin="outils-sur-mesure/">Le détail des outils sur mesure</Vers>
          <a className="demo-outil-lien" href={`${B}demo/outil/`} target="_blank" rel="noopener">Ouvrir la démo en plein écran <span aria-hidden="true">→</span></a>
        </p>
      </>}>
        <p>Un outil sur mesure est un logiciel fait pour votre métier. Vos salariés donnent leurs consignes sur un écran simple, et des agents font l'essentiel du&nbsp;travail.</p>
        <p>Pour garder vos logiciels tels qu'ils sont, <a href={L('agent-ia/', 'outils')}>un agent au quotidien</a> peut s'y&nbsp;brancher.</p>
      </Bloc>

      <Bloc id="suivi" nom="Le suivi" inverse titre={<>Et chaque mois, nous vous disons ce qui&nbsp;change</>}>
        <p>Nous suivons les nouveautés de l'IA et regardons ce qu'elles changent à ce que nous avons mis en place&nbsp;ensemble.</p>
        <p>Vous recevez une newsletter, et une présentation faite pour votre entreprise. Nous proposons, vous&nbsp;décidez.</p>
        <Detail chemin="suivi-ia/">Le détail du suivi</Detail>
      </Bloc>

      {/* who they are (Base Alcoria, « Tom Andrieu » and « Gabriel Desbouis »): only what supports the mission; the rest is on /a-propos/ */}
      <section className="equipe" id="equipe" data-sommaire="Les fondateurs">
        <div className="wrap">
          <h2 className="h2">Les fondateurs d'Alcoria</h2>
          <div className="equipe-intro">
            <p>Nous menons les audits ensemble et suivons ce qui sort en&nbsp;IA.</p>
            <Detail chemin="vision/">Notre vision de l'IA</Detail>
          </div>
          <div className="deux">
            <div>
              <h3 className="fort">Tom Andrieu</h3>
              <p>Directeur général. Il a refait toute son application, RideMyPark, avec des agents IA. Elle est plus sûre et évolue&nbsp;facilement.</p>
              <p><a href="https://www.linkedin.com/in/andrieu-tom/" rel="noopener">Tom sur LinkedIn <span aria-hidden="true">↗</span></a></p>
            </div>
            <div>
              <h3 className="fort">Gabriel Desbouis</h3>
              <p>Président. Il connaît le fonctionnement des modèles, les systèmes d'agents et leur déploiement. Il réfléchit aussi à ce que l'IA change pour l'avenir des&nbsp;entreprises.</p>
              {!pages?.['vision/'] && <p><a href="https://www.fellow.news/essai" rel="noopener">Son essai sur l'IA <span aria-hidden="true">↗</span></a></p>}
              <p><a href="https://www.linkedin.com/in/gabriel-desbouis/" rel="noopener">Gabriel sur LinkedIn <span aria-hidden="true">↗</span></a></p>
            </div>
          </div>
        </div>
      </section>

      <section className="prix" id="prix" data-sommaire="Les prix">
        <div className="wrap">
          <h2 className="h2">Les prix</h2>
          <p className="prix-intro">Ce sont des prix d'exemple, et des minimums. Nous chiffrons le vôtre avec vous, selon votre taille et vos&nbsp;besoins.</p>
          <ul className="tarifs">
            <li><div><h3><a href={`${B}audit/`}>L'audit</a></h3><p>Par exemple, deux jours chez vous, à deux, pour une entreprise d'une dizaine de personnes.</p></div><span className="montant"><small className="des">à partir de</small> 2&nbsp;400&nbsp;€</span></li>
            <li><div><h3><a href={L('formation-ia/', 'formation')}>La formation</a></h3><p>Une journée pour un groupe de huit personnes au&nbsp;plus.</p></div><span className="montant"><small className="des">à partir de</small> 1&nbsp;000&nbsp;€<small>/jour</small></span></li>
            <li><div><h3><a href={L('outils-sur-mesure/', 'outils')}>La fabrication de vos outils</a></h3><p>Au temps passé, par jour et par personne qui&nbsp;développe.</p></div><span className="montant"><small className="des">à partir de</small> 800&nbsp;€<small>/jour</small></span></li>
            <li><div><h3><a href={L('suivi-ia/', 'suivi')}>Le suivi</a></h3></div><span className="montant"><small className="des">à partir de</small> 300&nbsp;€<small>/mois</small></span></li>
          </ul>
          <p className="tarifs-note">Prix hors&nbsp;taxes.</p>
          <p className="prix-devis"><Button asChild><a href="#contact">Demander un devis <span className="fl" aria-hidden="true">→</span></a></Button></p>
        </div>
      </section>

      {/* contact: the form is filled in by the build (pre-rendered island, see build.js) */}
      <section className="contact" id="contact" data-sommaire="Nous écrire">
        <div className="wrap">
          <h2 className="h2">Dites-nous ce qui vous prend du temps</h2>
          <div className="w-full" data-ile="contact" data-action={contact} />
          <p className="relais">Nous vous répondons sous 24&nbsp;heures.</p>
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
