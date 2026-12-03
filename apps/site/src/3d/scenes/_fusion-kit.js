// Aides pour les scènes fusion-* : le symbole d'un seul tenant avec des normales lissées
// (reflets continus sur la tranche), et la découpe en deux pièces complémentaires
// (B = symbole entier moins A) qui s'emboîtent sans recouvrement.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import polygonClipping from '../lib/polygon-clipping/index.js';
import { unionPolygons } from '../core/fused.js';

function shapesOf(multi) {
  return multi.map(([outer, ...holes]) => {
    const s = new THREE.Shape(outer.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y)));
    for (const h of holes) s.holes.push(new THREE.Path(h.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y))));
    return s;
  });
}

/**
 * Analytic normals on the wall and the rounded bevel. Creased normals from the triangle soup are uneven
 * (their z part jumps from one contour point to the next), which shows as a saw-tooth highlight once the
 * camera flies close. The bevel is a quarter circle: its normal is the wall's outward direction tilted by
 * the angle given by the height alone. The outward direction comes from the wall vertices, smoothed over
 * neighbours on the same side of a crease (the star tips stay sharp).
 */
function roundNormals(g, zw, bevel, crease) {
  const P = g.attributes.position, N = g.attributes.normal, cell = 0.02, grid = new Map(), cosC = Math.cos(crease);
  const key = (x, y) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
  const wall = [];
  for (let i = 0; i < P.count; i++) {
    if (Math.abs(P.getZ(i)) > zw + 1e-6) continue;
    const nx = N.getX(i), ny = N.getY(i), l = Math.hypot(nx, ny); if (l < 1e-6) continue;
    const w = [P.getX(i), P.getY(i), nx / l, ny / l]; wall.push(w);
    const k = key(w[0], w[1]); (grid.get(k) || grid.set(k, []).get(k)).push(w);
  }
  // smoothed outward direction at a point of the contour, keeping to the side of the guess d
  const dir = (x, y, dx, dy, r = 0.014) => {
    let sx = 0, sy = 0; const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const w of grid.get(`${cx + a},${cy + b}`) || []) {
      const d2 = (w[0] - x) ** 2 + (w[1] - y) ** 2; if (d2 > r * r || w[2] * dx + w[3] * dy < cosC) continue;
      const k = 1 - Math.sqrt(d2) / r; sx += w[2] * k; sy += w[3] * k;
    }
    const l = Math.hypot(sx, sy); return l > 1e-6 ? [sx / l, sy / l] : [dx, dy];
  };
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), az = Math.abs(z);
    let nx = N.getX(i), ny = N.getY(i); const l = Math.hypot(nx, ny);
    if (l < 1e-3) continue;   // the flat faces, handled by the caller
    nx /= l; ny /= l;
    if (az <= zw + 1e-6) { const [dx, dy] = dir(x, y, nx, ny); N.setXYZ(i, dx, dy, 0); continue; }
    const c = Math.min(1, (az - zw) / bevel), s = Math.sqrt(1 - c * c), inset = bevel * (1 - s);
    const [dx, dy] = dir(x + nx * inset, y + ny * inset, nx, ny);
    N.setXYZ(i, dx * s, dy * s, Math.sign(z) * c);
  }
  N.needsUpdate = true;
}

/** Extrusion d'un multipolygone (format polygon-clipping), centrée en z, arêtes vives gardées, courbes lissées. */
export function solidFromPolygons(multi, { depth = 0.18, bevel = 0.03, bevelSegments = 8, crease = 0.6, pillow = 0 } = {}) {
  let g = new THREE.ExtrudeGeometry(shapesOf(multi), {
    depth: depth - 2 * bevel, curveSegments: 1, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments,
  });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  g = toCreasedNormals(g, crease);
  roundNormals(g, (depth - 2 * bevel) / 2, bevel, crease);
  // les deux faces restent parfaitement planes (le congé s'y raccorde en tangence) : pas de reflets en éventail
  const P = g.attributes.position, N = g.attributes.normal, zc = (depth - 2 * bevel) / 2 + bevel - 1e-5;
  // pillow > 0 : face très légèrement bombée (normales seulement, la silhouette ne change pas) → les reflets
  // se déploient en dégradé sur la face au lieu d'un aplat, comme sur une pièce frappée ou polie à la main
  for (let i = 0; i < P.count; i++) {
    const z = P.getZ(i); if (Math.abs(z) < zc) continue;
    const nx = P.getX(i) * pillow, ny = P.getY(i) * pillow, l = Math.hypot(nx, ny, 1);
    N.setXYZ(i, nx / l, ny / l, Math.sign(z) / l);
  }
  return g;
}

