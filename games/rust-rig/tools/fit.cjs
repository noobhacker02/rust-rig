// Closes the real hand (assets/hands.bin, every point of it) on the real shape of a thing. For tools/grips.cjs.
// 26 numbers are looked for: where the hand is (3), how it is turned (3) and its 20 joints. Every step solves for all of them at once:
// no point may be inside the thing, the pads of the fingers and the palm want to touch it, joints stay where joints can be, and whatever
// a grip should look like (a thumb that points forward) is one more wish. A left hand is fitted as a right one on the mirror picture.
const path = require('path'),
 es = require('esbuild'),
 V = require('three'),
 {solid} = require('./solid.cjs');
const tmp = path.join(__dirname, '../test/out/fit-hand.cjs');
es.buildSync({
 stdin: {contents: `export * from './src/fingers.js';export {HD} from './src/handskin.js';`, resolveDir: path.join(__dirname, '..')},
 bundle: true,
 platform: 'node',
 format: 'cjs',
 external: ['three'],
 loader: {'.bin': 'binary'},
 outfile: tmp
});
const F = require(tmp),
 {HD, FN, BIND, BONE, THICK, THUMB, KNUCKLE, WRIST} = F,
 N = HD.mat.length,
 {min, max, abs, hypot} = Math;
const mats = () => Array.from({length: FN}, () => new V.Matrix4()),
 BI = F.frames(BIND, mats()).map(m => m.clone().invert());
// ---- which points belong to which finger, and which of them are pads
const OF = Array.from({length: 5}, () => []),
 PAD = Array.from({length: FN}, () => []);
{
 const v = new V.Vector3();
 for (let i = 0; i < N; i++) {
  let b = 0,
   w = -1;
  for (let k = 0; k < 4; k++) {
   const q = HD.b[i * 4 + k],
    x = HD.w[i * 4 + k];
   if (x > 0 && q > 1) {
    const f = q > 13 ? 4 : Math.floor((q - 2) / 3);
    if (OF[f].at(-1) !== i) OF[f].push(i);
   }
   if (x > w) ((w = x), (b = q));
  }
  v.fromArray(HD.n, i * 3);
  if (b > 1) v.transformDirection(BI[b]);
  // the inside of a finger is where it bends to
  if (v.x < (b === 1 ? -0.55 : -0.7)) PAD[b].push(i);
 }
}
/** joints: the least and the most of each, and where they like to be */
const LO = [-0.3, -0.3, 0.02, 0.0],
 HI = [0.32, 1.5, 1.85, 1.15];
/**
 * d: distance to the thing (x, y, z) in metres, negative inside, in the frame the answer is wanted in (mirrored for a left hand)
 * o: {p, q, pose} start. want: {touch: {bone: weight}, like: pose, stiff: number, tip: [[bone, along, [x, y, z], weight]], way: [[bone, [x, y, z], weight]], wrap: [[finger, least bend]], turn, move, soft}
 */
