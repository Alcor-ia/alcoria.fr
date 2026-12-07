// The trust pages agents and visitors look for (/a-propos/, /contact/, /confidentialite/) and the 404 page.
// Only texts already on the site: the summary of site.config.json, the founders' section of the home page,
// the form, the legal texts (Legal.jsx). Layout of the content pages (.article-page).
import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import { Marque } from './Marque.jsx';
import { TexteMentions, TexteDonnees } from './Legal.jsx';

const Fil = ({ B }) => <nav className="fil" aria-label="Fil d'Ariane"><a href={B}>Accueil</a></nav>;

const Ecrire = ({ B }) => (
  <footer className="article-fin">
    <p>Vous voulez savoir ce que ça donnerait chez vous&nbsp;?</p>
    <Button asChild><a href={`${B}contact/`}>Parlons de votre projet <span className="fl" aria-hidden="true">→</span></a></Button>
  </footer>
);

export function APropos({ B, cfg }) {
  const [tom, gabriel] = [cfg.auteurs.tom, cfg.auteurs.gabriel];
  return (
    <main className="article-page">
      <article className="wrap article">
        <Fil B={B} />
        <header className="article-tete"><h1>À propos d'Alcoria</h1></header>
        <div className="prose">
          <p>{cfg.resume}</p>
          <h2>Tom et Gabriel</h2>
          <p>Ils mènent les audits ensemble et suivent ce qui sort en&nbsp;IA.</p>
          <h3>{tom.nom}</h3>
          <p>{tom.role}. Il a refait toute son application, RideMyPark, avec des agents IA. Elle est plus sûre et évolue&nbsp;facilement.</p>
          <p>Il expérimente et met en production des systèmes d'agents qui modèrent des contenus ou passent des&nbsp;appels.</p>
          <p><a href={tom.linkedin} rel="noopener">Tom sur LinkedIn</a></p>
          <h3>{gabriel.nom}</h3>
          <p>{gabriel.role}. Passionné de sciences et de philosophie, il a choisi l'informatique parce qu'elle ouvre sur tout le reste. Il s'est tourné vers l'IA juste avant la sortie de&nbsp;<Marque B={B} nom="openai">ChatGPT</Marque>.</p>
          <p>Il connaît le fonctionnement des modèles, les systèmes d'agents et leur déploiement. Il réfléchit aussi à ce que l'IA change pour l'avenir des&nbsp;entreprises.</p>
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

export function Contact({ B, cfg }) {
  // the form sits on the night background, as on the home page (its styles are made for it)
  return (
    <main className="article-page contact-p">
      <div className="wrap article">
        <Fil B={B} />
        <header className="article-tete"><h1>Nous écrire</h1></header>
        <div className="prose">
          <p>Dites-nous ce qui vous prend du temps. Nous vous répondons par e-mail sous deux jours&nbsp;ouvrés.</p>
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
          <p>Nous commençons par un audit, puis formons vos équipes et, si besoin, fabriquons vos outils. Voir <a href={`${B}audit/`}>comment se passe l'audit</a> et <a href={`${B}#prix`}>les prix</a>.</p>
          <h2>Où nous intervenons</h2>
          <p>Alcoria est installée près d'Avignon. Nous venons dans vos locaux, dans le Vaucluse, les Bouches-du-Rhône et le&nbsp;Gard.</p>
          <h2>Si un assistant IA écrit pour vous</h2>
          <p>Il peut nous envoyer votre message par notre serveur MCP ou notre API. Tout est décrit dans <a href={`${B}llms.txt`}>llms.txt</a>.</p>
        </div>
      </div>
    </main>
  );
}

export function Confidentialite({ B }) {
  return (
    <main className="article-page">
      <article className="wrap article">
        <Fil B={B} />
        <header className="article-tete"><h1>Données personnelles et mentions légales</h1></header>
        <div className="prose">
          <h2 id="donnees">Données personnelles</h2>
          <TexteDonnees />
          <h2 id="mentions">Mentions légales</h2>
          <TexteMentions />
        </div>
      </article>
    </main>
  );
}

// 404: links back, and the card index scene (src/3d/scenes/introuvable.js)
export function Introuvable({ B }) {
  return (
    <main id="top" className="audit-p introuvable">
      <section className="audit-p-tete">
        <div className="audit-p-tete-grid">
          <div className="audit-p-tete-txt">
            <h1>Cette page n'existe&nbsp;pas</h1>
            <p className="grand">Nous avons cherché dans tout le site. Elle a peut-être changé d'adresse.</p>
            <ul className="audit-p-liens">
              <li><a href={B}>L'accueil</a></li>
              <li><a href={`${B}audit/`}>L'audit</a></li>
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
