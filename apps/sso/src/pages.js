// The SSO's screens: plain HTML forms, no JavaScript, the site's colours and fonts (public/style.css).
export const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const SYMBOLE = 'M16.00 16.00 L52.87 6.81 A38 38 0 0 1 25.20 52.87Z M84.00 16.00 L93.19 52.87 A38 38 0 0 1 47.13 25.20Z M84.00 84.00 L47.13 93.19 A38 38 0 0 1 74.80 47.13Z M16.00 84.00 L6.81 47.13 A38 38 0 0 1 52.87 74.80Z';

export const ENTETES_PAGE = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'content-security-policy': "default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  'x-frame-options': 'DENY',
  'referrer-policy': 'same-origin',
  'x-content-type-options': 'nosniff',
};

export function page(titre, corps, { statut = 200, entetes = {} } = {}) {
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${e(titre)} · Alcoria</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main>
<p class="lockup"><svg viewBox="4.8 4.8 90.4 90.4" aria-hidden="true"><path d="${SYMBOLE}"/></svg>Alcoria</p>
${corps}
</main>
</body>
</html>`;
  return new Response(html, { status: statut, headers: { ...ENTETES_PAGE, ...entetes } });
}

const cache = (nom, valeur) => valeur ? `<input type="hidden" name="${nom}" value="${e(valeur)}">` : '';

export const connexion = ({ demande, email = '', erreur }) => page('Connexion', `
<h1>Connexion</h1>
${erreur ? `<p class="erreur" role="alert">${e(erreur)}</p>` : ''}
<form method="post" action="/connexion">
${cache('demande', demande)}
<label for="email">Votre adresse e-mail</label>
<input id="email" name="email" type="email" autocomplete="email" required autofocus value="${e(email)}">
<button>Recevoir un code</button>
</form>`, { statut: erreur ? 400 : 200 });

export const saisieCode = ({ email, demande, erreur }, entetes) => page('Votre code', `
<h1>Votre code</h1>
<p>Nous l'avons envoyé à ${e(email)}. Il reste valable 10 minutes.</p>
${erreur ? `<p class="erreur" role="alert">${e(erreur)}</p>` : ''}
<form method="post" action="/connexion/code">
${cache('demande', demande)}
<label for="code">Code à 6 chiffres</label>
<input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus>
<button>Se connecter</button>
</form>
<p class="note"><a href="/connexion${demande ? `?demande=${e(demande)}` : ''}">Changer d'adresse</a></p>`, { statut: erreur ? 400 : 200, entetes });

export const profil = ({ demande, csrf, prenom = '', nom = '', erreur }) => page('Votre nom', `
<h1>Votre nom</h1>
<p>Les outils d'Alcoria l'affichent avec votre adresse.</p>
${erreur ? `<p class="erreur" role="alert">${e(erreur)}</p>` : ''}
<form method="post" action="/profil">
${cache('demande', demande)}${cache('csrf', csrf)}
<label for="prenom">Prénom</label>
<input id="prenom" name="prenom" autocomplete="given-name" required maxlength="60" value="${e(prenom)}">
<label for="nom">Nom</label>
<input id="nom" name="nom" autocomplete="family-name" required maxlength="60" value="${e(nom)}">
<button>Enregistrer</button>
</form>`, { statut: erreur ? 400 : 200 });

const DROITS = { profile: 'Votre nom', email: 'Votre adresse e-mail', offline_access: 'Rester connecté' };

export const accord = ({ demande, csrf, client, hoteRetour, ressource, scopes }) => page(`Autoriser ${client}`, `
<h1>Autoriser ${e(client)} ?</h1>
<p>${e(client)} demande à agir en votre nom.</p>
<ul class="droits">
${ressource ? `<li>Accès à ${e(ressource)}</li>` : ''}
${scopes.filter(s => DROITS[s]).map(s => `<li>${DROITS[s]}</li>`).join('\n')}
</ul>
<p class="note">Vous revenez ensuite sur ${e(hoteRetour)}.</p>
<form method="post" action="/accord" class="choix">
${cache('demande', demande)}${cache('csrf', csrf)}
<button name="decision" value="oui">Autoriser</button>
<button name="decision" value="non" class="second">Refuser</button>
</form>`);

export const accueil = ({ utilisateur, csrf, admin }) => page('Votre compte', `
<h1>Bonjour ${e(utilisateur.prenom)}</h1>
<p>Vous êtes connecté avec ${e(utilisateur.email)}.</p>
${admin ? '<p><a href="/admin">Administration</a></p>' : ''}
<form method="post" action="/deconnexion">
${cache('csrf', csrf)}
<button class="second">Se déconnecter</button>
</form>`);

export const deconnecte = entetes => page('Déconnexion', `
<h1>Vous êtes déconnecté</h1>
<p><a href="/connexion">Se reconnecter</a></p>`, { entetes });

export const confirmerDeconnexion = ({ csrf, params }) => page('Déconnexion', `
<h1>Se déconnecter ?</h1>
<form method="post" action="/deconnexion">
${cache('csrf', csrf)}${Object.entries(params).map(([k, v]) => cache(k, v)).join('')}
<button>Se déconnecter</button>
</form>`);

export const erreur = (message, statut = 400) => page('Connexion impossible', `
<h1>Connexion impossible</h1>
<p>${e(message)}</p>`, { statut });

const typeClient = c => c.origine === 'admin' ? (c.interne ? 'Interne' : 'Admin') : 'Enregistrée seule';

export const admin = ({ csrf, clients, utilisateurs, nouveau }) => page('Administration', `
<h1>Administration</h1>
${nouveau ? `<section class="cadre" role="status">
<h2>${e(nouveau.nom)} est ajoutée</h2>
<dl><dt>client_id</dt><dd><code>${e(nouveau.id)}</code></dd>
${nouveau.secret ? `<dt>client_secret</dt><dd><code>${e(nouveau.secret)}</code></dd>` : ''}</dl>
${nouveau.secret ? '<p class="note">Copiez le secret maintenant : il ne s\'affichera plus.</p>' : ''}
</section>` : ''}
<h2>Applications</h2>
<table>
<thead><tr><th>Nom</th><th>Type</th><th>Adresses de retour</th><th></th></tr></thead>
<tbody>
${clients.map(c => `<tr><td>${e(c.nom)}<br><code>${e(c.id)}</code></td><td>${typeClient(c)}${c.secret ? ', avec secret' : ''}</td><td>${c.redirections.map(e).join('<br>')}</td>
<td><form method="post" action="/admin/clients/supprimer">${cache('csrf', csrf)}${cache('id', c.id)}<button class="petit second">Supprimer</button></form></td></tr>`).join('\n')}
</tbody>
</table>
<h2>Ajouter une application</h2>
<form method="post" action="/admin/clients">
${cache('csrf', csrf)}
<label for="nom">Nom</label>
<input id="nom" name="nom" required maxlength="80">
<label for="redirections">Adresses de retour, une par ligne</label>
<textarea id="redirections" name="redirections" rows="3" required></textarea>
<label for="deconnexions">Adresses après déconnexion, une par ligne</label>
<textarea id="deconnexions" name="deconnexions" rows="2"></textarea>
<label class="case"><input type="checkbox" name="interne" checked> Outil interne : pas d'écran d'accord</label>
<label class="case"><input type="checkbox" name="confidentiel" checked> Avec un secret : l'application tourne sur un serveur</label>
<label class="case"><input type="checkbox" name="rafraichir" checked> Rester connecté : jeton de rafraîchissement</label>
<button>Ajouter</button>
</form>
<h2>Personnes</h2>
<table>
<thead><tr><th>Adresse</th><th>Nom</th><th></th></tr></thead>
<tbody>
${utilisateurs.map(u => `<tr><td>${e(u.email)}</td><td>${e([u.prenom, u.nom].filter(Boolean).join(' '))}</td>
<td><form method="post" action="/admin/utilisateurs">${cache('csrf', csrf)}${cache('id', u.id)}${cache('actif', u.actif ? '0' : '1')}<button class="petit second">${u.actif ? 'Bloquer' : 'Débloquer'}</button></form></td></tr>`).join('\n')}
</tbody>
</table>
<h2>Clé de signature</h2>
<p>Une nouvelle clé signe les jetons suivants. L'ancienne reste publiée 7 jours.</p>
<form method="post" action="/admin/cles">${cache('csrf', csrf)}<button class="second">Changer de clé</button></form>`);
