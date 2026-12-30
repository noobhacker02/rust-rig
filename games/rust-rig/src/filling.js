// What goes into a truck or a car: an engine into its bay, petrol into a tank. Jobs in steps (steps.js), built with the same things as the battery
// (fitting.js) and the lamps and doors (panels.js). All places are in the axes of the truck, or of the car whose tank it is: x to its right,
// y up from the ground, z to its back.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {V, G, sin, cos, min, max, abs, hypot, PI, clamp, lerp, smooth, ease, rnd} from './core.js';
import {TR, ENG, W as WINCH} from './truck.js';
import {M, burst} from './look.js';
import {S} from './sound.js';
import {rumble} from './input.js';
import {job, usedUp} from './steps.js';
import {hand, grab} from './hands.js';
import {P, engineMesh, tally} from './players.js';
import {note, save} from './gear.js';
import {CARS} from './cars.js';
import {Kit} from './world.js';
import {CAN} from './cargo.js';
import {v3, mix, add, at, way, Cable, group, elbow, pinch, ratchet, click, spark, frame, FR, bayOpen, DRAW} from './fitting.js';
import {X} from './places.js';

const a = v3(),
 b = v3(),
 e1 = new V.Euler(),
 q0 = new V.Quaternion(),
 m0 = new V.Matrix4(),
 UP = [0, 1, 0],
 norm = ([x, y, z]) => {
  const l = hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
 };

// ---- an engine: over the edge and down into the bay, three bolts, the hose of the radiator with its clamp, a plug, and one cough ----
const LONG = {van: 0.42, diesel: 0.66},
 /** in the bay it is so much bigger than in the arms: it would look lost in there */
 BIG = 1.25,
 /** the bar across the bay on which its front plate comes to lie, and where the middle of the engine is then */
 BAR = [1.082, -2.73],
 seat = e => [0, 0.88, BAR[1] + ((LONG[e] || 0.54) / 2 + 0.07) * BIG],
 /** the three holes in the plate, from the right hand to the left. A bolt stands out so far before it is turned down */
 HOLES = [-0.25, 0, 0.25],
 PROUD = 0.03,
 HEAD = 1.1,
 /** where the hose comes out of the radiator, where its loose end hangs, and the pipe on the engine it belongs on */
 RAD = [0.13, 1.3, -3.0],
 LOOSE = [0.33, 1.19, -2.74],
 PIPE = [0.0875, 1.2, -2.675],
 PDIR = norm([0, 0.62, -0.78]),
 /** the same for the wire */
 WIRE = [-0.3, 1.02, -2.98],
 HANGS = [-0.33, 1.2, -2.86],
 SOCK = [-0.1125, 1.13, -2.68],
 /** the elbows go with the head: left and right of it and below the picture, or one looks into the open end of a sleeve */
 sides = (p, x = 0.44, y = -0.5) => {
  TR.toLocal(p.cam.position, b);
  const c = [b.x, b.y, b.z];
  return [-1, 1].map(s => {
   a.set(s * x, y, 0.05)
    .applyQuaternion(p.cam.quaternion)
    .applyQuaternion(TR.qi);
   return add(c, a.x, a.y, a.z);
  });
 },
 COUGH = 0.62;
let bay = null,
 /** seconds since it coughed */
 cough = 9;
function makeBay() {
 const g = new V.Group();
 bay = {g, e: '', own: null, y: [PROUD, PROUD, PROUD], turn: [0, 0, 0], hose: 0, clamp: 0, wire: 0};
 group(g, k => {
  k.rb(M.steel, 0, BAR[0] - 0.006, BAR[1], 1.02, 0.012, 0.075, 0.003);
  for (const s of [-1, 1]) k.rb(M.steel, s * 0.5, BAR[0] - 0.05, BAR[1], 0.012, 0.1, 0.075, 0.003);
 });
 bay.bolt = HOLES.map(x => {
  const o = group(g, k => {
   k.cyl(M.zinc, 0, 0.0075, 0, 0.0145, 0.0145, 0.015, 0, 0, 0, 6);
   k.cyl(M.steel, 0, 0.001, 0, 0.021, 0.021, 0.003, 0, 0, 0, 16);
   k.cyl(M.steel, 0, -0.022, 0, 0.0065, 0.0065, 0.045, 0, 0, 0, 8);
  });
  o.position.set(x, HEAD, BAR[1]);
  return o;
 });
 bay.h = new Cable(M.rubber, 0.026, 16, 9);
 g.add(bay.h.m);
 // the clamp: a band with a wing to turn. It sits on the hose, y along it
 bay.c = group(g, k => {
  k.cyl(M.zinc, 0, 0, 0, 0.0285, 0.0285, 0.013, 0, 0, 0, 18);
  k.rb(M.zinc, 0, 0, 0.034, 0.02, 0.014, 0.016, 0.002);
 });
 bay.wing = group(bay.c, k => {
  k.cyl(M.steel, 0, 0, 0, 0.0055, 0.0055, 0.03, 0, 0, PI / 2, 8);
  k.rb(M.red, 0.026, 0, 0, 0.022, 0.026, 0.005, 0.002);
 });
 bay.wing.position.set(0.01, 0, 0.036);
 bay.w = new Cable(M.red, 0.0075, 14, 6);
 g.add(bay.w.m);
 bay.p = group(g, k => {
  k.cyl(M.rubber, 0, -0.022, 0, 0.0185, 0.0155, 0.046, 0, 0, 0, 14);
  k.cyl(M.yellow, 0, -0.004, 0, 0.0198, 0.0198, 0.01, 0, 0, 0, 14);
  k.cyl(M.rubber, 0, -0.052, 0, 0.01, 0.008, 0.022, 0, 0, 0, 10);
 });
 g.traverse(o => o.layers.set(0));
 TR.shape.add(g);
 return bay;
}
/** the engine that stands in there is the one that was carried */
function ownEngine(e) {
 const o = bay || makeBay();
 if (o.e === e && o.own) return o;
 if (o.own) TR.shape.remove(o.own);
 o.e = e;
 o.own = engineMesh(e, true);
 o.own.scale.setScalar(BIG);
 o.own.traverse(q => {
  q.castShadow = false;
  q.receiveShadow = true;
  q.layers.set(0);
 });
 TR.shape.add(o.own);
 return o;
}
const lay = (g, q, dir, spin = 0) => {
 g.position.set(...q);
 g.quaternion.setFromUnitVectors(a.set(0, 1, 0), b.set(...dir));
 g.rotateY(spin);
};
/** hose and wire as they are now: k 0 hangs loose, 1 is on. clamp 0 lies back on the hose, 1 is tight */
function drawHose(o) {
 const k = o.hose,
  over = smooth(0, 0.72, k),
  on = smooth(0.72, 1, k),
  dir = norm(mix([0.2, 0.75, -0.4], PDIR, over)),
  q = add(mix(LOOSE, add(PIPE, PDIR[0] * 0.055, PDIR[1] * 0.055, PDIR[2] * 0.055), over), 0, 0.05 * sin(PI * over), 0),
  t = q.map((x, i) => x - PDIR[i] * 0.05 * on);
 o.end = t;
 o.dir = dir;
 o.h.set(
  RAD,
  [0.02, 0.03, 0.13],
  t,
  dir.map(x => x * 0.13)
 );
 lay(o.c, add(t, dir[0] * lerp(0.07, 0.022, o.clamp), dir[1] * lerp(0.07, 0.022, o.clamp), dir[2] * lerp(0.07, 0.022, o.clamp)), dir, 2.9);
 o.wing.rotation.x = o.clamp * 7;
}
function drawWire(o) {
 const k = o.wire,
  over = smooth(0, 0.74, k),
  dir = norm(mix([0.1, -0.9, 0.2], [0, -1, 0], over)),
  q = add(mix(HANGS, add(SOCK, 0, 0.05, 0), over), 0, 0.07 * sin(PI * over) - 0.05 * smooth(0.78, 1, k), 0);
 o.plug = q;
 lay(o.p, q, dir);
 o.w.set(
  WIRE,
  [-0.02, 0.12, 0.03],
  add(q, -dir[0] * 0.06, -dir[1] * 0.06, -dir[2] * 0.06),
  dir.map(x => -x * 0.12)
 );
}
DRAW.push((d, near_) => {
 cough += d;
 const n = TR.fit.engine || 0,
  half = TR.gone.engine && n > 0,
  e = half ? TR.fit.engineE : TR.ownE;
 // another engine since then, or none at all
 if (!half && (TR.gone.engine || TR.eng !== TR.ownE)) TR.ownE = '';
 const on = half || !!TR.ownE;
 if (!on) {
  if (bay?.own) bay.own.visible = false;
 } else {
  const o = ownEngine(e),
   // it hangs in its rubber blocks: the first time it turns it throws itself about
   k = cough < COUGH ? (1 - cough / COUGH) ** 1.5 : 0,
   E = seat(e);
  o.own.visible = near_;
  o.own.position.set(E[0] + (TR.bay?.position.x || 0) + 0.012 * k * sin(cough * 47), E[1] + (TR.bay?.position.y || 0) + 0.014 * k * abs(sin(cough * 38)), E[2]);
  o.own.rotation.set(0, 0, 0.05 * k * sin(cough * 41));
  // and the whole truck with it, once
  if (cough < COUGH + 0.1) TR.shape.quaternion.copy(TR.q).multiply(q0.setFromEuler(e1.set(0, 0, 0.012 * k * sin(cough * 31))));
 }
 // the rest only for somebody who can look in there
 const see = near_ && bayOpen() && (on || TR.gone.engine);
 if (!see) {
  if (bay) bay.g.visible = false;
  return;
 }
 const o = bay || makeBay(),
  done = half ? n : on ? 9 : 0;
 o.g.visible = true;
 for (const i of [0, 1, 2]) {
  const t = done > i + 1;
  o.bolt[i].visible = on;
  if (done && !o.busy) o.y[i] = t ? 0 : PROUD;
  o.bolt[i].position.y = HEAD + o.y[i];
  o.bolt[i].rotation.y = -o.turn[i];
 }
 // let go on the way, it springs back
 if (!o.busy) {
  const s = ease(12, d);
  o.hose = lerp(o.hose, done > 4 ? 1 : 0, done > 4 ? 1 : s);
  o.clamp = lerp(o.clamp, done > 4 ? 1 : 0, done > 4 ? 1 : s);
  o.wire = lerp(o.wire, done > 5 ? 1 : 0, done > 5 ? 1 : s);
 }
 o.busy = false;
 drawHose(o);
 drawWire(o);
});
const ENGINE = [
 {
  k: 'in',
  T: 1.45,
  mid: [[0.3, p => S.strain?.(p.x, p.z)]],
  did(p) {
   TR.fit.engineE = p.carry?.e || 'old';
   usedUp(p);
   S.thud(p.x, p.z, 1.5);
   S.metal(p.x, p.z, 0.9);
   G.shake = max(G.shake, 0.1);
   rumble(p, 190, 0.9);
   p.dv += G.calm ? 0.2 : 0.8;
  }
 },
 ...HOLES.map((x, i) => ({
  k: 'bolt' + i,
  T: i ? 0.42 : 0.5,
  mid: [
   [i ? 0.45 : 0.5, () => S.ratchet()],
   [i ? 0.75 : 0.78, () => S.ratchet()]
  ],
  did(p) {
   click(0.66 + 0.05 * i);
   S.metal(p.x, p.z, 0.14);
   rumble(p, 55, 0.5);
   p.dv -= G.calm ? 0.1 : 0.3;
  }
 })),
 {
  k: 'hose',
  T: 0.66,
  mid: [
   [
    0.55,
    p => {
     S.plug(p.x, p.z);
     rumble(p, 40, 0.35);
    }
   ],
   [0.72, () => S.ratchet()]
  ],
  did(p) {
   S.scrub(p.x, p.z);
   click(0.9);
   rumble(p, 40, 0.3);
  }
 },
 {
  k: 'plug',
  T: 0.46,
  did(p) {
   S.plug(p.x, p.z);
   click(1.1);
   rumble(p, 40, 0.4);
  }
 },
 {
  k: 'cough',
  T: 0.36,
  did(p) {
   const e = TR.fit.engineE || 'old';
   TR.setEngine(e);
   TR.fix('engine', 100);
   delete TR.fit.engineE;
   TR.ownE = e;
   TR.on = false;
   // it turns over once, spits, and stands still again
   cough = 0;
   S.cough?.(p.x, p.z, e);
   at([0.1, 1.42, -2.35], a);
   burst(9, a.x, a.y, a.z, 0.9, {s: 0.2, g: 0.9, l: 1.1, a: 0.42, r: 0.2, gn: 0.2, b: 0.21});
   G.shake = max(G.shake, 0.16);
   rumble(p, 260, 1);
   p.dv += G.calm ? 0.2 : 0.7;
   note(p, 'It turns over. ' + ENG[e].d[0].toUpperCase() + ENG[e].d.slice(1), 5);
   save();
  }
 }
];
/** the eye over the bay, and what it looks at */
const OVER = [
  [0.12, 1.86, -2.86],
  [0.01, 1.1, -2.58]
 ],
 /** the way of the engine: up in front of the chest, over the edge, down between the wings. The last bit it falls */
 path = (u, from, to) => {
  const q = mix(mix(from, [0.2, 1.72, -3.56], smooth(0, 0.33, u)), [0, 1.76, to[2]], smooth(0.27, 0.66, u));
  // the weight: it sinks before it comes up
  q[1] -= 0.05 * sin(PI * clamp(u / 0.2, 0, 1));
  q[1] = lerp(q[1], to[1] + 0.03, smooth(0.6, 0.94, u)) - 0.03 * clamp((u - 0.94) / 0.06, 0, 1) ** 2;
  return q;
 },
 nose = l => l.z < -1.9 && l.z > -5.4 && abs(l.x) < 2.2;
