// Everything in this file is INVENTED for the example: the firm, its people, tasks, hours and estimates.
// Miralande Conseil does not exist. Replace this file to change the story the deck tells.
window.FICTIF = (function () {
  // the five kinds of work behind every pie on the two maps; c: on a task is an index in this list
  const categories = ['Clients et terrain', 'Analyse et conseil', 'Équipe et organisation', 'Mise en forme', 'Saisie et suivi'];
  const consultant = [
    { t: 'Mener les missions chez les clients', h: 20, c: 0 },
    { t: 'Écrire les rapports', h: 6, c: 1 },
    { t: 'Mettre les rapports à la forme du cabinet', h: 5, c: 3, pese: true },
    { t: "Rédiger les comptes rendus d'entretien", h: 3, c: 4, pese: true },
    { t: 'Saisir ses temps dans le tableur', h: 1, c: 4 },
  ];
  // ---- the two maps. Landscape frame: 1000 × 560 (L). Portrait frame: 360 × 800 (M). lab: where the name sits.
  // The consultants sit on a ring around Marc (tour: angle in degrees), with a gap on the right for what goes in and out.
  const zone = { L: [286, 346], M: [112, 392] };
  // ia: hours per category once the agents work.
  const personnes = [
    { id: 'claire', nom: 'Claire', cap: 'Direction', poste: 'Dirigeante du cabinet', L: [500, 160], M: [262, 172], lab: 'r', mlab: 'r', ia: [14, 4, 18, 0, 0], taches: [
      { t: 'Suivre les clients', h: 12, c: 0 },
      { t: "Diriger l'équipe", h: 8, c: 2 },
      { t: "Relire chaque rapport avant l'envoi", h: 6, c: 1, pese: true },
      { t: 'Gérer le cabinet', h: 6, c: 2 },
      { t: 'Valider les propositions commerciales', h: 4, c: 2 },
    ] },
    { id: 'paul', nom: 'Paul', cap: 'Commercial', poste: 'Développement commercial', L: [250, 80], M: [70, 168], lab: 'b', mlab: 'l', ia: [20, 11, 0, 0, 4], taches: [
      { t: 'Rencontrer les prospects', h: 14, c: 0 },
      { t: "Répondre aux appels d'offres", h: 8, c: 1 },
      { t: "Retrouver les références d'anciennes missions", h: 6, c: 4, pese: true },
      { t: 'Relancer les prospects', h: 4, c: 4 },
      { t: 'Tenir le fichier clients', h: 3, c: 4 },
    ] },
    { id: 'marc', nom: 'Marc', poste: 'Responsable des missions', centre: true, lab: 'b', mlab: 'b', ia: [16, 3, 14, 1, 1], taches: [
      { t: 'Mener ses missions', h: 14, c: 0 },
      { t: 'Suivre les consultants', h: 8, c: 2 },
      { t: 'Planifier les missions', h: 6, c: 2 },
      { t: 'Mettre ses rapports à la forme du cabinet', h: 4, c: 3, pese: true },
      { t: "Rédiger les comptes rendus d'entretien", h: 2, c: 4, pese: true },
      { t: 'Saisir ses temps dans le tableur', h: 1, c: 4 },
    ] },
    { id: 'leo', nom: 'Léo', poste: 'Consultant, équipe des missions', tour: -66, lab: 't', mlab: 't', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'nadia', nom: 'Nadia', poste: 'Consultante, équipe des missions', tour: -118, lab: 't', mlab: 't', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'hugo', nom: 'Hugo', poste: 'Consultant, équipe des missions', tour: 180, lab: 'b', mlab: 'b', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'ines', nom: 'Inès', poste: 'Consultante, équipe des missions', tour: 118, lab: 'b', mlab: 'b', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'sarah', nom: 'Sarah', poste: 'Consultante, équipe des missions', tour: 58, lab: 'b', mlab: 'b', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'julie', nom: 'Julie', cap: 'Administration', poste: 'Assistante, administration', L: [644, 152], M: [306, 318], lab: 't', mlab: 't', ia: [11, 4, 11, 3, 6], taches: [
      { t: 'Accueil et téléphone', h: 8, c: 0 },
      { t: 'Reprendre la mise en page des rapports', h: 7, c: 3, pese: true },
      { t: 'Courrier et commandes', h: 6, c: 4 },
      { t: 'Organiser les déplacements', h: 5, c: 2 },
      { t: 'Préparer les dossiers de mission', h: 5, c: 3 },
      { t: "Tenir l'agenda de Claire", h: 4, c: 2 },
    ] },
    { id: 'karim', nom: 'Karim', poste: 'Gestion et facturation, administration', L: [592, 512], M: [300, 548], lab: 'b', mlab: 'r', ia: [4, 5, 25, 0, 1], taches: [
      { t: 'Comptabilité et paie, avec le cabinet comptable', h: 12, c: 2 },
      { t: 'Établir les factures', h: 8, c: 2 },
      { t: 'Achats et contrats', h: 5, c: 2 },
      { t: 'Recopier les temps du tableur dans le logiciel de facturation', h: 4, c: 4, pese: true },
      { t: 'Relancer les factures impayées', h: 3, c: 0 },
      { t: 'Tableau de bord du mois', h: 3, c: 1 },
    ] },
  ];
  // le: the name inside a sentence
  const externes = [
    { id: 'acheteurs', nom: 'Acheteurs publics', le: 'les acheteurs publics', genre: 'Extérieur au cabinet', L: [66, 54], M: [62, 50], lab: 'b', mlab: 'b' },
    { id: 'clients', nom: 'Clients', le: 'les clients', genre: 'Extérieur au cabinet', L: [66, 168], M: [180, 50], lab: 'b', mlab: 'b' },
    { id: 'comptable', nom: 'Cabinet comptable', le: 'le cabinet comptable', genre: 'Extérieur au cabinet', L: [66, 500], M: [298, 50], lab: 'b', mlab: 'b' },
  ];
  const donnees = [
    { id: 'anciens', nom: 'Anciens rapports', le: 'les anciens rapports', genre: 'Données du cabinet', L: [836, 62], M: [62, 742], lab: 'r', mlab: 'b' },
    { id: 'modele', nom: 'Modèle de rapport', le: 'le modèle de rapport', genre: 'Données du cabinet', L: [836, 128], M: [180, 742], lab: 'r', mlab: 'b' },
    { id: 'dossiers', nom: 'Dossiers clients', le: 'les dossiers clients', genre: 'Données du cabinet', L: [836, 194], M: [298, 742], lab: 'r', mlab: 'b' },
  ];
  const outils = [
    { id: 'fichier', nom: 'Fichier clients', le: 'le fichier clients', genre: 'Outil du cabinet', L: [836, 300], M: [48, 652], lab: 'r', mlab: 'b' },
    { id: 'texte', nom: 'Traitement de texte', le: 'le traitement de texte', genre: 'Outil du cabinet', L: [836, 366], M: [136, 652], lab: 'r', mlab: 'b' },
    { id: 'tableur', nom: 'Tableur', le: 'le tableur', genre: 'Outil du cabinet', L: [836, 432], M: [224, 652], lab: 'r', mlab: 'b' },
    { id: 'factu', nom: 'Logiciel de facturation', le: 'le logiciel de facturation', genre: 'Outil du cabinet', L: [836, 498], M: [312, 652], lab: 'r', mlab: 'b' },
  ];
  // The agents of the second map: full nodes, in the middle. etape: the step that brings each one in.
  const agents = [
    { id: 'agcr', nom: 'Agent des comptes rendus', le: "l'agent des comptes rendus", genre: 'Fabriqué pendant la formation', etape: 1,
      txt: "Après chaque entretien, il écrit le premier jet du compte rendu à partir des notes du consultant. Il le remet à Marc, le range dans le dossier du client et signale l'entretien à l'agent des temps." },
    { id: 'agrap', nom: 'Agent des rapports', le: "l'agent des rapports", genre: "Dans l'éditeur de rapports", etape: 2,
      txt: 'Il part du texte du consultant et des comptes rendus rangés dans le dossier du client. Il met le rapport à la charte du cabinet et prépare un résumé pour Claire. Une fois le rapport relu, il le classe avec les anciens rapports.' },
    { id: 'agtps', nom: 'Agent des temps', le: "l'agent des temps", genre: 'Agent commun', etape: 3,
      txt: "Chaque semaine, il lit les temps dans le tableur, les compare aux entretiens signalés par l'agent des comptes rendus et les recopie dans le logiciel de facturation. Karim vérifie avant de facturer." },
    { id: 'agref', nom: 'Agent des références', le: "l'agent des références", genre: 'Agent commun', etape: 4,
      txt: "Il lit chaque appel d'offres et retrouve dans les anciens rapports les passages à citer. Paul écrit la réponse. Il fournit aussi à l'agent des rapports les passages utiles d'anciennes missions. Il tourne sur une IA hébergée en Europe." },
  ];
  const equipe = ['marc', 'nadia', 'hugo', 'ines', 'sarah', 'leo'];
  const consultants = ['nadia', 'hugo', 'ines', 'sarah', 'leo'];
  // de → a: the direction. obj: what travels. 'equipe' is the whole missions team.
  // c: how much the line bends (sign: the side). t: where the label sits along the line (0 to 1). dy: label moved down.
  // mc, mt, mdy: the same on a phone. fixe: on the first map, the label stays on (typing and copying by hand).
  const echanges = [
    { id: 'demandes', de: 'clients', a: 'paul', obj: 'Demandes', c: -.1,
      txt: 'Les clients et les prospects écrivent ou téléphonent à Paul.', h: '' },
    { id: 'ao', de: 'acheteurs', a: 'paul', obj: "Appels d'offres", c: -.12,
      txt: "Paul reçoit les appels d'offres et lit chacun en entier.", h: '' },
    { id: 'terrain', de: 'clients', a: 'equipe', obj: 'Entretiens et données', t: .5,
      txt: 'Les consultants mènent les entretiens chez le client et repartent avec ses chiffres.', h: '' },
    { id: 'propositions', de: 'paul', a: 'claire', obj: 'Propositions à valider', c: -.08,
      txt: 'Paul soumet chaque proposition commerciale à Claire.', h: '4 h par semaine' },
    { id: 'brief', de: 'paul', a: 'marc', obj: 'Brief du client', c: .12, t: .3,
      txt: 'Quand une mission est signée, Paul transmet à Marc la demande du client.', h: '' },
    { id: 'references', de: 'marc', a: 'paul', obj: 'Missions à citer', c: .12, t: .3,
      txt: 'Paul demande à Marc quelles anciennes missions citer dans ses réponses.', h: '' },
    { id: 'priorites', de: 'claire', a: 'marc', obj: 'Priorités du mois', t: .36,
      txt: 'Claire donne à Marc les clients et les missions à faire passer en premier.', h: '' },
    { id: 'planning', de: 'marc', a: consultants, obj: 'Planning des missions', dedans: true,
      txt: 'Marc répartit les missions entre les consultants chaque lundi.', h: '6 h par semaine' },
    { id: 'cr', de: consultants, a: 'marc', obj: "Comptes rendus d'entretien", dedans: true,
      txt: 'Après chaque entretien, le consultant rédige un compte rendu pour Marc.', h: '17 h par semaine en tout' },
    { id: 'rangement', de: 'equipe', a: 'dossiers', obj: 'Comptes rendus rangés', t: .56, c: -.06, fixe: true,
      txt: 'Chaque consultant range ensuite son compte rendu dans le dossier du client.', h: '' },
    { id: 'miseforme', de: 'equipe', a: 'texte', obj: 'Rapports mis en forme à la main', t: .62, c: .05, fixe: true,
      txt: 'Chaque consultant écrit son rapport dans le traitement de texte, puis reprend un par un les titres et les tableaux.', h: '29 h par semaine en tout' },
    { id: 'rapports', de: 'equipe', a: 'julie', obj: 'Brouillons de rapport', t: .6,
      txt: 'Chaque consultant envoie son rapport à Julie. Elle reprend la mise en page et la pagination.', h: '7 h par semaine' },
    { id: 'charte', de: 'modele', a: 'julie', obj: 'Charte à appliquer',
      txt: "Julie garde le modèle de rapport ouvert et reprend chaque rapport pour qu'il lui ressemble.", h: '' },
    { id: 'relecture', de: 'julie', a: 'claire', obj: 'Rapports mis en page', c: -.08,
      txt: "Julie transmet chaque rapport mis en page à Claire, qui le relit avant l'envoi au client.", h: '6 h par semaine' },
    { id: 'envoi', de: 'claire', a: 'clients', obj: 'Rapports relus', t: .55, c: -.06,
      txt: 'Claire envoie le rapport relu au client en pièce jointe, puis attend sa signature.', h: '' },
    { id: 'saisie', de: 'equipe', a: 'tableur', obj: 'Temps saisis', t: .8, c: .08, fixe: true,
      txt: 'Chaque consultant saisit ses temps de la semaine dans un tableur.', h: '6 h par semaine en tout' },
    { id: 'lecture', de: 'tableur', a: 'karim', obj: 'Temps à recopier', c: -.1, t: .45, fixe: true,
      txt: 'Karim ouvre le tableur de chaque consultant pour y lire les temps de la semaine.', h: '' },
    { id: 'recopie', de: 'karim', a: 'factu', obj: 'Temps recopiés', c: .1, t: .55, fixe: true,
      txt: 'Karim recopie les temps, ligne par ligne, dans le logiciel de facturation.', h: '4 h par semaine' },
    { id: 'factures', de: 'karim', a: 'claire', obj: 'Factures, tableau de bord', t: .5, c: -.08,
      txt: 'Karim remet à Claire les factures à signer et le tableau de bord du mois.', h: '3 h par semaine' },
    { id: 'pieces', de: 'karim', a: 'comptable', obj: 'Pièces comptables', c: -.05, t: .55,
      txt: 'Karim envoie chaque mois les pièces au cabinet comptable, qui tient la comptabilité et la paie.', h: '' },
    { id: 'fiches', de: 'paul', a: 'fichier', obj: 'Fiches tenues à la main', t: .79, c: -.1, fixe: true,
      txt: 'Après chaque rendez-vous, Paul met à jour la fiche du client.', h: '3 h par semaine' },
    { id: 'recherche', de: 'anciens', a: 'paul', obj: 'Passages cherchés à la main', t: .6, c: -.07, fixe: true,
      txt: 'Paul rouvre les anciens rapports un par un pour y trouver les passages à citer.', h: '6 h par semaine' },
  ];
  // ---- the second map is a smaller picture of the same firm: three columns (the people, the agents, the data and tools
  // the agents touch) and the missions team drawn as one pie. Frames: 1000 × 560 (L) and 360 × 540 (M).
  // noeuds: where each node sits and where its name goes. echanges: same keys as above, plus
  // fin: the step at which the flow stops, deb: the step at which it starts, muet: the label waits for a hover or a click,
  // dx: label moved to the right, anc: the side of the label that stays put ('end': it grows to the left). arc: from one agent to the next, a bow on the left (-1) or right (1) side of the lane. chaine: the flows a note follows, in order.
  const carteIA = {
    groupe: { id: 'equipe', nom: 'Équipe des missions', cap: '6 personnes', poste: 'Marc et cinq consultants. Heures de toute l\'équipe.', membres: equipe },
    noeuds: {
      karim: { L: [204, 96], M: [98, 64], lab: 'l', mlab: 'l' },
      equipe: { L: [204, 224], M: [98, 188], lab: 'l', mlab: 'l' },
      claire: { L: [204, 316], M: [98, 268], lab: 'l', mlab: 'l' },
      julie: { L: [204, 398], M: [98, 346], lab: 'l', mlab: 'l' },
      paul: { L: [204, 486], M: [98, 456], lab: 'l', mlab: 'l' },
      agtps: { L: [500, 96], M: [204, 64], lab: 'b', mlab: 'b' },
      agcr: { L: [500, 224], M: [204, 194], lab: 'b', mlab: 'b' },
      agrap: { L: [500, 354], M: [204, 326], lab: 'b', mlab: 'b' },
      agref: { L: [500, 486], M: [204, 456], lab: 'b', mlab: 'b' },
      tableur: { L: [796, 62], M: [308, 40], lab: 'r', mlab: 'b' },
      factu: { L: [796, 134], M: [308, 108], lab: 'r', mlab: 'b' },
      dossiers: { L: [796, 224], M: [308, 206], lab: 'r', mlab: 't' },
      modele: { L: [796, 354], M: [308, 306], lab: 'r', mlab: 'b' },
      anciens: { L: [796, 486], M: [308, 462], lab: 'r', mlab: 'b' },
    },
    echanges: [
      { id: 'priorites', de: 'claire', a: 'equipe', obj: 'Priorités du mois', c: 0, t: .5, dx: -9, anc: 'end', muet: true },
      { id: 'rangement', de: 'equipe', a: 'dossiers', obj: 'Comptes rendus rangés à la main', fin: 1, c: 0, t: .5 },
      { id: 'rapports', de: 'equipe', a: 'julie', obj: 'Brouillons de rapport', fin: 2, c: -.6, t: .5, dx: 76, dy: 6, muet: true },
      { id: 'charte', de: 'modele', a: 'julie', obj: 'Charte à appliquer', fin: 2, c: 0, t: .4 },
      { id: 'relecture', de: 'julie', a: 'claire', obj: 'Rapports mis en page', fin: 2, c: 0, t: .5, dx: -9, anc: 'end', muet: true },
      { id: 'lecture', de: 'tableur', a: 'karim', obj: 'Temps à recopier', fin: 3, c: 0, t: .36 },
      { id: 'recopie', de: 'karim', a: 'factu', obj: 'Temps recopiés à la main', fin: 3, c: 0, t: .6 },
      { id: 'recherche', de: 'anciens', a: 'paul', obj: 'Passages cherchés à la main', fin: 4, c: 0, t: .5 },
      { id: 'cr-notes', de: 'equipe', a: 'agcr', obj: "Notes d'entretien", deb: 1, c: 0, t: .5 },
      { id: 'cr-dossiers', de: 'agcr', a: 'dossiers', obj: 'Comptes rendus rangés', deb: 1, c: 0, t: .5 },
      { id: 'rp-texte', de: 'equipe', a: 'agrap', obj: 'Texte et données', deb: 2, c: 0, t: .5 },
      { id: 'rp-dossiers', de: 'dossiers', a: 'agrap', obj: 'Comptes rendus', deb: 2, c: 0, t: .5 },
      { id: 'rp-charte', de: 'modele', a: 'agrap', obj: 'Charte du cabinet', deb: 2, c: 0, t: .5 },
      { id: 'rp-claire', de: 'agrap', a: 'claire', obj: 'Rapports à relire', deb: 2, c: 0, t: .5 },
      { id: 'rp-julie', de: 'agrap', a: 'julie', obj: 'Mise en page à vérifier', deb: 2, c: 0, t: .5 },
      { id: 'rp-anciens', de: 'agrap', a: 'anciens', obj: 'Rapports finis', deb: 2, c: 0, mc: -.5, t: .5 },
      { id: 'tp-lit', de: 'tableur', a: 'agtps', obj: 'Temps de la semaine', deb: 3, c: 0, t: .5 },
      { id: 'tp-ecrit', de: 'agtps', a: 'factu', obj: 'Temps recopiés', deb: 3, c: 0, t: .5 },
      { id: 'tp-karim', de: 'agtps', a: 'karim', obj: 'Temps à vérifier', deb: 3, c: 0, t: .5 },
      { id: 'tp-entretiens', de: 'agcr', a: 'agtps', obj: 'Entretiens menés', deb: 3, arc: -1 },
      { id: 'rf-ao', de: 'paul', a: 'agref', obj: "Appels d'offres", deb: 4, c: -.16, t: .5 },
      { id: 'rf-paul', de: 'agref', a: 'paul', obj: 'Passages à citer', deb: 4, c: -.16, t: .5 },
      { id: 'rf-lit', de: 'anciens', a: 'agref', obj: 'Rapports classés', deb: 4, c: 0, t: .5 },
      { id: 'rf-rapports', de: 'agref', a: 'agrap', obj: 'Passages utiles', deb: 4, arc: -1 },
    ],
    chaine: ['cr-notes', 'cr-dossiers', 'rp-dossiers', 'rp-claire'],
  };
  // the four agents of the second map, in the order we propose them. noeuds: the people whose week changes.
  const reprises = [
    { n: 1, titre: 'Agent des comptes rendus', h: 17, noeuds: equipe,
      txt: 'Les consultants le fabriquent pendant la formation. Il écrit le premier jet et le range.' },
    { n: 2, titre: 'Agent des rapports', h: 36, noeuds: ['julie', 'claire', 'paul'].concat(equipe),
      txt: "Dans l'éditeur de rapports, il reprend les comptes rendus rangés par le premier agent et applique la charte du cabinet." },
    { n: 3, titre: 'Agent des temps', h: 10, noeuds: ['karim'],
      txt: "Il recopie les temps dans le logiciel de facturation et les compare aux entretiens signalés par le premier agent. Karim vérifie." },
    { n: 4, titre: 'Agent des références', h: 6, noeuds: ['paul'],
      txt: "Il lit les appels d'offres et retrouve les passages à citer dans les rapports classés par l'agent des rapports." },
  ];
  const temps = [
    { t: 'Mettre les rapports à la forme du cabinet', h: 36, qui: 'Les six consultants et Julie', pese: true },
    { t: "Rédiger les comptes rendus d'entretien", h: 17, qui: 'Les six consultants', pese: true },
    { t: 'Saisir puis recopier les temps', h: 10, qui: 'Les six consultants et Karim', pese: true },
    { t: "Répondre aux appels d'offres", h: 8, qui: 'Paul' },
    { t: "Retrouver les références d'anciennes missions", h: 6, qui: 'Paul', pese: true },
    { t: "Relire les rapports avant l'envoi", h: 6, qui: 'Claire', pese: true },
    { t: 'Planifier les missions', h: 6, qui: 'Marc' },
    { t: 'Relancer les factures impayées', h: 3, qui: 'Karim' },
  ];
  // what Claire put first, and how many of the ten people named each subject
  const priorites = {
    direction: ["Les appels d'offres", 'Le planning des missions', 'La mise en forme des rapports', 'La saisie des temps', 'Les comptes rendus'],
    equipes: [
      { t: 'La mise en forme des rapports', n: 7 },
      { t: 'Les comptes rendus', n: 6 },
      { t: 'La saisie des temps', n: 4 },
      { t: "Les appels d'offres", n: 1 },
      { t: 'Le planning des missions', n: 1 },
    ],
  };
  // x: effort to set up (0 simple, 1 long). y: time concerned (0 little, 1 a lot).
  const matrice = [
    { id: 'A', t: "Les comptes rendus d'entretien", x: .2, y: .62, h: '17 h par semaine', ordre: "À lancer d'abord", fort: true,
      txt: 'Un skill, que les consultants écrivent pendant la formation. Il demande un modèle de compte rendu que le cabinet doit fixer.' },
    { id: 'B', t: 'La mise en forme des rapports', x: .66, y: .86, h: '36 h par semaine', ordre: 'À construire', fort: true,
      txt: "Un outil sur mesure, l'éditeur de rapports. Nous le construisons en quelques semaines, avec les consultants et Julie." },
    { id: 'C', t: 'Les temps, du tableur à la facturation', x: .62, y: .56, h: '10 h par semaine', ordre: 'À construire',
      txt: "Un agent commun relié au logiciel de facturation. Il faut d'abord vérifier ce que ce logiciel permet." },
    { id: 'D', t: "Les références pour les appels d'offres", x: .88, y: .66, h: '6 h par semaine', ordre: 'À construire',
      txt: 'Un agent commun qui lit les anciens rapports. Ils contiennent des données de clients et demandent une IA hébergée en Europe.' },
    { id: 'E', t: 'Les relances de factures', x: .3, y: .14, h: '3 h par semaine', ordre: 'Si vous avez le temps',
      txt: 'Simple à faire, mais Karim y passe peu de temps et tient à écrire lui-même aux clients.' },
    { id: 'F', t: 'Le planning des missions', x: .86, y: .2, h: '6 h par semaine', ordre: 'Plus tard',
      txt: "Marc arbitre entre des clients, des trajets et des personnes. Nous proposons d'en reparler dans un an." },
  ];
  return { categories, personnes, externes, outils, donnees, agents, zone, equipe, echanges, carteIA, reprises, temps, priorites, matrice };
})();
