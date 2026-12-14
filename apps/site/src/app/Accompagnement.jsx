import { ACCOMPAGNEMENT } from './commun.js';
import { Fin, lien } from './Offre.jsx';
import { Scene } from './Scene.jsx';
import { BOUM, RETOUR, COEUR, BOUCLE } from '../3d/scenes/big-bang.temps.js';
import { Defile, fournisseurs, outilsIA } from './Logos.jsx';
import { FilmDonnees } from './FilmDonnees.jsx';
import tailles from './logos-tailles.json';

// The accompaniment as one drawing read from top to bottom, with a single line (drawn by hand by js/ligne.js). AI is the ink line: it comes out of
// the foot of a 3D scene at the top, drawn on the paper, where the Riemann zeta curve opens into a flower (3d/scenes/big-bang.js):
// the stem of the flower ends where an ink curve (Descente) starts and carries it to the left. The reader stands beside it with his questions; at the audit a gold curve leaves his point and joins the
// line, which is gold from there on (the reader, with us) and runs past the last step. The line follows the scroll
// (js/schema.js). Styles: .acc-* in css/style.css.
// The first two steps are plain text on the paper (the scene, the reader's questions). From the audit on, a step is
// only cards (.acc-cartes): its title and text are the head card (.acc-carte-pas), which also holds what the step
// hands over when there is one (the audit, the monthly report), and no text stands beside a card. The head card of
// the ways we work together is a panel (.acc-groupe): its title heads the four cards it holds.
// The reader's questions are speech bubbles that open one by one, and each icon is a 3D one that turns to face the
// reader when the scroll reaches it: a strip of frames, public/logos/tour/ (tools/logos-3d.js --tours), laid over
// the still picture by js/schema.js. The symbol stays on the two reports and on the point where we arrive.
// The outline of a card is drawn by a pen (js/cartes.js). Three cards show what they talk about (`montre` in
// commun.js) with a picture that runs to the edge of the card: the drifting band, at the top, of software for the
// ways of working, of AI providers and agents for the tools, the data film for the data, without its title and faded
// into the card (it has a voice: it waits for a click, js/film.js). The choice of the last step is one card: its sentence, then the two options.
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
      <div className="acc-br">
        <Icone B={B} id={b.icone} />
        <h4>{b.nom}</h4>
        {b.texte && <p>{b.texte}</p>}
        {liens.length > 0 && <div className="acc-liens">{liens.map(l => {
          const coupe = l.voir.lastIndexOf(' ') + 1;
          return <a key={l.chemin} className="acc-voir" href={vers(l)}>{l.voir.slice(0, coupe)}<span className="acc-fin">{l.voir.slice(coupe)}&nbsp;<span aria-hidden="true">→</span></span></a>;
        })}</div>}
      </div>
    );
  };
  const Montre = ({ b }) => b.montre === 'film' ? <FilmDonnees B={B} titre={false} />
    : <Defile B={B} rangs={1} items={b.montre === 'ia' ? [...fournisseurs, ...outilsIA] : undefined} />;
  return (
    <ol className="acc" data-schema>
      {ACCOMPAGNEMENT.map((e, i) => (
        <li key={e.id} className={`acc-pas acc-${e.id}${i > 1 ? ' acc-avec' : ''}`} data-trace>
          {i === 0 && <><div className="acc-bang"><Scene B={B} nom="big-bang" poster="big-bang.webp" differe debut repos eclat={[BOUM, RETOUR, COEUR, BOUCLE].join(' ')} /></div><Descente /></>}
          {i === 2 && <><img className="acc-quai-pt" src={`${B}logos/alcoria.webp`} alt="" width="48" height="48" /><Montee /></>}
          {i > 1 && <span className="acc-point" data-point />}
          {i < 2 && <div className="acc-txt">
            {e.questions && <Icone B={B} id={e.icone} />}
            <h3>{e.titre}</h3>
            {!e.questions && <p>{e.texte}</p>}
          </div>}
          {e.questions && <>
            <div className="acc-suite"><ul className="acc-bulles">{e.questions.map(q => <li key={q} data-trace="110" data-seuil=".78">{q.replace(/ \?$/, ' ?')}</li>)}</ul></div>
            <p className="acc-quai">{e.texte}</p>
          </>}
          {i > 1 && <div className="acc-cartes">
            <div className={`acc-carte acc-carte-pas${e.lien ? ' acc-carte-duo' : ''}${e.branches && !e.choix ? ' acc-groupe' : ''}`}>
              <div className="acc-txt"><h3>{e.titre}</h3><p>{e.texte}</p></div>
              {e.lien && <Branche b={e.lien} />}
              {e.branches && !e.choix && <ul className="acc-liste">{e.branches.map(b => (
                <li key={b.nom} className={`acc-carte acc-carte-${b.icone}${b.montre ? ` acc-carte-${b.montre === 'film' ? 'film' : 'logos'}` : ''}${b.montre === 'logiciels' ? ' acc-bas' : ''}`}>
                  <Branche b={b} />
                  {b.montre && <Montre b={b} />}
                </li>
              ))}</ul>}
            </div>
            {e.choix && <div className="acc-carte acc-carte-choix">
              <p className="acc-choix">{e.choix}</p>
              <ul className="acc-options">{e.branches.map(b => <li key={b.nom}><Branche b={b} /></li>)}</ul>
            </div>}
          </div>}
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
