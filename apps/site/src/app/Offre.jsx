import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import cfg from '../../site.config.json';
import { versPage } from './offres.js';

// Building blocks shared by the offer pages (/formation-ia/, /outils-sur-mesure/, /agent-ia/, /suivi-ia/,
// /donnees-ia/), on the layout of /audit/: the header has the text on the left and the scene on the right
// (Tom, 5 December 2026: « met l'animation à droite du header tjrs »), then one section per block, the title
// on the left (sticky on desktop), the text on the right, the price, the way to the next offer and the contact
// band. Each section names itself for the side index, as on the landing. Styles: .audit-p-* in style.css.

// Button labels: .claude/rules/copy.md rule 14 (« Demander… », « Parlons de… » or an imperative, 2 to 4 words).
// demande: the offer the button speaks of (a key of DEMANDES in ContactForm.jsx): the form then opens with a first
// sentence about it, so « Demander une formation » does not land on an empty form (Tom, 7 December 2026: buttons
// that fit where the reader is).
export const Contact = ({ B, demande, children = 'Parlons de votre projet' }) => (
  <Button asChild><a href={`${B}${demande ? `?demande=${demande}` : ''}#contact`}>{children} <span className="fl" aria-hidden="true">→</span></a></Button>
);

/** the proof of the landing's hero (Tom, 6 and 7 December 2026): the rating (4,8/5) and the
    number of people trained, the two figures of .claude/rules/copy.md rule 6. Plain text, gold figures, no border
    or fill. A link when href is given. Styles: .preuve */
export function Preuve({ href }) {
  const E = href ? 'a' : 'p';
  return (
    <E className="preuve" href={href}>
      <span className="preuve-note">
        <span className="etoiles" aria-hidden="true">★★★★★</span>
        <span><strong>4,8</strong><small>/5</small><span className="sr"> de note moyenne en fin de formation</span></span>
      </span>
      <span className="preuve-nb"><strong>+150</strong><small>personnes&nbsp;formées</small></span>
    </E>
  );
}

/** header: breadcrumb, h1, one paragraph, the contact button (bouton = its label, contact={false} drops it) with
    the proof next to it when preuve is set; the scene on the right */
export function Tete({ B, fil, titre, intro, scene, contact = true, bouton, preuve, demande }) {
  return (
    <section className="audit-p-tete" data-sommaire={fil}>
      <div className="audit-p-tete-grid">
        <div className="audit-p-tete-txt">
          <nav className="fil" aria-label="Fil d'Ariane"><a href={B || './'}>Accueil</a> / {fil}</nav>
          <h1>{titre}</h1>
          {intro && <p className="grand">{intro}</p>}
          {contact && <div className="hero-cta"><Contact B={B} demande={demande}>{bouton}</Contact>{preuve && <Preuve />}</div>}
        </div>
        <div className="audit-p-sym" aria-hidden="true">
          <Scene B={B} dpr="1.5" format="carre" {...scene} />
        </div>
      </div>
    </section>
  );
}

/** one section: title on the left, content on the right; fond = the light grey background; large = the content
    under the title, on the full width; dessous = what follows on the full width, under the title and the content;
    inverse = on a computer, the title on the right and the content on the left; nom = its name in the side index (js/sommaire.js) */
export function Bloc({ id, nom, titre, fond, large, dessous, inverse, children }) {
  return (
    <section className={`audit-p-sec${fond ? ' audit-p-doc' : ''}${large ? ' audit-p-large' : ''}${inverse ? ' audit-p-inv' : ''}`} id={id} data-sommaire={nom}>
      <div className="wrap audit-p-grid">
        <h2 className="audit-p-h2">{titre}</h2>
        <div className="audit-p-txt">{children}</div>
        {dessous && <div className="audit-p-txt audit-p-dessous">{dessous}</div>}
      </div>
    </section>
  );
}

/** a 3D scene in its own section: title and text on the left, the scene in a sharp square on the right, never in
    a circle, a blur or the middle of a text. scene: { nom, poster }, rendered at `format` (js/formats.js: carre, haut;
    '' for 16:9); fond = the light grey background; nom = its name in the side index. Styles: .audit-p-anim */
export function Animation({ B, id, nom, titre, scene, format = 'carre', fond, children }) {
  return (
    <section className={`audit-p-sec audit-p-anim${fond ? ' audit-p-doc' : ''}`} id={id} data-sommaire={nom}>
      <div className="wrap audit-p-anim-grid">
        <div className="audit-p-txt">
          <h2 className="audit-p-h2">{titre}</h2>
          {children}
        </div>
        <div className={`audit-p-anim-sym${format ? ` audit-p-anim-${format}` : ''}`} aria-hidden="true">
          <Scene B={B} dpr="1.5" differe format={format || undefined} {...scene} />
        </div>
      </div>
    </section>
  );
}

/** the example of the audit document (public/demo/audit/) in its frame, scaled by js/demo-echelle.js, which also
    loads it when it comes near the screen. A phone gets no frame (it scrolls badly inside a page): with apercu, a
    still image that opens the example. diapo: the slide the deck opens on ('#4', the map) */