function fit(d, o, want = {}) {
 const n = 26,
  P = new V.Vector3(...o.p),
  Q = new V.Quaternion(...o.q).normalize(),
  P0 = P.clone(),
  Q0 = Q.clone(),
  J = Float64Array.from(o.pose),
  like = Float64Array.from(want.like || o.pose),
  soft = want.soft ?? 0.0006,
  touch = want.touch || {},
  M = mats(),
  M2 = mats(),
  A = mats(),
  X = new Float64Array(N * 3),
  R = new V.Matrix4(),
  e = new V.Vector3(),
  g = new V.Vector3();
 // the posed hand in its own frame
 const skin = (Mx, list, out) => {
  for (const i of list) {
   const x = HD.p[i * 3],
    y = HD.p[i * 3 + 1],
    z = HD.p[i * 3 + 2];
   let a = 0,
    b = 0,
    c = 0;
   for (let k = 0; k < 4; k++) {
    const w = HD.w[i * 4 + k];
    if (!w) continue;
    const m = Mx[HD.b[i * 4 + k]].elements;
    a += w * (m[0] * x + m[4] * y + m[8] * z + m[12]);
    b += w * (m[1] * x + m[5] * y + m[9] * z + m[13]);
    c += w * (m[2] * x + m[6] * y + m[10] * z + m[14]);
   }
   out[i * 3] = a;
   out[i * 3 + 1] = b;
   out[i * 3 + 2] = c;
  }
 };
 const ALLP = Array.from({length: N}, (_, i) => i),
  bones = (pose, out) => {
   F.frames(pose, A);
   out[0].identity();
   for (let k = 1; k < FN; k++) out[k].multiplyMatrices(A[k], BI[k]);
  };
 const Y = new Float64Array(N * 3);
 // everything that is wished for: calls add(value, gradient over the 26) for every one. Returns the sum of squares
 const JAC = Array.from({length: 20}, () => new Float64Array(N * 3));
 const H = new Float64Array(n * n),
  G = new Float64Array(n),
  row = new Float64Array(n);
 const push = (r, w) => {
  for (let a = 0; a < n; a++) {
   const x = row[a];
   if (!x) continue;
   G[a] += w * x * r;
   for (let b = a; b < n; b++) H[a * n + b] += w * x * row[b];
  }
 };
 const FR = mats();
 const all = grad => {
  let s = 0;
  bones(J, M);
  skin(M, ALLP, X);
  R.makeRotationFromQuaternion(Q);
  const r = R.elements,
   rot = (x, y, z, o) => o.set(r[0] * x + r[4] * y + r[8] * z, r[1] * x + r[5] * y + r[9] * z, r[2] * x + r[6] * y + r[10] * z);
  if (grad) {
   H.fill(0);
   G.fill(0);
   for (let a = 0; a < 20; a++) {
    const f = a >> 2,
     h = 1e-4,
     was = J[a];
    J[a] = was + h;
    bones(J, M2);
    J[a] = was;
    skin(M2, OF[f], Y);
    const q = JAC[a];
    for (const i of OF[f]) for (let c = 0; c < 3; c++) q[i * 3 + c] = (Y[i * 3 + c] - X[i * 3 + c]) / h;
   }
  }
  const D = new Float64Array(N),
   W = new Float64Array(N * 3);
  for (let i = 0; i < N; i++) {
   rot(X[i * 3], X[i * 3 + 1], X[i * 3 + 2], e);
   W[i * 3] = e.x;
   W[i * 3 + 1] = e.y;
   W[i * 3 + 2] = e.z;
   D[i] = d(e.x + P.x, e.y + P.y, e.z + P.z);
  }
  /** one point with a wish about its distance: r millimetres, weight w */
  const point = (i, r, w) => {
   s += w * r * r;
   if (!grad) return;
   const x = W[i * 3] + P.x,
    y = W[i * 3 + 1] + P.y,
    z = W[i * 3 + 2] + P.z,
    h = 0.0008;
   g.set((d(x + h, y, z) - d(x - h, y, z)) / (2 * h), (d(x, y + h, z) - d(x, y - h, z)) / (2 * h), (d(x, y, z + h) - d(x, y, z - h)) / (2 * h));
   const l = g.length();
   if (l < 0.05 || l > 20) return;
   if (l > 1.5) g.multiplyScalar(1.5 / l);
   lay3(i, 1000, w, r);
  };
  // the change of point i along g for all 26 numbers
  const lay3 = (i, k, w, r) => {
   row.fill(0);
   row[0] = g.x * k;
   row[1] = g.y * k;
   row[2] = g.z * k;
   // turned about the origin of the hand
   const x = W[i * 3],
    y = W[i * 3 + 1],
    z = W[i * 3 + 2];
   row[3] = (g.z * y - g.y * z) * k;
   row[4] = (g.x * z - g.z * x) * k;
   row[5] = (g.y * x - g.x * y) * k;
   for (let c = 0; c < 4; c++) {
    const b = HD.b[i * 4 + c];
    if (b < 2 || !HD.w[i * 4 + c]) continue;
    const f = b > 13 ? 4 : Math.floor((b - 2) / 3);
    for (let a = f * 4; a < f * 4 + 4; a++) {
     if (row[6 + a]) continue;
     const q = JAC[a];
     rot(q[i * 3], q[i * 3 + 1], q[i * 3 + 2], e);
     row[6 + a] = g.dot(e) * k;
    }
   }
   push(r, w);
  };
  // nothing inside
  for (let i = 0; i < N; i++) {
   const x = (D[i] + soft) * 1000;
   if (x < 0) point(i, x, 1);
  }
  // pads touch: the nearest third of each
  for (const b in touch) {
   const l = PAD[b];
   if (!l.length || !touch[b]) continue;
   const q = l.map(i => D[i]).sort((x, y) => x - y)[Math.floor(l.length * 0.4)],
    m = l.filter(i => D[i] <= q);
   for (const i of m) {
    const x = max(0, (D[i] + 0.0001) * 1000);
    // far away it pulls less
    if (D[i] < 0.079) point(i, x, (touch[b] * 6) / m.length / (1 + (x / 12) ** 2));
   }
  }
  // the skeleton: where a bone should end, which way it should point
  F.frames(J, FR);
  const bone = (k, a, b, wt) => {
   // rows for a point on (dir false) or the direction of (dir true) bone k, by small differences
   const f = k > 13 ? 4 : k > 1 ? Math.floor((k - 2) / 3) : -1,
    get = (FX, out) => {
     const m = FX[k].elements;
     if (a === null) return rot(-m[8], -m[9], -m[10], out);
     return rot(m[12] - m[8] * a, m[13] - m[9] * a, m[14] - m[10] * a, out);
    },
    v0 = new V.Vector3(),
    v1 = new V.Vector3(),
    dv = Array.from({length: 26}, () => new V.Vector3());
   get(FR, v0);
   if (grad) {
    if (a !== null) ((dv[0].x = 1), (dv[1].y = 1), (dv[2].z = 1));
    dv[3].set(0, -v0.z, v0.y);
    dv[4].set(v0.z, 0, -v0.x);
    dv[5].set(-v0.y, v0.x, 0);
    if (f >= 0)
     for (let j = f * 4; j < f * 4 + 4; j++) {
      const h = 1e-4,
       was = J[j];
      J[j] = was + h;
      F.frames(J, A);
      J[j] = was;
      get(A, v1);
      dv[6 + j].subVectors(v1, v0).divideScalar(h);
     }
   }
   if (a !== null) v0.add(P);
   for (const c of ['x', 'y', 'z']) {
    const c3 = 'xyz'.indexOf(c),
     W3 = Array.isArray(wt) ? wt[c3] : wt;
    if (!W3 || b[c3] === null) continue;
    const x = (v0[c] - b[c3]) * (a === null ? 30 : 1000);
    s += W3 * x * x;
    if (!grad) continue;
    for (let j = 0; j < 26; j++) row[j] = dv[j][c] * (a === null ? 30 : 1000);
    push(x, W3);
   }
  };
  for (const [k, a, b, w] of want.tip || []) bone(k, a, b, w);
  for (const [k, b, w] of want.way || []) {
   const l = hypot(...b.map(x => x || 0));
   bone(
    k,
    null,
    b.map(x => (x === null ? null : x / l)),
    w
   );
  }
  // no finger goes through another one, the thumb through none
  {
   const st = (Fx, i, j) => {
     const k = 2 + i * 3 + j,
      l = i < 4 ? BONE[i][j] : THUMB.len[j],
      r = i < 4 ? THICK[i] : THUMB.r;
     return [new V.Vector3().setFromMatrixPosition(Fx[k]), new V.Vector3(0, 0, -l).applyMatrix4(Fx[k]), r[j], r[j + 1]];
    },
    O = Array.from({length: 5}, (_, i) => [0, 1, 2].map(j => st(FR, i, j)));
   for (const [i, j, q, z] of PAIRS) {
    // fingers lie side by side: they may press each other a little
    const least = i === 4 ? 0.0005 : -0.0012,
     c = gap(O[i][j], O[q][z]);
    if (c > least) continue;
    const x = (c - least) * 1000;
    s += x * x * 2;
    if (!grad) continue;
    row.fill(0);
    for (const f of [i, q])
     for (let a = f * 4; a < f * 4 + 4; a++) {
      const h = 1e-4,
       was = J[a];
      J[a] = was + h;
      F.frames(J, A);
      J[a] = was;
      row[6 + a] = ((gap(st(A, i, j), st(A, q, z)) - c) / h) * 1000;
     }
    push(x, 2);
   }
  }
  // joints: near what they like, inside what they can
  const st = want.stiff ?? 6;
  const single = (a, x, k, w) => {
   s += w * x * x;
   if (!grad) return;
   row.fill(0);
   row[a] = k;
   push(x, w);
  };
  for (let a = 0; a < 20; a++) {
   const th = a > 15,
    c = a & 3,
    lo = th ? [-1.0, -1.15, -0.3, -0.35][c] : LO[c],
    hi = th ? [1.3, 0.9, 1.0, 1.1][c] : HI[c],
    w = (want.stiffs?.[a] ?? 1) * st * (c === 0 && !th ? 6 : 1);
   single(6 + a, (J[a] - like[a]) * 1, 1, w);
   if (J[a] < lo) single(6 + a, J[a] - lo, 1, 4000);
   if (J[a] > hi) single(6 + a, J[a] - hi, 1, 4000);
  }
  // fingers next to each other bend alike
  const al = want.alike ?? 8;
  for (let i = want.first ?? 0; i < 3; i++)
   for (let c = 1; c < 4; c++) {
    const a = i * 4 + c,
     b = a + 4,
     x = J[a] - J[b] - (like[a] - like[b]);
    s += al * x * x;
    if (!grad) continue;
    row.fill(0);
    row[6 + a] = 1;
    row[6 + b] = -1;
    push(x, al);
   }
  // the last joint of a finger follows the one before it
  for (let i = 0; i < 4; i++) {
   const a = i * 4 + 2,
    x = J[a + 1] - 0.62 * J[a];
   s += 5 * x * x;
   if (!grad) continue;
   row.fill(0);
   row[6 + a + 1] = 1;
   row[6 + a] = -0.62;
   push(x, 5);
  }
  // and never bends clearly more than that one: no real finger can
  for (let i = 0; i < 4; i++) {
   const a = i * 4 + 2,
    x = J[a + 1] - 0.75 * J[a] - 0.1;
   if (x < 0) continue;
   s += 160 * x * x;
   if (!grad) continue;
   row.fill(0);
   row[6 + a + 1] = 1;
   row[6 + a] = -0.75;
   push(x, 160);
  }
  // fingers that have to go round a handle: knuckle and middle joint together at least so much
  for (const [i, least] of want.wrap || []) {
   const a = i * 4 + 1,
    x = J[a] + J[a + 1] - least;
   if (x > 0) continue;
   s += 200 * x * x;
   if (!grad) continue;
   row.fill(0);
   row[6 + a] = row[6 + a + 1] = 1;
   push(x, 200);
  }
  // where the hand was put
  const mv = want.move ?? 0.02,
   tn = want.turn ?? 60;
  for (const [a, c] of [
   [0, 'x'],
   [1, 'y'],
   [2, 'z']
  ]) {
   const w = Array.isArray(mv) ? mv[a] : mv;
   single(a, (P[c] - P0[c]) * 1000, 1000, w);
  }
  {
   const q = Q0.clone().invert().premultiply(Q);
   if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
   for (const [a, c] of [
    [3, 'x'],
    [4, 'y'],
    [5, 'z']
   ])
    single(a, q[c] * 2, 1, Array.isArray(tn) ? tn[a - 3] : tn);
  }
  return s;
 };
 let lam = want.lam ?? 1,
  best = all(true);
 const steps = want.steps ?? 80;
 for (let it = 0, bad = 0; it < steps && bad < 7; it++) {
  // (H + lam) x = -G
  const B = Float64Array.from(H),
   y = Float64Array.from(G, v => -v);
  for (let a = 0; a < n; a++) {
   for (let b = 0; b < a; b++) B[a * n + b] = B[b * n + a];
   B[a * n + a] += lam * (a < 3 ? 40000 : a < 6 ? 60 : 12) + 1e-9;
  }
  solve(B, y, n);
  const P1 = P.clone(),
   Q1 = Q.clone(),
   J1 = J.slice();
  P.x += max(-0.006, min(0.006, y[0]));
  P.y += max(-0.006, min(0.006, y[1]));
  P.z += max(-0.006, min(0.006, y[2]));
  e.set(y[3], y[4], y[5]);
  const an = e.length();
  if (an > 1e-9) Q.premultiply(new V.Quaternion().setFromAxisAngle(e.divideScalar(an), min(an, 0.15))).normalize();
  for (let a = 0; a < 20; a++) J[a] += max(-0.2, min(0.2, y[6 + a]));
  const now = all(false);
  if (now < best) {
   if (best - now < best * 2e-4) bad++;
   else bad = 0;
   best = all(true);
   lam = max(1e-3, lam * 0.4);
  } else {
   P.copy(P1);
   Q.copy(Q1);
   J.set(J1);
   lam *= 4;
   if (lam > 1e7) break;
  }
 }
 return {p: P.toArray(), q: [Q.x, Q.y, Q.z, Q.w], pose: [...J], s: best, ...look(d, {p: P.toArray(), q: [Q.x, Q.y, Q.z, Q.w], pose: J})};
}
/** which bones can get at each other: [finger, bone, finger, bone] */
const PAIRS = [];
for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (let t = 1; t < 3; t++) PAIRS.push([4, t, i, j]);
for (let i = 0; i < 3; i++) for (let j = 1; j < 3; j++) for (let k = 1; k < 3; k++) PAIRS.push([i, j, i + 1, k]);
/** the smallest distance between two rounded sticks */
function gap([a, b, r0, r1], [c, d, s0, s1]) {
 let m = 9;
 const q = new V.Vector3(),
  cd = d.clone().sub(c),
  l = cd.lengthSq();
 for (let i = 0; i <= 6; i++) {
  const t = i / 6;
  q.lerpVectors(a, b, t);
  const u = max(0, min(1, q.clone().sub(c).dot(cd) / l));
  m = min(m, q.distanceTo(c.clone().addScaledVector(cd, u)) - (r0 + (r1 - r0) * t) - (s0 + (s1 - s0) * u));
 }
 return m;
}
function solve(A, b, n) {
 for (let i = 0; i < n; i++) {
  let p = i;
  for (let r = i + 1; r < n; r++) if (abs(A[r * n + i]) > abs(A[p * n + i])) p = r;
  if (p !== i) {
   for (let c = 0; c < n; c++) [A[i * n + c], A[p * n + c]] = [A[p * n + c], A[i * n + c]];
   [b[i], b[p]] = [b[p], b[i]];
  }
  const k = A[i * n + i] || 1e-12;
  for (let r = i + 1; r < n; r++) {
   const f = A[r * n + i] / k;
   if (!f) continue;
   for (let c = i; c < n; c++) A[r * n + c] -= f * A[i * n + c];
   b[r] -= f * b[i];
  }
 }
 for (let i = n - 1; i >= 0; i--) {
  let s = b[i];
  for (let c = i + 1; c < n; c++) s -= A[i * n + c] * b[c];
  b[i] = s / (A[i * n + i] || 1e-12);
 }
}
/** every point of a posed hand where it really is. side -1: a left hand (h as the game keeps it, not mirrored) */
function posed(h, side = 1) {
 const M = mats(),
  T = new V.Matrix4().compose(new V.Vector3(...h.p), new V.Quaternion(...h.q), new V.Vector3(1, 1, 1)),
  v = new V.Vector3(),
  q = new V.Vector3(),
  o = new Float64Array(N * 3);
 M[0].identity();
 F.bend(h.pose, side, M);
 for (let i = 0; i < N; i++) {
  v.set(0, 0, 0);
  for (let k = 0; k < 4; k++)
   if (HD.w[i * 4 + k]) v.addScaledVector(q.set(HD.p[i * 3] * side, HD.p[i * 3 + 1], HD.p[i * 3 + 2]).applyMatrix4(M[HD.b[i * 4 + k]]), HD.w[i * 4 + k]);
  v.applyMatrix4(T);
  o[i * 3] = v.x;
  o[i * 3 + 1] = v.y;
  o[i * 3 + 2] = v.z;
 }
 return o;
}
/** how deep it is in, how much of it touches, and how near each pad is */
function look(d, h) {
 const X = posed(h);
 let deep = 0,
  near = 0;
 const D = Array.from({length: N}, (_, i) => {
  const x = d(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]);
  deep = max(deep, -x);
  if (x < 0.004) near++;
  return x;
 });
 return {
  deep: deep * 1000,
  near: near / N,
  pads: Object.fromEntries(PAD.map((l, b) => [b, l.length ? min(...l.map(i => D[i])) * 1000 : null]).filter(x => x[1] !== null))
 };
}
/** left to right and back: the mirror picture of a place and a turn */
const mirror = h => ({...h, p: [-h.p[0], h.p[1], h.p[2]], q: [h.q[0], -h.q[1], -h.q[2], h.q[3]]});
/** triangles of a hand as it lies there, for `solid` */
function handTris(h, side = 1) {
 const X = posed(h, side),
  T = new Float64Array(HD.i.length * 3);
 for (let t = 0; t < HD.i.length; t += 3)
  [0, 1, 2].forEach(k => {
   const i = HD.i[t + (side < 0 && k ? 3 - k : k)];
   for (let c = 0; c < 3; c++) T[(t + k) * 3 + c] = X[i * 3 + c];
  });
 return T;
}
/** a turn: x along, y up, z back. z: the way the sleeve goes, y: the way the thumb side looks */
const turned = (z, y) => {
 const Z = new V.Vector3(...z).normalize(),
  Yy = new V.Vector3(...y);
 Yy.addScaledVector(Z, -Yy.dot(Z)).normalize();
 const q = new V.Quaternion().setFromRotationMatrix(new V.Matrix4().makeBasis(new V.Vector3().crossVectors(Yy, Z), Yy, Z));
 return [q.x, q.y, q.z, q.w];
};
module.exports = {fit, posed, look, mirror, handTris, turned, solid, F, V, HD, PAD, OF, N, KNUCKLE, WRIST};
