// The front of a car in the yard, put on by hand: once it is chosen (gear.js, page `nose`) it lies before the bumper. Two hands lift it on, then two bolts
// on each side. The car keeps count of it: c.front in cars.js (0: it lies there, 1: it hangs, 2 to 4: so many bolts and one, undefined: it is on).
// All places are in the axes of the car: x to its right, y up from the ground, z to its back.
import {V, G, sin, cos, min, max, abs, PI, clamp, lerp, smooth, ease, rnd} from './core.js';
import {M} from './look.js';
import {S} from './sound.js';
import {rumble} from './input.js';
import {job, offer} from './steps.js';
import {hand} from './hands.js';
import {P} from './players.js';
import {note, save} from './gear.js';
import {CARS, NOSE} from './cars.js';
import {noseOf} from './carbody.js';
import {v3, mix, add, at, way, group, elbow, ratchet, click, frame} from './fitting.js';

const a = v3(),
 e1 = new V.Euler(),
 /** so far out of its hole a bolt stands that is not tight, and how high its head is over the plate */
 PROUD = 0.03,
 HEAD = 0.017,
 /** it leans back a little as long as it lies there, and so far before its place */
 LEAN = 0.12,
 AHEAD = 0.36,
 /** where it is held together with the car, for each front: how far out in halves of the width, how high and how far before the bumper. Then the bar one lifts it by */
 PLATE = {1: [0.5, () => 0.852, -0.16], 2: [0.55, h => h - 0.046, -0.14], 3: [0.53, h => h - 0.05, -0.15], 4: [0.75, h => h - 0.04, -0.05]},
 BAR = {1: () => 0.875, 2: h => h - 0.1, 3: h => h, 4: h => h + 0.1},
 BACK = {1: u => -0.33 + 0.36 * u ** 1.3, 2: () => -0.14, 3: () => -0.06, 4: () => -0.15},
 low = new Map();
/** the lowest point of it while it lies there: that one is on the ground */
function lowest(g, z0) {
 if (!low.has(g)) {
  const A = g.attributes.position;
  let m = 9;
  for (let i = 0; i < A.count; i++) m = min(m, A.getY(i) * cos(LEAN) - (A.getZ(i) - z0) * sin(LEAN));
  low.set(g, m);
 }
 return low.get(g);
}
const sizes = {},
 /** its measures: z the bumper, w half as wide as it is, h the edge of the bonnet, X Y Z the plate, n which front */
 size = c => {
  const n = c.up.ram;
  return (sizes[c.type + n] ??= (() => {
   const {z, w, h} = noseOf(c.type),
    [x, y, d] = PLATE[n];
   return {z, w, h, n, X: x * w, Y: y(h), Z: z + d};
  })());
 },
 /** the four bolts in their order: the right hand's side first. s: which side of the car */
 BOLTS = [
  [-1, 0.05],
  [-1, -0.05],
  [1, -0.05],
  [1, 0.05]
 ],
 boltAt = (s, i) => [BOLTS[i][0] * s.X + BOLTS[i][1], s.Y, s.Z],
 meshOf = c => c.kit?.['ram' + c.up.ram];
