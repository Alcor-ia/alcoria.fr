// The same loops as animated AVIF images (public/a/<scene>.avif), for iPhones in Low Power Mode: iOS then
// refuses to start any video without a tap, but it still plays animated images (main.js swaps them in only
// when play() is refused). Made from the phone videos, so they also start on the poster's pose: run
// tools/videos-depart.js first. 960×540, AV1 (SVT-AV1), endless loop.
//   bun tools/videos-anim.js            all scenes
//   bun tools/videos-anim.js fusion-or  one scene
// Needs an ffmpeg built with libsvtav1.
import { readdirSync, mkdirSync, statSync } from 'node:fs';
const noms = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('public/v').filter(f => f.endsWith('.mp4')).map(f => f.slice(0, -4));
mkdirSync('public/a', { recursive: true });
for (const nom of noms) {
  const out = `public/a/${nom}.avif`;
  const r = Bun.spawnSync(['ffmpeg', '-v', 'error', '-y', '-i', `public/v/${nom}.mp4`, '-vf', 'scale=960:540:flags=lanczos',
    '-c:v', 'libsvtav1', '-crf', '38', '-preset', '5', '-pix_fmt', 'yuv420p', '-loop', '0', out], { stderr: 'pipe' });
  if (!r.success) throw new Error(`${nom}: ${r.stderr}`);
  console.log(`${out} (${Math.round(statSync(out).size / 1024)} ko)`);
}