job('engine', {
 name: 'the engine',
 k: 'fe',
 t: (part, p) => (TR.fit.engine ? 'go on with ' : 'fit ') + ENG[TR.fit.engineE || p?.carry?.e || 'old'].n + (TR.fit.engine ? '' : ' in the truck'),
 steps: () => ENGINE,
 can: p => TR.gone.engine && (TR.fit.engine ? !p.carry : p.carry?.k === 'engine'),
 near: nose,
 at: () => [0, 1.12, -2.6],
 stand: () => [0.3, -3.98],
 // up on the bumper with it, or nobody gets it over the edge
 perch: (part, W) => [
  0.36,
  0.84,
  W.step === 'in' ? lerp(-3.86, -3.5, smooth(0.25, 0.65, W.u)) : -3.5,
  W.step === 'in' ? 0.25 + 0.4 * smooth(0.55, 1, W.u) : 0.62
 ],
 eye(part, W) {
  // right in over the edge: the horns of the ram on the radiator stay behind the eye
  if (W.step !== 'in') return OVER;
  // up, over with it, and then the whole back goes down after it. One looks at what one lifts
  const u = W.u,
   up = smooth(0, 0.32, u),
   go = smooth(0.3, 0.68, u),
   dn = smooth(0.62, 1, u),
   q = path(u, [0.3, 1.0, -3.4], [0, 0.88, -2.3]);
  return [mix([0.27, 1.66 + 0.58 * up, lerp(-3.96, -3.2, go)], OVER[0], dn), mix([q[0], q[1] + 0.3, q[2]], OVER[1], dn)];
 },
 carry(p, W, A, Q) {
  const u = W.u,
   w = smooth(0, 1, W.w),
   E = seat(p.carry.e),
   l = TR.toLocal(A, v3());
  if (!W.was?.q || !u) W.was = {p: [l.x, l.y, l.z], q: Q.clone().premultiply(TR.qi)};
  // it swings a little as long as it hangs
  const sw = (1 - smooth(0.86, 0.95, u)) * smooth(0.1, 0.3, u) * (G.calm ? 0.4 : 1),
   q = path(u, W.was.p, E);
  q[0] += 0.012 * sw * sin(W.t * 5.1);
  A.lerp(TR.toWorld(a.set(...q), b), w);
  q0.setFromEuler(e1.set(0.05 * sw * sin(W.t * 4.3), 0, 0.045 * sw * sin(W.t * 5.1 + 1)));
  Q.slerp(
   W.was.q
    .clone()
    .slerp(q0, smooth(0.28, 0.7, u))
    .premultiply(TR.q),
   w
  );
  p.hm[p.hk].scale.setScalar(lerp(1, BIG, smooth(0.2, 0.72, u) * w));
  W.el = sides(p);
 },
 hold(p, W, A, Q) {
  // by its rings, and while it turns round to the two sides of the air filter
  const e = p.carry.e,
   L = (LONG[e] || 0.54) * 0.38,
   s = p.hm[p.hk].scale.x,
   k = smooth(0.3, 0.66, W.u),
   r = (e === 'v8' ? 0.15 : 0.1) + 0.012,
   top = e === 'v8' ? 0.3 : 0.33;
  for (const i of [0, 1]) {
   const f = i ? 1 : -1,
    h = v3()
     .set(...mix([0, 0.335, f * L], [-f * r, top, 0.02], k))
     .multiplyScalar(s)
     .applyQuaternion(Q)
     .add(A);
   hand(
    p,
    i,
    h,
    elbow(p, i, v3()),
    v3()
     .set(...mix([0.3, 0, -f * 0.4], [f * 0.3, 0, 1], k))
     .applyQuaternion(Q),
    0.12
   );
  }
  p.H.key = 'jobin';
 },
 pose(p, W) {
  const u = W.u,
   o = bay || makeBay(),
   step = W.step;
  W.el = sides(p);
  o.busy = true;
  if (W.fin || step === 'cough') {
   // the flat hand on it: does it live?
   const k = W.fin ? 1 : smooth(0, 0.6, u);
   hand(p, 1, at([-0.1, 1.33 + 0.05 * (1 - k), -2.46], v3()), elbow(p, 1, v3()), way([0.4, 0, 1], v3()), 1);
   hand(p, 0, at([0.33, 1.46, -3.1], v3()), elbow(p, 0, v3()), way([-0.9, 0, 0.3], v3()), 0.9);
   return;
  }
  // the left hand holds it down by the filter while the right one works
  const steady = () => hand(p, 0, at([0.13, 1.27, -2.5], v3()), elbow(p, 0, v3()), way([-0.4, 0.1, 1], v3()), 0.35);
  if (step.startsWith('bolt')) {
   const i = +step[4],
    go = smooth(0, i ? 0.32 : 0.4, u),
    x = clamp((u - (i ? 0.34 : 0.42)) / (i ? 0.66 : 0.58), 0, 1),
    // a pull, back, and one more
    s = x < 0.42 ? smooth(0, 0.42, x) : x < 0.58 ? 1 - smooth(0.42, 0.58, x) : smooth(0.58, 1, x),
    turn = (x < 0.42 ? s : x < 0.58 ? 1 : 1 + s) / 2,
    from = i ? HOLES[i - 1] : -0.42;
   for (let j = 0; j < 3; j++) o.y[j] = j < i ? 0 : PROUD;
   o.y[i] = PROUD * (1 - turn);
   o.turn[i] = turn * 5;
   const q = [lerp(from, HOLES[i], go), HEAD + 0.017 + lerp(i ? 0 : 0.09, o.y[i], go) + 0.06 * sin(PI * go), BAR[1]];
   ratchet(p, 1, q, PI - 0.35 + 0.95 * s);
   p.H.key = 'ratch';
   steady();
  } else if (step === 'hose') {
   for (let j = 0; j < 3; j++) o.y[j] = 0;
   o.hose = smooth(0.18, 0.56, u);
   o.clamp = smooth(0.62, 1, u);
   drawHose(o);
   // the left one brings it, the right one slides the clamp down and turns it tight
   pinch(p, 0, add(o.end, o.dir[0] * 0.05, o.dir[1] * 0.05, o.dir[2] * 0.05), o.dir, u < 0.16 ? 0.5 : 0.12);
   if (u < 0.32) {
    // (the ratchet goes back to the belt first)
    const k = smooth(0, 0.32, u);
    ratchet(p, 1, mix([HOLES[2], HEAD + 0.017, BAR[1]], [-0.5, 1.12, -3.2], k), PI + 0.6 + 0.5 * k, 0.1 * sin(PI * k));
    p.H.key = 'ratch';
    return;
   }
   const k = smooth(0.32, 0.62, u),
    c = o.c.position;
   pinch(p, 1, mix([-0.5, 1.2, -3.2], [c.x - 0.04, c.y + 0.01, c.z - 0.02], k), norm([0.3, 0.8, -0.3 + 0.9 * sin(o.clamp * 7)]), k < 1 ? 0.4 : 0);
  } else {
   o.hose = o.clamp = 1;
   o.wire = smooth(0.2, 1, u);
   drawWire(o);
   pinch(p, 1, add(o.plug, 0, 0.026, 0), UP, u < 0.16 ? 0.5 : 0);
   steady();
  }
 }
});

