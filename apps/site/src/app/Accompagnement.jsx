import { ACCOMPAGNEMENT } from './commun.js';
import { Fin, lien } from './Offre.jsx';
import { Scene } from './Scene.jsx';
import { BOUM, RETOUR, COEUR, BOUCLE } from '../3d/scenes/big-bang.temps.js';
import { Defile, Bande, fournisseurs, outilsIA } from './Logos.jsx';
import { FilmDonnees } from './FilmDonnees.jsx';
import tailles from './logos-tailles.json';

// The accompaniment as one drawing read from top to bottom, with a single line (drawn by hand by js/ligne.js). AI is the ink line: it comes out of
// the foot of a 3D scene at the top, drawn on the paper, where the Riemann zeta curve opens into a flower (3d/scenes/big-bang.js):
// the stem of the flower ends where an ink curve (Descente) starts and carries it to the left. The reader stands beside it with his questions; at the audit a gold curve leaves his point and joins the
// line, which is gold from there on (the reader, with us) and runs past the last step. The line follows the scroll
// (js/schema.js). Styles: .acc-* in css/style.css.
// A step is its title and text (.acc-txt), then what it leads to (.acc-suite), in a second column on a computer; a list of branches goes under the step, two per row.
// A step is a title; what it leads to is an icon and a title, linked as a whole, with no line and no sentence.
// The reader's questions are speech bubbles that open one by one, and each icon is a 3D one that turns to face the
// reader when the scroll reaches it: a strip of frames, public/logos/tour/ (tools/logos-3d.js --tours), laid over
// the still picture by js/schema.js. The symbol stays on the two reports and on the point where we arrive.
// A branch is a card whose outline is drawn by a pen (js/cartes.js). Two cards show what they talk about (`montre` in
// commun.js): the software band drifting at the top and the AI providers and agents for the tools, the data film
// for the data (it has a voice: it waits for a click, js/film.js).
// The landing shows it under its hero (links to its own sections); /accompagnement/ is the page of the menu's
// « L'offre » (links to the offer pages).

const Montee = () => (
  <svg className="acc-montee" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true" data-trace>
    <path d="M40 0C40 62 0 38 0 100" pathLength="1" vectorEffect="non-scaling-stroke" />
  </svg>
);

// from the foot of the scene to the line on the left: the track, then the ink the scroll draws over it
const Descente = () => ['acc-descente acc-descente-fond', 'acc-descente'].map((c, i) => (
  <svg key={c} className={c} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-trace={i ? '' : undefined}>
    <path d="M100 0C100 62 0 38 0 100" vectorEffect="non-scaling-stroke" />
  </svg>
));

const Icone = ({ B, id }) => (
  <span className="acc-ico" data-trace="170" data-seuil=".86" data-tour={`${B}logos/tour/${id}.webp`} style={{ '--r': (tailles[id][0] / tailles[id][1]).toFixed(3) }}>
    <img src={`${B}logos/${id}.webp`} alt="" width={tailles[id][0]} height={tailles[id][1]} loading="lazy" decoding="async" />
  </span>
);

export const TITRE = <>Là où vous en êtes, et comment nous vous&nbsp;accompagnons</>;
export const INTRO = <>Vous ne voulez pas d'un prestataire qui change tout à votre place, puis repart. Nous avançons à votre rythme, avec vos&nbsp;équipes.</>;

/** vers: l => href of a link of the drawing ({ chemin, ancre }) */
export function Accompagnement({ B, vers }) {
  const Branche = ({ b }) => {
    const liens = b.chemin ? [b, ...(b.plus ? [b.plus] : [])] : [];
    return (
      <div className={`acc-br${b.montre ? ` acc-br-${b.montre}` : ''}`}>
        {b.montre === 'logos' && <Defile B={B} rangs={2} />}
        <Icone B={B} id={b.icone} />
        <h4>{b.nom}</h4>
        {b.texte && <p>{b.texte}</p>}
        {b.montre === 'logos' && <div className="acc-ia">
          <Bande B={B} nom="Fournisseurs d'IA" items={fournisseurs} />
          <Bande B={B} nom="Outils d'IA" items={outilsIA} />
        </div>}
        {b.montre === 'film' && <FilmDonnees B={B} />}
        {liens.map(l => <a key={l.chemin} className="acc-voir" href={vers(l)}>{l.voir}&nbsp;<span aria-hidden="true">→</span></a>)}
      </div>
    );
  };
  return (
    <ol className="acc" data-schema>
      {ACCOMPAGNEMENT.map((e, i) => (
        <li key={e.id} className={`acc-pas acc-${e.id}${i > 1 ? ' acc-avec' : ''}`} data-trace>
          {i === 0 && <><div className="acc-bang"><Scene B={B} nom="big-bang" poster="big-bang.webp" differe debut repos eclat={[BOUM, RETOUR, COEUR, BOUCLE].join(' ')} /></div><Descente /></>}
          {i === 2 && <><img className="acc-quai-pt" src={`${B}logos/alcoria.webp`} alt="" width="48" height="48" /><Montee /></>}
          {i > 1 && <span className="acc-point" data-point />}
          <div className="acc-txt">
            {e.questions && <Icone B={B} id={e.icone} />}
            <h3>{e.titre}</h3>
            {!e.questions && e.texte && <p>{e.texte}</p>}
          </div>
          {(e.questions || e.lien || e.branches) && <div className="acc-suite">
            {e.questions && <ul className="acc-bulles">{e.questions.map(q => <li key={q} data-trace="110" data-seuil=".78">{q.replace(/ \?$/, ' ?')}</li>)}</ul>}
            {e.lien && <Branche b={e.lien} />}
            {e.choix && <p className="acc-choix">{e.choix}</p>}
            {e.branches && <ul className="acc-liste">{e.branches.map(b => <li key={b.nom} className={b.montre && 'acc-large'}><Branche b={b} /></li>)}</ul>}
          </div>}
          {e.questions && <p className="acc-quai">{e.texte}</p>}
        </li>
      ))}
    </ol>
  );
}

export const page = {
  chemin: 'accompagnement/',
  titre: 'Notre accompagnement',
  fil: 'Notre accompagnement',
  description: "De l'audit au rapport mensuel : comment Alcoria accompagne votre entreprise avec l'IA, à votre rythme et avec vos équipes.",
  brouillon: false,
  type: 'WebPage',
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p p-accompagnement">
      <section className="acc-tete" data-sommaire={page.fil}>
        <div className="wrap">
          <nav className="fil" aria-label="Fil d'Ariane"><a href={B || './'}>Accueil</a> / {page.fil}</nav>
          <h1>{TITRE}</h1>
          <p className="grand">{INTRO}</p>
        </div>
      </section>
      <section className="acc-sec" id="schema" data-sommaire="Le schéma">
        <div className="wrap"><Accompagnement B={B} vers={l => lien(B, pages, l.chemin, l.ancre)} /></div>
      </section>
      <Fin B={B} bouton="Parlons de votre projet" titre={<>Où en est votre entreprise avec&nbsp;l'IA&nbsp;?</>} />
    </main>
  );
}
