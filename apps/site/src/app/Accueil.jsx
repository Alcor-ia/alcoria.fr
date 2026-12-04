import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';

export function Accueil({ B, contact }) {
  return (
    <main id="top">
      {/* 1. hero: scrolling down dives into the star of the symbol and comes out in the light (next section) */}
      <div className="plonge" data-plonge="">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <h1>On regarde avec vous où l'IA peut vous faire gagner du&nbsp;temps</h1>
              <p className="sous">Conseil et formation IA, près d'Avignon.</p>
              <p><Button asChild><a href="#contact">Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button></p>
            </div>
            <div className="hero-sym" aria-hidden="true">
              <Scene B={B} nom="fusion-or" poster="fusion-or.webp" plein dpr="2" zoom="1.75" />
            </div>
          </div>
          <div className="plonge-voile" aria-hidden="true" />
        </section>
      </div>

      {/* 2. who it is for */}
      <section className="pourqui">
        <div className="wrap">
          <div className="deux">
            <p className="fort">Vos journées passent à écrire des dossiers et des&nbsp;rapports.</p>
            <p className="fort">Vous travaillez de vos mains, et le soir il reste les devis et les&nbsp;factures.</p>
          </div>
        </div>
      </section>

      {/* 3. the audit */}
      <section className="audit" id="audit">
        <div className="audit-grid">
          <div className="audit-txt">
            <h2 className="h2">Pour l'audit, on vient chez&nbsp;vous</h2>
            <p className="grand">On regarde vos équipes travailler, et chacun nous raconte sa&nbsp;journée.</p>
            <p>Ensuite, on vous remet un document qui dit quoi confier à l'IA, et dans quel ordre.</p>
          </div>
          <div className="audit-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-audit" poster="marque-conseil-audit.jpg" dpr="1.5" />
          </div>
        </div>
      </section>

      {/* 4. the other services */}
      <section className="presta" id="prestations">
        <div className="presta-grid">
          <div className="presta-sym" aria-hidden="true">
            <Scene B={B} nom="marque-conseil-formation" poster="marque-conseil-formation.webp" dpr="1.5" />
          </div>
          <div className="presta-txt">
            <h2 className="h2">Avant ou après l'audit</h2>
            <ol className="liste">
              <li><div><h3>Une formation.</h3><p>On vous montre d'abord comment l'IA fonctionne et où elle se trompe. Puis chacun mène une de ses tâches au bout, sur Claude, Claude&nbsp;Code ou Vibe, l'assistant de&nbsp;Mistral.</p></div></li>
              <li><div><h3>Un outil.</h3><p>On le fabrique avec vous, à partir de vos propres dossiers. Vous l'essayez presque le jour&nbsp;même.</p></div></li>
              <li><div><h3>Un suivi.</h3><p>Chaque mois, on vous dit ce qui change dans l'IA pour votre métier. Si une nouveauté le vaut, on met vos outils à&nbsp;jour.</p></div></li>
            </ol>
          </div>
        </div>
      </section>

      {/* 5. what stays afterwards */}
      <section className="nous" id="apres">
        <div className="wrap">
          <h2 className="h2">À la fin, votre équipe se passe de&nbsp;nous</h2>
          <div className="nous-txt">
            <p className="fort">On reste jusqu'à ce que chacun sache se servir de ses outils. L'IA prépare, et quelqu'un de chez vous relit avant que ça&nbsp;parte.</p>
            <p>Tom et Gabriel ont formé plus de 100 personnes chez un éditeur de logiciels de santé. Ils y ont mis en production des applications d'IA, sur des modèles qui gardent les données en&nbsp;interne. Si vos dossiers ne doivent pas sortir, on fait pareil chez&nbsp;vous.</p>
          </div>
        </div>
      </section>

      {/* 6. prices (Gabriel's grid, December 2026; skills, suivi and assistant updated 3 December 2026) */}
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

      {/* 7. contact: the form is filled in by the build (pre-rendered island, see build.js) */}
      <section className="contact" id="contact">
        <div className="wrap">
          <h2 className="h2">Dites-nous ce qui vous prend du temps</h2>
          <div className="w-full" data-ile="contact" data-action={contact} />
        </div>
      </section>
    </main>
  );
}