/** the plates and the bolts of this car, made when somebody chooses its first front */
function rigOf(c) {
 return (c.frontRig ??= (() => {
  const g = new V.Group(),
   o = {g, k: 0, busy: false, y: [PROUD, PROUD, PROUD, PROUD], turn: [0, 0, 0, 0]};
  o.plate = [-1, 1].map(() => group(g, k => (k.rb(M.steel, 0, -0.005, 0, 0.17, 0.01, 0.075, 0.003), k.rb(M.steel, 0, -0.03, 0.03, 0.17, 0.05, 0.01, 0.003))));
  o.bolt = BOLTS.map(() =>
   group(g, k => {
    k.cyl(M.zinc, 0, 0.0075, 0, 0.0145, 0.0145, 0.015, 0, 0, 0, 6);
    k.cyl(M.steel, 0, 0.001, 0, 0.021, 0.021, 0.003, 0, 0, 0, 16);
    k.cyl(M.steel, 0, -0.022, 0, 0.0065, 0.0065, 0.045, 0, 0, 0, 8);
   })
  );
  g.traverse(o => (o.castShadow = false));
  c.g.add(g);
  return o;
 })());
}
/** k of the way from the ground to its place: first up, then in over the bumper, and down on it */
function place(c, k) {
 const m = meshOf(c),
  s = size(c),
  up = smooth(0, 0.6, k),
  t = LEAN * (1 - smooth(0.2, 0.8, k)),
  y = lerp(0.012 - lowest(m.geometry, s.z), 0.07, up) * (1 - smooth(0.86, 1, k) ** 2),
  z = -AHEAD * (1 - smooth(0.34, 0.84, k));
 m.rotation.set(t, 0, 0);
 // turned about the bumper, not about the middle of the car
 m.position.set(0, y + s.z * sin(t), s.z - s.z * cos(t) + z);
}
/** a place on the front, wherever it is now */
const on = (c, q) => {
 const m = meshOf(c);
 m.updateMatrix();
 a.set(...q).applyMatrix4(m.matrix);
 return [a.x, a.y, a.z];
};
/** chosen: it lies there now */
export function layFront(c) {
 if (!c.up.ram) return;
 c.front = 0;
 const o = rigOf(c);
 o.k = 0;
 place(c, 0);
}
/** once per picture, before the hands */
export function drawFronts(d) {
 for (const c of CARS) {
  const o = c.front !== undefined ? rigOf(c) : c.frontRig;
  if (!o) continue;
  const n = c.front,
   m = c.up.ram ? meshOf(c) : null;
  // (another front, another trip, or a front from a garage: then there are no bolts of ours)
  if (!m || !m.visible || (n === undefined && o.of !== m)) {
   o.g.visible = false;
   if (m && n === undefined) (m.position.set(0, 0, 0), m.rotation.set(0, 0, 0));
   continue;
  }
  o.of = m;
  // whoever drives off without lifting it on leaves it behind
  if (n === 0 && c.who[0] && abs(c.spd) > 0.8) {
   c.fit('ram', 0);
   if (c.who[0].on) note(c.who[0], 'The front was not on. It stays here');
   continue;
  }
  const s = size(c);
  if (n > 0 || n === undefined) o.k = 1;
  else if (!o.busy) o.k = max(0, o.k - 2.6 * d);
  place(c, o.k);
  o.g.visible = n !== 0;
  for (const i of [0, 1]) o.plate[i].position.set((i ? 1 : -1) * s.X, s.Y, s.Z);
  for (let i = 0; i < 4; i++) {
   if (!o.busy) o.y[i] = n === undefined || n > i + 1 ? 0 : PROUD;
   const [x, y, z] = boltAt(s, i);
   o.bolt[i].position.set(x, y + o.y[i], z);
   o.bolt[i].rotation.y = -o.turn[i];
  }
  o.busy = false;
 }
}
const LIFT = 1.15,
 /** the first bolt has to be fetched, and for the third one the other hand takes over */
 T = [0.5, 0.38, 0.6, 0.42];
