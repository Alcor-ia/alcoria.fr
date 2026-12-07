import { Tete, Bloc, Liens, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Marque } from './Marque.jsx';

// Le suivi, page /suivi-ia/. Brouillon : construite seulement avec --drafts, en noindex.
// Faits, tous de Tom ou de Gabriel :
// - le suivi est le suivi des nouveautés de l'IA : une newsletter chaque mois (jamais « lettre »), ce qui a changé
//   et les skills utiles (Gabriel) ; ce qui se vend est une présentation faite sur mesure pour l'entreprise : elle
//   liste les nouveautés, comment les appliquer dans l'entreprise, et ce qu'elle gagnerait à les appliquer ou à y
//   former ses salariés ; Alcoria propose, le dirigeant décide ; selon ce qui est convenu, une formation ou une
//   mise à jour peut être comprise dans le prix (Tom, 7 décembre 2026) ;
// - le suivi est ouvert à une entreprise qui n'a rien mis en place avec Alcoria, mais après un audit : il faut
//   l'audit pour comprendre ce qui peut être mis en place (Tom, 7 décembre 2026) ;
// - la maintenance d'un outil sur mesure n'est pas le suivi : Alcoria la fait à part (copy.md, règle 17) ;
// - « une heure de formation » reste un exemple (Tom, 7 décembre 2026) ; la frise donne l'exemple de plusieurs mois.
// Ni rubriques de la newsletter, ni fréquence de la présentation, ni durée : rien de cela n'est éprouvé.
export const page = {
  chemin: 'suivi-ia/',
  titre: "Le suivi de l'IA chaque mois",
  fil: 'Le suivi',
  description: "Une newsletter chaque mois sur les nouveautés de l'IA, et une présentation faite pour votre entreprise : comment les appliquer chez vous. Vous décidez.",
  brouillon: true,
  offre: 'suivi',
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p">
      <Tete B={B} demande="suivi" bouton="Demander un suivi" fil={page.fil} titre={<>Le suivi des nouveautés de l'IA, chaque&nbsp;mois</>}
        intro={<>Nous suivons ce qui sort dans l'IA. Quand une nouveauté compte pour votre entreprise, nous vous le&nbsp;disons.</>}
        scene={{ nom: 'offre-suivi', poster: 'offre-suivi.webp' }} />

      {/* newsletter: what changed in AI, useful skills (Gabriel) */}
      <Bloc id="newsletter" nom="La newsletter" titre={<>Une newsletter chaque&nbsp;mois</>}>
        <p>Elle fait le tour de ce qui a changé dans l'IA. Elle signale aussi les skills qui pourraient vous servir, ces tâches écrites pour que l'IA les refasse comme&nbsp;vous.</p>
      </Bloc>

      <Bloc id="point" nom="Votre présentation" titre={<>Une présentation faite pour votre&nbsp;entreprise</>} fond>
        <p>Nous préparons une présentation sur mesure pour votre entreprise. Elle liste les nouveautés de l'IA et la façon de les appliquer chez&nbsp;vous.</p>
        <p>Elle dit aussi ce que vous gagneriez à les appliquer, ou à y former vos salariés. Par exemple, avec une heure de formation sur un nouveau&nbsp;modèle.</p>
        <p>Ce sont des propositions. La décision vous&nbsp;revient.</p>
      </Bloc>

      <Bloc id="compris" nom="Ce qui est compris" titre={<>Ce que comprend le&nbsp;suivi</>}>
        <p>Le suivi comprend la newsletter et cette présentation. Selon ce que nous avons convenu, une formation ou une mise à jour peut être comprise dans son&nbsp;prix.</p>
        <p>La maintenance de vos <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>outils sur mesure</a> ne fait pas partie du suivi. Nous l'assurons à&nbsp;part.</p>
        <p>Vous pouvez prendre le suivi sans avoir rien mis en place avec nous. Nous commençons alors par <a href={lien(B, pages, 'audit/', 'audit')}>un audit</a>, pour comprendre ce qui peut l'être chez&nbsp;vous.</p>
        <Liens liens={[
          [lien(B, pages, 'audit/', 'audit'), "L'audit, avant le suivi"],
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
          <li><h3>GPT‑6.2 Astra</h3><p className="frise-duree">Mois 4</p><p><Marque B={B} nom="openai">OpenAI</Marque> a sorti un modèle 20&nbsp;% moins cher que le précédent. Nous avons proposé de le brancher sur l'éditeur de rapports. Le dirigeant a&nbsp;accepté.</p></li>
          <li><h3>Grok Build</h3><p className="frise-duree">Mois 5</p><p><Marque B={B} nom="cursor">Cursor</Marque>, un outil pour les développeurs, a pris ce nom. Le cabinet n'écrit pas de code. Nous n'avons rien&nbsp;changé.</p></li>
          <li><h3>Gemini 4 Live Translate</h3><p className="frise-duree">Mois 6</p><p><Marque B={B} nom="google">Google</Marque> a sorti un modèle <Marque B={B} nom="gemini">Gemini</Marque> qui traduit une conversation en direct, dans plus de 70 langues. Nous avons proposé de l'essayer avec les clients&nbsp;étrangers.</p></li>
        </ol>
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'agent-ia/', 'outils-sur-mesure/', 'formation-ia/']} />

      <Prix B={B} demande="suivi" lignes={[
        ['Le suivi', <>La newsletter chaque mois, et une présentation faite pour votre&nbsp;entreprise.</>, 'suivi'],
      ]} />

      <Suite href={lien(B, pages, 'donnees-ia/', 'donnees')}>Nous décidons avec vous où vont vos&nbsp;données</Suite>

      <Fin B={B} demande="suivi" bouton="Demander un suivi" titre={<>Vous voulez savoir ce qui change dans l'IA&nbsp;?</>} />
    </main>
  );
}