// ---- petrol: cap off, the hose of the can in, it runs, the last drops, cap on ----
/** litres a second */
const RATE = 10,
 /** the mouth of the truck's tank: a bent pipe beside the bed (truckbody.js). a: which way it looks, s: on which side of the truck */
 MOUTH = {n: [-1.325, 0.965, 1.76], a: norm([-0.16, 1, 0]), s: -1},
 /** the same for every car, measured on its body: x of the skin, height, along, and how the skin leans there */
 CAPS = {
  pickup: [1.003, 0.9, 2.09, 0],
  crew: [1.003, 0.9, 2.38, 0],
  jeep: [0.936, 0.9, 0.75, 0],
  bus: [1.023, 0.96, 1.15, -0.07],
  box: [1.131, 1.08, 1.09, 0.27],
  van: [1.073, 1.02, 1.15, -0.04],
  sedan: [0.906, 0.9, 0.7, 0.31],
  muscle: [0.934, 0.9, 0.99, 0.3],
  estate: [0.943, 0.78, 0.82, 0.34],
  hatch: [0.83, 0.9, 0.81, 0.31],
  buggy: [0.6, 0.92, 0.86, 0.3],
  tanker: [1.18, 0.9, 0.63, 0]
 },
 fits_ = part => (part === 'fuel' ? TR.fit : (part.c.caps ||= {})),
 slot = part => (part === 'fuel' ? 'fuel' : 'cap' + part.i),
 open = part => fits_(part)[slot(part)] || 0,
 amount = part => (part === 'fuel' ? TR.fuel : part.c.fuel),
 full = part => (part === 'fuel' ? TR.tank || 100 : part.c.K.tank),
 room = part => max(0, full(part) - amount(part)),
 mouth = part => (part === 'fuel' ? MOUTH : part.m),
 /** where the pipe of the can is, and how its hose hangs when nobody pours (players.js draws it so) */
 STUB = [0, 0.29, -0.13],
 LAST = 0.05;
/** the two tanks of a car, left and right */
export function tanksOf(c) {
 // cars are used again on the next trip (cars.js, init gives them a new look): their caps are on then
 if (c.capLook !== c.look) {
  c.capLook = c.look;
  c.caps = null;
 }
 return (c.tanks ||= [0, 1].map(i => {
  const [x, y, z, ny] = CAPS[c.type] || [c.K.x, 0.9, (c.K.wh?.[1]?.[1] || 1.4) - 0.7, 0.1],
   s = i ? 1 : -1;
  return {c, i, m: {n: [s * x, y, z], a: norm([s, ny, 0]), s}, toString: () => c.type + i};
 }));
}
/** the cap itself, and the plate with the open pipe in it that is let into the skin of a car */
const RISE = 0.012,
 CAP = k => {
  k.cyl(M.red, 0, 0.011, 0, 0.043, 0.046, 0.022, 0, 0, 0, 20);
  for (let i = 0; i < 10; i++) k.rb(M.red, sin(i * 0.6283) * 0.045, 0.011, cos(i * 0.6283) * 0.045, 0.01, 0.02, 0.006, 0.002, 0, i * 0.6283);
  k.rb(M.steel, 0, 0.03, 0, 0.066, 0.018, 0.012, 0.004);
  k.cyl(M.rubber, 0, -0.006, 0, 0.032, 0.03, 0.014, 0, 0, 0, 16);
 },
 PLATE = k => {
  k.cyl(M.steel, 0, -0.004, 0, 0.075, 0.08, 0.012, 0, 0, 0, 24);
  k.cyl(M.steel, 0, 0.004, 0, 0.04, 0.042, 0.012, 0, 0, 0, 20);
  k.cyl(M.rubber, 0, 0.0085, 0, 0.032, 0.032, 0.006, 0, 0, 0, 20);
 };
/** both, shut, in one piece: all there is to see of it from a few steps away. One thing to draw for each side of a car, not six */
let shutG = null,
 shutM = null;
