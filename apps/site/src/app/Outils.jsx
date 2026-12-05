import { Tete, Bloc, Fin } from './Offre.jsx';

// Les outils sur mesure, page /outils-sur-mesure/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
export const page = {
  chemin: 'outils-sur-mesure/',
  titre: "Des outils d'IA sur mesure",
  fil: 'Les outils sur mesure',
  description: "À écrire.",
  brouillon: true,
  prix: { min: 1500 },
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} fil={page.fil} titre={page.fil} intro={page.description}
        scene={{ nom: 'offre-outils', poster: 'offre-outils.webp' }} />
      <Bloc titre="À écrire">
        <p>À écrire.</p>
      </Bloc>
      <Fin B={B} titre="Écrivez-nous" />
    </main>
  );
}
