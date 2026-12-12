import { ACCOMPAGNEMENT } from './commun.js';
import { Fin, lien } from './Offre.jsx';
import tailles from './logos-tailles.json';

// The accompaniment as one drawing read from top to bottom. AI is the ink line: it bursts at the top and never
// stops. The reader stands beside it with his questions; from the audit on, a gold line (the reader, with us)
// leaves his point, joins the ink line and runs along it, past the last step. What we set up leaves the gold line
// as short branches. The lines follow the scroll (js/schema.js). Styles: .acc-* in css/style.css.
// The reader's questions are speech bubbles that open one by one, and each step has a 3D icon that turns to face
// the reader when the scroll reaches it: a strip of frames, public/logos/tour/ (tools/logos-3d.js --tours), laid
// over the still picture by js/schema.js. The symbol stays on the two reports only.
// The landing shows it under its hero (links to its own sections); /accompagnement/ is the page of the menu's
// « L'offre » (links to the offer pages).

const RAYONS = Array.from({ length: 36 }, (_, i) => {
  const a = (i * Math.PI) / 18, l = [1, .42, .68, .3, .86, .5][i % 6];
  const x = Math.cos(a), y = Math.sin(a), bord = 1 / Math.hypot(x / 290, y / 104);
  return [x * 22, y * 22, x * (22 + (bord - 22) * l), y * (22 + (bord - 22) * l)].map(v => v.toFixed(1));
});

const Eclat = () => (
  <svg className="acc-eclat" viewBox="-300 -110 600 220" aria-hidden="true" data-trace>
    {RAYONS.map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} pathLength="1" />)}
    <circle r="9" />
  </svg>
);

const Montee = () => (
  <svg className="acc-montee" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true" data-trace>
    <path d="M0 0C0 62 40 38 40 100" pathLength="1" vectorEffect="non-scaling-stroke" />
  </svg>
);

const Icone = ({ B, id }) => (
  <span className="acc-ico" data-trace="170" data-seuil=".86" data-tour={`${B}logos/tour/${id}.webp`} style={{ '--r': (tailles[id][0] / tailles[id][1]).toFixed(3) }}>
    <img src={`${B}logos/${id}.webp`} alt="" width={tailles[id][0]} height={tailles[id][1]} loading="lazy" decoding="async" />
  </span>
);

export const TITRE = <>Là où vous en êtes, et comment nous vous&nbsp;accompagnons</>;
export const INTRO = <>Vous ne voulez pas d'un prestataire qui change tout à votre place, puis repart. Nous avançons à votre rythme, avec vos&nbsp;équipes.</>;

/** vers: l => href of a link of the drawing ({ chemin, ancre }) */
export function Accompagnement({ B, vers }) {
  const Lien = ({ l }) => <a href={vers(l)}>{l.nom}<span aria-hidden="true">&nbsp;→</span></a>;
  return (
    <ol className="acc" data-schema>
      {ACCOMPAGNEMENT.map((e, i) => (
        <li key={e.id} className={`acc-pas acc-${e.id}${i > 1 ? ' acc-avec' : ''}`} data-trace>
          {i === 0 && <Eclat />}
          {i === 2 && <><span className="acc-quai-pt" /><Montee /></>}
          {i > 1 && <span className="acc-point" data-point />}
          <div className="acc-txt">
            {e.questions ? <div className="acc-titre"><Icone B={B} id={e.icone} /><h3>{e.titre}</h3></div> : <h3>{e.titre}</h3>}
            {!e.questions && (e.texte || e.lien) && (
              <div className="acc-corps">
                {e.icone && <Icone B={B} id={e.icone} />}
                <div>
                  {e.texte && <p>{e.texte}</p>}
                  {e.lien && <p className="acc-lien"><Lien l={e.lien} /></p>}
                </div>
              </div>
            )}
          </div>
          {e.questions && <>
            <ul className="acc-bulles">{e.questions.map(q => <li key={q} data-trace="110" data-seuil=".78">{q.replace(/ \?$/, ' ?')}</li>)}</ul>
            <p className="acc-quai">{e.texte}</p>
          </>}
          {e.branches && (
            <ul className="acc-branches">
              {e.branches.map(b => (
                <li key={b.nom} data-trace="56">
                  <Icone B={B} id={b.icone} />
                  <div>
                    <h4>{b.chemin ? <Lien l={b} /> : b.nom}</h4>
                    <p>{b.texte}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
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
