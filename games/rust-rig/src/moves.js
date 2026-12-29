// Recorded movements (assets/moves.bin, made by tools/moves.mjs) and how they are mixed. Knows nothing of bodies: it gives 42 numbers
// for one moment, and body.js puts them on whoever it is, thin or huge. All lengths are in leg lengths.
import {smooth, clamp, floor, abs} from './core.js';
import raw from '../assets/moves.bin';
/** debug page: off = the old movement by formula, for before and after */
export const MOVES = {on: true};
/** how far beside the middle the recorded figure has its ankles when it just stands */
export let WIDE = 0;
const N = 42,
 CLIP = {};
/* where what is: */
export const HIP = 0, // from the place of the hips with straight legs
 ANK = 12, // two ankles, against their place when standing
 SOLE = 18, // which way the two soles look
 KNEE = 24, // which way the two knees bend
 UARM = 30, // two upper arms and
 FARM = 36; // two forearms, seen from the chest
// 3, 6, 9: turns of pelvis, chest and head, kept apart as whole quaternions in q
{
 const v = new DataView(raw.buffer, raw.byteOffset, raw.byteLength),
  n = v.getUint32(0, true);
 let at = 4 + n;
 const J = JSON.parse(new TextDecoder().decode(raw.subarray(4, at)));
 WIDE = J.wide;
 for (const h of J.list) {
  const a = new Float32Array(h.f * N);
  for (let k = 0; k < N; k++) {
   const s = k < 3 || (k >= 12 && k < 18) ? 1 / 8192 : 1 / 32000;
   for (let i = 0; i < h.f; i++, at += 2) a[i * N + k] = v.getInt16(at, true) * s;
  }
  CLIP[h.n] = {...h, a};
 }
}
export const clip = n => CLIP[n];
const T = new Float64Array(N),
 Q = new Float64Array(4),
 Z = new Float64Array(4),
 root = (o, a, i) => {
  o[0] = a[i];
  o[1] = a[i + 1];
  o[2] = a[i + 2];
  o[3] = Math.sqrt(Math.max(0, 1 - o[0] * o[0] - o[1] * o[1] - o[2] * o[2]));
 };
/** a mixture: o = the 42 numbers, q = pelvis, chest, head as quaternions, w = how much is in it */
const mixture = () => ({o: new Float64Array(N), q: new Float64Array(12), w: 0});
const empty = M => {
 M.o.fill(0);
 M.q.fill(0);
 M.w = 0;
};
/** adds a movement: u = how far through it (0..1), w = how much of it, mir = left and right the other way round, k = longer or shorter steps */
function add(M, c, u, w, mir, k = 1) {
 if (w < 1e-4) return;
 const x = c.loop ? (u - floor(u)) * c.f : clamp(u, 0, 1) * (c.f - 1),
  i = min_(floor(x), c.f - 1),
  h = c.loop ? (i + 1) % c.f : min_(i + 1, c.f - 1),
  e = x - i,
  A = i * N,
  B = h * N,
  a = c.a;
 for (let n = 0; n < N; n++) T[n] = a[A + n] + (a[B + n] - a[A + n]) * e;
 // hips and feet together, so a foot on the ground still goes back as evenly as before. Short steps are low ones
 if (k !== 1) {
  for (let n = 2; n < SOLE; n += n < ANK ? ANK : 3) T[n] *= k;
  const y = 0.45 + 0.55 * min_(k, 1);
  T[ANK + 1] *= y;
  T[ANK + 4] *= y;
 }
 for (let n = 0; n < 3; n++) {
  root(Q, a, A + 3 + n * 3);
  root(Z, a, B + 3 + n * 3);
  const s = Q[0] * Z[0] + Q[1] * Z[1] + Q[2] * Z[2] + Q[3] * Z[3] < 0 ? -1 : 1;
  for (let r = 0; r < 4; r++) Q[r] += (Z[r] * s - Q[r]) * e;
  if (mir) ((Q[1] = -Q[1]), (Q[2] = -Q[2]));
  const q = M.q,
   m = n * 4,
   t = q[m] * Q[0] + q[m + 1] * Q[1] + q[m + 2] * Q[2] + q[m + 3] * Q[3] < 0 ? -w : w;
  for (let r = 0; r < 4; r++) q[m + r] += Q[r] * t;
 }
 const o = M.o;
 if (mir) {
  o[0] -= T[0] * w;
  o[1] += T[1] * w;
  o[2] += T[2] * w;
  for (let n = 12; n < N; n += 6)
   for (let r = 0; r < 6; r += 3) {
    const f = n + 3 - r;
    o[n + r] -= T[f] * w;
    o[n + r + 1] += T[f + 1] * w;
    o[n + r + 2] += T[f + 2] * w;
   }
 } else for (let n = 0; n < N; n++) o[n] += T[n] * w;
 M.w += w;
}
const min_ = (a, b) => (a < b ? a : b),
 unit = (o, i, n) => {
  let s = 0;
  for (let k = 0; k < n; k++) s += o[i + k] * o[i + k];
  s = 1 / (Math.sqrt(s) || 1);
  for (let k = 0; k < n; k++) o[i + k] *= s;
 };
