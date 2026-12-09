// Everything in this file is INVENTED for the example: the firm, its people, tasks, hours and estimates.
// Miralande Conseil does not exist. Replace this file to change the story the deck tells.
window.FICTIF = (function () {
  // the five kinds of work behind every pie on the map; c: on a task is an index in this list
  const categories = ['Clients et terrain', 'Analyse et conseil', 'Équipe et organisation', 'Mise en forme', 'Saisie et suivi'];
  const consultant = [
    { t: 'Mener les missions chez les clients', h: 20, c: 0 },
    { t: 'Écrire les rapports', h: 6, c: 1 },
    { t: 'Mettre les rapports à la forme du cabinet', h: 5, c: 3, pese: true, r: 'La mise en forme des rapports' },
    { t: "Rédiger les comptes rendus d'entretien", h: 3, c: 4, pese: true, r: 'Les comptes rendus' },
    { t: 'Saisir ses temps dans le tableur', h: 1, c: 4, r: 'La saisie des temps' },
  ];
  // ia: hours per category once the agents work. r on a task: the agents take it over, and its short name in the list of the map.
  const personnes = [
    { id: 'claire', nom: 'Claire', poste: 'Dirigeante du cabinet', ia: [14, 4, 17, 0, 0], taches: [
      { t: 'Suivre les clients', h: 12, c: 0 },
      { t: "Diriger l'équipe", h: 8, c: 2 },
      { t: "Relire chaque rapport avant l'envoi", h: 6, c: 1, pese: true },
      { t: 'Gérer le cabinet', h: 5, c: 2 },
      { t: 'Valider les propositions commerciales', h: 4, c: 2 },
    ] },
    { id: 'paul', nom: 'Paul', poste: 'Développement commercial', ia: [20, 11, 0, 0, 4], taches: [
      { t: 'Rencontrer les prospects', h: 14, c: 0 },
      { t: "Répondre aux appels d'offres", h: 8, c: 1 },
      { t: "Retrouver les références d'anciennes missions", h: 6, c: 4, pese: true, r: 'Les références à retrouver' },
      { t: 'Relancer les prospects', h: 4, c: 4 },
      { t: 'Tenir le fichier clients', h: 3, c: 4 },
    ] },
    { id: 'marc', nom: 'Marc', poste: 'Responsable des missions', ia: [16, 3, 14, 1, 1], taches: [
      { t: 'Mener ses missions', h: 14, c: 0 },
      { t: 'Suivre les consultants', h: 8, c: 2 },
      { t: 'Planifier les missions', h: 6, c: 2 },
      { t: 'Mettre ses rapports à la forme du cabinet', h: 4, c: 3, pese: true, r: 'La mise en forme des rapports' },
      { t: "Rédiger les comptes rendus d'entretien", h: 2, c: 4, pese: true, r: 'Les comptes rendus' },
      { t: 'Saisir ses temps dans le tableur', h: 1, c: 4, r: 'La saisie des temps' },
    ] },
    { id: 'leo', nom: 'Léo', poste: 'Consultant, équipe des missions', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'nadia', nom: 'Nadia', poste: 'Consultante, équipe des missions', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'hugo', nom: 'Hugo', poste: 'Consultant, équipe des missions', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'ines', nom: 'Inès', poste: 'Consultante, équipe des missions', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'sarah', nom: 'Sarah', poste: 'Consultante, équipe des missions', ia: [24, 9, 0, 1, 1], taches: consultant },
    { id: 'julie', nom: 'Julie', poste: 'Assistante, administration', ia: [11, 4, 11, 3, 6], taches: [
      { t: 'Accueil et téléphone', h: 8, c: 0 },
      { t: 'Reprendre la mise en page des rapports', h: 7, c: 3, pese: true, r: 'La mise en page des rapports' },
      { t: 'Courrier et commandes', h: 6, c: 4 },
      { t: 'Organiser les déplacements', h: 5, c: 2 },
      { t: 'Préparer les dossiers de mission', h: 5, c: 3 },
      { t: "Tenir l'agenda de Claire", h: 4, c: 2 },
    ] },
    { id: 'karim', nom: 'Karim', poste: 'Gestion et facturation, administration', ia: [4, 5, 25, 0, 1], taches: [
      { t: 'Comptabilité et paie, avec le cabinet comptable', h: 12, c: 2 },
      { t: 'Établir les factures', h: 8, c: 2 },
      { t: 'Achats et contrats', h: 5, c: 2 },
      { t: 'Recopier les temps du tableur dans le logiciel de facturation', h: 4, c: 4, pese: true, r: 'La recopie des temps' },
      { t: 'Relancer les factures impayées', h: 3, c: 0 },
      { t: 'Tableau de bord du mois', h: 3, c: 1 },
    ] },
  ];
  // le: the name inside a sentence
  const externes = [
    { id: 'acheteurs', nom: 'Acheteurs publics', le: 'les acheteurs publics', genre: 'Extérieur au cabinet' },
    { id: 'clients', nom: 'Clients', le: 'les clients', genre: 'Extérieur au cabinet' },
    { id: 'comptable', nom: 'Cabinet comptable', le: 'le cabinet comptable', genre: 'Extérieur au cabinet' },
  ];
  const donnees = [
    { id: 'anciens', nom: 'Anciens rapports', le: 'les anciens rapports', genre: 'Données du cabinet' },
    { id: 'modele', nom: 'Modèle de rapport', le: 'le modèle de rapport', genre: 'Données du cabinet' },
    { id: 'dossiers', nom: 'Dossiers clients', le: 'les dossiers clients', genre: 'Données du cabinet' },
  ];
  const outils = [
    { id: 'fichier', nom: 'Fichier clients', le: 'le fichier clients', genre: 'Outil du cabinet' },
    { id: 'texte', nom: 'Traitement de texte', le: 'le traitement de texte', genre: 'Outil du cabinet' },
    { id: 'tableur', nom: 'Tableur', le: 'le tableur', genre: 'Outil du cabinet' },
    { id: 'factu', nom: 'Logiciel de facturation', le: 'le logiciel de facturation', genre: 'Outil du cabinet' },
  ];
  // The agents of the map with AI: few, each one does several jobs. court: the name on a phone.
  const agents = [
    { id: 'offres', nom: "Agent des appels d'offres", court: 'Offres', le: "l'agent des appels d'offres", genre: 'Références et fichier clients',
      txt: "Il lit chaque appel d'offres et retrouve les passages à citer dans les anciens rapports, classés par l'agent des écrits. Paul écrit la réponse. L'agent tient aussi le fichier clients à jour. Il tourne sur une IA hébergée en Europe." },
    { id: 'ecrits', nom: 'Agent des écrits', court: 'Écrits', le: "l'agent des écrits", genre: 'Comptes rendus et rapports',
      txt: "Il écrit le premier jet de chaque compte rendu à partir des notes du consultant, puis le range dans le dossier du client. Dans l'éditeur de rapports, il met le rapport à la charte du cabinet et le classe une fois relu. Il signale chaque entretien à l'agent des chiffres." },
    { id: 'chiffres', nom: 'Agent des chiffres', court: 'Chiffres', le: "l'agent des chiffres", genre: 'Temps et facturation',
      txt: "Il rapproche les temps de chacun des entretiens signalés par l'agent des écrits, puis les recopie dans le logiciel de facturation. Karim vérifie avant de facturer." },
  ];
  // The missions team is drawn as a box (equipe) around Marc and one pie for the five consultants.
  const groupes = [
    { id: 'consultants', nom: '5 consultants', poste: 'Nadia, Hugo, Inès, Sarah et Léo', membres: ['nadia', 'hugo', 'ines', 'sarah', 'leo'] },
    { id: 'equipe', nom: 'Équipe des missions', le: "l'équipe des missions", poste: 'Marc et cinq consultants', boite: true, membres: ['marc', 'nadia', 'hugo', 'ines', 'sarah', 'leo'] },
  ];
  // ---- where everything sits. Two frames: L (laptop, 1000 × 560, read from left to right) and M (phone, 360 × 640, read from
  // top to bottom). noeuds: [x, y, side of the name: t b l r, or a corner tl tr bl br]. boite: the box of the missions team
  // [x, y, width, height, x and y of its title]. zones: [x, y, width, height, title, x and y of the title, 'voie' for the lane of the agents].
  const carte = {
    L: {
      cadre: [1000, 560], boite: [334, 166, 156, 212, 344, 184],
      zones: [[0, 0, 126, 560, 'Extérieur', 14, 24], [150, 0, 340, 0, 'Vos équipes', 150, 24], [522, 0, 120, 560, 'Agents', 536, 24, 'voie'], [712, 0, 288, 560, 'Données et outils', 726, 24]],
      noeuds: {
        acheteurs: [63, 96, 'b'], clients: [63, 322, 'b'], comptable: [63, 490, 'b'],
        paul: [296, 88, 't'], claire: [226, 262, 'tl'], marc: [412, 234, 'r'], consultants: [412, 316, 'b'], julie: [412, 424, 'b'], karim: [226, 506, 'b'],
        offres: [582, 88, 'b'], ecrits: [582, 290, 't'], chiffres: [582, 464, 'b'],
        fichier: [748, 66, 'r'], anciens: [748, 134, 'r'], dossiers: [748, 214, 'r'], texte: [748, 284, 'r'], modele: [748, 354, 'r'], tableur: [748, 450, 'r'], factu: [748, 514, 'r'],
      },
    },
    M: {
      cadre: [360, 600], boite: [66, 214, 152, 96, 78, 300],
      zones: [[0, 0, 360, 80, 'Extérieur', 12, 17], [0, 80, 360, 0, 'Vos équipes', 12, 102], [0, 350, 360, 78, 'Agents', 12, 366, 'voie'], [0, 446, 360, 154, 'Données et outils', 12, 463]],
      noeuds: {
        acheteurs: [62, 56, 't'], clients: [180, 56, 't'], comptable: [298, 56, 't'],
        paul: [50, 180, 'tl'], claire: [122, 140, 'tl'], marc: [104, 242, 'b'], consultants: [176, 242, 'b'], julie: [270, 252, 'r'], karim: [336, 156, 'tl'],
        offres: [70, 394, 'l'], ecrits: [186, 394, 'l'], chiffres: [316, 394, 'bl'],
        fichier: [36, 488, 'b'], anciens: [100, 548, 'b'], dossiers: [170, 488, 'b'], texte: [208, 548, 'b'], modele: [246, 488, 'b'], tableur: [285, 548, 'b'], factu: [326, 488, 'b'],
      },
    },
  };
  // ---- the regular flows. de → a: the direction today. obj: what travels. h: the hours it takes today.
  // ia: the same flow once the agents work. {}: nothing changes. Otherwise the end that moves (de or a) and its new words.
  // A flow with ia and no de is new. fixe: its name shows without a click on a laptop.
  // p, mp: the sides the arrow leaves and enters (t b l r) when the usual choice is not the clearest, on a laptop and on a phone.
  const flux = [
    { id: 'ao', de: 'acheteurs', a: 'paul', obj: "Appels d'offres", ia: {},
      txt: "Paul reçoit les appels d'offres et lit chacun en entier.", h: '' },
    { id: 'demandes', de: 'clients', a: 'paul', obj: 'Demandes', ia: {},
      txt: 'Les clients et les prospects écrivent ou téléphonent à Paul.', h: '' },
    { id: 'terrain', de: 'clients', a: 'equipe', obj: 'Entretiens et données', ia: {},
      txt: 'Les consultants mènent les entretiens chez le client et repartent avec ses chiffres.', h: '' },
    { id: 'envoi', de: 'claire', a: 'clients', obj: 'Rapports relus', ia: {},
      txt: 'Claire envoie le rapport relu au client, puis attend sa signature.', h: '' },
    { id: 'pieces', de: 'karim', a: 'comptable', obj: 'Pièces comptables', ia: {},
      txt: 'Karim envoie chaque mois les pièces au cabinet comptable, qui tient la comptabilité et la paie.', h: '' },
    { id: 'propositions', de: 'paul', a: 'claire', obj: 'Propositions à valider', ia: {},
      txt: 'Paul soumet chaque proposition commerciale à Claire.', h: '4 h par semaine' },
    { id: 'brief', de: 'paul', a: 'marc', obj: 'Brief du client', ia: {}, p: 'bl', mp: 'bl',
      txt: 'Quand une mission est signée, Paul transmet à Marc la demande du client.', h: '' },
    { id: 'references', de: 'marc', a: 'paul', obj: 'Missions à citer', p: 'lb', mp: 'lb',
      txt: 'Paul demande à Marc quelles anciennes missions citer dans ses réponses.', h: '',
      ia: { de: 'offres', obj: 'Passages à citer', txt: "L'agent remet à Paul les passages d'anciens rapports à citer. Paul écrit la réponse." } },
    { id: 'priorites', de: 'claire', a: 'marc', obj: 'Priorités du mois', ia: {},
      txt: 'Claire donne à Marc les clients et les missions à faire passer en premier.', h: '' },
    { id: 'planning', de: 'marc', a: 'consultants', obj: 'Planning', ia: {},
      txt: 'Marc répartit les missions entre les consultants chaque lundi.', h: '6 h par semaine' },
    { id: 'cr', de: 'consultants', a: 'marc', obj: 'Comptes rendus', fixe: true,
      txt: 'Après chaque entretien, le consultant rédige un compte rendu pour Marc.', h: '17 h par semaine en tout',
      ia: { de: 'ecrits', a: 'equipe', obj: 'Premiers jets à relire', txt: "L'agent rend à chaque consultant le premier jet de son compte rendu, puis son rapport mis à la charte. Le consultant relit et corrige." } },
    { id: 'miseforme', de: 'equipe', a: 'texte', obj: 'Rapports mis en forme', fixe: true,
      txt: 'Chaque consultant écrit son rapport dans le traitement de texte, puis reprend un par un les titres et les tableaux.', h: '29 h par semaine en tout',
      ia: { a: 'ecrits', obj: 'Notes et textes', txt: "Le consultant donne à l'agent ses notes d'entretien et le texte de son rapport." } },
    { id: 'rangement', de: 'equipe', a: 'dossiers', obj: 'Comptes rendus rangés', fixe: true,
      txt: 'Chaque consultant range ensuite son compte rendu dans le dossier du client.', h: '',
      ia: { de: 'ecrits', txt: "L'agent range chaque compte rendu relu dans le dossier du client." } },
    { id: 'rapports', de: 'equipe', a: 'julie', obj: 'Brouillons de rapport',
      txt: 'Chaque consultant envoie son rapport à Julie. Elle reprend la mise en page et la pagination.', h: '7 h par semaine',
      ia: { de: 'ecrits', obj: 'Rapports à vérifier', txt: 'Julie reçoit le rapport déjà à la charte. Elle vérifie que rien ne manque.' } },
    { id: 'charte', de: 'modele', a: 'julie', obj: 'Charte à appliquer',
      txt: "Julie garde le modèle de rapport ouvert et reprend chaque rapport pour qu'il lui ressemble.", h: '',
      ia: { a: 'ecrits', obj: 'Charte du cabinet', txt: "L'agent applique le modèle de rapport du cabinet, fixé une fois." } },
    { id: 'relecture', de: 'julie', a: 'claire', obj: 'Rapports mis en page',
      txt: "Julie transmet chaque rapport mis en page à Claire, qui le relit avant l'envoi au client.", h: '6 h par semaine',
      ia: { obj: 'Rapports vérifiés', txt: "Julie transmet chaque rapport vérifié à Claire, qui le relit avant l'envoi au client." } },
    { id: 'saisie', de: 'equipe', a: 'tableur', obj: 'Temps saisis', fixe: true,
      txt: 'Chaque consultant saisit ses temps de la semaine dans un tableur.', h: '6 h par semaine en tout',
      ia: { a: 'chiffres', obj: 'Temps de la semaine', txt: "Chaque consultant donne ses temps à l'agent, qui les rapproche des entretiens menés." } },
    { id: 'lecture', de: 'tableur', a: 'karim', obj: 'Temps à recopier', fixe: true,
      txt: 'Karim ouvre le tableur de chaque consultant pour y lire les temps de la semaine.', h: '',
      ia: { de: 'chiffres', obj: 'Temps à vérifier', txt: "L'agent montre à Karim les temps de la semaine. Karim vérifie avant de facturer." } },
    { id: 'recopie', de: 'karim', a: 'factu', obj: 'Temps recopiés', fixe: true,
      txt: 'Karim recopie les temps, ligne par ligne, dans le logiciel de facturation.', h: '4 h par semaine',
      ia: { de: 'chiffres', txt: "L'agent recopie les temps dans le logiciel de facturation." } },
    { id: 'factures', de: 'karim', a: 'claire', obj: 'Factures, tableau de bord', ia: {},
      txt: 'Karim remet à Claire les factures à signer et le tableau de bord du mois.', h: '3 h par semaine' },
    { id: 'fiches', de: 'paul', a: 'fichier', obj: 'Fiches tenues à la main', fixe: true,
      txt: 'Après chaque rendez-vous, Paul met à jour la fiche du client.', h: '3 h par semaine',
      ia: { de: 'offres', obj: 'Fiches à jour', txt: "L'agent met à jour la fiche du client après chaque demande." } },
    { id: 'recherche', de: 'anciens', a: 'paul', obj: 'Passages cherchés à la main', fixe: true,
      txt: 'Paul rouvre les anciens rapports un par un pour y trouver les passages à citer.', h: '6 h par semaine',
      ia: { a: 'offres', obj: 'Anciens rapports', txt: "L'agent lit les anciens rapports, classés par l'agent des écrits." } },
    { id: 'confie', ia: { de: 'paul', a: 'offres', obj: "Appels d'offres à préparer", txt: "Paul confie à l'agent chaque appel d'offres et ses notes de rendez-vous." } },
    { id: 'classement', ia: { de: 'ecrits', a: 'anciens', obj: 'Rapports classés', txt: "Une fois le rapport relu, l'agent le classe avec les anciens rapports. L'agent des appels d'offres s'en sert ensuite." } },
    { id: 'entretiens', ia: { de: 'ecrits', a: 'chiffres', obj: 'Entretiens menés', txt: "L'agent des écrits signale chaque entretien à l'agent des chiffres, qui s'en sert pour vérifier les temps." } },
  ];
  // what each agent takes over, in the order we propose them. lignes: the tasks of the audit and their hours per week.
  const reprises = [
    { agent: 'ecrits', lignes: [["Les comptes rendus d'entretien", 17], ['La mise en forme des rapports', 36]] },
    { agent: 'chiffres', lignes: [['Les temps, de la saisie à la facturation', 10]] },
    { agent: 'offres', lignes: [["Les références pour les appels d'offres", 6]] },
  ];
  // ia: estimated hours once the agents work, from the same sums as the report slide (s-rapport).
  const temps = [
    { t: 'Mettre les rapports à la forme du cabinet', h: 36, ia: 5, pese: true },
    { t: "Rédiger les comptes rendus d'entretien", h: 17, ia: 4, pese: true },
    { t: 'Saisir puis recopier les temps', h: 10, ia: 2, pese: true },
    { t: "Répondre aux appels d'offres", h: 8, ia: 8 },
    { t: "Retrouver les références d'anciennes missions", h: 6, ia: 1, pese: true },
    { t: "Relire les rapports avant l'envoi", h: 6, ia: 6, pese: true },
    { t: 'Planifier les missions', h: 6, ia: 6 },
    { t: 'Relancer les factures impayées', h: 3, ia: 3 },
  ];
  // Claire's two rankings, asked on the first morning, and the first five lines of the survey, in hours per week for the whole firm.
  // ia: a task the agents take over.
  const priorites = {
    pense: ['Les missions chez les clients', "L'écriture des rapports", "Les appels d'offres", 'Le planning des missions', 'La mise en forme des rapports'],
    voulu: ['Les missions chez les clients', 'Le suivi des clients', "Les appels d'offres", "L'écriture des rapports", 'Le suivi des consultants'],
    releves: [
      { t: 'Les missions chez les clients', h: 114 },
      { t: 'La mise en forme des rapports', h: 36, ia: true },
      { t: "L'écriture des rapports", h: 30 },
      { t: 'Les comptes rendus', h: 17, ia: true },
      { t: 'Les rendez-vous avec les prospects', h: 14 },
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
  return { categories, personnes, externes, outils, donnees, agents, groupes, carte, flux, reprises, temps, priorites, matrice };
})();
