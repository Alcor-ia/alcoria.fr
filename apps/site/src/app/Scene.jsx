// a 3D slot (data-video: the phone video, with B so it also loads from a page in a sub-folder): scenes3d.js (desktop) or main.js (phone videos) fill it; the poster shows until then
export function Scene({ B, nom, poster, dpr, zoom, plein }) {
  return (
    <div className="scene" data-scene={nom} data-plein={plein ? '' : undefined} data-dpr={dpr} data-zoom={zoom}
      data-video={`${B}v/${nom}.mp4`}
      style={{ backgroundImage: `url(${B}p/${poster})` }} />
  );
}
