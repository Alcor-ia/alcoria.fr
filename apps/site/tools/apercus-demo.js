// The still images that stand for the two demos on a phone, on the home page (Offre.jsx, DemoAudit and DemoOutil):
// each demo as a phone shows it, on the screen the frame opens on; the audit map twice, today and with AI,
// which the page fades into one another. To redo when a demo changes.
// bun run build && bun tools/apercus-demo.js   -> public/p/demo-audit.webp, demo-audit-ia.webp, demo-outil.webp
// Needs ffmpeg (libwebp). Chromium: CHROME_PATH, like tools/test-ecrans.js.
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; const f = path.join('dist', u.endsWith('/') ? u + 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8164);
const APERCUS = [
  { nom: 'demo-audit', adresse: 'demo/audit/#4', cadre: { y: 96, h: 670 } },
  { nom: 'demo-audit-ia', adresse: 'demo/audit/#4', clic: "button:visible:has-text(\"Avec l'IA\")", cadre: { y: 96, h: 670 } },
  { nom: 'demo-outil', adresse: 'demo/outil/', clic: 'text=Explorer à mon rythme' },
];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
for (const { nom, adresse, clic, cadre = { y: 0, h: 520 } } of APERCUS) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:8164/${adresse}`); await p.waitForTimeout(2500);
  if (clic) { await p.click(clic); await p.waitForTimeout(3000); }
  const png = path.join(os.tmpdir(), `${nom}.png`);
  await p.screenshot({ path: png, clip: { x: 0, y: cadre.y, width: 390, height: cadre.h } });
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '80', `public/p/${nom}.webp`], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
  await ctx.close();
}
await b.close(); srv.close();
