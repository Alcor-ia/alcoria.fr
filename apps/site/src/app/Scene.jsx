// a 3D slot (data-video: the phone video, with B so it also loads from a page in a sub-folder): scenes3d.js (desktop) or main.js (phone videos) fill it; the poster shows until then.
// differe: a slot below the first screen gets its poster only when it comes near (main.js), so the first screen
// loads alone (Lighthouse counted every image that started before the first one as a delay).
// debut: the scene waits on its poster until most of the slot is on screen, then plays from its start (js/debut.js).
// repos: its loop starts on an empty stage, so reduced motion shows another still, p/<nom>.repos.webp (tools/rendu-scene.js).
// eclat: its big bang is also drawn over the whole window (js/eclat.js): "when, how long, how far down the slot, the loop".
// format: the shape of the slot on a computer when it is not 16:9 (src/js/formats.js); its poster is --pf (style.css).
export function Scene({ B, nom, poster, dpr, zoom, plein, differe, format, debut, repos, eclat }) {
  const url = `url(${B}p/${poster})`;
  const urlf = format ? `url(${B}p/${poster.replace(/\.webp$/, `.${format}.webp`)})` : undefined;
  const style = differe ? undefined : { backgroundImage: url, ...(urlf ? { '--pf': urlf } : {}) };
  return (
    <div className="scene" data-scene={nom} data-plein={plein ? '' : undefined} data-dpr={dpr} data-zoom={zoom} data-format={format}
      data-video={`${B}v/${nom}.mp4`} data-anim={`${B}a/${nom}.webp`} data-poster={differe ? url : undefined}
      data-poster-format={differe ? urlf : undefined} style={style} data-debut={debut ? '' : undefined} data-eclat={eclat}
      data-repos={repos ? `url(${B}p/${nom}.repos.webp)` : undefined}
      data-video-format={format ? `${B}v/${nom}.${format}.mp4` : undefined} data-anim-format={format ? `${B}a/${nom}.${format}.webp` : undefined} />
  );
}
