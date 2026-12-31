// Two bodies on one skeleton: the smooth invisible one and the robot. Facing -z, +x is the right hand. In studs, 5.7 tall.
import {T, scene} from './world.js';
import {piece, form, coat, PAINT, RUBBER, METAL, GLOW} from './forms.js';
import {PAINTS, CFG} from './config.js';
import {CLIPS, prepare, turn, hipsAt, foot} from './clips.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TH = 1.42, SH = 1.38, HIP = 2.98;
// name: [parent, x, y, z]
export const BONES = {
 hips: [null, 0, HIP, 0], spine: ['hips', 0, 0.35, 0], chest: ['spine', 0, 0.62, 0], neck: ['chest', 0, 0.82, 0], head: ['neck', 0, 0.28, 0],
 armR: ['chest', 0.62, 0.62, 0], foreR: ['armR', 0, -1.12, 0], handR: ['foreR', 0, -1.02, 0], armL: ['chest', -0.62, 0.62, 0], foreL: ['armL', 0, -1.12, 0], handL: ['foreL', 0, -1.02, 0],
 legR: ['hips', 0.32, -0.12, 0], shinR: ['legR', 0, -TH, 0], footR: ['shinR', 0, -SH, 0], legL: ['hips', -0.32, -0.12, 0], shinL: ['legL', 0, -TH, 0], footL: ['shinL', 0, -SH, 0]
};
prepare(BONES);
const {PI} = Math;
const NAMES = Object.keys(BONES), IX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const makeBones = () => {
 const b = {};
 for (const n of NAMES) { const [p, x, y, z] = BONES[n]; b[n] = new T.Bone(); b[n].name = n; b[n].position.set(x, y, z); if (p) b[p].add(b[n]); }
 for (const s of ['R', 'L']) b['leg' + s].rotation.order = b['arm' + s].rotation.order = 'ZXY';
 return b;
};
/** how the bones stand while the skin is made: arms half out */
const bind = b => { b.armR.rotation.z = 0.8; b.armL.rotation.z = -0.8; b.legR.rotation.z = 0.1; b.legL.rotation.z = -0.1; b.hips.updateMatrixWorld(true); };
// ---- the smooth one: round pieces that melt into each other, and a skin drawn round them
const skinOf = () => {
 const b = makeBones(); bind(b);
 const at = (n, x = 0, y = 0, z = 0) => b[n].localToWorld(V(x, y, z)), P = [];
 /** from a to b, radius at a and at b, flat: how much thinner from front to back */
 const cap = (n, a, c, r0, r1, flat = 1) => P.push({n: IX[n], a, d: c.clone().sub(a), r0, r1, flat, l: c.distanceToSquared(a)});
 cap('hips', at('hips', -0.2, 0), at('hips', 0.2, 0), 0.47, 0.47, 0.95); cap('hips', at('hips', -0.2, -0.1, 0.16), at('hips', 0.2, -0.1, 0.16), 0.33, 0.33);
 cap('spine', at('spine', 0, 0, -0.1), at('spine', 0, 0.4, -0.06), 0.55, 0.5, 0.95); cap('chest', at('chest', -0.12, 0.2), at('chest', 0.12, 0.2), 0.46, 0.46, 0.85); cap('chest', at('chest', -0.4, 0.6), at('chest', 0.4, 0.6), 0.22, 0.22);
 cap('neck', at('neck', 0, -0.15), at('neck', 0, 0.3), 0.24, 0.24); cap('head', at('head', 0, 0.48, 0.02), at('head', 0, 0.48, 0.02), 0.47, 0.47, 0.96); cap('head', at('head', -0.13, 0.2, -0.03), at('head', 0.13, 0.2, -0.03), 0.36, 0.36);
 for (const s of ['R', 'L']) {
  cap('arm' + s, at('arm' + s, 0, -0.04), at('arm' + s, 0, -1.05), 0.2, 0.165); cap('fore' + s, at('fore' + s, 0, 0), at('fore' + s, 0, -0.98), 0.17, 0.145);
  cap('hand' + s, at('hand' + s, 0, -0.05), at('hand' + s, 0, -0.24), 0.17, 0.18, 1); for (const z of [-0.15, 0, 0.15]) cap('hand' + s, at('hand' + s, 0, -0.32, z), at('hand' + s, 0, -0.52 + Math.abs(z) * 0.4, z * 1.3), 0.085, 0.075); cap('hand' + s, at('hand' + s, 0, -0.1, -0.14), at('hand' + s, 0, -0.26, -0.29), 0.08, 0.07);
  cap('leg' + s, at('leg' + s, 0, 0), at('leg' + s, 0, -TH + 0.05), 0.35, 0.22); cap('shin' + s, at('shin' + s, 0, 0), at('shin' + s, 0, -SH + 0.1), 0.215, 0.18);
  cap('foot' + s, at('foot' + s, 0, -0.02, 0.1), at('foot' + s, 0, -0.06, -0.46), 0.19, 0.2);
 }
 const f1 = (p, x, y, z) => { const X = x - p.a.x, Y = y - p.a.y, Z = z - p.a.z, k = p.l ? Math.max(0, Math.min(1, (X * p.d.x + Y * p.d.y + Z * p.d.z) / p.l)) : 0, ax = X - p.d.x * k, ay = Y - p.d.y * k, az = (Z - p.d.z * k) / p.flat; return Math.hypot(ax, ay, az) - (p.r0 + (p.r1 - p.r0) * k); };
 const K = 15, F = (x, y, z) => { let s = 0; for (const p of P) { const d = f1(p, x, y, z); if (d < 0.9) s += Math.exp(-K * d); } return s ? -Math.log(s) / K : 0.9; };
 // surface nets: one point for each cell the skin goes through
 const h = 0.072, lo = [-2.75, -0.35, -0.75], n = [Math.ceil(5.5 / h), Math.ceil(6.4 / h), Math.ceil(1.5 / h)], [nx, ny, nz] = n, D = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)), I = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k);
 for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) D[I(i, j, k)] = F(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
 const pos = [], idx = [], id = new Int32Array(D.length).fill(-1), C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
 for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const v = C.map(c => D[I(i + c[0], j + c[1], k + c[2])]); let m = 0, x = 0, y = 0, z = 0;
  for (const [a, c] of E) if (v[a] < 0 !== v[c] < 0) { const t = v[a] / (v[a] - v[c]); m++; x += C[a][0] + (C[c][0] - C[a][0]) * t; y += C[a][1] + (C[c][1] - C[a][1]) * t; z += C[a][2] + (C[c][2] - C[a][2]) * t; }
  if (m) { id[I(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h); }
 }
 const quad = (a, b2, c, d, flip) => (flip ? idx.push(a, c, b2, a, d, c) : idx.push(a, b2, c, a, c, d));
 for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
  const o = D[I(i, j, k)] < 0;
  if (o !== D[I(i + 1, j, k)] < 0) quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], !o);
  if (o !== D[I(i, j + 1, k)] < 0) quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], !o);
  if (o !== D[I(i, j, k + 1)] < 0) quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], !o);
 }
 const g = new T.BufferGeometry(), si = [], sw = [], no = [];
 for (let i = 0; i < pos.length; i += 3) {
  const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]], w = {}, e = 0.03;
  for (const p of P) { const q = Math.exp(-11 * f1(p, x, y, z)); w[p.n] = Math.max(w[p.n] || 0, q); }
  // the left arm does not pull at the right leg
  const top = Object.entries(w).sort((a, c) => c[1] - a[1]).slice(0, 3), s = top.reduce((a, c) => a + c[1], 0);
  for (let k = 0; k < 4; k++) { si.push(top[k] ? +top[k][0] : 0); sw.push(top[k] ? top[k][1] / s : 0); }
  const v = V(F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)).normalize(); no.push(v.x, v.y, v.z);
 }
 g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); g.setIndex(idx);
 return g;
};
// ---- the robot butler: each piece fixed to one bone. White is painted in the colour of each robot
const WH = 0xffffff, K = 0x1b1c20, G = 0x7d868f, BR = 0xd9a24a, CL = 0x191a22, SHIRT = 0xe9e3d6, BOW = 0xb3161c, S = PI / 2;
const robotOf = () => {
 const b = makeBones(); bind(b);
 const L = [], put = (n, ...p) => {
  const g = piece(p).applyMatrix4(b[n].matrixWorld), m = g.attributes.position.count;
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(Array.from({length: m * 4}, (_, i) => (i % 4 ? 0 : IX[n])), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(Array.from({length: m * 4}, (_, i) => (i % 4 ? 0 : 1)), 4)); L.push(g);
 };
 // hips and a waist like a hose
 put('hips', 'lathe', PAINT, WH, [0, 0, 0], [0, 0, 0], [[0, -0.32], [0.24, -0.3], [0.42, -0.12], [0.43, 0.06], [0.32, 0.2], [0, 0.22]]); put('hips', 'ring', METAL, BR, [0, 0.1, 0], [S, 0, 0], 0.405, 0.035);
 for (let i = 0; i < 4; i++) put('spine', 'ring', RUBBER, K, [0, -0.08 + i * 0.13, 0], [S, 0, 0], 0.2 + (i % 2) * 0.02, 0.085); put('spine', 'rod', METAL, G, [0, 0.12, 0], [0, 0, 0], 0.7, 0.17);
 // the chest: a barrel in a black waistcoat, white shirt, red bow tie, brass buttons, tails behind
 put('chest', 'lathe', PAINT, WH, [0, 0, 0], [0, 0, 0], [[0, -0.22], [0.36, -0.2], [0.5, 0.04], [0.6, 0.34], [0.58, 0.56], [0.42, 0.74], [0.2, 0.8], [0, 0.8]]);
 put('chest', 'lathe', RUBBER, CL, [0, 0, 0], [0, 0, 0], [[0.37, -0.23], [0.4, -0.22], [0.53, 0.03], [0.63, 0.33], [0.612, 0.55], [0.58, 0.575]]);
 put('chest', 'side', RUBBER, SHIRT, [0, 0, 0], [0, -S, 0], [[-0.24, 0.58], [0.24, 0.58], [0.2, 0.3], [0, -0.06], [-0.2, 0.3]], 1.29, 0.02);
 for (const s of [-1, 1]) put('chest', 'side', RUBBER, 0x2a2c38, [s * 0.02, 0, -0.635], [0, -S, s * 0.02], [[s * 0.2, 0.56], [s * 0.34, 0.5], [s * 0.3, 0.38], [s * 0.36, 0.34], [s * 0.02, -0.1], [s * 0.12, 0.2]].sort(() => 0), 0.05, 0.012);
 put('chest', 'ball', METAL, BR, [0, 0.3, -0.655], [0, 0, 0], 0.065); put('chest', 'ball', METAL, BR, [0, 0.14, -0.64], [0, 0, 0], 0.065);
 for (const s of [-1, 1]) put('chest', 'side', PAINT, WH, [s * 0.18, 0.05, 0.6], [0.12, s * 0.12, 0], [[-0.02, 0.2], [0.02, 0.2], [0.03, -0.1], [-0.02, -0.1]], 0.05, 0.01);
 put('hips', 'side', RUBBER, CL, [-0.2, 0, 0.46], [0.12, -S, 0.08], [[-0.2, 0.36], [0.2, 0.36], [0.16, -0.6], [0, -0.82], [-0.16, -0.5]], 0.05, 0.015); put('hips', 'side', RUBBER, CL, [0.2, 0, 0.46], [0.12, -S, -0.08], [[-0.2, 0.36], [0.2, 0.36], [0.16, -0.5], [0, -0.82], [-0.16, -0.6]], 0.05, 0.015);
 put('neck', 'rod', METAL, G, [0, 0.08, 0], [0, 0, 0], 0.5, 0.1); put('neck', 'ring', RUBBER, SHIRT, [0, -0.02, 0], [S, 0, 0], 0.17, 0.06);
 for (const s of [-1, 1]) put('neck', 'side', RUBBER, BOW, [0, -0.07, -0.33], [0, -S, 0], [[s * 0.02, 0.05], [s * 0.27, 0.15], [s * 0.29, 0], [s * 0.27, -0.15], [s * 0.02, -0.05]].slice()[s < 0 ? 'reverse' : 'slice'](), 0.13, 0.03); put('neck', 'box', RUBBER, 0x7e0d12, [0, -0.07, -0.35], [0, 0, 0], 0.11, 0.13, 0.16, 0.04);
 // the head: a round pot with one big eye, a lid over it, ears with bulbs, and a moustache
 put('head', 'lathe', PAINT, WH, [0, 0, 0.02], [0, 0, 0], [[0, 0], [0.3, 0.01], [0.38, 0.07], [0.4, 0.3], [0.385, 0.52], [0.28, 0.7], [0.12, 0.78], [0, 0.79]]); put('head', 'ring', METAL, BR, [0, 0.09, 0.02], [S, 0, 0], 0.385, 0.03);
 put('head', 'rod', METAL, K, [0, 0.38, -0.36], [S, 0, 0], 0.2, 0.235, 0.25, 22); put('head', 'ring', METAL, BR, [0, 0.38, -0.47], [0, 0, 0], 0.22, 0.042); put('head', 'ball', RUBBER, 0x120a08, [0, 0.38, -0.42], [0, 0, 0], 0.38, 0.38, 0.16); put('head', 'ball', RUBBER, GLOW, [0, 0.37, -0.485], [0, 0, 0], 0.23, 0.23, 0.08);
 put('head', 'dome', PAINT, WH, [0, 0.5, -0.4], [-0.12, 0, 0], 0.54, 0.17, 0.34); for (const s of [-1, 1]) {
  put('head', 'side', RUBBER, 0x22170f, [0, 0.12, -0.44], [0, -S, 0], [[0.01, 0.05], [0.14, 0.05], [0.24, 0], [0.33, 0.07], [0.27, -0.06], [0.14, -0.08], [0.01, -0.02]].map(p => [p[0] * s, p[1]])[s < 0 ? 'reverse' : 'slice'](), 0.09, 0.025);
  put('head', 'rod', METAL, BR, [s * 0.42, 0.36, 0.03], [0, 0, S], 0.1, 0.13); put('head', 'rod', METAL, G, [s * 0.47, 0.36, 0.03], [0, 0, S], 0.08, 0.07); }
 put('head', 'rod', METAL, G, [0.16, 0.86, 0.1], [0, 0, -0.18], 0.34, 0.018); put('head', 'ball', RUBBER, GLOW, [0.19, 1.05, 0.1], [0, 0, 0], 0.09);
 for (const s of ['R', 'L']) {
  const o = s === 'R' ? 1 : -1;
  put('arm' + s, 'ball', PAINT, WH, [0, 0, 0], [0, 0, 0], 0.5); put('arm' + s, 'ring', METAL, BR, [0, -0.17, 0], [S, 0, 0], 0.155, 0.035); for (let i = 0; i < 7; i++) put('arm' + s, 'ring', RUBBER, K, [0, -0.27 - i * 0.105, 0], [S, 0, 0], 0.075, 0.058);
  put('fore' + s, 'ball', METAL, G, [0, 0, 0], [0, 0, 0], 0.27); put('fore' + s, 'lathe', PAINT, WH, [0, 0, 0], [0, 0, 0], [[0, -0.86], [0.18, -0.86], [0.21, -0.78], [0.2, -0.45], [0.14, -0.14], [0, -0.1]]); put('fore' + s, 'rod', RUBBER, SHIRT, [0, -0.9, 0], [0, 0, 0], 0.12, 0.17); put('fore' + s, 'ball', METAL, BR, [o * 0.17, -0.9, 0], [0, 0, 0], 0.06);
  put('hand' + s, 'box', RUBBER, 0x2b2d32, [0, -0.12, 0], [0, 0, 0], 0.17, 0.28, 0.3, 0.07); for (const z of [-0.1, 0.01, 0.12]) { put('hand' + s, 'pill', RUBBER, 0x2b2d32, [0, -0.3, z], [0, 0, 0], 0.1, 0.048); put('hand' + s, 'pill', METAL, G, [-o * 0.02, -0.42, z], [0, 0, -o * 0.25], 0.08, 0.043); } put('hand' + s, 'pill', RUBBER, 0x2b2d32, [0, -0.19, -0.2], [0.6, 0, 0], 0.12, 0.048);
  put('leg' + s, 'ball', METAL, G, [0, 0, 0], [0, 0, 0], 0.4); put('leg' + s, 'lathe', PAINT, WH, [0, 0, 0], [0, 0, 0], [[0, -1.1], [0.15, -1.1], [0.18, -1.02], [0.25, -0.4], [0.24, -0.2], [0.14, -0.1], [0, -0.1]]); put('leg' + s, 'rod', RUBBER, K, [0, -1.2, 0], [0, 0, 0], 0.24, 0.1);
  put('shin' + s, 'ball', METAL, G, [0, 0, 0], [0, 0, 0], 0.32); put('shin' + s, 'dome', PAINT, WH, [0, 0, -0.08], [-S, 0, 0], 0.32, 0.14); put('shin' + s, 'lathe', PAINT, WH, [0, 0, 0], [0, 0, 0], [[0, -1.2], [0.2, -1.2], [0.23, -1.12], [0.19, -0.7], [0.19, -0.35], [0.12, -0.16], [0, -0.12]]); put('shin' + s, 'ring', METAL, BR, [0, -1.17, 0], [S, 0, 0], 0.21, 0.03);
  // spats and shiny shoes
  put('foot' + s, 'dome', RUBBER, SHIRT, [0, -0.13, 0.02], [0, 0, 0], 0.44, 0.24, 0.5); put('foot' + s, 'dome', METAL, 0x1d1c22, [0, -0.2, -0.24], [0, 0, 0], 0.42, 0.25, 0.86); put('foot' + s, 'box', RUBBER, 0x0d0d0f, [0, -0.19, -0.2], [0, 0, 0], 0.42, 0.06, 0.92, 0.03);
 }
 return mergeGeometries(L);
};
// ---- the funny side of a hider: eyes, mouth and a hat. All of it sits on the head
const awake = () => form([...[-1, 1].flatMap(s => [['ball', RUBBER, 0xffffff, [s * 0.15, 0.5, -0.37], [0, 0, 0], 0.27, 0.32, 0.2], ['ball', RUBBER, 0x0b0b10, [s * 0.13, 0.48, -0.455], [0, 0, 0], 0.13, 0.17, 0.07], ['ball', RUBBER, 0xffffff, [s * 0.13 + 0.03, 0.53, -0.49], [0, 0, 0], 0.045]]), ['ring', RUBBER, 0x0b0b10, [0, 0.29, -0.385], [0.25, 0, PI], 0.12, 0.024, PI]]),
 asleep = () => form([...[-1, 1].flatMap(s => [['ball', RUBBER, 0xffffff, [s * 0.15, 0.5, -0.37], [0, 0, 0], 0.27, 0.32, 0.2], ...[-1, 1].map(k => ['box', RUBBER, 0x0b0b10, [s * 0.15, 0.5, -0.47], [0, 0, k * PI / 4], 0.045, 0.24, 0.03, 0.01])]), ['ball', RUBBER, 0x0b0b10, [0, 0.23, -0.37], [0, 0, 0], 0.15, 0.17, 0.08], ['ball', RUBBER, 0xff6b7d, [0.03, 0.17, -0.42], [0.3, 0, 0], 0.1, 0.13, 0.07]]);
