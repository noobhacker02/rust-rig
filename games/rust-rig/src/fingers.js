// The joints of a hand. One shape, bent at 16 places: the own view and the bodies use the same bones, so a gun is held the same way in both.
// The frame is a right hand closed round an upright handle at the origin: thumb up (+y), sleeve back (+z), back of the hand to the right (+x).
// A left hand is its mirror picture. A pose is 20 numbers: four fingers of [spread, knuckle, middle, tip], then the thumb [across, root, middle, tip].
import * as V from 'three';
import {GRIPS} from './grips.js';

/** bones: 0 forearm, 1 palm, 2-13 the fingers from the knuckle out, 14-16 the thumb */
export const FN = 17;
const {min, max, hypot} = Math;
export const WRIST = [0.0265, -0.012, 0.092];
export const KNUCKLE = [
 [0.034, 0.031, -0.01],
 [0.036, 0.0105, -0.0135],
 [0.035, -0.0098, -0.0115],
 [0.031, -0.0285, -0.004]
];
/** how long and how thick each piece is */
export const BONE = [0.92, 1.02, 0.97, 0.8].map(k => [0.041 * k, 0.026 * k, 0.0215 * k]);
export const THICK = [0.97, 1, 0.97, 0.86].map(k => [0.0112 * k, 0.0098 * k, 0.0089 * k, 0.0076 * k]);
export const THUMB = {root: [0.0215, 0.006, 0.062], len: [0.043, 0.029, 0.023], r: [0.0165, 0.0118, 0.0107, 0.0082]};

const P = (f, t) => new Float32Array([...f.flat(), ...t]);
/** how the shape is modelled: open and spread, so that no finger grows together with its neighbour */
export const BIND = P(
 [
  [0.3, 0.25, 0.35, 0.25],
  [0.1, 0.25, 0.35, 0.25],
  [-0.1, 0.25, 0.35, 0.25],
  [-0.3, 0.25, 0.35, 0.25]
 ],
 [0, 0, 0.2, 0.15]
);
export const FIST = P(
 [
  [0.02, 0.95, 1.5, 0.75],
  [0, 1.0, 1.52, 0.78],
  [0, 1.05, 1.52, 0.8],
  [0, 1.1, 1.5, 0.8]
 ],
 [0.55, 0.35, 0.5, 0.55]
);
export const LOOSE = P(
 [
  [0.04, 0.35, 0.6, 0.35],
  [0.01, 0.45, 0.72, 0.42],
  [-0.02, 0.55, 0.8, 0.45],
  [-0.06, 0.62, 0.82, 0.45]
 ],
 [0.15, 0.1, 0.25, 0.2]
);
export const HALF = P(
 [
  [0.06, 0.45, 0.8, 0.4],
  [0.02, 0.5, 0.85, 0.42],
  [-0.03, 0.55, 0.85, 0.42],
  [-0.08, 0.6, 0.82, 0.42]
 ],
 [0.3, 0.05, 0.25, 0.25]
);
export const FLAT = P(
 [
  [0.12, 0.02, 0.1, 0.06],
  [0.04, 0.0, 0.1, 0.06],
  [-0.05, 0.02, 0.11, 0.06],
  [-0.15, 0.05, 0.12, 0.07]
 ],
 [-0.1, -0.25, 0.1, 0.05]
);
/** 0 a fist, 1 half open, 2 (or 1 and more) flat: what the old three shapes were */
export function openPose(o, out) {
 const a = o < 0.5 ? FIST : HALF,
  b = o < 0.5 ? HALF : FLAT,
  k = o < 0.5 ? o * 2 : min(1, o * 2 - 1);
 for (let i = 0; i < 20; i++) out[i] = a[i] + (b[i] - a[i]) * k;
 return out;
}
// ---- where every bone is
const m = new V.Matrix4(),
 e = new V.Euler(),
 F0 = Array.from({length: FN}, () => new V.Matrix4()),
 T0 = (() => {
  // the thumb's own frame: along the bone, and the axis it bends about
  const z = new V.Vector3(0.62, -0.62, 0.52).normalize(),
   y = new V.Vector3(-0.8, -0.36, 0.42);
  y.addScaledVector(z, -y.dot(z)).normalize();
  return new V.Matrix4().makeBasis(new V.Vector3().crossVectors(y, z), y, z);
 })();
/** the frame of each bone in the hand (right hand), start of the bone at its origin, the bone along -z */
export function frames(p, out = F0) {
 out[0].makeTranslation(...WRIST);
 out[1].identity();
 for (let i = 0; i < 4; i++) {
  const o = i * 4,
   b = 2 + i * 3,
   L = BONE[i];
  out[b].makeRotationFromEuler(e.set(p[o], 0, 0)).multiply(m.makeRotationY(p[o + 1]));
  out[b].setPosition(...KNUCKLE[i]);
  for (let j = 1; j < 3; j++) {
   m.makeRotationY(p[o + 1 + j]).setPosition(0, 0, -L[j - 1]);
   out[b + j].multiplyMatrices(out[b + j - 1], m);
  }
 }
 out[14].makeRotationZ(p[16]).multiply(T0).multiply(m.makeRotationY(p[17]));
 out[14].setPosition(...THUMB.root);
 for (let j = 1; j < 3; j++) {
  m.makeRotationY(p[17 + j]).setPosition(0, 0, -THUMB.len[j - 1]);
  out[14 + j].multiplyMatrices(out[13 + j], m);
 }
 return out;
}
const BI = frames(
  BIND,
  Array.from({length: FN}, () => new V.Matrix4())
 ).map(q => q.clone().invert()),
 MIR = new V.Matrix4().makeScale(-1, 1, 1);
