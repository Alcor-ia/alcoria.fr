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
    <main id="top" className="accueil">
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

      <section className="pourqui audit-p-sec" id="pour-vous" data-sommaire="Pour vous">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">Vous utilisez déjà <Marque B={B} nom="openai">ChatGPT</Marque>&nbsp;?</h2>
          <div className="audit-p-txt">
            <p>Vous lui posez une question, puis vous recopiez sa réponse ailleurs. Une IA peut aussi faire le travail elle-même, puis vous demander de&nbsp;valider.</p>
            <p>Que vous dirigiez une entreprise, une équipe, ou que vous soyez indépendant, vous cherchez sans doute à mieux vous en servir pour gagner du temps. Certains de vos concurrents le font déjà. Plus vous attendez, plus le retard sera dur à&nbsp;rattraper.</p>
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
      <Bloc id="offre" nom="Notre offre" titre={<>Ce que nous mettons en place chez&nbsp;vous</>} dessous={
        <ol className="frise frise-courte frise-cinq frise-pile">
          <li><h3>Le premier rendez-vous</h3><p className="frise-duree">Deux heures, gratuit</p><p>Comprendre où vous en êtes avec l'IA, et ce que vous en&nbsp;attendez.</p></li>
          <li><h3><a href="#audit">L'audit<span aria-hidden="true">&nbsp;→</span></a></h3><p>Savoir qui fait quoi chez vous, et où l'IA vous fait gagner du&nbsp;temps.</p></li>
          <li><h3><a href="#formation">La formation<span aria-hidden="true">&nbsp;→</span></a></h3><p className="frise-duree">Une journée par groupe</p><p>Que chacun sache automatiser une de ses&nbsp;tâches.</p></li>
          <li><h3><a href="#outils">Les outils<span aria-hidden="true">&nbsp;→</span></a></h3><p>Un logiciel fait pour votre métier, où des agents font l'essentiel du&nbsp;travail.</p></li>
          <li><h3><a href="#suivi">Le suivi<span aria-hidden="true">&nbsp;→</span></a></h3><p className="frise-duree">Chaque mois</p><p>Vous dire ce qui change dans l'IA, et ce que ça change chez&nbsp;vous.</p></li>
        </ol>
      }>
        <p>L'IA transforme tellement une entreprise qu'il faut prendre le temps de réfléchir à la façon de l'y introduire. Notre offre est un parcours, et vous en choisissez les&nbsp;étapes.</p>
      </Bloc>

      {/* Miralande Conseil is invented */}
      <Bloc id="audit" nom="L'audit" fond inverse titre={<>D'abord, nous passons du temps avec vous et vos&nbsp;équipes</>} dessous={<>
        <DemoAudit B={B} diapo="#4" apercu />
        <p className="lien-detail demo-liens">
          <a href={`${B}audit/`}>Le détail de l'audit <span aria-hidden="true">→</span></a>
          <a className="demo-plein" href={`${B}demo/audit/`} target="_blank" rel="noopener">Ouvrir l'exemple en plein écran <span aria-hidden="true">→</span></a>
        </p>
      </>}>
        <p>Dans vos locaux, nous passons des heures à regarder travailler au moins une personne par service. Vous recevez ensuite la carte de qui fait quoi, puis la même carte avec l'IA. Voici un exemple, pour un cabinet que nous avons&nbsp;inventé.</p>
      </Bloc>

      {/* one symbol per person trained (js/essaim.js); the figures are the ones allowed by .claude/rules/copy.md */}
      <section className="audit-p-sec presta" id="formation" data-sommaire="La formation">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">Ensuite, nous formons vos&nbsp;équipes</h2>
          <div className="audit-p-txt">
            <p>Dans vos bureaux, une journée par groupe. Chacun repart avec une de ses tâches automatisée, et comprend comment elle fonctionne. C'est notre formation de base, et nous en préparons d'autres selon vos&nbsp;besoins.</p>
            <Detail chemin="formation-ia/">Le détail des formations</Detail>
          </div>
          <div className="chiffres">
            <div className="chiffres-txt">
              <p className="chiffre"><strong>Plus de 150</strong><span>personnes déjà formées à l'IA, dans des métiers très différents, du développement aux RH en passant par le&nbsp;marketing</span></p>
              <p className="chiffre"><strong>4,8/5</strong><span>note moyenne au questionnaire de fin de&nbsp;formation</span></p>
            </div>
            <div className="essaim" aria-hidden="true" data-essaim="150" />
          </div>
        </div>
      </section>

      <section className="moitie" id="donnees" data-sommaire="Vos données">
        <div className="moitie-grid">
          <div className="moitie-txt">
            <h2 className="h2">Vous savez ce qui peut sortir de chez&nbsp;vous</h2>
            <p>Nous vous aidons à décider ce qui peut partir vers une IA en ligne, et ce qui reste chez vous. Les dossiers confidentiels restent sur une IA installée chez vous, qui vous appartient. Nous avons déjà déployé des modèles qui gardent les données en&nbsp;interne.</p>
            <p>Un agent n'a que les accès dont sa tâche a besoin. Nous suivons vos règles internes et les textes qui s'appliquent, comme le RGPD, HDS pour la santé ou ISO&nbsp;27001.</p>
            <Detail chemin="donnees-ia/">Le détail sur vos données</Detail>
          </div>
          <div className="moitie-sym" aria-hidden="true">
            <Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" dpr="1.5" format="haut" differe />
          </div>
        </div>
      </section>

      {/* a custom tool is a software, a skill is not one (.claude/rules/copy.md, rule 12) */}
      <Bloc id="outils" nom="Les outils" fond titre={<>Puis nous fabriquons vos&nbsp;outils</>} dessous={<>
        <DemoOutil B={B} apercu />
        <p className="lien-detail demo-liens">
          <Vers chemin="outils-sur-mesure/">Le détail des outils sur mesure</Vers>
          <a className="demo-outil-lien" href={`${B}demo/outil/`} target="_blank" rel="noopener">Ouvrir la démo en plein écran <span aria-hidden="true">→</span></a>
        </p>
      </>}>
        <p>Un outil sur mesure est un logiciel fait pour votre métier. Vos salariés donnent leurs consignes sur un écran simple, et des agents font l'essentiel du travail. Voici l'éditeur de rapports d'un cabinet que nous avons&nbsp;inventé.</p>
      </Bloc>

      <Bloc id="suivi" nom="Le suivi" inverse titre={<>Et chaque mois, nous vous disons ce qui&nbsp;change</>} dessous={<>
        <p className="exemple-note">Un exemple imaginé, pour un cabinet de conseil. Les nouveautés citées sont&nbsp;réelles.</p>
        <ol className="frise frise-courte frise-pile">
          <li><h3>GPT‑Live‑1</h3><p className="frise-duree">Mois 1</p><p>Une voix qui écoute et parle en même temps. Nous avons proposé de l'essayer pour l'accueil&nbsp;téléphonique.</p></li>
          <li><h3>GPT‑6.2 Astra</h3><p className="frise-duree">Mois 4</p><p>Un modèle 20&nbsp;% moins cher que le précédent. Nous avons proposé de le brancher sur l'éditeur de rapports. Le dirigeant a&nbsp;accepté.</p></li>
          <li><h3>Grok Build</h3><p className="frise-duree">Mois 5</p><p>Un outil pour les développeurs. Le cabinet n'écrit pas de code. Nous n'avons rien&nbsp;changé.</p></li>
        </ol>
      </>}>
        <p>Nous suivons les nouveautés de l'IA et regardons ce qu'elles changent à ce que nous avons mis en place ensemble. Vous recevez un rapport, et une présentation faite pour votre entreprise. Nous proposons, vous&nbsp;décidez.</p>
        <Detail chemin="suivi-ia/">Le détail du suivi</Detail>
      </Bloc>

      {/* who they are (Base Alcoria, « Tom Andrieu » and « Gabriel Desbouis »): only what supports the mission; the rest is on /a-propos/ */}
      <section className="equipe" id="equipe" data-sommaire="Les fondateurs">
        <div className="wrap">
          <h2 className="h2">Les fondateurs d'Alcoria</h2>
          <div className="deux">
            <div>
              <h3 className="fort">Tom Andrieu</h3>
              <p>Directeur général. Il a recodé avec des agents IA d'anciennes applications qui servent des milliers d'utilisateurs. Du développement à la mise en ligne, du suivi au marketing automatisé, il connaît toute la&nbsp;chaîne.</p>
              <p><a href="https://www.linkedin.com/in/andrieu-tom/" rel="noopener">Tom sur LinkedIn <span aria-hidden="true">↗</span></a></p>
            </div>
            <div>
              <h3 className="fort">Gabriel Desbouis</h3>
              <p>Président. Il réfléchit à ce que l'IA change pour l'avenir des entreprises. Il connaît le fonctionnement des modèles, les systèmes d'agents et leur&nbsp;déploiement.</p>
              {pages?.['vision/'] && <p><a href={`${B}vision/`}>Notre vision de l'IA <span aria-hidden="true">→</span></a></p>}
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
          <h2 className="h2">De quoi <span className="insec">avez-vous</span> besoin&nbsp;?</h2>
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
    <ul className={`bande${noms ? ' bande-noms' : ''}`} aria-label={nom}>
      {items.map(t => (
        <li key={t.id}>
          <Logo B={B} {...t} />
          <span className={noms && !t.typo ? undefined : 'sr'}>{t.nom}</span>
        </li>
      ))}
    </ul>
  );
}
