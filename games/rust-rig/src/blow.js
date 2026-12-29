// A blow with the bat, the wrench or the machete. One movement for everything: the own view, the body the others see, and the moment
// it lands. Back over the shoulder, the hips and shoulders go first, the arms after them, the wrists last, and it runs out on the other side.
import {V, max, abs, clamp, lerp, ease} from './core.js';

const v3 = () => new V.Vector3(),
 // seconds, hand x y z from the eye, where the head of the tool points, the axis it turns round, trunk turn, trunk lean, hips, view x y z turn
 // 0: from the right shoulder across. 1: back again from the left. 2: overhead, down on it
 K = [
  [
   [0.07, 0.27, -0.13, -0.3, 0.12, 0.92, 0.1, -0.8, 0.5, 0, -0.34, 0, 0.01, -0.012, -0.012],
   [0.15, 0.325, -0.08, -0.24, 0.5, 0.72, 0.5, -0.35, 1, 0, -0.62, -0.07, 0.022, -0.03, -0.022],
   [0.195, 0.29, -0.085, -0.34, 0.82, 0.5, 0.3, -0.25, 1, 0.1, -0.38, 0.02, 0.012, -0.012, -0.01],
   [0.228, 0.2, -0.12, -0.46, 0.86, 0.22, -0.45, -0.2, 1, 0.1, 0.02, 0.14, -0.01, 0.02, 0.01],
   [0.255, 0.09, -0.155, -0.52, 0.12, 0.06, -0.99, -0.2, 1, 0, 0.28, 0.2, -0.026, 0.045, 0.03],
   [0.285, -0.03, -0.18, -0.49, -0.78, -0.08, -0.62, -0.2, 1, 0, 0.44, 0.2, -0.03, 0.055, 0.04],
   [0.34, -0.15, -0.17, -0.37, -0.93, 0.1, 0.1, -0.2, 1, 0.1, 0.6, 0.15, -0.02, 0.05, 0.034],
   [0.44, -0.2, -0.15, -0.31, -0.72, 0.42, 0.5, -0.3, 1, 0.1, 0.56, 0.08, -0.008, 0.03, 0.02],
   [0.62, -0.05, -0.2, -0.33, -0.5, 0.8, -0.2, -0.8, 0.5, 0, 0.2, 0.02, 0, 0.008, 0.004]
  ],
  [
   [0.06, -0.12, -0.15, -0.32, -0.55, 0.8, 0.1, -0.6, -0.7, 0, 0.42, 0, 0.008, 0.014, 0.012],
   [0.14, -0.19, -0.11, -0.3, -0.72, 0.5, 0.45, -0.25, -1, 0, 0.62, -0.05, 0.016, 0.034, 0.022],
   [0.185, -0.15, -0.115, -0.39, -0.93, 0.32, 0.1, -0.2, -1, 0, 0.42, 0.03, 0.008, 0.014, 0.01],
   [0.216, -0.05, -0.135, -0.48, -0.78, 0.14, -0.6, -0.2, -1, 0, 0.06, 0.13, -0.008, -0.02, -0.01],
   [0.243, 0.07, -0.15, -0.52, -0.05, 0.02, -1, -0.2, -1, 0, -0.2, 0.18, -0.022, -0.045, -0.03],
   [0.272, 0.19, -0.165, -0.48, 0.78, -0.06, -0.62, -0.2, -1, 0, -0.38, 0.18, -0.026, -0.055, -0.038],
   [0.325, 0.31, -0.16, -0.36, 0.93, 0.1, 0.1, -0.2, -1, 0, -0.52, 0.13, -0.016, -0.045, -0.03],
   [0.42, 0.33, -0.15, -0.3, 0.7, 0.55, 0.35, -0.4, -1, 0, -0.44, 0.06, -0.006, -0.024, -0.016],
   [0.6, 0.22, -0.2, -0.34, 0.1, 0.85, -0.4, -0.9, -0.3, 0, -0.12, 0.02, 0, -0.006, -0.004]
  ],
  [
   [0.08, 0.2, 0.0, -0.32, 0.1, 0.95, 0.1, -1, 0, 0, -0.16, -0.05, 0.02, -0.004, 0],
   [0.18, 0.15, 0.13, -0.25, 0.12, 0.62, 0.76, -1, 0, 0, -0.26, -0.16, 0.055, -0.008, -0.006],
   [0.225, 0.13, 0.135, -0.35, 0.08, 0.86, 0.5, -1, 0, 0, -0.16, -0.05, 0.035, 0, 0],
   [0.262, 0.1, 0.05, -0.48, 0.03, 0.93, -0.35, -1, 0, 0, 0.02, 0.16, -0.012, 0.006, 0.004],
   [0.292, 0.07, -0.09, -0.53, 0, 0.22, -0.97, -1, 0, 0, 0.12, 0.3, -0.06, 0.01, 0.008],
   [0.325, 0.05, -0.2, -0.55, -0.03, -0.36, -0.93, -1, 0, 0, 0.18, 0.28, -0.085, 0.012, 0.01],
   [0.4, 0.04, -0.27, -0.52, -0.08, -0.5, -0.86, -1, 0, 0, 0.2, 0.24, -0.06, 0.01, 0.008],
   [0.52, 0.08, -0.26, -0.44, -0.12, -0.05, -0.99, -1, 0, 0, 0.12, 0.12, -0.02, 0.004, 0.004],
   [0.72, 0.13, -0.22, -0.35, -0.2, 0.62, -0.75, -1, 0, 0, 0.02, 0.04, 0, 0, 0]
  ]
 ],
 LAND = [0.255, 0.243, 0.292],
 // held ready in front of the chest, and carried low when nothing is near
 READY = [0.17, -0.2, -0.36, -0.22, 0.78, -0.58, -1, 0, 0, -0.1, 0.02, 0, 0, 0],
 LOW = [0.22, -0.3, -0.36, -0.24, 0.3, -0.92, -1, 0, 0, -0.03, 0, 0, 0, 0],
 // the own view moves it, or the hand is under the edge of the picture: hand x y z, head x y z, carried low and held ready.
 // Low and at the side: the middle of the picture belongs to what one looks at (test/view.cjs)
 OWN = [
  [0.11, 0.115, -0.06, 0.29, -0.09, 0],
  [0.15, 0.02, -0.05, 0.3, -0.16, -0.17]
 ],
 N = 14,
 // how much slower than the bat
 PACE = {bat: 1, wrench: 0.86, machete: 0.88};
