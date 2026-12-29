// Real hands for our own people. Reads one glTF file, cuts the right hand out of it, fits it to the bones of src/fingers.js and writes assets/hands.bin
//   "Modular Character Outfits - Fantasy", Standard, by Quaternius (CC0 1.0, see License_Standard.txt there), found in
//   github.com/Mesh2Motion/mesh2motion-assets, folder CC0-packs/Quaternius (made with 5f5b234 of 24 Nov 2026)
//   node tools/hands.mjs "<that folder>/Modular Character Outfits - Fantasy[Standard]/Exports/glTF (Godot-Unreal)/Outfits/Male_Ranger.gltf" [out.json]
// Only the shape of one hand is taken, none of the pictures. The file is data: nothing in that folder is ever run.
import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, basename} from 'node:path';
import * as V from 'three';
import {FN, WRIST, SLEEVE, KNUCKLE, BONE, THICK, THUMB, BIND, frames} from '../src/fingers.js';
const [FILE, JOUT] = process.argv.slice(2);
if (!FILE) throw Error('Where is Male_Ranger.gltf?');
const v3 = (x = 0, y = 0, z = 0) => new V.Vector3(x, y, z),
 {min, max, abs, hypot} = Math,
 clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
 lerp = (a, b, t) => a + (b - a) * t;
// ---------------------------------------------------------------- reading
const J = JSON.parse(readFileSync(FILE, 'utf8')),
 BIN = J.buffers.map(b => readFileSync(join(dirname(FILE), basename(b.uri)))),
 CT = {5121: ['getUint8', 1, 255], 5123: ['getUint16', 2, 65535], 5125: ['getUint32', 4, 1], 5126: ['getFloat32', 4, 1]},
 NC = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16};
function acc(i) {
 const a = J.accessors[i],
  [get, k, top] = CT[a.componentType],
  c = NC[a.type],
  w = J.bufferViews[a.bufferView],
  st = w.byteStride || k * c,
  b = BIN[w.buffer],
  dv = new DataView(b.buffer, b.byteOffset, b.byteLength),
  o = new Float64Array(a.count * c);
 for (let r = 0; r < a.count; r++)
  for (let q = 0; q < c; q++) o[r * c + q] = dv[get]((w.byteOffset || 0) + (a.byteOffset || 0) + r * st + q * k, true) / (a.normalized ? top : 1);
 return o;
}
const NODE = J.nodes.map(n => {
 const o = new V.Object3D();
 if (n.translation) o.position.fromArray(n.translation);
 if (n.rotation) o.quaternion.fromArray(n.rotation);
 if (n.scale) o.scale.fromArray(n.scale);
 return o;
});
J.nodes.forEach((n, i) => (n.children || []).forEach(c => NODE[i].add(NODE[c])));
NODE.forEach(o => o.updateWorldMatrix(true, false));
const JO = J.skins[0].joints,
 NAME = JO.map(j => J.nodes[j].name),
 raw = n => v3().setFromMatrixPosition(NODE[JO[NAME.indexOf(n + '_r')]].matrixWorld),
 O = raw('hand'),
 // theirs: a T with the palm down. Ours: back of the hand +x, thumb +y, fingers -z, from the wrist
 turn = p => v3(p.y - O.y, p.z - O.z, p.x - O.x),
 at = n => turn(raw(n));
// ---------------------------------------------------------------- the hand: glove and fingers, bones counted as ours
const FING = ['index', 'middle', 'ring', 'pinky', 'thumb'],
 OURS = {lowerarm: 0, hand: 1};
FING.forEach((f, i) => [1, 2, 3].forEach(j => (OURS[`${f}_0${j}`] = 2 + i * 3 + j - 1)));
FING.forEach((f, i) => (OURS[`${f}_04_leaf`] = 4 + i * 3));
const bone = NAME.map(n => (n.endsWith('_r') ? (OURS[n.slice(0, -2)] ?? -1) : -1));
/** points {p, uv, w: Float64Array(17), mat} and triangles */
const PT = [],
 TR = [];
