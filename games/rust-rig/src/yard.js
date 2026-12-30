// The yard: a safe place where every trip begins. Nothing hunts you here and no clock runs, however long you wait.
// Choose a truck, carry its parts to it and fit them, take guns and clothes, then drive out through the gate.
import {V, G, sin, cos, hypot, min, max, abs, PI, rnd, smooth, wrap, atan2} from './core.js';
import {YARD, YZ, INTER, ground} from './world.js';
import {TR, W, RIG, ENG, PNT, parkRig, resetTruck, strip} from './truck.js';
import {S} from './sound.js';
import {P, items, addItem, resetPlayer} from './players.js';
import {newGun, hasKit, save, open} from './gear.js';
import {cargo} from './cargo.js';
import {CARS, NUTS, addCar} from './cars.js';
import {lead, setRide, rideName} from './ride.js';
import {resetVisit, stepVisit} from './visit.js';
import {resetBeat} from './beat.js';
import {fitHere} from './fitting.js';
import './panels.js';
const at = q => ({x: q.x, z: q.z}),
 Z = z => YZ + z,
 WHEEL = ['fl', 'fr', 'rl', 'rr'],
 v = new V.Vector3();
export const goal = 'Reach the convoy at the city bridge';
/** build: the truck still has to be put together */
export function startYard(build) {
 const L = P.filter(p => p.on),
  n = L.length,
  gt = YARD.gate,
  y = (G.yard = {n, build, t: 0, k: 0, w: 0, on: 0, left: false, new: !hasKit(), gift: 1});
 for (const o of INTER)
  if (o.z > YZ) {
   o.f0 ??= o.fuel;
   o.used = o.isOpen = false;
   o.fuel = o.f0;
   if (o.c) o.c.off = false;
   G.leaf.reset(o);
  }
 let mine = null;
 ['runner', 'hauler', 'breaker'].forEach((r, i) => {
  const [x, z] = YARD.rigs[i];
  if (r === TR.rig) mine = {x, z: Z(z), yaw: 0};
  else parkRig(r, x, Z(z), 0).bare = build;
 });
 resetTruck(0, {keep: true, at: mine});
 const put = (k, q, o = {}) => {
  const it = addItem(k, q.x, q.z, {temp: true, y: q.y, ...o});
  if (o.ry !== undefined) it.g.rotation.y = o.ry;
  return it;
 };
 if (build) {
  const w = n > 2 ? WHEEL : n > 1 ? ['fl', 'fr', 'rr'] : ['fl', 'rr'];
  strip(w, YARD.wheels, n > 2 ? ['doorL', 'doorR'] : ['doorL']);
  put('engine', YARD.eng, {e: TR.eng, y: YARD.eng.y + 0.15 + 0.23, ry: 0.1});
  put('battery', YARD.batt, {ry: YARD.batt.yaw});
  YARD.lamps.slice(0, n > 2 ? 2 : 1).forEach((q, i) => put('lamp', q, {ry: i}));
  (n > 2 ? ['lampL', 'lampR'] : ['lampL']).forEach(k => {
   TR.parts[k] = 0;
   TR.gone[k] = 1;
  });
  YARD.doors.slice(0, n > 2 ? 2 : 1).forEach((q, i) => put('door', q, {sd: i, ry: 0.4 + i}));
 } else TR.fuel = max(TR.fuel, 44);
 YARD.cans.slice(0, n > 2 ? 4 : 3).forEach((q, i) => put('can', q, {L: [20, 20, 0, 12][i]}));
 if (y.new) {
  cargo.fill(null);
  for (const p of L) {
   p.guns = [newGun('wrench')];
   p.gi = 0;
  }
 }
 // the counter in the gun house: a shotgun for each, then things to argue about
 const g = [...L.map(() => 'sawn'), 'pistol', 'crossbow', 'machete', 'bat', 'revolver'].slice(0, 6);
 g.forEach((id, i) => put('gun', YARD.guns[i], {gid: id, ry: 0}));
 [
  ['bullets', 0.5],
  ['shells', 1.6],
  ['shells', 2.7],
  ['bullets', 3.8]
 ].forEach(([k, i]) => {
  const a = YARD.guns[0],
   b = YARD.guns[1];
  put(k, {x: a.x + (b.x - a.x) * i, z: a.z + (b.z - a.z) * i + 0, y: a.y - 0.02}, {ry: rnd()});
 });
 // not everyone wants a truck. A pickup and a four by four stand here too: each still needs a wheel, and somebody has to choose its front. The bus is ready to go
 for (const [t, x, g, col, off, L] of [
  // (with three or four at it there is a second wheel to do)
  ['pickup', 5.6, 'scrap-', 4, n > 2 ? [0, 3] : [0], 8],
  ['jeep', 9.3, 'timber-', 1, [3], 6],
  ['bus', -6.4, 'scrap-', -1, [], 30]
 ]) {
  const c = addCar?.(t, x, Z(21.5), 0, {fuel: build ? L : 26, gang: g});
  if (c) {
   c.looted = true;
   if (col >= 0) c.paint(col, PNT[col]);
   if (build) for (const i of off) c.leanWheel(c.wh[i]);
  }
 }
 L.forEach((p, i) => {
  resetPlayer(p, 0);
  const [x, z] = YARD.spawn[i];
  Object.assign(p, {mode: 'foot', seat: -1, x, z: Z(z), yaw: PI, wyaw: PI, pitch: -0.03, vx: 0, vz: 0, lock: true});
 });
 gt.k = 0;
 gateAt(0);
 gt.lamp.c.set('#ff3a20');
 gt.bulb.material.color.set('#ff3a20');
 G.msgT = 0;
 resetVisit((G.visits = (G.visits || 0) + 1));
 G.say?.(
  build
   ? 'Put the truck, the pickup or the four by four together, or take the bus. Take your time, nothing gets in here'
   : 'The truck is ready. Take what you need, then drive out through the gate',
  7
 );
}
const gateAt = k => {
 const g = YARD.gate;
 g.k = k;
 g.g.position.x = k * 8.7;
 g.g.updateMatrix();
 g.c.off = k > 0.95;
};
export function endYard() {
 resetVisit(0);
 G.yard = null;
 gateAt(0);
}
/** what it takes to the first petrol station: 590 m with stops and wrong turns. Two full cans in the yard are enough */
const ENOUGH = 38;
const missing = () => {
 const a = [],
  w = WHEEL.filter(k => TR.parts[k] <= 0).length,
  l = WHEEL.filter(k => TR.parts[k] > 0 && TR.nutsOn(k) < 8).length;
 if (w) a.push(w > 1 ? w + ' wheels' : '1 wheel');
 // it hangs there, but nobody can drive on it
 if (l) a.push(l > 1 ? 'the nuts of ' + l + ' wheels' : 'its wheel nuts');
 if (TR.gone.engine) a.push('engine');
 // (it stands in its tray, but nothing is connected)
 if (TR.noB) a.push(TR.fit.battery ? 'its battery cables' : 'battery');
 if (TR.gone.doorL && TR.gone.doorR) a.push('2 doors');
 else if (TR.gone.doorL || TR.gone.doorR) a.push(TR.gone.doorL ? 'left door' : 'right door');
 {
  const l = ['lampL', 'lampR'].filter(k => TR.gone[k]).length;
  if (l) a.push(l > 1 ? '2 headlights' : '1 headlight');
 }
 if (TR.fuel < ENOUGH) a.push('petrol (' + Math.floor(TR.fuel) + ' of ' + ENOUGH + ' L)');
 return a;
};
/** litres that take a car to the first petrol station: it drinks far less than the truck. One full can in the yard is enough */
const NEED = 20,
 SIDE = ['front left', 'front right', 'rear left', 'rear right'];
