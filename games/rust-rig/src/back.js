// Somebody who died is not out of it for long: they wait at the next place where the friends stop, and walk out of the dark.
import {G, sin, cos, hypot, abs, atan2, max, floor, wrap, rnd} from './core.js';
import {collide, ground, inside, los} from './world.js';
import {TR} from './truck.js';
import {P, live, resetPlayer} from './players.js';
import {note} from './gear.js';
import {CARS} from './cars.js';
import {MARKS} from './map.js';
import {S} from './sound.js';
const REST = 25; // seconds before anybody comes back
/** the places people can hold out in. Not the raiders' */
const HOMES = MARKS.filter(m => m[2] !== 'r' && !/Bridge/.test(m[1]));
const here = () => -TR.p.z;
/** who dies at a place comes back at the next one, not at the same */
const next = p => HOMES.find(m => m[0] > (p.dAt ?? -999) + 60 && m[0] > here() - 45);
G.gone = p => {
 p.dAt = -p.z;
 p.dT = 0;
};
G.goneText = p => {
 const m = next(p);
 if (!m) return 'You are gone';
 const l = m[0] - here();
 return l > 45
  ? 'You are gone. You wait for them at ' + m[1] + ', in ' + max(50, floor(l / 50) * 50) + ' m'
  : p.dT < REST
    ? 'You are on your way'
    : 'You come out as soon as they stop here';
};
/** a free place near the truck, better one nobody is looking at */
function place(f) {
 let best = null,
  b = 1e9;
 for (let k = 0; k < 40; k++) {
  const a = rnd() * 6.283,
   e = 5 + rnd() * 6,
   t = {x: f.x + sin(a) * e, z: f.z + cos(a) * e};
  if (collide({...t}, 0.5) || inside(t.x, t.z) || TR.near(t.x, t.z, 1.2) || abs(ground(t.x, t.z) - ground(f.x, f.z)) > 1.2 || !los(f.x, f.z, t.x, t.z))
   continue;
  let c = e;
  for (const p of live()) if (abs(wrap(atan2(-(t.x - p.x), -(t.z - p.z)) - (p.wyaw ?? p.yaw))) < 0.9) c += 20;
  if (c < b) ((b = c), (best = t));
 }
 return best;
}
export function stepBack(d) {
 for (const p of P) {
  if (!p.on || p.mode !== 'dead') continue;
  p.dT = (p.dT ?? 0) + d;
  const L = live(),
   m = next(p);
  if (!m || p.dT < REST || abs(m[0] - here()) > 45 || abs(TR.spd) > 0.8) continue;
  const f = L.find(q => q.mode === 'foot') || L.find(q => q.seat >= 0) || L[0];
  if (!f || L.some(q => q.gr)) continue;
  const at = place(hypot(f.x - TR.p.x, f.z - TR.p.z) < 40 && f.mode === 'foot' ? f : TR.p);
  if (!at) {
   // no room here: look again in a moment
   p.dT = REST - 0.5;
   continue;
  }
  resetPlayer(p, 0);
  // that put them into a car if the friends have one
  for (const c of CARS) c.who.forEach((q, i) => q === p && (c.who[i] = null));
  const yaw = atan2(-(TR.p.x - at.x), -(TR.p.z - at.z));
  Object.assign(p, {mode: 'foot', seat: -1, car: null, x: at.x, z: at.z, y: undefined, yaw, wyaw: yaw, pitch: 0, vx: 0, vz: 0, lock: true, hp: 60, safe: 5});
  p.dAt = undefined;
  note(p, 'You held out here. Get in', 5);
  G.say?.('Player ' + (p.i + 1) + ' held out here and is back', 5);
  S.thud(at.x, at.z, 0.4);
 }
}
