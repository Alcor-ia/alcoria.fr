(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ico = n => `<svg class="i"><use href="#i-${n}"/></svg>`;
const fr = (n, d = 0) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const etat = { vue: 'rapport', local: false, vitesse: 1, doc: 'brouillon', fait: {}, visite: null, jetons: 0, cout: 0, duree: 0 };
const attendre = ms => new Promise(r => setTimeout(r, ms / etat.vitesse));
const scene = $('#scene');

const AGENTS = {
  orchestrateur: ['Orchestrateur', '#e3e7f7'], redacteur: ['Rédacteur', '#8ea2ff'], page: ['Metteur en page', '#c79bff'],
  verif: ['Vérificateur', '#6fdca9'], memoire: ['Mémoire', '#f3c969'], vision: ["Lecteur d'images", '#ee9bd6'],
  transcr: ['Transcripteur', '#7fd6ee'], factu: ['Facturation', '#f5a878'], partage: ['Partage', '#9fd0a0'],
};
const SRC = {
  e1: { g: 'entretien', n: 'Entretien · chef de quai', d: '2 décembre, 14e minute', x: "« Entre 9 h et 11 h, j'ai trois camions qui arrivent ensemble et deux portes. Je pose les palettes où je peux. »" },
  o1: { g: 'entretien', n: 'Notes de Nadia · 2 déc.', d: "Observation dans l'entrepôt", x: '« 10 h 05 : 46 palettes au sol devant les portes 1 et 2. Les préparateurs contournent. »' },
  t1: { g: 'photo', n: 'Tableau blanc · atelier du 3 déc.', d: 'Photo lue par le lecteur d\'images', x: "« Réappro l'après-midi → emplacements vides le matin »" },
  r1: { g: 'rapport', n: 'Rapport 2024 · Cartonnages Ferlanne', d: 'Page 14, validé par Claire', x: '« Le réapprovisionnement, déplacé à la veille au soir, a supprimé les attentes du matin. »' },
  x1: { g: 'tableur', n: 'Tableur de suivi · novembre', d: 'Fichier du client, onglet Retards', x: 'Commandes parties en retard : 1 328 sur 8 200, soit 16,2 %.' },
  s1: { g: 'rapport', n: 'Style du cabinet', d: 'Tiré de 12 rapports validés en 2026', x: 'Phrases courtes, à l\'actif. Une recommandation commence par un verbe et dit qui fait quoi.' },
};
const pastilleSrc = id => `<button type="button" class="src" data-src="${id}" data-g="${SRC[id].g}">${SRC[id].n}</button>`;

function toast(txt) {
  const t = el(`<div class="toast">${ico('check')}<span>${txt}</span></div>`);
  $('#toasts').append(t);
  setTimeout(() => { t.classList.add('part'); setTimeout(() => t.remove(), 350); }, 4200);
}
function voir(cible, haut = 90) {
  const y = cible.getBoundingClientRect().top - scene.getBoundingClientRect().top + scene.scrollTop - haut;
  scene.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}
function aller(vue) {
  if (etat.vue !== vue) {
    etat.vue = vue;
    $$('.vue').forEach(v => { v.hidden = v.id !== `vue-${vue}`; });
    $$('.menu button').forEach(b => { if (b.dataset.aller === vue) { b.setAttribute('aria-current', 'page'); b.querySelector('.point')?.remove(); } else b.removeAttribute('aria-current'); });
    scene.scrollTo({ top: 0 });
  }
  fermerCoulisses();
}
const signaler = vue => { const b = $(`.menu [data-aller="${vue}"]`); if (etat.vue !== vue && !b.querySelector('.point')) b.append(el('<i class="point" aria-label="du nouveau"></i>')); };

const heure = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const MODELES = { c: ['Claude', 'API Anthropic'], m: ['Mistral', 'serveur du cabinet'], v: ['Vision', 'hébergeur européen'] };
function mesures(e) {
  let m = e.m;
  if (etat.local && m === 'c') m = 'm';
  const lieu = m === 'v' && etat.local ? 'serveur du cabinet' : m && MODELES[m][1];
  const cout = m && m !== 'm' && !etat.local ? e.j * 12e-6 : 0;
  etat.jetons += e.j || 0; etat.cout += cout; etat.duree += e.d || 0;
  $('#tot-jetons').textContent = fr(etat.jetons);
  $('#tot-cout').textContent = `${fr(etat.cout, etat.cout ? 3 : 0)} €`;
  $('#tot-duree').textContent = `${fr(etat.duree, 1)} s`;
  return [m && `<span class="mod-${m}">${MODELES[m][0]} · ${lieu}</span>`, e.j && `<span>${fr(e.j)} jetons</span>`, m && `<span>${cout ? fr(cout, 3) + ' €' : '0 €'}</span>`, e.d && `<span>${fr(e.d, 1)} s</span>`].filter(Boolean).join('');
}
function pilule(txt, actif) { $('#pilule-txt').textContent = txt; $('#pilule').classList.toggle('actif', !!actif); }
async function pas(run, e) {
  const [nom, couleur] = AGENTS[e.a];
  const li = el(`<li class="pas"><span class="pas-etat"></span><div><span class="pas-agent" style="--c:${couleur}">${nom}</span><p>${e.t}</p>${e.o ? `<code>${e.o}</code>` : ''}</div></li>`);
  $('ol', run).append(li);
  pilule(`${nom} · ${e.t}`, true);
  await Promise.all([attendre(e.w ?? 750), e.pendant?.()]);
  li.classList.add('fini');
  const m = mesures(e);
  if (m) li.lastElementChild.append(el(`<div class="pas-mesure">${m}</div>`));
}
async function tracer(titre, etapes, quand = heure()) {
  const run = el(`<li class="run"><div class="run-tete"><span>${titre}</span><time>${quand}</time></div><ol></ol></li>`);
  $('#runs').prepend(run);
  $('#cou-trace').scrollTo({ top: 0 });
  for (const e of etapes) await pas(run, e);
  pilule("Derrière l'écran", false);
  return run;
}
function porte(run, txt) {
  const li = el(`<li class="pas porte"><span class="pas-etat"></span><div><span class="pas-agent">Validation humaine</span><p>${txt}</p></div></li>`);
  $('ol', run).append(li);
  pilule(`En attente · ${txt}`, true);
  return (ok, suite) => { li.classList.add('fini'); if (!ok) li.classList.add('refus'); $('p', li).textContent = suite; pilule("Derrière l'écran", false); };
}
function decision(hote, txt, oui, non) {
  const d = el(`<div class="decision"><p>${txt}</p><button type="button" class="non">${non}</button><button type="button" class="oui">${oui}</button></div>`);
  hote.append(d);
  return new Promise(r => d.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { d.remove(); r(b.classList.contains('oui')); } }));
}
async function ecrire(cible, morceaux, pasMs = 20) {
  cible.classList.add('curseur');
  for (const m of morceaux) {
    if (typeof m !== 'string') { cible.append(el(m.html)); await attendre(120); continue; }
    const n = document.createTextNode(''); cible.append(n);
    for (const mot of m.split(/(\s+)/)) { n.data += mot; if (mot.trim()) await attendre(pasMs); }
  }
  cible.classList.remove('curseur');
}
const s = id => ({ html: pastilleSrc(id) });
const occupe = async (nom, f) => { if (etat.fait[nom]) return; etat.fait[nom] = 1; try { await f(); } finally { if (etat.fait[nom] === 1) etat.fait[nom] = 2; } };
const bouton = (action, cible) => $(`[data-action="${action}"]${cible ? `[data-cible="${cible}"]` : ''}`);
function fini(b, txt) { b.disabled = true; b.classList.add('fait'); b.lastChild.textContent = txt; b.querySelector('use')?.setAttribute('href', '#i-check'); }