for (const m of J.meshes)
 for (const g of m.primitives) {
  const mat = J.materials[g.material].name;
  if (m.name !== 'Male_Ranger_Arms') continue;
  const P = acc(g.attributes.POSITION),
   U = acc(g.attributes.TEXCOORD_0),
   JN = acc(g.attributes.JOINTS_0),
   W = acc(g.attributes.WEIGHTS_0),
   I = acc(g.indices),
   n = P.length / 3,
   id = Array(n).fill(-1);
  const w = Array.from({length: n}, (_, i) => {
   const q = new Float64Array(FN);
   let s = 0;
   for (let k = 0; k < 4; k++) {
    const b = bone[JN[i * 4 + k]];
    if (b >= 0) ((q[b] += W[i * 4 + k]), (s += W[i * 4 + k]));
   }
   return s > 0.98 ? q.map(x => x / s) : null;
  });
  // the piece of the shirt on the forearm hangs on lowerarm alone: only what belongs to a piece with fingers on it
  const par = Array.from({length: n}, (_, i) => i),
   f = a => {
    while (par[a] !== a) a = par[a] = par[par[a]];
    return a;
   };
  for (let t = 0; t < I.length; t += 3) ((par[f(I[t])] = f(I[t + 1])), (par[f(I[t + 1])] = f(I[t + 2])));
  const good = new Set();
  for (let i = 0; i < n; i++) if (w[i] && w[i].slice(2).some(x => x > 0.5)) good.add(f(i));
  for (let t = 0; t < I.length; t += 3) {
   if (!good.has(f(I[t]))) continue;
   TR.push(
    [0, 1, 2].map(k => {
     const i = I[t + k];
     if (id[i] < 0) {
      id[i] = PT.length;
      PT.push({
       p: turn(v3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])),
       uv: [U[i * 2], U[i * 2 + 1]],
       w: w[i],
       mat: /Ranger/.test(mat) ? 1 : 0,
       isl: f(i) + (/Ranger/.test(mat) ? 1e5 : 0)
      });
     }
     return id[i];
    })
   );
  }
 }
// ---------------------------------------------------------------- fitting: every bone of theirs lies on ours, thickness and length as ours
const F = frames(
  BIND,
  Array.from({length: FN}, () => new V.Matrix4())
 ),
 SIDE = 0.87, // their hand is that much wider than ours
 A = []; // for every bone: from their hand to ours