function shutMesh(part) {
 if (!shutG) {
  const all = [],
   c = new V.Color();
  for (const [make, y] of [
   [PLATE, 0],
   [CAP, RISE]
  ]) {
   const k = new Kit();
   make(k);
   for (const [m, L] of k.m)
    for (const g of L) {
     const n = g.attributes.position.count,
      q = new Float32Array(n * 3);
     c.set(m === M.red ? '#87271d' : m === M.steel ? '#4a4c4f' : '#1a1a1c');
     for (let i = 0; i < n; i++) c.toArray(q, i * 3);
     g.setAttribute('color', new V.BufferAttribute(q, 3));
     all.push(g.translate(0, y, 0));
    }
  }
  shutG = mergeGeometries(all);
  shutM = new V.MeshStandardMaterial({vertexColors: true, roughness: 0.6, metalness: 0.3});
 }
 const m = new V.Mesh(shutG, shutM);
 m.receiveShadow = true;
 lay(m, part.m.n, part.m.a);
 part.c.g.add(m);
 return m;
}
let truckCap = null;
/** cap k 0 to 1 on its way from the mouth to where it hangs, and the chain it hangs on */
function makeCap(part) {
 const car = part !== 'fuel',
  par = car ? part.c.g : TR.shape,
  o = {part, p: null, u: 0, spin: 0, v: 0, t: 9};
 o.g = group(par, CAP);
 o.w = new Cable(M.steel, 0.0028, 12, 4);
 par.add(o.w.m);
 if (car) {
  const m = part.m;
  o.plate = group(par, PLATE);
  lay(o.plate, m.n, m.a);
 }
 for (const g of [o.g, o.w.m, o.plate]) g?.traverse(q => (q.layers.set(0), (q.castShadow = false)));
 if (car) part.cap = o;
 else truckCap = o;
 return o;
}
const capOf = part => (part === 'fuel' ? truckCap : part.cap) || makeCap(part);
/** where the cap hangs on its chain: beside the pipe, on the outside */
const hangs = part => {
 const {n, a: x, s} = mouth(part);
 return part === 'fuel'
  ? {q: [n[0] - 0.03, n[1] - 0.115, n[2] - 0.075], d: norm([-1, 0.25, -0.2])}
  : // (further down the skin of many cars stands further out)
    {q: [n[0] + s * (0.03 + 0.15 * max(0, x[1] / abs(x[0]))), n[1] - 0.15, n[2] + s * 0.05], d: norm([s, 0.12, 0])};
};
/** the cap at q, its top along d, turned by spin. The chain goes along */
function putCap(o, q, d, spin) {
 const {n, a: x, s} = mouth(o.part);
 o.q = q;
 o.d = d;
 o.spin = spin;
 lay(o.g, q, d, spin);
 const f = add(n, s * 0.036, -0.03, s * 0.012),
  t = add(q, 0, -0.004, 0);
 o.w.set(f, [s * 0.03, -0.05, 0], t, [d[0] * 0.02 + s * 0.02, -0.05, 0]);
}
function restCap(o, d) {
 const {n, a: x} = mouth(o.part);
 if (!open(o.part)) {
  putCap(o, add(n, x[0] * RISE, x[1] * RISE, x[2] * RISE), x, o.spin);
  return;
 }
 const h = hangs(o.part),
  k = ease(16, d);
 putCap(o, mix(o.q || h.q, h.q, k), norm(mix(o.d || h.d, h.d, k)), o.spin);
}
/** the dial on the truck's tank */
let dial = null;
function makeDial() {
 const cv = document.createElement('canvas'),
  x = cv.getContext('2d');
 cv.width = cv.height = 128;
 x.fillStyle = '#8f8b79';
 x.fillRect(0, 0, 128, 128);
 x.strokeStyle = '#1b1b19';
 x.translate(64, 70);
 for (let i = 0; i <= 8; i++) {
  const w = lerp(-1.9, 1.9, i / 8);
  x.lineWidth = i % 4 ? 3 : 6;
  x.beginPath();
  x.moveTo(sin(w) * (i % 4 ? 43 : 38), -cos(w) * (i % 4 ? 43 : 38));
  x.lineTo(sin(w) * 52, -cos(w) * 52);
  x.stroke();
 }
 x.strokeStyle = '#b3261a';
 x.lineWidth = 7;
 x.beginPath();
 x.arc(0, 0, 47, -PI / 2 - 1.9, -PI / 2 - 1.3);
 x.stroke();
 x.fillStyle = '#1b1b19';
 x.font = 'bold 22px sans-serif';
 x.textAlign = 'center';
 x.fillText('E', -30, 42);
 x.fillText('F', 30, 42);
 const t = new V.CanvasTexture(cv);
 t.colorSpace = V.SRGBColorSpace;
 dial = {g: new V.Group()};
 group(dial.g, k => {
  k.cyl(M.steel, 0, -0.012, 0, 0.058, 0.06, 0.03, 0, 0, 0, 28);
  k.rb(M.steel, 0, -0.04, 0.02, 0.05, 0.05, 0.02, 0.004);
 });
 const f = new V.Mesh(new V.CircleGeometry(0.051, 28).rotateX(-PI / 2), new V.MeshStandardMaterial({map: t, roughness: 0.55}));
 f.position.y = 0.0035;
 dial.g.add(f);
 dial.n = group(dial.g, k => {
  k.rb(M.red, 0, 0, -0.018, 0.0055, 0.003, 0.05, 0.001);
  k.cyl(M.dark, 0, 0, 0, 0.007, 0.007, 0.005, 0, 0, 0, 12);
 });
 dial.n.position.set(0, 0.0065, 0.0025);
 dial.n.traverse(q => (q.userData.gauge = 1));
 dial.g.position.set(-1.246, 0.945, 1.58);
 // it looks up and out at whoever stands there, its top away from them
 dial.g.quaternion.setFromRotationMatrix(m0.makeBasis(a.set(0, 0, 1), b.set(-0.8, 0.6, 0).normalize(), v3().set(-0.6, -0.8, 0).normalize()));
 dial.g.traverse(q => (q.layers.set(0), (q.castShadow = false)));
 TR.shape.add(dial.g);
 dial.k = 0;
}
DRAW.push((d, near_) => {
 if (!dial) makeDial();
 dial.g.visible = near_;
 if (near_) {
  dial.k = lerp(dial.k, clamp(amount('fuel') / full('fuel'), 0, 1), ease(14, d));
  dial.n.rotation.y = -lerp(-1.9, 1.9, dial.k);
 }
 const o = capOf('fuel');
 if (o.busy) o.busy = false;
 else restCap(o, d);
});
/** the caps of the cars: as soon as somebody comes near enough to see one */
const SEEN = 24,
 CLOSE = 4;
export function drawCaps(d) {
 for (const c of CARS) {
  if (!c.g.visible && !c.tanks) continue;
  // 0: from further away it is a few points in the paint, and nobody sees the one on the other side. 1: shut, in one piece. 2: with its chain
  const see = [0, 0];
  for (const p of P) {
   const e = p.on ? hypot(p.x - c.p.x, p.z - c.p.z) : 99;
   if (e > SEEN) continue;
   const x = c.toLocal(a.set(p.x, c.p.y, p.z), a).x,
    k = e < CLOSE ? 2 : 1;
   if (x < 0.9) see[0] = max(see[0], k);
   if (x > -0.9) see[1] = max(see[1], k);
  }
  if (!see[0] && !see[1] && !c.tanks) continue;
  for (const part of tanksOf(c)) {
   const k = see[part.i],
    all = k && (k > 1 || open(part) > 0 || part.cap?.busy);
   if (all || part.cap) {
    const o = capOf(part);
    o.g.visible = o.w.m.visible = o.plate.visible = !!all;
    if (o.busy) o.busy = false;
    else if (all) restCap(o, d);
   }
   if (k && !all) part.far ??= shutMesh(part);
   if (part.far) part.far.visible = !!k && !all;
  }
 }
 // knocked over in the middle: the hose falls back to the can, and nothing runs any more
 for (const p of P) {
  const g = p.hm?.can;
  if (g?.out && !/^(fill|siphon)$/.test(p.H?.work?.job)) {
   setHose(g, null, 0);
   runs(g, 0, 0);
  }
 }
}
// (truck.js and gear.js cannot ask for this file: it comes long after them)
TR.drawCaps = drawCaps;
TR.tanksOf = tanksOf;

/** the axes of whoever stands in front of that mouth: out towards them, r to their right */
const axes = part => {
 const s = mouth(part).s;
 return {s, n: mouth(part).n, a: mouth(part).a, r: -s};
};
/** which way up the can is when it pours: the emptier, the further over */
const tilt = L => lerp(0.78, 2.02, 1 - clamp(L / CAN, 0, 1) ** 0.8);
const yv = v3(),
 zv = v3(),
 xv = v3(),
 a2 = v3(),
 q2 = new V.Quaternion();
