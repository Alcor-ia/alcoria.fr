import { Logo } from './Logos.jsx';

// A path told as steps along one gold line, drawn by the scroll (js/frise.js). Styles: .frise in style.css.
// etapes: [{ id, titre, texte, lien, logos, duree }] (the format of commun.js).
//   lien: an address from the root of the site ('audit/'), an anchor ('#audit') or a full URL.
//   logos: ids of public/logos/. duree: a short mark above the line (« Mois 1 »).
//   sous: [{ nom, lien }], the smaller steps a step gathers, listed under its text.
// On a computer the steps run in rows of three, read from left to right; courte: one row of `colonnes` steps.
// On a phone the steps stack (pile); pile={false}: one row that the scroll moves sideways while it stays pinned.
// sortie: { lien, texte }, the line ends on an arrow and a link to another page.
// fourche: { de, voie, branches: [{ titre, texte, etapes, sortie }] }, a choice made at the step whose id is `de`:
//   the line forks there, one arm per way. The first arm carries the steps that follow `de`, under the title
//   `voie`; each branch has its own arm, under its `titre`, with an optional line of `texte`, its steps and its way
//   out. Side by side on a computer, one under the other on a phone.
// boucle: { de, vers }, the line comes back from the step `de` to the earlier step `vers`.
// With a fork or a loop the path reads from top to bottom on every screen, each text under its title.
// A step with `lienTexte` keeps a plain title and carries its link on a line of its own.
// The logos of a step stand on the left of its text.

const adresse = (B, lien) => (/^(#|\/|[a-z]+:)/.test(lien) ? lien : `${B}${lien}`);

function Etape({ B, e, T }) {
  const logos = e.logos?.length > 0;
  return (
    <li data-etape={e.id} className={logos ? 'frise-illustree' : undefined}>
      <T>{e.lien && !e.lienTexte ? <a href={adresse(B, e.lien)}>{e.titre}<span aria-hidden="true">&nbsp;→</span></a> : e.titre}</T>
      {e.duree && <p className="frise-duree">{e.duree}</p>}
      {logos && <p className="frise-logos" data-nb={e.logos.length}>{e.logos.map(id => <Logo B={B} key={id} id={id} />)}</p>}
      {e.texte && <p>{e.texte}</p>}
      {e.sous && <ul className="frise-sous">{e.sous.map(x => <li key={x.nom}>{x.lien ? <a href={adresse(B, x.lien)}>{x.nom}</a> : x.nom}</li>)}</ul>}
      {e.lienTexte && <p className="frise-lien"><a href={adresse(B, e.lien)}>{e.lienTexte}<span aria-hidden="true">&nbsp;→</span></a></p>}
    </li>
  );
}

const Sortie = ({ B, sortie }) => (
  <li className="frise-sortie"><a href={adresse(B, sortie.lien)}>{sortie.texte}<span aria-hidden="true">&nbsp;→</span></a></li>
);

export function Frise({ B = '', etapes, courte, colonnes = 3, pile = true, sortie, fourche, boucle, className }) {
  const rang = id => {
    const i = etapes.findIndex(e => e.id === id);
    if (i < 0) throw new Error(`frise : étape inconnue « ${id} »`);
    return i;
  };
  const arbre = Boolean(fourche || boucle);
  const de = fourche ? rang(fourche.de) : -1;
  const avant = fourche ? etapes.slice(0, de + 1) : etapes, apres = fourche ? etapes.slice(de + 1) : [];
  const voies = fourche ? fourche.branches.length + (apres.length ? 1 : 0) : 0;
  if (fourche && fourche.branches.some(b => !b.titre)) throw new Error('frise : chaque branche porte un titre');
  const classes = ['frise', courte && 'frise-courte', courte && colonnes === 4 && 'frise-quatre', courte && colonnes === 5 && 'frise-cinq',
    pile && !arbre && 'frise-pile', arbre && 'frise-arbre', fourche && 'frise-fourche', voies > 2 && 'frise-trident', boucle && 'frise-retour', className].filter(Boolean).join(' ');
  if (boucle && rang(boucle.vers) >= rang(boucle.de)) throw new Error('frise : la boucle revient vers une étape antérieure');
  return (
    <ol className={classes} data-boucle={boucle ? `${rang(boucle.de)} ${rang(boucle.vers)}` : undefined} style={voies > 2 ? { '--voies': voies } : undefined}>
      {avant.map((e, i) => <Etape key={e.id || i} B={B} e={e} T="h3" />)}
      {fourche && (
        <li className="frise-voies">
          {apres.length > 0 && (
            <div className="frise-voie">
              {fourche.voie && <h3 className="frise-voie-titre">{fourche.voie}</h3>}
              <ol className="frise-suite">
                {apres.map((e, i) => <Etape key={e.id || i} B={B} e={e} T="h4" />)}
                {sortie && <Sortie B={B} sortie={sortie} />}
              </ol>
            </div>
          )}
          {fourche.branches.map((b, n) => (
            <div className="frise-voie frise-branche" key={n}>
              <h3 className="frise-voie-titre">{b.titre}</h3>
              {b.texte && <p className="frise-voie-texte">{b.texte}</p>}
              <ol className="frise-rameau">
                {b.etapes?.map((e, k) => <Etape key={e.id || k} B={B} e={e} T="h4" />)}
                {b.sortie && <Sortie B={B} sortie={b.sortie} />}
              </ol>
            </div>
          ))}
        </li>
      )}
      {sortie && !apres.length && <Sortie B={B} sortie={sortie} />}
    </ol>
  );
}