const basis = (x, z) => {
 z = z.clone().normalize();
 x = x.clone();
 x.addScaledVector(z, -x.dot(z)).normalize();
 return new V.Matrix4().makeBasis(x, v3().crossVectors(z, x), z);
};
FING.forEach((f, i) => {
 const q = [1, 2, 3].map(j => at(`${f}_0${j}`)),
  own = i < 4 ? BONE[i] : THUMB.len,
  d = at(`${f}_04_leaf`).sub(q[0]).normalize(),
  // the back of the finger. The thumb is turned: seen from its own bones
  up = i < 4 ? v3(1, 0, 0) : v3(0.208, 0.908, 0.364),
  B = basis(up, d.clone().negate()),
  Bi = B.clone().invert();
 // how far the tip really is, and where the middle of the finger lies at each joint
 const loc = PT.filter(o => o.w[2 + i * 3] + o.w[3 + i * 3] + o.w[4 + i * 3] > 0.5).map(o => o.p.clone().sub(q[0]).applyMatrix4(Bi)),
  tip = -min(...loc.map(l => l.z)),
  jz = [0, q[1].distanceTo(q[0]), q[2].distanceTo(q[0]), tip],
  mid = jz.map((z, j) => {
   const near = loc.filter(l => abs(-l.z - (j === 3 ? z - 0.008 : z)) < 0.007),
    a = near.map(l => l.x),
    b = near.map(l => l.y);
   return j ? [(max(...a) + min(...a)) / 2, (max(...b) + min(...b)) / 2] : [0, 0];
  });
 if (i < 4) mid[0] = [mid[1][0] * 0.4, mid[1][1] * 0.4];
 else mid[0] = [0, 0];
 const L = [own[0], own[1], own[2]];
 console.log(
  f.padEnd(7),
  'theirs',
  jz.map(z => (z * 1000).toFixed(1)).join(' '),
  ' ours',
  L.map(l => (l * 1000).toFixed(1)).join(' '),
  ' middle',
  mid.map(m => m.map(x => (x * 1000).toFixed(1)).join('/')).join(' ')
 );
 for (let j = 0; j < 3; j++) {
  const len = jz[j + 1] - jz[j],
   sl = L[j] / len,
   m0 = mid[j],
   m1 = j < 2 ? mid[j + 1] : mid[2],
   // shear: the middle line of theirs becomes the straight bone of ours
   S = new V.Matrix4().set(
    SIDE,
    0,
    (SIDE * (m1[0] - m0[0])) / len,
    -SIDE * m0[0],
    0,
    SIDE,
    (SIDE * (m1[1] - m0[1])) / len,
    -SIDE * m0[1],
    0,
    0,
    sl,
    0,
    0,
    0,
    0,
    1
   ),
   T = new V.Matrix4().makeTranslation(-q[0].x, -q[0].y, -q[0].z),
   Z = new V.Matrix4().makeTranslation(0, 0, jz[j]);
  // S works from the joint on: z = 0 there
  A[2 + i * 3 + j] = F[2 + i * 3 + j].clone().multiply(S).multiply(Z).multiply(Bi).multiply(T);
 }
});
// the palm: wrist, four knuckles and the root of the thumb on ours, each with a point above its back. Least squares, the rest is spread
{
 const src = [],
  dst = [],
  W_ = v3(...WRIST),
  kn = [0, 1, 2, 3].map(i => v3(...KNUCKLE[i])),
  up = v3().crossVectors(kn[0].clone().sub(kn[3]), kn[1].clone().sub(W_)).normalize().negate();
 if (up.x < 0) up.negate();
 const add = (a, b, w = 1) => {
  src.push([a, w], [a.clone().add(v3(0.015, 0, 0)), w]);
  dst.push(b, b.clone().addScaledVector(up, 0.015 * SIDE));
 };
 add(v3(), W_, 1);
 FING.slice(0, 4).forEach((f, i) => add(at(f + '_01'), kn[i]));
 add(at('thumb_01'), v3(...THUMB.root), 0.6);
 // 4 numbers a row: solve (S'S) x = S'd
 const N = Array.from({length: 4}, () => Array(4).fill(0)),
  R = Array.from({length: 4}, () => Array(3).fill(0));
 src.forEach(([a, w], k) => {
  const r = [a.x, a.y, a.z, 1],
   d = [dst[k].x, dst[k].y, dst[k].z];
  for (let i = 0; i < 4; i++) {
   for (let j = 0; j < 4; j++) N[i][j] += w * r[i] * r[j];
   for (let j = 0; j < 3; j++) R[i][j] += w * r[i] * d[j];
  }
 });
 const M = new V.Matrix4().set(...N.flat()).invert().elements,
  X = [0, 1, 2].map(j => [0, 1, 2, 3].map(i => [0, 1, 2, 3].reduce((s, k) => s + M[k * 4 + i] * R[k][j], 0)));
 A[1] = new V.Matrix4().set(...X[0], ...X[1], ...X[2], 0, 0, 0, 1);
 const err = src.map(([a], k) => (a.clone().applyMatrix4(A[1]).distanceTo(dst[k]) * 1000).toFixed(1));
 console.log('palm: rest in mm', err.join(' '));
 // the forearm goes on along our sleeve
 const to = v3(SLEEVE[0] - WRIST[0], SLEEVE[1] - WRIST[1], SLEEVE[2] - WRIST[2]).normalize();
 A[0] = basis(v3(1, 0, 0), to);
 A[0].scale(v3(SIDE, SIDE, SIDE));
 A[0].setPosition(W_);
}
// ---------------------------------------------------------------- a second place for every point: the hand lying flat, straight fingers, real lengths. All seams are drawn there
const PALM = v3(SIDE, 0.8, 0.95),
 KN = FING.map(f => at(f + '_01').multiply(PALM)),
 TB = basis(v3(0.208, 0.908, 0.364), at('thumb_04_leaf').sub(at('thumb_01')).negate()),
 LEN = [...BONE, THUMB.len].map(l => [l[0], l[0] + l[1], l[0] + l[1] + l[2]]);