/** the can upright in the fist beside a tank: along the car, not with a corner in the metal */
function waitAt(part, A, Q) {
 const {s, n, r} = axes(part),
  B = part === 'fuel' ? TR : part.c;
 yv.set(0, 1, 0);
 zv.set(s * 0.25, 0, r * 0.97);
 Q.setFromRotationMatrix(m0.makeBasis(xv.crossVectors(yv, zv), yv, zv)).premultiply(B.q);
 B.toWorld(A.set(n[0] + s * 0.33, n[1] - 0.17, n[2] + r * 0.42), A);
}
/** the can at a mouth, tipped by th: its pipe always stays over the same place, the can turns about it. Gives place and turn in the world */
function pourAt(part, th, A, Q, lift = 0) {
 const {s, n, r} = axes(part),
  car = part !== 'fuel',
  // the way the can looks: from the right hand side to the mouth, and in towards it
  f = norm([-s * 0.5, 0, -r * 0.86]),
  c = cos(th),
  k = sin(th),
  st = [n[0] + s * (car ? 0.2 : 0.13), n[1] + (car ? 0.15 : 0.2) + lift, n[2] + r * 0.13];
 yv.set(f[0] * k, c, f[2] * k);
 zv.set(-f[0] * c, k, -f[2] * c);
 xv.crossVectors(yv, zv);
 Q.setFromRotationMatrix(m0.makeBasis(xv, yv, zv));
 A.set(...st)
  .addScaledVector(yv, -STUB[1])
  .addScaledVector(zv, -STUB[2]);
 const B = part === 'fuel' ? TR : part.c;
 B.toWorld(A, A);
 Q.premultiply(B.q);
}
/** the hose of a can: its end hangs down in front of it, or is k of the way into a mouth */
const HOSE = {p: [0, 0.055, -0.2], d: [0, 0.13, -0.012]};
function setHose(g, part, k, from) {
 const h = g.hose;
 if (!h) return;
 // from: its other end is not on the pipe of the can but in a hand
 h.p0 = from?.p || STUB;
 h.d0 = from?.d || [0, 0.09, 0];
 let q = HOSE.p,
  d = HOSE.d;
 if (k > 0 && part) {
  const {n, a: x} = axes(part),
   B = part === 'fuel' ? TR : part.c,
   into = o => {
    // into the axes of the can
    B.toWorld(a.set(...o), a);
    a.sub(g.position).applyQuaternion(q0.copy(g.quaternion).conjugate());
    return [a.x, a.y, a.z];
   },
   over = smooth(0, 0.7, k),
   dn = smooth(0.7, 1, k),
   up = lerp(0.075, -0.035, dn),
   e = into(add(n, x[0] * up, x[1] * up, x[2] * up)),
   e2 = into(add(n, x[0] * (up + 0.12), x[1] * (up + 0.12), x[2] * (up + 0.12)));
  q = mix(q, e, over);
  d = mix(d, add(e2, -e[0], -e[1], -e[2]), over);
 }
 h.set(h.p0, h.d0, q, d);
 h.at = q;
 h.dir = norm(d);
 g.out = k > 0;
 lay(g.tip, q, h.dir);
 // the can the others see has its own end of the hose
 const o = g.seen?.children[g.children.indexOf(g.tip)];
 if (o) (o.position.copy(g.tip.position), o.quaternion.copy(g.tip.quaternion));
}
/** petrol in the hose: from and to 0 to 1 along it */
const JUICE = new V.MeshStandardMaterial({color: '#7d3a02', roughness: 0.2, emissive: '#5a2400', emissiveIntensity: 0.25});
function runs(g, from, to, t) {
 let o = g.juice;
 if (!o) {
  if (to <= from) return;
  o = g.juice = {c: new Cable(JUICE, 0.0098, 14, 7), b: []};
  o.c.m.layers.mask = g.hose.m.layers.mask;
  g.add(o.c.m);
  // bubbles: one sees which way it goes
  for (let i = 0; i < 4; i++) {
   const m = new V.Mesh(BUB, JLIGHT);
   m.layers.mask = g.hose.m.layers.mask;
   g.add(m);
   o.b.push(m);
  }
  // the one the others see
  if (g.seen) {
   scene2(g);
  }
 }
 const on = to > from;
 o.c.m.visible = on;
 for (const m of o.b) m.visible = on && t !== undefined;
 if (o.s) o.s.forEach((m, i) => (m.visible = i ? on && t !== undefined : on));
 if (!on) return;
 const h = g.hose,
  n = o.c.n,
  k = o.c.k * 6;
 o.c.set(
  h.p0,
  h.d0,
  h.at,
  h.dir.map(x => x * 0.13)
 );
 const i0 = Math.round(from * n),
  i1 = Math.round(to * n);
 o.c.m.geometry.setDrawRange(i0 * k, max(0, i1 - i0) * k);
 if (t !== undefined)
  o.b.forEach((m, i) => {
   // (t runs backwards when it comes out of the tank)
   const u = (((t * 2.6 + i * 0.27) % 1) + 1) % 1,
    w = 1 - u,
    p1 = h.p0.map((x, j) => x + h.d0[j]),
    p2 = h.at.map((x, j) => x + h.dir[j] * 0.13);
   m.position.set(...[0, 1, 2].map(j => w * w * w * h.p0[j] + 3 * w * w * u * p1[j] + 3 * w * u * u * p2[j] + u * u * u * h.at[j]));
   m.visible = u < to && u > from;
   if (o.s) (o.s[i + 1].position.copy(m.position), (o.s[i + 1].visible = m.visible));
  });
}
const BUB = new V.SphereGeometry(0.0112, 8, 6),
 JLIGHT = new V.MeshStandardMaterial({color: '#c98a34', roughness: 0.3, emissive: '#7a4008', emissiveIntensity: 0.3});
/** the can the others see gets its petrol too */
function scene2(g) {
 const o = g.juice,
  s = g.seen;
 o.s = [o.c.m, ...o.b].map(m => {
  const q = m.clone();
  q.layers.mask = s.children[0].layers.mask;
  s.add(q);
  return q;
 });
}
const FILL = {cap: 0.5, in: 0.4, drops: 0.4, on: 0.54},
 /** how long it runs from here to the end: until the can is empty or the tank is full */
 flowT = (part, L) => max(0.02, min(L, room(part)) / RATE);
