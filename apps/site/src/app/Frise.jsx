import { Logo } from './Logos.jsx';

// A path told as steps along one gold line, drawn by the scroll (js/frise.js). Styles: .frise in style.css.
// etapes: [{ id, titre, texte, lien, logos, duree }] (the format of commun.js).
//   lien: an address from the root of the site ('audit/'), an anchor ('#audit') or a full URL.
//   logos: ids of public/logos/. duree: a short mark above the line (« Mois 1 »).
// On a computer the steps run in rows of three, read from left to right; courte: one row of `colonnes` steps.
// On a phone the steps stack (pile); pile={false}: one row that the scroll moves sideways while it stays pinned.
// sortie: { lien, texte }, the line ends on an arrow and a link to another page.
// branche: { de, titre, etapes, sortie }, another way that leaves the step whose id is `de`.
// boucle: { de, vers }, the line comes back from the step `de` to the earlier step `vers`.
// With a branch or a loop the path reads from top to bottom on every screen. On a computer the branch is a row
// under its step: its line leaves to the right and its steps hang from it, side by side.

const adresse = (B, lien) => (/^(#|\/|[a-z]+:)/.test(lien) ? lien : `${B}${lien}`);

function Etape({ B, e, T }) {
  return (
    <li data-etape={e.id}>
      <T>{e.lien ? <a href={adresse(B, e.lien)}>{e.titre}<span aria-hidden="true">&nbsp;→</span></a> : e.titre}</T>
      {e.duree && <p className="frise-duree">{e.duree}</p>}
      {e.texte && <p>{e.texte}</p>}
      {e.logos?.length > 0 && <p className="frise-logos">{e.logos.map(id => <Logo B={B} key={id} id={id} />)}</p>}
    </li>
  );
}

const Sortie = ({ B, sortie }) => (
  <li className="frise-sortie"><a href={adresse(B, sortie.lien)}>{sortie.texte}<span aria-hidden="true">&nbsp;→</span></a></li>
);

export function Frise({ B = '', etapes, courte, colonnes = 3, pile = true, sortie, branche, boucle, className }) {
  const rang = id => {
    const i = etapes.findIndex(e => e.id === id);
    if (i < 0) throw new Error(`frise : étape inconnue « ${id} »`);
    return i;
  };
  const arbre = Boolean(branche || boucle);
  const de = branche ? rang(branche.de) : -1;
  const classes = ['frise', courte && 'frise-courte', courte && colonnes === 4 && 'frise-quatre', courte && colonnes === 5 && 'frise-cinq',
    pile && !arbre && 'frise-pile', arbre && 'frise-arbre', branche && 'frise-fourche', boucle && 'frise-retour', className].filter(Boolean).join(' ');
  if (boucle && rang(boucle.vers) >= rang(boucle.de)) throw new Error('frise : la boucle revient vers une étape antérieure');
  return (
    <ol className={classes} data-boucle={boucle ? `${rang(boucle.de)} ${rang(boucle.vers)}` : undefined}>
      {etapes.map((e, i) => [
        <Etape key={e.id || i} B={B} e={e} T="h3" />,
        i === de && (
          <li key="branche" className={`frise-branche${branche.etapes.length === 1 && !branche.sortie ? ' frise-branche-seule' : ''}`} data-de={de}>
            {branche.titre && <h3 className="frise-branche-titre">{branche.titre}</h3>}
            <ol className="frise-rameau" style={{ '--pas': branche.etapes.length }}>
              {branche.etapes.map((e, k) => <Etape key={e.id || k} B={B} e={e} T="h4" />)}
              {branche.sortie && <Sortie B={B} sortie={branche.sortie} />}
            </ol>
          </li>
        ),
      ])}
      {sortie && <Sortie B={B} sortie={sortie} />}
    </ol>
  );
}