/** what each bone does to the modelled shape. side -1 = left. Bone 0 is left alone: it belongs to `wrist` */
export function bend(p, side, out) {
 frames(p);
 for (let k = 1; k < FN; k++) {
  out[k].multiplyMatrices(F0[k], BI[k]);
  if (side < 0) out[k].premultiply(MIR).multiply(MIR);
 }
}
/** the modelled forearm runs from the wrist to here */
export const SLEEVE = [0.048, -0.075, 0.44];
const a = new V.Vector3(),
 b = new V.Vector3(),
 q = new V.Quaternion(),
 q1 = new V.Quaternion(),
 ONE = new V.Vector3(1, 1, 1);
/** the forearm turns at the wrist towards `el` (hand frame), as far as a wrist can */
export function wrist(el, side, out, most = 1.15) {
 a.set(SLEEVE[0] - WRIST[0], SLEEVE[1] - WRIST[1], SLEEVE[2] - WRIST[2]).normalize();
 b.set(el.x * side - WRIST[0], el.y - WRIST[1], el.z - WRIST[2]).normalize();
 q.setFromUnitVectors(a, b);
 const an = 2 * Math.acos(min(1, Math.abs(q.w)));
 if (an > most) q.copy(q1.identity().slerp(q, most / an));
 a.set(...WRIST);
 b.copy(a).applyQuaternion(q);
 out.compose(a.sub(b), q, ONE);
 if (side < 0) out.premultiply(MIR).multiply(MIR);
}
// ---- which bone a point of the shape belongs to
const CAPS = (() => {
 const F = frames(
   BIND,
   Array.from({length: FN}, () => new V.Matrix4())
  ),
  o = [],
  A = new V.Vector3(),
  B = new V.Vector3(),
  add = (k, l, r0, r1) => {
   A.set(0, 0, 0).applyMatrix4(F[k]);
   B.set(0, 0, -l).applyMatrix4(F[k]);
   o.push([k, ...A, ...B, r0, r1]);
  };
 for (let i = 0; i < 4; i++) {
  for (let j = 0; j < 3; j++) add(2 + i * 3 + j, BONE[i][j], THICK[i][j], THICK[i][j + 1]);
  o.push([1, 0.0275, KNUCKLE[i][1] * 0.45, 0.07, ...KNUCKLE[i], 0.0175, 0.0125]);
 }
 for (let j = 0; j < 3; j++) add(14 + j, THUMB.len[j], THUMB.r[j], THUMB.r[j + 1]);
 o.push([1, 0.027, 0, 0.04, ...WRIST, 0.027, 0.026]);
 o.push([0, ...WRIST, ...SLEEVE, 0.026, 0.06]);
 return o;
})();
const near = (c, x, y, z) => {
 const bx = c[4] - c[1],
  by = c[5] - c[2],
  bz = c[6] - c[3],
  t = max(0, min(1, ((x - c[1]) * bx + (y - c[2]) * by + (z - c[3]) * bz) / (bx * bx + by * by + bz * bz)));
 return hypot(x - c[1] - bx * t, y - c[2] - by * t, z - c[3] - bz * t) - c[7] - (c[8] - c[7]) * t;
};
const W = new Float64Array(FN);
/** the four strongest bones at a point (right hand): [weights, bones] */
export function skinAt(x, y, z) {
 let lo = 9;
 for (const c of CAPS) lo = min(lo, near(c, x, y, z));
 W.fill(0);
 for (const c of CAPS) W[c[0]] = max(W[c[0]], Math.exp(-(near(c, x, y, z) - lo) / (c[0] ? 0.0034 : 0.008)));
 const w = [0, 0, 0, 0],
  bo = [0, 0, 0, 0];
 let s = 0;
 for (let n = 0; n < 4; n++) {
  let k = 0;
  for (let i = 1; i < FN; i++) if (W[i] > W[k]) k = i;
  if (W[k] < 0.02) break;
  w[n] = W[k];
  bo[n] = k;
  s += W[k];
  W[k] = 0;
 }
 return [w.map(v => v / s), bo];
}
// ---- the holds: src/grips.js is written by tools/grips.cjs from the real shape of every gun
const holds = {};
/** how a gun is held: {p, q} the hand in the gun's frame, `pose` its joints. h 0 left, 1 right. null when it is not taken with that hand */
export function hold(id, h) {
 const k = id + h;
 if (k in holds) return holds[k];
 const g = GRIPS[id]?.[h];
 return (holds[k] = g ? {p: new V.Vector3(...g.slice(0, 3)), q: new V.Quaternion(...g.slice(3, 7)).normalize(), pose: new Float32Array(g.slice(7))} : null);
}
