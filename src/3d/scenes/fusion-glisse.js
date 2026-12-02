// FUSION · GLISSE — le symbole d'un seul tenant, laque encre, en suspension dans un studio papier
// (cyclorama sans arête, ombre douce au sol). Une ligne fine apparaît, les deux moitiés glissent
// l'une de l'autre, se regardent, reviennent, et la jointure s'efface complètement : de nouveau
// une seule pièce. 8 s, boucle.
import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { seg, inOutCubic, smooth, smoother, phase, TAU } from '../core/ease.js';
import { look, cyclorama, rig as lightRig } from '../core/decor.js';
import { fusedSolid, splitPolygons, solidFromPolygons, meshOf, softboxEnv } from './_fusion-kit.js';

export const meta = {
  title: 'Fusion · glisse', section: 'logo d\'un seul tenant (2 pièces qui se ressoudent)', duration: 8, loop: true, poster: 0,
  stage: (l => ({ ...l, post: { ...l.post, vignette: 0.15 }, fov: 17, exposure: 1.0, envIntensity: 1.0 }))(look('papier', { fogNear: 18, fogFar: 46 })),
};

const FLOOR = -1.3;
const GEO = { depth: 0.22, bevel: 0.028, bevelSegments: 8, pillow: 0.14 };
const lacquer = () => mat('encre', { color: '#111110', roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.07 });

export function setup({ stage, camera, scene }) {
  // ombres à pénombre large (une seule lumière les porte)
  stage.renderer.shadowMap.type = THREE.VSMShadowMap;
  // ce que la laque reflète : un studio clair, une grande boîte douce, une bande nette, et des « drapeaux » noirs pour le contraste
  scene.environment = softboxEnv(stage.renderer, {
    room: '#6f6d69', roomPower: 0.35,
    panels: [
      { pos: [-4, 9, 5], size: [14, 7], color: '#ffffff', power: 5, edge: 0.7 },       // plafonnier
      { pos: [1.5, 3.5, 11], size: [15, 11], color: '#ffffff', power: 8, edge: 1 },       // grande boîte de face, dégradé sur la laque
      { pos: [9, 2, 4], size: [1.4, 11], color: '#ffffff', power: 22, edge: 0.3 },     // bande droite : filet net sur les congés
      { pos: [-10, 1, 1], size: [1.2, 9], color: '#ffffff', power: 14, edge: 0.3 },    // bande gauche
    ],
  });
  const cyc = cyclorama({ tone: 'papier', floorY: FLOOR, wallZ: -7.5, radius: 4.5 });
  cyc.material.envMap = scene.environment; cyc.material.envMapIntensity = 0; scene.add(cyc);     // le papier n'est éclairé que par les lumières du plateau : il reste stable quand les reflets tournent
  const lights = lightRig(scene, { tone: 'papier', key: [-3.2, 7.5, 5.5], target: [0, -0.4, 0], keyIntensity: 2.5, area: 4, mapSize: 1024, rim: [5, 4, -6] });
  lights.key.shadow.radius = 9; lights.key.shadow.blurSamples = 25; lights.key.shadow.bias = -0.0002;
  const rig = new THREE.Group(); scene.add(rig);
  const [pa, pb] = splitPolygons([1, 2]);   // coupe verticale : les deux moitiés glissent à l'horizontale
  const A = meshOf(solidFromPolygons(pa, GEO), lacquer());
  const B = meshOf(solidFromPolygons(pb, GEO), lacquer());
  // la pièce unique, posée par-dessus en fondu : c'est elle qui efface la jointure
  const skinMat = lacquer(); skinMat.transparent = true; skinMat.polygonOffset = true; skinMat.polygonOffsetFactor = -2; skinMat.polygonOffsetUnits = -2;
  const skin = meshOf(fusedSolid(GEO), skinMat, { cast: false }); skin.receiveShadow = false; skin.renderOrder = 2;
  rig.add(A, B, skin);

  // axe de séparation : perpendiculaire à la coupe, dans le repère tourné de 14° du symbole, orienté vers la pièce A
  const a = 14 * Math.PI / 180, dir = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
  A.geometry.computeBoundingBox(); const cA = A.geometry.boundingBox.getCenter(new THREE.Vector3());
  if (cA.dot(dir) < 0) dir.negate();
  lights.key.color.set('#ffffff'); lights.fill.groundColor.set('#d6d2c9'); lights.fill.intensity = 1.6;

  return {
    update(t) {
      const p = phase(t, meta.duration);
      const open = inOutCubic(seg(t, 1.5, 3.3)) * (1 - inOutCubic(seg(t, 4.5, 6.3)));
      const look = smooth(seg(t, 2.2, 3.6)) * (1 - smooth(seg(t, 4.2, 5.6)));
      // la peau d'un seul tenant : présente au repos, fondue avant l'ouverture et après la fermeture
      const one = 1 - smooth(seg(t, 0.9, 1.5)) + smooth(seg(t, 6.3, 7.0));
      skinMat.opacity = Math.min(1, one); skin.visible = one > 0.001;
      const d = 0.34 * open;
      A.position.copy(dir).multiplyScalar(d); A.position.z = 0.16 * look;
      B.position.copy(dir).multiplyScalar(-d); B.position.z = -0.16 * look;
      A.rotation.set(0.1 * look, 0.3 * look, 0); B.rotation.set(-0.1 * look, -0.3 * look, 0);
      rig.rotation.set(0.06 * Math.sin(p * TAU), 0.3 * Math.sin(p * TAU + 0.5), 0);
      rig.position.y = 0.02 * Math.sin(p * TAU + 1);
      // les boîtes à lumière glissent sur la laque ; au moment où la jointure disparaît, le plateau fait un tour
      // complet autour de l'objet : les bandes de lumière traversent la face (aucune lumière ajoutée, l'ombre ne bouge pas)
      scene.environmentRotation.y = 0.3 * Math.sin(p * TAU - 0.8) + TAU * smoother(seg(t, 5.9, 7.6));
      camera.position.set(0.4 * Math.sin(p * TAU), 0.55 + 0.08 * Math.cos(p * TAU), 12.8 - 0.7 * Math.sin(p * Math.PI) ** 2);
      camera.lookAt(0, -0.2, 0);
    },
  };
}
