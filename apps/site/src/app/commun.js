const ETAPES = {
  'rendez-vous': {
    id: 'rendez-vous',
    titre: 'Le premier rendez-vous',
    texte: "Au moins deux heures, sans frais, pour comprendre où vous en êtes avec l'IA, et ce que vous en attendez.",
  },
  audit: {
    id: 'audit',
    titre: "L'audit, dans vos locaux",
    texte: "Savoir qui fait quoi chez vous, et où l'IA vous fait gagner du temps.",
    lien: 'audit/',
  },
  'rapport-audit': {
    id: 'rapport-audit',
    titre: "Le rapport d'audit et sa présentation",
    texte: "La carte de qui fait quoi, puis la même avec l'IA. Nous choisissons ensemble ce qui vous apporte le plus.",
    lien: 'demo/audit/',
    logos: ['rapport-audit'],
  },
  formation: {
    id: 'formation',
    titre: 'La formation',
    texte: "Chacun comprend ce que l'IA change dans son travail, et repart avec une de ses tâches automatisée.",
    lien: 'formation-ia/',
  },
  outils: {
    id: 'outils',
    titre: 'Vos outils sur mesure, ou vos agents',
    texte: 'Nous les construisons avec vos équipes. Parfois, quelques skills suffisent.',
    lien: 'outils-sur-mesure/',
  },
  'formation-outil': {
    id: 'formation-outil',
    titre: 'La formation à vos outils',
    texte: "Nous formons chacun aux outils et aux agents mis en place, pour que personne ne reste de côté.",
  },
  'rapport-mensuel': {
    id: 'rapport-mensuel',
    titre: 'Le rapport mensuel',
    texte: "Chaque mois, un rapport sur ce qui change dans l'IA, et ce que nous vous proposons d'améliorer chez vous.",
    lien: 'suivi-ia/',
    logos: ['rapport-mensuel'],
  },
};

export const PARCOURS = Object.values(ETAPES);

export const ACCOMPAGNEMENT = [
  {
    id: 'origine',
    titre: 'Les machines savent maintenant raisonner',
    texte: "Ce changement bouleverse la société et l'économie, à une vitesse vertigineuse.",
  },
  {
    id: 'vous',
    titre: 'Vous vous demandez comment en tirer le meilleur parti',
    icone: 'bulle',
    questions: [
      "Qu'est-ce que l'IA change pour moi ?",
      "J'ai une idée, mais comment la mettre en place ?",
      'Copilot, GitLab Duo, Mistral ou OpenAI ?',
      'Comment en parler à mes équipes ?',
      'Et mes données ?',
    ],
    texte: "Pour y répondre, nous vous accompagnons.",
  },
  {
    id: 'point',
    titre: 'Vous faites le point avec nous',
    texte: "Nous faisons un audit dans votre entreprise : l'état des lieux, puis le plan de votre accompagnement.",
    lien: { nom: "L'audit", icone: 'rapport-audit', chemin: 'audit/', ancre: 'audit', voir: 'Voir comment nous réalisons un état des lieux' },
  },
  {
    id: 'besoins',
    titre: 'Différentes façons de vous accompagner',
    texte: "L'état des lieux nous donne les clés pour savoir comment l'IA peut bénéficier à votre entreprise. Voici les axes sur lesquels nous pourrions vous accompagner.",
    branches: [
      { nom: 'La formation de vos équipes', texte: 'Des journées de formation, par groupes de 8 personnes.', icone: 'formation', chemin: 'formation-ia/', ancre: 'formation', voir: 'Découvrir nos formations' },
      { nom: 'Vos outils sur mesure et vos agents', texte: "Nous développons vos outils et intégrons l'IA dans vos logiciels.", icone: 'outil', chemin: 'outils-sur-mesure/', ancre: 'outils', voir: 'Voir comment nous construisons vos outils sur mesure', montre: 'ia', plus: { voir: 'Comment fonctionnent nos agents IA', chemin: 'agent-ia/', ancre: 'agent' } },
      { nom: 'Les process et moyens de production', texte: 'Un accompagnement sur la transformation de vos process et de votre business.', icone: 'parcours', montre: 'logiciels' },
      { nom: 'La gouvernance et la sécurité de vos données', icone: 'cadenas', chemin: 'donnees-ia/', ancre: 'donnees', voir: 'En savoir plus sur la gouvernance de vos données', montre: 'film' },
    ],
  },
  {
    id: 'rester',
    titre: 'Une fois votre entreprise transformée, nous ne vous laissons pas tomber',
    texte: "L'IA ne s'arrête pas. Pour que votre entreprise suive, nous vous accompagnons sur le long terme.",
    choix: 'Selon le format que vous choisissez :',
    lien: { nom: 'Le rapport mensuel', texte: "Chaque mois, vous recevez les nouveautés de l'IA, triées pour votre entreprise.", icone: 'rapport-mensuel', chemin: 'suivi-ia/', ancre: 'suivi', voir: 'Voir un exemple de rapport mensuel' },
    branches: [
      { nom: 'Vous nous confiez toute la partie IA', texte: 'Nous appliquons les nouveautés pour votre entreprise.', icone: 'cle' },
      { nom: 'Ou vous faites évoluer vos outils vous-mêmes', texte: 'Nous vous tenons informés, et vos équipes prennent le relais sur la transformation.', icone: 'reglages' },
    ],
  },
];

