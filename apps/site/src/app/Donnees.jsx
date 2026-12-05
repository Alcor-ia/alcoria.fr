import { Tete, Bloc, Fin } from './Offre.jsx';

// Vos données, page /donnees-ia/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
export const page = {
  chemin: 'donnees-ia/',
  titre: "Vos données et l'IA",
  fil: 'Vos données',
  description: "À écrire.",
  brouillon: true,
  
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} fil={page.fil} titre={page.fil} intro={page.description}
        scene={{ nom: 'offre-donnees', poster: 'offre-donnees.webp' }} />
      <Bloc titre="À écrire">
        <p>À écrire.</p>
      </Bloc>
      <Fin B={B} titre="Écrivez-nous" />
    </main>
  );
}