const ACTIONS = {
  rediger: () => occupe('rediger', async () => {
    aller('rapport');
    const b = bouton('rediger'), zone = $('#constats'), notes = $('.notes', zone);
    b.disabled = true; voir($('#sec-constats'));
    const bloc = el('<div class="propose"></div>');
    const paras = [
      ["Le quai de réception reçoit l'essentiel des camions entre 9 h et 11 h. Trois véhicules s'y présentent souvent en même temps, pour deux portes. Les palettes attendent alors au sol et gênent le passage des préparateurs. ", s('e1'), s('o1')],
      ["Le réapprovisionnement des emplacements de préparation se fait l'après-midi. Le matin, quand les commandes sont les plus nombreuses, les préparateurs trouvent des emplacements vides et attendent un cariste. ", s('t1')],
      ["L'entrepôt compte deux chariots pour six préparateurs. Le cabinet a rencontré la même situation chez Cartonnages Ferlanne en 2024. Déplacer le réapprovisionnement à la veille au soir avait alors suffi. ", s('r1')],
    ];
    const run = await tracer('Rédiger les constats depuis les notes', [
      { a: 'orchestrateur', t: 'Découpe la demande en trois tâches', m: 'm', j: 420, d: .6, w: 600 },
      { a: 'transcr', t: "Relit le compte rendu d'entretien et les notes de Nadia", o: 'terrain.lire("entretien chef de quai", "notes du 2 déc.")', m: 'm', j: 2310, d: 1.4 },
      { a: 'memoire', t: 'Cherche des situations proches dans les anciens rapports', o: 'memoire.chercher("quai saturé, réapprovisionnement")', m: 'm', j: 1150, d: .9 },
      { a: 'redacteur', t: 'Rédige trois constats et cite ses sources', m: 'c', j: 1840, d: 3.2, pendant: async () => {
        notes.classList.add('range'); zone.append(bloc); voir(bloc, 170);
        for (const p of paras) { const n = el('<p></p>'); bloc.append(n); await ecrire(n, p); }
      } },
    ]);
    const clore = porte(run, 'Nadia relit avant d\'intégrer au rapport');
    decision(bloc, 'Trois constats rédigés à partir de vos notes. Relisez avant de les garder.', 'Intégrer au rapport', 'Refuser').then(ok => {
      if (ok) { notes.remove(); bloc.replaceWith(...bloc.children); fini(b, 'Rédigé, relu par Nadia'); clore(true, 'Intégré par Nadia'); }
      else { bloc.remove(); notes.classList.remove('range'); b.disabled = false; etat.fait.rediger = 0; clore(false, 'Refusé par Nadia, rien ne change'); }
    });
  }),

  ameliorer: cible => occupe(`ameliorer-${cible}`, async () => {
    aller('rapport');
    const b = bouton('ameliorer', cible), sec = $(`#sec-${cible}`);
    b.disabled = true; voir(sec);
    const VERSIONS = {
      synthese: [[$('#phrase-synthese'), "Les retards viennent de l'organisation du quai et du réapprovisionnement."]],
      reco: $$('#reco li').map((li, i) => [li, [
        'Étaler les arrivées de camions entre 7 h et 12 h, avec un créneau réservé par transporteur.',
        'Réapprovisionner les emplacements de préparation la veille au soir.',
        "Louer un troisième chariot pendant trois mois, puis décider de l'achat sur les résultats.",
      ][i]]),
    }[cible];
    const avant = VERSIONS.map(([n]) => n.textContent);
    const run = await tracer(cible === 'reco' ? 'Améliorer les recommandations' : 'Améliorer la synthèse', [
      { a: 'memoire', t: 'Retrouve la façon d\'écrire du cabinet', o: 'memoire.style("rapports validés par Claire")', m: 'm', j: 980, d: .8 },
      { a: 'redacteur', t: 'Propose une réécriture, phrase par phrase', m: 'c', j: cible === 'reco' ? 1320 : 760, d: cible === 'reco' ? 2.4 : 1.5, pendant: async () => {
        for (const [n, apres] of VERSIONS) {
          const corps = n.tagName === 'LI' ? n : n;
          corps.innerHTML = `<span><del>${corps.textContent}</del> <ins></ins></span>`;
          await ecrire($('ins', corps), [apres], 26);
        }
      } },
    ]);
    const hote = el('<div class="propose"></div>');
    $('.sec-corps', sec).append(hote);
    voir(hote, 420);
    hote.append(el(`<p>${cible === 'reco' ? 'Recommandations réécrites à l\'actif. La troisième reprend ce qui avait marché chez Cartonnages Ferlanne.' : 'Phrase raccourcie, dans le style des rapports du cabinet.'} ${pastilleSrc(cible === 'reco' ? 'r1' : 's1')}</p>`));
    const clore = porte(run, 'Nadia accepte ou refuse la réécriture');
    decision(hote, 'Le texte barré disparaît si vous acceptez.', 'Accepter', 'Refuser').then(ok => {
      VERSIONS.forEach(([n, apres], i) => { n.textContent = ok ? apres : avant[i]; });
      hote.remove();
      if (ok) { fini(b, 'Améliorée'); clore(true, 'Accepté par Nadia'); }
      else { b.disabled = false; etat.fait[`ameliorer-${cible}`] = 0; clore(false, 'Refusé par Nadia, le texte d\'origine reste'); }
    });
  }),

  mettreEnPage: () => occupe('mettreEnPage', async () => {
    aller('rapport');
    const b = bouton('mettreEnPage'), f = $('#feuille');
    b.disabled = true; b.classList.add('enmarche'); scene.scrollTo({ top: 0, behavior: 'smooth' });
    await tracer('Mettre le rapport en page', [
      { a: 'orchestrateur', t: 'Confie le rapport au metteur en page', m: 'm', j: 310, d: .4, w: 500 },
      { a: 'page', t: 'Applique le gabarit du cabinet : page de garde, titres, tableaux, pied de page', o: 'gabarit.appliquer("Rapport de mission 2026")', m: 'm', j: 1480, d: 1.9, w: 1700, pendant: async () => {
        f.classList.add('passe'); await attendre(420); f.classList.replace('brut', 'forme'); await attendre(1200); f.classList.remove('passe');
      } },
      { a: 'page', t: 'Prépare l\'aperçu PDF, 6 pages', o: 'pdf.apercu()', d: .7, w: 500 },
    ]);
    b.classList.remove('enmarche'); fini(b, 'Mis en page');
    toast('Le rapport est à la forme du cabinet. Nadia n\'a rien eu à reprendre à la main.');
  }),

  verifier: () => occupe('verifier', async () => {
    aller('rapport');
    const b = bouton('verifier');
    b.disabled = true; b.classList.add('enmarche'); voir($('#sec-chiffres'), 140);
    const run = await tracer('Vérifier les chiffres', [
      { a: 'verif', t: 'Ouvre les données de la mission', o: 'fichiers.lire("Suivi Ardevon novembre.xlsx")', d: .5, w: 600 },
      { a: 'verif', t: 'Compare six chiffres du rapport à leur source', m: 'm', j: 2640, d: 2.1, pendant: async () => {
        for (let n = 1; n <= 6; n++) { await attendre(330); $$(`.chf[data-n="${n}"]`).forEach(c => c.classList.add(c.classList.contains('faux') ? 'ecart' : 'vu')); }
      } },
    ]);
    b.classList.remove('enmarche');
    const hote = el(`<div class="alerte"><p><b>Un écart sur six chiffres.</b> Le rapport dit 18 % de commandes en retard en novembre. Le tableur du client donne 16,2 %. ${pastilleSrc('x1')}</p></div>`);
    $('#ecart').append(hote);
    const clore = porte(run, 'Nadia décide quoi faire de l\'écart');
    decision(hote, 'Les cinq autres chiffres correspondent à leur source.', 'Corriger en 16 %', 'Garder 18 %').then(ok => {
      $$('.chf.faux').forEach(c => { c.classList.remove('ecart'); if (ok) { c.textContent = '16 %'; c.classList.add('vu'); } });
      hote.remove(); fini(b, ok ? 'Chiffres vérifiés' : 'Vérifié, un écart gardé');
      clore(ok, ok ? 'Corrigé par Nadia : 16 %' : 'Nadia garde 18 %, l\'écart reste signalé à Claire');
    });
  }),

  pdf: async () => {
    const b = bouton('pdf'); b.disabled = true;
    await tracer('Exporter en PDF', [{ a: 'page', t: 'Produit le PDF au gabarit du cabinet', o: 'pdf.exporter("Rapport-Ardevon.pdf")', d: 1.1, w: 900 }]);
    b.disabled = false;
    toast('Rapport-Ardevon.pdf est prêt, 6 pages. Dans cette démo, aucun fichier n\'est créé.');
  },

  relecture: () => etat.doc === 'brouillon' ? ACTIONS.avancer() : toast('Le rapport est déjà parti en relecture.'),

  avancer: () => occupe('avancer', async () => {
    const b = $('#etape-suivante'), note = $('#etape-note');
    const marquer = (...ids) => $$('#parcours li').forEach(li => { if (ids.includes(li.dataset.e)) { li.classList.remove('encours'); li.classList.add('fait'); } });
    const journal = txt => { $('#journal .vide')?.remove(); $('#journal').append(el(`<li><time>${heure()}</time><span>${txt}</span></li>`)); };
    b.disabled = true;
    if (etat.doc === 'brouillon') {
      await tracer('Envoyer le rapport en relecture', [
        { a: 'orchestrateur', t: 'Vérifie que le rapport est complet', m: 'm', j: 640, d: .7, w: 600 },
        { a: 'partage', t: 'Prévient Marc et Claire, propose un créneau de relecture', o: 'messagerie.preparer(…) · agenda.proposer("relecture, 30 min")', d: .9 },
      ]);
      etat.doc = 'relecture'; marquer('relecture');
      $('#doc-etat').textContent = 'En relecture'; $('#doc-etat').classList.add('attente');
      $('#bord-ardevon').textContent = 'À relire'; $('#bord-ardevon').classList.add('attente');
      $('#relire-ardevon').hidden = false;
      fini(bouton('relecture'), 'En relecture');
      b.textContent = 'Valider et partager au client'; note.textContent = 'Claire relit. Sa validation crée le lien et prépare l\'e-mail.';
      signaler('partage'); signaler('bord');
      toast('Rapport envoyé à Marc et Claire. Rien ne part chez le client sans la validation de Claire.');
    } else if (etat.doc === 'relecture') {
      const run = await tracer('Partager le rapport au client', [{ a: 'partage', t: 'Attend la décision de Claire', d: .2, w: 400 }]);
      porte(run, 'Claire valide le rapport')(true, 'Validé par Claire');
      marquer('valide');
      for (const e of [
        { a: 'page', t: 'Fige la version validée en PDF', o: 'pdf.exporter("Rapport-Ardevon.pdf")', d: 1.1 },
        { a: 'partage', t: 'Crée un lien personnel, valable 30 jours', o: 'partage.creer_lien(expire: "30 j", code: "par e-mail")', d: .4, w: 600 },
        { a: 'partage', t: 'Envoie l\'e-mail depuis la boîte de Claire', o: 'messagerie.envoyer(…)  // OAuth', d: .8 },
        { a: 'partage', t: 'Demande la signature du bon de validation', o: 'signature.demander(format: "PAdES")', d: .6, w: 600 },
      ]) await pas(run, e);
      pilule("Derrière l'écran", false);
      etat.doc = 'partage'; marquer('partage');
      $('#portail').classList.remove('verrou');
      $('#doc-etat').textContent = 'Partagé au client'; $('#doc-etat').className = 'pastille accent';
      $('#bord-ardevon').textContent = 'Chez le client'; $('#bord-ardevon').className = 'pastille accent';
      $('#relire-ardevon').hidden = true;
      journal('Lien envoyé à la direction de Transports Ardevon');
      b.textContent = 'Simuler la lecture et la signature du client'; note.textContent = 'Dans la vraie vie, vous attendez. Ici, vous pouvez jouer le client.';
    } else if (etat.doc === 'partage') {
      $('[data-e="ouvert"]').classList.add('encours');
      await attendre(700); marquer('ouvert'); journal('Rapport ouvert par le client, code reçu par e-mail');
      await attendre(900); journal('Rapport lu jusqu\'à la page 6');
      $('[data-e="signe"]').classList.add('encours');
      await attendre(1100);
      $('#portail-signe').classList.add('signe'); $('#signe-etat').textContent = `Signé le 7 décembre 2026 à ${heure().replace(':', ' h ')} · PAdES, horodaté`;
      marquer('signe'); journal('Bon de validation signé');
      await tracer('Ranger le rapport signé', [
        { a: 'partage', t: 'Contrôle la signature et archive le PDF signé', o: 'signature.verifier() · archive.verser(durée: "10 ans")', d: .7 },
        { a: 'memoire', t: 'Ajoute le rapport à la mémoire du cabinet', o: 'memoire.indexer("Rapport-Ardevon.pdf")', m: 'm', j: 5200, d: 2.6 },
        { a: 'factu', t: 'Met à jour la fiche du client', o: 'crm.enrichir("Transports Ardevon", mission: "terminée")', d: .4, w: 500 },
      ]);
      etat.doc = 'signe'; marquer('memoire');
      $('#doc-etat').textContent = 'Signé'; $('#doc-etat').className = 'pastille ok';
      $('#bord-ardevon').textContent = 'Signé'; $('#bord-ardevon').className = 'pastille ok';
      b.textContent = 'Rapport signé et rangé'; note.textContent = 'Le rapport Ardevon servira aux prochaines missions.';
      toast('Bon de validation signé. Le rapport rejoint la mémoire du cabinet.');
      etat.fait.avancer = 2; return;
    }
    b.disabled = false; etat.fait.avancer = 0;
  }),

  transcrire: () => occupe('transcrire', async () => {
    aller('terrain');
    const b = bouton('transcrire'), zone = $('#transcription'), barres = $$('#onde span');
    b.disabled = true; zone.innerHTML = '';
    const repliques = [
      ['Nadia', 'À quel moment le quai se bloque-t-il ?'],
      ['Chef de quai', "Entre 9 h et 11 h. <mark>J'ai trois camions qui arrivent ensemble et deux portes.</mark> Je pose les palettes où je peux."],
      ['Nadia', 'Et les préparateurs, pendant ce temps ?'],
      ['Chef de quai', "Ils contournent. Et le matin, <mark>les emplacements sont vides</mark>. Le réappro passe l'après-midi."],
    ];
    await tracer("Transcrire l'entretien", [
      { a: 'transcr', t: 'Transcrit 42 minutes, deux voix reconnues', o: 'transcription.lancer("entretien-chef-de-quai.m4a")', m: 'm', j: 9400, d: 38, pendant: async () => {
        for (let i = 0; i < repliques.length; i++) {
          barres.slice(i * 15, i * 15 + 15).forEach((x, k) => setTimeout(() => x.classList.add('lu'), k * 40 / etat.vitesse));
          zone.append(el(`<div class="replique"><b>${repliques[i][0]}</b><p>${repliques[i][1]}</p></div>`));
          await attendre(800);
        }
      } },
      { a: 'redacteur', t: 'Écrit le compte rendu au modèle du cabinet', m: 'm', j: 1260, d: 2.2, w: 900 },
    ]);
    const cr = el(`<div class="cr"><h3>Compte rendu proposé</h3><ul><li>Le quai sature entre 9 h et 11 h, avec trois camions pour deux portes.</li><li>Les palettes posées au sol gênent les préparateurs.</li><li>Le réapprovisionnement de l'après-midi laisse des emplacements vides le matin.</li></ul></div>`);
    zone.append(cr); fini(b, 'Transcrit');
    decision(cr, 'Nadia corrige si besoin, puis verse le compte rendu au dossier.', 'Verser au rapport', 'Plus tard').then(ok => { if (ok) { signaler('rapport'); toast('Compte rendu versé au dossier Ardevon. Le rédacteur peut s\'en servir.'); } });
  }),

  lirePhoto: () => occupe('lirePhoto', async () => {
    aller('terrain');
    const b = bouton('lirePhoto'), photo = $('#photo'), lus = $('#lus'), reps = $$('.rep');
    b.disabled = true; voir(photo, 160);
    const textes = ['Quai saturé de 9 h à 11 h, trois camions pour deux portes', "Réapprovisionnement l'après-midi, emplacements vides le matin", 'Deux chariots pour six préparateurs', '16 % de retards en novembre', 'Idée notée sur un papier : réapprovisionner la veille au soir'];
    await tracer('Lire la photo du tableau blanc', [
      { a: 'vision', t: "Repère l'écriture au feutre et les flèches", o: 'vision.lire("tableau-atelier-0312.jpg")', m: 'v', j: 1920, d: 2.8, pendant: async () => {
        photo.classList.add('lecture'); await attendre(700);
        for (let i = 0; i < reps.length; i++) { reps[i].classList.add('vu'); lus.append(el(`<li>${ico('check')}<span>${textes[i]}</span></li>`)); await attendre(480); }
        photo.classList.remove('lecture');
      } },
      { a: 'verif', t: 'Rapproche le « 16 % » du tableur de suivi', o: 'fichiers.lire("Suivi Ardevon novembre.xlsx")', m: 'm', j: 540, d: .6, w: 600 },
    ]);
    fini(b, 'Photo lue');
    const action = el('<li class="action"></li>'); lus.append(action);
    decision(action, 'Cinq éléments lus. Le 16 % correspond au tableur du client.', 'Verser au rapport', 'Plus tard').then(ok => { action.remove(); if (ok) { signaler('rapport'); toast('Cinq notes versées au dossier Ardevon, avec la photo comme source.'); } });
  }),

  facture: () => occupe('facture', async () => {
    aller('connecteurs');
    const b = bouton('facture'), f = $('#facture'), lignes = $$('.t-temps tbody tr');
    b.disabled = true; voir($('.flux'), 80);
    const run = await tracer('Préparer la facture de novembre', [
      { a: 'factu', t: "Lit les temps saisis dans l'agenda", o: 'agenda.lire_temps(client: "Transports Ardevon", mois: "2026-11")', d: .6, pendant: async () => { for (const l of lignes) { l.classList.add('passe'); await attendre(260); } } },
      { a: 'factu', t: 'Retrouve le tarif de la lettre de mission', o: 'crm.lire_fiche("Transports Ardevon")', d: .4, w: 600 },
      { a: 'factu', t: 'Crée le brouillon dans la facturation', o: 'facturation.creer_brouillon(lignes: 3)', d: .9, pendant: async () => {
        f.classList.remove('vide');
        f.innerHTML = `<div class="facture-tete"><div><b>Facture F2026-118</b><small>Transports Ardevon · novembre 2026</small></div><span class="pastille attente" id="facture-etat">Brouillon</span></div><dl></dl>`;
        for (const [k, v, c] of [['Nadia, 6,5 jours à 950 €', '6 175,00 €'], ['Marc, 2 jours à 950 €', '1 900,00 €'], ['Hugo, 1,5 jour à 950 €', '1 425,00 €'], ['Total HT', '9 500,00 €', 'total'], ['TVA 20 %', '1 900,00 €'], ['Total TTC', '11 400,00 €', 'total']]) {
          $('dl', f).append(el(`<div class="${c || ''}"><dt>${k}</dt><dd>${v}</dd></div>`)); await attendre(170);
        }
      } },
    ]);
    const clore = porte(run, 'Karim relit avant l\'envoi');
    decision(f, 'Les jours viennent de l\'agenda, le tarif de la lettre de mission.', 'Valider et envoyer', 'Corriger').then(ok => {
      if (ok) {
        $('#facture-etat').textContent = 'Envoyée, archivée 10 ans'; $('#facture-etat').className = 'pastille ok';
        fini(b, 'Facture envoyée'); clore(true, 'Validée par Karim'); majConnecteur('facturation', 'Facture F2026-118 envoyée à l\'instant');
        toast('Facture envoyée au client et archivée. Karim n\'a rien recopié.');
      } else { clore(false, 'Karim reprend la facture à la main'); $('#facture-etat').textContent = 'À corriger par Karim'; fini(b, 'Brouillon créé'); }
    });
  }),
};