job('fill', {
 name: 'this tank',
 also: 'siphon',
 k: part => (part === 'fuel' ? 'po' : 'cp'),
 body: part => (part === 'fuel' ? null : part.c),
 t(part, p) {
  const c = p?.carry,
   n = Math.floor(amount(part) + 0.05) + ' of ' + full(part) + ' L';
  return c?.k === 'can' && c.L > LAST && room(part) > 0.3 ? 'pour the petrol in. Tank ' + n : 'put the cap back on. Tank ' + n;
 },
 can(p, part) {
  const c = p.carry;
  if (c && c.k !== 'can') return false;
  return c ? open(part) > 0 || (c.L > LAST && room(part) > 0.3) : open(part) > 0;
 },
 near(l, part, run) {
  const {n, s} = axes(part);
  return hypot(l.x - n[0], l.z - n[2]) < (run ? 1.9 : 1.55) && (part === 'fuel' || l.x * s > abs(n[0]) * 0.5);
 },
 at: part => mouth(part).n,
 stand(part) {
  const {n, s, r} = axes(part);
  return [n[0] + s * 0.74, n[2] - r * 0.04];
 },
 h(part, p) {
  const c = p.carry,
   L = c?.k === 'can' && room(part) > 0 ? c.L : 0,
   k = p.wj?.job === 'fill' ? p.wj.k : '';
  return p.hold + 0.1 + (open(part) ? 0 : FILL.cap) + (L > LAST ? flowT(part, L) + FILL.in + FILL.drops : 0) + (k === 'cap' ? 0 : 0) + FILL.on;
 },
 fits: (J, p) => (J.k === 'cap' ? !open(J.part) : open(J.part) > 0) && J.can === (p.carry || null),
 next(J, p) {
  const part = J.part,
   can = p.carry?.k === 'can' ? p.carry : null,
   L = can ? can.L : 0,
   go = L > LAST && room(part) > 0.02,
   was = J.k;
  J.can = p.carry || null;
  J.k = !open(part) ? 'cap' : was === 'in' && go ? 'run' : was === 'run' && L <= LAST ? 'drops' : (was === 'cap' || !was) && go ? 'in' : 'on';
  J.T = J.k === 'run' ? flowT(part, L) : FILL[J.k];
  J.n = ['cap', 'in', 'run', 'drops', 'on'].indexOf(J.k);
  J.mid = J.k === 'cap' ? CAPMID : J.k === 'drops' ? DROPMID : J.k === 'on' ? ONMID : null;
  J.last = J.k === 'on';
  if (part !== 'fuel' && can) p.cfill = part.c;
  return J;
 },
 begin: p => void (p.oil = 'in'),
 tick(p, J, d) {
  if (J.k !== 'run') return;
  flow(p, J, min(J.can.L, RATE * d, room(J.part)));
  if ((p.gs = (p.gs || 0) - d) < 0) {
   p.gs = 0.16;
   S.pour?.(p.x, p.z, amount(J.part) / full(J.part), J.can.L / CAN);
  }
 },
 did(p, J) {
  const part = J.part;
  J.first = false;
  if (J.k === 'cap') {
   fits_(part)[slot(part)] = 1;
   S.capoff?.(p.x, p.z);
   rumble(p, 40, 0.35);
  } else if (J.k === 'in') {
   S.plug(p.x, p.z);
   S.metal(p.x, p.z, 0.12);
   rumble(p, 40, 0.3);
  } else if (J.k === 'run') {
   // (what the clock left over)
   if (min(J.can.L, room(part)) < 0.4) flow(p, J, min(J.can.L, room(part)));
   S.glug?.(p.x, p.z);
  } else if (J.k === 'on') {
   delete fits_(part)[slot(part)];
   S.capon?.(p.x, p.z);
   rumble(p, 50, 0.45);
   return true;
  }
  return false;
 },
 eye(part, W) {
  const {n, s, r} = axes(part),
   k = W.step === 'run' || W.step === 'drops' ? 1 : W.step === 'in' ? smooth(0.2, 1, W.u) : W.step === 'on' ? 1 - smooth(0, 0.5, W.u) : 0;
  return [
   [n[0] + s * (0.56 + 0.06 * k), n[1] + 0.66, n[2] - r * (0.02 + 0.12 * k)],
   [n[0] + s * 0.05, n[1] + 0.02 + 0.06 * k, n[2] + r * (0.02 + 0.07 * k)]
  ];
 },
 carry(p, W, A, Q) {
  const u = W.u,
   st = W.step,
   part = W.part,
   L = p.carry.L,
   w = smooth(0, 1, W.w);
  p.H.work.side = true;
  let k = st === 'in' ? smooth(0, 0.62, u) : st === 'run' || st === 'drops' ? 1 : st === 'on' ? 1 - smooth(0.04, 0.5, u) : 0,
   th = st === 'in' ? tilt(L) * lerp(0.35, 1, smooth(0.4, 1, u)) : tilt(L);
  if (st === 'drops') th = 2.02 + 0.2 * sin(u * PI * 4) * (1 - u * 0.5);
  if (st === 'on') th = W.th ?? tilt(L);
  else W.th = th;
  W.k = k * w;
  waitAt(part, a2, q2);
  if (k > 0) {
   pourAt(part, th, a, q0, st === 'drops' ? 0.012 * abs(sin(u * PI * 4)) : 0);
   a2.lerp(a, k);
   a2.addScaledVector(way([axes(part).s, 0, 0], b), 0.09 * sin(PI * k));
   q2.slerp(q0, smooth(0, 0.85, k));
  }
  A.lerp(a2, w);
  Q.slerp(q2, w);
  const g = p.hm.can;
  g.position.copy(A);
  g.quaternion.copy(Q);
  // the hose comes out of the mouth first, then the can goes up
  setHose(g, part, (st === 'in' ? smooth(0.42, 1, u) : st === 'run' || st === 'drops' ? 1 : st === 'on' ? 1 - smooth(0, 0.3, u) : 0) * smooth(0.55, 1, W.w));
  const on = W.on > 0 && W.w > 0.9;
  if (st === 'run' && on) runs(g, 0, smooth(0, 0.16, W.t), W.t);
  else if (st === 'drops' && on) runs(g, smooth(0, 0.4, u), 1, undefined);
  else runs(g, 0, 0);
 },
 hold(p, W, A, Q) {
  frame(W.part === 'fuel' ? TR : W.part.c);
  const {n, s, r} = axes(W.part),
   st = W.step,
   u = W.u,
   k = W.k,
   up = v3().set(0, 1, 0).applyQuaternion(Q);
  // the elbows: below and beside the picture. The further the can is over, the higher the right one
  const c = FR_(p);
  W.el = [c(-0.36, -0.5, -0.04), c(lerp(0.44, 0.3, k), lerp(-0.5, -0.64, k), 0.02)];
  const g = v3().set(0, 0.26, 0.02).applyQuaternion(Q).add(A);
  grab(p, 1, g, elbow(p, 1, v3()), v3().set(0, 0, -1).applyQuaternion(Q), 'can');
  p.H.key = 'c';
  const cap = st === 'cap' || st === 'on';
  p.H.keyL = 'job' + (cap ? st : 'in');
  if (cap) turnCap(p, W, st === 'on');
  else {
   // it leads the hose in and holds it there. (Not under the far end of the can: then the arms cross before the eyes)
   const h = p.hm.can.hose,
    q = a
     .set(...h.at.map((x, i) => x + h.dir[i] * 0.066))
     .applyQuaternion(Q)
     .add(A),
    o = (W.part === 'fuel' ? TR : W.part.c).toLocal(q, b);
   pinch(p, 0, [o.x, o.y, o.z], mouth(W.part).a, 0.12);
  }
  frame(null);
 },
 pose(p, W) {
  // nobody carries a can: only the cap is left to do
  p.H.work.side = true;
  frame(W.part === 'fuel' ? TR : W.part.c);
  const {n, s, r} = axes(W.part),
   c = FR_(p);
  W.el = [c(-0.36, -0.5, -0.04), c(0.44, -0.5, 0.02)];
  if (!W.fin) turnCap(p, W, true);
  hand(p, 1, at([n[0] + s * 0.02, n[1] - 0.02, n[2] + r * 0.24], v3()), elbow(p, 1, v3()), way([0, 1, 0], v3()), 1);
  frame(null);
 }
});
/** a place in the view of somebody (right, up, back), in the axes whose turn it is */
const FR_ = p => (x, y, z) => {
 const B = FR.b;
 a.set(x, 0, z)
  .applyEuler(e1.set(0, p.yaw + (p.H?.turn || 0), 0))
  .add(p.cam.position);
 a.y += y;
 B.toLocal(a, a);
 return [a.x, a.y, a.z];
};
/** petrol goes from the can into the tank */
function flow(p, J, n) {
 if (!(n > 0)) return;
 const c = J.can;
 if (c.L - n <= 0.001) {
  n = c.L;
  G.cans++;
 }
 c.L -= n;
 if (J.part === 'fuel') {
  TR.fuel += n;
  tally('f', n, p);
 } else J.part.c.fuel += n;
}
const CAPMID = [
  [0.4, p => S.scrub(p.x, p.z)],
  [0.58, () => S.ratchet()]
 ],
 DROPMID = [0.18, 0.5, 0.82].map(u => [u, p => S.drip?.(p.x, p.z)]),
 ONMID = [[0.7, p => S.scrub(p.x, p.z)]];
/** the left hand at the cap. on: back onto the pipe */
function turnCap(p, W, on) {
 const o = capOf(W.part),
  u = W.u,
  {n, a: x, s, r} = axes(W.part),
  h = hangs(W.part),
  top = add(n, x[0] * RISE, x[1] * RISE, x[2] * RISE),
  off = l => add(n, x[0] * (RISE + l), x[1] * (RISE + l), x[2] * (RISE + l));
 let q, d, sp, k;
 W.was ||= {q: o.q || h.q, d: o.d || h.d, r: o.spin};
 if (!on) {
  // two short turns, and off with it to the side
  k = smooth(0.68, 0.94, u);
  sp = W.was.r - 1.5 * smooth(0.4, 0.55, u) - 1.5 * smooth(0.57, 0.72, u);
  // (all the way to where it hangs: it does not fly there by itself)
  q = mix(off(0.012 * smooth(0.42, 0.72, u)), h.q, k);
  q = add(q, x[0] * 0.05 * sin(PI * k) + s * 0.03 * sin(PI * k), x[1] * 0.05 * sin(PI * k), 0);
  d = norm(mix(x, h.d, k));
 } else {
  // (first the hand has to get there)
  k = smooth(0.36, 0.7, u);
  q = mix(W.was.q, off(0.014), k);
  q[1] += 0.07 * sin(PI * k);
  q = add(q, ...x.map(v => -v * 0.014 * smooth(0.7, 0.96, u)));
  d = norm(mix(W.was.d, x, k));
  sp = W.was.r + 2.6 * smooth(0.7, 0.96, u);
 }
 o.busy = true;
 putCap(o, q, d, sp);
 pinch(p, 0, add(q, d[0] * 0.022, d[1] * 0.022, d[2] * 0.022), d, u < 0.34 ? 0.6 : 0.25);
}

// ---- and out of a tank again: cap off, the hose in, the can down on the ground, one sucks at the hose until it comes, and coughs. Then it runs by itself ----
/** litres a second, and how long each step takes */
const SLOW = 4,
 SIP = {cap: 0.38, in: 0.36, suck: 0.64, out: 0.4, on: 0.5},
 /** is there something to take, and does it fit in there */
 more = (part, c) => part.c.fuel > 0.01 && CAN - c.L > 0.02;
