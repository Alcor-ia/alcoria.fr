// The trust pages agents and visitors look for (/a-propos/, /contact/, /confidentialite/) and the 404 page.
// Only texts already on the site: the lines of the offer (offres.js), the founders' section of the home page,
// the form, the legal texts (Legal.jsx). One paragraph is the about page's own: independence from closed software
// (Tom, 7 December 2026: rebuild the company around AI and free it from closed tools, said with tact, no publisher
// named). Layout of the content pages (.article-page).
// pages: the offer pages of this build, so that each link goes to the page or to its section of the landing.
import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import { Marque } from './Marque.jsx';
import { TexteMentions, TexteDonnees } from './Legal.jsx';
import { Preuve } from './Offre.jsx';
import { OFFRES, DEMOS, versPage } from './offres.js';

const Fil = ({ B }) => <nav className="fil" aria-label="Fil d'Ariane"><a href={B}>Accueil</a></nav>;

const Ecrire = ({ B }) => (
  <footer className="article-fin">
    <p>De quoi avez-vous besoin&nbsp;?</p>
    <Button asChild><a href={`${B}contact/`}>Parlons de votre projet <span className="fl" aria-hidden="true">→</span></a></Button>
  </footer>
);

export function APropos({ B, cfg, pages }) {
  const [tom, gabriel] = [cfg.auteurs.tom, cfg.auteurs.gabriel];
  return (
    <main className="article-page">
      <article className="wrap article">
        <Fil B={B} />
        <header className="article-tete"><h1>À propos d'Alcoria</h1></header>
        <div className="prose">
          <p>Alcoria est une société de conseil et de formation en intelligence artificielle, installée près d'Avignon. Nous commençons par un audit, puis formons vos équipes et fabriquons vos&nbsp;outils.</p>
          <h2>Ce que nous faisons</h2>
          <ul>
            {OFFRES.map(o => versPage(B, pages, o.chemin)).map(o => <li key={o.chemin}><a href={o.href}>{o.nom}</a>. {o.texte}</li>)}
          </ul>
          <p>Deux exemples, pour un cabinet inventé : <a href={`${B}demo/audit/`}>le document que nous remettons après l'audit</a> et <a href={`${B}demo/outil/`}>la démo d'un outil sur&nbsp;mesure</a>.</p>
          <h2>Des outils qui vous appartiennent</h2>
          <p>Nous savons brancher l'IA sur les logiciels que vous utilisez déjà. Nous voulons aller plus loin et organiser votre entreprise autour de l'IA, avec des outils faits pour&nbsp;vous.</p>
          <p>Un logiciel fermé fixe seul ses prix et ce qu'il vous laisse faire. Quand vous en dépendez trop, nous pouvons le remplacer par <a href={versPage(B, pages, 'outils-sur-mesure/').href}>un outil à vous</a>. Vous gardez les logiciels qui vous&nbsp;conviennent.</p>
          <h2>Tom et Gabriel</h2>
          <p>Nous menons les audits ensemble et suivons ce qui sort en&nbsp;IA.</p>
          <Preuve />
          <h3>{tom.nom}</h3>
          <p>{tom.role}. Il a recodé avec des agents IA d'anciennes applications qui servent des milliers d'utilisateurs. Du développement à la mise en ligne, du suivi au marketing automatisé, il connaît toute la&nbsp;chaîne.</p>
          <p>Il expérimente et met en production des systèmes d'agents qui modèrent des contenus ou passent des&nbsp;appels.</p>
          <p><a href={tom.linkedin} rel="noopener">Tom sur LinkedIn</a></p>
          <h3>{gabriel.nom}</h3>
          <p>{gabriel.role}. Passionné de sciences et de philosophie, il a choisi l'informatique parce qu'elle ouvre sur tout le reste. Il s'est tourné vers l'IA juste avant la sortie de&nbsp;<Marque B={B} nom="openai">ChatGPT</Marque>.</p>
          <p>Il réfléchit à ce que l'IA change pour l'avenir des entreprises. Il connaît le fonctionnement des modèles, les systèmes d'agents et leur&nbsp;déploiement.</p>
          {pages?.['vision/'] && <p><a href={`${B}vision/`}>Notre vision de l'IA, écrite par Gabriel</a></p>}
          <p><a href={gabriel.linkedin} rel="noopener">Gabriel sur LinkedIn</a></p>
          <h2>L'entreprise</h2>
          <p>Alcoria est une SAS en cours d'immatriculation, dans le Vaucluse. Elle intervient dans le Vaucluse, les Bouches-du-Rhône et le&nbsp;Gard.</p>
          <p>Voir aussi <a href={`${B}#prix`}>les prix</a>, et <a href={`${B}confidentialite/`}>vos données et nos mentions légales</a>.</p>
        </div>
        <Ecrire B={B} />
      </article>
    </main>
  );
}

export function Contact({ B, cfg, pages }) {
  const L = chemin => versPage(B, pages, chemin).href;
  // the form sits on the night background, as on the home page (its styles are made for it)
  return (
    <main className="article-page contact-p">
      <div className="wrap article">
        <Fil B={B} />
        <header className="article-tete"><h1>Nous écrire</h1></header>
        <div className="prose">
          <p>Dites-nous de quoi vous avez besoin. Nous vous répondons par e-mail sous 24&nbsp;heures.</p>
        </div>
      </div>
      <section className="contact contact-p-form">
        <div className="wrap"><div className="w-full" data-ile="contact" data-action={`${B}api/contact`} /></div>
      </section>
      <div className="wrap article">
        <div className="prose">
          <h2>Autres moyens</h2>
          <ul>
            <li>Par e-mail : <a href={`mailto:${cfg.email}`}>{cfg.email}</a></li>
            <li><a href={cfg.auteurs.tom.linkedin} rel="noopener">Tom sur LinkedIn</a></li>
            <li><a href={cfg.auteurs.gabriel.linkedin} rel="noopener">Gabriel sur LinkedIn</a></li>
          </ul>
          <h2>Par où commencer</h2>
          <p>Nous commençons par <a href={`${B}audit/`}>un audit</a>. Le <a href={`${B}audit/#dirigeant`}>premier rendez-vous</a> porte sur votre vision de l'IA et sur la nôtre, avec des exemples pris chez&nbsp;vous.</p>
          <p>Il dure deux heures au moins, et nous ne le facturons pas. Nous préférons venir vous voir, mais une visio est&nbsp;possible.</p>
          <p>Ensuite, nous <a href={L('formation-ia/')}>formons vos équipes</a> et <a href={L('outils-sur-mesure/')}>fabriquons vos outils</a>. Nous pouvons aussi installer <a href={L('agent-ia/')}>un agent</a>, assurer <a href={L('suivi-ia/')}>le suivi</a> chaque mois et décider avec vous <a href={L('donnees-ia/')}>où vont vos données</a>. Tous <a href={`${B}#prix`}>les prix</a> sont donnés en&nbsp;exemple.</p>
          <h2>Où nous intervenons</h2>
          <p>Alcoria est installée près d'Avignon. Nous venons dans vos locaux, dans le Vaucluse, les Bouches-du-Rhône et le&nbsp;Gard.</p>
          <h2>Si un assistant IA écrit pour vous</h2>
          <p>Il peut nous envoyer votre message par notre serveur MCP ou notre API. Tout est décrit dans <a href={`${B}llms.txt`}>llms.txt</a>.</p>
        </div>
      </div>
    </main>
  );
}

export function Confidentialite({ B, pages }) {
  return (
    <main className="article-page">
      <article className="wrap article">
        <Fil B={B} />
        <header className="article-tete"><h1>Données personnelles et mentions légales</h1></header>
        <div className="prose">
          <p>Cette page parle des données que ce site reçoit. Pour celles de votre entreprise, voyez <a href={versPage(B, pages, 'donnees-ia/').href}>Vos données et l'IA</a>.</p>
          <h2 id="donnees">Données personnelles</h2>
          <TexteDonnees B={B} />
          <h2 id="mentions">Mentions légales</h2>
          <TexteMentions B={B} />
        </div>
      </article>
    </main>
  );
}

// 404: links back, and the card index scene (src/3d/scenes/introuvable.js)
export function Introuvable({ B, pages }) {
  return (
    <main id="top" className="audit-p introuvable">
      <section className="audit-p-tete">
        <div className="audit-p-tete-grid">
          <div className="audit-p-tete-txt">
            <h1>Cette page n'existe&nbsp;pas</h1>
            <p className="grand">Elle a peut-être changé d'adresse.</p>
            <ul className="audit-p-liens">
              <li><a href={B}>L'accueil</a></li>
              {OFFRES.slice(0, 4).map(o => versPage(B, pages, o.chemin)).map(o => <li key={o.chemin}><a href={o.href}>{o.nom}</a></li>)}
              <li><a href={`${B}#prix`}>Les prix</a></li>
              <li><a href={`${B}contact/`}>Nous écrire</a></li>
            </ul>
          </div>
          <div className="audit-p-sym" aria-hidden="true">
            <Scene B={B} dpr="1.5" nom="introuvable" poster="introuvable.webp" />
          </div>
        </div>
      </section>
    </main>
  );
}
