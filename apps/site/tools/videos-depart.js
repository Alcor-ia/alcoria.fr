// The phone videos start on the poster's pose: frame 0 of v/<scene>.mp4 is the scene at meta.poster (the
// moment drawn in p/<scene>.*). The poster then gives way to the video on the very same image, with no jump.
// The renders loop, so the video is only turned round: [poster → end] then [0 → poster]. Every video gets
// the tag comment=depart:<s>, so a second run leaves an already turned video alone.
//   bun tools/videos-depart.js            all scenes
//   bun tools/videos-depart.js fusion-or  one scene (after a new render)
// Needs ffmpeg and ffprobe on the machine.
import { readdirSync, readFileSync, renameSync } from 'node:fs';
const noms = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('public/v').filter(f => f.endsWith('.mp4')).map(f => f.slice(0, -4));
const run = (cmd) => { const r = Bun.spawnSync(cmd, { stderr: 'pipe' }); if (!r.success) throw new Error(cmd.join(' ') + '\n' + r.stderr); return r.stdout.toString(); };
for (const nom of noms) {
  const src = readFileSync(`src/3d/scenes/${nom}.js`, 'utf8');
  const poster = +(src.match(/\bposter:\s*([\d.]+)/)?.[1] || 0);
  const f = `public/v/${nom}.mp4`;
  const tag = run(['ffprobe', '-v', 'error', '-show_entries', 'format_tags=comment', '-of', 'csv=p=0', f]).trim();
  if (tag.startsWith('depart:')) { console.log(`${nom}: déjà tourné (${tag})`); continue; }
  if (!poster) { console.log(`${nom}: poster à 0, rien à faire`); continue; }
  const fps = eval(run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', f]).trim());
  const kbps = Math.round(+run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=bit_rate', '-of', 'csv=p=0', f]).trim() / 1000);
  const k = Math.round(poster * fps);   // the frame drawn in the poster
  const tmp = `/tmp/${nom}-depart.mp4`;
  run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex',
    `[0:v]split[a][b];[a]trim=start_frame=${k},setpts=PTS-STARTPTS[x];[b]trim=end_frame=${k},setpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=1[o]`,
    '-map', '[o]', '-an', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'veryslow',
    '-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.6)}k`, '-bufsize', `${kbps * 2}k`, '-g', String(Math.round(fps * 2)),
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-movflags', '+faststart', '-metadata', `comment=depart:${(k / fps).toFixed(3)}`, tmp]);
  renameSync(tmp, f);
  console.log(`${nom}: commence à ${(k / fps).toFixed(3)} s (image ${k})`);
}
