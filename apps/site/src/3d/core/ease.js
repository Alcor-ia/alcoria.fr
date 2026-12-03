// Small timing toolkit. Every scene is a pure function of time t (seconds), which is what
// makes frame-exact video rendering possible. Never use Date.now() or performance.now() in a scene.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = lerp;
/** progress of t through the window [a, b], clamped to 0..1 */
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = x => x * x * (3 - 2 * x);
export const smoother = x => x * x * x * (x * (x * 6 - 15) + 10);
export const inCubic = x => x * x * x;
export const outCubic = x => 1 - Math.pow(1 - x, 3);
export const inOutCubic = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const outQuint = x => 1 - Math.pow(1 - x, 5);
export const inOutQuint = x => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2);
export const outExpo = x => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const inOutExpo = x => (x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2);
export const outBack = (x, s = 1.4) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
/** damped spring step response, 0 -> 1 with overshoot. k = stiffness-ish, z = damping 0..1 */
export const spring = (x, k = 10, z = 0.35) => (x <= 0 ? 0 : 1 - Math.exp(-z * k * x) * Math.cos(k * Math.sqrt(1 - z * z) * x));
/** loop helper: phase 0..1 of t over period p */
export const phase = (t, p) => ((t % p) + p) % p / p;
export const TAU = Math.PI * 2;

/** deterministic PRNG (mulberry32): const r = rng(42); r() -> 0..1 */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** cheap smooth 3D noise (value noise), deterministic, range about -1..1 */
export function noise3(x, y, z) {
  const h = (i, j, k) => { let n = i * 374761393 + j * 668265263 + k * 1274126177; n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) & 0xffff) / 0x7fff - 1; };
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const l = lerp;
  return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), xf), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), xf), yf),
           l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), xf), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), xf), yf), zf);
}