export function DemoAudit({ B, diapo = '', apercu }) {
  return (
    <>
      <div className="demo-audit">
        <iframe data-src={`${B}demo/audit/?integre${diapo}`} title="Exemple fictif de rapport d'audit"></iframe>
      </div>
      {apercu && (
        <a className="demo-apercu demo-avant-apres" href={`${B}demo/audit/${diapo}`}>
          <img src={`${B}p/demo-audit.webp`} alt="Exemple fictif de rapport d'audit : la carte d'un cabinet aujourd'hui, puis avec l'IA" width="780" height="1340" loading="lazy" decoding="async" />
          <img className="demo-apres" src={`${B}p/demo-audit-ia.webp`} alt="" width="780" height="1340" loading="lazy" decoding="async" />
        </a>
      )}
    </>
  );
}

/** the demo of the report editor (public/demo/outil/): a frame on a computer, a button on a phone (asked by Tom,
    7 December 2026), with a still image above it when apercu is set */
export function DemoOutil({ B, apercu }) {
  return (
    <>
      <div className="demo-outil">
        <iframe data-src={`${B}demo/outil/?integre`} title="Démo : l'outil de rapports de Miralande Conseil"></iframe>
      </div>
      {apercu && <a className="demo-apercu" href={`${B}demo/outil/`}><img src={`${B}p/demo-outil.webp`} alt="Démo : l'éditeur de rapports d'un cabinet inventé" width="780" height="1040" loading="lazy" decoding="async" /></a>}
      <p className="demo-outil-tel"><Button asChild><a href={`${B}demo/outil/`}>Ouvrir la démo <span className="fl" aria-hidden="true">→</span></a></Button></p>
    </>
  );
}

/** a list of short items, each with an optional h3 */
export const Liste = ({ items }) => (
  <ul className="audit-p-liste">
    {items.map(([h, p]) => <li key={h || p}>{h && <h3>{h}</h3>}{p && <p>{p}</p>}</li>)}
  </ul>
);

/** links to the other offer pages */
export const Liens = ({ liens }) => (
  <ul className="audit-p-liens">{liens.map(([href, t]) => <li key={href}><a href={href}>{t}</a></li>)}</ul>
);

/** an amount of the grid (site.config.json, offres.<cle>: montant, par, personne, des) */
export function Montant({ cle }) {
  const o = cfg.offres[cle];
  return <>{o.des && <small>à partir de </small>}{o.montant.toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}&nbsp;€<small>HT{o.par ? `/${o.par}` : ''}{o.personne ? ' et par personne' : ''}</small></>;
}

/** price block: every price is an example and a minimum (Tom, 6 and 7 December 2026), so the landing's sentence always comes
    first, then the page's own note, the lines [title, text, key of the grid] and the link to all the prices */
export function Prix({ B, lignes, note, demande }) {
  return (
    <section className="audit-p-sec audit-p-prix" id="prix" data-sommaire="Le prix">
      <div className="wrap audit-p-grid">
        <h2 className="audit-p-h2">Le prix</h2>
        <div className="audit-p-txt">
          <p>Ce sont des prix d'exemple, et des minimums. Nous chiffrons le vôtre avec vous, selon votre taille et vos&nbsp;besoins.</p>
          {note && <p>{note}</p>}
          <ul className="tarifs">
            {lignes.map(([h, p, cle]) => <li key={h}><div><h3>{h}</h3>{p && <p>{p}</p>}</div><span className="montant"><Montant cle={cle} /></span></li>)}
          </ul>
          <p className="lien-detail"><a href={`${B}#prix`}>Tous nos prix <span aria-hidden="true">→</span></a></p>
          <p className="prix-devis"><Contact B={B} demande={demande}>Demander un devis</Contact></p>
        </div>
      </div>
    </section>
  );
}

/** the neighbouring pages, one block on every offer page, before the price: the other offers that help here, the
    hubs of content/ that are not paused (exemples) and the two demos. vers = chemins of offres.js, chosen by the
    page; a hub without pages is skipped, a draft offer page gives its section of the landing.
    Reason: Tom, 7 December 2026 (« il y a plein de pages qui n'ont pas de lien interne »). Styles: .voisins */
export function Voisins({ B, pages, vers }) {
  const liens = vers.map(c => versPage(B, pages, c)).filter(Boolean);
  if (!liens.length) return null;
  return (
    <section className="audit-p-sec voisins" id="voir-aussi" data-sommaire="À voir aussi">
      <div className="wrap audit-p-grid">
        <h2 className="audit-p-h2">À voir aussi</h2>
        <div className="audit-p-txt">
          <ul className="audit-p-liens">
            {liens.map(l => <li key={l.href}><a href={l.href}><span><b>{l.nom}</b><small>{l.texte}</small></span></a></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** the way to the next offer: one line, the landing's own title for it */
export const Suite = ({ href, children }) => (
  <section className="audit-p-suite">
    <a className="wrap" href={href}><span>{children}</span><span className="fl" aria-hidden="true">→</span></a>
  </section>
);

/** the dark closing band with the contact button */
export function Fin({ B, titre, bouton, demande }) {
  return (
    <section className="contact audit-p-fin" id="ecrire" data-sommaire="Nous écrire">
      <div className="wrap">
        <h2 className="h2">{titre}</h2>
        <Contact B={B} demande={demande}>{bouton}</Contact>
        <p className="relais">Nous vous répondons sous 24&nbsp;heures.</p>
      </div>
    </section>
  );
}

/** href of an offer page when it is part of this build, else the landing section that speaks of it */
export const lien = (B, pages, chemin, ancre) => (pages?.[chemin] ? `${B}${chemin}` : `${B}#${ancre}`);
