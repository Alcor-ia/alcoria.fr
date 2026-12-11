import { Tete, Bloc, Animation, Voisins, Suite, Fin, lien } from './Offre.jsx';
import { Faq } from './Faq.jsx';
import { Marque } from './Marque.jsx';
import { FilmDonnees } from './FilmDonnees.jsx';

// No price: this page is part of the audit and of the custom tools.
// Public facts, checked 5 December 2026: Claude on Amazon Bedrock in EU regions (https://aws.amazon.com/about-aws/whats-new/2025/04/anthropics-claude-3-7-sonnet-amazon-bedrock-europe),
// OpenAI models on Azure with EU data zones (https://azure.microsoft.com/en-us/blog/enterprise-trust-in-azure-openai-service-strengthened-with-data-zones).
export const page = {
  chemin: 'donnees-ia/',
  titre: "Vos données confidentielles et l'IA",
  fil: 'Vos données',
  description: "Gouvernance des données et agents sécurisés : vos équipes utilisent les modèles d'IA les plus puissants, et ce qui est sensible reste sous votre contrôle.",
  brouillon: false,
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p p-donnees">
      <Tete B={B} demande="donnees" bouton="Parlons de vos données" fil={page.fil} titre={<>Vous gardez la main sur vos&nbsp;données</>}
        intro={<>Vos équipes utilisent les modèles d'IA les plus puissants, et ce qui est sensible reste sous votre contrôle. Aucun modèle ne s'entraîne sur vos&nbsp;données.</>}
        scene={{ nom: 'offre-donnees', poster: 'offre-donnees.webp' }} />

      <Bloc id="film" nom="Le film" fond titre={<>Dix réponses du support, sans qu'un nom de client&nbsp;sorte</>}>
        <p>Voici comment nous faisons travailler un modèle très puissant avec vos données, sans lui montrer ce qui est&nbsp;sensible.</p>
        <FilmDonnees B={B} />
      </Bloc>

      <Animation B={B} id="entreprise" nom="Vos règles" format="" titre={<>Vous décidez avec nous ce que chaque IA voit, et ce qui&nbsp;sort</>}
        scene={{ nom: 'modeles-locaux', poster: 'modeles-locaux.webp' }}>
        <p>Pendant l'audit, nous classons vos données avec vous, ou nous suivons votre classement s'il existe. Le rapport d'audit dit ce qui peut&nbsp;sortir.</p>
      </Animation>

      <Bloc id="questions" nom="Questions" large titre={<>Vos questions sur vos&nbsp;données</>}>
        <Faq colonnes questions={[
          { q: 'Signez-vous un accord de confidentialité ?', r: 'Oui, dès le départ.' },
          { q: 'Quelles règles s\'appliquent ?', r: <p>Le RGPD, et HDS pour les données de santé. ISO&nbsp;27001 si vous la&nbsp;suivez.</p> },
          { q: 'Que peut voir un agent ?', r: "Seulement ce dont sa tâche a besoin, anonymisé s'il le faut." },
          { q: 'Où sont hébergées les IA ?', r: <p>Chez vous pour ce qui ne sort pas. Sinon en Europe : <Marque B={B} nom="mistral">Mistral</Marque>, ou <Marque B={B} nom="claude">Claude</Marque> et <Marque B={B} nom="openai">ChatGPT</Marque> chez <Marque B={B} nom="aws">AWS</Marque> ou <Marque B={B} nom="azure">Azure</Marque>. Hors d'Europe, seulement des données courantes ou anonymisées, avec votre&nbsp;accord.</p> },
          { q: 'Vos équipes savent-elles quoi confier à une IA ?', r: <p>Pendant <a href={lien(B, pages, 'formation-ia/', 'formation')}>la formation</a>, chacun voit ce qu'il peut confier à une IA en&nbsp;ligne.</p> },
          { q: 'Avez-vous déjà installé une IA qui garde les données en interne ?', r: 'Oui, nous avons déjà déployé de tels modèles.' },
        ]} />
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'outils-sur-mesure/', 'agent-ia/', 'formation-ia/']} />

      <Suite href={lien(B, pages, 'audit/', 'audit')}>D'abord, nous passons du temps avec vos&nbsp;équipes</Suite>

      <Fin B={B} demande="donnees" bouton="Parlons de vos données" titre={<>Dites-nous quels dossiers ne doivent pas&nbsp;sortir</>} />
    </main>
  );
}
