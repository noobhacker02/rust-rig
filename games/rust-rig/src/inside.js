// What the front passenger can do without getting out, also while the truck drives. It holds, but it is not as good as a repair from outside.
import {have, use} from './bag.js';
import {G, ease, lerp, wrap, abs, atan2, hypot} from './core.js';
import {TR, W, SEATS, fix} from './truck.js';
import {note} from './gear.js';
import {S} from './sound.js';
import {seatWork} from './hands.js';
import {burst} from './look.js';
// k, when, how the hands do it, where (in the truck's own axes), seconds, text, up to how much it helps
const JOBS = [
 {k: 'in-fire', on: () => TR.fire > 0.03, how: 'spray', at: [0.3, 1.42, -0.95], h: 3.2, t: 'put the engine fire out', free: 1},
 {k: 'in-glass', on: P => P.glass > 0 && P.glass <= 45, how: 'tape', at: [0.42, 1.98, -0.74], h: 3, t: 'tape the windscreen', to: 60, part: 'glass'},
 {
  k: 'in-engine',
  on: P => P.engine > 0 && P.engine < 45,
  how: 'ratchet',
  at: [0.42, 1.5, -0.68],
  h: 4,
  t: 'patch the engine through the dashboard',
  to: 55,
  part: 'engine',
  snd: 1
 },
 {
  k: 'in-door',
  on: P => P.doorR > 0 && P.doorR <= 35 && !(TR.doorA[1] > 0.1),
  how: 'knock',
  at: [1.0, 1.6, -0.35],
  h: 2.6,
  t: 'beat the door straight',
  to: 60,
  part: 'doorR',
  snd: 1
 }
];
/** the same button runs the winch, and the winch goes first */
export const insideJob = () => (TR.ghost || W.st === 'fixed' ? null : JOBS.find(j => j.on(TR.parts)));
/** true while the hands are busy with it */
export function stepInside(p, q, d) {
 const j = insideJob();
 p.job = false;
 if (!q.winch) p.inL = false;

 if (!j) {
  if (p.key?.startsWith?.('in-')) p.hold = 0;
  return false;
 }
 if (!j.free && !(have(p, 'scrap') > 0)) {
  p.ms = 'You need scrap to ' + j.t;
  p.job = abs(TR.spd) > 1;
  return false;
 }
 p.job = true;
 p.ms = 'Hold {winch}: ' + j.t;
 if (!q.winch || p.inL) {
  p.hold = 0;
  return false;
 }
 if (p.key !== j.k) {
  p.key = j.k;
  p.hold = 0;
 }
 p.hold += d;
 p.show = p.hold / j.h;
 seatWork(p, j, p.show);
 // the head goes to the work by itself
 const e = SEATS[p.seat].eye,
  x = j.at[0] - e[0],
  y = j.at[1] - e[1],
  z = j.at[2] - e[2];
 p.look += wrap(atan2(-x, -z) - p.look) * ease(5, d);
 p.lookP = lerp(p.lookP, atan2(y, hypot(x, z)), ease(5, d));
 if (j.snd && (p.gs = (p.gs || 0) - d) < 0) {
  p.gs = 0.56;
  S.ratchet();
 }
 if (p.hold >= j.h) {
  p.hold = 0;
  p.inL = true;
  if (j.part) {
   use(p, 'scrap');
   fix(j.part, j.to);
   S.metal(p.x, p.z, 0.5);
   note(p, 'It holds for now');
  } else {
   TR.fire = 0;
   const o = TR.toWorld(TR.v.clone().set(0, 1.5, -2.4), TR.v.clone());
   burst(14, o.x, o.y, o.z, 1.5, {s: 0.5, g: 1.6, l: 1.6, a: 0.4, r: 0.3, gn: 0.3, b: 0.3});
   G.say?.('The fire is out', 3);
  }
 }
 return true;
}
