// Every trip has a road number: the same road with other things on it. The same number always gives the same cars,
// loot, infected and events. Number 0 is the road as it was built: the tests, the menu and the computer test use it.
import {G, abs, max, sin, cos, hypot, floor, rng, rnd} from './core.js';
import {CHECK, BLD, HOT, ITEMS, LAMPS, CAMPS, WRK, ground, near, collide, roadX, roadYaw, roadHW, inside, restore} from './world.js';
import {readyWrecks, settle} from './wrecks.js';
import {items, live} from './players.js';
import {TR} from './truck.js';
import {say} from './story.js';
const CALM = 26; // nothing is moved this close to where a trip starts
// here the road tells its own story: the yard, the film, the station, the motorway, the crash, the fallen tree, the pile-up, the gate, the city
const FIXED = [
 [-500, -396],
 [-135, -105],
 [12, 175],
 [196, 214],
 [418, 500],
 [806, 824],
 [880, 1700]
];
const fixed = s => FIXED.some(([a, b]) => s > a && s < b) || CHECK.some(c => abs(c - s) < CALM);
const HALF = 1.65, // half the width of the truck and a hand's breadth
 STEP = 0.4; // how far apart the lanes are that are tried
/** can the truck drive from s0 to s1 without pushing anything? It shifts sideways by at most 0.4 m for every metre */
export function way(s0, s1) {
 const C = [];
 near(-s1 - 2, -s0 + 2, c => {
  if (!c.open && !c.gone && (c.top ?? 9) > ground(c.x ?? (c.x0 + c.x1) / 2, c.z ?? (c.z0 + c.z1) / 2) + 0.35) C.push(c);
 });
 let free = null;
 for (let s = s0; s <= s1; s++) {
  const w = roadHW(s) + 2.6,
   n = floor((w * 2) / STEP),
   X = roadX(s),
   row = [];
  for (let i = 0; i <= n; i++) {
   const x = X - w + i * STEP;
   if (free && !free.some(o => abs(o - (x - X)) <= STEP * 1.01)) continue;
   let ok = true;
   for (const c of C) {
    const dx = c.box ? max(c.x0 - x, 0, x - c.x1) : abs(x - c.x) - c.r,
     dz = c.box ? max(c.z0 + s, 0, -s - c.z1) : abs(c.z + s) - c.r;
    if (dx < HALF && dz < 0.6) {
     ok = false;
     break;
    }
   }
   if (ok) row.push(x - X);
  }
  if (!row.length) return false;
  free = row;
 }
 return true;
}
/** does a car of this size fit here: nothing near it, level enough for the way it was built to stand */
function fits(w, x, z, yaw) {
 const c = cos(yaw),
  n = sin(yaw);
 for (const e of [-1, 0, 1]) {
  const px = x + n * e * (w.L - 1),
   pz = z + c * e * (w.L - 1);
  if (inside(px, pz)) return false;
  let ok = true;
  near(pz - 3, pz + 3, q => {
   if (!ok || q.wr === w) return;
   const dx = q.box ? max(q.x0 - px, 0, px - q.x1) : abs(px - q.x) - q.r,
    dz = q.box ? max(q.z0 - pz, 0, pz - q.z1) : 0;
   if ((q.box ? hypot(dx, dz) : hypot(px - q.x, pz - q.z) - q.r) < 1.35) ok = false;
  });
  if (!ok || ITEMS.some(i => hypot(i.x - px, i.z - pz) < 1.7) || HOT.some(h => hypot(h.x - px, h.z - pz) < 4)) return false;
 }
 // the same slope below its four corners as at home
 const h = (X, Z, y, a, b) => ground(X + cos(y) * a + sin(y) * b, Z - sin(y) * a + cos(y) * b) - ground(X, Z);
 for (const a of [-w.w, w.w]) for (const b of [-w.L * 0.65, w.L * 0.65]) if (abs(h(x, z, yaw, a, b) - h(w.x0, w.z0, w.yaw0, a, b)) > 0.09) return false;
 return true;
}
const STAT = (G.dealt = {stay: 0, side: 0, moved: 0, stuck: 0});
const single = () => {
 const W = readyWrecks(),
  at = w => w.b0 || [w.x0, w.z0];
 return W.filter(w => {
  const [x, z] = at(w);
  return !fixed(-z) && abs(x - roadX(-z)) < 9.6 && !WRK.some(o => o !== w && hypot(at(o)[0] - x, at(o)[1] - z) < 8);
 });
};
let W = null;
function cars(no) {
 // on the road as it is before anybody drove on it
 G.resetWrecks?.();
 restore(-1e9);
 W ??= single();
 // back to where they were built, all of them, before the next number
 for (const w of W) if (w.b0 && (w.x0 !== w.b0[0] || w.z0 !== w.b0[1] || w.yaw0 !== w.b0[2])) settle(w, ...w.b0);
 for (const k in STAT) STAT[k] = 0;
 if (!no) return;
 W.forEach((w, i) => {
  const s0 = -w.z0;
  const r = rng(no * 7919 + i * 131 + 1);
  const q = r();
  if (q < 0.25) return STAT.stay++;
  const off = q < 0.5;
  for (let t = 0; t < 40; t++) {
   const s = s0 + (r() - 0.5) * (28 + t),
    sd = r() < 0.5 ? -1 : 1,
    hw = roadHW(s),
    o = off ? sd * (hw + 2.2 + r() * 5) : sd * (r() < 0.45 ? hw + 0.6 + r() : r() * hw * 0.8),
    x = roadX(s) + o,
    yaw = off || r() < 0.4 ? r() * 6.283 : roadYaw(s) + (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.9;
   if (fixed(s) || !fits(w, x, -s, yaw)) continue;
   const old = [w.x0, w.z0, w.yaw0],
    was = way(s - 17, s + 17);
   if (!was) continue;
   settle(w, x, -s, yaw);
   if (way(s - 17, s + 17)) return off ? STAT.side++ : STAT.moved++;
   settle(w, ...old);
  }
  STAT.stuck++;
 });
 // once more, now that all of them stand: whatever closes the road goes home again
 for (let n = 0; n < 3; n++)
  for (const w of W) {
   const s = -w.z0;
   if (!w.b0 || w.x0 === w.b0[0] || way(s - 17, s + 17)) continue;
   settle(w, ...w.b0);
   STAT.moved--;
   STAT.stuck++;
  }
}
// ---- loot: the same things, in other places of the same stretch ----
const STRETCH = [
 [-420, -40],
 [160, 345],
 [345, 668],
 [668, 1010],
 [1010, 1238],
 [1238, 1500]
];
const LOOT = {ammo: 1, scrap: 1, can: 1, antidote: 1},
 UP = {scrap: 0.1, can: 0.22, ammo: 0.06, antidote: 0.06};
function loot(no) {
 for (const i of items) if (i.h0) i.home = i.h0;
 if (!no) return;
 STRETCH.forEach(([a, b], n) => {
  const r = rng(no * 104729 + n * 17 + 2),
   L = items.filter(i => LOOT[i.k] && !i.temp && i.s >= a && i.s < b),
   H = L.map(i => (i.h0 ??= i.home)).map((h, j) => ({x: h.x, z: h.z, y: h.y - UP[L[j].k]}));
  for (let i = H.length; i-- > 1;) {
   const j = floor(r() * (i + 1));
   [H[i], H[j]] = [H[j], H[i]];
  }
  L.forEach((i, j) => {
   i.home = {x: H[j].x, z: H[j].z, y: H[j].y + UP[i.k]};
  });
 });
}
// ---- one thing in every area that is different, and somebody says so on the radio ----
const HEADS = [
 [
  {t: 'Nobody at the roadblock answers any more', empty: 'highway', who: [['runner', 5, -121, 6]], at: -230},
  {t: 'More raiders than usual at the roadblock tonight', full: 'highway', at: -230},
  {t: 'Clear sky over the desert. No storm tonight', storm: 1e9, at: -330}
 ],
 [
  {t: 'Something very big walks on the forest road', who: [['brute', 1, [590, 600], 1]], at: 390},
  {t: 'Something jumps from tree to tree in the forest. Keep moving', who: [['roofer', 3, [500, 560], 11]], at: 390},
  {t: 'The forest is quiet tonight. Too quiet', few: [360, 668], at: 380}
 ],
 [
  {t: 'The blizzard comes early tonight', snow: 730, at: 690},
  {t: 'A whole pack came down to the mountain road', who: [['runner', 6, [745, 790], 8]], at: 700},
  {t: 'Nothing moves in the snow tonight', few: [690, 1000], at: 690}
 ],
 [
  {t: 'The street lamps in the south of the city are out', dark: [1010, 1200], at: 1035},
  {t: 'Two big ones walk in the avenue', who: [['brute', 2, [1190, 1230], 2]], at: 1060},
  {t: 'Glowing ones in the avenue. Watch the scanner', who: [['lantern', 4, [1180, 1330], 4]], at: 1060}
 ]
];
let heads = [];
function events(no) {
 heads = [];
 if (!no) return;
 HEADS.forEach((L, i) => {
  const r = rng(no * 15485863 + i * 29 + 3);
  if (r() < 0.16) return;
  const h = L[floor(r() * L.length)];
  // in the nights with a storm of their own nobody promises another sky
  if (G.mod?.storm && (h.storm || h.snow)) return;
  heads.push({...h, i});
 });
}
/** street lamps that are out on this road. After the dark nights have had their turn */
export function dealLamps() {
 for (const l of LAMPS)
  if (l.dOff) {
   l.on = true;
   l.dOff = false;
  }
 for (const h of heads)
  if (h.dark)
   for (const l of LAMPS)
    if (l.mesh && l.on !== false && -l.z > h.dark[0] && -l.z < h.dark[1]) {
     l.on = false;
     l.dOff = true;
    }
}
// the ones on all fours are long
const room = t => ({brute: 1, crawler: 1.15, stray: 1.15})[t] || 0.7;
const FIX = {watcher: 1, hauler: 1, digger: 1};
/** who waits where. L: how the road was built */
G.dealWho = L => {
 const no = G.road;
 if (!no) return L;
 const out = [];
 L.forEach((q, i) => {
  const r = rng(no * 49999 + i * 101 + 4),
   s = -q.z;
  if (heads.some(h => h.few && s > h.few[0] && s < h.few[1]) && r() < 0.65) return;
  // the first ones after a start, the station and the cabin are part of the story
  if (FIX[q.t] || q.o?.play || q.cue !== undefined || inside(q.x, q.z)?.id || (s > 120 && s < 175) || CHECK.some(c => s > c - 5 && s < c + 45))
   return void out.push(q);
  const k = r();
  if (k < 0.18) return;
  if (k < 0.4) return void out.push(q);
  out.push({...q, ...spot(r, q.x, q.z, 16, room(q.t))});
  if (r() < 0.24) out.push({...q, t: q.t === 'brute' ? 'runner' : q.t, ...spot(r, q.x, q.z, 20, room(q.t))});
 });
 for (const h of heads)
  for (const [t, n, at, off] of h.who || []) {
   const r = rng(no * 32452843 + h.i * 13 + 6),
    s = at.length ? at[0] + r() * (at[1] - at[0]) : at,
    e = r() < 0.5 ? -1 : 1;
   for (let i = 0; i < n; i++) out.push({t, ...spot(r, roadX(s) + e * off * (0.6 + r() * 0.6), -s, 5 + n, room(t))});
  }
 return out;
};
/** nobody new right where a trip starts */
const first = s => CHECK.some(c => s > c - 25 && s < c + 45);
/** a free place within so many metres, on the same side of a door as before and never right on somebody's way */
function spot(r, x, z, far, w) {
 const b = inside(x, z);
 for (let i = 0; i < 24; i++) {
  const a = r() * 6.283,
   e = far * (0.25 + 0.75 * r()),
   o = {x: x + sin(a) * e, z: z + cos(a) * e};
  if (first(-o.z) || inside(o.x, o.z) !== b || collide({...o}, w) || abs(ground(o.x, o.z) - ground(x, z)) > 1.2) continue;
  return {...o, yaw: r() * 6.283};
 }
 return {x, z, yaw: r() * 6.283};
}
/** how many of a camp's raiders are there: 0 none, 2 all of them, 1 as always */
G.dealCamp = id => (heads.some(h => h.empty === id) ? 0 : heads.some(h => h.full === id) ? 2 : 1);
let now = 0;
/** no: the number of the road. Called before anybody is put on it */
export function deal(no) {
 G.road = no;
 if (no !== now) {
  now = no;
  cars(no);
  loot(no);
 }
 events(no);
 const r = rng(no * 6151 + 5),
  h = heads.find(q => q.storm),
  at = r();
 // where the sandstorm starts (1e9: there is none tonight), where the blizzard starts, which trucks stand where
 // in front of the two gates or behind them, never where one has to see the boards
 G.stormAt = !no ? -400 : h ? h.storm : at < 0.5 ? -400 + at * 50 : 113 + (at - 0.5) * 60;
 G.snowAt = heads.find(q => q.snow)?.snow ?? (no ? 800 + r() * 85 : 885);
 G.swapRigs = !!no && r() < 0.5;
}
/** a number that was not there just before */
export const draw = () => {
 let n;
 do n = 1 + floor(rnd() * 999);
 while (n === now);
 return n;
};
export function stepDeal() {
 if (!heads.length || G.yard || G.msgT > 0.5) return;
 const s = -TR.p.z;
 for (const h of heads)
  if (!h.told && s > h.at) {
   if (s > h.at + 160) h.told = 1;
   else if (TR.batt > 3 && live().length) {
    h.told = 1;
    return say('Radio: "' + h.t + '"', 6);
   }
  }
}
