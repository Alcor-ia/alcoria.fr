import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import { lien, Preuve, Bloc, DemoAudit, DemoOutil } from './Offre.jsx';
import { Frise } from './Frise.jsx';
import { Defile, Bande, fournisseurs, outilsIA } from './Logos.jsx';
import { Marque } from './Marque.jsx';
import cfg from '../../site.config.json';
import { ACCOMPAGNEMENT, NOUVEAUTES, DEFINITIONS } from './commun.js';

// The landing tells what Alcoria sells: an accompaniment through what AI changes in a company. The leader who
// wants to board the train, the three times of the accompaniment, then each step once, with its example shown in
// place (the report of the état des lieux, the report editor) and a link to its own page; the monthly report comes
// last, as the reason we stay. Who they are, the prices and the contact. Each section names itself for the side
// index (data-sommaire, js/sommaire.js). Facts: Base Alcoria and .claude/rules/copy.md.

const MOIS = NOUVEAUTES.slice(0, 3).map(({ id, titre, texte }, i) => ({ id, titre, texte, duree: `Mois ${i + 1}` }));

export function Accueil({ B, contact, pages }) {
  const L = (chemin, ancre) => lien(B, pages, chemin, ancre);
  const Vers = ({ chemin, children }) => pages?.[chemin] && <a href={`${B}${chemin}`}>{children} <span aria-hidden="true">→</span></a>;
  const Detail = ({ chemin, children }) => pages?.[chemin] && <p className="lien-detail"><Vers chemin={chemin}>{children}</Vers></p>;
  return (
    <main id="top" className="accueil">
      <section className="hero" data-sommaire="Accueil">
        <div className="wrap hero-grid">
          <div className="hero-txt">
            <h1>Trouvons ensemble où l'IA vous fait gagner du&nbsp;temps</h1>
            <p className="sous">Conseil et formation IA, dans le Vaucluse et alentours. Nous vous accompagnons pour faire entrer l'IA dans votre entreprise, et restons à vos côtés&nbsp;ensuite.</p>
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
      </section>

      <section className="pourqui audit-p-sec" id="pour-vous" data-sommaire="Pour vous">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">L'IA passe comme un train lancé à pleine&nbsp;vitesse</h2>
          <div className="audit-p-txt">
            <p>Chaque soir, vous pensez déjà à faire évoluer votre entreprise. Ce train, vous aimeriez le prendre, sans savoir par où&nbsp;monter.</p>
            <p>Nous vous aidons à comprendre ce que l'IA change chez vous, puis à transformer votre entreprise avec elle, à votre&nbsp;rythme.</p>
          </div>
        </div>
      </section>

      <Bloc id="offre" nom="Notre accompagnement" titre={<>Nous vous accompagnons, et nous&nbsp;restons</>} dessous={
        <Frise B={B} etapes={ACCOMPAGNEMENT} courte className="frise-phases" />
      }>
        <p>Certains passent, changent tout à votre place, puis repartent. Nous formons vos équipes à ce que nous mettons en place, et restons à vos côtés quand l'IA&nbsp;évolue.</p>
      </Bloc>

      {/* Miralande Conseil is invented */}
      <Bloc id="audit" nom="L'état des lieux" fond titre={<>D'abord, nous passons du temps avec vous et vos&nbsp;équipes</>} dessous={<>
        <DemoAudit B={B} diapo="#4" apercu />
        <p className="lien-detail demo-liens">
          <a href={`${B}audit/`}>Le détail de l'état des lieux <span aria-hidden="true">→</span></a>
          <a className="demo-plein" href={`${B}demo/audit/`} target="_blank" rel="noopener">Ouvrir l'exemple en plein écran <span aria-hidden="true">→</span></a>
        </p>
      </>}>
        <p>Dans vos locaux, nous regardons avec vos équipes les tâches de chaque service. Vous recevez ensuite un rapport d'état des lieux, avec la carte de qui fait quoi, puis la même carte avec l'IA. En voici un&nbsp;exemple.</p>
      </Bloc>

      {/* one symbol per person trained (js/essaim.js); the figures are the ones allowed by .claude/rules/copy.md */}
      <section className="audit-p-sec presta" id="formation" data-sommaire="La formation">
        <div className="wrap audit-p-grid">
          <h2 className="audit-p-h2">Ensuite, nous formons vos&nbsp;équipes</h2>
          <div className="audit-p-txt">
            <p>Dans vos bureaux, une journée par groupe. Chacun comprend comment fonctionne l'IA, où elle entre dans son travail et comment elle va le transformer, puis repart avec une de ses tâches automatisée. C'est notre formation de base, et nous en préparons d'autres selon vos&nbsp;besoins.</p>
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

      {/* a custom tool is a software, a skill is not one (.claude/rules/copy.md, rule 12) */}
      <Bloc id="outils" nom="Les outils" fond titre={<>Puis nous fabriquons vos outils sur&nbsp;mesure</>} dessous={<>
        <DemoOutil B={B} apercu />
        <p className="lien-detail demo-liens">
          <Vers chemin="outils-sur-mesure/">Comment nous construisons vos outils sur mesure</Vers>
          <a className="demo-outil-lien" href={`${B}demo/outil/`} target="_blank" rel="noopener">Ouvrir la démo en plein écran <span aria-hidden="true">→</span></a>
        </p>
      </>}>
        <p>{DEFINITIONS.outil} En voici un&nbsp;exemple.</p>
      </Bloc>

      <section className="logiciels" id="logiciels" data-sommaire="Vos logiciels">
        <div className="wrap logiciels-haut">
          <h2 className="h2">Nous nous adaptons à vos logiciels, ou fabriquons les&nbsp;vôtres</h2>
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

      <section className="moitie" id="donnees" data-sommaire="Vos données">
        <div className="moitie-grid">
          <div className="moitie-txt">
            <h2 className="h2">Vous gardez la main sur vos&nbsp;données</h2>
            <p>Une IA puissante peut tourner chez vous, ou sur des serveurs en France ou en Europe. Vos données n'en sortent pas, et ne servent à entraîner aucun modèle. Nous avons déjà déployé des modèles qui gardent les données en&nbsp;interne.</p>
            <p>Les données sensibles sont anonymisées, ou confiées seulement à des agents qui travaillent dans ce cadre. Un agent n'a que les accès dont sa tâche a besoin. Nous suivons vos règles internes et les textes qui s'appliquent, comme le RGPD, HDS pour la santé ou ISO&nbsp;27001.</p>
            <Detail chemin="donnees-ia/">Le détail sur vos données</Detail>
          </div>
          <div className="moitie-sym" aria-hidden="true">
            <Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" dpr="1.5" format="haut" differe />
          </div>
        </div>
      </section>

      <Bloc id="suivi" nom="Le rapport mensuel" fond titre={<>Et nous restons à vos côtés, chaque&nbsp;mois</>} dessous={<>
        <Frise B={B} etapes={MOIS} courte />
      </>}>
        <p>Chaque mois, nous lisons ce qui sort dans l'IA et regardons ce que chaque nouveauté change à ce que nous avons mis en place ensemble. Vous recevez un rapport, et une présentation faite pour votre entreprise. Nous proposons, vous&nbsp;décidez.</p>
        <Detail chemin="suivi-ia/">Un exemple de rapport mensuel</Detail>
      </Bloc>

      {/* who they are (Base Alcoria, « Tom Andrieu » and « Gabriel Desbouis »): only what supports the mission; the rest is on /a-propos/ */}
      <section className="equipe" id="equipe" data-sommaire="Les fondateurs">
        <div className="wrap">
          <h2 className="h2">Les fondateurs d'Alcoria</h2>
          {pages?.['vision/'] && <p className="lien-detail equipe-vision"><a href={`${B}vision/`}>Notre vision de l'IA <span aria-hidden="true">→</span></a></p>}
          <div className="deux">
            <div>
              <h3 className="fort">Tom Andrieu</h3>
              <p>Directeur général. Il a recodé avec des agents IA d'anciennes applications qui servent des milliers d'utilisateurs. Du développement à la mise en ligne, du suivi au marketing automatisé, il sait mettre en œuvre toute la&nbsp;chaîne.</p>
            </div>
            <div>
              <h3 className="fort">Gabriel Desbouis</h3>
              <p>Président. Il réfléchit à ce que l'IA change pour l'avenir des entreprises. Il connaît en profondeur le fonctionnement des modèles, les systèmes d'agents et leur&nbsp;déploiement.</p>
              {!pages?.['vision/'] && <p><a href="https://www.fellow.news/essai" rel="noopener">Son essai sur l'IA <span aria-hidden="true">↗</span></a></p>}
            </div>
          </div>
          <p className="lien-detail equipe-contact"><a href="#contact">Discutez avec nous <span aria-hidden="true">→</span></a></p>
        </div>
      </section>

      <section className="prix" id="prix" data-sommaire="Les prix">
        <div className="wrap">
          <h2 className="h2">Les prix</h2>
          <p className="prix-intro">Ce sont des prix d'exemple, et des minimums. Nous chiffrons le vôtre avec vous, selon votre taille et vos&nbsp;besoins.</p>
          <ul className="tarifs">
            <li><div><h3><a href={`${B}audit/`}>L'état des lieux</a></h3><p>Par exemple, deux jours chez vous, à deux, pour une entreprise d'une dizaine de personnes.</p></div><span className="montant"><small className="des">à partir de</small> 2&nbsp;400&nbsp;€</span></li>
            <li><div><h3><a href={L('formation-ia/', 'formation')}>La formation</a></h3><p>Une journée pour un groupe de huit personnes au&nbsp;plus.</p></div><span className="montant"><small className="des">à partir de</small> 1&nbsp;000&nbsp;€<small>/jour</small></span></li>
            <li><div><h3><a href={L('outils-sur-mesure/', 'outils')}>La fabrication de vos outils</a></h3><p>Au temps passé, par jour et par personne qui&nbsp;développe.</p></div><span className="montant"><small className="des">à partir de</small> 800&nbsp;€<small>/jour</small></span></li>
            <li><div><h3><a href={L('suivi-ia/', 'suivi')}>Le rapport de suivi mensuel</a></h3></div><span className="montant"><small className="des">à partir de</small> 300&nbsp;€<small>/mois</small></span></li>
          </ul>
          <p className="tarifs-note">Prix hors&nbsp;taxes.</p>
          <p className="prix-devis"><Button asChild><a href="#contact">Demander un devis <span className="fl" aria-hidden="true">→</span></a></Button></p>
        </div>
      </section>

      {/* contact: the form is filled in by the build (pre-rendered island, see build.js) */}
      <section className="contact" id="contact" data-sommaire="Nous écrire">
        <div className="wrap">
          <h2 className="h2">Décrivez-nous une tâche que vous aimeriez faire plus vite, ou&nbsp;mieux</h2>
          <div className="w-full" data-ile="contact" data-action={contact} />
        </div>
      </section>
    </main>
  );
}
