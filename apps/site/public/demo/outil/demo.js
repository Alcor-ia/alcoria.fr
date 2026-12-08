(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const attendre = (ms) => new Promise((r) => setTimeout(r, (calme ? ms / 6 : ms) * (etat.visite ? 1.6 : 1)));

  const AGENTS = { lecteur: 'Lecteur', archiviste: 'Archiviste', redacteur: 'Rédacteur', verificateur: 'Vérificateur', maquettiste: 'Maquettiste' };
  const etiquette = (nom) => nom && `Agent ${nom.toLowerCase()}`;
  const CONSTATS = [
    "Le quai de réception reçoit l'essentiel des camions entre 9 h et 11 h. Trois véhicules s'y présentent souvent en même temps, pour deux portes. Les palettes attendent alors au sol et gênent le passage des préparateurs.",
    "Le réapprovisionnement des emplacements de préparation se fait l'après-midi. Le matin, quand les commandes sont les plus nombreuses, les préparateurs trouvent des emplacements vides et attendent un cariste.",
    "L'entrepôt compte deux chariots pour six préparateurs. Cartonnages Ferlanne connaissait la même situation en 2024. Réapprovisionner la veille au soir avait alors suffi.",
  ];
  const SYNTHESE = "Les retards viennent de l'organisation du quai et du réapprovisionnement.";
  const ETAPES = ['Envoyer à Marc', 'Relire à la place de Marc', 'Valider à la place de Claire', 'Partager au client', 'Signer à la place du client'];
  const ETATS = ['Brouillon', 'En relecture', 'Relu par Marc', 'Validé par Claire', 'Partagé au client', 'Signé et archivé'];

  const doc = $('#doc'), defile = $('#defile'), quaiActions = $('#quai-actions'), activite = $('#activite');
  const etat = { appel: true, occupe: false, visite: false, attente: new Set(), envoi: 0, trace: [], depuis: 0, sale: false };

  const bouton = (nom) => $(`[data-action="${nom}"]`);
  const voir = (el, bloc = 'center') => el.scrollIntoView({ block: bloc, behavior: calme ? 'auto' : 'smooth' });

  function statut(id, texte, actif) {
    const b = $(`.agents [data-agent="${id}"]`);
    b.classList.toggle('actif', !!actif);
    $('em', b).textContent = texte;
  }

  function repos(id) {
    statut(id, $(`.agents [data-agent="${id}"] em`).dataset.repos, false);
  }

  function clore() {
    const t = etat.trace[etat.trace.length - 1];
    if (t && t.ms == null) t.ms = performance.now() - etat.depuis;
  }

  function dire(id, texte, suite) {
    if (!suite) clore();
    $$('.agents .actif').forEach((b) => repos(b.dataset.agent));
    statut(id, texte, true);
    if (suite) etat.trace[etat.trace.length - 1].texte = texte;
    else { etat.trace.push({ id, texte, ms: null }); etat.depuis = performance.now(); }
    $('b', activite).textContent = AGENTS[id];
    $('span', activite).textContent = texte;
    activite.classList.remove('change');
    void activite.offsetWidth;
    activite.classList.add('change');
  }

  function debut(nom) {
    etat.occupe = true;
    etat.sale = true;
    etat.trace = [];
    quaiActions.hidden = true;
    activite.hidden = false;
    $$('button', quaiActions).forEach((b) => { b.disabled = true; });
    $$('.source[aria-expanded="true"]').forEach((s) => { s.setAttribute('aria-expanded', 'false'); s.parentElement.style.minHeight = ''; });
    if (document.body.dataset.vue !== 'rapport') aller('rapport');
    bouton(nom).dataset.cours = '1';
  }

  function fin(nom, agentEnAttente) {
    clore();
    $$('.agents .actif').forEach((b) => repos(b.dataset.agent));
    if (agentEnAttente) {
      statut(agentEnAttente, 'Attend votre décision', false);
      etat.attente.add(nom);
    } else {
      bouton(nom).classList.add('fini');
    }
    delete bouton(nom).dataset.cours;
    etat.occupe = false;
    activite.hidden = true;
    rafraichir();
    tracer();
  }

  function rafraichir() {
    $$('button', quaiActions).forEach((b) => {
      b.disabled = etat.occupe || b.classList.contains('fini') || etat.attente.has(b.dataset.action);
    });
    const pret = !etat.occupe && !$('button:not(.fini)', quaiActions);
    quaiActions.hidden = etat.occupe || pret;
    $('#quai-fin').hidden = !pret || etat.envoi > 0;
    $('#quai').hidden = pret && etat.envoi > 0;
  }

  function tracer() {
    const duree = (ms) => (ms / 1000).toFixed(1).replace('.', ',') + ' s';
    $('#trace-liste').innerHTML = etat.trace.map((t) => `<li><b>${AGENTS[t.id]}</b><span>${t.texte}</span><time>${duree(t.ms || 0)}</time></li>`).join('');
    $('#trace').hidden = !etat.trace.length;
  }

  const ICONES = { tete: 'tete', cherche: 'cherche', compare: 'compare', plume: 'redacteur', pdf: 'pdf', base: 'base', chevron: 'chevron-bas' };
  const svg = (n, t = 14) => `<svg width="${t}" height="${t}" aria-hidden="true"><use href="icones.svg#${ICONES[n]}"/></svg>`;
  const logo = (n) => `<img src="logos/${n}.webp" alt="" width="16" height="16">`;
  const PENSEES = {
    lecteur: { sources: 3, pas: [
      { logo: 'teams', titre: "Ouvre l'enregistrement Teams", detail: "Entretien avec le chef de quai, 3 décembre, 42 min", res: [['teams', 'Transcription, 6 200 mots']] },
      { logo: 'sharepoint', titre: 'Lit la photo du tableau blanc', detail: 'Missions › Ardevon › atelier-03-12.jpg', res: [['sharepoint', '12 post-it lus']] },
      { logo: 'outlook', titre: 'Cherche dans la messagerie de Nadia', detail: '« Ardevon quai »', res: [['outlook', 'Chef de quai, 4 déc.'], ['outlook', 'Responsable logistique, 5 déc.']] },
    ] },
    redacteur: { sources: 5, pas: [
      { icone: 'cherche', titre: "Demande à l'Archiviste des cas proches", detail: '212 rapports du cabinet', res: [['sharepoint', 'Cartonnages Ferlanne, 2024, p. 12'], ['sharepoint', 'Menuiseries Vauclarin, 2025']] },
      { icone: 'plume', titre: 'Reprend le style du cabinet', detail: '8 rapports récents de Nadia' },
    ] },
    verificateur: { sources: 2, pas: [
      { logo: 'excel', titre: 'Ouvre le tableur de suivi', detail: 'Suivi commandes 2026.xlsx, onglet Novembre', res: [['excel', 'Retards de novembre : 16 %']] },
      { logo: 'odoo', titre: "Interroge le logiciel d'entrepôt", detail: 'Odoo Inventaire, commandes de novembre', res: [['odoo', '410 commandes par jour']] },
      { icone: 'compare', titre: 'Compare avec le rapport', detail: '4 chiffres', res: [[null, '1 écart à montrer à Nadia']] },
    ] },
    archiviste: { sources: 14, pas: [
      { logo: 'sharepoint', titre: 'Cherche les synthèses validées par Claire', detail: 'Missions › Rapports signés', res: [['sharepoint', '14 synthèses']] },
      { icone: 'tete', titre: "Repère ce qu'elles ont en commun", detail: 'Phrases courtes, la cause en premier' },
    ] },
    maquettiste: { sources: 1, pas: [
      { logo: 'sharepoint', titre: 'Prend le gabarit du cabinet', detail: 'Gabarit Miralande 2026.dotx' },
      { icone: 'pdf', titre: 'Prépare le PDF', detail: '6 pages, sommaire et numéros de page' },
    ] },
    range: { sources: 1, pas: [
      { logo: 'sharepoint', titre: 'Range le rapport signé', detail: 'Missions › Ardevon › Rapport signé.pdf' },
      { icone: 'base', titre: "Ajoute le rapport à l'index", detail: '213 rapports' },
    ] },
  };

  async function reflechir(hote, cles) {
    const pas = cles.flatMap((c) => PENSEES[c].pas.map((p) => ({ ...p, agent: c in AGENTS ? c : 'archiviste' })));
    const sources = cles.reduce((n, c) => n + PENSEES[c].sources, 0);
    const carte = document.createElement('div');
    carte.className = 'pensee';
    carte.innerHTML = `<p class="pensee-tete">${svg('tete')}<span class="miroir">Réflexion</span>${svg('chevron', 13)}</p><ol class="pensee-pas"></ol><p class="pensee-sources" hidden>${sources} source${sources > 1 ? 's' : ''} utilisée${sources > 1 ? 's' : ''}</p>`;
    const liste = $('ol', carte), t0 = performance.now();
    const lignes = pas.map((p) => {
      const li = document.createElement('li');
      li.className = 'attente';
      li.innerHTML = `<span class="pas-icone">${p.logo ? logo(p.logo) : svg(p.icone)}</span><div><p class="pas-titre"></p><div class="pas-suite"><p class="pas-detail"></p><p class="pas-res"></p></div></div><i class="pas-etat"></i>`;
      $('.pas-titre', li).textContent = p.titre;
      $('.pas-detail', li).textContent = p.detail;
      liste.append(li);
      return li;
    });
    hote.append(carte);
    for (let i = 0; i < pas.length; i++) {
      const p = pas[i], li = lignes[i];
      li.className = 'actif';
      dire(p.agent, p.titre);
      await attendre(800);
      for (const [l, texte] of p.res || []) {
        const b = document.createElement('span');
        b.className = 'badge';
        b.innerHTML = l ? logo(l) : '';
        b.append(texte);
        $('.pas-res', li).append(b);
        await attendre(220);
      }
      li.className = 'fait';
      await attendre(140);
    }
    $('.miroir', carte).textContent = `Réfléchi pendant ${Math.max(1, Math.round((performance.now() - t0) / 1000))} s`;
    $('.miroir', carte).classList.remove('miroir');
    $('.pensee-sources', carte).hidden = false;
    return carte;
  }

  async function prononcer(cible, texte) {
    const dit = document.createElement('span'), reste = document.createElement('span');
    reste.className = 'a-dire';
    cible.replaceChildren(dit, reste);
    let n = 0;
    for (const mot of texte.split(/(?<= )/)) {
      n += mot.length;
      dit.textContent = texte.slice(0, n);
      reste.textContent = texte.slice(n);
      await attendre(mot.length * 26);
    }
    cible.classList.add('dite');
  }

  async function ecrire(cible, texte, nom) {
    const noeud = document.createTextNode('');
    const caret = document.createElement('span');
    caret.className = 'caret';
    caret.dataset.drapeau = etiquette(nom);
    cible.hidden = false;
    cible.append(noeud, caret);
    for (let i = 0; i < texte.length; i += 3) {
      noeud.data = texte.slice(0, i + 3);
      if (i % 60 === 0) caret.scrollIntoView({ block: 'nearest' });
      await attendre(16);
    }
    await attendre(260);
    caret.remove();
  }

  async function penserSeul(cles) {
    if (etat.visite) return;
    const carte = await reflechir($('#quai'), cles);
    await attendre(700);
    carte.classList.add('part');
    setTimeout(() => carte.remove(), 260);
  }

  const actions = {
    async constats() {
      debut('constats');
      await penserSeul(['lecteur', 'redacteur']);
      const zone = $('#constats'), notes = $('#notes');
      voir($('#s-constats'), 'start');
      notes.classList.add('lue');
      dire('redacteur', 'Écrit trois constats à partir des notes');
      await attendre(350);
      zone.hidden = false;
      zone.classList.add('attente');
      const blocs = $$('.constat', zone);
      for (let i = 0; i < blocs.length; i++) {
        await ecrire($('p', blocs[i]), CONSTATS[i], AGENTS.redacteur);
        $('.source', blocs[i]).hidden = false;
        await attendre(240);
      }
      $('#c-constats').hidden = false;
      $('#c-constats').scrollIntoView({ block: 'nearest' });
      fin('constats', 'redacteur');
    },

    async chiffres() {
      debut('chiffres');
      await penserSeul(['verificateur']);
      voir($('#s-chiffres'));
      const nombres = $$('[data-n]');
      let ecart = false;
      for (let i = 0; i < nombres.length; i++) {
        const n = nombres[i];
        dire('verificateur', `Vérifie les chiffres, ${i + 1} sur ${nombres.length}`, i > 0);
        n.classList.add('vise');
        n.dataset.drapeau = etiquette(AGENTS.verificateur);
        await attendre(520);
        n.classList.remove('vise');
        delete n.dataset.drapeau;
        const faux = !!$('[data-rev-chiffre]:not(.garde)', n);
        n.classList.add(faux ? 'faux' : 'juste');
        ecart = ecart || faux;
      }
      if (!ecart) return fin('chiffres');
      $$('[data-rev-chiffre]').forEach((r) => { r.classList.add('attente'); $('ins', r).hidden = false; });
      $('#m-chiffres').hidden = false;
      $('#m-chiffres').scrollIntoView({ block: 'nearest' });
      fin('chiffres', 'verificateur');
    },

    async synthese() {
      debut('synthese');
      await penserSeul(['archiviste']);
      const rev = $('#rev-synthese'), ins = $('ins', rev);
      voir($('#s-synthese'));
      dire('redacteur', 'Raccourcit une phrase');
      await attendre(350);
      rev.classList.add('attente');
      ins.textContent = '';
      await ecrire(ins, SYNTHESE, AGENTS.redacteur);
      $('#m-synthese').hidden = false;
      fin('synthese', 'redacteur');
    },

    async forme() {
      debut('forme');
      await penserSeul(['maquettiste']);
      defile.scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' });
      dire('maquettiste', 'Applique le gabarit du cabinet');
      await attendre(350);
      for (const bloc of $$('.bloc', doc)) {
        bloc.dataset.drapeau = etiquette(AGENTS.maquettiste);
        bloc.scrollIntoView({ block: 'nearest' });
        await attendre(380);
        bloc.classList.add('fait');
        await attendre(420);
        delete bloc.dataset.drapeau;
      }
      doc.classList.add('net');
      dire('maquettiste', 'Prépare le PDF, 6 pages');
      await attendre(1100);
      fin('forme');
    },
  };

  const decisions = {
    constats(garde) {
      const zone = $('#constats');
      $('#c-constats').hidden = true;
      zone.classList.remove('attente');
      if (garde) { $('#notes').hidden = true; return; }
      zone.hidden = true;
      $$('.constat p', zone).forEach((p) => { p.textContent = ''; });
      $$('.source', zone).forEach((s) => { s.hidden = true; });
      $('#notes').classList.remove('lue');
    },
    chiffres(garde) {
      $('#m-chiffres').hidden = true;
      $$('[data-rev-chiffre]').forEach((r) => {
        r.classList.remove('attente');
        r.classList.toggle('garde', garde);
        $('ins', r).hidden = !garde;
        const n = r.closest('.n');
        n.classList.remove('faux');
        n.classList.toggle('juste', garde);
      });
    },
    synthese(garde) {
      const rev = $('#rev-synthese');
      $('#m-synthese').hidden = true;
      rev.classList.remove('attente');
      rev.classList.toggle('garde', garde);
      $('ins', rev).hidden = !garde;
    },
  };

  function decider(nom, garde) {
    if (!etat.attente.has(nom)) return;
    decisions[nom](garde);
    etat.attente.delete(nom);
    repos(nom === 'chiffres' ? 'verificateur' : 'redacteur');
    bouton(nom).classList.toggle('fini', garde || nom === 'chiffres');
    rafraichir();
  }

  function aller(vue, id) {
    Object.assign(etat, { vue, id });
    document.body.dataset.vue = vue;
    for (const v of ['rapport', 'jour', 'mission', 'piece']) $(`.vue-${v}`).hidden = v !== vue;
    if (vue === 'piece') peindrePiece(id);
    peindreListes();
    const [nom, role] = vue === 'rapport' ? ['Nadia', 'Consultante'] : ['Claire', 'Dirigeante'];
    $('#qui i').textContent = nom[0];
    $('#qui b').textContent = nom;
    $('#qui small').textContent = role;
    $('#envoyer').hidden = vue !== 'rapport';
    defile.scrollTop = 0;
  }

  function ouvrir(nom, agent) {
    fermer();
    const volet = $(`#volet-${nom}`);
    volet.hidden = false;
    $('#voile').hidden = false;
    etat.agent = agent;
    if (agent) peindreAgent(agent);
    $('.volet-corps', volet).scrollTop = 0;
    if (nom === 'envoi') peindre();
  }

  function fermer() {
    $$('.volet').forEach((v) => { v.hidden = true; });
    $('#voile').hidden = true;
  }

  function peindre() {
    $$('#parcours li').forEach((li, i) => {
      li.classList.toggle('passe', i < etat.envoi);
      li.classList.toggle('ici', i === etat.envoi && etat.envoi < 6);
    });
    const b = $('#avancer');
    b.disabled = etat.envoi >= 5;
    b.textContent = ETAPES[etat.envoi] || 'Rapport signé et archivé';
    const libelle = ETATS[Math.min(etat.envoi, 5)];
    const ton = ['', 'cours'][etat.envoi] ?? 'fait';
    $$('.etat').forEach((e) => { e.textContent = libelle; e.dataset.ton = ton; });
    Object.assign(PIECES.rapport, { etat: libelle, ton });
    Object.assign(MISSIONS.ardevon, { etat: etat.envoi ? libelle : 'Rapport en rédaction', ton });
    peindreListes();
  }

  async function avancer() {
    if (etat.envoi >= 5) return;
    etat.sale = true;
    etat.envoi += 1;
    peindre();
    rafraichir();
    if (etat.envoi === 5) {
      await attendre(900);
      etat.envoi = 6;
      peindre();
    }
  }

  async function presser(b) {
    b.classList.add('presse');
    await attendre(180);
    b.classList.remove('presse');
    b.click();
  }

  const LIEUX = {
    serveur: ['Sur le serveur du cabinet', 'Rien ne sort du cabinet.', 'sur le serveur du cabinet'],
    europe: ['Par une API, en Europe', "Le texte passe par l'API du fournisseur, sur des serveurs en Europe.", 'par une API en Europe'],
  };
  const FOURNISSEURS = { mistral: 'Mistral', claude: 'Anthropic', gemini: 'Google', aws: 'AWS', azure: 'Azure', google: 'Google Cloud' };
  const MODELES = {
    'mistral-small': { nom: 'Mistral Small', par: 'mistral', lieu: 'serveur', pour: 'Lire, classer, retrouver' },
    'mistral-large': { nom: 'Mistral Large', par: 'mistral', lieu: 'serveur', pour: 'Rédiger et comparer' },
    'claude-sonnet': { nom: 'Claude Sonnet 5.5', par: 'claude', lieu: 'europe', chez: ['aws', 'azure'], pour: 'Rédiger dans le style du cabinet' },
    'claude-opus': { nom: 'Claude Opus 5.5', par: 'claude', lieu: 'europe', chez: ['aws', 'azure'], pour: 'Les rapports longs' },
    'gemini-flash': { nom: 'Gemini Flash', par: 'gemini', lieu: 'europe', chez: ['google'], pour: 'Lire les photos et les schémas' },
  };
  const marque = (nom, taille = 20) => `<img src="logos/${nom}.webp" alt="${FOURNISSEURS[nom]}" title="${FOURNISSEURS[nom]}" width="${taille}" height="${taille}">`;
  const OUTILS = { teams: 'Teams', sharepoint: 'SharePoint', outlook: 'Outlook', excel: 'Excel', odoo: 'Odoo' };
  const REGLAGES = {
    lecteur: { role: 'Transcrit les entretiens et lit les photos de tableaux blancs.', modele: 'mistral-small', acces: { teams: 'Enregistrements des entretiens', sharepoint: 'Photos et fichiers de la mission', outlook: "Messagerie de l'auteur du rapport" }, consignes: "Transcrire mot pour mot, sans corriger.\nNoter la minute de chaque passage.\nSignaler ce qui est inaudible.", accord: ["Montrer la transcription à l'auteur avant de s'en servir", false] },
    archiviste: { role: 'Retrouve les passages utiles dans 212 rapports et 480 comptes rendus.', modele: 'mistral-small', acces: { sharepoint: 'Rapports signés et comptes rendus', outlook: 'Agenda du cabinet', odoo: 'Facturation' }, consignes: "Chercher d'abord dans les rapports signés.\nDonner le client, l'année et la page.\nNe rien citer d'un rapport confidentiel.", accord: ['Ranger un rapport signé sans demander', true] },
    redacteur: { role: 'Écrit dans le style du cabinet et cite chaque source.', modele: 'claude-sonnet', acces: { sharepoint: 'Rapports récents du cabinet' }, consignes: "Phrases courtes, la cause en premier.\nUne source pour chaque constat.\nPas de jargon de consultant.", accord: ["Attendre l'accord de l'auteur avant d'écrire dans le rapport", true] },
    verificateur: { role: "Compare chaque chiffre avec le tableur de suivi et le logiciel d'entrepôt.", modele: 'mistral-small', acces: { excel: 'Tableurs de suivi', odoo: "Logiciel d'entrepôt du client" }, consignes: "Comparer chaque chiffre avec sa source.\nMontrer l'écart, ne pas corriger seul.\nDire d'où vient le chiffre faux.", accord: ["Corriger un chiffre seulement avec l'accord de l'auteur", true] },
    maquettiste: { role: 'Applique le gabarit du cabinet et exporte en PDF.', modele: null, acces: { sharepoint: 'Gabarits du cabinet' }, consignes: "Gabarit Miralande 2026.\nUn sommaire à partir de quatre pages.\nNuméroter les pages.", accord: ['Mettre en page sans demander', true] },
  };
  for (const r of Object.values(REGLAGES)) r.ouverts = new Set(Object.keys(r.acces));

  const MISSIONS = {
    malaure: { client: 'Vergers de Malaure', quoi: 'Schéma directeur logistique', etat: 'À relire par vous', ton: 'cours', avance: 95, responsable: 'Marc', echeance: 'Remise le mercredi 9 décembre',
      point: "Le rapport final est prêt. Marc l'a relu hier et le Vérificateur a contrôlé ses 23 chiffres. Il ne manque que votre validation avant l'envoi au client.",
      taches: [{ texte: 'Relire et valider le rapport final', qui: 'Claire', quand: "Aujourd'hui", piece: 'malaure-rapport' }, { texte: 'Préparer la réunion de restitution', qui: 'Marc', quand: 'Mercredi' }, { texte: 'Relire le rapport', qui: 'Marc', quand: 'Hier', fait: true }],
      pieces: ['malaure-rapport', 'malaure-relecture'],
      journal: [['Hier, 17 h 40', 'Marc', 'a terminé sa relecture'], ['Hier, 17 h 42', 'Vérificateur', 'a contrôlé 23 chiffres, sans écart'], ['Ce matin, 7 h 30', 'Archiviste', 'a préparé le résumé pour Claire']] },
    ardevon: { client: 'Transports Ardevon', quoi: "Diagnostic de l'entrepôt", etat: 'Rapport en rédaction', ton: '', avance: 80, responsable: 'Nadia', echeance: 'Remise le jeudi 10 décembre',
      point: 'Nadia termine le rapport. Les constats, les chiffres et la synthèse restent à confier aux agents. Marc relira ensuite.',
      taches: [{ texte: 'Terminer le rapport de diagnostic', qui: 'Nadia', quand: "Aujourd'hui", piece: 'rapport' }, { texte: 'Relire le rapport', qui: 'Marc', quand: 'Mercredi' }, { texte: "Valider le rapport avant l'envoi au client", qui: 'Claire', quand: 'Jeudi', piece: 'rapport' }, { texte: "Animer l'atelier avec l'équipe de l'entrepôt", qui: 'Nadia', quand: '3 décembre', fait: true }],
      pieces: ['rapport', 'ardevon-entretien'],
      journal: [['2 décembre', 'Nadia', "a passé la journée dans l'entrepôt"], ['3 décembre', 'Lecteur', "a transcrit l'entretien avec le chef de quai"], ["Aujourd'hui", 'Nadia', 'a modifié le rapport']] },
    sorgalis: { client: 'Sorgalis', quoi: "Réponse à l'appel d'offres", etat: 'Due vendredi', ton: '', avance: 60, responsable: 'Paul', echeance: 'Dépôt le vendredi 11 décembre à midi',
      point: "Paul rédige le mémoire technique. L'Archiviste a retrouvé quatre missions proches dans les rapports du cabinet. Le prix reste à fixer.",
      taches: [{ texte: 'Choisir les références à citer', qui: 'Paul', quand: "Aujourd'hui", piece: 'sorgalis-references' }, { texte: 'Finir le mémoire technique', qui: 'Paul', quand: 'Mercredi', piece: 'sorgalis-memoire' }, { texte: 'Fixer le prix de la proposition', qui: 'Claire', quand: 'Jeudi' }, { texte: 'Lire le cahier des charges', qui: 'Paul', quand: 'Jeudi dernier', fait: true }],
      pieces: ['sorgalis-memoire', 'sorgalis-references'],
      journal: [['Jeudi dernier', 'Paul', 'a lu le cahier des charges'], ['Vendredi', 'Archiviste', 'a retrouvé quatre missions proches'], ["Aujourd'hui", 'Paul', 'a repris le mémoire technique']] },
    ferlanne: { client: 'Cartonnages Ferlanne', quoi: 'Réorganisation des achats', etat: 'Signature en attente', ton: '', avance: 45, responsable: 'Marc', echeance: 'Bon de validation envoyé le 1er décembre',
      point: "Le rapport d'étape est parti le 1er décembre avec son bon de validation. Le client l'a ouvert deux fois et n'a pas signé. La consultation des fournisseurs attend cette signature.",
      taches: [{ texte: 'Relancer le client pour le bon de validation', qui: 'Claire', quand: "Aujourd'hui", piece: 'ferlanne-bon' }, { texte: 'Lancer la consultation des fournisseurs', qui: 'Marc', quand: 'Après la signature' }, { texte: "Envoyer le rapport d'étape", qui: 'Marc', quand: '1er décembre', fait: true }],
      pieces: ['ferlanne-etape', 'ferlanne-bon'],
      journal: [['1er décembre', 'Marc', "a envoyé le rapport d'étape et le bon de validation"], ['2 décembre', 'Le client', 'a ouvert le lien'], ['4 décembre', 'Le client', 'a ouvert le lien une seconde fois']] },
    vauclarin: { client: 'Menuiseries Vauclarin', quoi: "Plan de charge de l'atelier", etat: 'Démarrage', ton: '', avance: 20, responsable: 'Nadia', echeance: 'Premier jour sur place le lundi 14 décembre',
      point: "La mission commence lundi prochain. La note de cadrage est signée. Il reste à fixer les entretiens avec les chefs d'équipe.",
      taches: [{ texte: "Demander le planning de l'atelier des trois derniers mois", qui: 'Nadia', quand: "Aujourd'hui" }, { texte: "Fixer les entretiens avec les chefs d'équipe", qui: 'Nadia', quand: 'Mercredi' }, { texte: 'Faire signer la note de cadrage', qui: 'Claire', quand: 'Vendredi dernier', fait: true, piece: 'vauclarin-cadrage' }],
      pieces: ['vauclarin-cadrage'],
      journal: [['Vendredi dernier', 'Le client', 'a signé la note de cadrage'], ['Vendredi dernier', 'Archiviste', 'a rangé la note signée']] },
  };

  const RELANCE = "Bonjour,\n\nNous vous avons envoyé le rapport d'étape le 1er décembre, avec son bon de validation. Votre signature nous permet de lancer la consultation des fournisseurs.\n\nVoulez-vous que nous en parlions cette semaine ?\n\nBien cordialement,\nClaire";
  const PIECES = {
    rapport: { mission: 'ardevon', titre: "Diagnostic de l'entrepôt principal", type: 'Rapport de mission', etat: 'Brouillon', ton: '', icone: 'rapport' },
    'ardevon-entretien': { mission: 'ardevon', titre: 'Entretien avec le chef de quai', type: 'Transcription', etat: 'Transcrit par le Lecteur', ton: 'fait', icone: 'micro', meta: 'Enregistrement Teams · 42 minutes',
      corps: [['Passages retenus', { p: ['Le Lecteur a transcrit les 42 minutes. Le Rédacteur cite ces trois passages dans le rapport.'], citations: [['14<sup>e</sup> minute', "Entre 9 h et 11 h, j'ai trois camions qui arrivent ensemble et deux portes. Je pose les palettes où je peux."], ['21<sup>e</sup> minute', "Le réappro, on le fait l'après-midi. Le matin, tout le monde prépare."], ['33<sup>e</sup> minute', 'Avec deux chariots pour six, il y en a toujours quatre qui attendent.']] }]] },
    'malaure-rapport': { mission: 'malaure', titre: 'Schéma directeur logistique', type: 'Rapport final', etat: 'À relire par vous', ton: 'cours', icone: 'rapport', meta: 'Vergers de Malaure · Décembre 2026 · Confidentiel', action: 'valider',
      corps: [
        ['Synthèse', { p: ["Vergers de Malaure expédie ses fruits depuis deux sites, à douze kilomètres l'un de l'autre. Nous recommandons de regrouper la préparation des commandes sur le site de Malaure et de garder le second site pour le stockage long."] }],
        ['Ce que nous avons observé', { p: ['Les deux sites préparent les mêmes commandes, avec deux équipes et deux stocks. Un camion fait la navette quatre fois par jour. En septembre et en octobre, pendant la récolte, les quais du site principal sont pleins tout l\'après-midi.'] }],
        ['Chiffres clés', { table: [['Commandes expédiées par jour, en saison', '320', "Logiciel d'expédition, octobre"], ['Navettes entre les deux sites', '4 par jour', 'Observation des 12 et 13 novembre'], ['Commandes préparées sur deux sites', '1 sur 5', "Logiciel d'expédition, octobre"]] }],
        ['Recommandations', { ol: ['Regrouper la préparation des commandes sur le site de Malaure.', 'Réserver le second site au stockage long.', 'Recevoir la récolte le matin.'] }],
      ] },
    'malaure-relecture': { mission: 'malaure', titre: 'Relecture de Marc', type: 'Compte rendu', etat: 'Terminé', ton: 'fait', icone: 'note', meta: 'Dimanche 6 décembre · Trois remarques',
      corps: [['Remarques', { p: ['Marc a relu le rapport final hier. Ses trois remarques sont reprises dans le rapport.'], ol: ['Page 4 : préciser que les 320 commandes par jour valent pour la saison.', 'Page 9 : dire qui décide du calendrier des réceptions.', 'Page 12 : raccourcir la conclusion.'] }]] },
    'sorgalis-memoire': { mission: 'sorgalis', titre: 'Mémoire technique', type: "Réponse à l'appel d'offres", etat: 'Brouillon', ton: '', icone: 'rapport', meta: 'Sorgalis · Dépôt le 11 décembre à midi',
      corps: [
        ['Ce que demande Sorgalis', { p: ["Sorgalis veut réorganiser son magasin de pièces détachées, qui sert trois ateliers de maintenance. L'appel d'offres demande un diagnostic, puis un plan d'action sous trois mois."] }],
        ['Notre démarche', { ol: ['Deux semaines sur place, dans le magasin et les trois ateliers.', 'Un rapport de diagnostic, relu avec le responsable du magasin.', "Un plan d'action chiffré, présenté à la direction."] }],
        ['Références', { p: ['À compléter avec les références que Paul aura choisies.'] }],
        ['Prix', { p: ['À fixer par Claire, jeudi.'] }],
      ] },
    'sorgalis-references': { mission: 'sorgalis', titre: 'Références retrouvées', type: "Recherche de l'Archiviste", etat: 'Quatre missions proches', ton: 'fait', icone: 'archiviste', meta: 'Recherche dans 212 rapports · Vendredi 4 décembre',
      corps: [['Missions proches', { p: ["L'Archiviste a cherché les missions qui portaient sur un magasin ou un stock. Paul choisit celles que le mémoire citera."], table: [['Cartonnages Ferlanne', 'Magasin de matières', '2024'], ['Menuiseries Vauclarin', 'Stock de quincaillerie', '2025'], ['Vergers de Malaure', 'Diagnostic des expéditions', '2023'], ['Transports Ardevon', "Magasin de pièces de l'atelier", '2022']], tete: ['Client', 'Mission', 'Année'] }]] },
    'ferlanne-etape': { mission: 'ferlanne', titre: "Rapport d'étape", type: 'Rapport de mission', etat: 'Partagé au client', ton: 'fait', icone: 'rapport', meta: 'Cartonnages Ferlanne · 1er décembre 2026 · Confidentiel',
      corps: [
        ['Synthèse', { p: ["Cartonnages Ferlanne achète son carton à sept fournisseurs, sans contrat cadre. Trois d'entre eux livrent les mêmes qualités."] }],
        ['Constats', { ol: ['Chaque site passe ses propres commandes.', "Le prix d'une même qualité change d'un site à l'autre.", "Aucun fournisseur ne s'engage sur un délai."] }],
        ['Suite proposée', { ol: ['Consulter les fournisseurs sur les trois qualités les plus achetées.', 'Proposer un contrat cadre aux deux mieux placés.'] }],
      ] },
    'ferlanne-bon': { mission: 'ferlanne', titre: 'Bon de validation', type: 'À signer par le client', etat: 'Signature en attente', ton: '', icone: 'note', meta: 'Envoyé le 1er décembre · Lien personnel, valable 30 jours', action: 'relancer',
      corps: [
        ['Objet', { p: ["Cartonnages Ferlanne valide le rapport d'étape du 1er décembre et le lancement de la consultation des fournisseurs."] }],
        ['Suivi', { ol: ['Envoyé le 1er décembre.', 'Ouvert le 2 décembre.', 'Ouvert le 4 décembre.', 'Pas encore signé.'] }],
      ] },
    'vauclarin-cadrage': { mission: 'vauclarin', titre: 'Note de cadrage', type: 'Signée par le client', etat: 'Signée', ton: 'fait', icone: 'note', meta: 'Menuiseries Vauclarin · 4 décembre 2026',
      corps: [
        ['Ce que veut Menuiseries Vauclarin', { p: ["L'atelier refuse des commandes en mai et en juin, puis manque de travail en hiver. La direction veut savoir ce que l'atelier peut produire, mois par mois."] }],
        ['Ce que nous ferons', { ol: ["Trois jours dans l'atelier, à suivre les commandes en cours.", "Un entretien avec chaque chef d'équipe.", 'Un plan de charge sur douze mois, remis fin janvier.'] }],
        ['Ce dont nous avons besoin', { ol: ["Le planning de l'atelier des trois derniers mois.", 'Le carnet de commandes.'] }],
      ] },
  };

  const ic = (n, c = 'ic') => `<svg class="${c}" aria-hidden="true"><use href="icones.svg#${n}"/></svg>`;
  const tag = (texte, ton) => `<span class="tag"${ton ? ` data-ton="${ton}"` : ''}>${texte}</span>`;
  const missionVue = () => ({ rapport: 'ardevon', mission: etat.id, piece: PIECES[etat.id]?.mission })[etat.vue];
  const cible = (t) => (t.piece ? `data-piece="${t.piece}"` : `data-mission="${t.m}"`);

  function ligneTache(t, client) {
    return `<li class="${t.fait ? 'faite' : ''}"><button type="button" class="case" role="checkbox" aria-checked="${!!t.fait}" aria-label="${t.fait ? 'Rouvrir' : 'Terminer'} : ${t.texte}" data-tache="${t.m}:${t.i}"></button><button type="button" class="t-texte" ${cible(t)}>${t.texte}</button>${client ? `<button type="button" class="t-client" data-mission="${t.m}">${MISSIONS[t.m].client}</button>` : `<span class="t-qui">${t.qui}</span>`}<span class="t-quand">${t.quand}</span></li>`;
  }

  function peindreListes() {
    const courant = missionVue();
    $('#cote-missions').innerHTML = Object.entries(MISSIONS).map(([id, m]) => `<button type="button" data-mission="${id}" title="${m.etat}"${id === courant ? ' aria-current="page"' : ''}>${ic('dossier')}<span>${m.client}</span>${m.ton ? `<i class="cote-point" data-ton="${m.ton}"></i>` : ''}</button>`).join('');
    $('.cote-nav [data-aller="jour"]').toggleAttribute('aria-current', etat.vue === 'jour');
    const miennes = Object.values(MISSIONS).flatMap((m) => m.taches).filter((t) => t.qui === 'Claire' && (!t.fait || t.coche));
    $('#j-taches').innerHTML = miennes.sort((a, b) => (b.quand === "Aujourd'hui") - (a.quand === "Aujourd'hui")).map((t) => ligneTache(t, true)).join('');
    $('#j-missions').innerHTML = '<li class="missions-tete" aria-hidden="true"><span>Client</span><span>Mission</span><span>État</span><span>Avancement</span></li>'
      + Object.entries(MISSIONS).map(([id, m]) => `<li><button type="button" data-mission="${id}"><span class="m-nom">${m.client}${ic('suite')}</span><span class="m-quoi">${m.quoi}</span><span class="m-etat">${tag(m.etat, m.ton)}</span><span class="m-jauge"><i style="width:${m.avance}%"></i></span></button></li>`).join('');
    const sep = ic('chevron', 'ic fil-sep');
    const m = MISSIONS[courant], p = etat.vue === 'rapport' ? PIECES.rapport : PIECES[etat.id];
    $('#fil').innerHTML = etat.vue === 'jour' ? "<span class=\"fil-titre\">Aujourd'hui</span>"
      : etat.vue === 'mission' ? `<button type="button" data-aller="jour">Aujourd'hui</button>${sep}<span class="fil-titre">${m.client}</span>${tag(m.etat, m.ton)}`
      : `<button type="button" data-mission="${courant}">${ic('dossier')}${m.client}</button>${sep}<span class="fil-titre">${p.titre}</span>${tag(p.etat, p.ton)}`;
    if (etat.vue === 'mission') peindreMission(etat.id);
  }

  function peindreMission(id) {
    const m = MISSIONS[id];
    $('#mission').innerHTML = `<button type="button" class="page-retour" data-aller="jour">${ic('retour')}Aujourd'hui</button>
      <p class="j-date">${m.quoi}</p>
      <h1>${m.client}</h1>
      <p class="page-meta">${tag(m.etat, m.ton)}<span>Suivie par ${m.responsable}</span><span>${m.echeance}</span><span class="m-jauge" title="Avancement : ${m.avance} %"><i style="width:${m.avance}%"></i></span></p>
      <div class="j-resume"><p class="marge-qui">${ic('archiviste')}Archiviste${tag('Où en est la mission', 'fait')}</p><p>${m.point}</p></div>
      <h2>À faire</h2>
      <ul class="taches">${m.taches.map((t) => ligneTache(t)).join('')}</ul>
      <h2>Documents</h2>
      <ul class="pieces">${m.pieces.map((p) => `<li><button type="button" data-piece="${p}">${ic(PIECES[p].icone)}<span class="p-titre">${PIECES[p].titre}</span><span class="p-type">${PIECES[p].type}</span>${tag(PIECES[p].etat, PIECES[p].ton)}${ic('chevron', 'ic p-suite')}</button></li>`).join('')}</ul>
      <h2>Dernières nouvelles</h2>
      <ul class="journal">${m.journal.map(([quand, qui, quoi]) => `<li><span>${quand}</span><p><b>${qui}</b> ${quoi}</p></li>`).join('')}</ul>`;
  }

  function peindrePiece(id) {
    const p = PIECES[id], m = MISSIONS[p.mission];
    const section = ([titre, c]) => `<section class="bloc fait"><h2>${titre}</h2>${(c.p || []).map((t) => `<p>${t}</p>`).join('')}`
      + (c.citations ? c.citations.map(([ou, t]) => `<blockquote><p>« ${t} »</p><footer>${ou}</footer></blockquote>`).join('') : '')
      + (c.table ? `<table><thead><tr>${(c.tete || ['Indicateur', 'Valeur', 'Source']).map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${c.table.map((l) => `<tr>${l.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '')
      + (c.ol ? `<ol>${c.ol.map((t) => `<li>${t}</li>`).join('')}</ol>` : '') + '</section>';
    const action = p.action === 'valider' ? (p.ton === 'fait' ? '' : `<button type="button" class="b-plein" data-valider="${id}">${ic('coche')}Valider le rapport</button>`)
      : p.action === 'relancer' && !p.relance ? `<button type="button" class="b-plein" data-relance="preparer">${ic('redacteur')}Préparer une relance</button>` : '';
    $('#piece').innerHTML = `<p class="piece-barre"><button type="button" class="page-retour" data-mission="${p.mission}">${ic('retour')}${m.client}</button>${tag(p.etat, p.ton)}${action}</p>
      <article class="piece"><header class="bloc d-tete fait"><p class="d-cabinet">Miralande Conseil · ${p.type}</p><h1>${p.titre}</h1><p class="d-meta">${p.meta}</p></header>${p.corps.map(section).join('')}
      <div class="relance" id="relance" ${p.relance ? '' : 'hidden'}><p class="marge-qui">${ic('redacteur')}Rédacteur${tag(p.relance === 'envoyee' ? 'Relance envoyée' : 'Proposition', p.relance === 'envoyee' ? 'fait' : 'cours')}</p><p class="relance-texte">${p.relance ? RELANCE : ''}</p><p class="choix" ${p.relance === 'prete' ? '' : 'hidden'}><button type="button" class="oui" data-relance="envoyer">${ic('envoyer')}Envoyer la relance</button><button type="button" class="non" data-relance="ecarter">${ic('fermer')}Écarter</button></p></div>
      <footer class="d-pied"><span>Miralande Conseil</span><span>${m.client}</span></footer></article>`;
  }

  function cocher(cle) {
    const [id, i] = cle.split(':');
    const t = MISSIONS[id].taches[i];
    t.fait = !t.fait;
    t.coche = true;
    peindreListes();
  }

  function valider(id) {
    const p = PIECES[id], m = MISSIONS[p.mission];
    p.etat = m.etat = 'Validé par vous';
    p.ton = m.ton = 'fait';
    m.avance = 100;
    Object.assign(m.taches.find((t) => t.piece === id), { fait: true, coche: true });
    m.journal.push(["Aujourd'hui", 'Claire', 'a validé le rapport final']);
    peindrePiece(id);
    peindreListes();
  }

  async function relance(geste) {
    const p = PIECES['ferlanne-bon'], m = MISSIONS.ferlanne;
    if (geste === 'preparer') {
      if (etat.occupe) return;
      etat.occupe = true;
      p.relance = 'ecrite';
      peindrePiece('ferlanne-bon');
      statut('redacteur', 'Écrit la relance', true);
      const zone = $('.relance-texte');
      zone.textContent = '';
      $('#relance').scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
      await ecrire(zone, RELANCE, AGENTS.redacteur);
      repos('redacteur');
      etat.occupe = false;
      p.relance = 'prete';
    } else if (geste === 'envoyer') {
      p.relance = 'envoyee';
      p.etat = m.etat = "Relancé aujourd'hui";
      p.ton = m.ton = 'fait';
      Object.assign(m.taches[0], { fait: true, coche: true });
      m.journal.push(["Aujourd'hui", 'Claire', 'a relancé le client']);
    } else {
      p.relance = null;
    }
    if (etat.vue === 'piece' && etat.id === 'ferlanne-bon') peindrePiece('ferlanne-bon');
    peindreListes();
  }

  function peindreAgent(id) {
    const r = REGLAGES[id], secret = $('#confidentiel').checked;
    const cle = r.modele && secret && MODELES[r.modele].lieu !== 'serveur' ? 'mistral-large' : r.modele, m = MODELES[cle];
    $$(`[data-modele="${id}"]`).forEach((e) => { e.textContent = m ? `${m.nom}, ${LIEUX[m.lieu][2]}` : 'Règles de mise en page, sans modèle'; });
    if (etat.agent !== id) return;
    $('#agent-titre').innerHTML = `${ic(id)}${AGENTS[id]}`;
    const ligne = ([k, o]) => `<button type="button" role="option" data-modele-choix="${k}" data-cherche="${`${o.nom} ${FOURNISSEURS[o.par]}`.toLowerCase()}" aria-selected="${k === cle}"${secret && o.lieu !== 'serveur' ? ' disabled' : ''}>${marque(o.par)}<span><b>${o.nom}</b><small>${o.pour}</small></span><span class="ms-chez">${o.chez ? o.chez.map((c) => marque(c, 18)).join('') : ic('base')}</span>${ic('coche')}</button>`;
    const selecteur = () => `<div class="ms">
      <button type="button" class="ms-bouton" data-modeles aria-haspopup="listbox" aria-expanded="false">${marque(m.par)}<span><b>${m.nom}</b><small>${LIEUX[m.lieu][0]}</small></span>${ic('chevron-bas')}</button>
      <div class="ms-liste" id="ms-liste" hidden>
        <label class="ms-cherche">${ic('cherche')}<input type="search" id="ms-cherche" placeholder="Chercher un modèle" aria-label="Chercher un modèle" autocomplete="off"></label>
        <div class="ms-choix" role="listbox" aria-label="Modèles">${Object.entries(LIEUX).map(([l, [titre]]) => `<div class="ms-groupe"><p>${titre}</p>${Object.entries(MODELES).filter(([, o]) => o.lieu === l).map(ligne).join('')}</div>`).join('')}<p class="ms-vide" hidden>Aucun modèle à ce nom.</p></div>
      </div>
    </div>
    <p class="note">${secret ? 'Mission confidentielle : seuls les modèles du serveur du cabinet restent ouverts.' : LIEUX[m.lieu][1]}</p>`;
    const passe = etat.trace.filter((t) => t.id === id);
    $('#agent-corps').innerHTML = `<p class="chapo">${r.role}</p>
      <h3>Modèle</h3>
      ${m ? selecteur() : '<p>Cet agent applique des règles de mise en page. Il ne fait appel à aucun modèle.</p>'}
      <h3>Accès</h3>
      <p>Un agent n'ouvre que ce que sa tâche demande.</p>
      <div class="acces">${Object.entries(OUTILS).map(([o, nom]) => `<label class="bascule"><img src="logos/${o}.webp" alt="" width="18" height="18"><span><b>${nom}</b><small>${r.acces[o] || 'Aucun accès'}</small></span><input type="checkbox" data-acces="${o}"${r.ouverts.has(o) ? ' checked' : ''}><span class="b-piste"></span></label>`).join('')}</div>
      <h3>Consignes</h3>
      <textarea id="consignes" rows="4" aria-label="Consignes de l'agent" spellcheck="false">${r.consignes}</textarea>
      <h3>Accord</h3>
      <label class="bascule"><span><b>${r.accord[0]}</b></span><input type="checkbox" data-accord${r.accord[1] ? ' checked' : ''}><span class="b-piste"></span></label>
      <h3>Dernière demande</h3>
      ${passe.length ? `<ul class="journal">${passe.map((t) => `<li><span>${((t.ms || 0) / 1000).toFixed(1).replace('.', ',')} s</span><p>${t.texte}</p></li>`).join('')}</ul>` : "<p>Cet agent n'a pas encore travaillé sur ce rapport.</p>"}
      <p class="pied-volet">Ces réglages restent le temps de la démo. Les réponses des agents sont préenregistrées et ne changent pas.</p>`;
  }

  function modeles(ouvert) {
    const liste = $('#ms-liste');
    if (!liste) return;
    liste.hidden = !ouvert;
    $('[data-modeles]').setAttribute('aria-expanded', ouvert);
    if (ouvert) $('#ms-cherche').focus();
  }

  function reglerAgent(e) {
    const r = REGLAGES[etat.agent], c = e.target;
    if (!r || !c.closest('#agent-corps')) return;
    if (c.id === 'ms-cherche') {
      const mot = c.value.trim().toLowerCase();
      $$('#ms-liste [role="option"]').forEach((o) => { o.hidden = !o.dataset.cherche.includes(mot); });
      $$('#ms-liste .ms-groupe').forEach((g) => { g.hidden = !g.querySelector('[role="option"]:not([hidden])'); });
      $('#ms-liste .ms-vide').hidden = !!$('#ms-liste [role="option"]:not([hidden])');
    }
    else if (c.dataset.acces) r.ouverts[c.checked ? 'add' : 'delete'](c.dataset.acces);
    else if ('accord' in c.dataset) r.accord[1] = c.checked;
    else if (c.id === 'consignes') r.consignes = c.value;
  }

  const FLECHE = '<svg class="fleche" viewBox="0 0 16 20" width="16" height="20"><path d="M1.5 1.5v14.2l3.9-3.6 2.6 6 2.5-1.1-2.6-5.9h5.4z"/></svg>';
  const ALCORIA = '<img src="agent.webp" alt="" width="14" height="14">';
  const PERSONNE = '<svg viewBox="0 0 12 12" width="11" height="11"><circle cx="6" cy="3.6" r="2.3"/><path d="M1.6 11.2c.4-2.6 2.2-4.1 4.4-4.1s4 1.5 4.4 4.1z"/></svg>';
  const pointeur = (classe, nom) => {
    const el = document.createElement('div');
    el.className = `pointeur ${classe}`;
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `${FLECHE}<div class="etiquette"><span>${classe === 'humain' ? PERSONNE : ALCORIA}<b></b></span><div class="bulle" hidden></div></div>`;
    $('b', el).textContent = nom;
    document.body.append(el);
    return { el, x: innerWidth / 2, y: innerHeight * 0.8, tx: innerWidth / 2, ty: innerHeight * 0.8 };
  };
  const humain = pointeur('humain', 'Nadia');
  const robot = pointeur('robot', '');
  let boucle = 0;

  function cibleAgent() {
    const caret = $('.caret');
    if (caret) { const r = caret.getBoundingClientRect(); return [r.right + 2, r.bottom - 4, caret.dataset.drapeau]; }
    const vise = $('[data-drapeau]');
    if (vise) { const r = vise.getBoundingClientRect(); return [r.left + Math.min(r.width, 40), r.top + Math.min(r.height / 2, 14), vise.dataset.drapeau]; }
    const actif = $('.agents .actif');
    if (!actif || !etat.occupe) return null;
    const lieu = { lecteur: '#notes', archiviste: etat.occupe && $('#rev-synthese.attente, [data-action="synthese"][data-cours]') ? '#s-synthese' : '#notes' }[actif.dataset.agent];
    const el = lieu && $(lieu);
    if (!el || el.hidden) return null;
    const r = el.getBoundingClientRect();
    const t = performance.now() / 900;
    return [r.left + r.width * (0.35 + 0.25 * Math.sin(t)), r.top + Math.min(r.height, 160) * (0.5 + 0.3 * Math.cos(t * 1.3)), etiquette(AGENTS[actif.dataset.agent])];
  }

  function cibleAppel() {
    const r = $('#visite').getBoundingClientRect();
    if (!r.width) return null;
    const t = calme ? 0 : performance.now() / 650;
    return [r.left + r.width * 0.55 + 18 * Math.cos(t), r.bottom - 6 + 7 * Math.sin(t * 2), 'Je vous montre ?'];
  }

  function arreterAppel() {
    if (!etat.appel) return;
    etat.appel = false;
    $('#visite').classList.remove('appel');
    if (!etat.visite) robot.el.hidden = true;
  }

  async function parler(id, lieu, texte, cles) {
    const el = $(lieu);
    if (!el || !etat.visite) return;
    if (el.getBoundingClientRect().top > innerHeight * 0.6 || el.getBoundingClientRect().bottom < 0) { el.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' }); await attendre(300); }
    const r = el.getBoundingClientRect();
    etat.parole = [Math.max(8, Math.min(r.left + 60, innerWidth - (cles ? 380 : 330))), Math.max(80, Math.min(r.top + 24, innerHeight - (cles ? 470 : 200))), etiquette(AGENTS[id])];
    const bulle = $('.bulle', robot.el), phrase = document.createElement('p');
    phrase.className = 'parole';
    bulle.replaceChildren(phrase);
    bulle.hidden = false;
    await Promise.all([prononcer(phrase, texte), reflechir(bulle, cles)]);
    await attendre(1500);
    bulle.hidden = true;
    etat.parole = null;
    repos(cles[0] in AGENTS ? cles[0] : id);
  }

  function animer() {
    const c = etat.parole || (etat.visite ? cibleAgent() : etat.appel ? cibleAppel() : null);
    robot.el.hidden = !c;
    if (c) {
      if (robot.el.dataset.vu !== '1') { robot.x = c[0] + 60; robot.y = c[1] + 40; robot.el.dataset.vu = '1'; }
      [robot.tx, robot.ty] = c;
      $('b', robot.el).textContent = c[2] || '';
    } else delete robot.el.dataset.vu;
    for (const [p, k] of [[humain, 0.14], [robot, 0.24]]) {
      p.x += (p.tx - p.x) * k;
      p.y += (p.ty - p.y) * k;
      p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
    boucle = etat.visite || etat.appel ? requestAnimationFrame(animer) : 0;
  }

  async function cliquer(b) {
    if (!b || !etat.visite) return;
    const r0 = b.getBoundingClientRect();
    if (r0.bottom > innerHeight || r0.top < 0) { b.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' }); await attendre(450); }
    const r = b.getBoundingClientRect();
    humain.el.hidden = false;
    humain.tx = r.left + Math.min(r.width * 0.6, r.width - 8);
    humain.ty = r.top + r.height * 0.6;
    await attendre(calme ? 60 : 650);
    humain.el.classList.add('clic');
    await presser(b);
    await attendre(160);
    humain.el.classList.remove('clic');
  }

  async function lancer(nom) {
    await cliquer(bouton(nom));
    await attendre(80);
    while (etat.visite && etat.occupe) await attendre(120);
  }

  async function visite() {
    if (etat.sale) { location.hash = 'visite'; location.reload(); return; }
    arreterAppel();
    if (etat.vue !== 'rapport') aller('rapport');
    fermer();
    etat.visite = true;
    document.documentElement.classList.add('en-visite');
    $('#visite').textContent = 'Arrêter la visite';
    if (!boucle) animer();
    const suite = [
      () => parler('lecteur', '#notes', "Je lis les notes de Nadia, l'enregistrement de l'entretien et la photo du tableau blanc.", ['lecteur']),
      () => parler('redacteur', '#s-constats', "Avec ce qu'il a lu, j'écris les constats dans le style des rapports du cabinet. Nadia relit et garde ce qui lui va.", ['redacteur']),
      () => lancer('constats'), 1600, () => cliquer($('[data-garder="constats"]')), 1000,
      () => parler('verificateur', '#s-chiffres', "Je compare chaque chiffre du rapport avec le tableur de suivi. S'il y a un écart, je le signale à Nadia.", ['verificateur']),
      () => lancer('chiffres'), 1800, () => cliquer($('[data-garder="chiffres"]')), 1000,
      () => parler('archiviste', '#s-synthese', "Je retrouve les synthèses que Claire a déjà validées, pour que celle-ci leur ressemble.", ['archiviste']),
      () => lancer('synthese'), 1800, () => cliquer($('[data-garder="synthese"]')), 1000,
      () => parler('maquettiste', '#s-synthese', "Je mets le rapport au gabarit du cabinet et je prépare le PDF.", ['maquettiste']),
      () => lancer('forme'), 1400,
      () => cliquer($('#envoyer')), 1200,
      () => cliquer($('#avancer')), 1100, () => cliquer($('#avancer')), 1100, () => cliquer($('#avancer')), 1100,
      () => cliquer($('#avancer')), 1100, () => cliquer($('#avancer')), 900,
      () => parler('archiviste', '#avancer', "Le client a signé. Je range le rapport avec les autres : il servira pour les prochains.", ['range']),
    ];
    for (const pas of suite) {
      if (!etat.visite) break;
      await (typeof pas === 'number' ? attendre(pas) : pas());
    }
    etat.visite = false;
    document.documentElement.classList.remove('en-visite');
    humain.el.hidden = true;
    robot.el.hidden = true;
    $('#visite').textContent = 'Revoir la visite';
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, #voile');
    if (!e.target.closest('.ms')) modeles(false);
    if (!b) return;
    const d = b.dataset;
    if ('modeles' in d) return modeles($('#ms-liste').hidden);
    if (d.modeleChoix) { REGLAGES[etat.agent].modele = d.modeleChoix; return peindreAgent(etat.agent); }
    if (b.id === 'voile' || 'fermer' in d) return fermer();
    if (d.action && !etat.occupe) return actions[d.action]();
    if (d.garder) return decider(d.garder, true);
    if (d.ecarter) return decider(d.ecarter, false);
    if (d.aller) return aller(d.aller);
    if (d.tache) return cocher(d.tache);
    if (d.piece) return d.piece === 'rapport' ? aller('rapport') : aller('piece', d.piece);
    if (d.mission) return aller('mission', d.mission);
    if (d.valider) return valider(d.valider);
    if (d.relance) return relance(d.relance);
    if (d.ouvrir) return ouvrir(d.ouvrir);
    if (d.agent) return ouvrir('agent', d.agent);
    if (b.classList.contains('source')) {
      b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true');
      b.parentElement.style.minHeight = getComputedStyle(b).position === 'absolute' ? `${b.offsetHeight + 8}px` : '';
      return;
    }
    if (b.id === 'avancer') return avancer();
    if (b.id === 'visite') {
      if (etat.visite) { etat.visite = false; b.textContent = 'Visite guidée'; return; }
      return visite();
    }
  });

  document.addEventListener('keydown', (e) => {
    const liste = $('#ms-liste');
    if (e.key === 'Escape') return liste && !liste.hidden ? modeles(false) : fermer();
    if (e.key === 'Enter' && e.target.id === 'ms-cherche') liste.querySelector('[role="option"]:not([hidden]):not(:disabled)')?.click();
  });

  $('#confidentiel').addEventListener('change', () => Object.keys(REGLAGES).forEach(peindreAgent));
  document.addEventListener('change', reglerAgent);
  document.addEventListener('input', reglerAgent);
  Object.assign(etat, { vue: 'rapport' });
  for (const [m, mission] of Object.entries(MISSIONS)) mission.taches.forEach((t, i) => Object.assign(t, { m, i }));
  peindreListes();

  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#visite')) arreterAppel(); });
  $('#visite').classList.add('appel');
  setTimeout(() => { if (etat.appel && !boucle) animer(); }, 1200);

  if (location.hash === '#visite') {
    history.replaceState(null, '', location.pathname);
    setTimeout(visite, 500);
  }
})();
