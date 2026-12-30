// Two bodies on one skeleton: the smooth invisible one and the robot. Facing -z, +x is the right hand. In studs, 5.7 tall.
import {T, scene} from './world.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TH = 1.42, SH = 1.38, HIP = 2.98;
// name: [parent, x, y, z]
export const BONES = {
 hips: [null, 0, HIP, 0], spine: ['hips', 0, 0.35, 0], chest: ['spine', 0, 0.62, 0], neck: ['chest', 0, 0.82, 0], head: ['neck', 0, 0.28, 0],
 armR: ['chest', 0.62, 0.62, 0], foreR: ['armR', 0, -1.12, 0], handR: ['foreR', 0, -1.02, 0], armL: ['chest', -0.62, 0.62, 0], foreL: ['armL', 0, -1.12, 0], handL: ['foreL', 0, -1.02, 0],
 legR: ['hips', 0.32, -0.12, 0], shinR: ['legR', 0, -TH, 0], footR: ['shinR', 0, -SH, 0], legL: ['hips', -0.32, -0.12, 0], shinL: ['legL', 0, -TH, 0], footL: ['shinL', 0, -SH, 0]
};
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
 cap('hips', at('hips', -0.2, -0.05), at('hips', 0.2, -0.05), 0.43, 0.43, 0.86); cap('hips', at('hips', -0.24, -0.16, 0.14), at('hips', 0.24, -0.16, 0.14), 0.3, 0.3);
 cap('spine', at('spine', 0, -0.1), at('spine', 0, 0.5), 0.4, 0.42, 0.78); cap('chest', at('chest', -0.22, 0.3), at('chest', 0.22, 0.3), 0.47, 0.47, 0.78); cap('chest', at('chest', -0.4, 0.62), at('chest', 0.4, 0.62), 0.25, 0.25);
 cap('neck', at('neck', 0, -0.15), at('neck', 0, 0.3), 0.2, 0.18); cap('head', at('head', 0, 0.42, 0.03), at('head', 0, 0.42, 0.03), 0.43, 0.43, 1.05); cap('head', at('head', 0, 0.14, -0.1), at('head', 0, 0.2, -0.08), 0.27, 0.32);
 for (const s of ['R', 'L']) {
  cap('arm' + s, at('arm' + s, 0, -0.04), at('arm' + s, 0, -1.05), 0.235, 0.165); cap('fore' + s, at('fore' + s, 0, 0), at('fore' + s, 0, -0.98), 0.18, 0.115);
  cap('hand' + s, at('hand' + s, 0, -0.05), at('hand' + s, 0, -0.3), 0.13, 0.12, 1); for (const z of [-0.12, -0.04, 0.05, 0.12]) cap('hand' + s, at('hand' + s, 0, -0.32, z), at('hand' + s, 0, -0.58 + Math.abs(z) * 0.6, z * 1.2), 0.05, 0.035); cap('hand' + s, at('hand' + s, 0, -0.1, -0.12), at('hand' + s, 0, -0.32, -0.24), 0.055, 0.04);
  cap('leg' + s, at('leg' + s, 0, 0), at('leg' + s, 0, -TH + 0.05), 0.36, 0.21); cap('shin' + s, at('shin' + s, 0, 0), at('shin' + s, 0, -SH + 0.1), 0.215, 0.13); cap('shin' + s, at('shin' + s, 0, -0.35, 0.07), at('shin' + s, 0, -0.55, 0.06), 0.18, 0.16);
  cap('foot' + s, at('foot' + s, 0, -0.02, 0.1), at('foot' + s, 0, -0.1, -0.42), 0.15, 0.11);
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
// ---- the robot: rods, rings and plates, each fixed to one bone
const Y = 0xd79a12, K = 0x17181a, G = 0x4a4c50;
const robotOf = () => {
 const b = makeBones(); bind(b);
 const L = [], put = (n, f, x, y, z, w, h, d, c, rx = 0, rz = 0) => {
  let g = f === 'cyl' ? new T.CylinderGeometry(0.5, 0.5, 1, 14) : f === 'ball' ? new T.SphereGeometry(0.5, 14, 10) : new T.BoxGeometry(1, 1, 1, 1, 1, 1);
  g.scale(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z).applyMatrix4(b[n].matrixWorld); g = g.toNonIndexed();
  const m = g.attributes.position.count, col = new Float32Array(m * 3), k = new T.Color(c); if (c === 0xff2010) k.multiplyScalar(9);
  for (let i = 0; i < m; i++) k.toArray(col, i * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.deleteAttribute('uv');
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(Array.from({length: m * 4}, (_, i) => (i % 4 ? 0 : IX[n])), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(Array.from({length: m * 4}, (_, i) => (i % 4 ? 0 : 1)), 4)); L.push(g);
 }, S = Math.PI / 2;
 put('hips', 'cyl', 0, -0.1, 0, 0.42, 1, 0.42, K, 0, S); put('hips', 'box', 0, 0.02, 0, 0.62, 0.4, 0.5, Y); put('hips', 'box', 0, -0.25, -0.05, 0.3, 0.3, 0.36, K);
 for (let i = 0; i < 4; i++) put('spine', 'cyl', 0, -0.05 + i * 0.18, 0, 0.36 - (i % 2) * 0.12, 0.13, 0.36 - (i % 2) * 0.12, i % 2 ? G : K); for (const s of [-1, 1]) put('spine', 'cyl', s * 0.24, 0.25, 0.05, 0.08, 0.8, 0.08, G);
 put('chest', 'box', 0, 0.32, 0, 1, 0.62, 0.58, Y); put('chest', 'box', 0, 0.02, 0, 0.66, 0.22, 0.5, K); put('chest', 'box', 0, 0.34, -0.31, 0.62, 0.34, 0.08, K); put('chest', 'cyl', 0, 0.34, -0.36, 0.2, 0.08, 0.2, G, S); put('chest', 'box', 0, 0.34, 0.36, 0.66, 0.5, 0.24, K); put('chest', 'cyl', 0, 0.64, 0, 0.3, 1.2, 0.3, K, 0, S);
 for (const s of [-1, 1]) put('chest', 'cyl', s * 0.2, 0.36, 0.5, 0.16, 0.62, 0.16, Y);
 put('neck', 'cyl', 0, 0.06, 0, 0.18, 0.5, 0.18, G); put('head', 'ball', 0, 0.36, 0.02, 0.72, 0.86, 0.78, Y); put('head', 'box', 0, 0.36, -0.25, 0.56, 0.36, 0.28, K); put('head', 'cyl', 0, 0.42, -0.4, 0.24, 0.1, 0.24, 0xff2010, S); put('head', 'cyl', 0, 0.42, -0.36, 0.34, 0.1, 0.34, G, S); put('head', 'box', 0, 0.06, -0.12, 0.42, 0.2, 0.46, Y); for (const s of [-1, 1]) { put('head', 'cyl', s * 0.37, 0.36, 0.02, 0.3, 0.12, 0.3, K, 0, S); put('head', 'cyl', s * 0.42, 0.74, 0.08, 0.04, 0.6, 0.04, G); }
 for (const s of ['R', 'L']) {
  put('arm' + s, 'cyl', 0, 0, 0, 0.46, 0.4, 0.46, Y, 0, S); put('arm' + s, 'cyl', 0, 0, 0, 0.26, 0.5, 0.26, K, 0, S); put('arm' + s, 'cyl', 0, -0.55, 0, 0.17, 1, 0.17, K); put('arm' + s, 'box', 0, -0.56, 0.02, 0.26, 0.5, 0.26, Y);
  put('fore' + s, 'cyl', 0, 0, 0, 0.34, 0.32, 0.34, Y, 0, S); put('fore' + s, 'cyl', 0, 0, 0, 0.18, 0.38, 0.18, K, 0, S); for (const z of [-0.08, 0.08]) put('fore' + s, 'cyl', 0, -0.5, z, 0.09, 0.95, 0.09, G); put('fore' + s, 'box', 0, -0.62, 0, 0.24, 0.46, 0.3, Y);
  put('hand' + s, 'box', 0, -0.12, 0, 0.16, 0.26, 0.28, K); for (const z of [-0.1, 0, 0.1]) put('hand' + s, 'box', 0, -0.36, z, 0.07, 0.28, 0.07, G); put('hand' + s, 'box', 0, -0.2, -0.19, 0.07, 0.24, 0.07, G, 0.5);
  put('leg' + s, 'cyl', 0, 0, 0, 0.44, 0.34, 0.44, Y, 0, S); put('leg' + s, 'cyl', 0, -0.7, 0, 0.2, 1.2, 0.2, K); put('leg' + s, 'box', 0, -0.68, -0.02, 0.32, 0.8, 0.34, Y); put('leg' + s, 'cyl', 0, -0.7, 0.2, 0.09, 1, 0.09, G);
  put('shin' + s, 'cyl', 0, 0, 0, 0.36, 0.36, 0.36, Y, 0, S); put('shin' + s, 'cyl', 0, 0, 0, 0.2, 0.42, 0.2, K, 0, S); put('shin' + s, 'cyl', 0, -0.68, 0, 0.15, 1.2, 0.15, K); put('shin' + s, 'box', 0, -0.72, -0.05, 0.26, 0.74, 0.24, Y);
  put('foot' + s, 'cyl', 0, 0, 0, 0.26, 0.3, 0.26, K, 0, S); put('foot' + s, 'box', 0, -0.13, -0.18, 0.32, 0.12, 0.8, Y); put('foot' + s, 'box', 0, -0.18, -0.18, 0.36, 0.06, 0.86, K);
 }
 return mergeGeometries(L);
};
let ghostG, robotG;
const robotM = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.42, metalness: 0.25}),
 shadowM = new T.MeshBasicMaterial({colorWrite: false, depthWrite: false});