const REPONSES = {
  logistique: {
    q: 'Nos références de missions en logistique',
    paras: [
      ['Le cabinet a mené quatre missions en logistique depuis 2023. Marc en a dirigé trois.'],
      ['Chez Cartonnages Ferlanne, en 2024, la réorganisation de la préparation de commandes a porté sur un entrepôt de 8 000 m². ', 1, " Pour les Vergers de Malaure, le schéma directeur logistique de la coopérative se termine ce mois-ci. ", 2],
      ["En 2023, Menuiseries Vauclarin a confié au cabinet l'implantation de son magasin de pièces. ", 3, ' Le diagnostic en cours chez Transports Ardevon ne peut être cité qu\'avec leur accord. ', 4],
    ],
    sources: [
      ['Cartonnages Ferlanne', 'Rapport final, 2024', '<mark>Réorganisation de la préparation de commandes</mark> de l\'entrepôt de 8 000 m², menée par Marc et Hugo sur quatre mois.', 'p. 3'],
      ['Vergers de Malaure', 'Rapport final, décembre 2026', '<mark>Schéma directeur logistique</mark> de la coopérative : trois sites, une plateforme commune.', 'p. 2'],
      ['Menuiseries Vauclarin', 'Rapport de mission, 2023', '<mark>Implantation du magasin de pièces</mark> et règles de rangement, avec l\'équipe de l\'atelier.', 'p. 5'],
      ['Transports Ardevon', 'Lettre de mission, 2026', 'Clause 7 : le client <mark>autorise la citation de la mission après accord écrit</mark>.', 'p. 4'],
    ],
  },
  ferlanne: {
    q: 'Ce que nous avons recommandé à Ferlanne sur le réapprovisionnement',
    paras: [
      ['En 2024, le cabinet a recommandé à Cartonnages Ferlanne de déplacer le réapprovisionnement à la veille au soir. ', 1],
      ['Six mois plus tard, le compte rendu de suivi notait la fin des attentes du matin. La direction avait gardé un cariste en renfort le lundi. ', 2],
    ],
    sources: [
      ['Cartonnages Ferlanne', 'Rapport final, 2024', '<mark>Le réapprovisionnement, déplacé à la veille au soir</mark>, a supprimé les attentes du matin.', 'p. 14'],
      ['Cartonnages Ferlanne', 'Compte rendu de suivi, 2025', 'Plus d\'attente le matin. <mark>Un cariste reste en renfort le lundi</mark>, jour des plus grosses arrivées.', 'p. 1'],
    ],
  },
};
async function chercher(cle) {
  const r = REPONSES[cle];
  if (!r) return toast('Cette démo ne répond qu\'aux deux questions proposées. Les réponses sont préenregistrées.');
  if (etat.fait.chercher === 1) return;
  etat.fait.chercher = 1;
  aller('memoire');
  $('#q').value = r.q;
  const rep = $('#reponse'), src = $('#sources');
  rep.innerHTML = ''; src.innerHTML = ''; $('#reponse-pied').hidden = true; $('#memoire-resultat').hidden = false;
  await tracer('Interroger la mémoire du cabinet', [
    { a: 'memoire', t: 'Cherche dans 212 rapports et 480 comptes rendus', o: `memoire.chercher("${r.q.toLowerCase()}")`, d: .3, w: 700 },
    { a: 'memoire', t: `Garde les ${r.sources.length} passages les plus proches`, m: 'm', j: 3100, d: .9, pendant: async () => {
      for (const [i, [client, doc, extrait, page]] of r.sources.entries()) { src.append(el(`<article class="source" id="source-${i + 1}"><div class="source-tete"><span class="cit">${i + 1}</span><b>${client}</b><span>${page}</span></div><p>${extrait}</p><small>${doc}</small></article>`)); await attendre(220); }
    } },
    { a: 'redacteur', t: 'Répond en citant chaque source', m: 'm', j: 1480, d: 2.7, pendant: async () => {
      for (const p of r.paras) { const n = el('<p></p>'); rep.append(n); await ecrire(n, p.map(m => typeof m === 'number' ? { html: `<button type="button" class="cit" data-cit="${m}" aria-label="Source ${m}">${m}</button>` } : m), 24); }
    } },
  ]);
  $('#reponse-pied').hidden = false;
  etat.fait.chercher = 2;
}

