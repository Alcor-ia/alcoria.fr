import { Tete, Bloc, Liens, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';

// Le suivi, page /suivi-ia/ (Tom, 5 décembre 2026 : « une page dédiée pour CHAQUE truc que l'on fait, avec des animations dédiées »).
// Faits, tous écrits par Tom ou Gabriel :
// - une des grandes propositions d'Alcoria ; l'IA bouge vite, ils suivent ce qui sort ; une newsletter chaque
//   mois (jamais « lettre ») ; un point fait pour l'entreprise sur ce que ces nouveautés changent à ce qui a été
//   mis en place ; petits ajustements compris ; reformer une équipe ou faire évoluer un outil = une proposition
//   (messages et commentaires de Tom, 4 et 5 décembre 2026 ; section suivi de l'accueil).
// - la newsletter : ce qui a changé dans l'IA, les skills utiles (Gabriel) ; le point : faut-il se former, que
//   peut-on ajouter aux outils en place (Tom) (Base Alcoria, « Suivi mensuel », 3 décembre 2026).
// - un skill = une tâche (un rapport, un devis) écrite pour que l'IA la refasse comme vous (Tom, 5 décembre 2026).
// - le suivi dit ce qui change en IA et surtout ce que ça change pour l'entreprise, jusqu'à d'autres formations ;
//   une frise donne l'exemple de plusieurs mois (Tom, 7 décembre 2026 : « et l'entreprise surtout, si ça implique
//   d'autres formations etc... Donne des exemples ici de suivi genre mois 1, mois 2 »).
// Consigne de Tom du 5 décembre 2026 : le contenu exact de la newsletter et du point n'est pas éprouvé. Donc ni
// rubriques, ni fréquence de rendez-vous, ni livrable, ni durée.
// Prix : site.config.json, offres.suivi (300 € HT par mois, prix d'exemple, comme l'accueil).
//
// QUESTION: (Tom) le suivi est-il ouvert à une entreprise qui n'a encore rien mis en place avec Alcoria, ou
//   seulement après une formation ou un outil ? La page laisse entendre la seconde réponse.
// QUESTION: (Gabriel) la grille garde une ligne « Suivi des skills, 300 € HT par mois, engagement 12 mois »
//   (offres.suivi-skills). L'engagement de 12 mois vaut-il pour ce suivi ? La page n'en parle pas.
//
// Brouillon : construite seulement avec --drafts, en noindex, hors du sitemap et de llms.txt. Tom ou Gabriel
// passent `brouillon` à false après relecture (CLAUDE.md, « Le contenu naît en brouillon »).
export const page = {
  chemin: 'suivi-ia/',
  titre: "Le suivi de l'IA chaque mois",
  fil: 'Le suivi',
  description: "Chaque mois, une newsletter sur les nouveautés de l'IA et un point sur ce qu'elles changent chez vous. Petits ajustements compris.",
  brouillon: true,
  offre: 'suivi',
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="suivi" bouton="Demander un suivi" fil={page.fil} titre={<>Le suivi de l'IA et de vos outils, chaque&nbsp;mois</>}
        intro={<>Chaque mois, nous vous disons ce qui a changé dans l'IA et ce que ça change dans votre&nbsp;entreprise.</>}
        scene={{ nom: 'offre-suivi', poster: 'offre-suivi.webp' }} />

      {/* newsletter: what changed in AI, useful skills (Gabriel) */}
      <Bloc id="newsletter" nom="La newsletter" titre={<>Une newsletter chaque&nbsp;mois</>}>
        <p>Elle fait le tour de ce qui a changé dans l'IA. Elle signale aussi les skills qui pourraient vous servir, ces tâches écrites pour que l'IA les refasse comme&nbsp;vous.</p>
      </Bloc>

      {/* the point made for the company: its tools, its way of working, training needed? (Tom, 3 and 7 December 2026) */}
      <Bloc id="point" nom="Le point" titre={<>Chaque mois, un point sur votre&nbsp;entreprise</>} fond>
        <p>Nous regardons ce que chaque nouveauté change chez vous, dans vos outils comme dans votre façon de&nbsp;travailler.</p>
        <p>Nous vous disons ce qu'il serait utile d'ajouter à vos outils, et si une équipe gagnerait à refaire une&nbsp;formation.</p>
      </Bloc>

      {/* small adjustments included, bigger change = a proposal (Tom, 4 and 5 December 2026) */}
      <Bloc id="ajustements" nom="Les ajustements" titre={<>Les petits ajustements sont compris dans le&nbsp;prix</>}>
        <p>Quand une nouveauté vaut une formation ou un nouvel outil, nous vous faisons une&nbsp;proposition.</p>
        <Liens liens={[
          [lien(B, pages, 'outils-sur-mesure/', 'outils'), 'Les outils sur mesure'],
          [lien(B, pages, 'formation-ia/', 'formation'), 'La formation de vos équipes'],
        ]} />
      </Bloc>

      {/* six months on the landing's imagined firm (Accueil.jsx, #exemple): what the firm does is invented and said so,
          each release is real and was read at its publisher on 7 December 2026. The line is drawn by js/frise.js.
          1. GPT-Live-1, OpenAI, 2026-09-10: one model listens and speaks at once, voice agents for phone calls
             (openai.com/index/introducing-gpt-live-1-in-the-api/).
          2. Claude Opus 5.5, Anthropic, 2026-09-22: in Anthropic's own test (an Excel model turned into an executive
             presentation) its presentation was easier to read than Opus 5's (anthropic.com/news/claude-opus-5-5).
             « Motion design » is only in third-party blogs: not written here.
          3. Voxtral 3, Mistral, 2026-10-20: transcription with speaker diarization, public preview
             (docs.mistral.ai/resources/release-note/2026-10-20-voxtral-3-audio-family-release). Open weights are
             not stated: nothing here says « en local ».
          4. GPT-6.2 Astra, OpenAI, 2026-11-17: API input and output prices 20 % lower than GPT-6 Astra
             (openai.com/index/introducing-gpt-6-2-astra-sol/).
          5. Grok Build, SpaceXSI, 2026-11-30: Cursor became the Grok Build desktop app, a coding app for developers
             (grok.com/news/cursor-is-now-grok-build).
          6. Gemini 4 Live Translate, Google, 2026-12-02: live speech translation in more than 70 languages, in the
             Google Translate app and Google Meet
             (blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/). */}
      <Bloc id="exemple" nom="Un exemple" titre={<>Six mois de suivi, sur un&nbsp;exemple</>} fond large>
        <p>Un cabinet de conseil d'une dizaine de personnes. Nous avions construit son éditeur de&nbsp;rapports.</p>
        <p className="exemple-note">C'est un exemple imaginé. Les nouveautés citées sont réelles, sorties entre septembre et décembre&nbsp;2026.</p>
        <ol className="frise">
          <li><h3>GPT‑Live‑1</h3><p className="frise-duree">Mois 1</p><p><Marque B={B} nom="openai">OpenAI</Marque> a sorti une voix qui écoute et parle en même temps. Nous avons proposé au cabinet de l'essayer pour son accueil&nbsp;téléphonique.</p></li>
          <li><h3>Claude Opus 5.5</h3><p className="frise-duree">Mois 2</p><p>Anthropic a sorti un nouveau <Marque B={B} nom="claude">Claude</Marque>, qui rend des présentations plus lisibles que le précédent. Nous avons montré aux consultants comment lui confier les&nbsp;leurs.</p></li>
          <li><h3>Voxtral 3</h3><p className="frise-duree">Mois 3</p><p><Marque B={B} nom="mistral">Mistral</Marque> a sorti des modèles qui transcrivent une réunion et notent qui parle. Nous les avons proposés pour les comptes rendus clients, avec une heure de&nbsp;formation.</p></li>
          <li><h3>GPT‑6.2 Astra</h3><p className="frise-duree">Mois 4</p><p><Marque B={B} nom="openai">OpenAI</Marque> a sorti un modèle 20&nbsp;% moins cher que le précédent. Nous l'avons essayé sur l'éditeur de rapports, puis branché dessus. Ce petit ajustement était&nbsp;compris.</p></li>
          <li><h3>Grok Build</h3><p className="frise-duree">Mois 5</p><p><Marque B={B} nom="cursor">Cursor</Marque>, un outil pour les développeurs, a pris ce nom. Le cabinet n'écrit pas de code. Nous n'avons rien&nbsp;changé.</p></li>
          <li><h3>Gemini 4 Live Translate</h3><p className="frise-duree">Mois 6</p><p>Google a sorti un modèle <Marque B={B} nom="gemini">Gemini</Marque> qui traduit une conversation en direct, dans plus de 70 langues. Nous avons proposé de l'essayer avec les clients&nbsp;étrangers.</p></li>
        </ol>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'agent-ia/', 'outils-sur-mesure/', 'formation-ia/']} />

      <Prix B={B} demande="suivi" lignes={[
        ['Le suivi', <>La newsletter, un point chaque mois sur vos outils et leurs petits&nbsp;ajustements.</>, 'suivi'],
      ]} />

      <Suite href={lien(B, pages, 'donnees-ia/', 'donnees')}>Nous décidons avec vous où vont vos&nbsp;données</Suite>

      <Fin B={B} demande="suivi" bouton="Demander un suivi" titre={<>Vous souhaitez un suivi de vos outils&nbsp;?</>} />
    </main>
  );
}
