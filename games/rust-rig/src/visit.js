// Somebody at the gate of the yard. Nothing gets in here, that is the rule. But something out there knows that you are in.
// The night goes silent, steps outside, nails along the sheet metal, two bangs that make the gate jump. Then the gate opens for you, and he stands in your light:
// the road worker of spooks.js. He is the first who comes for you.
// (Tried and thrown away: his face over the top of the gate. The sign LAST SAFE YARD hangs right in front of it.)
import {G, min, max, abs, hypot, rnd, ease, clamp, lerp, smooth} from './core.js';
import {YARD, YZ, LAMPS, roadX} from './world.js';
import {S} from './sound.js';
import {puff} from './look.js';
import {rumble} from './input.js';
import {P, live} from './players.js';
import {stepM} from './monsters.js';
import {FOL, inRoad} from './spooks.js';
/** the plane the gate hangs in */
const PLANE = YZ + 0.4;
/** st: where it is, t: for how long, at: when it begins, z and v: how far the gate is pushed in and how fast it swings, x: where he bangs */
export const VI = (G.visit = {st: 'off', t: 0, at: 0, z: 0, v: 0, x: 0, m: null});
const lamps = k => {
 for (const l of LAMPS)
  if (l.on !== false && hypot(l.x, l.z - PLANE) < 13) {
   if (k === undefined) ((l.flick = l.vf), delete l.vf);
   else {
    if (!('vf' in l)) l.vf = l.flick;
    l.flick = k;
   }
  }
};
/** k: how often there was a start in the yard. The first time he always comes, later two times in three. 0: the yard is over */
export function resetVisit(k) {
 if (VI.dark) lamps();
 Object.assign(VI, {
  st: k === 1 || (k && rnd() < 0.67) ? 'wait' : 'off',
  t: 0,
  at: 22 + rnd() * 7,
  z: 0,
  v: 0,
  x: rnd() < 0.5 ? -1.9 : 1.7,
  m: null,
  dark: false,
  here: false
 });
 swing(0);
}
/** everybody hears it, whoever stands close feels it */
const shock = (k, ms) => {
 for (const p of live()) {
  const e = hypot(p.x - VI.x, p.z - PLANE),
   n = k * clamp(1.25 - e / 34, 0.35, 1);
  p.sc = max(p.sc || 0, n);
  rumble(p, ms, n);
 }
 G.shake = max(G.shake, k * 0.4);
};
function bang(k) {
 VI.v += 2.7 * k;
 S.metal(VI.x, PLANE, 2 * k);
 S.thud(VI.x, PLANE, 2 * k);
 S.noise(0.6, 170, 1.1 * k, 0, 'lowpass', 50);
 if (k > 1 && G.opt?.scare !== 0) S.jump(0.45);
 for (let i = 0; i < 14; i++)
  puff(VI.x + (rnd() - 0.5) * 6, 0.1 + rnd() * 3, PLANE + 0.3, {
   vx: (rnd() - 0.5) * 0.7,
   vz: 1 + rnd(),
   vy: 0.1,
   s: 0.35,
   g: 1.3,
   l: 1.8,
   a: 0.3,
   r: 0.42,
   gn: 0.36,
   b: 0.29
  });
 shock(0.55 * k + 0.2, 260);
}
/** the sheet metal gives a little and swings back. Only the picture moves, the wall stays where it is */
function swing(d) {
 const g = YARD.gate.g;
 if (!g || (!VI.z && !VI.v && g.position.z === YZ + 0.46)) return;
 VI.v += (-VI.z * 420 - VI.v * 9) * d;
 VI.z += VI.v * d;
 if (abs(VI.z) < 2e-4 && abs(VI.v) < 4e-3) VI.z = VI.v = 0;
 g.position.z = YZ + 0.46 + VI.z;
 g.rotation.x = VI.z * 0.3;
 g.updateMatrix();
}
const next = st => Object.assign(VI, {st, t: 0, n: 0, c: 0, two: 0});
/** once per step while the yard keeps the world outside asleep. y: G.yard */
export function stepVisit(d, y) {
 swing(d);
 VI.t += d;
 // the gate opens: there he stands. The world outside still sleeps, so he is moved from here
 if (y.open && !VI.here) {
  VI.here = true;
  if (VI.dark) lamps();
  VI.dark = false;
  S.hq = 0;
  VI.st = 'off';
  if (!FOL.m) VI.m = inRoad(roadX(-YZ + 17) - 0.6, YZ - 17);
 }
 if (VI.m) {
  const m = VI.m;
  if (m.s === 'off') VI.m = null;
  else {
   stepM(m, d);
   // nothing gets in here. He comes as far as the gate, and there he stops
   m.at = max(m.at, 0.5);
   if (m.z > YZ - 1.2) m.z = YZ - 1.2;
  }
 }
 if (VI.st === 'off') return;
 const u = VI.t;
 if (VI.st === 'wait') {
  // when somebody goes up to the gate he does not wait any longer
  if (u > VI.at || (u > 9 && P.some(p => p.on && p.mode === 'foot' && p.z < YZ + 6 && abs(p.x) < 6))) next('steps');
  return;
 }
 S.hq = lerp(S.hq || 0, VI.st === 'gone' ? 0 : 0.95, ease(VI.st === 'gone' ? 0.7 : 3, d));
 if (VI.st === 'steps') {
  if (!VI.dark) lamps(0.2);
  VI.dark = true;
  // from the left to the right, or the other way
  const x = lerp(-VI.x * 3.2, VI.x, smooth(0, 3.8, u));
  if (u < 3.8 && (VI.n -= d) < 0) {
   VI.n = 0.62;
   S.step(x, YZ + 1, 'dirt', 4);
  }
  if (u > 1.4 && u < 4 && (VI.c -= d) < 0) {
   VI.c = 0.7;
   S.scrape(x, YZ + 3, 1.6);
  }
  if (u > 4.4 && !VI.two) ((VI.two = 1), S.radio(VI.x, YZ + 3, 2.2));
  // more than a second of nothing at all
  if (u > 7) (next('bang'), bang(0.8));
  return;
 }
 if (VI.st === 'bang') {
  if (!VI.two && u > 0.9) ((VI.two = 1), bang(1.2));
  if (u > 2.6) (S.growl(VI.x, YZ + 4, 1.4), next('gone'));
  return;
 }
 if (u > 0.9 && u < 3.4 && (VI.n -= d) < 0) {
  VI.n = 0.25;
  S.step(VI.x * (1 + u), YZ + 1 - u * 6, 'dirt', 4 - u * 0.6);
 }
 if (u > 1.6 && VI.dark) (lamps(), (VI.dark = false));
 if (u > 2 && !VI.told) {
  VI.told = 1;
  G.say?.('Nothing gets in here. But it knows where you are', 5);
 }
 if (u > 6) ((S.hq = 0), (VI.st = 'off'), (VI.told = 0));
}