const CONNECTEURS = [
  ['messagerie', 'Messagerie', 'Gmail ou Outlook, connexion OAuth', 'envoi', 'Dernier envoi il y a 12 min', ['lire', 'preparer', 'envoyer']],
  ['agenda', 'Agenda', 'Celui que le cabinet utilise déjà', 'bord', '3 entretiens repérés cette semaine', ['lire_creneaux', 'lire_temps', 'proposer']],
  ['crm', 'CRM', 'Le fichier clients de Paul', 'memoire', 'Fiche Ardevon enrichie hier', ['lire_fiche', 'enrichir']],
  ['fichiers', 'Fichiers', 'Sur le serveur du cabinet', 'serveur', '212 rapports indexés', ['lire', 'indexer']],
  ['facturation', 'Facturation', "Outil maison, à la place de l'ancien logiciel", 'chiffres', 'Aucune facture en attente', ['creer_brouillon', 'envoyer', 'archiver']],
  ['signature', 'Signature', 'Électronique, PAdES', 'plume', '1 signature en attente', ['demander', 'verifier']],
];
function majConnecteur(id, txt) { const c = $(`#cnx-${id}`); if (c) { $('.cnx-txt', c).textContent = txt; c.dataset.fixe = txt; } }
function connecteurs() {
  const hote = $('#connecteurs');
  for (const [id, nom, sous, i, e, outils] of CONNECTEURS) {
    hote.append(el(`<article class="cnx" id="cnx-${id}" data-fixe="${e}"><div class="cnx-tete"><span class="cnx-ico">${ico(i)}</span><div><b>${nom}</b><small>${sous}</small></div><label class="inter"><input type="checkbox" checked aria-label="${nom} : branché"><span></span></label></div><div class="cnx-etat"><span class="voyant"></span><span class="cnx-txt">${e}</span></div><div class="cnx-outils">${outils.map(o => `<code>${id}.${o}</code>`).join('')}</div></article>`));
  }
  hote.addEventListener('change', ev => {
    const c = ev.target.closest('.cnx'), on = ev.target.checked;
    c.classList.toggle('coupe', !on);
    $('.cnx-txt', c).textContent = on ? c.dataset.fixe : "Débranché. Les agents ne peuvent plus s'en servir.";
    toast(on ? `${$('b', c).textContent} rebranché.` : `${$('b', c).textContent} débranché. Les agents travaillent sans.`);
  });
  setInterval(async () => {
    if (etat.vue !== 'connecteurs' || document.hidden) return;
    const libres = $$('.cnx:not(.coupe):not(.synchro)');
    const c = libres[Math.floor(Math.random() * libres.length)];
    if (!c) return;
    c.classList.add('synchro'); $('.cnx-txt', c).textContent = 'Synchronisation…';
    await new Promise(r => setTimeout(r, 1300));
    c.classList.remove('synchro');
    if (!c.classList.contains('coupe')) { $('.cnx-txt', c).textContent = "Synchronisé à l'instant"; setTimeout(() => { if (!c.classList.contains('coupe') && !c.classList.contains('synchro')) $('.cnx-txt', c).textContent = c.dataset.fixe; }, 2600); }
  }, 2800);
}

