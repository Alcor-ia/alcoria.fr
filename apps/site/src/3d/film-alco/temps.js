// La table des temps du film d'Alco, seule source du rythme pour l'image (film.js) et pour le son (tools/film-alco.js).
// Les scènes sont écrites sur un temps de scène ; ANCRES le relie au temps du film, calé sur la voix.
// REPLIQUES : le début de chaque morceau de voix dans le film, et son texte coupé en groupes de sous-titres.
// Le nombre de mots doit rester celui de la voix enregistrée (voix-mots.json), dans l'ordre : l'outil le vérifie.

export const DUREE = 85;

export const REPLIQUES = [
  { t: 0.8, titre: true, lignes: ['Quand une IA travaille pour vous,', 'où vont vos données ?'] },
  { t: 5.0, titre: true, lignes: ['Entrons dans une entreprise.'] },
  { t: 9.0, lignes: ['Ici, sur votre serveur,', 'vit un agent', 'que nous avons installé.'] },
  { t: 13.9, lignes: ['Quelqu\'un lui demande', 'de préparer une réponse', 'aux dix derniers tickets du support.'] },
  { t: 18.1, lignes: ['Pour cela, il lui faut', 'les tickets, les clients,', 'les commandes, les factures.'] },
  { t: 23.6, lignes: ['Mais ces données', 'sont confidentielles.', 'Il n\'y a pas accès.'] },
  { t: 27.3, lignes: ['Alors il fait appel', 'à un autre modèle,', 'installé lui aussi', 'sur votre serveur.'] },
  { t: 32.0, lignes: ['Lui a le droit de les lire.'] },
  { t: 34.1, lignes: ['Il retire les noms', 'et les numéros,', 'et ne rend à l\'agent', 'que des données anonymisées.'] },
  { t: 39.1, lignes: ['L\'agent y ajoute', 'des données publiques,', 'comme votre catalogue.'] },
  { t: 42.6, lignes: ['Puis il envoie le tout', 'à un grand modèle,', 'dans le cloud.'] },
  { t: 46.2, lignes: ['Aucun nom, aucun numéro', 'ne sort de chez vous.'] },
  { t: 49.9, lignes: ['Là-haut, le grand modèle', 'écrit les dix brouillons.'] },
  { t: 54.9, lignes: ['De retour chez vous,', 'les vrais noms', 'reprennent leur place.'] },
  { t: 58.4, lignes: ['Dix brouillons,', 'prêts à relire.'] },
  { t: 61.2, lignes: ['Deuxième demande :', 'réécrire un mail.'] },
  { t: 64.0, lignes: ['C\'est simple,', 'et le mail est sensible.'] },
  { t: 66.4, lignes: ['L\'agent s\'en charge seul,', 'sans rien envoyer nulle part.'] },
  { t: 70.5, lignes: ['Vos données confidentielles', 'restent chez vous.'] },
  { t: 73.3, lignes: ['Et le travail est fait.'] },
  { t: 76.5, muet: true, lignes: ['Alcoria.'] },
  { t: 77.6, muet: true, lignes: ['Conseil et formation', 'en intelligence artificielle,', 'près d\'Avignon.'] },
];

export const ANCRES = [
  [0, 0], [4.8, 7.5], [8.4, 12], [11.2, 15.5], [12.9, 17.6], [14.0, 19.8], [19.5, 23.1], [22.6, 27.2], [24.5, 29.32], [25.5, 30.2], [26.9, 31.9],
  [27.8, 34.0], [28.6, 34.7], [30.2, 35.3], [31.6, 36.6], [32.4, 37.2], [33.5, 38.5], [34.0, 39.9], [36.0, 41.9], [38.6, 45.4], [39.0, 46.2],
  [39.3, 47.2], [40.4, 48.4], [40.5, 48.9], [41.8, 50.3], [42.3, 52.6], [43.3, 53.8], [44.2, 55.0], [45.2, 56.7], [46.0, 57.65], [47.6, 58.6],
  [50.0, 61.6], [53.4, 66.2], [55.0, 68.6], [55.4, 69.1], [56.1, 69.8], [56.5, 70.8], [58.0, 72.5], [58.2, 73.0], [60.0, 75.6], [62.2, 77.5],
  [63.0, 78.1], [64.0, 78.9], [66.9, 79.3], [67.9, 80.3], [68.1, 80.5], [69.0, 81.3], [70.6, 85.4], [75.0, 91.5], [75.6, 92.3], [77.0, 93.7],
  [77.6, 93.9], [DUREE, 97],
];

const relie = (x, de, vers) => {
  const n = ANCRES.length;
  if (x <= ANCRES[0][de]) return ANCRES[0][vers];
  if (x >= ANCRES[n - 1][de]) return ANCRES[n - 1][vers];
  let i = 0; while (ANCRES[i + 1][de] < x) i++;
  const a = ANCRES[i], b = ANCRES[i + 1];
  return a[vers] + ((x - a[de]) / (b[de] - a[de])) * (b[vers] - a[vers]);
};
export const scene = film => relie(film, 0, 1);
export const film = sc => relie(sc, 1, 0);

export const mots = ligne => ligne.split(' ');

// Temps de chaque mot dans le film. Avec les temps de la voix (voix-mots.json), le mot s'allume quand il est dit ;
// sans eux, les mots se répartissent selon leur longueur, à un débit moyen.
export function calage(voix) {
  let k = 0;
  return REPLIQUES.map(r => {
    const liste = r.lignes.flatMap((l, g) => mots(l).map(m => ({ m, g })));
    let rel;
    if (voix) { const w = voix.slice(k, k + liste.length); rel = w.map(x => [x.start - w[0].start, x.end - w[0].start]); }
    else { let c = 0; rel = liste.map(({ m }) => { const a = c; c += 0.12 + m.length * 0.055; return [a, c - 0.04]; }); }
    k += liste.length;
    const ms = liste.map((x, i) => ({ ...x, a: r.t + rel[i][0], b: r.t + rel[i][1] }));
    return { ...r, mots: ms, fin: ms[ms.length - 1].b };
  });
}

// Les bruitages, au temps de scène de l'action qu'ils accompagnent : [sorte, temps de scène, niveau].
export const BRUITS = [
  ['souffle', 8.6, 0.8], ['pop', 15.6, 0.9], ['pop', 19.8, 0.6], ['choc', 29.32, 1], ['pop', 34.05, 0.5], ['tinte', 40.5, 0.8],
  ['pop', 48.9, 0.45], ['pop', 49.4, 0.45], ['pop', 54.4, 0.6], ['tinte', 57.5, 0.6], ['souffle', 58.9, 1], ['souffle', 66.5, 0.8],
  ['tinte', 71.9, 0.8], ['reussite', 75.0, 0.9], ['pop', 77.5, 0.6], ['reussite', 81.3, 0.8], ['souffle', 91.4, 0.7],
];