/** a cough: out of the throat, twice */
const hack = p => {
 for (const [t, v] of [
  [0, 0.5],
  [0.16, 0.34]
 ]) {
  S.noise(0.09, 760, v, 0, 'bandpass', 420, t);
  S.tone(170, 95, 0.08, v * 0.5, 0, 'sawtooth', 700, t);
 }
 p.dv += G.calm ? 0.3 : 1;
 rumble(p, 90, 0.5);
};
const SUCKMID = [
 [0.3, () => S.noise(0.2, 1500, 0.16, 0, 'bandpass', 2600)],
 [0.64, hack]
];
/** upright beside the tank and lower than it, or nothing runs by itself. The fuller, the deeper it hangs in the hand */
function lowAt(part, L, A, Q) {
 const {s, n, r} = axes(part);
 waitAt(part, A, Q);
 part.c.toWorld(A.set(n[0] + s * 0.31, n[1] - 0.43 - 0.07 * clamp(L / CAN, 0, 1), n[2] + r * 0.27), A);
}
/** a petrol tank gives what it has to a can */
function sip(J, n) {
 const c = J.part.c,
  o = J.can;
 n = min(n, c.fuel, CAN - o.L);
 if (!(n > 0)) return;
 o.L += n;
 c.fuel -= n;
 // (the last drop goes along, a tank with a thousandth of a litre is an empty one)
 if (c.fuel < 0.01) {
  o.L = min(CAN, o.L + c.fuel);
  c.fuel = 0;
 }
}
job('siphon', {
 name: 'this tank',
 also: 'fill',
 k: 'cs',
 body: part => part.c,
 t: (part, p) => {
  const c = p?.carry;
  return c && more(part, c)
   ? 'siphon petrol. ' + Math.floor(part.c.fuel) + ' L left, the can has ' + Math.floor(c.L + 0.05) + ' of ' + CAN + ' L'
   : 'put the cap back on';
 },
 can: (p, part) => p.carry?.k === 'can' && (open(part) > 0 || more(part, p.carry)),
 near(l, part, run) {
  const {n, s} = axes(part);
  return hypot(l.x - n[0], l.z - n[2]) < (run ? 1.9 : 1.55) && l.x * s > abs(n[0]) * 0.5;
 },
 at: part => mouth(part).n,
 stand(part) {
  const {n, s, r} = axes(part);
  return [n[0] + s * 0.76, n[2] - r * 0.06];
 },
 h: () => 99,
 fits: (J, p) => (J.k === 'cap' ? !open(J.part) : open(J.part) > 0) && J.can === (p.carry || null),
 next(J, p) {
  const part = J.part,
   go = more(part, p.carry),
   was = J.k;
  J.can = p.carry;
  J.k = !open(part)
   ? 'cap'
   : (was === 'cap' || !was) && go
     ? 'in'
     : was === 'in' && go
       ? 'suck'
       : was === 'suck' && go
         ? 'run'
         : was === 'run' || was === 'suck'
           ? 'out'
           : 'on';
  J.T = J.k === 'run' ? max(0.02, min(part.c.fuel, CAN - J.can.L) / SLOW) : SIP[J.k];
  J.n = ['cap', 'in', 'suck', 'run', 'out', 'on'].indexOf(J.k);
  J.mid = J.k === 'cap' ? CAPMID : J.k === 'suck' ? SUCKMID : J.k === 'on' ? ONMID : null;
  J.last = J.k === 'on';
  p.cfill = null;
  return J;
 },
 begin: p => void (p.oil = 'out'),
 tick(p, J, d) {
  if (J.k !== 'run') return;
  sip(J, SLOW * d);
  if ((p.gs = (p.gs || 0) - d) < 0) {
   p.gs = 0.18;
   S.pour?.(p.x, p.z, J.can.L / CAN, 0.4);
  }
 },
 did(p, J) {
  const part = J.part;
  J.first = false;
  if (J.k === 'cap') {
   // (2: somebody takes petrol out here, see useIn in gear.js)
   fits_(part)[slot(part)] = 2;
   S.capoff?.(p.x, p.z);
   rumble(p, 40, 0.35);
  } else if (J.k === 'in') {
   S.plug(p.x, p.z);
   S.metal(p.x, p.z, 0.1);
   rumble(p, 40, 0.3);
  } else if (J.k === 'suck') S.glug?.(p.x, p.z);
  else if (J.k === 'run') {
   // (what the clock left over)
   if (min(part.c.fuel, CAN - J.can.L) < 0.4) sip(J, 1);
   S.drip?.(p.x, p.z);
  } else if (J.k === 'out') S.scrub(p.x, p.z);
  else {
   delete fits_(part)[slot(part)];
   S.capon?.(p.x, p.z);
   rumble(p, 50, 0.45);
   return true;
  }
  return false;
 },
 eye(part, W) {
  const {n, s, r} = axes(part),
   st = W.step,
   u = W.u,
   // down to the hose for it, and up again with a start
   k = st === 'in' ? smooth(0.2, 1, u) : st === 'suck' || st === 'run' ? 1 : st === 'out' ? 1 - smooth(0.3, 1, u) : 0,
   q = st === 'suck' ? smooth(0, 0.3, u) * (1 - smooth(0.64, 0.8, u)) : 0;
  return [
   [n[0] + s * (0.56 + 0.08 * k - 0.04 * q), n[1] + 0.66 - 0.08 * k - 0.17 * q, n[2] - r * (0.02 + 0.1 * k)],
   [n[0] + s * (0.05 + 0.12 * k), n[1] + 0.02 - 0.1 * k + 0.06 * q, n[2] + r * (0.02 + 0.08 * k)]
  ];
 },
 carry(p, W, A, Q) {
  const u = W.u,
   st = W.step,
   part = W.part,
   w = smooth(0, 1, W.w),
   g = p.hm.can,
   // it goes down while the hose goes in. Full it comes up slowly
   k = st === 'in' ? smooth(0, 0.8, u) : st === 'suck' || st === 'run' ? 1 : st === 'out' ? 1 - smooth(0.2, 1, u) ** 1.4 : 0;
  p.H.work.side = true;
  waitAt(part, a2, q2);
  lowAt(part, p.carry.L, a, q0);
  a2.lerp(a, k);
  q2.slerp(q0, k);
  A.lerp(a2, w);
  Q.slerp(q2, w);
  g.position.copy(A);
  g.quaternion.copy(Q);
  let from = null;
  if (st === 'suck') {
   // its other end comes off the can and up to the lips, and back on the pipe after the cough
   const e = smooth(0.1, 0.32, u) * (1 - smooth(0.68, 0.94, u)),
    into = (o, dir) => {
     o.applyQuaternion(p.cam.quaternion);
     if (!dir) o.add(p.cam.position).sub(A);
     o.applyQuaternion(q0.copy(Q).conjugate());
     return [o.x, o.y, o.z];
    };
   if (e > 0) from = {p: mix(STUB, into(a.set(0.0, -0.135, -0.235)), e), d: mix([0, 0.09, 0], into(b.set(0.02, -0.06, -0.16), true), e)};
  }
  setHose(
   g,
   part,
   (st === 'in' ? smooth(0.42, 1, u) : st === 'suck' || st === 'run' ? 1 : st === 'out' ? 1 - smooth(0.12, 0.8, u) : 0) * smooth(0.55, 1, W.w),
   from
  );
  const on = W.on > 0 && W.w > 0.9;
  // it climbs in the hose, stands in there for a moment, and then runs down into the can
  if (st === 'suck' && on && u > 0.3) runs(g, 1 - 0.97 * smooth(0.3, 0.64, u) + 0.2 * smooth(0.68, 0.9, u), 1);
  else if (st === 'run' && on) runs(g, 0.18 * (1 - smooth(0, 0.12, W.t)), 1, -W.t);
  else if (st === 'out' && on && u < 0.7) runs(g, 0, 1 - smooth(0, 0.6, u));
  else runs(g, 0, 0);
 },
 hold(p, W, A, Q) {
  frame(W.part.c);
  const st = W.step,
   u = W.u,
   c = FR_(p);
  W.el = [c(-0.36, -0.5, -0.04), c(0.42, -0.52, 0.02)];
  grab(p, 1, v3().set(0, 0.26, 0.02).applyQuaternion(Q).add(A), elbow(p, 1, v3()), v3().set(0, 0, -1).applyQuaternion(Q), 'can');
  p.H.key = 'c';
  const cap = st === 'cap' || st === 'on';
  p.H.keyL = 'job' + (st === 'out' || st === 'run' ? 'in' : st);
  // on its way from one to the next it goes round the skin of the car, not through it
  way([mouth(W.part).s * 0.14, 0.03, 0], p.H.arc);
  if (cap) turnCap(p, W, st === 'on');
  else {
   // the end in the tank, or the one it sucks at
   const h = p.hm.can.hose,
    f = st === 'suck' && u < 0.94,
    l = f ? hypot(...h.d0) : 1,
    q = a
     .set(...(f ? h.p0.map((x, i) => x + (h.d0[i] / l) * 0.05) : h.at.map((x, i) => x + h.dir[i] * 0.066)))
     .applyQuaternion(Q)
     .add(A),
    o = W.part.c.toLocal(q, b),
    d = f
     ? v3()
        .set(...h.d0)
        .negate()
        .applyQuaternion(Q)
        .applyQuaternion(q0.copy(W.part.c.q).conjugate())
     : null;
   pinch(p, 0, [o.x, o.y, o.z], d ? norm([d.x, d.y, d.z]) : mouth(W.part).a, f && u < 0.12 ? 0.5 : 0.12);
  }
  frame(null);
 },
 pose() {}
});
/** the cap at this tank was taken off to siphon, and there is nothing more to take: only the cap is left to do */
TR.sipDone = (part, c) => open(part) === 2 && !more(part, c);
/** which way it went at this tank when somebody let go */
TR.sips = part => open(part) === 2;

// ---- the fuse of the winch: the burnt one out and away, the new one in, and the lamp at the holder goes on ----
/** where it lies (the holder: truckbody.js), where it is held up for a look, from where it is thrown, where the new one comes from and where it waits.
 * Whoever does it looks at the truck: its right side is on their left */