function ouvrirCoulisses() { $('#coulisses').classList.add('ouvert'); $('#pilule').setAttribute('aria-expanded', 'true'); if (getComputedStyle($('#pilule')).display !== 'none') $('#voile').hidden = false; }
function fermerCoulisses() { $('#coulisses').classList.remove('ouvert'); $('#pilule').setAttribute('aria-expanded', 'false'); if ($('#palette').hidden) $('#voile').hidden = true; }

const sansAccent = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const COMMANDES = [
  ['Agent', 'Rédiger les constats depuis les notes', 'etoile', () => ACTIONS.rediger(), 'Rapport'],
  ['Agent', 'Mettre le rapport en page', 'page', () => ACTIONS.mettreEnPage(), 'Rapport'],
  ['Agent', 'Vérifier les chiffres', 'chiffres', () => ACTIONS.verifier(), 'Rapport'],
  ['Agent', 'Améliorer les recommandations', 'etoile', () => ACTIONS.ameliorer('reco'), 'Rapport'],
  ['Agent', 'Lire la photo du tableau blanc', 'photo', () => ACTIONS.lirePhoto(), 'Terrain'],
  ['Agent', "Transcrire l'entretien du chef de quai", 'micro', () => ACTIONS.transcrire(), 'Terrain'],
  ['Agent', 'Chercher nos références en logistique', 'memoire', () => chercher('logistique'), 'Mémoire'],
  ['Agent', 'Préparer la facture de novembre', 'chiffres', () => ACTIONS.facture(), 'Connecteurs'],
  ['Aller à', 'Tableau de bord de Claire', 'bord', () => aller('bord')],
  ['Aller à', 'Rapport Transports Ardevon', 'doc', () => aller('rapport')],
  ['Aller à', 'Terrain', 'micro', () => aller('terrain')],
  ['Aller à', 'Mémoire du cabinet', 'memoire', () => aller('memoire')],
  ['Aller à', 'Connecteurs', 'prise', () => aller('connecteurs')],
  ['Aller à', 'Partage et signature', 'envoi', () => aller('partage')],
  ['Démo', 'Voir la démo en 60 secondes', 'lecture', () => visite()],
  ['Démo', "Ouvrir « Derrière l'écran »", 'trace', () => ouvrirCoulisses()],
];
let choix = [], rang = 0;
function listerPalette() {
  const q = sansAccent($('#palette-q').value.trim());
  choix = COMMANDES.filter(c => !q || q.split(/\s+/).every(m => sansAccent(c[1] + ' ' + c[0] + ' ' + (c[4] || '')).includes(m)));
  if (!choix.length) choix = [['Agent', `Demander à la mémoire du cabinet : « ${$('#palette-q').value.trim()} »`, 'memoire', () => { const t = sansAccent($('#palette-q').value); aller('memoire'); chercher(/logist|referenc/.test(t) ? 'logistique' : /ferlanne|reappro/.test(t) ? 'ferlanne' : ''); }]];
  rang = Math.min(rang, choix.length - 1);
  let groupe = '';
  $('#palette-liste').innerHTML = choix.map((c, i) => `${c[0] !== groupe ? `<li class="groupe" role="presentation">${groupe = c[0]}</li>` : ''}<li role="option" id="cmd-${i}" data-i="${i}" aria-selected="${i === rang}">${ico(c[2])}<span>${c[1]}</span>${c[4] ? `<small>${c[4]}</small>` : ''}</li>`).join('');
  $('#palette-q').setAttribute('aria-activedescendant', `cmd-${rang}`);
  $(`#cmd-${rang}`)?.scrollIntoView({ block: 'nearest' });
}
function ouvrirPalette() { $('#palette').hidden = false; $('#voile').hidden = false; $('#palette-q').value = ''; rang = 0; listerPalette(); $('#palette-q').focus({ preventScroll: true }); }
function fermerPalette() { $('#palette').hidden = true; if (!$('#coulisses').classList.contains('ouvert')) $('#voile').hidden = true; }
function lancerCommande(i) { const c = choix[i]; if (!c) return; c[3](); fermerPalette(); }