/** both hands on a bat; the other two are for one */
export const GRIP2 = {bat: 0.1};

const a_ = v3(),
 b_ = v3(),
 c_ = v3(),
 x_ = v3(),
 y_ = v3(),
 z_ = v3(),
 m_ = new V.Matrix4();
const out = Array(N).fill(0),
 own6 = Array(6).fill(0);
/** through all keys in one curve, no stop at any of them */
function curve(ks, from, t) {
 const T = i => (i < 0 ? 0 : ks[i][0]),
  at = (i, n) => (i < 0 ? from[n] : ks[i][n + 1]),
  L = ks.length;
 let i = 0;
 while (i < L - 1 && t > T(i)) i++;
 // between key i - 1 and i
 const t0 = T(i - 1),
  h = T(i) - t0,
  u = clamp((t - t0) / h, 0, 1),
  u2 = u * u,
  u3 = u2 * u;
 for (let n = 0; n < N; n++) {
  const p = at(i - 1, n),
   q = at(i, n),
   mp = i < 1 ? 0 : (q - at(i - 2, n)) / (T(i) - T(i - 2)),
   mq = i > L - 2 ? 0 : (at(i + 1, n) - p) / (T(i + 1) - t0);
  out[n] = (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * mp + (3 * u2 - 2 * u3) * q + (u3 - u2) * h * mq;
 }
 return out;
}
/** one value along keys [time, value], round through all of them */
export function track(ks, u) {
 const L = ks.length;
 let i = 1;
 while (i < L - 1 && u > ks[i][0]) i++;
 const [t0, p] = ks[i - 1],
  [t1, q] = ks[i],
  h = t1 - t0,
  x = clamp((u - t0) / h, 0, 1),
  // where a value turns round it is flat, so that it never shoots over
  g = j => {
   if (j < 1 || j > L - 2) return 0;
   const a = (ks[j][1] - ks[j - 1][1]) / (ks[j][0] - ks[j - 1][0]),
    b = (ks[j + 1][1] - ks[j][1]) / (ks[j + 1][0] - ks[j][0]);
   return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  },
  x2 = x * x,
  x3 = x2 * x;
 return (2 * x3 - 3 * x2 + 1) * p + (x3 - 2 * x2 + x) * h * g(i - 1) + (3 * x2 - 2 * x3) * q + (x3 - x2) * h * g(i);
}
// a kick: the knee comes up to the belly, the hip pushes the boot out, knee back, down. Turns from hanging down, in radians
const THIGH = [
  [0, 0],
  [0.2, 1.72],
  [0.36, 1.5],
  [0.46, 1.44],
  [0.66, 1.4],
  [1, 0]
 ],
 SHIN = [
  [0, 0],
  [0.1, -0.7],
  [0.22, -0.12],
  [0.36, 1.52],
  [0.45, 1.46],
  [0.64, 0.05],
  [0.8, -0.35],
  [1, 0]
 ],
 BACK = [
  [0, 0],
  [0.16, 0.3],
  [0.36, 1],
  [0.5, 0.86],
  [1, 0]
 ];
/** u: 0 to 1. thigh, shin, how far the trunk leans away */
export const kickPose = u => [track(THIGH, u), track(SHIN, u), track(BACK, u)];
const state = p => (p.bl ??= {v: LOW.slice(), from: LOW.slice(), k: -1, t: 9, n: 0, last: -9, up: 0, hold: 0, back: false, two: 0});
/** a new blow, out of whatever the arms are doing now */
export function startBlow(p, id, now) {
 const b = state(p);
 // one after the other: across, back, and the third from above
 b.n = now - b.last < 1.25 ? (b.n + 1) % 3 : 0;
 b.last = now;
 b.k = b.n;
 b.t = 0;
 b.pace = PACE[id] || 1;
 b.from = b.v.slice();
 b.hold = 0;
 b.back = b.landed = false;
}
export const blowOff = p => {
 if (p.bl) p.bl.k = -1;
};
/** every step. True in the one step in which the head of the tool arrives */
export function stepBlow(p, d) {
 const b = p.bl;
 if (!b || b.k < 0) return false;
 const was = b.t;
 // what it hits stops it for a moment
 if (b.hold > 0) {
  b.hold -= d;
  d *= 0.07;
 }
 b.t += d / b.pace;
 const L = LAND[b.k];
 if (!b.landed && was < L && b.t >= L) {
  b.landed = true;
  return true;
 }
 const ks = K[b.k];
 if (b.t >= ks[ks.length - 1][0]) b.k = -1;
 return false;
}
/** it met something: soft gives way after a moment, hard throws the tool back */
export function met(p, hard) {
 const b = state(p);
 b.hold = hard ? 0.03 : 0.075;
 b.back = hard;
}
const ownBy = (b, k) => {
 for (let i = 0; i < 6; i++) own6[i] = k * lerp(OWN[0][i], OWN[1][i], b.up);
 return own6;
};
/** where the hand and the tool are now. ready: 0 to 1, something is near */
export function blowPose(p, d, now) {
 const b = state(p),
  busy = b.k >= 0;
 b.up = lerp(b.up, busy || now - b.last < 3 || p.foeN || p.q?.aim ? 1 : 0, ease(busy ? 14 : 5, d));
 if (busy) {
  let t = b.t;
  const L = LAND[b.k];
  // off a wall: the same way back, slower
  if (b.back && t > L) t = max(0.12, L - (t - L) * 0.55);
  const o = curve(K[b.k], b.from, t);
  for (let n = 0; n < N; n++) b.v[n] = o[n];
 } else {
  const k = ease(9, d);
  for (let n = 0; n < N; n++) b.v[n] = lerp(b.v[n], lerp(LOW[n], READY[n], b.up), k);
 }
 b.two = lerp(b.two, busy || b.up > 0.6 ? 1 : 0, ease(busy ? 20 : 7, d));
 const v = b.v;
 return {
  h: a_.set(v[0], v[1], v[2]),
  d: b_.set(v[3], v[4], v[5]).normalize(),
  n: c_.set(v[6], v[7], v[8]).normalize(),
  tw: v[9],
  lean: v[10],
  view: [v[11], v[12], v[13]],
  two: b.two,
  // for the own view, not in a blow
  own: ownBy(b, (b.ow = lerp(b.ow ?? 1, busy ? 0 : 1, ease(busy ? 18 : 6, d)))),
  // for the others: how far the knees give, and how far the left foot goes ahead
  sink: (b.sk = lerp(b.sk || 0, b.up * 0.12 + max(0, v[10]), ease(7, d))),
  step: (b.st = lerp(b.st || 0, busy ? 1 : b.up * 0.4, ease(busy ? 11 : 5, d))),
  busy
 };
}
/** how a tool lies in the hand: its head along d, its edge ahead on the way round n */
export function lay(q, d, n) {
 z_.copy(d).negate();
 y_.crossVectors(n, d).negate();
 if (y_.lengthSq() < 1e-4) y_.set(0, 1, 0);
 y_.addScaledVector(z_, -y_.dot(z_)).normalize();
 x_.crossVectors(y_, z_);
 return q.setFromRotationMatrix(m_.makeBasis(x_, y_, z_));
}
/** elbow of an arm from S to H, bent towards `pole`. The fist never bends further over than a wrist can */
export function bend(S, H, d, pole, e) {
 const U = 0.3,
  F = 0.285;
 x_.subVectors(H, S);
 const l = clamp(x_.length(), 0.06, U + F - 0.004);
 x_.normalize();
 const a = clamp((U * U + l * l - F * F) / (2 * l), -U, U);
 y_.copy(pole).addScaledVector(x_, -pole.dot(x_)).normalize();
 e.copy(S)
  .addScaledVector(x_, a)
  .addScaledVector(y_, Math.sqrt(max(0, U * U - a * a)));
 // from the hand to the elbow, against the handle
 z_.subVectors(e, H);
 const f = z_.length() || 1,
  c = z_.dot(d) / f,
  M = 0.62;
 if (abs(c) > M) {
  z_.addScaledVector(d, -c * f);
  const w = z_.length() || 1;
  z_.multiplyScalar((f * Math.sqrt(1 - M * M)) / w).addScaledVector(d, Math.sign(c) * M * f);
  e.copy(H).add(z_);
 }
 return e;
}
