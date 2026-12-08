// The stage: renderer, camera, environment lighting, optional bloom, and a deterministic clock.
// Scenes never create their own renderer; they receive ctx from the player (see player.js).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// film finish: vignette + fine grain (grain follows stage.time, so video renders stay deterministic). cadre: the part of
// the full frame the canvas shows (x, y, width, height), so a cropped canvas keeps the vignette of the full frame
const FinishShader = {
  uniforms: { tDiffuse: { value: null }, vignette: { value: 0.3 }, grain: { value: 0.035 }, seed: { value: 0 }, cadre: { value: new THREE.Vector4(0, 0, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vignette, grain, seed; uniform vec4 cadre; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = cadre.xy + vUv * cadre.zw - .5; float v = 1. - vignette * smoothstep(.25, .85, length(d * vec2(1.1, 1.)));
      c.rgb *= v; c.rgb += (h(gl_FragCoord.xy) - .5) * grain; gl_FragColor = c; }`,
};

export function createStage(canvas, {
  background = '#0e1733', transparent = false, fov = 30, near = 0.05, far = 200,
  exposure = 1.0, envIntensity = 1.0, shadows = true, toneMapping = "neutral", // neutral keeps brand colours closest; "aces" | "agx" for more filmic
  bloom = null, // e.g. { strength: .6, radius: .5, threshold: .85 }
  post = null,  // e.g. { ao: { radius: .5, intensity: 1 }, vignette: .3, grain: .035 }  (see core/decor.js)
  fog = null,   // e.g. { color: '#efede8', near: 12, far: 40 }
  pixelRatio = Math.min(2, window.devicePixelRatio || 1),
} = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparent, preserveDrawingBuffer: typeof document !== 'undefined' && !!document.querySelector('[data-render]'), powerPreference: 'high-performance' });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = toneMapping === "aces" ? THREE.ACESFilmicToneMapping : toneMapping === "agx" ? THREE.AgXToneMapping : THREE.NeutralToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  if (!transparent) scene.background = new THREE.Color(background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;

  const camera = new THREE.PerspectiveCamera(fov, 16 / 9, near, far);
  camera.position.set(0, 0, 7);

  if (fog) scene.fog = new THREE.Fog(fog.color ?? background, fog.near ?? 12, fog.far ?? 40);

  let composer = null, bloomPass = null, aoPass = null, finishPass = null;
  if (bloom || post) {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: post?.samples ?? 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    if (post?.ao) {
      const a = post.ao === true ? {} : post.ao;
      aoPass = new GTAOPass(scene, camera, 4, 4);
      aoPass.output = GTAOPass.OUTPUT.Default;
      aoPass.blendIntensity = a.intensity ?? 1;
      aoPass.updateGtaoMaterial({ radius: a.radius ?? 0.5, distanceExponent: 1, thickness: a.thickness ?? 1, scale: 1, samples: a.samples ?? 16 });
      aoPass.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      composer.addPass(aoPass);
    }
    if (bloom) {
      bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), bloom.strength ?? 0.6, bloom.radius ?? 0.5, bloom.threshold ?? 0.85);
      composer.addPass(bloomPass);
    }
    composer.addPass(new OutputPass());
    if (post && (post.vignette || post.grain)) {
      finishPass = new ShaderPass(FinishShader);
      finishPass.uniforms.vignette.value = post.vignette ?? 0;
      finishPass.uniforms.grain.value = post.grain ?? 0;
      composer.addPass(finishPass);
    }
  }

  const stage = {
    THREE, renderer, scene, camera, composer, bloomPass, aoPass, finishPass, canvas, time: 0,
    width: 1, height: 1,
    setSize(w, h) {
      stage.width = w; stage.height = h;
      renderer.setSize(w, h, false);
      composer?.setSize(w, h);
      composer?.setPixelRatio?.(renderer.getPixelRatio());
      camera.aspect = w / h; camera.updateProjectionMatrix();
    },
    render() {
      if (finishPass) finishPass.uniforms.seed.value = (Math.floor(stage.time * 24) % 97) * 1.37;
      composer ? composer.render() : renderer.render(scene, camera);
    },
    /** a shadow-catching floor/wall: invisible except for the shadows cast on it */
    shadowCatcher({ size = 30, opacity = 0.18, y = -1.4, color = '#000' } = {}) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity, color }));
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m); return m;
    },
    /** directional key light with soft shadows */
    keyLight({ color = '#ffffff', intensity = 2.2, position = [3, 5, 4], shadow = true, mapSize = 2048, area = 4 } = {}) {
      const l = new THREE.DirectionalLight(color, intensity);
      l.position.set(...position);
      if (shadow) {
        l.castShadow = true; l.shadow.mapSize.set(mapSize, mapSize); l.shadow.radius = 6; l.shadow.bias = -0.0005; l.shadow.normalBias = 0.02;
        const c = l.shadow.camera; c.left = -area; c.right = area; c.top = area; c.bottom = -area; c.near = 0.1; c.far = 40;
      }
      scene.add(l); return l;
    },
    dispose() { renderer.dispose(); pmrem.dispose(); },
  };
  return stage;
}