function bulle(b) {
  const x = SRC[b.dataset.src], n = $('#bulle');
  n.innerHTML = `<b>${x.n}</b><blockquote>${x.x}</blockquote><small>${x.d}</small>`;
  n.hidden = false;
  const r = b.getBoundingClientRect(), l = n.getBoundingClientRect();
  n.style.left = `${Math.max(12, Math.min(r.left, innerWidth - l.width - 12))}px`;
  n.style.top = `${r.bottom + l.height + 16 > innerHeight ? Math.max(12, r.top - l.height - 8) : r.bottom + 8}px`;
}

const clic = sel => $(sel)?.click();
const ETAPES = [
  [7, "Nadia part de ses notes. L'agent rédige les constats et cite ses sources.", async () => { aller('rapport'); await ACTIONS.rediger(); await attendre(1100); clic('#constats .oui'); await attendre(500); }],
  [5, 'Un clic met le rapport à la forme du cabinet.', async () => { await ACTIONS.mettreEnPage(); await attendre(1600); }],
  [5, 'Chaque chiffre est comparé aux données de la mission. Nadia tranche.', async () => { await ACTIONS.verifier(); await attendre(1500); clic('#ecart .oui'); await attendre(700); }],
  [6, 'Une photo de tableau blanc devient des notes pour le rapport.', async () => { aller('terrain'); await attendre(500); await ACTIONS.lirePhoto(); await attendre(900); }],
  [6, 'Paul interroge les anciens rapports. La réponse cite ses sources.', async () => { aller('memoire'); await attendre(400); await chercher('logistique'); await attendre(1200); }],
  [5, 'Les temps passent seuls dans la facture. Karim valide.', async () => { aller('connecteurs'); await attendre(400); await ACTIONS.facture(); await attendre(1100); clic('#facture .oui'); await attendre(800); }],
  [13, 'Claire valide. Le client reçoit un lien et signe en ligne.', async () => { aller('partage'); await attendre(500); while (etat.doc !== 'signe' && etat.visite) { await ACTIONS.avancer(); await attendre(700); } }],
  [6, 'Claire suit tout le cabinet sur un seul écran.', async () => { aller('bord'); await attendre(5200); }],
];
async function visite() {
  if (etat.visite) return;
  const jeton = etat.visite = {};
  fermerPalette(); fermerCoulisses();
  etat.vitesse = .92;
  const prog = $('#visite-prog');
  prog.innerHTML = ETAPES.map(() => '<span></span>').join('');
  $('#visite').hidden = false; $('#lancer-visite').hidden = true;
  for (const [i, [duree, txt, f]] of ETAPES.entries()) {
    if (etat.visite !== jeton) return;
    $('#visite-txt').textContent = txt;
    prog.children[i].style.setProperty('--duree', `${duree}s`); prog.children[i].className = 'encours';
    await f();
    prog.children[i].className = 'fait';
  }
  if (etat.visite === jeton) { arreterVisite(); toast('À vous. Chaque bouton fonctionne, et le panneau « Derrière l\'écran » montre ce que font les agents.'); }
}
function arreterVisite() { etat.visite = null; etat.vitesse = 1; $('#visite').hidden = true; $('#lancer-visite').hidden = false; }