for (const o of PT) {
 const q = v3(),
  s = v3(),
  t = v3();
 o.w.forEach((w, k) => {
  if (!w) return;
  q.addScaledVector(t.copy(o.p).applyMatrix4(A[k]), w);
  if (k < 2) s.addScaledVector(t.copy(o.p).multiply(k ? PALM : v3(SIDE, SIDE, SIDE)), w);
  else {
   const i = ((k - 2) / 3) | 0,
    j = (k - 2) % 3;
   t.copy(o.p).applyMatrix4(A[k]).applyMatrix4(F[k].clone().invert());
   t.z -= j ? LEN[i][j - 1] : 0;
   if (i === 4) t.applyMatrix4(TB);
   s.addScaledVector(t.add(KN[i]), w);
  }
 });
 o.q = q;
 o.s = s;
}
// ---------------------------------------------------------------- normals: smooth inside glove and skin, a hard edge between the two
const same = (o, c = 'q') => o.mat + ':' + [o[c].x, o[c].y, o[c].z].map(x => Math.round(x * 2e5)).join(',');
export function normals(PT, TR, c = 'q', n = 'n') {
 const N = new Map();
 for (const [a, b, d] of TR) {
  const m = v3().crossVectors(PT[b][c].clone().sub(PT[a][c]), PT[d][c].clone().sub(PT[a][c]));
  for (const k of [a, b, d]) {
   const q = same(PT[k], c);
   if (!N.has(q)) N.set(q, v3());
   N.get(q).add(m);
  }
 }
 for (const o of PT) o[n] = N.get(same(o, c)).clone().normalize();
}
normals(PT, TR);
normals(PT, TR, 's', 'sn');
// ---------------------------------------------------------------- the glove has a thickness: its edges stand off the skin and are turned in
/** open edges as closed rows of points, in order */
function edges(mat) {
 const id = new Map(),
  of = PT.map(o => {
   const k = same(o);
   if (!id.has(k)) id.set(k, PT.indexOf(o));
   return id.get(k);
  }),
  E = new Map();
 for (const t of TR) {
  if (PT[t[0]].mat !== mat) continue;
  for (let k = 0; k < 3; k++) {
   const a = of[t[k]],
    b = of[t[(k + 1) % 3]];
   if (E.has(b + '_' + a)) E.delete(b + '_' + a);
   else E.set(a + '_' + b, [a, b, t[k], t[(k + 1) % 3]]);
  }
 }
 const next = new Map([...E.values()].map(e => [e[0], e])),
  out = [];
 while (next.size) {
  const row = [];
  let a = next.keys().next().value;
  while (next.has(a)) {
   const e = next.get(a);
   next.delete(a);
   row.push([e[2], e[3]]);
   a = e[1];
  }
  out.push(row);
 }
 return out;
}
const HEM = [],
 twin = (o, k) => ({...o, q: o.q.clone(), s: o.s.clone(), n: o.n.clone(), sn: o.sn.clone(), ...k});
