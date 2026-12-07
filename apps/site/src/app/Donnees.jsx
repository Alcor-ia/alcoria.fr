import { Tete, Bloc, Liens, Voisins, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';

// Vos données, page /donnees-ia/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
// No price: this page is part of the audit and of the custom tools (mission of 5 December 2026).
// Facts (Tom, 4 December 2026, section wanted on the landing; Base Alcoria, 3 December 2026; .claude/rules/copy.md rule 6):
// no single answer, it depends on what the company deems confidential, the law (RGPD, HDS, ISO 27001), its values
// and its budget (Tom); NDA signed from the start and the company's document classification followed (Gabriel);
// confidential data on a local AI, the rest anonymised before leaving (Tom); Mistral, or Anthropic's and OpenAI's
// models through AWS or Azure in Europe, training on the company's data switched off (Tom). Done (past): models
// deployed that keep data in-house, anonymisation pipelines. What Alcoria will do at a client is kept open (Tom,
// 5 December 2026: future activities are hypotheses, do not freeze them).
// QUESTION: (Tom) l'IA « installée chez vous » tourne-t-elle seulement sur le serveur du client, ou aussi chez un
// hébergeur européen qu'Alcoria met en place (comme pour les outils sur mesure) ? La page dit « chez vous » pour l'instant.
export const page = {
  chemin: 'donnees-ia/',
  titre: "Vos données confidentielles et l'IA",
  fil: 'Vos données',
  description: "Ce qui est confidentiel reste sur une IA installée chez vous. Le reste part anonymisé, ou vers Mistral, Claude et ChatGPT hébergés en Europe.",
  brouillon: true,
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} bouton="Parlons de vos données" fil={page.fil} titre="Vos données et l'IA"
        intro={<>Certaines données peuvent aller sur une IA en ligne. D'autres doivent rester sur une IA installée chez vous. Nous vous disons&nbsp;lesquelles.</>}
        scene={{ nom: 'offre-donnees', poster: 'offre-donnees.webp' }} />

      {/* Tom, 4 December 2026: no single answer; the law named without legal detail (HDS: certified hosting for health data) */}
      <Bloc id="entreprise" nom="Votre entreprise" titre={<>La bonne IA dépend de votre&nbsp;entreprise</>}>
        <p>Tout dépend de ce que vous jugez confidentiel, de vos valeurs et de votre budget. Le RGPD s'applique à toutes les entreprises. Les données de santé doivent aller chez un hébergeur certifié HDS (hébergeur de données de&nbsp;santé).</p>
      </Bloc>

      {/* Gabriel, Base Alcoria: NDA from the start, the company's document classification followed */}
      <Bloc id="reperage" nom="Le repérage" fond titre={<>Avec vous, nous repérons ce qui est&nbsp;confidentiel</>}>
        <p>Nous signons un accord de confidentialité dès le départ. Pendant l'audit, puis pour chaque outil, nous repérons avec vous les dossiers confidentiels. Si vous avez déjà classé vos documents par niveau de confidentialité, nous suivons ce&nbsp;classement.</p>
        <Liens liens={[
          [lien(B, pages, 'audit/', 'audit'), "L'audit"],
          [lien(B, pages, 'outils-sur-mesure/', 'outils'), 'Les outils sur mesure'],
        ]} />
      </Bloc>

      {/* Tom, 4 December 2026: two rails; past facts from .claude/rules/copy.md rule 6 and sources §0 */}
      <Bloc id="chez-vous" nom="Chez vous" titre={<>Vos dossiers confidentiels restent chez&nbsp;vous</>}>
        <p>Ces dossiers passent par une IA installée chez vous. Les autres peuvent être anonymisés, puis envoyés à une IA en&nbsp;ligne.</p>
        <p>Tom et Gabriel ont déjà installé des IA qui gardent les données dans l'entreprise. Ils ont aussi mis en place des outils qui anonymisent les documents avant leur&nbsp;envoi.</p>
      </Bloc>

      {/* Tom, 4 December 2026 and Base Alcoria: Mistral, Claude and ChatGPT through AWS or Azure in Europe, training off.
          Public facts, checked 5 December 2026: Claude on Amazon Bedrock in EU regions (https://aws.amazon.com/about-aws/whats-new/2025/04/anthropics-claude-3-7-sonnet-amazon-bedrock-europe),
          OpenAI models on Azure with EU data zones (https://azure.microsoft.com/en-us/blog/enterprise-trust-in-azure-openai-service-strengthened-with-data-zones). */}
      <Bloc id="europe" nom="En Europe" titre={<>Les autres données passent par des IA hébergées en&nbsp;Europe</>} fond>
        <p>Nous pouvons utiliser <Marque B={B} nom="mistral">Mistral</Marque>, une IA française. Les modèles d'Anthropic (<Marque B={B} nom="claude">Claude</Marque>) et d'<Marque B={B} nom="openai">OpenAI</Marque> (ChatGPT) sont aussi hébergés en Europe, chez Amazon (AWS) ou Microsoft&nbsp;(<Marque B={B} nom="azure">Azure</Marque>).</p>
        <p>Nous choisissons une formule où vos données ne servent pas à entraîner&nbsp;l'IA.</p>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'outils-sur-mesure/', 'agent-ia/', 'formation-ia/', 'ia-pour/']} />

      <Suite href={lien(B, pages, 'audit/', 'audit')}>D'abord, nous passons du temps avec vos&nbsp;équipes</Suite>

      <Fin B={B} bouton="Posez votre question" titre={<>Vous vous demandez quelles données vous pouvez confier à une&nbsp;IA&nbsp;?</>} />
    </main>
  );
}