document.addEventListener('click', ev => {
  const t = ev.target;
  const src = t.closest('.src');
  if (src) return bulle(src);
  if (!t.closest('#bulle')) $('#bulle').hidden = true;
  const cit = t.closest('.cit[data-cit]');
  if (cit) { const c = $(`#source-${cit.dataset.cit}`); $$('.source').forEach(x => x.classList.toggle('vise', x === c)); if (innerWidth <= 760) voir(c, 120); return; }
  const a = t.closest('[data-aller]');
  if (a) return aller(a.dataset.aller);
  const act = t.closest('[data-action]');
  if (act) return ACTIONS[act.dataset.action](act.dataset.cible);
  const tt = t.closest('[data-toast]');
  if (tt) return toast(tt.dataset.toast);
  const q = t.closest('[data-q]');
  if (q) return chercher(q.dataset.q);
  const cmd = t.closest('#palette-liste [data-i]');
  if (cmd) return lancerCommande(+cmd.dataset.i);
});
$('#question').addEventListener('submit', ev => { ev.preventDefault(); const t = sansAccent($('#q').value); chercher(/logist|referenc/.test(t) ? 'logistique' : /ferlanne|reappro/.test(t) ? 'ferlanne' : ''); });
$('#ouvrir-palette').addEventListener('click', ouvrirPalette);
$('#palette-q').addEventListener('input', () => { rang = 0; listerPalette(); });
$('#palette-q').addEventListener('keydown', ev => {
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); rang = (rang + (ev.key === 'ArrowDown' ? 1 : -1) + choix.length) % choix.length; listerPalette(); }
  if (ev.key === 'Enter') { ev.preventDefault(); lancerCommande(rang); }
});
document.addEventListener('keydown', ev => {
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); $('#palette').hidden ? ouvrirPalette() : fermerPalette(); }
  if (ev.key === 'Escape') { $('#bulle').hidden = true; if (!$('#palette').hidden) fermerPalette(); else if ($('#coulisses').classList.contains('ouvert')) fermerCoulisses(); else if (etat.visite) arreterVisite(); }
});
$('#voile').addEventListener('click', () => { fermerPalette(); fermerCoulisses(); });
$('#pilule').addEventListener('click', ouvrirCoulisses);
$('#fermer-coulisses').addEventListener('click', fermerCoulisses);
$('#lancer-visite').addEventListener('click', visite);
$('#visite-stop').addEventListener('click', arreterVisite);
$('#tout-local').addEventListener('change', ev => {
  etat.local = ev.target.checked;
  toast(etat.local ? 'Mission confidentielle : les prochaines demandes restent sur le serveur du cabinet, rédaction comprise.' : 'La rédaction repasse par Claude. Le reste demeure sur le serveur du cabinet.');
});
$$('.cou-onglets button').forEach(b => b.addEventListener('click', () => {
  $$('.cou-onglets button').forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); $(`#${x.getAttribute('aria-controls')}`).hidden = !on; });
  $('.bascule').hidden = b.id !== 'o-trace';
}));
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$('.cherche kbd').forEach(k => { k.textContent = 'Ctrl K'; });

$('#onde').innerHTML = Array.from({ length: 60 }, (_, i) => `<span style="--h:${Math.round(18 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .37)))}%"></span>`).join('');
connecteurs();
tracer('Résumé du matin pour Claire', [
  { a: 'orchestrateur', t: "Rassemble l'agenda, les rapports en cours et la facturation", o: 'agenda.lire_creneaux() · fichiers.lire() · facturation.lire()', d: 1.2, w: 0 },
  { a: 'redacteur', t: 'Écrit quatre lignes pour Claire', m: 'm', j: 2150, d: 3.4, w: 0 },
], '07:30');
if (new URLSearchParams(location.search).has('visite')) visite();
})();