/** what a car still needs before the gate opens for it */
const lacks = c => {
 const a = [],
  names = l => l.map(w => SIDE[w.i]).join(' and ') + (l.length > 1 ? ' wheels' : ' wheel'),
  off = c.wh.filter(w => w.off),
  l = c.wh.filter(w => !w.off && w.nuts < NUTS);
 if (off.length) a.push('its ' + names(off));
 if (l.length) a.push('the nuts of its ' + names(l));
 // (the engine drinks a little while it stands here)
 if (c.fuel < NEED - 0.5) a.push('petrol (' + Math.floor(c.fuel) + ' of ' + NEED + ' L)');
 return a;
};
/** the line for a car somebody stands at or sits in */
const lineOf = c => {
 const l = lacks(c);
 return l.length ? Car(c) + ' needs ' + and(l) : '';
};
/** where most of them stand: a car, or the truck. The one it was before when it is a draw */
let at_ = null;
const standAt = () => {
 let b = null,
  m = 0;
 const on = P.filter(p => p.on && p.mode === 'foot');
 for (const c of [TR, ...CARS]) {
  if (c.dead) continue;
  const k = on.filter(p => (c === TR ? TR.near(p.x, p.z, 1.9) : near(c, p) < 1.9)).length + (c === at_ ? 0.5 : 0);
  if (k >= 1 && k > m) ((m = k), (b = c));
 }
 return (at_ = b);
};
const near = (c, p) => {
 c.toLocal(v.set(p.x, c.p.y, p.z), v);
 return hypot(max(0, abs(v.x) - c.K.x), max(0, c.K.z0 - v.z, v.z - c.K.z1));
};
const Car = c => rideName(c).replace(/^t/, 'T');
const and = a => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
/** the line at the top of the screen while you are here */
export function yardGoal() {
 const y = G.yard,
  m = missing(),
  c = lead();
 if (c && !inTruck()) {
  const l = !y.open && lineOf(c);
  if (l) return l;
  if (YARD.gate.k < 0.95) return 'Drive up to the gate';
  const w = waiting();
  return w.length && c.p.z < YZ - 6 ? 'Wait for ' + and(w.map(p => 'player ' + (p.i + 1))) : 'Drive out through the gate';
 }
 // whoever stands at a car wants to know about that one
 const by = standAt();
 if (by && by !== TR) return lineOf(by) || Car(by) + ' is ready. ' + (by.up.ram || by.type === 'bus' ? 'Get in' : 'Choose a front for it, or get in');
 if (m.length) return RIG[TR.rig].n.replace(/^t/, 'T') + ' needs ' + and(m) + (y.t < 40 ? '. Or take a car' : '');
 if (YARD.gate.k > 0.95) {
  const w = waiting();
  return w.length && TR.p.z < YZ - 6 ? 'Wait for ' + and(w.map(p => 'player ' + (p.i + 1))) : 'Drive out through the gate';
 }
 return TR.on ? 'Drive up to the gate' : 'Load what you need, get in and start the engine';
}
const waiting = () =>
 P.filter(p => (p.on && p.mode !== 'dead' && p.z > YZ - 1.5 && !(p.mode === 'seat' || p.mode === 'move')) || (p.on && p.car && p.car.p.z > YZ - 1.5));