/** Le symbole entier, une seule pièce. depth = épaisseur totale (biseaux compris). */
export function fusedSolid(opts = {}) { return solidFromPolygons(unionPolygons([0, 1, 2, 3], opts.steps || 192), opts); }

/** Deux pièces complémentaires : A = union des pales `a`, B = le reste du symbole. */
export function splitPolygons(a = [0, 1], steps = 192) {
  const all = unionPolygons([0, 1, 2, 3], steps), A = unionPolygons(a, steps);
  return [A, polygonClipping.difference(all, A)];
}

export function meshOf(geo, material, { cast = true } = {}) {
  const m = new THREE.Mesh(geo, material); m.castShadow = cast; m.receiveShadow = true; return m;
}

// ───────────────────────── Décor « pro » des scènes fusion-* ─────────────────────────
// Tout ce qui suit est du plateau : boîtes à lumière (ce que le métal et la laque reflètent),
// sol satiné qui reflète vraiment la scène, mur de fond en dégradé, matières travaillées.
import { Reflector } from 'three/addons/objects/Reflector.js';
import { noise3 } from '../core/ease.js';

function softTexture(edge = 0.35) {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), img = g.createImageData(s, s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const u = Math.min(x, s - 1 - x) / (s / 2), v = Math.min(y, s - 1 - y) / (s / 2);
    const k = Math.min(1, u / edge) * Math.min(1, v / edge), a = k * k * (3 - 2 * k), i = (y * s + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * a; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
}

/**
 * Environnement de studio photo : une pièce sombre (ou claire) et des boîtes à lumière aux bords doux.
 * C'est lui qui donne les reflets nets sur les congés et les dégradés calmes sur les faces planes.
 * panels: [{ pos:[x,y,z], size:[w,h], color, power, edge }] (chaque panneau regarde le centre).
 * Renvoie la texture d'environnement (à poser sur scene.environment).
 */
export function softboxEnv(renderer, { room = '#05070f', roomPower = 1, panels = [], sigma = 0.02 } = {}) {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(room).multiplyScalar(roomPower), side: THREE.BackSide, toneMapped: false })));
  const tex = {};
  for (const p of panels) {
    const e = p.edge ?? 0.35; tex[e] ??= softTexture(e);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.size[0], p.size[1]),
      new THREE.MeshBasicMaterial({ map: tex[e], color: new THREE.Color(p.color ?? '#ffffff').multiplyScalar(p.power ?? 4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.position.set(...p.pos); m.lookAt(0, 0, 0); if (p.roll) m.rotateZ(p.roll); env.add(m);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const out = pmrem.fromScene(env, sigma, 0.1, 100).texture;
  pmrem.dispose(); Object.values(tex).forEach(t => t.dispose());
  env.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return out;
}

/**
 * Sol satiné qui reflète la scène (un seul rendu miroir en basse définition, flouté dans le shader,
 * dosé par Fresnel : presque rien vu de haut, franc en vue rasante). Plan horizontal à y.
 */
export function satinFloor({ y = 0, size = 80, color = '#0a1024', strength = 0.9, f0 = 0.05, blur = 0.012, res = 768, far = '#0e1733', fadeNear = 10, fadeFar = 32, reach = [1e3, 2e3] } = {}) {
  const shader = {
    name: 'SatinFloor',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
      strength: { value: strength }, f0: { value: f0 }, blur: { value: blur },
      farColor: { value: new THREE.Color(far) }, fade: { value: new THREE.Vector2(fadeNear, fadeFar) }, reach: { value: new THREE.Vector2(...reach) } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
      void main(){ vUv = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 color, farColor; uniform sampler2D tDiffuse; uniform float strength, f0, blur; uniform vec2 fade, reach;
      varying vec4 vUv; varying vec3 vW;
      void main(){
        vec2 uv = vUv.xy / vUv.w; vec3 V = normalize(cameraPosition - vW);
        float F = f0 + (1. - f0) * pow(1. - clamp(V.y, 0., 1.), 5.);
        vec3 r = vec3(0.);
        for (int i = 0; i < 16; i++) { float fi = float(i); float a = fi * 2.399963, q = sqrt((fi + .5) / 16.);
          r += texture2D(tDiffuse, uv + vec2(cos(a) * .4, sin(a)) * q * blur).rgb; }
        r /= 16.;
        // reach : le reflet s'estompe en venant vers la caméra (z), comme sur un sol satiné où le haut de l'objet se perd
        vec3 c = color + r * F * strength * (1. - smoothstep(reach.x, reach.y, vW.z));
        c = mix(c, farColor, smoothstep(fade.x, fade.y, length(vW.xz)));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const floor = new Reflector(new THREE.PlaneGeometry(size, size), { color, textureWidth: res, textureHeight: Math.round(res * 0.5625), shader, multisample: 0, clipBias: 0.002 });
  floor.rotation.x = -Math.PI / 2; floor.position.y = y; floor.name = 'satin-floor';
  // pas de rendu miroir pendant les passes techniques (normales de l'occlusion ambiante, etc.)
  const render = floor.onBeforeRender;
  floor.onBeforeRender = function (renderer, scene, camera) { if (!scene.overrideMaterial) render.call(this, renderer, scene, camera); };
  return floor;
}

/** Mur de fond : une nappe de lumière douce (core) qui s'éteint vers les bords (edge). Ne reçoit pas les lumières. */
export function glowWall({ z = -10, width = 90, height = 50, core = '#1c2859', edge = '#070b1c', center = [0, 0], radius = [9, 6], power = 1.6, spot = '#000000', spotRadius = 1 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.ShaderMaterial({
    uniforms: { core: { value: new THREE.Color(core) }, edge: { value: new THREE.Color(edge) }, c: { value: new THREE.Vector2(...center) }, r: { value: new THREE.Vector2(...radius) }, p: { value: power }, spot: { value: new THREE.Color(spot) }, sc: { value: new THREE.Vector2() }, sr: { value: spotRadius } },
    vertexShader: 'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 core, edge, spot; uniform vec2 c, r, sc; uniform float p, sr; varying vec2 vP;
      void main(){ float d = length((vP - c) / r); float k = exp(-pow(d, p));
        float s = length(vP - sc) / sr;
        gl_FragColor = vec4(mix(edge, core, k) + spot * (exp(-s * s) + .05 * exp(-s * .5)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.position.z = z; m.name = 'glow-wall'; return m;
}

/** Carte de rugosité « métal coulé » : de larges nuages très doux + un grain fin, valeur moyenne ≈ 1 (elle module la rugosité). */
export function castMaps({ size = 256, seed = 7, soft = 0.22, grain = 0.06 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    const n = 0.6 * noise3(u * 3.1, v * 3.1, seed) + 0.3 * noise3(u * 7.3, v * 7.3, seed + 3) + 0.1 * noise3(u * 19, v * 19, seed + 9);
    const f = noise3(u * 90, v * 90, seed + 20);
    const val = Math.max(0, Math.min(1, 1 - soft * (0.5 + 0.5 * n) - grain * (0.5 + 0.5 * f)));
    const i = (y * size + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * val; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
  // les UV de l'extrusion sont en unités du symbole (-1.1..1.1) : on les ramène dans la carte sans répétition
  t.repeat.set(0.42, 0.42); t.offset.set(0.5, 0.5); t.anisotropy = 4;
  return t;
}

/** Ombre de contact douce (tache dégradée), pour ancrer un objet qui flotte au-dessus d'un sol. */
export function contactShadow({ y = 0, size = [3, 1.2], opacity = 0.5, color = '#000000' } = {}) {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, s, s);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ alphaMap: new THREE.CanvasTexture(c), color, transparent: true, opacity, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = y + 0.004; m.scale.set(size[0], size[1], 1); m.renderOrder = 1; m.name = 'contact-shadow';
  return m;
}

/**
 * Couleur « exacte à l'écran » pour un aplat sombre non éclairé (mur, sol, fond).
 * Le tone mapping « neutral » du stage retire le plus petit canal aux couleurs sombres : un nuit #0e1733
 * sort bleu saturé. On compense en amont pour que la couleur affichée soit bien celle demandée.
 */
export function exact(hex, exposure = 1) {
  const c = new THREE.Color(hex), m = Math.min(c.r, c.g, c.b);
  const x = m < 0.04 ? Math.sqrt(m / 6.25) : m + 0.04, off = x - m;
  return c.setRGB((c.r + off) / exposure, (c.g + off) / exposure, (c.b + off) / exposure);
}

/** Petite nappe de lumière (plan additif, bords qui s'éteignent vraiment à zéro) : à placer derrière l'étoile en creux. */
export function lightPool({ color = '#f6e7bd', size = 2.4, power = 1 } = {}) {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), img = g.createImageData(s, s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const d = Math.hypot(x - s / 2 + .5, y - s / 2 + .5) / (s / 2), k = Math.max(0, Math.exp(-d * d * 5) - Math.exp(-5)) / (1 - Math.exp(-5)), i = (y * s + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * k; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(color).multiplyScalar(power), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  m.name = 'light-pool'; return m;
}
