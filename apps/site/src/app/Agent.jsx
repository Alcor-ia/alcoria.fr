import { Button } from './ui/button.jsx';
import { Scene } from './Scene.jsx';

// « Un agent au quotidien », page /agent-ia/ (demandée par Tom le 5 décembre 2026).
// Faits : le message de Tom du 5 décembre 2026 (« automatiser des tâches complexes : trier et répondre au
// support, la gestion des commandes, des fournisseurs, la prospection, le marketing ; pas redévelopper des
// outils, juste un agent branché aux bons endroits » ; l'agent tourne chez le client ou chez un hébergeur
// cloud européen qu'Alcoria met en place), la Base Alcoria (comment Tom apprend une tâche à un agent :
// accès, tâche écrite comme il la fait, exemples, corrections jusqu'au bon résultat, validation humaine à
// chaque étape ; un outil testé presque le jour même) et ses commentaires sur l'accueil (n° 9 et 20 : l'IA
// exécute, l'humain supervise, juge et porte la responsabilité). Prix : celui de l'accueil, à valider par Gabriel.
//
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
//
// QUESTION: (Tom) que fait l'agent, concrètement, dans les commandes, les fournisseurs, la prospection et le
//   marketing ? Un exemple de tâche par ligne rendrait la liste plus parlante.
// QUESTION: (Tom) certaines tâches peuvent-elles tourner sans validation humaine, ou la personne valide-t-elle tout ?
// QUESTION: (Tom) « vous le testez presque le jour même » (Base Alcoria, outils sur mesure) vaut-il aussi pour un agent ?
export const page = {
  chemin: 'agent-ia/',
  titre: 'Un agent au quotidien, branché sur vos logiciels',
  description: "Un agent d'IA trie et répond au support, gère commandes et fournisseurs, prospecte. Il travaille dans vos logiciels, vous validez.",
  brouillon: false,
};

export function Agent({ B }) {
  return (
    <main id="top" className="agent-p">
      <section className="agent-p-tete">
        <div className="wrap">
          <h1>Un agent au&nbsp;quotidien</h1>
          <p className="grand agent-p-sous">Un agent d'IA fait des tâches complexes dans les logiciels que vous utilisez&nbsp;déjà.</p>
          <p><Button asChild><a href={`${B}#contact`}>Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button></p>
        </div>
        <div className="wrap">
          <div className="agent-p-scene" aria-hidden="true">
            <Scene B={B} nom="agent-logiciels" poster="agent-logiciels.webp" dpr="1.5" />
          </div>
        </div>
      </section>

      <section className="agent-p-bloc">
        <div className="wrap agent-p-grille">
          <h2 className="agent-p-h2">Ce que vous pouvez lui&nbsp;confier</h2>
          <div className="agent-p-corps">
            <ul className="agent-p-liste">
              <li>Trier les demandes du support et y&nbsp;répondre.</li>
              <li>Gérer les commandes et les&nbsp;fournisseurs.</li>
              <li>Prospecter.</li>
              <li>Automatiser des tâches de&nbsp;marketing.</li>
            </ul>
            <p>Une tâche faite dans un logiciel, ou recopiée d'un outil à l'autre, peut lui revenir. <a href={`${B}audit/`}>L'audit</a> vous dit&nbsp;lesquelles.</p>
          </div>
        </div>
      </section>

      <section className="agent-p-bloc">
        <div className="wrap agent-p-grille">
          <h2 className="agent-p-h2">Il se branche sur vos&nbsp;logiciels</h2>
          <div className="agent-p-corps">
            <p className="grand">L'agent travaille dans les logiciels où la tâche se fait aujourd'hui. Vous les gardez tels qu'ils&nbsp;sont.</p>
            <p>Il tourne sur votre serveur, ou chez un hébergeur cloud européen qu'on met en place pour&nbsp;vous.</p>
            <p>Avant de le brancher, on regarde avec vous <a href={`${B}#donnees`}>ce qui est confidentiel</a>.</p>
          </div>
        </div>
      </section>

      <section className="agent-p-bloc">
        <div className="wrap agent-p-grille">
          <h2 className="agent-p-h2">Comment on le met en&nbsp;place</h2>
          <ol className="agent-p-liste agent-p-etapes">
            <li>On regarde travailler la personne qui fait la tâche&nbsp;aujourd'hui.</li>
            <li>On écrit la tâche comme elle la fait, avec des exemples pris chez&nbsp;vous.</li>
            <li>On donne à l'agent l'accès aux logiciels dont il a&nbsp;besoin.</li>
            <li>Vous le testez presque le jour même, sur de vrais cas. On le corrige jusqu'à ce que le résultat soit&nbsp;bon.</li>
          </ol>
        </div>
      </section>

      <section className="agent-p-bloc">
        <div className="wrap agent-p-grille">
          <h2 className="agent-p-h2">Vous validez ce qu'il&nbsp;prépare</h2>
          <div className="agent-p-corps">
            <p className="grand">L'agent fait le travail d'exécution. La personne qui le supervise juge son travail et en&nbsp;répond.</p>
            <p>Il peut attendre son accord à chaque étape, par exemple avant d'envoyer une réponse à un&nbsp;client.</p>
          </div>
        </div>
      </section>

      {/* QUESTION: (Gabriel) que comprend le prix mensuel (mise en place, hébergement, ajustements) ? Y a-t-il des frais
          de départ ? Rien n'est écrit tant qu'il n'a pas répondu. Le prix vient de l'accueil (#prix), à valider par Gabriel. */}
      <section className="agent-p-bloc agent-p-prix">
        <div className="wrap agent-p-grille">
          <h2 className="agent-p-h2">Le prix</h2>
          <div className="agent-p-corps">
            <p className="agent-p-montant"><small>à partir de </small>390&nbsp;€<small> HT par mois</small></p>
            <p><a href={`${B}#prix`}>Tous nos prix</a></p>
          </div>
        </div>
      </section>

      <section className="agent-p-fin">
        <div className="wrap">
          <h2 className="h2">Quelle tâche voulez-vous lui&nbsp;confier&nbsp;?</h2>
          <p><Button asChild><a href={`${B}#contact`}>Écrire à Tom et Gabriel <span className="fl" aria-hidden="true">→</span></a></Button></p>
        </div>
      </section>
    </main>
  );
}