export const NOUVEAUTES = [
  {
    id: 'gpt-live-1',
    titre: 'GPT‑Live‑1',
    texte: "Un nouveau modèle d'IA qui tient une discussion à voix haute, en temps réel. Nous proposons de l'essayer pour l'accueil téléphonique.",
    logos: ['openai'],
    date: '2026-09-10',
    source: 'https://openai.com/index/introducing-gpt-live-1-in-the-api/',
  },
  {
    id: 'gpt-6-2-astra',
    titre: 'GPT‑6.2 Astra',
    texte: 'Un modèle 20 % moins cher que le précédent, et plus performant. Nous proposons de le brancher sur vos outils.',
    logos: ['openai'],
    date: '2026-11-17',
    source: 'https://openai.com/index/introducing-gpt-6-2-astra-sol/',
  },
  {
    id: 'grok-build',
    titre: 'Grok Build',
    texte: "Un outil fait pour les développeurs, dont un cabinet de conseil n'a pas l'usage. Nous faisons le tri, pour que vous ne passiez pas votre temps à suivre l'actualité de l'IA.",
    logos: ['grokbot'],
    date: '2026-11-30',
    source: 'https://grok.com/news/cursor-is-now-grok-build',
  },
  {
    id: 'claude-opus-5-5',
    titre: 'Claude Opus 5.5',
    texte: 'Un nouveau modèle qui rend des présentations plus lisibles que le précédent. Nous montrons à vos équipes comment lui confier les leurs.',
    logos: ['claude'],
    date: '2026-09-22',
    source: 'https://www.anthropic.com/news/claude-opus-5-5',
  },
  {
    id: 'voxtral-3',
    titre: 'Voxtral 3',
    texte: "Des modèles français, que vous pouvez installer chez vous en toute sécurité. Ils transcrivent une réunion et notent qui parle. Nous proposons de les essayer pour vos comptes rendus, et montrons à vos équipes comment s'en servir.",
    logos: ['mistral'],
    date: '2026-10-20',
    source: 'https://docs.mistral.ai/resources/release-note/2026-10-20-voxtral-3-audio-family-release',
  },
  {
    id: 'gemini-4-live-translate',
    titre: 'Gemini 4 Live Translate',
    texte: "Un modèle qui traduit une conversation en direct, dans plus de 70 langues. Nous proposons de l'essayer avec vos clients étrangers.",
    logos: ['gemini'],
    date: '2026-12-02',
    source: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/',
  },
];

export const DEFINITIONS = {
  formation: "En une journée, chacun comprend ce que l'IA change dans son travail et repart avec une de ses tâches automatisée.",
  skill: "Un skill décrit votre façon de faire une tâche simple, pour que l'IA la refasse comme vous.",
  outil: "Un outil sur mesure est un logiciel fait pour votre métier, avec une interface adaptée. Des agents y prennent les tâches répétitives que personne n'aime faire.",
  agent: "Un agent reçoit une tâche et la mène jusqu'au bout, dans les logiciels que vous utilisez déjà.",
  rapport: ETAPES['rapport-mensuel'].texte,
  donnees: "Au-delà du RGPD, vous fixez le contrôle sur vos données, et nous sécurisons les agents en conséquence.",
};

