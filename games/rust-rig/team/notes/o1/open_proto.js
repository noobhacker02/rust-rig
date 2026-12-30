// PROTOTYPE for the plan O1, not for main: the wide desert. edge(s) = how far from the middle of the road the land goes to each side.
import {V, sin, cos, hypot, min, max, abs, floor, clamp, lerp, smooth, fbm, vn, rng} from './core.js';
export const edge = s => 74 + 236 * smooth(-424, -352, s) * (1 - smooth(262, 330, s));
export const WAYS = [
 {n: 'motorway south', w: 9, k: 'tar', p: [[284, -330], [262, -262], [226, -196], [172, -136], [112, -84], [58, -36], [22, -4], [6, 16]]},
 {n: 'motorway north', w: 9, k: 'tar', p: [[14, 108], [-10, 136], [-54, 164], [-112, 186], [-176, 204], [-238, 226], [-272, 240]]},
 {n: 'mine track', w: 3, k: 'track', p: [[2, -384], [-40, -352], [-96, -318], [-150, -276], [-190, -226], [-212, -168], [-214, -112], [-206, -52], [-198, 8], [-186, 62], [-160, 112], [-124, 150], [-92, 182], [-66, 232], [-34, 276], [-8, 300]]},
 {n: 'east track', w: 3, k: 'track', p: [[-14, -262], [40, -268], [92, -286], [140, -262], [176, -214], [206, -172], [210, -104], [214, -40], [206, 26], [214, 84], [196, 140], [150, 168], [96, 158], [44, 150], [20, 150]]},
 {n: 'mast track', w: 3, k: 'track', p: [[196, 140], [222, 178], [204, 214], [230, 236]]}
];
const RIVER = [[-300, -20], [-236, -36], [-170, -24], [-110, -42], [-60, -50], [0, -46], [60, -44], [112, -36], [160, -8], [214, -14], [300, 8]],
 MESA = [[-146, -196, 28, 24], [-250, -146, 20, 18], [-258, -262, 40, 28], [118, -226, 26, 20], [-104, 60, 30, 22], [128, 60, 36, 26], [268, 120, 34, 26], [-262, 132, 36, 24], [96, 246, 30, 22], [-150, 262, 34, 24], [262, -92, 28, 22], [-282, 40, 26, 20], [40, -330, 18, 14]];
