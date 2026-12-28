// The guns and tools somebody has but does not hold: long ones beside the rucksack, short ones in a holster on the thigh, tools across
// the bag, all of them held by leather straps. Only looks: what somebody has is p.guns.
import {V, PI, min, max, abs} from './core.js';
import {Kit} from './world.js';
import {gunCopy, WPN, sort} from './gear.js';
import {LTH} from './hats.js';

const CHE = 1,
 LEG = [10, 13];
/** b: bone, p: where the middle of the gun is, r: how it is turned, as on a body that stands upright at 0, 0 and looks along -z */
const UP = PI / 2,
 BAG = {
  long: [
   {b: CHE, p: [0.215, 1.23, 0.2], r: [UP, 0, -0.05]},
   {b: CHE, p: [-0.215, 1.23, 0.2], r: [UP, 0, 0.05]}
  ],
  tool: [{b: CHE, p: [0.0, 1.22, 0.365], r: [UP, 0, 0.5]}]
 },
 // no rucksack: flat across the back, behind the rolled blanket. roll: turned round its own barrel
 NONE = {
  long: [
   {b: CHE, p: [0.05, 1.22, 0.275], r: [UP, 0, 0.5], roll: UP},
   {b: CHE, p: [-0.05, 1.22, 0.35], r: [UP, 0, -0.5], roll: -UP}
  ],
  tool: [{b: LEG[0], p: [-0.2, 0.7, 0.02], r: [UP, 0, 0.0]}]
 },
 SHORT = [
  {b: LEG[1], p: [0.19, 0.74, 0.0], r: [-UP - 0.1, 0, 0]},
  {b: LEG[0], p: [-0.19, 0.74, 0.0], r: [-UP - 0.1, 0, 0]}
 ],
 // its bow is wide: flat behind the bag
 BOW = {b: CHE, p: [0.02, 1.3, 0.4], r: [UP, 0, -0.12]};
const box = new V.Box3(),
 v = new V.Vector3(),
 e = new V.Euler(),
 q = new V.Quaternion(),
 q1 = new V.Quaternion(),
 mid = {};
