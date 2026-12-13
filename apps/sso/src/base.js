// The SSO's tables, in the SQLite database of its Durable Object (src/coffre.js), or bun:sqlite in the tests.
// `db` offers all, get and run, each taking a query and its bound values.
// Every secret (session, code, refresh token, client secret, login code) is stored as its SHA-256 only.
const MIGRATIONS = [
  `CREATE TABLE utilisateurs (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, prenom TEXT, nom TEXT, actif INTEGER NOT NULL DEFAULT 1, cree INTEGER NOT NULL);
   CREATE TABLE clients (id TEXT PRIMARY KEY, secret TEXT, nom TEXT NOT NULL, redirections TEXT NOT NULL, deconnexions TEXT NOT NULL,
     rafraichir INTEGER NOT NULL, interne INTEGER NOT NULL, origine TEXT NOT NULL, cree INTEGER NOT NULL);
   CREATE TABLE documents_clients (url TEXT PRIMARY KEY, document TEXT NOT NULL, expire INTEGER NOT NULL);
   CREATE TABLE sessions (hash TEXT PRIMARY KEY, utilisateur TEXT NOT NULL, csrf TEXT NOT NULL, connexion INTEGER NOT NULL, expire INTEGER NOT NULL);
   CREATE TABLE essais (hash TEXT PRIMARY KEY, email TEXT NOT NULL, code TEXT NOT NULL, tentatives INTEGER NOT NULL DEFAULT 0, expire INTEGER NOT NULL, cree INTEGER NOT NULL);
   CREATE INDEX essais_email ON essais (email, cree);
   CREATE TABLE demandes (id TEXT PRIMARY KEY, params TEXT NOT NULL, cree INTEGER NOT NULL, expire INTEGER NOT NULL);
   CREATE TABLE codes (hash TEXT PRIMARY KEY, donnees TEXT NOT NULL, famille TEXT NOT NULL, utilise INTEGER NOT NULL DEFAULT 0, expire INTEGER NOT NULL);
   CREATE TABLE jetons (hash TEXT PRIMARY KEY, famille TEXT NOT NULL, client TEXT NOT NULL, utilisateur TEXT NOT NULL, scope TEXT NOT NULL,
     ressource TEXT NOT NULL, connexion INTEGER NOT NULL, utilise INTEGER NOT NULL DEFAULT 0, expire INTEGER NOT NULL);
   CREATE INDEX jetons_famille ON jetons (famille);
   CREATE TABLE accords (utilisateur TEXT NOT NULL, client TEXT NOT NULL, ressource TEXT NOT NULL, scope TEXT NOT NULL, PRIMARY KEY (utilisateur, client, ressource));
   CREATE TABLE cles (kid TEXT PRIMARY KEY, prive TEXT NOT NULL, public TEXT NOT NULL, cree INTEGER NOT NULL, retiree INTEGER)`,
];

export function migrer(db) {
  db.run('CREATE TABLE IF NOT EXISTS schema (version INTEGER NOT NULL)');
  const version = db.get('SELECT version FROM schema')?.version ?? 0;
  for (let v = version; v < MIGRATIONS.length; v++) {
    for (const q of MIGRATIONS[v].split(';')) db.run(q);
  }
  if (version === 0) db.run('INSERT INTO schema (version) VALUES (?)', MIGRATIONS.length);
  else if (version < MIGRATIONS.length) db.run('UPDATE schema SET version = ?', MIGRATIONS.length);
}

export function nettoyer(db, maintenant) {
  for (const t of ['documents_clients', 'sessions', 'essais', 'demandes', 'codes', 'jetons']) db.run(`DELETE FROM ${t} WHERE expire < ?`, maintenant);
}
