import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';
import { lien, Preuve } from './Offre.jsx';
import { Accompagnement } from './Accompagnement.jsx';

// The landing is the hero, the accompaniment drawn as one line, and the contact. Each step of the drawing links to
// its own page, where its example, its figures and its details live (Tom, 13 December 2026: one drawing on the
// landing, every other section on its page). Each section names itself for the side index (data-sommaire,
// js/sommaire.js). Facts: Base Alcoria and .claude/rules/copy.md.

export function Accueil({ B, contact, pages }) {
  return (
    <main id="top" className="accueil">
      <section className="hero" data-sommaire="Accueil">
        <div className="wrap hero-grid">
          <div className="hero-txt">
            <h1>Nous accompagnons votre entreprise à l'ère de&nbsp;l'IA</h1>
            <p className="sous">Vous partez de ce que l'IA sait faire aujourd'hui, pour aller jusqu'à la transformation de votre entreprise. Puis nous restons à vos côtés, pour que vous soyez toujours à&nbsp;jour.</p>
            <div className="hero-cta">
              <Button asChild><a href="#contact">Parlons de votre projet <span className="fl" aria-hidden="true">→</span></a></Button>
              <Preuve href={pages?.['formation-ia/'] ? `${B}formation-ia/` : undefined} />
            </div>
          </div>
          <div className="hero-sym" aria-hidden="true">
            <Scene B={B} nom="fusion-or" poster="fusion-or.webp" plein dpr="2" zoom="1.75" />
          </div>
        </div>
        <a className="defile" href="#offre"><span className="defile-txt">Défiler</span><span className="defile-trait" aria-hidden="true" /></a>
      </section>

      <section className="acc-sec" id="offre" data-sommaire="Notre accompagnement">
        <div className="wrap">
          <h2 className="vh">Notre accompagnement</h2>
          <Accompagnement B={B} vers={l => lien(B, pages, l.chemin, l.ancre)} />
        </div>
      </section>

      {/* contact: the form is filled in by the build (pre-rendered island, see build.js) */}
      <section className="contact" id="contact" data-sommaire="Nous écrire">
        <div className="wrap">
          <h2 className="h2">Parlons de votre&nbsp;projet</h2>
          <div className="w-full" data-ile="contact" data-action={contact} />
        </div>
      </section>
    </main>
  );
}
