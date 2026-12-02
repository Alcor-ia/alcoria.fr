// Build: src/ + public/ -> dist/ (static files, ready for any web server: nginx, Caddy...).
// node build.mjs          one build
// node build.mjs --watch  rebuild on change + local server on http://localhost:8080
import * as esbuild from 'esbuild';
import { cp, rm, mkdir } from 'node:fs/promises';

const watch = process.argv.includes('--watch');
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
await cp('src/index.html', 'dist/index.html');
await cp('src/mentions-legales.html', 'dist/mentions-legales.html').catch(() => {});

const opts = {
  entryPoints: { 'js/main': 'src/js/main.js', 'js/scenes3d': 'src/js/scenes3d.js', 'css/style': 'src/css/style.css' },
  outdir: 'dist', bundle: true, minify: !watch, format: 'esm', target: 'es2020', splitting: false,
  external: ['./scenes3d.js', '../f/*'], logLevel: 'info',
};
if (watch) {
  const ctx = await esbuild.context(opts);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'dist', port: 8080 });
  console.log(`http://localhost:${port}`);
} else {
  await esbuild.build(opts);
}
