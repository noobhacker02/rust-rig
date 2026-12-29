// The beat of the night: quiet, then one kind of trouble, then quiet again. One clock for everybody who sends enemies:
// road runners (chase.js), the ones that come on foot and the raider cars (story.js), the hunts (monsters.js), thieves (raiders.js).
// They keep their own rules, but before they send somebody they ask G.beat.may(who). Fear is waiting: without the quiet there is nothing to wait for.
// Measured (team/notes/critic-s1.md): in the city no clock can make it quiet, too many stand there already. So the city is the top, and the long quiet lies before it.
import {G, hypot, min, max, abs, rnd, clamp} from './core.js';
import {TR} from './truck.js';
import {GATE_S} from './world.js';
import {live} from './players.js';
import {M, HU, giveUp} from './monsters.js';
import {RA} from './raiders.js';
import {spook, spookOff} from './spooks.js';

/** seconds of quiet in the desert, the forest, the snow and the city */
const REST = [
  [26, 38],
  [30, 44],
  [26, 38],
  [15, 24]
 ],
 /** for one, two, three and four players */
 LESS = [1.2, 1.2, 1, 0.92, 0.85],
 WAVE = [26, 26, 30, 33, 36],
 /** after the power station: the longest one of the night, and then the city */
 AFTER_SET = 55,
 /** so long nobody comes, whatever they do */
 SURE = [18, 20, 18, 9];
/** a clock that is set by hand to more than this belongs to a test: then the beat keeps out of everything */
const HELD = 900;
export const B = (G.beat = {
 ph: 'rest',
 t: 8,
 len: 8,
 /** the kind of the wave, the first kind after a start, how many there have been */
 w: '',
 first: '',
 n: 0,
 on: true,
 /** how much whoever has the most has on their hands, 0 to 1, and for how many seconds nobody has been near */
 top: 0,
 since: 99,
 /** true while it is quiet: whoever stands about lets a truck pass and only turns the head */
 hush: false,
 due: null,
 may,
 own,
 later,
 loud,
 held: () => held(),
 k: [0, 0, 0, 0],
 hp: [100, 100, 100, 100],
 gr: []
});
const held = () => !B.on || max(G.spawnT || 0, G.raidT || 0, HU.t || 0, G.chase?.t || 0) > HELD,
 area = () => clamp(G.stage || 0, 0, 3);
/** may somebody be sent now? who: road, amb, hunt, raid, thief, big, under */
function may(who) {
 if (held() || B.ph === 'set') return true;
 if (B.ph === 'wave') return B.w === who || (B.w !== 'raid' && B.w !== 'own' && (who === 'amb' || who === 'big' || who === 'under'));
 // single things that stand in the way or wait under the truck: late in the quiet, never right after a fight
 if (B.ph === 'rest') return (who === 'big' || who === 'under' || who === 'thief') && B.t < B.len * 0.34 && B.since > 12;
 return false;
}
/** somebody has a reason to send a raid right now (a camp you broke through): it is the next trouble, not one on top of this one */
function later(f) {
 if (held()) return f();
 B.due = f;
 B.dueT = 150;
 if (B.ph === 'rest') B.t = min(B.t, 12);
}
/** somebody calls them by what he does (a crate, a caller, the tanker): that is the trouble now, for t seconds, and nobody else is sent on top of it */
function own(t) {
 if (held() || B.ph === 'set') return;
 spookOff();
 Object.assign(B, {ph: 'wave', w: 'own', t, len: t, hot: 0, n: B.n + 1});
}
/** a bang, heard r metres away. In the quiet it brings them sooner */
function loud(r) {
 if (B.ph === 'rest' && r >= 40 && B.t > B.len * 0.3) B.t -= 2;
}
/** a new start or a checkpoint. t: the first quiet, w: what comes first after it */
export function resetBeat(t = 14, w = '') {
 spookOff();
 Object.assign(B, {w: '', n: 0, top: 0, since: 99, left: 0, first: w, due: null});
 B.k.fill(0);
 B.hp.fill(100);
 B.gr.length = 0;
 rest(t);
}
function rest(t) {
 B.ph = 'rest';
 B.t = B.len = t;
 B.busy = 0;
 // three of four times something is seen or heard in it that does nothing
 B.sp = t > 12 && rnd() < 0.75 ? t * (0.35 + rnd() * 0.3) : -1;
}
function wave(L, n) {
 const drive = abs(TR.spd) > 4;
 B.ph = 'wave';
 B.n++;
 B.hot = 0;
 B.t = B.len = WAVE[n];
 // he stands in the road, right after the gate: the same one who looked over it
 if (B.first === 'visit') {
  B.first = '';
  // (he stands there already since the gate opened, unless he was shot from the yard)
  if (!G.fol.m) spook(L, 'block');
  B.w = 'road';
  return;
 }
 const cars = G.raidFits?.() && G.raidT < 14;
 B.w = B.first || (B.due || (drive && cars) ? 'raid' : drive ? 'road' : 'hunt');
 B.first = '';
 // its clock is on now
 if (B.w === 'raid') {
  if (B.due) (B.due(), (B.due = null));
  else G.raidT = 0;
 }
 if (B.w === 'road' && G.chase.t < HELD) G.chase.t = 0;
 if (B.w === 'hunt' && HU.t < HELD) {
  HU.t = 0;
  // a hunt has its own warning, its own silence and its own end
  B.t = B.len = 80;
 }
}
const fighting = r =>
 r.b &&
 r.hp > 0 &&
 r.s !== 'surrender' &&
 r.s !== 'flee' &&
 r.s !== 'dead' &&
 r.s !== 'off' &&
 (r.car ? RA.chase && !RA.chase.off : r.cs ? r.cs.st === 'fight' : r.s !== 'idle');
