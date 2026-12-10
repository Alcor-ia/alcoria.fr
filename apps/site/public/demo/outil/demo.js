(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const allure = () => (etat.visite ? 1.6 : 1);
  const attendre = (ms) => new Promise((r) => setTimeout(r, (calme ? ms / 6 : ms) * allure()));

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

  const doc = $('#doc'), defile = $('#defile'), quaiActions = $('#quai-actions'), activite = $('#activite'), ligne = $('#ligne');
  const serre = matchMedia('(max-width: 760px), (max-height: 560px)');
  const etat = { occupe: false, visite: false, attente: new Set(), envoi: 0, trace: [], depuis: 0, sale: false };

  const bouton = (nom) => $(`[data-action="${nom}"]`);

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

  function annoncer(texte, marque) {
    const roule = $('.ligne-roule', ligne), avant = roule.lastElementChild;
    $('.ligne-n', ligne).textContent = etat.pas?.fait ? `${Math.min(etat.pas.fait, etat.pas.total)}/${etat.pas.total}` : '';
    ligne.dataset.etat = 'actif';
    if (avant?.dataset.texte === texte) return;
    const neuve = document.createElement('span');
    neuve.className = 'ligne-pas';
    neuve.dataset.texte = texte;
    neuve.innerHTML = `<span class="ligne-logo">${marque}</span><span class="ligne-texte"></span>`;
    $('.ligne-texte', neuve).textContent = texte;
    for (const vieille of $$('.ligne-pas', roule)) {
      vieille.classList.add('sort');
      setTimeout(() => vieille.remove(), calme ? 0 : 340);
    }
    roule.append(neuve);
  }

  function dire(id, texte, suite, marque = svg('tete')) {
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
    annoncer(texte, marque);
  }

  function debut(nom) {
    etat.occupe = true;
    etat.sale = true;
    etat.trace = [];
    etat.pas = { fait: 0, total: TOTAUX[nom] };
    quaiActions.hidden = true;
    activite.hidden = false;
    $('.ligne-roule', ligne).replaceChildren();
    annoncer('Réfléchit…', svg('tete'));
    if (serre.matches) ouvrirBulle(robot, 300).append(ligne);
    $$('button', quaiActions).forEach((b) => { b.disabled = true; });
    $$('.source[aria-expanded="true"]').forEach((s) => { s.setAttribute('aria-expanded', 'false'); s.parentElement.style.minHeight = ''; });
    fermerCommentaire();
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
    etat.pas = null;
    activite.hidden = true;
    fermerBulle(robot);
    liberer();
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

  const ICONES = { alerte: 'alerte', tete: 'tete', cherche: 'cherche', compare: 'compare', plume: 'redacteur', pdf: 'pdf', base: 'base', chevron: 'chevron-bas', page: 'maquettiste', liste: 'rapport' };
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
    archiviste: { sources: 14, pas: [
      { logo: 'sharepoint', titre: 'Cherche les synthèses validées par Claire', detail: 'Missions › Rapports signés', res: [['sharepoint', '14 synthèses']] },
      { icone: 'tete', titre: "Repère ce qu'elles ont en commun", detail: 'Phrases courtes, la cause en premier' },
    ] },
    range: { sources: 1, pas: [
      { logo: 'sharepoint', titre: 'Range le rapport signé', detail: 'Missions › Ardevon › Rapport signé.pdf' },
      { icone: 'base', titre: "Ajoute le rapport à l'index", detail: '213 rapports' },
    ] },
  };

  const TABLEUR = (onglet, res) => ({ logo: 'excel', titre: 'Ouvre le tableur de suivi', detail: `Suivi commandes 2026.xlsx, onglet ${onglet}`, res: [['excel', res]] });
  const RELEVE = (res) => ({ logo: 'sharepoint', titre: "Relit le relevé d'observation", detail: 'Missions › Ardevon › releve-quai.xlsx', res: [['sharepoint', res]] });
  const PREUVES = [
    TABLEUR('Novembre', 'Retards de novembre : 16 %'),
    TABLEUR('Mars', 'Retards de mars : 9 %'),
    { logo: 'odoo', titre: "Interroge le logiciel d'entrepôt", detail: 'Odoo Inventaire, commandes de novembre', res: [['odoo', '410 commandes par jour']] },
    TABLEUR('Novembre', 'Retards de novembre : 16 %'),
    RELEVE('7 camions sur 11'),
    RELEVE('2 chariots'),
  ];
  const SANS_ODOO = { icone: 'alerte', titre: "Ne peut pas ouvrir le logiciel d'entrepôt", detail: 'Accès fermé dans les réglages du Vérificateur' };
  const CITES = [
    { logo: 'teams', titre: "Cite l'entretien avec le chef de quai", res: [['teams', '14ᵉ minute']] },
    { logo: 'sharepoint', titre: 'Cite la photo du tableau blanc', res: [['sharepoint', 'Photo du 3 déc.']] },
    { logo: 'sharepoint', titre: 'Cite le rapport Cartonnages Ferlanne', res: [['sharepoint', '2024, page 12']] },
  ];
  const GABARIT = [
    ['.d-tete', { logo: 'sharepoint', titre: "Pose l'en-tête du gabarit", detail: 'Gabarit Miralande 2026.dotx' }],
    ['#s-synthese', { icone: 'page', titre: 'Numérote les titres' }],
    ['#s-constats', { icone: 'page', titre: 'Aligne les constats et leurs sources' }],
    ['#s-chiffres', { icone: 'page', titre: 'Met le tableau en forme' }],
    ['#s-reco', { icone: 'liste', titre: 'Numérote les recommandations' }],
  ];
  const PAROLES = {
    lecteur: "Je lis les notes de Nadia, l'enregistrement de l'entretien et la photo du tableau blanc.",
    redacteur: "Avec ce qu'il a lu, j'écris les constats dans le style des rapports du cabinet. Nadia relit et garde ce qui lui va.",
    verificateur: "Je compare chaque chiffre du rapport avec sa source. S'il y a un écart, je le signale à Nadia.",
    archiviste: 'Je retrouve les synthèses que Claire a déjà validées, pour que celle-ci leur ressemble.',
    maquettiste: 'Je mets le rapport au gabarit du cabinet et je prépare le PDF.',
    range: 'Le client a signé. Je range le rapport avec les autres : il servira pour les prochains.',
  };

  const TOTAUX = { constats: PENSEES.lecteur.pas.length + PENSEES.redacteur.pas.length + CITES.length, chiffres: PREUVES.length, synthese: PENSEES.archiviste.pas.length, forme: GABARIT.length + 1 };

  function carteReflexion(hote, pas, sources) {
    const carte = document.createElement('div'), seul = pas.length === 1;
    carte.className = seul ? 'pensee seule' : 'pensee';
    carte.innerHTML = `${seul ? '' : `<p class="pensee-tete">${svg('tete')}<span class="miroir">Réflexion</span></p>`}<ol class="pensee-pas"></ol>${sources ? `<p class="pensee-sources" hidden>${sources} source${sources > 1 ? 's' : ''} utilisée${sources > 1 ? 's' : ''}</p>` : ''}`;
    const liste = $('ol', carte);
    const lignes = pas.map((p) => {
      const li = document.createElement('li');
      li.className = 'attente';
      li.innerHTML = `<span class="pas-icone">${p.logo ? logo(p.logo) : svg(p.icone)}</span><div><p class="pas-titre"></p><div class="pas-suite"><p class="pas-detail"></p><p class="pas-res"></p></div></div><i class="pas-etat"></i>`;
      $('.pas-titre', li).textContent = p.titre;
      $('.pas-detail', li).textContent = p.detail || '';
      liste.append(li);
      return li;
    });
    hote.append(carte);
    return { carte, lignes };
  }

  async function reflechir(hote, id, pas, sources) {
    const seul = pas.length === 1, { carte, lignes = [] } = hote ? carteReflexion(hote, pas, sources) : {};
    const t0 = performance.now();
    for (let i = 0; i < pas.length; i++) {
      const p = pas[i], li = lignes[i];
      if (li) li.className = 'actif';
      if (etat.pas) etat.pas.fait += 1;
      dire(id, p.titre, false, p.logo ? logo(p.logo) : svg(p.icone));
      await attendre(seul ? 520 : 800);
      for (const [l, texte] of (li && p.res) || []) {
        const b = document.createElement('span');
        b.className = 'badge';
        b.innerHTML = l ? logo(l) : '';
        b.append(texte);
        $('.pas-res', li).append(b);
        await attendre(220);
      }
      if (li) li.className = 'fait';
      ligne.dataset.etat = 'fait';
      await attendre(li ? 140 : 380);
    }
    if (seul || !carte) return;
    $('.miroir', carte).textContent = `Réfléchi pendant ${Math.max(1, Math.round((performance.now() - t0) / 1000))} s`;
    $('.miroir', carte).classList.remove('miroir');
    if (sources) $('.pensee-sources', carte).hidden = false;
  }

  const HALO = 12;
  async function fondre(cible, texte, msParLettre, suivre) {
    if (calme) { cible.textContent = texte; return; }
    const lettres = [];
    cible.textContent = '';
    cible.classList.add('fondu');
    for (const mot of texte.split(/(\s+)/)) {
      if (!mot.trim()) { cible.append(mot); continue; }
      const m = document.createElement('span');
      m.className = 'mot';
      for (const signe of mot) {
        const u = document.createElement('span');
        u.className = 'u';
        u.textContent = signe;
        u.style.setProperty('--i', lettres.length);
        lettres.push(u);
        m.append(u);
      }
      cible.append(m);
    }
    const n = lettres.length, duree = (n + HALO) * msParLettre * allure(), t0 = performance.now();
    cible.style.setProperty('--n', n);
    let vues = 0, nettes = 0;
    await new Promise((fini) => {
      const image = () => {
        const p = Math.min(1, (performance.now() - t0) / duree), x = p * (n + HALO);
        cible.style.setProperty('--p', p.toFixed(4));
        while (vues < n && vues < x) lettres[vues++].classList.add('a');
        while (nettes < n && nettes < x - HALO) lettres[nettes++].className = 'u nette';
        if (suivre) etat.front = lettres[Math.max(0, vues - 1)];
        if (p < 1) requestAnimationFrame(image); else fini();
      };
      image();
    });
  }

  async function ecrire(cible, texte, nom) {
    cible.hidden = false;
    poster(() => {
      if (!etat.front?.isConnected) return null;
      const r = etat.front.getBoundingClientRect();
      return [r.right + 2, r.bottom - 4];
    }, nom);
    await fondre(cible, texte, 9, true);
    etat.front = null;
    cible.classList.remove('fondu');
    cible.textContent = texte;
    voir(cible, { block: 'nearest' });
    await attendre(200);
  }

  // scrollIntoView would also scroll the page around the iframe: only the demo's own scroll box moves
  function voir(el, { block = 'nearest', behavior = 'auto' } = {}) {
    let boite = el.parentElement;
    while (boite && !/(auto|scroll)/.test(getComputedStyle(boite).overflowY)) boite = boite.parentElement;
    if (!boite) return;
    const r = el.getBoundingClientRect(), b = boite.getBoundingClientRect();
    let haut;
    if (block === 'center') haut = boite.scrollTop + r.top - b.top - (b.height - r.height) / 2;
    else if (r.top < b.top) haut = boite.scrollTop + r.top - b.top - 12;
    else if (r.bottom > b.bottom) haut = boite.scrollTop + r.bottom - b.bottom + 12;
    else return;
    boite.scrollTo({ top: haut, behavior });
  }

  async function montrer(el) {
    if (!defile.contains(el)) return;
    const r = el.getBoundingClientRect(), d = defile.getBoundingClientRect();
    if (r.top - d.top > 50 && r.bottom < d.bottom - 300) return;
    defile.scrollTo({ top: defile.scrollTop + r.top - d.top - 80, behavior: calme ? 'auto' : 'smooth' });
    await attendre(420);
  }

  async function arret(id, el, { texte, pas = [], sources, cadre = el } = {}) {
    const agent = id in AGENTS ? id : 'archiviste';
    await montrer(el);
    viser(cadre);
    poster(() => {
      const r = el.getBoundingClientRect();
      return r.width < 140 ? [r.left + r.width / 2 - 6, r.bottom + 3] : [r.left + 22, r.bottom - 8];
    }, AGENTS[agent]);
    const dit = etat.visite && texte;
    if (!dit && !pas.length) return;
    await attendre(260);
    if (serre.matches) {
      if (!robot.ouverte) ouvrirBulle(robot, 300).append(ligne);
      if (dit) {
        annoncer('Réfléchit…', svg('tete'));
        await attendre(900);
      }
      await reflechir(null, agent, pas);
      await attendre(dit || pas.length > 1 ? 420 : 120);
      if (!etat.occupe) await fermerBulle(robot);
      return;
    }
    const dedans = ouvrirBulle(robot, 340);
    const travaux = [];
    if (dit) {
      const phrase = document.createElement('p');
      phrase.className = 'parole';
      dedans.append(phrase);
      travaux.push(fondre(phrase, texte, 24));
    }
    if (pas.length) travaux.push(reflechir(dedans, agent, pas, sources));
    await Promise.all(travaux);
    await attendre(dit || pas.length > 1 ? 1300 : 480);
    await fermerBulle(robot);
  }

  const actions = {
    async constats() {
      debut('constats');
      const zone = $('#constats');
      ouvrirCommentaire('notes');
      await arret('lecteur', $('#comm-carte'), { texte: PAROLES.lecteur, ...PENSEES.lecteur });
      fermerCommentaire();
      await arret('redacteur', $('#s-constats'), { texte: PAROLES.redacteur, ...PENSEES.redacteur });
      dire('redacteur', 'Écrit trois constats à partir des notes', false, svg('plume'));
      $('#vide-constats').hidden = true;
      zone.hidden = false;
      zone.classList.add('attente');
      const blocs = $$('.constat', zone);
      for (let i = 0; i < blocs.length; i++) {
        await montrer(blocs[i]);
        viser(blocs[i]);
        await ecrire($('p', blocs[i]), CONSTATS[i], AGENTS.redacteur);
        await arret('redacteur', blocs[i], { pas: [CITES[i]] });
        $('.source', blocs[i]).hidden = false;
        await attendre(200);
      }
      $('#c-constats').hidden = false;
      voir($('#c-constats'), { block: 'nearest' });
      fin('constats', 'redacteur');
    },

    async chiffres() {
      debut('chiffres');
      await arret('verificateur', $('#s-chiffres'), { texte: PAROLES.verificateur });
      const nombres = $$('[data-n]');
      let ecart = false;
      for (let i = 0; i < nombres.length; i++) {
        const n = nombres[i];
        n.classList.add('vise');
        const preuve = PREUVES[i], ferme = preuve.logo === 'odoo' && !REGLAGES.verificateur.ouverts.has('odoo');
        await arret('verificateur', n, { pas: [ferme ? SANS_ODOO : preuve], cadre: n.closest('tr') || n });
        n.classList.remove('vise');
        if (ferme) continue;
        const faux = !!$('[data-rev-chiffre]:not(.garde)', n);
        n.classList.add(faux ? 'faux' : 'juste');
        ecart = ecart || faux;
      }
      if (!ecart) return fin('chiffres');
      $$('[data-rev-chiffre]').forEach((r) => { r.classList.add('attente'); $('ins', r).hidden = false; });
      $('#m-chiffres').hidden = false;
      voir($('#m-chiffres'), { block: 'nearest' });
      fin('chiffres', 'verificateur');
    },

    async synthese() {
      debut('synthese');
      const rev = $('#rev-synthese'), ins = $('ins', rev);
      await arret('archiviste', $('#s-synthese'), { texte: PAROLES.archiviste, ...PENSEES.archiviste });
      dire('redacteur', 'Raccourcit une phrase', false, svg('plume'));
      viser(rev);
      rev.classList.add('attente');
      ins.textContent = '';
      await ecrire(ins, SYNTHESE, AGENTS.redacteur);
      $('#m-synthese').hidden = false;
      fin('synthese', 'redacteur');
    },

    async forme() {
      debut('forme');
      defile.scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' });
      for (const [lieu, pas] of GABARIT) {
        const bloc = $(lieu, doc);
        await arret('maquettiste', bloc, { texte: lieu === '.d-tete' && PAROLES.maquettiste, pas: [pas] });
        bloc.classList.add('fait');
        await attendre(320);
      }
      doc.classList.add('net');
      defile.scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' });
      await arret('maquettiste', $('.d-tete', doc), { pas: [{ icone: 'pdf', titre: 'Prépare le PDF', detail: '6 pages, sommaire et numéros de page' }], cadre: doc });
      fin('forme');
    },
  };

  const decisions = {
    constats(garde) {
      const zone = $('#constats');
      $('#c-constats').hidden = true;
      zone.classList.remove('attente');
      if (garde) return;
      zone.hidden = true;
      $('#vide-constats').hidden = false;
      $$('.constat p', zone).forEach((p) => { p.textContent = ''; });
      $$('.source', zone).forEach((s) => { s.hidden = true; });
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
    if (garde) resoudre({ constats: 'notes' }[nom] || nom, true);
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
    incarner(...(vue === 'rapport' ? ['Nadia', 'Consultante'] : ['Claire', 'Dirigeante']));
    $('#envoyer').hidden = vue !== 'rapport';
    defile.scrollTop = 0;
    peindreCommentaires();
  }

  function incarner(nom, role) {
    $('#qui i').textContent = nom[0];
    $('#qui b').textContent = nom;
    $('#qui small').textContent = role;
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
    local: { nom: 'Chez vous', icone: 'serveur', court: 'sur le serveur du cabinet', quoi: 'Le modèle tourne sur le serveur du cabinet. Toutes les données peuvent y passer.' },
    europe: { nom: 'En Europe', icone: 'europe', court: 'hébergé en Europe', quoi: 'Le texte est traité dans des centres de données en Europe, dans le cadre du RGPD. Les données de santé demandent un hébergeur certifié HDS.' },
    usa: { nom: 'Cloud américain', icone: 'nuage', court: 'sur un cloud américain', quoi: "Le traitement peut se faire hors d'Europe. À réserver à ce qui n'est ni personnel ni confidentiel." },
  };
  const CLAUDE = ['Faible', 'Moyen', 'Élevé', 'Très élevé', 'Maximal'];
  const GEMINI = ['Minimal', 'Faible', 'Moyen', 'Élevé'];
  const OUVERT = 'Poids ouverts, licence Apache 2.0';
  const FOURNISSEURS = {
    mistral: { nom: 'Mistral', logo: 'mistral', effort: 'Réflexion' },
    anthropic: { nom: 'Anthropic', logo: 'claude', effort: 'Effort' },
    google: { nom: 'Google', logo: 'gemini', effort: 'Niveau de réflexion' },
    openai: { nom: 'OpenAI', logo: 'openai', effort: 'Effort de raisonnement' },
  };
  const MODELES = {
    'mistral-small': { nom: 'Mistral Small 4', par: 'mistral', lieu: 'local', via: OUVERT, pour: 'Lire, classer, retrouver', niveaux: ['Aucune', 'Poussée'], effort: 0 },
    'mistral-large': { nom: 'Mistral Large 4', par: 'mistral', lieu: 'europe', via: "API de Mistral, point d'accès européen", pour: 'Rédiger et comparer' },
    'claude-haiku': { nom: 'Claude Haiku 5.5', par: 'anthropic', lieu: 'europe', via: 'Amazon Bedrock, profil européen', pour: 'Trier et résumer vite', niveaux: CLAUDE, effort: 1 },
    'claude-sonnet': { nom: 'Claude Sonnet 5.5', par: 'anthropic', lieu: 'europe', via: 'Amazon Bedrock, profil européen', pour: 'Rédiger dans le style du cabinet', niveaux: CLAUDE, effort: 1 },
    'claude-opus': { nom: 'Claude Opus 5.5', par: 'anthropic', lieu: 'europe', via: 'Amazon Bedrock, profil européen', pour: 'Les rapports longs', niveaux: CLAUDE, effort: 1 },
    'claude-fable': { nom: 'Claude Fable 5.2', par: 'anthropic', lieu: 'usa', via: 'Amazon Bedrock, routage mondial', pour: 'Les raisonnements les plus difficiles', niveaux: CLAUDE, effort: 2 },
    'gemini-flash': { nom: 'Gemini 3.8 Flash', par: 'google', lieu: 'europe', via: "Vertex AI, point d'accès européen", pour: 'Lire les photos et les schémas', niveaux: GEMINI, effort: 1 },
    'gemini-neon': { nom: 'Gemini 4 Neon', par: 'google', lieu: 'usa', via: "Vertex AI, point d'accès mondial", pour: 'Rédiger et comparer', niveaux: GEMINI, effort: 2 },
    gemma: { nom: 'Gemma 4', par: 'google', lieu: 'local', via: OUVERT, pour: 'Lire les photos sur place' },
    'gpt-oss': { nom: 'gpt-oss-120b', par: 'openai', lieu: 'local', via: 'Installé cette semaine par Alcoria', neuf: true, pour: 'Rédiger et comparer sur place', niveaux: ['Faible', 'Moyen', 'Élevé'], effort: 1 },
    'gpt-astra': { nom: 'GPT-6.2 Astra', par: 'openai', lieu: 'usa', via: "API d'OpenAI", pour: 'Les rapports longs', niveaux: ['Faible', 'Moyen', 'Élevé'], effort: 1 },
  };
  const SECOURS = 'mistral-small';
  const lieu = (l, seul) => `<span class="lieu${seul ? ' seul' : ''}" data-lieu="${l}"${seul ? ` title="${LIEUX[l].nom}"` : ''}>${ic(LIEUX[l].icone)}${seul ? '' : LIEUX[l].nom}</span>`;
  const OUTILS = { teams: 'Teams', sharepoint: 'SharePoint', outlook: 'Outlook', excel: 'Excel', odoo: 'Odoo' };
  const REGLAGES = {
    lecteur: { role: 'Transcrit les entretiens et lit les photos de tableaux blancs.', modele: 'mistral-small', acces: { teams: 'Enregistrements des entretiens', sharepoint: 'Photos et fichiers de la mission', outlook: "Messagerie de l'auteur du rapport" }, consignes: "Transcrire mot pour mot, sans corriger.\nNoter la minute de chaque passage.\nSignaler ce qui est inaudible.", accord: ["Montrer la transcription à l'auteur avant de s'en servir", false] },
    archiviste: { role: 'Retrouve les passages utiles dans 212 rapports et 480 comptes rendus.', modele: 'mistral-small', acces: { sharepoint: 'Rapports signés et comptes rendus', outlook: 'Agenda du cabinet', odoo: 'Facturation' }, consignes: "Chercher d'abord dans les rapports signés.\nDonner le client, l'année et la page.\nNe rien citer d'un rapport confidentiel.", accord: ['Ranger un rapport signé sans demander', true] },
    redacteur: { role: 'Écrit dans le style du cabinet et cite chaque source.', modele: 'claude-sonnet', acces: { sharepoint: 'Rapports récents du cabinet' }, consignes: "Phrases courtes, la cause en premier.\nUne source pour chaque constat.\nPas de jargon de consultant.", accord: ["Attendre l'accord de l'auteur avant d'écrire dans le rapport", true] },
    verificateur: { role: 'Compare chaque chiffre du rapport avec sa source.', modele: 'mistral-small', verrou: 'odoo', acces: { excel: 'Tableurs de suivi', odoo: "Logiciel d'entrepôt du client" }, consignes: "Comparer chaque chiffre avec sa source.\nMontrer l'écart, ne pas corriger seul.\nDire d'où vient le chiffre faux.", accord: ["Corriger un chiffre seulement avec l'accord de l'auteur", true] },
    maquettiste: { role: 'Applique le gabarit du cabinet et exporte en PDF.', modele: null, acces: { sharepoint: 'Gabarits du cabinet' }, consignes: "Gabarit Miralande 2026.\nUn sommaire à partir de quatre pages.\nNuméroter les pages.", accord: ['Mettre en page sans demander', true] },
  };
  for (const r of Object.values(REGLAGES)) r.ouverts = new Set(Object.keys(r.acces).filter((o) => o !== r.verrou));

  const MISSIONS = {
    malaure: { client: 'Vergers de Malaure', quoi: 'Schéma directeur logistique', etat: 'À relire par vous', ton: 'cours', avance: 95, responsable: 'Marc', echeance: 'Remise le mercredi 9 décembre',
      point: "Le rapport final est prêt. Marc l'a relu hier et le Vérificateur a contrôlé ses 23 chiffres. Il ne manque que votre validation avant l'envoi au client.",
      taches: [{ texte: 'Relire et valider le rapport final', qui: 'Claire', quand: "Aujourd'hui", piece: 'malaure-rapport' }, { texte: 'Préparer la réunion de restitution', qui: 'Marc', quand: 'Mercredi' }, { texte: 'Relire le rapport', qui: 'Marc', quand: 'Hier', fait: true }],
      pieces: ['malaure-rapport'],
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
    const section = ([titre, c], i) => `<section class="bloc fait" data-s="${i}"><h2>${titre}</h2>${(c.p || []).map((t) => `<p>${t}</p>`).join('')}`
      + (c.citations ? c.citations.map(([ou, t]) => `<blockquote><p>« ${t} »</p><footer>${ou}</footer></blockquote>`).join('') : '')
      + (c.table ? `<table><thead><tr>${(c.tete || ['Indicateur', 'Valeur', 'Source']).map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${c.table.map((l) => `<tr>${l.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '')
      + (c.ol ? `<ol>${c.ol.map((t) => `<li>${t}</li>`).join('')}</ol>` : '') + '</section>';
    const action = p.action === 'valider' ? (p.ton === 'fait' ? '' : `<button type="button" class="b-plein" data-valider="${id}">${ic('coche')}Valider le rapport</button>`)
      : p.action === 'relancer' && !p.relance ? `<button type="button" class="b-plein" data-relance="preparer">${ic('redacteur')}Préparer une relance</button>` : '';
    $('#piece').innerHTML = `<p class="piece-barre"><button type="button" class="page-retour" data-mission="${p.mission}">${ic('retour')}${m.client}</button>${tag(p.etat, p.ton)}${action}</p>
      <article class="piece"><header class="bloc d-tete fait"><p class="d-cabinet">Miralande Conseil · ${p.type}</p><h1>${p.titre}</h1><p class="d-meta">${p.meta}</p></header>${p.corps.map(section).join('')}
      <div class="relance" id="relance" ${p.relance ? '' : 'hidden'}><p class="marge-qui">${ic('redacteur')}Rédacteur${tag(p.relance === 'envoyee' ? 'Relance envoyée' : 'Proposition', p.relance === 'envoyee' ? 'fait' : 'cours')}</p><p class="relance-texte">${p.relance ? RELANCE : ''}</p><p class="choix" ${p.relance === 'prete' ? '' : 'hidden'}><button type="button" class="oui" data-relance="envoyer">${ic('envoyer')}Envoyer la relance</button><button type="button" class="non" data-relance="ecarter">${ic('fermer')}Écarter</button></p></div>
      <footer class="d-pied"><span>Miralande Conseil</span><span>${m.client}</span></footer></article>`;
    if (etat.vue === 'piece' && etat.id === id) peindreCommentaires();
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
      voir($('#relance'), { block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
      await ecrire(zone, RELANCE, AGENTS.redacteur);
      liberer();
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

  function modeleDe(id) {
    const r = REGLAGES[id];
    if (!r.modele) return [];
    const cle = $('#confidentiel').checked && MODELES[r.modele].lieu !== 'local' ? SECOURS : r.modele;
    return [cle, MODELES[cle]];
  }

  function verrou(id) {
    const r = REGLAGES[id], [, m] = modeleDe(id);
    if (!r.verrou || (m.lieu === 'local' && m.neuf)) return null;
    return m.lieu === 'local' ? "L'interroger demande un modèle plus capable, installé chez vous." : 'Les données du client ne sortent pas du cabinet.';
  }

  function noteAcces(id, ferme) {
    const r = REGLAGES[id], [, m] = modeleDe(id), outil = OUTILS[r.verrou];
    if (ferme) return `<p class="acces-note" data-ton="ferme">${ic('alerte')}<span>${outil} reste fermé à cet agent. ${ferme}</span></p>`;
    if (!r.ouverts.has(r.verrou)) return `<p class="acces-note">${ic('serveur')}<span>${m.nom} tourne sur le serveur du cabinet. Vous pouvez lui ouvrir ${outil}.</span></p>`;
    return `<p class="acces-note" data-ton="fait">${ic('coche')}<span><b>Nouvelle mission.</b> Le ${AGENTS[id]} compare aussi les chiffres avec le logiciel d'entrepôt du client. Les données restent sur le serveur du cabinet.</span></p>`;
  }

  function selecteur(id) {
    const r = REGLAGES[id], secret = $('#confidentiel').checked, [cle, m] = modeleDe(id);
    const ferme = (o) => secret && o.lieu !== 'local';
    const liste = Object.entries(MODELES);
    const etape = (n, titre) => `<p class="mod-etape"><i>${n}</i>${titre}</p>`;
    const carte = ([k, f]) => {
      const siens = liste.filter(([, o]) => o.par === k).map(([, o]) => o);
      return `<button type="button" role="radio" data-fournisseur="${k}" aria-checked="${k === m.par}"${siens.every(ferme) ? ' disabled' : ''}${siens.some((o) => o.neuf) ? ' data-neuf title="Nouveau modèle installé au cabinet"' : ''}><img src="logos/${f.logo}.webp" alt="" width="30" height="30"><b>${f.nom}</b><span class="mod-lieux">${Object.keys(LIEUX).filter((l) => siens.some((o) => o.lieu === l)).map((l) => lieu(l, true)).join('')}</span></button>`;
    };
    const rangee = ([k, o]) => `<button type="button" role="radio" data-modele-choix="${k}" aria-checked="${k === cle}"${ferme(o) ? ' disabled' : ''}><span class="mod-nom"><b>${o.nom}${o.neuf ? tag('Nouveau', 'cours') : ''}</b><small>${o.pour}</small></span>${lieu(o.lieu)}<small class="mod-via">${ferme(o) ? `${ic('alerte')}Fermé pour une mission confidentielle` : o.via}</small></button>`;
    const choisi = r.effort ?? m.effort;
    const effort = m.niveaux
      ? `<div class="mod-effort" role="radiogroup" aria-label="${FOURNISSEURS[m.par].effort}">${m.niveaux.map((n, i) => `<button type="button" role="radio" data-effort="${i}" aria-checked="${i === choisi}">${n}</button>`).join('')}</div>`
      : `<p class="note">Carnet ne règle pas l'effort de ${m.nom}.</p>`;
    return `<div class="mod">
      ${secret ? `<p class="mod-secret">${ic('alerte')}<span>Mission confidentielle. Seuls les modèles installés chez vous restent ouverts${cle === r.modele ? '' : `, et cet agent passe sur ${m.nom}`}.</span></p>` : ''}
      ${etape(1, 'Fournisseur')}
      <div class="mod-fours" role="radiogroup" aria-label="Fournisseur">${Object.entries(FOURNISSEURS).map(carte).join('')}</div>
      ${etape(2, 'Modèle')}
      <div class="mod-modeles" role="radiogroup" aria-label="Modèle">${liste.filter(([, o]) => o.par === m.par).map(rangee).join('')}</div>
      ${etape(3, FOURNISSEURS[m.par].effort)}
      ${effort}
      <dl class="mod-legende" aria-label="Où tourne le modèle">${Object.entries(LIEUX).map(([l, o]) => `<div${l === m.lieu ? ' class="ici"' : ''}><dt>${lieu(l)}</dt><dd>${o.quoi}</dd></div>`).join('')}</dl>
    </div>`;
  }

  function peindreAgent(id) {
    const r = REGLAGES[id], [, m] = modeleDe(id), ferme = verrou(id);
    if (ferme) r.ouverts.delete(r.verrou);
    $$(`[data-modele="${id}"]`).forEach((e) => { e.textContent = m ? `${m.nom}, ${LIEUX[m.lieu].court}` : 'Règles de mise en page, sans modèle'; });
    if (etat.agent !== id) return;
    $('#agent-titre').innerHTML = `${ic(id)}${AGENTS[id]}`;
    const passe = etat.trace.filter((t) => t.id === id);
    $('#agent-corps').innerHTML = `<p class="chapo">${r.role}</p>
      <h3>Modèle</h3>
      ${m ? selecteur(id) : '<p>Cet agent applique des règles de mise en page. Il ne fait appel à aucun modèle.</p>'}
      <h3>Accès</h3>
      <p>Un agent n'ouvre que ce que sa tâche demande.</p>
      <div class="acces">${Object.entries(OUTILS).map(([o, nom]) => `<label class="bascule${ferme && o === r.verrou ? ' verrou' : ''}"><img src="logos/${o}.webp" alt="" width="18" height="18"><span><b>${nom}</b><small>${r.acces[o] || 'Aucun accès'}</small></span><input type="checkbox" data-acces="${o}"${r.ouverts.has(o) ? ' checked' : ''}${ferme && o === r.verrou ? ' disabled' : ''}><span class="b-piste"></span></label>`).join('')}</div>
      ${r.verrou ? noteAcces(id, ferme) : ''}
      <h3>Consignes</h3>
      <textarea id="consignes" rows="4" aria-label="Consignes de l'agent" spellcheck="false">${r.consignes}</textarea>
      <h3>Accord</h3>
      <label class="bascule"><span><b>${r.accord[0]}</b></span><input type="checkbox" data-accord${r.accord[1] ? ' checked' : ''}><span class="b-piste"></span></label>
      <h3>Dernière demande</h3>
      ${passe.length ? `<ul class="journal">${passe.map((t) => `<li><span>${((t.ms || 0) / 1000).toFixed(1).replace('.', ',')} s</span><p>${t.texte}</p></li>`).join('')}</ul>` : "<p>Cet agent n'a pas encore travaillé sur ce rapport.</p>"}
      <p class="pied-volet">Ces réglages restent le temps de la démo. Les réponses des agents sont préenregistrées et ne changent pas.</p>`;
  }

  function choisirModele(d) {
    const r = REGLAGES[etat.agent], secret = $('#confidentiel').checked, haut = $('#agent-corps').parentElement.scrollTop;
    if (d.effort) r.effort = +d.effort;
    else {
      r.modele = d.modeleChoix || Object.keys(MODELES).find((k) => MODELES[k].par === d.fournisseur && !(secret && MODELES[k].lieu !== 'local'));
      delete r.effort;
    }
    peindreAgent(etat.agent);
    $('#agent-corps').parentElement.scrollTop = haut;
    const attr = d.effort ? 'data-effort' : d.modeleChoix ? 'data-modele-choix' : 'data-fournisseur';
    $(`#agent-corps [${attr}][aria-checked="true"]`)?.focus({ preventScroll: true });
  }

  function reglerAgent(e) {
    const r = REGLAGES[etat.agent], c = e.target;
    if (!r || !c.closest('#agent-corps')) return;
    if (c.dataset.acces) {
      r.ouverts[c.checked ? 'add' : 'delete'](c.dataset.acces);
      if (c.dataset.acces !== r.verrou) return;
      peindreAgent(etat.agent);
      $(`#agent-corps [data-acces="${r.verrou}"]`).focus({ preventScroll: true });
    }
    else if ('accord' in c.dataset) r.accord[1] = c.checked;
    else if (c.id === 'consignes') r.consignes = c.value;
  }

  const COMMENTAIRES = [
    { id: 'synthese', doc: 'rapport', ancre: '#s-synthese', qui: 'Paul', quand: 'Vendredi', texte: 'Je me perds dans la troisième phrase. Tu peux la raccourcir ?' },
    { id: 'notes', doc: 'rapport', ancre: '#s-constats', qui: 'Nadia', quand: '2 déc.', texte: "Mes notes de l'entrepôt, à rédiger :\n– quai : ça bouchonne 9h-11h, 3 camions en même temps (cf. chef de quai)\n– réappro des emplacements fait l'après-midi → vides le matin\n– 2 chariots pour 6 préparateurs !!\n– atelier du 3/12 : voir la photo du tableau blanc" },
    { id: 'chiffres', doc: 'rapport', ancre: '#s-chiffres', qui: 'Claire', quand: "Aujourd'hui, 8 h 40", texte: '18 % de retards en novembre, ça me paraît beaucoup. Tu peux vérifier ?' },
    { id: 'malaure-1', doc: 'malaure-rapport', ancre: '[data-s="2"]', qui: 'Marc', quand: 'Hier', resolu: true, texte: 'Préciser que les 320 commandes par jour valent pour la saison.' },
    { id: 'malaure-2', doc: 'malaure-rapport', ancre: '[data-s="3"]', qui: 'Marc', quand: 'Hier', resolu: true, texte: 'Dire qui décide du calendrier des réceptions.' },
    { id: 'malaure-3', doc: 'malaure-rapport', ancre: '[data-s="0"]', qui: 'Marc', quand: 'Hier', resolu: true, texte: 'Raccourcir la synthèse.' },
  ];
  const docVu = () => (etat.vue === 'rapport' ? 'rapport' : etat.vue === 'piece' ? etat.id : null);
  const commentaire = (id) => COMMENTAIRES.find((c) => c.id === id);
  const teteCommentaire = (c) => `<p class="comm-tete"><i aria-hidden="true">${c.qui[0]}</i><b>${c.qui}</b><small>${c.quand}</small>${c.resolu ? tag('Résolu', 'fait') : ''}</p>`;

  function peindreCommentaires() {
    const racine = etat.vue === 'rapport' ? doc : $('#piece'), ici = COMMENTAIRES.filter((c) => c.doc === docVu());
    fermerCommentaire();
    $$('.pin').forEach((p) => p.remove());
    for (const c of ici) {
      const titre = $(`${c.ancre} h2`, racine);
      if (titre) titre.insertAdjacentHTML('beforeend', `<button type="button" class="pin${c.resolu ? ' resolu' : ''}" data-commentaire="${c.id}" aria-label="Commentaire de ${c.qui}" aria-expanded="false">${c.qui[0]}</button>`);
    }
    const ouverts = ici.filter((c) => !c.resolu).length;
    $('#b-commentaires').hidden = !ici.length;
    $('#n-commentaires').textContent = ouverts || '';
    $('#liste-commentaires').innerHTML = ici.map((c) => `<li><button type="button" data-commentaire="${c.id}">${teteCommentaire(c)}<p class="comm-ou">${$(`${c.ancre} h2`, racine)?.firstChild.textContent || ''}</p><p class="comm-texte"></p></button></li>`).join('');
    $$('#liste-commentaires .comm-texte').forEach((p, i) => { p.textContent = ici[i].texte; });
  }

  function ouvrirCommentaire(id) {
    const c = commentaire(id), pin = $(`.pin[data-commentaire="${id}"]`);
    fermerCommentaire();
    if (!pin) return;
    const bloc = pin.closest('.bloc'), carte = document.createElement('div');
    carte.className = 'comm-carte';
    carte.id = 'comm-carte';
    carte.innerHTML = `${teteCommentaire(c)}<p class="comm-texte"></p><p class="comm-pied"><button type="button" data-resoudre="${id}">${c.resolu ? 'Rouvrir' : `${ic('coche')}Résoudre`}</button></p>`;
    $('.comm-texte', carte).textContent = c.texte;
    bloc.append(carte);
    const p = pin.getBoundingClientRect(), b = bloc.getBoundingClientRect();
    carte.style.top = `${p.bottom - b.top + 8}px`;
    carte.style.left = `${Math.max(0, Math.min(p.left - b.left - 14, b.width - carte.offsetWidth))}px`;
    pin.setAttribute('aria-expanded', 'true');
  }

  function fermerCommentaire() {
    $('#comm-carte')?.remove();
    $$('.pin[aria-expanded="true"]').forEach((p) => p.setAttribute('aria-expanded', 'false'));
  }

  function resoudre(id, oui) {
    const c = commentaire(id);
    if (!c) return;
    c.resolu = oui ?? !c.resolu;
    peindreCommentaires();
  }

  function allerCommentaire(b) {
    const id = b.dataset.commentaire;
    if (!b.closest('.volet')) return b.getAttribute('aria-expanded') === 'true' ? fermerCommentaire() : ouvrirCommentaire(id);
    fermer();
    const pin = $(`.pin[data-commentaire="${id}"]`);
    voir(pin, { block: 'center', behavior: 'auto' });
    ouvrirCommentaire(id);
  }

  const FLECHE = '<svg class="fleche" viewBox="0 0 16 20" width="16" height="20"><path d="M1.5 1.5v14.2l3.9-3.6 2.6 6 2.5-1.1-2.6-5.9h5.4z"/></svg>';
  const ALCORIA = '<img src="agent.webp" alt="" width="14" height="14">';
  const PERSONNE = '<svg viewBox="0 0 12 12" width="11" height="11"><circle cx="6" cy="3.6" r="2.3"/><path d="M1.6 11.2c.4-2.6 2.2-4.1 4.4-4.1s4 1.5 4.4 4.1z"/></svg>';
  const pointeur = (classe, nom) => {
    const el = document.createElement('div');
    el.className = `pointeur ${classe}`;
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `${FLECHE}<div class="etiquette"><span class="nom">${classe === 'humain' ? PERSONNE : ALCORIA}<b></b><small></small></span><div class="corps"><div class="corps-dedans"></div></div></div>`;
    $('b', el).textContent = nom;
    document.body.append(el);
    const p = { el, bulle: $('.etiquette', el), corps: $('.corps', el), dedans: $('.corps-dedans', el), ouverte: false, x: innerWidth / 2, y: innerHeight * 0.8, tx: innerWidth / 2, ty: innerHeight * 0.8 };
    new ResizeObserver(() => { if (p.ouverte) p.corps.style.height = `${p.dedans.offsetHeight}px`; }).observe(p.dedans);
    return p;
  };
  const humain = pointeur('humain', 'Nadia');
  const claire = pointeur('humain', 'Claire');
  const robot = pointeur('robot', '');
  let boucle = 0;

  const cadre = document.createElement('div');
  cadre.className = 'cadre';
  cadre.setAttribute('aria-hidden', 'true');
  defile.append(cadre);

  function ouvrirBulle(p, largeur) {
    const { bulle, dedans } = p, large = Math.min(largeur, document.documentElement.clientWidth - 40);
    dedans.replaceChildren();
    dedans.style.width = `${large}px`;
    bulle.style.width = `${bulle.offsetWidth}px`;
    void bulle.offsetWidth;
    p.ouverte = true;
    bulle.classList.add('ouverte');
    bulle.style.width = `${large}px`;
    return dedans;
  }

  async function fermerBulle(p) {
    const { bulle, corps, dedans } = p;
    if (!p.ouverte) return;
    p.ouverte = false;
    bulle.classList.remove('ouverte');
    corps.style.height = '0px';
    bulle.style.width = `${$('.nom', bulle).offsetWidth}px`;
    await new Promise((r) => setTimeout(r, calme ? 0 : 380));
    if (p.ouverte) return;
    dedans.replaceChildren();
    dedans.style.width = '';
    bulle.style.width = '';
  }

  function poster(ou, nom) {
    etat.poste = ou;
    etat.nom = etiquette(nom);
    if (!boucle) animer();
  }

  function viser(el) {
    etat.cible = el && defile.contains(el) ? el : null;
    cadre.classList.toggle('vu', !!etat.cible);
  }

  function liberer() {
    etat.poste = null;
    viser(null);
  }

  function place() {
    const p = etat.poste && etat.poste();
    const ecran = document.documentElement, large = $('.nom', robot.bulle).offsetWidth + 26, haut = robot.ouverte ? robot.dedans.offsetHeight + 70 : 44;
    if (!p) return etat.poste ? [robot.tx, robot.ty, etat.nom] : null;
    return [Math.max(8, Math.min(p[0], ecran.clientWidth - large)), Math.max(haute() + 16, Math.min(p[1], ecran.clientHeight - haut)), etat.nom];
  }

  function encadrer() {
    const el = etat.cible;
    if (!el?.isConnected) return;
    const r = el.getBoundingClientRect(), d = defile.getBoundingClientRect(), jeu = r.height < 40 ? 5 : 10;
    const but = [r.left - d.left + defile.scrollLeft - jeu, r.top - d.top + defile.scrollTop - jeu, r.width + 2 * jeu, r.height + 2 * jeu];
    const c = etat.cadre && cadre.dataset.pose === '1' ? etat.cadre.map((v, i) => v + (but[i] - v) * (calme ? 1 : 0.2)) : but;
    etat.cadre = c;
    cadre.dataset.pose = '1';
    Object.assign(cadre.style, { left: `${c[0]}px`, top: `${c[1]}px`, width: `${c[2]}px`, height: `${c[3]}px` });
  }

  function animer() {
    const c = place();
    robot.el.hidden = !c;
    if (c) {
      if (robot.el.dataset.vu !== '1') { robot.x = c[0] + 60; robot.y = c[1] + 40; robot.vx = robot.vy = 0; robot.el.dataset.vu = '1'; }
      [robot.tx, robot.ty] = c;
      if ($('b', robot.el).textContent !== (c[2] || '')) $('b', robot.el).textContent = c[2] || '';
    } else delete robot.el.dataset.vu;
    if (etat.cible) encadrer(); else delete cadre.dataset.pose;
    const t = performance.now(), dt = Math.min((t - (etat.t || t)) / 1000, 0.05), bord = document.documentElement.clientWidth - 8;
    etat.t = t;
    for (const [p, w] of [[humain, 11], [claire, 11], [robot, 8]]) {
      if (calme) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; }
      else {
        p.vx = (p.vx || 0) + (w * w * (p.tx - p.x) - 2 * w * (p.vx || 0)) * dt;
        p.vy = (p.vy || 0) + (w * w * (p.ty - p.y) - 2 * w * (p.vy || 0)) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      const depasse = p.x + 14 + Math.max(parseFloat(p.bulle.style.width) || 0, p.bulle.offsetWidth) - bord;
      p.bulle.style.translate = depasse > 0 ? `${-Math.round(depasse)}px 0` : '';
    }
    boucle = etat.visite || etat.poste || etat.cible ? requestAnimationFrame(animer) : 0;
  }

  async function approcher(b, qui) {
    const r0 = b.getBoundingClientRect();
    if (r0.bottom > innerHeight || r0.top < 0) { voir(b, { block: 'center', behavior: calme ? 'auto' : 'smooth' }); await attendre(450); }
    const r = b.getBoundingClientRect();
    qui.el.hidden = false;
    qui.tx = Math.min(r.left + Math.min(r.width * 0.6, r.width - 8), document.documentElement.clientWidth - qui.el.offsetWidth - 6);
    qui.ty = r.top + r.height * 0.6;
    await attendre(calme ? 60 : 650);
  }

  async function cliquer(b, qui = humain) {
    if (!b || !etat.visite) return;
    await approcher(b, qui);
    qui.el.classList.add('clic');
    await presser(b);
    await attendre(160);
    qui.el.classList.remove('clic');
  }

  const REPLIQUES = {
    nadia: "18 % de retards ? Il faudrait comparer avec le {logicel>logiciel} d'entrepôt d'Ardevon. Mais le Vérificateur n'y a pas accès…",
    claire: "Alcoria vient d'installer un modèle plus capable sur notre serveur. Les données d'Ardevon restent ici, je peux ouvrir l'accès.",
  };
  const haute = () => $('#bandeau').offsetHeight + $('.barre').offsetHeight;
  const pause = (ms) => new Promise((r) => setTimeout(r, calme ? ms / 4 : ms));

  async function parler(qui, role, texte) {
    const net = texte.replace(/\{[^>]*>([^}]*)\}/g, '$1'), ecran = document.documentElement;
    $('small', qui.el).textContent = role;
    const dedans = ouvrirBulle(qui, 292), phrase = document.createElement('p'), zone = document.createElement('span');
    phrase.className = 'parole frappe';
    phrase.append(zone);
    dedans.append(phrase);
    zone.textContent = net;
    qui.tx = Math.max(8, Math.min(qui.tx, ecran.clientWidth - dedans.offsetWidth - 26));
    qui.ty = Math.max(haute() + 16, Math.min(qui.ty, ecran.clientHeight - dedans.offsetHeight - 70));
    zone.textContent = calme ? net : '';
    const frapper = async (lettres) => {
      for (const l of lettres) {
        if (!etat.visite) return;
        zone.textContent += l;
        await pause(/[.?!…]/.test(l) ? 420 : l === ',' ? 220 : 26 + Math.random() * 52);
      }
    };
    for (const [, avant, faux, juste] of calme ? [] : texte.matchAll(/([^{]*)(?:\{([^>]*)>([^}]*)\})?/g)) {
      await frapper(avant);
      if (!faux) continue;
      let commun = 0;
      while (faux[commun] === juste[commun]) commun++;
      await frapper(faux);
      await pause(420);
      for (let i = faux.length; i > commun && etat.visite; i--) { zone.textContent = zone.textContent.slice(0, -1); await pause(70); }
      await pause(180);
      await frapper(juste.slice(commun));
    }
    phrase.classList.add('finie');
    if (etat.visite) await pause(1500);
  }

  async function ouvrirAcces() {
    await montrer($('#s-chiffres'));
    await approcher($('#s-chiffres [data-n]'), humain);
    await parler(humain, 'Consultante', REPLIQUES.nadia);
    const cote = $('.agents [data-agent="verificateur"]'), porte = cote.offsetParent ? cote : $('.onglets [data-ouvrir="capot"]');
    Object.assign(claire, { x: document.documentElement.clientWidth - 40, y: 90 });
    if (etat.visite) await approcher(porte, claire);
    await fermerBulle(humain);
    humain.el.hidden = true;
    if (!etat.visite) return;
    incarner('Claire', 'Dirigeante');
    await parler(claire, 'Dirigeante', REPLIQUES.claire);
    await fermerBulle(claire);
    await cliquer(porte, claire);
    if (porte !== cote) await cliquer($('.fiche [data-agent="verificateur"]'), claire);
    await attendre(500);
    await cliquer($('#agent-corps [data-fournisseur="openai"]'), claire);
    if (etat.visite) await approcher($('#agent-corps [data-modele-choix="gpt-oss"] .lieu'), claire);
    await attendre(700);
    await cliquer($('#agent-corps [data-acces="odoo"] + .b-piste'), claire);
    await attendre(1500);
    await cliquer($('#volet-agent .fermer'), claire);
    claire.el.hidden = true;
    incarner('Nadia', 'Consultante');
  }

  async function lancer(nom) {
    await cliquer(bouton(nom));
    await attendre(80);
    while (etat.visite && etat.occupe) await attendre(120);
  }

  function nommerVisite(icone, court, suite) {
    $('#visite').innerHTML = `${ic(icone)}<span>${court}<span class="lg">${suite}</span></span>`;
  }

  async function visite() {
    if (etat.sale) { location.hash = 'visite'; location.reload(); return; }
    $('#visite').classList.remove('appel');
    if (etat.vue !== 'rapport') aller('rapport');
    fermer();
    etat.visite = true;
    document.documentElement.classList.add('en-visite');
    nommerVisite('arret', 'Arrêter', ' la visite');
    if (!boucle) animer();
    const suite = [
      () => lancer('constats'), 1600, () => cliquer($('[data-garder="constats"]')), 1000,
      ouvrirAcces, 700,
      () => lancer('chiffres'), 1800, () => cliquer($('[data-garder="chiffres"]')), 1000,
      () => lancer('synthese'), 1800, () => cliquer($('[data-garder="synthese"]')), 1000,
      () => lancer('forme'), 1400,
      () => cliquer($('#envoyer')), 1200,
      () => cliquer($('#avancer')), 1100, () => cliquer($('#avancer')), 1100, () => cliquer($('#avancer')), 1100,
      () => cliquer($('#avancer')), 1100, () => cliquer($('#avancer')), 900,
      () => arret('range', $('#avancer'), { texte: PAROLES.range, ...PENSEES.range }),
    ];
    for (const pas of suite) {
      if (!etat.visite) break;
      await (typeof pas === 'number' ? attendre(pas) : pas());
    }
    etat.visite = false;
    document.documentElement.classList.remove('en-visite');
    humain.el.hidden = claire.el.hidden = true;
    fermerBulle(humain);
    fermerBulle(claire);
    incarner(...(etat.vue === 'rapport' ? ['Nadia', 'Consultante'] : ['Claire', 'Dirigeante']));
    liberer();
    robot.el.hidden = true;
    nommerVisite('visite', 'Revoir', ' la visite');
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, #voile');
    if (!e.target.closest('.comm-carte, [data-commentaire]') && !etat.occupe) fermerCommentaire();
    if (!b) return;
    const d = b.dataset;
    if (d.accueil) return fermerAccueil(d.accueil);
    if (d.fournisseur || d.modeleChoix || d.effort) return choisirModele(d);
    if (b.id === 'voile' || 'fermer' in d) return fermer();
    if (d.action && !etat.occupe) return actions[d.action]();
    if (d.commentaire) return allerCommentaire(b);
    if (d.resoudre) return resoudre(d.resoudre);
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
      if (etat.visite) { etat.visite = false; nommerVisite('visite', 'Visite', ' guidée'); return; }
      return visite();
    }
  });

  const accueil = $('#accueil');

  function fermerAccueil(suite) {
    accueil.hidden = true;
    if (suite === 'visite') return visite();
    $('#visite').classList.add('appel');
    document.addEventListener('pointerdown', () => $('#visite').classList.remove('appel'), { once: true });
  }

  accueil.addEventListener('click', (e) => { if (e.target === accueil) fermerAccueil('seul'); });

  document.addEventListener('keydown', (e) => {
    if (accueil.hidden) { if (e.key === 'Escape') fermer(); return; }
    if (e.key === 'Escape') return fermerAccueil('seul');
    if (e.key !== 'Tab') return;
    const boutons = $$('button', accueil), i = boutons.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
    e.preventDefault();
    boutons[(i + boutons.length) % boutons.length].focus();
  });

  const peindreAgents = () => Object.keys(REGLAGES).forEach(peindreAgent);
  $('#confidentiel').addEventListener('change', peindreAgents);
  peindreAgents();
  document.addEventListener('change', reglerAgent);
  document.addEventListener('input', reglerAgent);
  Object.assign(etat, { vue: 'rapport' });
  for (const [m, mission] of Object.entries(MISSIONS)) mission.taches.forEach((t, i) => Object.assign(t, { m, i }));
  peindreListes();
  peindreCommentaires();

  if (location.hash === '#visite') {
    history.replaceState(null, '', location.pathname);
    setTimeout(visite, 500);
  } else {
    accueil.hidden = false;
    if (self === top) $('.accueil-carte').focus({ preventScroll: true });
  }
  // back to the page the visitor came from, at the place they left it; the link's own address is the fallback
  const bandeau = $('#bandeau');
  new ResizeObserver(() => document.documentElement.style.setProperty('--bandeau', `${bandeau.offsetHeight}px`)).observe(bandeau);
  $('.bandeau-retour').addEventListener('click', ev => {
    let duSite = false;
    try { duSite = new URL(document.referrer).origin === location.origin; } catch (err) { /* no referrer */ }
    if (duSite && history.length > 1) { ev.preventDefault(); history.back(); }
  });
})();