function ready(M) {
 const k = 1 / (M.w || 1);
 for (let i = 0; i < 3; i++) M.o[i] *= k;
 for (let i = ANK; i < SOLE; i++) M.o[i] *= k;
 for (let i = SOLE; i < N; i += 3) unit(M.o, i, 3);
 for (let i = 0; i < 3; i++) unit(M.q, i * 4, 4);
 return M;
}
// ---------------------------------------------------------------- who moves how
const STAND = ['zstand1', 'zstand2', 'zhurt', 'ztired'],
 WALK = ['zwalk1', 'zwalk2', 'zwalk3', 'zdrunk', 'zlimp'],
 WHO = {
  runner: {stand: STAND, walk: WALK, run: ['zrun', 'zsprint']},
  brute: {stand: ['zstand1'], walk: ['zwalk3', 'zwalk1'], run: ['zrun'], slow: 0.7},
  hauler: {stand: ['zstand1'], walk: ['zwalk3'], run: ['zrun'], slow: 0.6},
  lantern: {stand: ['zhurt', 'ztired'], walk: ['zdrunk', 'zlimp'], run: ['zwalk1']},
  caller: {stand: ['zstand2'], walk: ['zwalk1', 'zdrunk'], run: ['zrun']}
 };
const luck = (s, k) => {
 const x = Math.sin(s * 12.9898 + k * 78.233) * 43758.5453;
 return x - floor(x);
};
/** the movements of one body. Nothing for those who move in another way */
export function mover(kind, seed) {
 const W = WHO[kind];
 if (!W) return null;
 const M = mixture();
 let stand, walk, run, mir, rate, u, ti;
 const me = {
  M,
  /** number s from now on: neighbours in the row never get the same walk, the same stand or the same leg */
  as(s) {
   stand = CLIP[W.stand[s % W.stand.length]];
   walk = CLIP[W.walk[(s * 2 + (s >> 3)) % W.walk.length]];
   run = CLIP[W.run[s % W.run.length]];
   mir = ((s >> 1) + (s >> 3)) % 2 > 0;
   rate = (0.8 + 0.35 * luck(s, 4)) * (W.slow || 1);
   u = luck(s, 5);
   ti = luck(s, 6);
  },
  get walk() {
   return walk.n;
  },
  get round() {
   return u;
  },
  /** d seconds later: `way` = how far it really went ahead since then and `spd` = its speed, both in legs */
  step(d, way, spd) {
   const go = smooth(0.06, 0.42, spd),
    fast = smooth(1.1, 2.4, spd),
    // faster than it was recorded: half of it with longer steps, half with quicker ones
    len = c => clamp(Math.sqrt((spd * c.s) / c.way), 0.42, 1.3),
    kw = len(walk),
    kr = len(run);
   ti += (d * rate) / stand.s;
   // the round goes on by the way that was made, so the foot on the ground stays where it is
   u += way / (walk.way * kw + (run.way * kr - walk.way * kw) * fast);
   if (abs(u) > 64) u -= floor(u);
   empty(M);
   add(M, stand, ti, 1 - go, mir);
   add(M, walk, u, go * (1 - fast), mir, kw);
   add(M, run, u, go * fast, mir, kr);
   return ready(M);
  }
 };
 me.as(seed);
 return me;
}