let WR = null;
for (const row of edges(1)) {
 const mid = c => row.reduce((m, [i]) => m.add(PT[i][c]), v3()).multiplyScalar(1 / row.length);
 if (row.length > 12) {
  WR = row;
  continue;
 }
 HEM.push({row, q: mid('q'), s: mid('s')});
}
{
 // everything of the glove grows by its thickness, most of it at the edges
 const near = o => min(...HEM.flatMap(h => h.row.map(([i]) => PT[i].s.distanceTo(o.s)))),
  up = PT.map(o => (o.mat === 1 ? 0.0006 + 0.0007 * Math.exp(-near(o) / 0.006) : 0));
 PT.forEach((o, i) => {
  o.q0 = o.q.clone();
  o.s0 = o.s.clone();
  o.q.addScaledVector(o.n, up[i]);
  o.s.addScaledVector(o.sn, up[i]);
 });
 for (const h of HEM)
  for (const [a, b] of h.row) {
   // two rings: round the edge, and back in under it to the skin. For each side of the edge its own points: the picture is cut there
   const mk = i => {
    const o = PT[i],
     dir = c => {
      const d = o[c + '0'].clone().sub(h[c]),
       n = o[c === 'q' ? 'n' : 'sn'].clone();
      return n;
     },
     // out of the opening: away from the middle of the glove
     ax = c =>
      h[c]
       .clone()
       .sub(c === 'q' ? KNUCKLE_(h, c) : KNUCKLE_(h, c))
       .normalize();
    const r = [0.0009, -0.0008].map((up, k) =>
     twin(o, {
      q: o.q0
       .clone()
       .addScaledVector(o.n, up)
       .addScaledVector(ax('q'), k ? 0.0004 : 0.0011),
      s: o.s0
       .clone()
       .addScaledVector(o.sn, up)
       .addScaledVector(ax('s'), k ? 0.0004 : 0.0011)
     })
    );
    return r.map(p => PT.push(p) - 1);
   };
   const A1 = mk(a),
    B1 = mk(b);
   // the edge runs a to b with the glove on its left: the ring goes the other way round
   TR.push([b, a, A1[0]], [b, A1[0], B1[0]], [B1[0], A1[0], A1[1]], [B1[0], A1[1], B1[1]]);
  }
 normals(PT, TR);
 normals(PT, TR, 's', 'sn');
}
/** the joint behind an opening: which finger it is on */
function KNUCKLE_(h, c) {
 if (!h.f) {
  let best = 9;
  FING.forEach((_, i) => {
   const e = v3(0, 0, -LEN[i][0]);
   if (i === 4) e.applyMatrix4(TB);
   const d = h.s.distanceTo(e.add(KN[i]));
   if (d < best) ((best = d), (h.f = i + 1));
  });
 }
 const i = h.f - 1;
 return c === 's' ? KN[i] : v3().setFromMatrixPosition(F[2 + i * 3]);
}
console.log('openings', HEM.map(h => FING[h.f - 1] + ' ' + h.row.length).join(', '), ' wrist', WR.length);
console.log('points', PT.length, 'triangles', TR.length);
// ---------------------------------------------------------------- behind the wrist: the glove goes on under the sleeve, and a strap holds it
const ISL = {cuff: 200000, strap: 200001, edge: 200002};
{
 // round the wrist: 16 places, seen from the middle of the arm
 const row = WR.map(([i]) => i),
  ax = v3(SLEEVE[0] - WRIST[0], SLEEVE[1] - WRIST[1], SLEEVE[2] - WRIST[2]).normalize(),
  c = row.reduce((m, i) => m.add(PT[i].q), v3()).multiplyScalar(1 / row.length),
  cs = row.reduce((m, i) => m.add(PT[i].s), v3()).multiplyScalar(1 / row.length),
  w0 = new Float64Array(FN);
 w0[0] = 1;
 const ang = row.map(i => Math.atan2(PT[i].s.y - cs.y, PT[i].s.x - cs.x)),
  n = row.length;
 // rows: how far behind the wrist, how much wider than the arm there, how much it belongs to the forearm
 const ring = (back, out, half, k, u0, isl, mat, v) =>
  Array.from({length: n + 1}, (_, j) => {
   const i = row[j % n],
    a = ang[j % n],
    o = PT[i],
    e = v3(Math.cos(a) * half[0], Math.sin(a) * half[1], 0),
    // from the shape of the hand to an oval
    s = o.s.clone().sub(cs);
   s.z = 0;
   s.lerp(e, k);
   const d = v3(e.x / half[0] ** 2, e.y / half[1] ** 2, 0).normalize();
   s.addScaledVector(d, out);
   const q = s.clone(),
    w = new Float64Array(FN);
   // the same place on the arm of our bones
   q.applyMatrix4(TURN).add(c0).addScaledVector(ax, back);
   s.add(cs);
   s.z = back;
   w[0] = clamp(0.5 + back / 0.02);
   w[1] = 1 - w[0];
   return PT.push({p: o.p, q, s, w, mat, isl, uv: [u0 + j / n, v], strap: isl === ISL.strap}) - 1;
  });
 const TURN = basis(v3(1, 0, 0), ax),
  c0 = v3(...WRIST).add(v3(cs.x, cs.y, 0).applyMatrix4(TURN));
 // which way round the open edge runs decides which side of the band is outside
 const way = ang.reduce((s, a, i) => s + Math.sin(ang[(i + 1) % n] - a), 0) > 0,
  band = (a, b) => {
   for (let j = 0; j < n; j++) way ? TR.push([a[j], a[j + 1], b[j]], [b[j], a[j + 1], b[j + 1]]) : TR.push([a[j + 1], a[j], b[j]], [a[j + 1], b[j], b[j + 1]]);
  };
 const oval = [0.0232, 0.0305];
 // the first row lies on the edge of the glove itself
 const first = Array.from({length: n + 1}, (_, j) => {
  const o = PT[row[j % n]];
  return PT.push(twin(o, {isl: ISL.cuff, uv: [j / n, 0]})) - 1;
 });
 const a1 = ring(0.02, 0.0006, oval, 0.75, 0, ISL.cuff, 1, 0.012 / 0.034),
  a2 = ring(0.031, 0.0014, oval, 1, 0, ISL.cuff, 1, 0.023 / 0.034),
  a3 = ring(0.042, 0.0026, oval, 1, 0, ISL.cuff, 1, 1);
 band(first, a1);
 band(a1, a2);
 band(a2, a3);
 // the strap: 19 mm wide, 2.4 mm thick
 const z0 = -0.001,
  z1 = 0.018,
  s1 = ring(z0, 0.0004, oval, 0.35, 0, ISL.strap, 2, 0),
  s2 = ring(z0 + 0.0008, 0.0029, oval, 0.35, 0, ISL.strap, 2, 0.1),
  s3 = ring(z1 - 0.0008, 0.0029, oval, 0.62, 0, ISL.strap, 2, 0.9),
  s4 = ring(z1, 0.0004, oval, 0.62, 0, ISL.strap, 2, 1);
 band(s1, s2);
 band(s2, s3);
 band(s3, s4);
}
// what has no normal yet, and the seam of the round pieces closed
normals(PT, TR);
normals(PT, TR, 's', 'sn');
console.log('with cuff and strap: points', PT.length, 'triangles', TR.length);
// ---------------------------------------------------------------- a picture of our own: every piece turned upright, equally fine everywhere, laid side by side
let SCALE = 0; // points a millimetre in a picture one point wide
const PIC = +(process.env.PIC || 512),
 PAD = 3;
{
 const isl = new Map();
 for (const o of PT) {
  if (!isl.has(o.isl)) isl.set(o.isl, {k: o.isl, o: []});
  isl.get(o.isl).o.push(o);
 }
 for (const t of TR) (isl.get(PT[t[0]].isl).t ||= []).push(t);
 const all = [...isl.values()];
 for (const g of all) {
  // the map from the old picture to millimetres: least squares over the triangles
  let area = 0,
   ua = 0,
   gx = 0,
   gy = 0;
  for (const t of g.t) {
   const [a, b, c] = t.map(i => PT[i]),
    e1 = b.s.clone().sub(a.s),
    e2 = c.s.clone().sub(a.s),
    A2 = v3().crossVectors(e1, e2).length(),
    u1 = [b.uv[0] - a.uv[0], b.uv[1] - a.uv[1]],
    u2 = [c.uv[0] - a.uv[0], c.uv[1] - a.uv[1]],
    d = u1[0] * u2[1] - u1[1] * u2[0];
   area += A2;
   ua += abs(d);
   if (abs(d) < 1e-14) continue;
   // which way 'towards the tip' runs in the old picture
   const w = g.k === ISL.cuff || g.k === ISL.strap ? null : t.map(i => -PT[i].s.z);
   if (w) {
    const dz1 = w[1] - w[0],
     dz2 = w[2] - w[0];
    gx += ((dz1 * u2[1] - dz2 * u1[1]) / d) * A2;
    gy += ((dz2 * u1[0] - dz1 * u2[0]) / d) * A2;
   }
  }
  const round = g.k === ISL.cuff || g.k === ISL.strap;
  let sc = Math.sqrt(area / ua),
   an = 0;
  if (!round) an = Math.atan2(gy, gx);
  const c = Math.cos(-an),
   s = Math.sin(-an);
  let x0 = 9,
   y0 = 9,
   x1 = -9,
   y1 = -9;
  const wide = [0.168, g.k === ISL.cuff ? 0.034 : 0.026];
  for (const o of g.o) {
   // fingers lie along u, the glove too
   o.m = round ? [o.uv[0] * wide[0], o.uv[1] * wide[1]] : [(o.uv[0] * c - o.uv[1] * s) * sc, (o.uv[0] * s + o.uv[1] * c) * sc];
   x0 = min(x0, o.m[0]);
   x1 = max(x1, o.m[0]);
   y0 = min(y0, o.m[1]);
   y1 = max(y1, o.m[1]);
  }
  g.w = x1 - x0;
  g.h = y1 - y0;
  g.x0 = x0;
  g.y0 = y0;
 }
 // rows of pieces, the highest first; as big as fits
 all.sort((a, b) => b.h - a.h);
 const lay = k => {
  // a simple packer: every piece goes to the lowest free place
  const free = [[0, 0, PIC, PIC]],
   put = [];
  for (const g of all) {
   let best = null;
   for (const turn of [0, 1]) {
    const w = Math.ceil((turn ? g.h : g.w) * k) + PAD * 2,
     h = Math.ceil((turn ? g.w : g.h) * k) + PAD * 2;
    for (const f of free)
     if (w <= f[2] && h <= f[3]) {
      const waste = min(f[2] - w, f[3] - h);
      if (!best || waste < best.waste || (waste === best.waste && f[1] < best.y)) best = {waste, x: f[0], y: f[1], w, h, turn, g};
     }
   }
   if (!best) return null;
   put.push(best);
   const {x, y, w, h} = best,
    nf = [];
   for (const f of free) {
    if (x >= f[0] + f[2] || x + w <= f[0] || y >= f[1] + f[3] || y + h <= f[1]) {
     nf.push(f);
     continue;
    }
    if (x > f[0]) nf.push([f[0], f[1], x - f[0], f[3]]);
    if (x + w < f[0] + f[2]) nf.push([x + w, f[1], f[0] + f[2] - x - w, f[3]]);
    if (y > f[1]) nf.push([f[0], f[1], f[2], y - f[1]]);
    if (y + h < f[1] + f[3]) nf.push([f[0], y + h, f[2], f[1] + f[3] - y - h]);
   }
   free.length = 0;
   free.push(
    ...nf.filter(
     (a, i) =>
      !nf.some(
       (b, j) => i !== j && a[0] >= b[0] && a[1] >= b[1] && a[0] + a[2] <= b[0] + b[2] && a[1] + a[3] <= b[1] + b[3] && (j < i || a.join() !== b.join())
      )
    )
   );
  }
  return put;
 };
 let k = 4000,
  put;
 while (!(put = lay(k))) k *= 0.985;
 console.log('picture', PIC, ' points a millimetre', (k / 1000).toFixed(2));
 SCALE = k / 1000 / PIC;
 for (const {x, y, turn, g} of put)
  for (const o of g.o) {
   const a = (o.m[0] - g.x0) * k + PAD,
    b = (o.m[1] - g.y0) * k + PAD;
   o.t = turn ? [(x + b) / PIC, (y + (g.w * k + PAD * 2 - a)) / PIC] : [(x + a) / PIC, (y + b) / PIC];
  }
}
// ---------------------------------------------------------------- what the painter needs to know at every point: how far it is to a border between two panels, and to an opening
{
 const E = new Map(),
  first = new Map(),
  one = i => {
   const k = PT[i].isl + ':' + PT[i].t.map(x => Math.round(x * 4e3)).join();
   if (!first.has(k)) first.set(k, i);
   return first.get(k);
  };
 for (const t of TR) {
  if (PT[t[0]].isl < 1e5 || PT[t[0]].isl >= 2e5) continue;
  for (let k = 0; k < 3; k++) {
   const a = t[k],
    b = t[(k + 1) % 3],
    // the same place in the picture is the same point, however often it is written down
    ka = one(a),
    kb = one(b),
    q = ka < kb ? ka + '_' + kb : kb + '_' + ka;
   E.set(q, (E.get(q) || 0) + 1);
  }
 }
 // open in the picture, but not where a finger comes out: there are the turned in edges
 const cut = [...E].filter(([, n]) => n === 1).map(([k]) => k.split('_').map(Number)),
  hem = new Set(HEM.flatMap(h => h.row.flat()).map(one)),
  segs = cut
   .filter(([a, b]) => !(hem.has(a) && hem.has(b)) && !(PT[a].s.z > -0.002 && PT[b].s.z > -0.002) && PT[a].q0 && PT[b].q0)
   .map(([a, b]) => new V.Line3(PT[a].s, PT[b].s)),
  p = v3();
 for (const o of PT) {
  o.e = o.isl >= 1e5 && o.isl < 2e5 ? min(0.03, ...segs.map(l => l.closestPointToPoint(o.s, true, p).distanceTo(o.s))) : 0.03;
  o.d =
   o.isl < 2e5
    ? min(0.03, ...HEM.map(h => min(...h.row.map(([a, b]) => new V.Line3(PT[a].s, PT[b].s).closestPointToPoint(o.s, true, p).distanceTo(o.s)))))
    : 0.03;
 }
 console.log('borders between panels', segs.length);
}
/** which piece a triangle belongs to: 0 to 4 fingers and thumb of skin, 5 to 9 the glove on them, 10 back and palm, 11 cuff, 12 strap */
const part = t => {
 const o = PT[t[0]];
 if (o.isl === ISL.cuff) return 11;
 if (o.isl === ISL.strap) return 12;
 let b = 0;
 const w = [0, 0, 0, 0, 0];
 for (const i of t) PT[i].w.forEach((x, k) => k > 1 && (w[((k - 2) / 3) | 0] += x / 3));
 b = w.indexOf(max(...w));
 return o.mat === 0 ? b : w[b] > 0.5 ? 5 + b : 10;
};
// ---------------------------------------------------------------- the file. How it is laid out: `unpack` in src/handskin.js
{
 const n = PT.length,
  t = TR.length,
  q3 = c => PT.flatMap(o => [o[c].x, o[c].y, o[c].z]),
  i16 = a => new Int16Array(a.map(x => Math.round(x * 1e5))),
  i8 = a => new Int8Array(a.map(x => Math.round(x * 127))),
  w = new Uint8Array(n * 4),
  b = new Uint8Array(n * 4);
 PT.forEach((o, i) => {
  // the four strongest bones, together exactly 255
  const s = [...o.w]
    .map((x, k) => [x, k])
    .sort((x, y) => y[0] - x[0])
    .slice(0, 4),
   sum = s.reduce((x, y) => x + y[0], 0),
   r = s.map(x => Math.round((x[0] / sum) * 255));
  r[0] += 255 - r.reduce((x, y) => x + y, 0);
  w.set(r, i * 4);
  b.set(
   s.map((x, k) => (r[k] ? x[1] : 0)),
   i * 4
  );
 });
 const parts = [
   new Uint32Array([n, t]),
   new Float32Array([SCALE, ...KN.flatMap(k => k.toArray()), ...LEN.flat(), ...[0, 1, 2, 4, 5, 6, 8, 9, 10].map(k => TB.elements[k])]),
   i16(q3('q')),
   i16(q3('s')),
   new Uint16Array(PT.flatMap(o => o.t.map(x => Math.round(x * 65535)))),
   new Uint16Array(TR.flat()),
   i8(q3('n')),
   i8(q3('sn')),
   w,
   b,
   new Uint8Array(PT.map(o => o.mat)),
   new Uint8Array(PT.flatMap(o => [Math.round(min(o.e, 0.0255) * 1e4), Math.round(min(o.d, 0.0255) * 1e4)])),
   new Uint8Array(TR.map(part))
  ],
  all = Buffer.concat(parts.map(a => Buffer.from(a.buffer, a.byteOffset, a.byteLength)));
 writeFileSync(JOUT || 'assets/hands.bin', all);
 console.log('written', JOUT || 'assets/hands.bin', all.length, 'bytes');
}
