// Bodies on the road are in the way of wheels: the vehicle climbs over them, everybody inside feels it, and whoever was only
// lying there does not get up so soon.
import {G, abs, hypot, max} from './core.js';
import {ground} from './world.js';
import {TR} from './truck.js';
import {CARS} from './cars.js';
import {M} from './monsters.js';
import {RA} from './raiders.js';
import {live, hit1} from './players.js';
import {jolt} from './chase.js';
import {puff} from './look.js';
import {S} from './sound.js';
import {rumble} from './input.js';
const L = [], // x, z, how high, whose
 JOINT = [0, 1, 9, 12];
let used = 0;
/** how much higher a wheel stands here */
G.lump = (x, z) => {
 let h = 0;
 for (let i = 0; i < used; i++) {
  const l = L[i],
   dx = x - l.x,
   dz = z - l.z,
   e = (dx * dx + dz * dz) / 0.17;
  if (e >= 1) continue;
  const k = l.h * (1 - e) ** 2;
  if (k > 0.03) l.m.wh = G.t;
  if (k > h) h = k;
 }
 return h;
};
const lying = m => m.b && (m.s === 'dead' || m.s === 'rag');
/** once per step, before anything drives */
export function stepLumps() {
 used = 0;
 const V = [];
 if (!TR.ghost && abs(TR.spd) > 0.3) V.push(TR);
 for (const c of CARS) if (abs(c.spd || 0) > 0.3) V.push(c);
 if (!V.length) return;
 for (const A of [M, RA])
  for (const m of A) {
   if (!lying(m)) continue;
   let v = null;
   for (const c of V) if (hypot(c.p.x - m.x, c.p.z - m.z) < 7) v = c;
   if (!v) continue;
   // what the wheels touched in the step before
   if (m.wh > G.t - 0.05) roll(m, v);
   const big = m.t === 'brute' || m.t === 'hauler' ? 1.8 : 1;
   for (const j of JOINT) {
    const p = m.b.p[j],
     y = p.y - ground(p.x, p.z);
    if (y > 0.5 || y < -0.2) continue;
    const l = (L[used++] ??= {});
    l.x = p.x;
    l.z = p.z;
    l.h = (j < 2 ? 0.17 : 0.09) * big;
    l.m = m;
   }
  }
}
function roll(m, v) {
 if (m.rolled > G.t) return;
 m.rolled = G.t + 0.35;
 const s = abs(v.spd);
 if (s < 0.8) return;
 S.thud(m.x, m.z, 0.5 + s * 0.05);
 puff(m.x, ground(m.x, m.z) + 0.1, m.z, {vy: 0.5, s: 0.3, g: 1, l: 0.9, a: 0.2, r: 0.32, gn: 0.27, b: 0.22});
 if (v === TR) jolt(0.12 + s * 0.012);
 else for (const p of live()) if (p.car === v) rumble(p, 90, 0.5);
 if (m.s === 'rag') {
  m.play = 0;
  m.rt = max(m.rt || 0, 1.6);
  hit1(m, 25 + s * 9, v.v.x * 0.15, v.v.z * 0.15, true);
 }
}