const LIES = [0.86, 0.914, -3.46],
 LOOK = [0.75, 1.08, -3.64],
 AWAY = [0.42, 1.13, -3.74],
 POCKET = [1.22, 0.74, -3.86],
 WAITS = [1.03, 0.99, -3.63],
 /** the push bar beside it: something to hold on to */
 PUSH = [0.475, 0.99, -3.6],
 /** the bright spot beside the holder */
 SPOT = [0.672, 0.888, -3.45];
let fuse = null;
function makeFuse() {
 const one = (m, burnt) =>
  group(TR.shape, k => {
   k.cyl(m, 0, 0, 0, 0.031, 0.031, 0.13, 0, 0, PI / 2, 18);
   for (const s of [-1, 1]) {
    k.cyl(burnt ? M.rust : M.brass, s * 0.082, 0, 0, 0.0345, 0.0345, 0.044, 0, 0, PI / 2, 18);
    k.cyl(burnt ? M.rust : M.brass, s * 0.108, 0, 0, 0.02, 0.026, 0.01, 0, 0, (-s * PI) / 2, 14);
   }
   // the old one: a hole burnt into its side. The new one: a white band
   if (burnt)
    for (const [x, r] of [
     [-0.022, 0.5],
     [0.028, -0.6]
    ])
     k.rb(M.rust, x, 0.03, 0, 0.022, 0.006, 0.034, 0.002, 0, r);
   else k.cyl(M.white, 0, 0, 0, 0.0318, 0.0318, 0.03, 0, 0, PI / 2, 18);
  });
 fuse = {old: one(M.dark, true), neu: one(M.yellow, false), fly: null, t: 9};
 // the lamp: dark glass, and the same one lit
 fuse.box = group(TR.shape, k => {
  k.cyl(M.steel, ...SPOT, 0.022, 0.024, 0.034, 0, 0, 0, 16);
  k.cyl(M.dark, SPOT[0], SPOT[1] + 0.02, SPOT[2], 0.017, 0.017, 0.012, 0, 0, 0, 14);
 });
 fuse.lit = new V.Mesh(new V.SphereGeometry(0.019, 14, 10), X.warm);
 fuse.lit.position.set(SPOT[0], SPOT[1] + 0.026, SPOT[2]);
 // (nobody has to touch it, like a needle)
 fuse.lit.userData.gauge = 1;
 TR.shape.add(fuse.lit);
 for (const g of [fuse.old, fuse.neu, fuse.box, fuse.lit]) g.traverse(o => (o.layers.set(0), (o.castShadow = false)));
}
const putFuse = (g, q, rx = 0, ry = 0, rz = 0) => (g.position.set(...q), g.rotation.set(rx, ry, rz));
DRAW.push((d, near_) => {
 if (!fuse) {
  if (!near_) return;
  makeFuse();
 }
 const f = fuse,
  n = WINCH.fuse ? 3 : TR.fit.winch || 0;
 f.t += d;
 f.box.visible = near_;
 // it flickers once or twice, then it burns: as long as there is a fuse in there and a battery in the truck
 f.lit.visible = near_ && !TR.noB && (n > 2 || (n > 1 && f.busy && f.t < 1)) && (f.t > 0.3 || sin(f.t * 46) > 0);
 if (f.busy) f.busy = false;
 else {
  f.neu.visible = near_ && n > 1;
  putFuse(f.neu, LIES);
  // let go before it is out: it lies in there again
  f.old.visible = near_ && !n;
  putFuse(f.old, LIES);
 }
 const w = f.fly;
 if (!w) return;
 // thrown away over the shoulder: it flies, hits the ground and lies there for a moment
 w.t += d;
 if (!w.down) {
  w.v[1] -= 9.8 * d;
  w.p = w.p.map((x, j) => x + w.v[j] * d);
  w.r += 11 * d;
  if (w.p[1] < 0.05) {
   w.down = true;
   w.p[1] = 0.04;
   w.r = 0;
   at(w.p, a);
   S.metal(a.x, a.z, 0.2);
  }
 }
 f.old.visible = near_;
 putFuse(f.old, w.p, w.r, 0.6 + w.r * 0.4);
 if (w.t > 6 || !n) f.fly = null;
});
const FUSE = [
 {
  k: 'out',
  T: 0.66,
  mid: [
   [0.26, p => S.scrub(p.x, p.z)],
   [
    0.42,
    p => {
     click(0.8);
     spark([LIES[0] + 0.08, LIES[1], LIES[2]], 4);
     rumble(p, 40, 0.4);
    }
   ]
  ],
  did(p) {
   if (fuse) fuse.fly = {t: 0, p: fuse.old.position.toArray(), v: [-2.7, -0.3, -1.6], r: 0};
   S.noise(0.14, 900, 0.14, 0, 'bandpass', 500);
  }
 },
 {
  k: 'new',
  T: 0.48,
  did(p) {
   S.plug(p.x, p.z);
   click(1.2);
   rumble(p, 60, 0.6);
  }
 },
 {
  k: 'hum',
  T: 0.4,
  mid: [
   [
    0.3,
    p => {
     // it takes: a spark, the lamp flickers, the drum gives a jerk
     spark([LIES[0] - 0.09, LIES[1] + 0.03, LIES[2]], 6);
     S.noise(0.05, 5200, 0.3, 0, 'bandpass', 1500);
     if (fuse) fuse.t = 0;
    }
   ]
  ],
  did(p) {
   WINCH.fuse = true;
   S.tone(98, 100, 0.9, 0.16, 0, 'triangle', 500);
   S.tone(196, 200, 0.7, 0.05, 0, 'sawtooth', 700, 0.05);
   S.metal(p.x, p.z, 0.4);
   rumble(p, 140, 0.6);
   note(p, 'The winch has power');
  }
 }
];
job('fuse', {
 name: 'the winch fuse',
 k: 'fu',
 t: () => (TR.fit.winch ? 'go on with' : 'fit') + ' the winch fuse',
 steps: () => FUSE,
 can: p => G.fuse && !WINCH.fuse && !p.carry,
 near: (l, part, run) => l.z < -3.3 && l.z > -5.4 && abs(l.x) < (run ? 2.6 : 2.2),
 at: () => LIES,
 stand: () => [0.8, -4.14],
 // right down to it: a fuse is no bigger than a hand
 eye: () => [
  [0.79, 1.27, -3.9],
  [0.86, 0.93, -3.5]
 ],
 pose(p, W) {
  if (!fuse) makeFuse();
  const u = W.u,
   f = fuse;
  W.el = sides(p, 0.4, -0.6);
  f.busy = true;
  f.old.visible = !!f.fly;
  // (the new one is there as soon as the hand is: it comes along from the pocket)
  f.neu.visible = W.fin || W.step === 'hum' || W.w > 0.99;
  // (from above, the back of the hand towards the eye, the fuse across between thumb and fingers)
  const hold = (i, q, open = 0) => pinch(p, i, add(q, 0, 0.022, 0), UP, open),
   lean = k => hand(p, 1, at(mix(AWAY, PUSH, k), v3()), elbow(p, 1, v3()), way([0.1, 1, 0.15], v3()), 0.9 - 0.65 * k);
  if (W.fin || W.step === 'hum') {
   // pressed down once more with the thumb, and away. The lamp is what one looks at
   putFuse(f.neu, LIES);
   const k = W.fin ? 1 : smooth(0.1, 0.8, u);
   hold(0, add(LIES, 0.05 * k, 0.01 + 0.05 * k, -0.07 * k), 0.3 + 0.4 * k);
   lean(1);
   return;
  }
  if (W.step === 'out') {
   // it sticks, it is worked loose, it comes out. A look at it, and off with it to the side
   // (nothing moves before the hand is there: that takes it 0.2 s)
   const k = smooth(0.46, 0.68, u),
    go = smooth(0.74, 1, u),
    j = u > 0.33 && u < 0.48 ? sin((u - 0.33) * 84) : 0,
    q = add(mix(mix(LIES, LOOK, k), AWAY, go), 0, 0.02 * sin(PI * k), 0);
   f.old.visible = true;
   putFuse(f.old, q, -0.5 * k, 0.05 * j + 0.35 * k, 0.1 * j - 0.14 * k);
   hold(1, u < 0.2 ? add(q, 0, 0.05 * (1 - smooth(0, 0.2, u)), 0) : q, u < 0.16 ? 0.6 : 0);
   // the other hand has the new one already
   const m = mix(POCKET, WAITS, smooth(0.45, 0.95, u));
   putFuse(f.neu, m, 0, -0.3, 0.2);
   hold(0, m);
  } else {
   const k = smooth(0.06, 0.76, u),
    dn = clamp((u - 0.62) / 0.38, 0, 1) ** 2,
    q = add(mix(WAITS, add(LIES, 0, 0.055, 0), k), 0, 0.03 * sin(PI * k) - 0.055 * dn, 0);
   putFuse(f.neu, q, 0, -0.3 * (1 - k), 0.2 * (1 - k));
   hold(0, q);
   lean(smooth(0.1, 0.8, u));
  }
 }
});
