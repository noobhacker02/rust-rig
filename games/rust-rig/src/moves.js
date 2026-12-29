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
  e = x - i,
  at = n => (c.loop ? (n + c.f) % c.f : clamp(n, 0, c.f - 1)) * N,
  A = at(i - 1),
  B = at(i),
  C = at(i + 1),
  D = at(i + 2),
  // a curve through the pictures, no straight lines from one to the next: those give a jerk at every picture
  kd = (e * e * (e - 1)) / 2,
  ka = (-e * (e - 1) * (e - 1)) / 2,
  kb = 1 - e * e * (2.5 - 1.5 * e),
  kc = 1 - ka - kb - kd,
  a = c.a;
 for (let n = 0; n < N; n++) T[n] = a[A + n] * ka + a[B + n] * kb + a[C + n] * kc + a[D + n] * kd;
 // hips and feet together, so a foot on the ground still goes back as evenly as before. Short steps are low ones
 if (k !== 1) {
  for (let n = 2; n < SOLE; n += n < ANK ? ANK : 3) T[n] *= k;
  const y = 0.45 + 0.55 * min_(k, 1);
  T[ANK + 1] *= y;
  T[ANK + 4] *= y;
 }
 for (let n = 0; n < 3; n++) {
  root(Q, T, 3 + n * 3);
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
// how they stand: one movement, or two of them and how much of the second. The deep squats alone are for those who eat
const STAND = [['zstand2'], ['zhurt'], ['zstand1', 'zstand2', 0.55], ['ztired', 'zhurt', 0.5]],
 // zombie-walk-2 is not here: its body goes in jerks and stands still in between, at an even speed its feet would slide
 WALK = ['zwalk1', 'zdrunk', 'zwalk3', 'zlimp'],
 WHO = {
  runner: {stand: STAND, walk: WALK, run: ['zrun', 'zsprint']},
  brute: {stand: [['zstand1', 'zstand2', 0.6]], walk: ['zwalk3', 'zwalk1'], run: ['zrun'], slow: 0.7},
  hauler: {stand: [['zstand1', 'zstand2', 0.7]], walk: ['zwalk3'], run: ['zrun'], slow: 0.6},
  lantern: {stand: [['zhurt'], ['ztired', 'zhurt', 0.6]], walk: ['zdrunk', 'zlimp'], run: ['zrun']},
  caller: {stand: [['zstand2']], walk: ['zwalk1', 'zdrunk'], run: ['zrun']}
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
 let stand,
  stand2,
  share,
  walk,
  run,
  mir,
  rate,
  u,
  ti,
  sp = 0,
  on = 0,
  feet = 0,
  down = false,
  pace = 1;
 const me = {
  M,
  /** number s from now on: neighbours in the row never get the same walk, the same stand or the same leg */
  as(s) {
   const st = W.stand[(s * 3 + (s >> 2)) % W.stand.length];
   stand = CLIP[st[0]];
   stand2 = CLIP[st[1]];
   share = stand2 ? st[2] : 0;
   walk = CLIP[W.walk[s % W.walk.length]];
   run = CLIP[W.run[(s >> 1) % W.run.length]];
   mir = ((s >> 2) + (W.walk.length < 4 ? s >> 1 : 0)) % 2 > 0;
   rate = (0.8 + 0.35 * luck(s, 4)) * (W.slow || 1);
   u = luck(s, 5);
   ti = luck(s, 6);
   on = luck(s, 7) * 60;
  },
  get walk() {
   return walk.n;
  },
  get round() {
   return u;
  },
  /** did a foot come down since this was asked last? */
  get foot() {
   const f = down;
   down = false;
   return f;
  },
  /** how fast it steps, against how fast it was recorded */
  get pace() {
   return pace;
  },
  /** d seconds later: `way` = how far it really went ahead since then and `spd` = its speed, both in legs */
  step(d, way, spd) {
   // nobody is in another gait from one picture to the next: a third of a second from standing to running
   sp += (spd - sp) * (1 - Math.exp(-(spd > sp ? 9 : 7) * d));
   if (abs(spd - sp) < 1e-3) sp = spd;
   const go = smooth(0.06, 0.42, sp),
    fast = smooth(1.1, 2.4, sp),
    // faster than it was recorded: half of it with longer steps, half with quicker ones
    // (and slower with rather shorter ones: a run in slow motion looks like the moon)
    len = c => {
     const r = (sp * c.s) / c.way;
     return clamp(Math.pow(r, r < 1 ? 0.62 : 0.5), 0.4, 1.3);
    },
    kw = len(walk),
    kr = len(run),
    round = walk.way * kw + (run.way * kr - walk.way * kw) * fast;
   ti += (d * rate) / stand.s;
   // the round goes on by the way that was made, so the foot on the ground stays where it is
   u += way / round;
   if (d > 0) pace = (abs(way) / round / d) * (walk.s + (run.s - walk.s) * fast);
   // a foot comes down at the beginning and in the middle of every round
   const half = floor(u * 2);
   if (half !== feet) ((feet = half), (down = go > 0.5));
   if (abs(u) > 64) ((u -= floor(u)), (feet = floor(u * 2)));
   empty(M);
   add(M, stand, ti, (1 - go) * (1 - share), mir);
   if (share) add(M, stand2, (ti * stand.s) / stand2.s, (1 - go) * share, mir);
   add(M, walk, u, go * (1 - fast), mir, kw);
   add(M, run, u, go * fast, mir, kr);
   ready(M);
   // the weight goes from one leg to the other and back, never in the same time. The feet stay, body.js sees to that
   on += d;
   const w = 1 - go,
    x = Math.sin(on * 0.9 + ti) * 0.7 + Math.sin(on * 0.53 + rate * 40) * 0.5;
   M.o[0] += 0.036 * x * w;
   M.o[1] -= 0.012 * abs(x) * w;
   M.o[2] += 0.016 * Math.sin(on * 0.71 + rate * 9) * w;
   return M;
  }
 };
 me.as(seed);
 return me;
}
