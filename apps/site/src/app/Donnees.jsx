import { Tete, Bloc, Animation, Voisins, Suite, Fin, lien } from './Offre.jsx';
import { Faq } from './Faq.jsx';
import { Marque } from './Marque.jsx';
import schema from '../../public/schema-donnees/donnees.json';

// No price: this page is part of the audit and of the custom tools.
// Public facts, checked 5 December 2026: Claude on Amazon Bedrock in EU regions (https://aws.amazon.com/about-aws/whats-new/2025/04/anthropics-claude-3-7-sonnet-amazon-bedrock-europe),
// OpenAI models on Azure with EU data zones (https://azure.microsoft.com/en-us/blog/enterprise-trust-in-azure-openai-service-strengthened-with-data-zones).
export const page = {
  chemin: 'donnees-ia/',
  titre: "Vos données confidentielles et l'IA",
  fil: 'Vos données',
  description: "Gouvernance des données et agents sécurisés : le sensible reste sur une IA installée chez vous ou part anonymisé, le reste va vers des modèles hébergés en Europe.",
  brouillon: false,
};

/** what the page shows before public/schema-donnees/schema.js draws the diagram, and to a reader without JavaScript */
const SchemaTexte = () => (
  <figure className="sd-fig p-donnees-attente" aria-label={schema.titre}>
    <ul>{schema.noeuds.map(n => <li key={n.id}><b>{n.nom}</b> : {n.texte[0].toLowerCase() + n.texte.slice(1)}.</li>)}</ul>
    {schema.trajets.map(t => <div key={t.id}><p>{t.nom}</p><ol>{t.etapes.map((e, i) => <li key={i}>{e.texte}</li>)}</ol></div>)}
  </figure>
);

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p p-donnees">
      <Tete B={B} demande="donnees" bouton="Parlons de vos données" fil={page.fil} titre={<>Vous gardez la main sur vos&nbsp;données</>}
        intro={<>Nous mettons en place la gouvernance de vos données&nbsp;: qui accède à quoi, et ce qui peut sortir de chez vous. Vos données n'entraînent aucun&nbsp;modèle.</>}
        scene={{ nom: 'offre-donnees', poster: 'offre-donnees.webp' }} />

      <Animation B={B} id="entreprise" nom="Vos règles" format="" titre={<>Une partie des règles est fixée, le reste vous&nbsp;appartient</>}
        scene={{ nom: 'modeles-locaux', poster: 'modeles-locaux.webp' }}>
        <p>La loi impose le RGPD, et HDS pour la santé. ISO&nbsp;27001 s'y ajoute si vous la suivez. Le reste dépend de la sensibilité de chaque donnée et du contrôle que vous&nbsp;voulez.</p>
      </Animation>

      <Bloc id="schema" nom="Le schéma" fond large titre={<>Chaque tâche va à l'IA qui lui&nbsp;convient</>}>
        <link rel="stylesheet" href={`${B}schema-donnees/schema.css`} />
        <div className="sd" data-schema-donnees><SchemaTexte /></div>
        <script type="module" src={`${B}schema-donnees/schema.js`}></script>
      </Bloc>

      <Bloc id="questions" nom="Questions" large titre={<>Vos questions sur vos&nbsp;données</>}>
        <Faq colonnes questions={[
          { q: 'Signez-vous un accord de confidentialité ?', r: 'Oui, dès le départ.' },
          { q: 'Qui décide de ce qui est sensible ?', r: "Nous suivons votre classement s'il existe. Sinon, nous le faisons avec vous pendant l'audit." },
          { q: 'Que peut voir un agent ?', r: "Seulement ce dont sa tâche a besoin, anonymisé s'il le faut." },
          { q: 'Où sont hébergées les IA ?', r: <p>Chez vous pour ce qui ne sort pas. Sinon en Europe : <Marque B={B} nom="mistral">Mistral</Marque>, ou <Marque B={B} nom="claude">Claude</Marque> et <Marque B={B} nom="openai">ChatGPT</Marque> chez <Marque B={B} nom="aws">AWS</Marque> ou <Marque B={B} nom="azure">Azure</Marque>. Hors d'Europe, seulement des données courantes ou anonymisées, avec votre&nbsp;accord.</p> },
          { q: 'Vos équipes savent-elles quoi confier à une IA ?', r: <p>Pendant <a href={lien(B, pages, 'formation-ia/', 'formation')}>la formation</a>, chacun voit ce qu'il peut confier à une IA en&nbsp;ligne.</p> },
          { q: "L'avez-vous déjà fait ?", r: "Oui. Nous avons déjà déployé des modèles qui gardent les données en interne." },
        ]} />
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'outils-sur-mesure/', 'agent-ia/', 'formation-ia/']} />

      <Suite href={lien(B, pages, 'audit/', 'audit')}>D'abord, nous passons du temps avec vos&nbsp;équipes</Suite>

      <Fin B={B} demande="donnees" bouton="Parlons de vos données" titre={<>Vous vous demandez quelles données vous pouvez confier à une&nbsp;IA&nbsp;?</>} />
    </main>
  );
}
