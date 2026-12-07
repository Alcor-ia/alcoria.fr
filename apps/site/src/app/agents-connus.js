// Agents sold or published by others, shown on /agent-ia/. Each line was read at its source: `date` is the day of
// the announcement when the source gives one (Claude, whose projects took over Cowork, dots, Grok Bot, Vibe), else the day the page was read.
// `logo`: file name in public/logos/, without its extension.
export const AGENTS = [
  { nom: 'Hermes Agent', logo: 'hermes', editeur: 'Nous Research', ce: "Un agent libre et gratuit, qui retient ce qu'il apprend et se pilote depuis Slack ou WhatsApp.", source: 'https://hermes-agent.nousresearch.com/', date: '2026-12-06' },
  { nom: 'OpenClaw', logo: 'openclaw', editeur: 'OpenClaw Foundation', ce: 'Un assistant libre, installé sur votre ordinateur, que vous pilotez depuis WhatsApp ou Slack.', source: 'https://openclaw.ai', date: '2026-12-07' },
  { nom: 'Claude Code', logo: 'claudecode', editeur: 'Anthropic', ce: "Il écrit et modifie du code, dans le terminal d'un développeur.", source: 'https://claude.com/product/claude-code', date: '2026-12-07' },
  { nom: 'Claude', logo: 'claude', editeur: 'Anthropic', ce: "Il travaille dans vos projets, branché sur les outils de l'entreprise. Il lance seul des tâches planifiées.", source: 'https://claude.com/resources/articles/cowork-is-now-claude', date: '2026-09-16' },
  { nom: 'dots', logo: 'dots', editeur: 'OpenAI', ce: 'Des agents de ChatGPT qui travaillent en continu, chacun sur son propre ordinateur en ligne.', source: 'https://techcrunch.com/2026/09/29/openai-launches-dots-its-bubbly-agentic-avatar/', date: '2026-09-29' },
  { nom: 'Claude Duet', logo: 'claudeduet', editeur: 'Anthropic', ce: 'Il vous signale ce qui demande votre attention et continue quand vous partez. Ouvert d\'abord aux États-Unis.', source: 'https://claude.com/resources/articles/claude-duet', date: '2026-10-21' },
  { nom: 'Grok Bot', logo: 'grokbot', editeur: 'xAI', ce: 'Des agents à qui vous écrivez comme à un collègue, et qui travaillent dans vos applications.', source: 'https://grok.com/news/introducing-grok-bot', date: '2026-08-11' },
  { nom: 'Codex', logo: 'codex', editeur: 'OpenAI', ce: "Un agent de programmation. Il continue sa tâche en ligne quand le développeur ferme son ordinateur.", source: 'https://openai.com/codex/', date: '2026-12-06' },
  { nom: 'Vibe', logo: 'mistral', editeur: 'Mistral AI', ce: "Un agent pour le travail de bureau et le code. Il propose un plan, puis attend votre accord.", source: 'https://mistral.ai/fr/news/vibe-agent/', date: '2026-05-28' },
  { nom: 'Manus', logo: 'manus', editeur: 'Manus', ce: "Un agent qui mène une tâche jusqu'au bout, sur un ordinateur en ligne.", source: 'https://manus.im/docs/introduction/welcome', date: '2026-12-07' },
  { nom: 'n8n', logo: 'n8n-symbole', editeur: 'n8n', ce: 'Une plateforme pour construire ses agents et les relier à ses logiciels, sur son serveur ou en ligne.', source: 'https://raw.githubusercontent.com/n8n-io/n8n/master/README.md', date: '2026-10-26' },
];
