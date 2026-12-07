import tailles from './logos-tailles.json';

/** a cited brand: its small 3D logo (public/logos/, made by tools/logos-3d.js) right before its name; styles: .marque */
export function Marque({ B = '', nom, children }) {
  const [l, h] = tailles[nom];
  return <span className="marque"><img src={`${B}logos/${nom}.webp`} alt="" aria-hidden="true" width={l} height={h} loading="lazy" decoding="async" />{children}</span>;
}

const NOMS = {
  'Claude Code': 'claude', 'Claude Duet': 'claude', Claude: 'claude', 'Hermes Agent': 'hermes', OpenClaw: 'openclaw', Manus: 'manus', 'Grok Bot': 'grok', ChatGPT: 'openai', OpenAI: 'openai', 'Mistral AI': 'mistral', Mistral: 'mistral', Gemini: 'gemini', Codex: 'codex', Cursor: 'cursor', Ollama: 'ollama',
  'Hugging Face': 'huggingface', Azure: 'azure', AWS: 'aws', Microsoft: 'microsoft', 'Google Drive': 'googledrive', 'Google Sheets': 'googlesheets', 'Google Docs': 'googledocs', 'Google Calendar': 'googlecalendar', 'Google Meet': 'googlemeet', Google: 'google', Cloudflare: 'cloudflare', Resend: 'resend', GitHub: 'github', Teams: 'teams', Outlook: 'outlook', Excel: 'excel', SharePoint: 'sharepoint', Gmail: 'gmail', Notion: 'notion', Slack: 'slack', WhatsApp: 'whatsapp', Telegram: 'telegram',
};
const RE = new RegExp(`(?<![\\p{L}\\p{N}])(${Object.keys(NOMS).join('|')})(?![\\p{L}\\p{N}])`, 'gu');

/** the same in the HTML of a Markdown content: in paragraphs, list items and the questions of the FAQ (h3), not in
    other titles, links, code or tables; each logo once per paragraph */
export function marquesHtml(html, B) {
  let vus = new Set(), dedans = 0, hors = 0;
  return html.split(/(<[^>]+>)/).map(m => {
    if (m.startsWith('<')) {
      const [, fin, tag] = m.match(/^<(\/?)([a-z0-9]+)/i) || [];
      if (tag === 'p' || tag === 'li' || tag === 'h3') { dedans += fin ? -1 : 1; if (!fin) vus = new Set(); }
      if (/^(a|code|pre|h[12456]|table|button|summary)$/.test(tag || '')) hors += fin ? -1 : 1;
      return m;
    }
    if (dedans < 1 || hors > 0) return m;
    return m.replace(RE, nom => {
      const id = NOMS[nom];
      if (vus.has(id)) return nom;
      vus.add(id);
      const [l, h] = tailles[id];
      return `<span class="marque"><img src="${B}logos/${id}.webp" alt="" aria-hidden="true" width="${l}" height="${h}" loading="lazy" decoding="async">${nom}</span>`;
    });
  }).join('');
}

/** the same in a plain sentence of a React page: each brand named in texte gets its logo, once */
export function Marques({ B = '', texte }) {
  const vus = new Set();
  return texte.split(RE).map((m, i) => {
    const id = i % 2 ? NOMS[m] : null;
    if (!id || vus.has(id)) return m;
    vus.add(id);
    return <Marque key={i} B={B} nom={id}>{m}</Marque>;
  });
}
