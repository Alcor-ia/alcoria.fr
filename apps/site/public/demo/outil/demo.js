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

  const ICONES = {
    tete: '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/>',
    cherche: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    compare: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
    plume: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
    pdf: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v5h5"/><path d="M9 13h6M9 17h4"/>',
    base: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
  };
  const svg = (n, t = 14) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[n]}</svg>`;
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

  function aller(vue) {
    document.body.dataset.vue = vue;
    $('.vue-rapport').hidden = vue !== 'rapport';
    $('.vue-jour').hidden = vue !== 'jour';
    $('#fil').innerHTML = vue === 'jour'
      ? '<span>Claire, dirigeante</span>'
      : `<span>Transports Ardevon</span><span class="fil-titre">Diagnostic de l'entrepôt principal</span><span class="etat" id="etat">${ETATS[etat.envoi]}</span>`;
    $('#qui').textContent = vue === 'jour' ? 'C' : 'N';
    $('#qui').title = vue === 'jour' ? 'Claire, dirigeante' : 'Nadia, consultante';
    $('#envoyer').hidden = vue === 'jour';
    defile.scrollTop = 0;
  }

  function ouvrir(nom, agent) {
    fermer();
    const volet = $(`#volet-${nom}`);
    volet.hidden = false;
    $('#voile').hidden = false;
    $$('.fiche .vu').forEach((f) => f.classList.remove('vu'));
    if (agent) {
      const fiche = $(`[data-fiche="${agent}"]`);
      fiche.classList.add('vu');
      fiche.scrollIntoView({ block: 'center' });
    } else {
      $('.volet-corps', volet).scrollTop = 0;
    }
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
    if ($('#etat')) $('#etat').textContent = libelle;
    $('#j-etat').textContent = etat.envoi ? libelle : 'Rapport en rédaction';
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
    if (!b) return;
    const d = b.dataset;
    if (b.id === 'voile' || 'fermer' in d) return fermer();
    if (d.action && !etat.occupe) return actions[d.action]();
    if (d.garder) return decider(d.garder, true);
    if (d.ecarter) return decider(d.ecarter, false);
    if (d.aller) return aller(d.aller);
    if (d.ouvrir) return ouvrir(d.ouvrir);
    if (d.agent) return ouvrir('capot', d.agent);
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

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });

  $('#confidentiel').addEventListener('change', (e) => {
    $('#modele-redacteur').textContent = e.target.checked ? 'Mistral, sur le serveur du cabinet' : "Claude, par l'API Anthropic";
  });

  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#visite')) arreterAppel(); });
  $('#visite').classList.add('appel');
  setTimeout(() => { if (etat.appel && !boucle) animer(); }, 1200);

  if (location.hash === '#visite') {
    history.replaceState(null, '', location.pathname);
    setTimeout(visite, 500);
  }
})();