export const glassM = () => new T.MeshPhysicalMaterial({color: 0xffffff, transmission: 1, ior: 1.3, thickness: 1.5, roughness: 0.02, metalness: 0, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [180, 520], specularIntensity: 1, envMapIntensity: 0, attenuationColor: 0xc8e8ff, attenuationDistance: 9});
const greenM = new T.MeshStandardMaterial({color: 0x18b82c, emissive: 0x0a5a12, emissiveIntensity: 0.7, roughness: 0.5});
export const makeRig = () => {
 ghostG ||= skinOf(); robotG ||= robotOf();
 const root = new T.Group(), bones = makeBones(), list = NAMES.map(n => bones[n]);
 root.add(bones.hips); bind(bones); root.updateMatrixWorld(true);
 const sk = new T.Skeleton(list), r = {root, bones, glass: glassM(), look: ''};
 const mesh = (g, m) => { const o = new T.SkinnedMesh(g, m); root.add(o); o.bind(sk, new T.Matrix4()); o.frustumCulled = false; return o; };
 r.ghost = mesh(ghostG, r.glass); r.shade = mesh(ghostG, shadowM); r.shade.castShadow = true; r.shade.renderOrder = -1; r.robot = mesh(robotG, robotM); r.robot.castShadow = r.robot.receiveShadow = true;
 for (const s of ['R', 'L']) bones['arm' + s].rotation.z = bones['leg' + s].rotation.z = 0;
 scene.add(root);
 return r;
};
/** what one sees of it: 'robot', 'green', 'glass' with how clear (0 to 1), or 'none': only the shadow is left */
export const setLook = (r, look, clear = 1) => {
 r.robot.visible = look === 'robot'; r.shade.visible = look !== 'robot'; r.ghost.visible = look === 'green' || (look === 'glass' && clear > 0.02);
 r.ghost.material = look === 'green' ? greenM : r.glass; r.ghost.castShadow = false; r.ghost.receiveShadow = look === 'green';
 if (look === 'glass') { r.glass.ior = 1 + 0.3 * clear; r.glass.iridescence = clear; r.glass.specularIntensity = clear; r.glass.thickness = 1.5 * clear; r.glass.attenuationDistance = 9 / Math.max(0.05, clear); }
};
export const dispose = r => { scene.remove(r.root); r.glass.dispose(); r.ghost.skeleton.dispose(); };
const {sin, cos, acos, atan2, asin, hypot, max, min, PI} = Math, mix = (a, b, k) => a + (b - a) * k;
const two = (a, b, l) => { l = min(l, a + b - 0.002); l = max(l, 0.5); return [acos((a * a + l * l - b * b) / (2 * a * l)), acos((b * b + l * l - a * a) / (2 * b * l)), l]; };
/** a leg that puts its foot at x,y,z, seen from the hip joint */
const tv = V(), iq = new T.Quaternion();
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
 for (const [k, side] of [[0, 'R'], [0.5, 'L']]) {
  const q = (((s.phase + k) % 1) + 1) % 1; let u, lift = 0, toe = 0;
  if (q < hold) { u = 0.5 - q / hold; toe = u < -0.2 ? (-0.2 - u) * -1.6 : 0; }
  else { const w = (q - hold) / (1 - hold), e = w * w * (3 - 2 * w); u = -0.5 + e; lift = sin(w * PI) * (0.35 + 0.85 * run) * (1 - duck * 0.4); toe = -0.5 * (1 - w) * run + 0.25 * w; }
  const sx = side === 'R' ? 1 : -1, along = u * S * go, x = sx * (0.04 + duck * 0.2) + along * s.fx, z = along * s.fz * 1 - duck * 0.25 + (1 - go) * sx * 0.12 + s.air * (sx > 0 ? -0.7 : 0.5), y = -(hipY - 0.12 - 0.17) + lift * go + s.air * (sx > 0 ? 0.9 : 0.35);
  leg(b, side, x, y, z, toe * go - s.air * 0.4);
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
};
/** studs for two steps at this speed */
export const strideOf = v => 2.6 + v * 0.36;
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
