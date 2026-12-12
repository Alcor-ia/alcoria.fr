import { Tete, Bloc, Voisins, Prix, Suite, Fin, lien } from './Offre.jsx';
import { Frise } from './Frise.jsx';
import { Faq } from './Faq.jsx';
import { NOUVEAUTES } from './commun.js';

// Facts (Tom, 7 and 9 December 2026; copy.md, rule 17): a report and a presentation made for the company, we
// propose and the manager decides; it starts after an audit; a training or an update may be included; the
// maintenance of a custom tool is apart. No sections of the report, no frequency of the presentation, no duration.
// Each release of the frise carries its source and date in commun.js (NOUVEAUTES), read at its publisher.
export const page = {
  chemin: 'suivi-ia/',
  titre: "Le rapport mensuel sur l'IA",
  fil: 'Le rapport mensuel',
  description: "Chaque mois, un rapport sur les nouveautés de l'IA et une présentation faite pour votre entreprise. Nous proposons, vous décidez.",
  brouillon: false,
  offre: 'suivi',
};

export function Page({ B, pages }) {
  return (
    <main id="top" className="audit-p p-suivi">
      <Tete B={B} demande="suivi" bouton="Demander le rapport mensuel" fil={page.fil} titre={<>Le rapport mensuel sur&nbsp;l'IA</>}
        intro={<>Chaque mois, nous suivons l'IA pour vous, et nous vous disons ce qu'elle change dans votre&nbsp;entreprise.</>}
        scene={{ nom: 'offre-suivi', poster: 'offre-suivi.webp' }} />

      <Bloc id="rapport" nom="Le rapport mensuel" titre={<>Ce que vous recevez chaque&nbsp;mois</>}>
        <p>Un rapport, et une présentation faite pour votre entreprise. Elle dit comment appliquer les nouveautés utiles chez vous, et ce que vous y gagneriez. Nous proposons, vous&nbsp;décidez.</p>
      </Bloc>

      <Bloc id="nouveautes" nom="Les nouveautés" inverse titre={<>Les nouveautés de ces derniers mois, et notre&nbsp;avis</>} dessous={<Frise B={B} etapes={NOUVEAUTES} />}>
        <p>Pour chacune, nous disons si elle sert un cabinet de conseil. Votre rapport ne garde que celles qui comptent pour&nbsp;vous.</p>
      </Bloc>

      <Bloc id="questions" nom="Vos questions" titre="Vos questions" fond>
        <Faq questions={[
          { q: 'Faut-il avoir déjà travaillé avec nous ?', r: <p>Il commence après <a href={lien(B, pages, 'audit/', 'audit')}>un état des lieux</a>, même si nous n'avons encore rien mis en place&nbsp;ensemble.</p> },
          { q: 'Une formation est-elle comprise ?', r: <p>Elle peut l'être, comme une mise à jour de vos outils, selon ce que nous&nbsp;convenons.</p> },
          { q: 'Et la maintenance de vos outils ?', r: <p>Elle n'est pas dans le rapport mensuel. Nous la faisons à un tarif à part, qui dépend de <a href={lien(B, pages, 'outils-sur-mesure/', 'outils')}>l'outil</a>.</p> },
        ]} />
      </Bloc>

      <Voisins B={B} pages={pages} vers={['audit/', 'agent-ia/', 'outils-sur-mesure/', 'formation-ia/']} />

      <Prix B={B} lignes={[
        ['Le rapport de suivi mensuel', null, 'suivi'],
      ]} />

      <Suite href={lien(B, pages, 'donnees-ia/', 'donnees')}>Nous décidons avec vous où vont vos&nbsp;données</Suite>

      <Fin B={B} demande="suivi" bouton="Demander le rapport mensuel" titre={<>Vous voulez savoir ce que l'IA change chez&nbsp;vous&nbsp;?</>} />
    </main>
  );
}
