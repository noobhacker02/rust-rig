// Somebody joins while the others already play: next to a friend, in a free seat, or in the yard. Nobody has to stop for it.
import {G, sin, cos, hypot, abs, PI} from './core.js';
import {YARD, YZ, ground, los} from './world.js';
import {TR} from './truck.js';
import {P, live, resetPlayer, enterCar, seatFree} from './players.js';
import {kitOf, note} from './gear.js';
const foot = (p, x, z, yaw, y) => Object.assign(p, {mode: 'foot', seat: -1, x, z, y, yaw, wyaw: yaw, pitch: 0, vx: 0, vz: 0, lock: true});
/** in the truck, also while climbing to another seat or in somebody's grip */
const inTruck = q => q.seat >= 0 && q.mode !== 'foot' && q.mode !== 'car' && q.mode !== 'dead';
/** everybody drives away in a full car: whoever came now would stand alone on the road. Says why not, or nothing */
export function noRoom() {
 const L = live();
 if (!L.length || L.some(q => q.mode !== 'car') || L.some(q => q.car && q.car.seats.some((_, k) => !q.car.who[k]))) return '';
 return hypot(L[0].car.v.x, L[0].car.v.z) > 3 ? 'The car is full. Stop first, then press again' : '';
}
/** puts a player who has just been made into the trip that is running */
export function dropIn(p) {
 const L = live().filter(q => q !== p),
  f = L.find(q => q.mode === 'foot') || L[0];
 kitOf(p, !!G.yard?.new);
 // what they had when they left lies in the locker
 p.bag = {shells: 6, bandage: 1};
 const seat = L.some(inTruck) ? seatFree() : undefined;
 resetPlayer(p, seat ?? 0);
 hello(p);
 // the friends have a car: reset has already found a seat in it
 if (p.mode === 'car') return;
 if (G.yard) {
  const [x, z] = YARD.spawn[p.i];
  if (!f || hypot(f.x - x, f.z - YZ - z) < 60) return foot(p, x, YZ + z, PI);
 }
 if (seat !== undefined) return;
 const c = L.find(q => q.mode === 'car' && q.car)?.car,
  i = c ? c.seats.findIndex((_, k) => !c.who[k]) : -1;
 if (i >= 0) return enterCar(p, c, i);
 if (!f) return foot(p, TR.p.x + 2.4, TR.p.z, TR.yaw);
 foot(p, f.x, f.z, f.yaw, f.y);
 // a free place one step away, on the same floor and not behind a wall
 for (let k = 0; k < 8; k++) {
  const w = f.yaw + PI / 2 + (k * PI) / 4,
   x = f.x - sin(w) * 1.1,
   z = f.z - cos(w) * 1.1;
  if (los(f.x, f.z, x, z) && abs(ground(x, z) - ground(f.x, f.z)) < 0.4) return foot(p, x, z, f.yaw, f.y);
 }
}
function hello(p) {
 p.safe = 4;
 note(p, 'You are player ' + (p.i + 1), 5);
 G.say?.('Player ' + (p.i + 1) + ' is here', 3);
}
