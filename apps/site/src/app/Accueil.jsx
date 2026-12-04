import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';

// The landing reads as a path: who it is for, then the four steps of the work (audit, training, tools,
// follow-up), the proof, how we work, the prices and the contact. Every fact comes from Tom's or Gabriel's
// written answers (Base Alcoria, 3 December 2026) or from .claude/rules/copy.md.
export function Accueil({ B, contact }) {
  return (
    <main id="top">
      {/* 1. hero: scrolling down dives into the star of the symbol and comes out in the light (next section) */}
      <div className="plonge" data-plonge="">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <h1>On regarde avec vous où l'IA peut vous faire gagner du&nbsp;temps</h1>
              <p className="sous">Conseil et formation IA, près d'Avignon. On vient chez vous et on travaille sur vos propres&nbsp;dossiers.</p>
              <p><Button asChild><a href="#contact">Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button></p>
            </div>
            <div className="hero-sym" aria-hidden="true">
              <Scene B={B} nom="fusion-or" poster="fusion-or.webp" plein dpr="2" zoom="1.75" />
            </div>
          </div>
          <div className="plonge-voile" aria-hidden="true" />
        </section>
      </div>

      {/* 2. the reader recognises himself: an office that writes, or a trade that works with its hands */}
      <section className="pourqui">
        <div className="wrap">
          <div className="deux">
            <p className="fort">Vos journées passent à écrire des dossiers et des&nbsp;rapports.</p>
            <p className="fort">Vous travaillez de vos mains, et le soir il reste les devis et les&nbsp;factures.</p>
          </div>
        </div>
      </section>

      {/* 3. step 1, the audit (Gabriel's method and Tom's field approach, Base Alcoria) */}
      <section className="audit" id="audit">
        <div className="audit-grid">
          <div className="audit-txt">
            <h2 className="h2">D'abord, on vient voir comment vous&nbsp;travaillez</h2>
            <p className="grand">On passe du temps avec vos équipes. Chacun nous raconte ses tâches, le temps qu'elles prennent, et ce qu'il pense de&nbsp;l'IA.</p>
            <p>La durée de l'audit dépend de la taille de votre&nbsp;entreprise.</p>
            <p>Vous recevez ensuite un document. Il montre qui fait quoi aujourd'hui, et quelles tâches confier à l'IA, dans quel&nbsp;ordre.</p>
          </div>
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-audit" poster="marque-conseil-audit.jpg" dpr="1.5" />
          </div>
        </div>
      </section>

      {/* 4. governance and local models (Tom and Gabriel, Base Alcoria: classification, NDA, local models,
          anonymisation, providers hosted in Europe; AI Act training duty from Gabriel) */}
      <section className="audit donnees" id="donnees">
        <div className="audit-grid">
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" dpr="1.5" zoom="0.85" />
          </div>
          <div className="audit-txt">
            <h2 className="h2">Vous savez ce qui peut sortir de chez&nbsp;vous</h2>
            <p className="grand">Avant de choisir un outil, on regarde avec vous ce qui est confidentiel, document par&nbsp;document.</p>
            <p>On suit vos règles internes et les lois qui s'appliquent, comme le RGPD, ou HDS pour les données de&nbsp;santé. L'accord de confidentialité est signé dès le&nbsp;départ.</p>
            <p>Les dossiers qui ne doivent pas sortir restent sur une IA installée chez vous. On peut aussi anonymiser un document avant qu'il&nbsp;parte.</p>
            <p>Pour le reste, on prend Mistral, ou Claude et ChatGPT hébergés en Europe, qui ne s'entraînent pas sur vos&nbsp;données.</p>
          </div>
        </div>
      </section>

      {/* 5. steps 2 to 4: training, tools, follow-up; then the proof (one symbol per person trained) */}
      <section className="presta" id="prestations">
        <div className="presta-grid">
          <div className="presta-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-formation" poster="marque-conseil-formation.webp" dpr="1.5" />
          </div>
          <div className="presta-txt">
            <h2 className="h2">Ensuite, on passe à vos&nbsp;tâches</h2>
            <ol className="liste">
              <li><div><h3>On forme vos équipes.</h3><p>On vous montre où l'IA se trompe et comment la guider. Puis chacun mène une de ses tâches au bout, avec nous. L'AI Act vous demande d'ailleurs de former vos&nbsp;équipes.</p></div></li>
              <li><div><h3>On fabrique vos outils.</h3><p>On écrit votre façon de faire un rapport ou un devis, pour que l'IA la refasse comme vous. On appelle ça une «&nbsp;skill&nbsp;». Vous l'essayez presque le jour même, et elle est à&nbsp;vous.</p></div></li>
              <li><div><h3>On suit ce qui change.</h3><p>Les IA changent tous les mois. On vous dit ce qui compte pour votre métier, et on met vos outils à jour quand ça vaut le&nbsp;coup.</p></div></li>
            </ol>
          </div>
        </div>
        {/* one symbol per person trained (js/essaim.js); the figure is the one allowed by .claude/rules/copy.md */}
        <div className="wrap chiffres">
          <div className="chiffres-txt">
            <p className="chiffre"><strong>Plus de 150</strong><span>personnes formées à l'IA par Tom et Gabriel, des développeurs aux&nbsp;RH</span></p>
            <p className="chiffre"><strong>4,81/5</strong><span>note moyenne au questionnaire de fin de&nbsp;formation</span></p>
          </div>
          <div className="essaim" aria-hidden="true" data-essaim="150" />
        </div>
      </section>

      {/* 6. how we work: the team ends up on its own, a person checks, the data stays where it must */}
      <section className="nous" id="apres">
        <div className="wrap">
          <h2 className="h2">À la fin, votre équipe se passe de&nbsp;nous</h2>
          <div className="nous-txt">
            <p className="fort">On reste jusqu'à ce que chacun soit à l'aise avec ses&nbsp;outils.</p>
            <p>L'IA prépare, et quelqu'un de chez vous relit avant que ça&nbsp;parte.</p>
          </div>
        </div>
      </section>

      {/* 7. prices (Gabriel's grid, December 2026; skills, suivi and assistant updated 3 December 2026) */}
      <section className="prix" id="prix">
        <div className="wrap">
          <h2 className="h2">Les prix</h2>
          <ul className="tarifs">
            <li><div><h3>L'audit</h3><p>Déduit du projet si vous le lancez dans les trois mois.</p></div><span className="montant">2&nbsp;400&nbsp;€</span></li>
            <li><div><h3>Un atelier de découverte</h3><p>Trois heures, sur vos cas.</p></div><span className="montant">990&nbsp;€</span></li>
            <li><div><h3>Une journée de formation</h3><p>Chez vous, par groupes de huit au plus.</p></div><span className="montant">1&nbsp;000&nbsp;€</span></li>
            <li><div><h3>Un premier outil</h3><p>Un assistant construit sur vos dossiers pour une tâche précise. On l'appelle une «&nbsp;skill&nbsp;», et il est à vous.</p></div><span className="montant">1&nbsp;500&nbsp;€</span></li>
            <li><div><h3>Chaque outil en plus</h3><p>Sur le même principe, pour une autre tâche.</p></div><span className="montant">800&nbsp;€</span></li>
            <li><div><h3>Le suivi</h3><p>Vos outils restent à jour quand les modèles changent.</p></div><span className="montant">300&nbsp;€<small>/mois</small></span></li>
            <li><div><h3>Un assistant au quotidien</h3><p>Il tourne tous les jours pour votre équipe. On l'héberge et on l'entretient. Pour une PME, 490&nbsp;€ par mois.</p></div><span className="montant"><small>à partir de </small>390&nbsp;€<small>/mois</small></span></li>
            <li><div><h3>Une application sur mesure</h3><p>On la chiffre après avoir regardé le besoin avec vous.</p></div><span className="montant">sur devis</span></li>
          </ul>
          <p className="tarifs-note">Prix hors taxes. Un projet plus large est chiffré après l'audit.</p>
        </div>
      </section>

      {/* 8. contact: the form is filled in by the build (pre-rendered island, see build.js) */}
      <section className="contact" id="contact">
        <div className="wrap">
          <h2 className="h2">Dites-nous ce qui vous prend du temps</h2>
          <div className="w-full" data-ile="contact" data-action={contact} />
          <p className="relais">On vous répond sous deux jours ouvrés. Vous connaissez une entreprise qui se pose des questions sur l'IA&nbsp;? Envoyez-lui cette&nbsp;page.</p>
        </div>
      </section>
    </main>
  );
}