job('cfront', {
 name: 'the front of this car',
 k: 'cq',
 body: c => c,
 key: c => CARS.indexOf(c),
 t: c =>
  c.front ? 'go on with the bolts of the ' + NOSE[c.up.ram].n.toLowerCase() : 'lift the ' + NOSE[c.up.ram].n.toLowerCase() + ' on. Press {use}: another one',
 h: () => 99,
 can: (p, c) => !p.carry && c.front !== undefined && c.up.ram > 0,
 near: (l, c, run) => abs(l.x) < c.K.x + (run ? 0.8 : 0.35) && l.z < c.K.z0 + 0.5 && l.z > c.K.z0 - (run ? 2.4 : 1.9),
 at: c => [0, 0.8, size(c).z - 0.1],
 stand(c, J) {
  const s = size(c);
  return [0, s.z - (J.k === 'lift' ? lerp(1.5, 1.22, smooth(0.3, 0.8, J.t / J.T)) : 1.22)];
 },
 next: J =>
  Object.assign(
   J,
   J.part.front
    ? {k: 'bolt' + (J.part.front - 1), n: J.part.front, T: T[J.part.front - 1], last: J.part.front === 4, mid: TURN}
    : {k: 'lift', n: 0, T: LIFT, last: false, mid: HEAVE}
  ),
 fits: J => J.n === J.part.front,
 begin: (p, J) => void (p.fpress = J.part.front === 0 ? [J.part, G.t] : null),
 did(p, J) {
  const c = J.part;
  J.first = false;
  if (J.k === 'lift') {
   c.front = 1;
   S.thud(p.x, p.z, 1.2);
   S.metal(p.x, p.z, 0.9);
   G.shake = max(G.shake, 0.06);
   rumble(p, 170, 0.85);
   p.dv += G.calm ? 0.2 : 0.7;
   return false;
  }
  click(0.66 + 0.05 * J.n);
  S.metal(p.x, p.z, 0.16);
  rumble(p, 60, 0.55);
  p.dv -= G.calm ? 0.1 : 0.35;
  if (++c.front < 5) return false;
  c.front = undefined;
  S.metal(p.x, p.z, 0.7);
  note(p, 'The ' + NOSE[c.up.ram].n.toLowerCase() + ' is on');
  save();
  return true;
 },
 eye(c, W) {
  const s = size(c);
  if (W.step === 'lift' || !W.step) {
   // one looks at what one lifts, and goes along with it over the bumper
   // (the bar of the cage is higher up than the edge of the plough: the hands have to be in the picture)
   const k = smooth(0.25, 0.85, W.u || 0),
    up = max(0, BAR[s.n](s.h) - 0.88);
   return [
    [0, lerp(1.4, 1.62, k) + 0.6 * up, s.z - lerp(1.12, 0.8, k) - 0.35 * up],
    [0, lerp(0.45, 0.8, k) + 1.1 * up, s.z - lerp(0.6, 0.12, k)]
   ];
  }
  const i = +W.step[4],
   x = BOLTS[i][0] * (i === 2 ? smooth(0, 0.4, W.u) * 2 - 1 : 1);
  return [
   [x * s.X * 0.5, s.Y + 0.6, s.z - 0.66],
   [x * s.X * 0.82, s.Y, s.Z]
  ];
 },
 pose(p, W) {
  const c = W.part,
   s = size(c),
   o = rigOf(c),
   u = W.u;
  p.H.work.side = true;
  frame(c);
  const E = (x, y, z) => {
    a.set(x, 0, z)
     .applyEuler(e1.set(0, p.yaw + (p.H?.turn || 0), 0))
     .add(p.cam.position);
    a.y += y;
    c.toLocal(a, a);
    return [a.x, a.y, a.z];
   },
   bar = x => on(c, [x, BAR[s.n](s.h), s.z + BACK[s.n](abs(x) / (s.w * 1.04))]),
   // the right hand of whoever stands before it is on the left side of the car, seen from its seat
   holds = (i, x, open = 0) => {
    const q = bar(x);
    hand(p, i, at(q, v3()), elbow(p, i, v3()), way([i ? 1 : -1, 0, 0.1], v3()), open);
   };
  W.el = [E(-0.42, -0.52, -0.02), E(0.42, -0.52, -0.02)];
  if (W.fin) {
   holds(0, 0.34, 0.5);
   holds(1, -0.34, 0.5);
   return void frame(null);
  }
  if (W.step === 'lift') {
   o.busy = true;
   o.k = smooth(0.2, 0.98, u);
   place(c, o.k);
   for (const i of [0, 1]) holds(i, i ? -0.34 : 0.34, u < 0.16 ? 0.6 : 0);
   return void frame(null);
  }
  o.busy = true;
  const i = +W.step[4],
   first = i % 2 === 0,
   go = smooth(0, first ? 0.42 : 0.3, u),
   x = clamp((u - (first ? 0.42 : 0.32)) / (first ? 0.58 : 0.68), 0, 1),
   // a pull, back, and one more
   g = x < 0.42 ? smooth(0, 0.42, x) : x < 0.58 ? 1 - smooth(0.42, 0.58, x) : smooth(0.58, 1, x),
   turn = (x < 0.42 ? g : x < 0.58 ? 1 : 1 + g) / 2,
   r = i < 2 ? 1 : 0,
   B = boltAt(s, i),
   from = first ? add(B, r ? -0.2 : 0.2, 0.12, -0.16) : boltAt(s, i - 1);
  for (let j = 0; j < 4; j++) o.y[j] = j < i ? 0 : PROUD;
  o.y[i] = PROUD * (1 - turn);
  o.turn[i] = turn * 5;
  const q = add(mix(from, B, go), 0, HEAD + lerp(0, o.y[i], go) + 0.05 * sin(PI * go), 0);
  ratchet(p, r, q, r ? PI + 0.35 - 0.95 * g : -0.35 + 0.95 * g);
  if (r) p.H.key = 'ratch';
  else p.H.keyL = 'ratch';
  // the other hand keeps it where it is
  // (near the middle and on the side of the bolt, or one's own eyes would not see it)
  holds(r ? 0 : 1, (r ? -1 : 1) * min(0.17, s.X - 0.26));
  if (r) p.H.keyL = 'holds';
  else p.H.key = 'holds';
  frame(null);
 }
});
const HEAVE = [[0.28, p => S.strain?.(p.x, p.z)]],
 TURN = [
  [0.5, () => S.ratchet()],
  [0.78, () => S.ratchet()]
 ];
/** what there is to do at the front of this car for somebody with free hands. page: opens the list of fronts */
export function frontAt(p, c, page) {
 // a short press while it still lies there: another one. Whoever holds the button lifts it
 // (the clock starts again with every trip: a press from before does not count)
 if (p.fpress && !p.q?.use) {
  const [k, t] = p.fpress;
  p.fpress = null;
  if (k === c && G.t >= t && G.t - t < 0.22 && G.yard && c.front === 0) return void page();
 }
 return c.front === undefined ? null : offer(p, 'cfront', c);
}
