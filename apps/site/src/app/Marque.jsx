import tailles from './logos-tailles.json';

/** a cited brand: its small 3D logo (public/logos/, made by tools/logos-3d.js) right before its name; styles: .marque */
export function Marque({ B = '', nom, children }) {
  const [l, h] = tailles[nom];
  return <span className="marque"><img src={`${B}logos/${nom}.webp`} alt="" aria-hidden="true" width={l} height={h} loading="lazy" decoding="async" />{children}</span>;
}

const NOMS = {
  'Claude Code': 'claude', 'Claude Cowork': 'claude', 'Claude Duet': 'claude', Claude: 'claude', 'Hermes Agent': 'hermes', OpenClaw: 'openclaw', Manus: 'manus', 'Grok Bot': 'grok', ChatGPT: 'openai', OpenAI: 'openai', 'Mistral AI': 'mistral', Mistral: 'mistral', Gemini: 'gemini', Codex: 'codex', Cursor: 'cursor', Ollama: 'ollama',
  'Hugging Face': 'huggingface', Azure: 'azure', GitHub: 'github', Teams: 'teams', Outlook: 'outlook', Excel: 'excel', SharePoint: 'sharepoint', Gmail: 'gmail', Notion: 'notion', Slack: 'slack',
};
const RE = new RegExp(`(?<![\\p{L}\\p{N}])(${Object.keys(NOMS).join('|')})(?![\\p{L}\\p{N}])`, 'gu');

/** the same in the HTML of a Markdown content: in paragraphs and list items only (not in titles, links, code or
    tables), each logo once per paragraph */
export function marquesHtml(html, B) {
  let vus = new Set(), dedans = 0, hors = 0;
  return html.split(/(<[^>]+>)/).map(m => {
    if (m.startsWith('<')) {
      const [, fin, tag] = m.match(/^<(\/?)([a-z0-9]+)/i) || [];
      if (tag === 'p' || tag === 'li') { dedans += fin ? -1 : 1; if (!fin) vus = new Set(); }
      if (/^(a|code|pre|h[1-6]|table|button|summary)$/.test(tag || '')) hors += fin ? -1 : 1;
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