const seg = (P, x, s) => {
 let b = 1e9;
 for (let i = 1; i < P.length; i++) {
  const [a, c] = P[i - 1], [e, f] = P[i], u = e - a, v = f - c, t = clamp(((x - a) * u + (s - c) * v) / (u * u + v * v), 0, 1);
  b = min(b, hypot(x - a - u * t, s - c - v * t));
 }
 return b;
};
export const wayD = (x, s, k) => WAYS.reduce((b, w) => (k && w.k !== k ? b : min(b, seg(w.p, x, s) - w.w)), 1e9);
/** what the wide land adds to the old height, d metres from the road */
export function wide(x, s, d, E) {
 if (E < 75) return 0;
 const o = smooth(74, 140, E);
 let y = -6.5 * smooth(26, 110, d) * o + o * smooth(40, 120, d) * (fbm(x * 0.0085 + 9, s * 0.0085 + 40, 3) - 0.45) * 17;
 y -= o * 3.6 * Math.exp(-((seg(RIVER, x, s) / 9) ** 2)) * smooth(6, 14, d);
 // a round hill for the mast
 y += 11 * Math.exp(-((hypot(x - 230, s - 236) / 40) ** 2));
 for (const [mx, ms, mr, mh] of MESA) {
  const e = hypot(x - mx, s - ms) + (fbm(x * 0.05 + mx, s * 0.05, 2) - 0.5) * 16;
  if (e < mr + 14) y += mh * (1 - smooth(mr - 5, mr + 8, e)) + 2.5 * (1 - smooth(mr, mr + 14, e));
 }
 return y;
}
export const onMesa = (x, s) => MESA.some(([a, b, r]) => hypot(x - a, s - b) < r + 12);
export const riverD = (x, s) => seg(RIVER, x, s);
// lights one steers by: x, s, how high, colour, seconds on, seconds off
export const LIGHTS = [
 [230, 236, 44, '#ff3020', 1, 1], [-196, 34, 21, '#ffe2a0', 9, 0], [-2, 338, 12, '#ff8a3a', 9, 0], [208, 60, 7, '#ff9a40', 9, 0], [-214, -140, 15, '#c8e0ff', 0.2, 2.6], [-86, 196, 5, '#ffd070', 9, 0], [150, -110, 1.6, '#ffae20', 0.5, 0.5]
];
export function lights(root, ground, scene) {
 const n = LIGHTS.length, P = new Float32Array(n * 3), C = new Float32Array(n * 3), g = new V.BufferGeometry(), c = new V.Color();
 LIGHTS.forEach(([x, s, h, k], i) => { P.set([x, ground(x, -s) + h, -s], i * 3); c.set(k).multiplyScalar(26); C.set([c.r, c.g, c.b], i * 3); });
 g.setAttribute('position', new V.BufferAttribute(P, 3));
 g.setAttribute('color', new V.BufferAttribute(C, 3));
 const m = new V.Points(g, new V.PointsMaterial({size: 3.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, blending: V.AdditiveBlending, depthWrite: false}));
 m.frustumCulled = false;
 root.add(m);
}
/** the land beyond the fog: one coarse surface in the colour of the fog, only to stand out against the sky */
export function farLand(root, ground, scene) {
 const c = 12, X = 58, Z = 74, P = [], I = [];
 for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { const x = -348 + i * c, z = 470 - j * c; P.push(x, ground(x, z) - 1.6, z); }
 for (let j = 0; j < Z; j++) for (let i = 0; i < X; i++) { const a = j * (X + 1) + i; I.push(a, a + 1, a + X + 1, a + 1, a + X + 2, a + X + 1); }
 const g = new V.BufferGeometry();
 g.setAttribute('position', new V.Float32BufferAttribute(P, 3));
 g.setIndex(I);
 const m = new V.Mesh(g, new V.MeshBasicMaterial({fog: false}));
 m.material.color = scene.fog.color;
 m.renderOrder = -5;
 m.frustumCulled = false;
 root.add(m);
}
/** plants and rocks for the wide land: groups with bare sand between them. put(kind, x, s, o) */
export function sow(roadX, clear, put) {
 const R = rng(90210), u = (a, b) => a + (b - a) * R();
 for (let i = 0; i < 620; i++) {
  const s = u(-400, 322), E = edge(s), x = roadX(s) + (R() < 0.5 ? -1 : 1) * u(62, E - 4), q = R();
  if (wayD(x, s) < 3 || riverD(x, s) < 9 || onMesa(x, s) || !clear(x, s, 40)) continue;
  const lead = q < 0.3 ? 'joshua' : q < 0.55 ? 'pear' : q < 0.7 ? 'slab' : q < 0.8 ? 'hoodoo' : q < 0.9 ? 'saguaro' : 'dead', n = lead === 'hoodoo' ? 1 + R() * 2 : 2 + R() * 5;
  for (let j = 0; j < n; j++) {
   const a = R() * 6.283, e = (lead === 'hoodoo' ? 16 : 9) * Math.sqrt(R()), X = x + cos(a) * e, S = s + sin(a) * e;
   if (wayD(X, S) < 2.5) continue;
   put(lead, X, S, R, u);
  }
  for (let j = 0; j < 9; j++) { const X = x + u(-16, 16), S = s + u(-16, 16); if (wayD(X, S) > 0.5) put('grass', X, S, R, u); }
  if (R() < 0.6) put('rock', x + u(-14, 14), s + u(-14, 14), R, u);
 }
}
