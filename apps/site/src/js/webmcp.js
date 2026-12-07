// WebMCP (webmachinelearning.github.io/webmcp): the site's actions as tools for an AI agent running in the
// browser. Only where the browser offers the API (document.modelContext, navigator.modelContext in older
// Chrome builds); elsewhere nothing runs. The contact form also carries the declarative attributes.
const mc = document.modelContext || navigator.modelContext;
if (mc?.registerTool) {
  const texte = t => ({ content: [{ type: 'text', text: t }] });
  const outils = [
    {
      name: 'lire_page',
      description: "Lit une page du site d'Alcoria en Markdown. Chemin depuis la racine : / (accueil), /audit/, /agent-ia/, /a-propos/, /contact/. La liste est dans /llms.txt.",
      inputSchema: { type: 'object', properties: { chemin: { type: 'string', description: 'Chemin de la page, par exemple /audit/' } }, required: ['chemin'] },
      annotations: { readOnlyHint: true },
      async execute({ chemin }) {
        const r = await fetch(new URL(chemin || '/', location.origin), { headers: { accept: 'text/markdown' } });
        return texte(await r.text());
      },
    },
    {
      name: 'ecrire_a_alcoria',
      description: "Envoie un message à Tom et Gabriel, d'Alcoria, qui répondent par e-mail sous 24 heures. Seulement à la demande de la personne, avec son vrai nom, sa vraie adresse et un message qu'elle a relu.",
      inputSchema: { type: 'object', properties: { nom: { type: 'string' }, email: { type: 'string', format: 'email' }, message: { type: 'string' } }, required: ['nom', 'email', 'message'] },
      async execute({ nom, email, message }) {
        const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ nom, email, message }) });
        return texte(r.ok ? 'Message envoyé. Alcoria répondra par e-mail.' : `L'envoi n'a pas marché (${r.status}). Écrivez à contact@alcoria.fr.`);
      },
    },
  ];
  const fin = new AbortController();   // fin.abort() would take the tools back
  for (const o of outils) Promise.resolve(mc.registerTool(o, { signal: fin.signal })).catch(() => {});
}
