import { Tete, Bloc, Liste, Voisins, Suite, Fin, lien } from './Offre.jsx';
import { Scene } from './Scene.jsx';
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
// From the landing (Accueil.jsx, #donnees, Tom, 6 December 2026: « encore une couche sur les données »): the three
// classes of documents, the rules followed, the teams shown what they may give to an online AI, an agent that only
// has the accesses its task needs, an AI installed at the company « qui vous appartient ». The scene of the two
// routes is the landing's (modeles-locaux): a confidential file goes to the AI in the company, another one is
// anonymised then leaves for an online AI.
// Tom, 7 December 2026: an agent only has the accesses its task needs, anonymised when it must work on real data
// without seeing it; the AI is chosen task by task from the sensitivity of the data (small dedicated models close to
// the data when the task allows it, a large model such as Opus 5.5 when the task needs it, with control over what
// leaves; European hosting possible).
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
      <Tete B={B} demande="donnees" bouton="Parlons de vos données" fil={page.fil} titre="Vos données et l'IA"
        intro={<>Certaines données peuvent aller sur une IA en ligne. D'autres doivent rester sur une IA installée chez vous. Nous vous disons&nbsp;lesquelles.</>}
        scene={{ nom: 'offre-donnees', poster: 'offre-donnees.webp' }} />

      {/* Tom, 4 December 2026: no single answer; the law named without legal detail (HDS: certified hosting for health data) */}
      <Bloc id="entreprise" nom="Votre entreprise" titre={<>La bonne IA dépend de votre&nbsp;entreprise</>}>
        <p>Tout dépend de ce que vous jugez confidentiel, de vos valeurs et de votre budget. Le RGPD s'applique à toutes les entreprises. Les données de santé doivent aller chez un hébergeur certifié HDS (hébergeur de données de&nbsp;santé).</p>
      </Bloc>

      {/* Gabriel, Base Alcoria: NDA from the start, the company's document classification followed */}
      <Bloc id="reperage" nom="Le repérage" fond titre={<>Avec vous, nous repérons ce qui est&nbsp;confidentiel</>}>
        <p>Nous signons un accord de confidentialité dès le départ. Pendant l'audit, puis pour chaque outil, nous repérons avec vous les dossiers confidentiels. Si vous avez déjà classé vos documents par niveau de confidentialité, nous suivons ce&nbsp;classement.</p>
        <Liste items={[
          ['Nous classons vos documents avec vous', <>Ce qui peut partir vers une IA en ligne, ce qui part anonymisé, et ce qui ne sort&nbsp;jamais.</>],
          ['Nous suivons vos règles', <>Les vôtres, et les textes qui s'appliquent à votre métier, comme le RGPD, HDS ou ISO&nbsp;27001.</>],
          ['Nous formons vos équipes', <>Pendant <a href={lien(B, pages, 'formation-ia/', 'formation')}>la formation</a>, chacun voit ce qu'il peut confier à une IA en&nbsp;ligne.</>],
          ["Un agent n'a que les accès utiles à sa tâche", <>Par exemple, <a href={lien(B, pages, 'agent-ia/', 'outils')}>un agent</a> lit les mails du support, sans pouvoir en supprimer ni ouvrir les&nbsp;autres.</>],
          ['Un accès anonymisé quand il le faut', <>Un agent doit parfois travailler sur vos vraies données sans les voir. Nous les anonymisons avant qu'il les&nbsp;lise.</>],
        ]} />
      </Bloc>

      {/* Tom, 4 December 2026: two rails; past facts from .claude/rules/copy.md rule 6 and sources §0 */}
      <Bloc id="chez-vous" nom="Chez vous" large titre={<>Vos dossiers confidentiels restent chez&nbsp;vous</>}>
        <p>Ces dossiers passent par une IA installée chez vous, qui vous appartient. Les autres peuvent être anonymisés, puis envoyés à une IA en&nbsp;ligne.</p>
        <div className="agent-anatomie" aria-hidden="true"><Scene B={B} nom="modeles-locaux" poster="modeles-locaux.webp" differe /></div>
        <p>Tom et Gabriel ont déjà installé des IA qui gardent les données dans l'entreprise. Ils ont aussi mis en place des outils qui anonymisent les documents avant leur&nbsp;envoi.</p>
      </Bloc>

      <Bloc id="choix" nom="Le choix de l'IA" fond titre={<>Nous choisissons l'IA tâche par&nbsp;tâche</>}>
        <p>Le choix dépend de la sensibilité des données de chaque tâche, et de la confidentialité que vous&nbsp;voulez.</p>
        <p>Quand la tâche le permet, nous préférons un petit modèle dédié, installé au plus près de vos&nbsp;données.</p>
        <p>Certaines tâches demandent un grand modèle, comme <Marque B={B} nom="claude">Claude</Marque> Opus&nbsp;5.5. Nous contrôlons alors ce qui part chez son&nbsp;fournisseur.</p>
        <p>Un grand modèle peut convenir à une tâche et rester exclu, parce que la donnée est sensible. Pour un devis sans donnée confidentielle, il peut valoir le&nbsp;coup.</p>
      </Bloc>

      {/* Tom, 4 December 2026 and Base Alcoria: Mistral, Claude and ChatGPT through AWS or Azure in Europe, training off.
          Public facts, checked 5 December 2026: Claude on Amazon Bedrock in EU regions (https://aws.amazon.com/about-aws/whats-new/2025/04/anthropics-claude-3-7-sonnet-amazon-bedrock-europe),
          OpenAI models on Azure with EU data zones (https://azure.microsoft.com/en-us/blog/enterprise-trust-in-azure-openai-service-strengthened-with-data-zones). */}
      <Bloc id="europe" nom="En Europe" titre={<>Les autres données passent par des IA hébergées en&nbsp;Europe</>}>
        <p>Nous pouvons utiliser <Marque B={B} nom="mistral">Mistral</Marque>, une IA française. Les modèles d'Anthropic (<Marque B={B} nom="claude">Claude</Marque>) et d'<Marque B={B} nom="openai">OpenAI</Marque> (ChatGPT) sont aussi hébergés en Europe, chez Amazon (<Marque B={B} nom="aws">AWS</Marque>) ou <Marque B={B} nom="microsoft">Microsoft</Marque>&nbsp;(<Marque B={B} nom="azure">Azure</Marque>).</p>
        <p>Nous choisissons une formule où vos données ne servent pas à entraîner&nbsp;l'IA.</p>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'outils-sur-mesure/', 'agent-ia/', 'formation-ia/']} />

      <Suite href={lien(B, pages, 'audit/', 'audit')}>D'abord, nous passons du temps avec vos&nbsp;équipes</Suite>

      <Fin B={B} demande="donnees" bouton="Parlons de vos données" titre={<>Vous vous demandez quelles données vous pouvez confier à une&nbsp;IA&nbsp;?</>} />
    </main>
  );
}
