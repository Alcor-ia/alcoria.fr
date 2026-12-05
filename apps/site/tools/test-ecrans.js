// Screenshots the built site (dist/) at 12 screen sizes and flags horizontal overflow.
// bun run test:ecrans [outdir] [page]   -> outdir/<w>x<h>.jpg + full-page captures for 2 sizes (page: /audit/, default /)
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2] || 'captures', PAGE = process.argv[3] || '/'; fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; const f = path.join('dist', u.endsWith('/') ? u + 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8161);
const VP = [[320,568],[360,640],[375,667],[390,844],[430,932],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1440]];
const FULL = new Set(['390x844', '1440x900']);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [w, h] of VP) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, isMobile: w < 900, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8161' + PAGE); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${out}/${w}x${h}.jpg`, quality: 60 });
  if (FULL.has(`${w}x${h}`)) {
    for (let y = 0; y < 20000; y += h * 0.8) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120); }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/${w}x${h}-page.jpg`, quality: 55, fullPage: true });
  }
  const info = await p.evaluate(() => { const W = document.documentElement.clientWidth;
    const bad = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && !e.closest('.scene'); }).map(e => e.tagName + '.' + e.className).slice(0, 4);
    const cta = document.querySelector('.hero .btn')?.getBoundingClientRect();
    return { scrollW: document.documentElement.scrollWidth, W, bad, ctaBottom: cta && Math.round(cta.bottom), vh: innerHeight }; });
  console.log(`${w}x${h}`, JSON.stringify(info), errs.length ? 'ERR ' + errs.join(' | ') : '');
  await ctx.close();
}
await b.close(); srv.close();