const AFTER = new Set(['hunt', 'grab', 'drag', 'ride']);
/** every step, before anybody sends */
export function stepBeat(d) {
 const L = live(),
  n = min(4, L.length);
 B.hush = false;
 if (!n || G.over || G.yard || !B.on) return;
 // ---- how much each of them has on their hands: hits, grabs and everything close by. It only sinks while nothing is near
 let foe = false,
  top = 0;
 for (const p of L) {
  let c10 = 0,
   c20 = 0;
  for (const m of M) {
   // (the digger always hunts, also deep in the ground)
   if (!m.b || !AFTER.has(m.s) || m.blk || m.dg?.under > 0.5) continue;
   const e = hypot(m.x - p.x, m.z - p.z);
   if (e < 25) foe = true;
   if (e < 20) c20++;
   if (e < 10) c10++;
  }
  for (const r of RA) if (fighting(r) && hypot(r.x - p.x, r.z - p.z) < 45) ((foe = true), c20++);
  const i = p.i,
   lost = B.hp[i] - p.hp;
  let k = B.k[i];
  if (lost > 0) k += lost / 40;
  B.hp[i] = p.hp;
  if (p.gr && !B.gr[i]) k += 0.35;
  B.gr[i] = !!p.gr;
  if (p.mode === 'down') k = 1;
  k += 0.05 * min(3, c10) * d;
  if (!c20) k -= 0.05 * d;
  B.k[i] = clamp(k, 0, 1);
  top = max(top, B.k[i]);
 }
 B.top = top;
 B.since = foe ? 0 : B.since + d;
 if (held()) return;
 // ---- the power station and the last stand have their own drums. The station: until everybody is thirty metres behind the gate
 const past = -TR.p.z - GATE_S,
  drums = G.power && (G.gateK < 1 || (past < 30 && past > -80));
 B.drum = drums ? (B.drum || 0) + d : 0;
 if (G.stand || (drums && (G.gateK < 1 || B.drum < 90))) {
  if (B.ph !== 'set') spookOff();
  B.ph = 'set';
  return;
 }
 // whoever still runs after them loses them now, and then comes the longest quiet of the night
 if (B.ph === 'set') Object.assign(B, {ph: 'fade', left: AFTER_SET, fd: 0});
 B.hush = B.ph !== 'wave';
 if (B.due && (B.dueT -= d) < 0) B.due = null;
 B.t -= d;
 if (B.ph === 'rest') {
  if (foe) {
   // they went and woke somebody: nobody is sent on top of that, and the rest of the quiet comes afterwards
   B.left = max(SURE[area()], B.t);
   B.ph = 'fade';
   B.fd = 0;
   spookOff();
   return;
  }
  if (B.sp > 0 && B.t < B.sp) {
   B.sp = -1;
   spook(L);
  }
  // hands full, or far from the others: that is when they come. (Not while a friend is on the ground)
  if (B.since > SURE[area()] && B.len - B.t > SURE[area()] && B.t > 1.5 && !L.some(p => p.mode === 'down')) {
   const busy = L.some(p => p.mode === 'foot' && (p.hold > 0.6 || p.carry) && (n < 2 || L.every(q => q === p || hypot(q.x - p.x, q.z - p.z) > 12)));
   B.busy = busy ? B.busy + d : 0;
   if (B.busy > 1.2) B.t = 0;
  }
  if (B.t <= 0) wave(L, n);
  return;
 }
 if (B.ph === 'wave') {
  B.hot = top > 0.7 ? B.hot + d : 0;
  const t = B.len - B.t,
   over = B.w === 'hunt' ? HU.ph === 'calm' && t > 2 : B.w === 'raid' ? t > 6 && (!RA.chase || RA.chase.off) : false;
  // cars full of raiders are not called back by a clock
  if (B.hot > 3 || over || (B.t <= 0 && B.w !== 'raid') || B.t < -60) {
   // cars that are still behind you after a minute and a half turn round
   if (B.w === 'raid' && B.t < -60 && RA.chase) RA.chase.off = true;
   B.ph = 'fade';
   B.left = 0;
   B.fd = 0;
  }
  return;
 }
 // ---- nobody new. Whoever has lost sight of them gives up, the others are fought out
 B.fd = (B.fd || 0) + d;
 giveUp(B.fd > 25 ? 17 : 26);
 if (B.since > 3) {
  const [a, b] = REST[area()],
   t = B.left || max(SURE[area()] + 2, (a + rnd() * (b - a)) * LESS[n] * (0.4 + 0.6 * (G.mod?.spawn || 1)) * (B.n % 4 === 3 ? 1.6 : 1));
  B.left = 0;
  rest(B.due ? 5 : t);
 }
}