/** the middle of a gun in its own axes, measured once */
function middle(id, g) {
 if (!mid[id]) {
  g.updateMatrixWorld(true);
  mid[id] = box.setFromObject(g).getCenter(new V.Vector3());
 }
 return mid[id];
}
/** two straps tight round the gun, where it is thinnest in its front half and in its rear half */
function straps(k, id, m, side = 0) {
 const P = [];
 m.traverse(o => {
  const a = o.geometry?.attributes.position;
  if (a) for (let i = 0; i < a.count; i++) P.push(v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).clone());
 });
 let z0 = 9,
  z1 = -9;
 for (const q of P) ((z0 = min(z0, q.z)), (z1 = max(z1, q.z)));
 // a holster: a leather plate between the gun and the leg, with a turned edge
 if (side) {
  const r = [9, -9, 9, -9];
  for (const q of P) ((r[0] = min(r[0], q.x)), (r[1] = max(r[1], q.x)), (r[2] = min(r[2], q.y)), (r[3] = max(r[3], q.y)));
  const x = side > 0 ? r[0] : r[1],
   h = min(0.115, (r[3] - r[2]) * 0.8),
   y = r[3] - h / 2 - 0.006,
   l = (z1 - z0) * 0.8;
  k.rb(LTH, x - side * 0.004, y, (z0 + z1) / 2, 0.008, h, l, 0.003);
  for (const e of [-1, 1]) k.rb(LTH, x - side * 0.001, y + (e * h) / 2, (z0 + z1) / 2, 0.012, 0.01, l, 0.003);
 }
 for (const [f0, f1] of WPN[id].melee
  ? [
     [0.3, 0.42],
     [0.58, 0.7]
    ]
  : [
     [0.2, 0.42],
     [0.58, 0.85]
    ]) {
  let best = null;
  for (let f = f0; f <= f1; f += 0.02) {
   const z = z0 + (z1 - z0) * f,
    r = [9, -9, 9, -9];
   // a long smooth part has corners only at its ends: look a little further
   for (const q of P) {
    if (abs(q.z - z) > 0.05) continue;
    r[0] = min(r[0], q.x);
    r[1] = max(r[1], q.x);
    r[2] = min(r[2], q.y);
    r[3] = max(r[3], q.y);
   }
   const l = r[1] - r[0] + r[3] - r[2];
   if (r[1] - r[0] < 0.12 && l > 0.02 && (!best || l < best.l)) best = {l, z, r};
  }
  if (!best) continue;
  const {
    z,
    r: [x0, x1, y0, y1]
   } = best,
   t = 0.005,
   w = x1 - x0 + 2 * t,
   h = y1 - y0 + 2 * t;
  for (const e of [-1, 1]) {
   k.rb(LTH, (x0 + x1) / 2, (y0 + y1) / 2 + (e * h) / 2, z, w + t, t, 0.026, 0.002);
   k.rb(LTH, (x0 + x1) / 2 + (e * w) / 2, (y0 + y1) / 2, z, t, h + t, 0.026, 0.002);
  }
 }
}
const HIPS = new Set([0, 10, 11, 13, 14]);
/** how far a gun on the thigh has to move out so that it hangs on the clothes and not in them. Wide trousers stick out more than narrow ones */
function outside(p, m, side) {
 let S = null;
 p.body.mesh.traverse(o => {
  if (o.isSkinnedMesh) S ??= o;
 });
 if (!S) return 0;
 m.updateMatrixWorld(true);
 box.setFromObject(m, true);
 const a = S.geometry.attributes,
  P = a.position,
  I = a.skinIndex,
  gun = side > 0 ? box.min.x : -box.max.x;
 let out = 0;
 for (let i = 0; i < P.count; i++) {
  const y = P.getY(i),
   z = P.getZ(i);
  if (y > box.min.y && y < box.max.y && z > box.min.z && z < box.max.z && HIPS.has(I.getX(i))) out = max(out, side * P.getX(i));
 }
 return out ? max(-0.05, out + 0.013 - gun) : 0;
}
function make(p, id, A) {
 const g = new V.Group(),
  m = gunCopy(id, 1),
  M_ = middle(id, m),
  k = new Kit();
 straps(k, id, m, sort(id) === 'short' ? Math.sign(A.p[0]) : 0);
 g.matrixAutoUpdate = false;
 q.setFromEuler(e.set(...A.r, 'ZXY'));
 if (A.roll) q.multiply(q1.setFromAxisAngle(v.set(0, 0, 1), A.roll));
 m.quaternion.copy(q);
 m.position.set(...A.p).sub(v.copy(M_).applyQuaternion(q));
 if (sort(id) === 'short') m.position.x += Math.sign(A.p[0]) * outside(p, m, Math.sign(A.p[0]));
 g.add(m);
 k.done(m);
 g.traverse(x => x.layers.set(5 + p.i));
 p.body.mesh.add(g);
 return g;
}
/** every picture. held: the gun that is in the hands now, or false */
export function stepRacks(p, held) {
 const R = (p.racks ??= {}),
  n = {long: 0, short: 0, tool: 0};
 for (const k in R) R[k].visible = false;
 // on a seat they lie beside it, like the rucksack
 if (p.mode === 'dead' || (p.body.pack && !p.body.pack.load.visible)) return;
 const S = p.wear?.c === 2 ? NONE : BAG;
 let h = held;
 for (const o of p.guns) {
  // every gun has its place, also while it is in the hand: the others do not move over
  const s = sort(o.id),
   at = o.id === 'crossbow' ? BOW : (s === 'short' ? SHORT : S[s])[n[s]],
   A = at || (s === 'short' ? SHORT : S[s]).slice(-1)[0];
  n[s]++;
  if (o.id === h) {
   h = false;
   continue;
  }
  const g = (R[o.id + n[s] + 'c' + p.wear?.c] ??= make(p, o.id, A));
  // other clothes are another body: the holster made for them is kept, and used again
  if (g.parent !== p.body.mesh) p.body.mesh.add(g);
  g.visible = true;
  p.body.hang(A.b, g.matrix);
  g.matrixWorldNeedsUpdate = true;
 }
}