export const ANNONCES = {
  audit: "Voici un exemple de rapport d'audit",
  outil: "Voici une démo interactive d'un outil que nous pourrions développer pour vous",
};

const CHOIX = {
  id: 'rapport-audit',
  titre: "En nous basant sur le rapport d'audit, nous choisissons ensemble :",
  lien: ETAPES['rapport-audit'].lien,
  lienTexte: ANNONCES.audit,
  logos: ETAPES['rapport-audit'].logos,
};

export const CONSTRUCTION_OUTIL = {
  titre: "Comment nous construisons ce genre d'outil",
  voie: 'Un outil sur mesure',
  etapes: [
    CHOIX,
    {
      id: 'conception',
      titre: 'Nous le concevons avec vos équipes',
      texte: "Avec ceux qui s'en serviront chaque jour.",
    },
    {
      id: 'essais',
      titre: "Une nouvelle version à quelques jours d'intervalle",
      texte: "Vos équipes l'essaient, nous l'ajustons, jusqu'à ce qu'il colle à leur travail.",
      logos: ['boucle'],
    },
    ETAPES['formation-outil'],
    { ...ETAPES['rapport-mensuel'], texte: "Chaque mois, ce qui change dans l'IA, et les adaptations à faire sur votre outil." },
  ],
};

export const BRANCHE_LEGERE = {
  titre: "Et si un outil sur mesure, c'était trop ?",
  depart: 'rapport-audit',
  etapes: [
    {
      id: 'skills',
      titre: 'La formation, et un ou deux skills',
      texte: 'Dans Claude ou Mistral, ils suffisent pour les tâches simples de tous les jours.',
      lien: 'formation-ia/',
      logos: ['claude', 'mistral', 'skill'],
    },
    {
      id: 'agent',
      titre: 'Un agent dans vos logiciels',
      texte: 'Un agent du marché travaille dans les outils que vous gardez.',
    },
  ],
  sortie: {
    titre: 'Les agents IA',
    texte: 'Ce que fait un agent, et comment nous le déployons chez vous.',
    lien: 'agent-ia/',
  },
};

export const DEPLOIEMENT_AGENT = {
  titre: 'Comment nous déployons un agent chez vous',
  voie: 'Un agent central pour votre entreprise',
  etapes: [
    CHOIX,
    {
      id: 'tache',
      titre: 'La tâche, écrite comme vous la faites',
      texte: "Avec vos exemples, puis nous corrigeons l'agent jusqu'à ce que le résultat vous convienne.",
      logos: ['document', 'boucle'],
    },
    {
      id: 'acces',
      titre: "Il s'adapte à vos logiciels, internes et externes",
      texte: 'Avec des accès sécurisés, limités à ce dont sa tâche a besoin. Il reprend alors les tâches répétitives.',
      logos: ['cadenas', 'gmail', 'slack', 'odoo'],
    },
    {
      id: 'validation',
      titre: "Vous validez ce qu'il prépare",
      texte: 'Une personne de votre équipe en reste responsable. Certaines tâches tournent sans validation.',
    },
    ETAPES['formation-outil'],
    {
      id: 'maintenance',
      titre: 'Hébergé chez vous, en Europe, ou chez son éditeur',
      texte: "Chez son éditeur, seulement avec votre accord. Nous le maintenons, ou formons vos équipes techniques à le faire.",
      logos: ['serveur', 'europe'],
    },
    { ...ETAPES['rapport-mensuel'], texte: "Chaque mois, ce qui change dans l'IA, et les adaptations à faire sur votre agent." },
  ],
  depart: 'rapport-audit',
  branches: [
    {
      titre: 'Un agent sur le poste de chaque employé',
      etapes: [
        {
          id: 'tache-planifiee',
          titre: 'Un skill et une tâche planifiée',
          texte: "Sur Mistral, par exemple, un petit agent refait chaque jour la même tâche sur le poste d'un employé.",
          logos: ['mistral', 'skill', 'tache-planifiee'],
        },
      ],
    },
    {
      titre: "Et s'il faut plus qu'un agent ?",
      texte: DEFINITIONS.outil,
      sortie: { titre: 'Un outil sur mesure', lien: 'outils-sur-mesure/' },
    },
  ],
};
