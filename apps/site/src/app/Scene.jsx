// a 3D slot (data-video: the phone video, with B so it also loads from a page in a sub-folder): scenes3d.js (desktop) or main.js (phone videos) fill it; the poster shows until then.
// differe: a slot below the first screen gets its poster only when it comes near (main.js), so the first screen
// loads alone (Lighthouse counted every image that started before the first one as a delay).
export function Scene({ B, nom, poster, dpr, zoom, plein, differe }) {
  const url = `url(${B}p/${poster})`;
  return (
    <div className="scene" data-scene={nom} data-plein={plein ? '' : undefined} data-dpr={dpr} data-zoom={zoom}
      data-video={`${B}v/${nom}.mp4`} data-anim={`${B}a/${nom}.webp`} data-poster={differe ? url : undefined}
      style={differe ? undefined : { backgroundImage: url }} />
  );
}
