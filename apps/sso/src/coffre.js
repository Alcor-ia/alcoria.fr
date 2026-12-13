// One Durable Object holds every account, client, code and token in its SQLite database. Its requests run one
// at a time and every statement is synchronous, so a code or a refresh token is spent exactly once.
import { DurableObject } from 'cloudflare:workers';
import { creerServeur } from './serveur.js';
import { envoyerCode } from './mail.js';

const JOUR = 24 * 3600_000;

export class Coffre extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const { sql } = ctx.storage;
    const db = {
      all: (q, ...p) => sql.exec(q, ...p).toArray(),
      get: (q, ...p) => sql.exec(q, ...p).toArray()[0],
      run: (q, ...p) => { sql.exec(q, ...p).toArray(); },
    };
    this.serveur = ctx.storage.transactionSync(() => creerServeur({
      db,
      config: {
        issuer: env.ISSUER,
        domaine: env.DOMAINE,
        admins: String(env.ADMINS || '').split(',').map(a => a.trim()).filter(Boolean),
        ressources: env.RESSOURCES || [],
      },
      envoyerCode: m => {
        if (!env.RESEND_API_KEY) throw new Error('RESEND_API_KEY absente');
        return envoyerCode(m, { cle: env.RESEND_API_KEY, de: env.MAIL_FROM });
      },
    }));
    ctx.blockConcurrencyWhile(async () => {
      if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + JOUR);
    });
  }

  fetch(req) {
    return this.serveur.fetch(req);
  }

  async alarm() {
    this.serveur.nettoyer();
    await this.ctx.storage.setAlarm(Date.now() + JOUR);
  }
}