const gasping = () => form([...[-1, 1].flatMap(s => [['ball', RUBBER, 0xffffff, [s * 0.15, 0.52, -0.37], [0, 0, 0], 0.29, 0.38, 0.2], ['ball', RUBBER, 0x0b0b10, [s * 0.14, 0.52, -0.46], [0, 0, 0], 0.09, 0.12, 0.07]]), ['ball', RUBBER, 0x0b0b10, [0, 0.21, -0.37], [0, 0, 0], 0.17, 0.22, 0.1], ['ball', RUBBER, 0xff6b7d, [0, 0.14, -0.4], [0, 0, 0], 0.1, 0.08, 0.07]]);
const HATS = [
 [['lathe', RUBBER, 0x2a2230, [0, 0.76, 0.02], [0, 0, -0.1], [[0.56, 0], [0.57, 0.04], [0.33, 0.07], [0.3, 0.5], [0.33, 0.72], [0, 0.73]].reverse()], ['rod', RUBBER, 0xc01c34, [0.012, 0.88, 0.02], [0, 0, -0.1], 0.12, 0.325, 0.32]],
 [['rod', RUBBER, 0xff5fa8, [0, 1.12, 0.02], [0, 0, 0.12], 0.75, 0.34, 0.01], ['ring', RUBBER, 0xffe14d, [0.02, 0.98, 0.02], [S, 0.12, 0], 0.235, 0.04], ['ring', RUBBER, 0x4dd8ff, [0, 1.2, 0.02], [S, 0.12, 0], 0.13, 0.035], ['ball', RUBBER, 0xffe14d, [-0.045, 1.5, 0.02], [0, 0, 0], 0.17]],
 [['dome', RUBBER, 0x5a3a22, [0, 0.8, 0.02], [0, 0, 0.08], 0.68, 0.42], ['lathe', RUBBER, 0x5a3a22, [0, 0.77, 0.02], [0, 0, 0.08], [[0.3, 0], [0.5, 0], [0.54, 0.08], [0.48, 0.06], [0.3, 0.06]]], ['ring', RUBBER, 0x1d120a, [0, 0.86, 0.02], [S, -0.08, 0], 0.325, 0.03]],
 [['dome', RUBBER, 0xe23b2e, [0, 0.68, 0.02], [0, 0, 0], 0.86, 0.36], ['side', RUBBER, 0x2d6fd6, [0, 0.7, -0.45], [0, 0, 0], [[-0.05, 0.03], [0.28, 0], [0.28, -0.04], [-0.05, -0.02]], 0.5, 0.015], ['rod', METAL, 0xd9a24a, [0, 1.1, 0.02], [0, 0, 0], 0.18, 0.02], ['box', RUBBER, 0xffd23b, [0, 1.19, 0.02], [0.3, 0.5, 0], 0.72, 0.03, 0.13, 0.014]],
 [['lathe', RUBBER, 0x4b2d86, [0, 0.72, 0.02], [0.12, 0, 0], [[0.7, 0], [0.7, 0.03], [0.36, 0.09], [0.3, 0.3], [0.17, 0.7], [0, 0.98]].reverse()], ['ring', METAL, 0xd9a24a, [0, 0.86, 0.04], [S + 0.12, 0, 0], 0.345, 0.05]]
];
let ghostG, robotG, bits, faceG, dizzyG, gaspG; const hatG = [], paintM = [], faceM = coat(0xffffff, 0.3);
const shadowM = new T.MeshBasicMaterial({colorWrite: false, depthWrite: false});
export const glassM = () => new T.MeshPhysicalMaterial({color: 0xffffff, transmission: 1, ior: 1.3, thickness: 1.5, roughness: 0.02, metalness: 0, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [180, 520], specularIntensity: 1, envMapIntensity: 0, attenuationColor: 0xc8e8ff, attenuationDistance: 9});
/** only the edge of the body glows, the middle is clear */
const rimM = () => { const m = new T.MeshLambertMaterial({color: 0x000000, transparent: true, opacity: 0, blending: T.AdditiveBlending, fog: false}); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float e_=1.-abs(dot(normalize(normal),normalize(vViewPosition)));e_=e_*e_*e_;gl_FragColor=vec4(vec3(.32,1.,.45)*(e_*1.15+.018),diffuseColor.a);'); }; m.customProgramCacheKey = () => 'rim'; return m; };
/**
 * The shadow at the feet: the body itself, pressed flat onto the floor away from the lamp, and up the wall when one is near.
 * It always begins where somebody stands, so one can aim above it. Each spot is darkened once, whatever lies over each other.
 */
const markM = of => {
 // of: the shadow this is the pale edge of. The edge is a little thicker and only fills what the shadow left free
 const u = of ? of.userData.u : {way: {value: new T.Vector2(0, 1)}, floor: {value: 0}, wall: {value: new T.Vector3(0, 0, -999)}, up: {value: new T.Matrix4()}};
 const m = new T.MeshBasicMaterial({color: of ? 0x9fd4ff : 0x000000, transparent: true, opacity: of ? 0 : 0.84, depthWrite: false, fog: false, side: T.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp});
 m.userData.u = u; m.customProgramCacheKey = () => (of ? 'edge' : 'mark');
 m.onBeforeCompile = s => { Object.assign(s.uniforms, {mWay: u.way, mFloor: u.floor, mWall: u.wall});
  s.vertexShader = 'uniform vec2 mWay; uniform float mFloor; uniform vec3 mWall;\n' + s.vertexShader.replace('#include <project_vertex>', `${of ? 'transformed += normalize(objectNormal) * .11;' : ''} vec4 w_ = modelMatrix * vec4(transformed, 1.); float h_ = max(0., w_.y - mFloor), l_ = length(mWay), y_ = 0.;
   float c_ = -dot(mWall.xy, mWay), t_ = c_ > .02 ? max(0., (dot(mWall.xy, w_.xz) - mWall.z - .12) / c_) : 1e4; if (h_ > t_) { y_ = h_ - t_; h_ = t_; }
   w_.xz += mWay * h_; w_.y = mFloor + .1 + y_; vec4 mvPosition = viewMatrix * w_; mvPosition.xyz *= .998; gl_Position = projectionMatrix * mvPosition;`); };
 return m; };
const greenM = new T.MeshPhysicalMaterial({color: 0x2fd24a, emissive: 0x0b6a1a, emissiveIntensity: 0.55, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.6, sheenColor: 0xd8ffd0});
/** paint: which robot colour, hat: which hat */
export const makeRig = (paint = 0, hat = 0) => {
 ghostG ||= skinOf(); robotG ||= robotOf(); faceG ||= awake(); dizzyG ||= asleep(); hatG[hat] ||= form(HATS[hat]);
 const root = new T.Group(), bones = makeBones(), list = NAMES.map(n => bones[n]);
 root.add(bones.hips); bind(bones); root.updateMatrixWorld(true);
 const sk = new T.Skeleton(list), r = {root, bones, glass: glassM(), look: ''};
 const mesh = (g, m) => { const o = new T.SkinnedMesh(g, m); root.add(o); o.bind(sk, new T.Matrix4()); o.frustumCulled = false; return o; };
 r.ghost = mesh(ghostG, r.glass); r.shade = mesh(ghostG, shadowM); r.shade.castShadow = true; r.shade.renderOrder = -1; r.robot = mesh(robotG, paintM[paint] ||= coat(PAINTS[paint], 0.55)); r.robot.castShadow = r.robot.receiveShadow = true;
 // the see-through green over the glass
 r.skin = mesh(ghostG, new T.MeshStandardMaterial({color: 0x46e060, emissive: 0x0f7a24, emissiveIntensity: 0.5, roughness: 0.4, transparent: true, opacity: 0})); r.skin.visible = false; r.skin.renderOrder = 2;
 r.rim = mesh(ghostG, rimM()); r.rim.visible = false; r.rim.renderOrder = 3;
 r.mark = mesh(ghostG, markM()); r.mark.visible = false; r.mark.renderOrder = 1; r.edge = mesh(ghostG, markM(r.mark.material)); r.edge.visible = false; r.edge.renderOrder = 1.5;
 for (const s of ['R', 'L']) bones['arm' + s].rotation.z = bones['leg' + s].rotation.z = 0;
 const on = (g, m) => { const o = new T.Mesh(g, m); bones.head.add(o); return o; };
 r.face = on(faceG, faceM); r.hat = on(hatG[hat], faceM); r.face.position.set(0, 0.03, -0.05); r.hat.position.y = 0.05; r.hat.scale.setScalar(1.08);
 r.face.receiveShadow = r.hat.receiveShadow = true; r.hatShade = on(hatG[hat], shadowM); r.hatShade.position.y = 0.05; r.hatShade.scale.setScalar(1.08); r.hatShade.castShadow = true; r.hatShade.renderOrder = -1;
 scene.add(root);
 return r;
};
/** the body as it lies now, seen from where it will stand: what it gets up from */
export const lying = (r, x, y, z, yaw) => { r.root.updateMatrixWorld(true); const M = new T.Matrix4().makeRotationY(yaw).scale(V(CFG.Big, CFG.Big, CFG.Big)).setPosition(x, y, z).invert().multiply(r.bones.hips.matrixWorld), o = {}; for (const n of NAMES) { const b = r.bones[n], p = V(), q = new T.Quaternion(); if (n === 'hips') M.decompose(p, q, V()); else { p.copy(b.position); q.copy(b.quaternion); } o[n] = {p, q}; } return o; };
/** e from 0, lying, to 1, the pose it has now */
export const rise = (r, o, t) => {
 whole(r.bones, CLIPS.stand, 0.3 + t * 0.7, false, 1 - max(0, (t - 0.75) * 4)); const e = min(1, t / 0.35);
 for (const n of NAMES) { const b = r.bones[n], [, x, y, z] = BONES[n], q = b.quaternion.clone(); if (n === 'hips') b.position.lerpVectors(o[n].p, b.position.clone(), e); else b.position.set(x, y, z).lerp(o[n].p, 1 - e); b.quaternion.slerpQuaternions(o[n].q, q, e * e * (3 - 2 * e)); } };
/** the hat leaves the head: gives it back as a thing of its own */
export const loseHat = r => { if (r.bald) return null; r.bald = true; r.hat.updateWorldMatrix(true, false); const m = new T.Mesh(r.hat.geometry, faceM), p = V(), q = new T.Quaternion(), up = V(0, 0.7, 0), s = V(); r.hat.matrixWorld.decompose(p, q, s); m.castShadow = m.receiveShadow = true; const g = r.hat.geometry.userData.low ||= r.hat.geometry.clone().translate(0, -0.7, 0); m.geometry = g; m.scale.setScalar(CFG.Big * 1.08); r.hat.visible = r.hatShade.visible = false; return {m, p: p.add(up.applyQuaternion(q)), q}; };
/** an open mouth, or the normal smile again */
export const gasp = (r, on) => { r.face.geometry = on ? (gaspG ||= gasping()) : faceG; };
/** the eyes of somebody who was caught */
export const dizzy = r => { r.face.geometry = dizzyG; };
/** what one sees of it: 'robot', 'green', 'glass' with how clear (0 to 1), or 'none': only the shadow is left */
export const setLook = (r, look, clear = 1, face = look === 'green', tint = 0, rim = 0) => {
 r.rim.visible = look === 'glass' && rim > 0.004; r.rim.material.opacity = rim;
 r.mark.visible = r.edge.visible = look !== 'robot';
 r.skin.visible = look === 'glass' && tint > 0.004; r.skin.material.opacity = tint;
 r.robot.visible = look === 'robot'; r.hatShade.visible = look !== 'robot'; r.face.visible = r.hat.visible = !!face && look !== 'robot'; r.shade.visible = look !== 'robot'; r.ghost.visible = look === 'green' || (look === 'glass' && clear > 0.02);
 r.ghost.material = look === 'green' ? greenM : r.glass; r.ghost.castShadow = false; r.ghost.receiveShadow = look === 'green';
 if (r.bald) r.hat.visible = r.hatShade.visible = false;
 if (look === 'glass') { r.glass.ior = 1 + 0.3 * clear; r.glass.iridescence = clear; r.glass.specularIntensity = clear; r.glass.thickness = 1.5 * clear; r.glass.attenuationDistance = 9 / Math.max(0.05, clear); }
};
/** the robot in 17 pieces, one for each bone: they fly in while somebody changes. from and turn: where a piece comes from */
const ORDER = ['footR', 'footL', 'shinR', 'shinL', 'legR', 'legL', 'hips', 'spine', 'chest', 'armR', 'armL', 'foreR', 'foreL', 'handR', 'handL', 'neck', 'head'];
export const parts = (r, paint) => {
 if (!bits) { bits = {}; const g = robotG.index ? robotG.toNonIndexed() : robotG, b = makeBones(), A = ['position', 'normal', 'color'].filter(k => g.attributes[k]), si = g.attributes.skinIndex; bind(b);
  for (const n of NAMES) { const q = new T.BufferGeometry(), ix = []; for (let i = 0; i < si.count; i++) if (si.getX(i) === IX[n]) ix.push(i); for (const k of A) { const s = g.attributes[k], z = s.itemSize, o = new Float32Array(ix.length * z); ix.forEach((i, j) => { for (let c = 0; c < z; c++) o[j * z + c] = s.array[i * z + c]; }); q.setAttribute(k, new T.BufferAttribute(o, z)); } q.applyMatrix4(b[n].matrixWorld.clone().invert()); bits[n] = q; } }
 const R = k => (Math.random() - 0.5) * k; r.bits = ORDER.map(n => { const m = new T.Mesh(bits[n], paintM[paint] ||= coat(PAINTS[paint], 0.55)), w = Math.random() * 6.3; m.castShadow = true; m.visible = false; m.frustumCulled = false; r.bones[n].add(m); return {m, p: V(), from: V(cos(w) * 7, 2 + R(6), sin(w) * 7), turn: V(R(14), R(14), R(14))}; }); return r.bits;
};
export const dropParts = r => { for (const b of r.bits || []) b.m.removeFromParent(); r.bits = null; };
/** what the body does in the show, on top of the normal pose. t: seconds of the whole game, a: who */
export const ACTS = {
 wait: (b, t, a) => { b.head.rotation.y = sin(t * 3 + a.i * 2) * 0.6; b.armR.rotation.z += 0.1; },
 gulp: (b, t) => { const s = sin(t * 40) * 0.03; b.armR.rotation.set(2.5, 0, -0.25 + s); b.foreR.rotation.x = 1.5; b.armL.rotation.set(2.5, 0, 0.25 + s); b.foreL.rotation.x = 1.5; b.head.rotation.set(-0.1, s * 3, 0); },
 scared: (b, t, a) => { const s = sin(t * 34 + a.i) * 0.035; b.armR.rotation.set(1.9, 0, -0.35 + s); b.foreR.rotation.x = 1.9; b.armL.rotation.set(1.9, 0, 0.35 + s); b.foreL.rotation.x = 1.9; b.chest.rotation.x += 0.14; b.head.rotation.set(0.1, s * 2, 0); },
 fade: (b, t, a) => { const w = sin(t * 3 + a.i) * 0.2; b.armR.rotation.set(1.35, 0, 0.1); b.foreR.rotation.set(0.7, 0, 0); b.handR.rotation.y = w * 4; b.armL.rotation.set(1.35, 0, -0.1); b.foreL.rotation.set(0.7, 0, 0); b.handL.rotation.y = -w * 4; b.head.rotation.set(-0.35, w * 1.6, 0); },
 change: (b, t, a) => {
  const T0 = a.actT || 0, fly = min(1, max(0, T0 / 0.7)) * (1 - min(1, max(0, (T0 - 3.5) / 0.25))), j = sin(t * 47) * 0.07 * fly * min(1, T0 / 2);
  b.armR.rotation.set(mix(b.armR.rotation.x, 0, fly), 0, mix(b.armR.rotation.z, 1.35 + j, fly)); b.armL.rotation.set(mix(b.armL.rotation.x, 0, fly), 0, mix(b.armL.rotation.z, -1.35 + j, fly)); b.foreR.rotation.x = mix(b.foreR.rotation.x, 0.25 + j, fly); b.foreL.rotation.x = mix(b.foreL.rotation.x, 0.25 - j, fly);
  b.legR.rotation.x = mix(b.legR.rotation.x, 0.25 + j, fly); b.legL.rotation.x = mix(b.legL.rotation.x, -0.2 - j, fly); b.shinR.rotation.x = mix(b.shinR.rotation.x, -0.6, fly); b.shinL.rotation.x = mix(b.shinL.rotation.x, -0.35, fly); b.head.rotation.x = mix(b.head.rotation.x, 0.45, fly); b.chest.rotation.x = mix(b.chest.rotation.x, 0.22, fly);
  // down on one knee with a fist on the floor, then up and a look left and right, like a machine
  const k = T0 > 3.75 ? 1 - min(1, max(0, (T0 - 4.25) / 0.35)) : 0; if (k) { b.hips.position.y -= 1.05 * k; b.legR.rotation.x += 1.45 * k; b.shinR.rotation.x -= 1.5 * k; b.legL.rotation.x += 0.15 * k; b.shinL.rotation.x -= 1.45 * k; b.spine.rotation.x -= 0.45 * k; b.armR.rotation.x = mix(b.armR.rotation.x, 0.7, k); b.foreR.rotation.x = mix(b.foreR.rotation.x, 0.1, k); b.armL.rotation.set(mix(b.armL.rotation.x, -0.7, k), 0, mix(b.armL.rotation.z, -0.5, k)); b.head.rotation.x += 0.35 * k; }
  if (T0 > 4.7) b.head.rotation.y = T0 < 5.0 ? 0.6 : T0 < 5.3 ? -0.6 : 0;
 },
 party: (b, t, a, r) => {
  const q = t * 7.4 + a.i * 0.9, w = sin(q), hop = Math.abs(w), kind = a.i % 3; r.root.position.y += hop * (kind === 1 ? 0.35 : 0.9); b.hips.rotation.z = w * 0.16; b.chest.rotation.z = -w * 0.14; b.head.rotation.set(0.1, 0, w * 0.22);
  if (kind !== 1) { r.root.position.y -= hop * 0.9; whole(b, kind ? CLIPS.dance : CLIPS.cheer, kind ? t * 1.17 + a.i * 0.37 : t * 0.75 + a.i * 0.29, true); if (kind) r.root.rotation.y += sin(q * 0.25) * 0.9; return; }
  if (kind === 0) { b.armR.rotation.set(0, 0, 2.7 + w * 0.3); b.armL.rotation.set(0, 0, -2.7 + w * 0.3); b.foreR.rotation.x = b.foreL.rotation.x = 0.2; }
  else if (kind === 1) { const u = sin(q * 0.5); b.armR.rotation.set(1.3 + u, 0, 0.5); b.armL.rotation.set(1.3 - u, 0, -0.5); b.foreR.rotation.x = b.foreL.rotation.x = 1.5; b.hips.rotation.y = u * 0.7; }
  else { b.armR.rotation.set(2.8, 0, 0.2 + w * 0.4); b.foreR.rotation.x = 0.3; b.armL.rotation.set(0.3, 0, -0.9); b.foreL.rotation.x = 1.9; r.root.rotation.y += sin(q * 0.25) * 1.2; }
  b.legR.rotation.x += hop * 0.5; b.shinR.rotation.x -= hop * 0.9; b.legL.rotation.z = -hop * 0.22; b.legR.rotation.z = hop * 0.22;
 },
 robo: (b, t, a) => {
  const beat = t * 2.6 + a.i * 0.5, n = Math.floor(beat), f = min(1, (beat - n) * 4), s = k => { const v = i => [1, -1, 0.3, -0.6][(((i + k) % 4) + 4) % 4]; return mix(v(n - 1), v(n), f); };
  b.armR.rotation.set(1.5 * max(0, s(0)), 0, 0.35); b.foreR.rotation.x = 1.57 + 0.5 * s(2); b.armL.rotation.set(1.5 * max(0, -s(0)), 0, -0.35); b.foreL.rotation.x = 1.57 - 0.5 * s(2); b.chest.rotation.set(0, s(1) * 0.45, 0); b.hips.rotation.z = s(3) * 0.08; b.head.rotation.set(0.05, -s(1) * 0.9, 0); b.hips.position.y -= 0.12 * Math.abs(sin(beat * PI)); b.legR.rotation.z = 0.1; b.legL.rotation.z = -0.1;
  if (n % 8 > 5) { b.spine.rotation.x = -0.75; b.armR.rotation.set(0.9, 0, -0.35); b.foreR.rotation.x = 1.7; b.armL.rotation.set(-0.5, 0, -0.3); b.head.rotation.set(-0.2, 0, 0); } // a bow, as a butler should
 },
 sad: (b, t, a) => { const s = sin(t * 1.6 + a.i); b.spine.rotation.x -= 0.28; b.neck.rotation.x = -0.3; b.head.rotation.set(-0.45, s * 0.25, 0); b.armR.rotation.set(0.35 + s * 0.05, 0, 0.08); b.armL.rotation.set(0.35 - s * 0.05, 0, -0.08); b.foreR.rotation.x = b.foreL.rotation.x = 0.1; }
};
export const dispose = r => { dropParts(r); r.skin.material.dispose(); r.rim.material.dispose(); r.mark.material.dispose(); r.edge.material.dispose(); scene.remove(r.root); r.glass.dispose(); r.ghost.skeleton.dispose(); };
const {sin, cos, acos, atan2, asin, hypot, max, min} = Math, mix = (a, b, k) => a + (b - a) * k;
const two = (a, b, l) => { l = min(l, a + b - 0.002); l = max(l, 0.5); return [acos((a * a + l * l - b * b) / (2 * a * l)), acos((b * b + l * l - a * a) / (2 * b * l)), l]; };
/** a leg that puts its foot at x,y,z, seen from the hip joint */
const tv = V(), iq = new T.Quaternion(), cq = new T.Quaternion(), cp = V(), ft = [0, 0, 0, 0], UPPER = ['spine', 'chest', 'neck', 'head'], ARMS = ['armR', 'foreR', 'handR', 'armL', 'foreL', 'handL'];
/** a whole body from a recorded movement */
const whole = (b, c, u, loop, w = 1) => { for (const n of NAMES) b[n].quaternion.slerp(turn(c, n, u, loop, cq), w); b.hips.position.lerp(hipsAt(c, u, loop, cp), w); };
const leg = (b, s, X, Y, Z, toe) => {
 // the hips turn and tip, the foot must not: the place is meant in the frame of the whole body
 const L0 = b['leg' + s].position; iq.copy(b.hips.quaternion).invert(); tv.set(X + L0.x, Y + L0.y, Z).applyQuaternion(iq).sub(L0); const {x, y, z} = tv;
 const l = hypot(x, y, z), [p, q] = two(TH, SH, l), th = atan2(-z, -y) + p, L = b['leg' + s], S = b['shin' + s];
 L.rotation.set(th, 0, asin(max(-0.9, min(0.9, x / l)))); S.rotation.set(-(p + q), 0, 0); b['foot' + s].rotation.set(-(th - p - q) + toe - b.hips.rotation.x, 0, 0);
};
/**
 * One pose. s: {speed, fx, fz: way of walking seen from the body, phase, duck 0-1, air 0-1, gun 0-1, pitch, pull 0-1, kick, still: seconds}
 * phase goes from 0 to 1 over two steps; a foot lands at 0 (right) and at 0.5 (left)
 */
export const pose = (r, s, t) => {
 const b = r.bones, sp = s.speed, run = min(1, max(0, (sp - 9) / 12)), go = min(1, sp / 4), duck = s.duck;
 const stride = strideOf(sp), hold = min(0.6, 2.4 / stride), S = stride * hold;
 const bob = go * (0.05 + 0.09 * run) * sin(s.phase * 4 * PI - 0.6), hipY = HIP - 0.1 - go * 0.14 - run * 0.24 - duck * 1.18 + bob + 0.012 * sin(t * 1.7) * (1 - go);
 b.hips.position.set(0, hipY, duck * 0.25); b.hips.rotation.set(-0.06 * run - duck * 0.25, cos(s.phase * 2 * PI) * 0.16 * go, 0, 'YXZ');
 // running forward: the recorded run, as far as nothing else is going on
 const rec = min(1, max(0, (sp - 9) / 4)) * max(0, min(1, (-s.fz - 0.5) * 2.5)) * (1 - duck) * (1 - s.air), fast = CLIPS[sp > 18.5 ? 'sprint' : 'jog'], u0 = s.phase + fast.off;
 if (rec) { hipsAt(fast, u0, true, cp); cp.y += fast.down; b.hips.position.lerp(cp, rec); b.hips.quaternion.slerp(turn(fast, 'hips', u0, true, cq), rec); }
 const hy = b.hips.position.y;
 for (const [k, side] of [[0, 'R'], [0.5, 'L']]) {
  const q = (((s.phase + k) % 1) + 1) % 1; let u, lift = 0, toe = 0;
  if (q < hold) { u = 0.5 - q / hold; toe = u < -0.2 ? (-0.2 - u) * -1.6 : 0; }
  else { const w = (q - hold) / (1 - hold), e = w * w * (3 - 2 * w); u = -0.5 + e; lift = sin(w * PI) * (0.35 + 0.85 * run) * (1 - duck * 0.4); toe = -0.5 * (1 - w) * run + 0.25 * w; }
  const sx = side === 'R' ? 1 : -1, along = u * S * go; let x = sx * (0.04 + duck * 0.2) + along * s.fx, z = along * s.fz * 1 - duck * 0.25 + (1 - go) * sx * 0.12 + s.air * (sx > 0 ? -0.7 : 0.5), y = -(hy - 0.12 - 0.17) + lift * go + s.air * (sx > 0 ? 0.9 : 0.35);
  toe = toe * go - s.air * 0.4;
  // seen from the hip joint, stretched to the way it really makes
  if (rec) { foot(fast, side, s.phase, ft); const f = stride / fast.way, L = BONES['leg' + side], h = b.hips.position; x = mix(x, ft[0] - h.x - L[1], rec); y = mix(y, ft[1] - h.y - L[2], rec); z = mix(z, ft[2] * f - h.z, rec); toe = mix(toe, ft[3], rec); }
  leg(b, side, x, y, z, toe);
 }
 const sway = cos(s.phase * 2 * PI);
 b.spine.rotation.set(-0.08 - run * 0.2 - duck * 0.5, -sway * 0.12 * go, 0); b.chest.rotation.set(-0.04 - run * 0.08 - duck * 0.28 + s.kick * 0.2, -sway * 0.2 * go, 0);
 const back = 0.18 + run * 0.34 + duck * 1.03; b.neck.rotation.set(back * 0.45, 0, 0); b.head.rotation.set(back * 0.5 + s.pitch * 0.7 * s.gun, sin(t * 0.6 + r.root.id) * 0.25 * (1 - go) * (1 - s.gun), 0);
 for (const [sx, side] of [[1, 'R'], [-1, 'L']]) {
  const sw = -sway * sx * go, A = b['arm' + side], F = b['fore' + side];
  let ax = sw * (0.45 + run * 0.65) + duck * 0.75 + 0.05, az = sx * (0.16 + run * 0.12 + duck * 0.12), ay = 0, fx = 0.3 + run * 1.25 + duck * 0.65 + max(0, sw) * 0.4 + s.air * 0.4;
  if (side === 'R' && s.pull) { ax = mix(ax, 2.2 - s.pull * 0.9, min(1, s.pull * 6)); fx = mix(fx, 0.5, min(1, s.pull * 6)); }
  if (s.gun) { const p = s.pitch + back + 0.02 - s.kick * 0.25; ax = mix(ax, side === 'R' ? 0.62 + p : 1.12 + p, s.gun); az = mix(az, side === 'R' ? 0.2 : 0.42, s.gun); fx = mix(fx, side === 'R' ? 1.32 : 0.55, s.gun); }
  A.rotation.set(ax, ay, az); F.rotation.set(fx, 0, 0); b['hand' + side].rotation.set(0.1, 0, 0);
 }
 if (rec) { for (const n of UPPER) b[n].quaternion.slerp(turn(fast, n, u0, true, cq), rec * (1 - s.gun * 0.75)); if (s.gun < 1) for (const n of ARMS) b[n].quaternion.slerp(turn(fast, n, u0, true, cq), rec * (1 - s.gun) * (n.endsWith('R') ? 1 - min(1, s.pull * 6) : 1)); }
};
/** studs for two steps at this speed */
export const strideOf = v => 2.6 + v * 0.36 + 5.6 * min(1, max(0, (v - 9) / 5));
const at = V();
/** the hands go to the gun: gun is a group in r.root, grip and fore are places on it */
export const handsOn = (r, gun, grip, fore) => {
 r.root.updateMatrixWorld(true);
 for (const [side, g] of [['R', grip], ['L', fore]]) {
  gun.localToWorld(at.copy(g)); r.bones.chest.worldToLocal(at); at.sub(r.bones['arm' + side].position);
  const l0 = at.length(), a = 1.12, b = 1.2, l = min(l0, a + b - 0.01), p = acos(max(-1, min(1, (a * a + l * l - b * b) / (2 * a * l)))), q = acos(max(-1, min(1, (b * b + l * l - a * a) / (2 * b * l)))), th = atan2(-at.z, -at.y) - p;
  r.bones['arm' + side].rotation.set(th, 0, asin(max(-0.95, min(0.95, at.x / l0)))); r.bones['fore' + side].rotation.set(p + q, 0, 0);
 }
};