const inTruck = () => P.some(p => p.on && !p.car && (p.mode === 'seat' || p.mode === 'move'));
/** things to do with a part in the hands, or with nothing in them, at the truck */
export function yardHere(p) {
 if (abs(TR.spd) > 0.6) return null;
 const c = p.carry;
 if (!c && hypot(p.x - YARD.wear.x, p.z - YARD.wear.z) < 1.7)
  return {
   k: 'we',
   t: '{use}: change clothes',
   do() {
    open(p, 'wear');
   }
  };
 TR.toLocal(v.set(p.x, TR.p.y, p.z), v);
 const x = v.x,
  z = v.z,
  nose = z < -1.9 && z > -5.2 && abs(x) < 2.2;
 const f = fitHere(p);
 if (f) return f;
 if (c) return null;
 if (nose && (TR.gone.engine || TR.noB))
  return {
   k: 'nn',
   t: TR.gone.engine
    ? 'No engine in here. One stands in the workshop' + (TR.noB ? ', and the battery too' : '')
    : 'No battery. Look on the bench in the workshop',
   soft: 1
  };
 for (const i of [0, 1]) {
  const s = i ? 1 : -1;
  if (TR.gone[i ? 'doorR' : 'doorL'] && x * s > 1 && x * s < 2.4 && z > -1.3 && z < 1)
   return seatOK() ? null : {k: 'nd', t: 'This door is off. It lies somewhere at the back of the yard', soft: 1};
 }
 return null;
}
const seatOK = () => !TR.stand;
/** once per step. True while the yard keeps the world outside asleep */
export function stepYard(d) {
 const y = G.yard,
  g = YARD.gate;
 if (!y) {
  if (g.k > 0 && g.g) gateAt(max(0, g.k - d / 3.4));
  return false;
 }
 y.t += d;
 stepVisit(d, y);
 for (const p of P)
  if (p.on) {
   p.hp = max(p.hp, min(100, p.hp + 8 * d));
   p.rads = 0;
   p.calm = max(p.calm, 20);
  }
 // the stands go when every wheel is tight, not when it only hangs there
 if (TR.stand && WHEEL.every(k => TR.nutsOn(k) > 7)) {
  TR.stand = false;
  S.thud(TR.p.x, TR.p.z, 1.6);
  S.metal(TR.p.x, TR.p.z, 1);
  G.shake = max(G.shake, 0.18);
  if (missing().length === 0) G.say('She is whole again', 3);
 }
 const c = inTruck() ? null : lead(),
  dz = (c ? c.p.z : TR.p.z) - YZ,
  open = y.open || (c ? c.on && dz < 27 && !lacks(c).length : !TR.stand && TR.on && dz < 34);
 if (open && !y.open) {
  y.open = 1;
  g.lamp.c.set('#5aff8a');
  g.bulb.material.color.set('#4aff7a');
  S.metal(0, YZ, 1.2);
  S.noise(1.2, 260, 0.4, 0, 'lowpass', 90);
  const bare = P.filter(p => p.on && !p.guns.some(q => q.id !== 'wrench'));
  if (bare.length && y.new)
   G.say(
    y.n > 1
     ? and(bare.map((p, i) => (i ? 'player ' : 'Player ') + (p.i + 1))) + (bare.length > 1 ? ' have' : ' has') + ' no gun yet'
     : 'You have no gun yet. The gun house is on the left',
    5
   );
 }
 if (open && g.k < 1) {
  gateAt(min(1, g.k + d / 3.6));
  if ((y.w -= d) < 0) {
   y.w = 0.3;
   S.metal(4 * g.k, YZ, 0.25);
   S.ratchet?.();
  }
 }
 if (dz < -10.5 && !waiting().length) {
  if (c) setRide(c);
  leave();
 }
 return true;
}
/** out on the road: now it counts */
function leave() {
 G.yard = null;
 G.t = 0;
 G.cue.start = 0;
 G.calm0 = 8;
 resetBeat(7, 'visit');
 for (const p of P)
  if (p.on) {
   p.safe = 2;
   p.calm = 14;
  }
 S.metal(0, YZ, 1.4);
 S.sting?.();
 save();
 G.onTrip?.();
}
