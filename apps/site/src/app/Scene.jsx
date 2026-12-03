// a 3D slot: scenes3d.js (desktop) or main.js (phone videos) fill it; the poster shows until then
export function Scene({ B, nom, poster, dpr, zoom, plein }) {
  return (
    <div className="scene" data-scene={nom} data-plein={plein ? '' : undefined} data-dpr={dpr} data-zoom={zoom}
      style={{ backgroundImage: `url(${B}p/${poster})` }} />
  );
}
