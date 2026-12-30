// Guns, the shared bag, searching, making things, garages, throwing, and what is kept between trips.
import {known} from './wall.js';
import {REACH, BOX, BOXN, have, use, gain, shift, roomOf, used, mine, can, pay, cost, words, unpack, packed, least, leastAll} from './bag.js';
import {TABS, stepInv, turnPage} from './inv.js';
import {CAN, litres, drain, kept as cargoKept, restore as cargoRestore} from './cargo.js';
import {V, G, T, sin, cos, atan2, hypot, min, max, abs, PI, floor, clamp, wrap, rnd, pick} from './core.js';
import * as World from './world.js';
import {scene, puff, burst} from './look.js';
import {gunMesh, propMesh, warmGuns, caseSetup, stepCases, drawCases} from './props.js';
import {TR, W, ENG, PNT, FRONT} from './truck.js';
import {offer} from './steps.js';
import {CARS, NOSE, carNear, fitGun} from './cars.js';
import {wheelAt} from './carwheel.js';
import {frontAt, layFront} from './carfront.js';
import {RA, hurtRaider} from './raiders.js';
import {addChart, packChart, newChart, chartKeys} from './chart.js';
import {NOTES, readNote, readCount} from './notes.js';
import {S} from './sound.js';
import {boom} from './breaks.js';
import {track} from './blow.js';
import {noise, hurtM} from './monsters.js';
import {P, addItem, live, items, layAt} from './players.js';
const {ground, collide, inside, LAMPS, lamp} = World,
 INTER = World.INTER || [],
 GARAGES = World.GARAGES || [];
// ---- weapons ----
export const WPN = {
 sawn: {n: 'Double barrel', two: 1, a: 'shells', mag: 2, dmg: 130, cone: 0.21, rng: 18, rate: 0.5, rel: 1.6, kick: 1, loud: 62, pel: 6},
 shotgun: {n: 'Pump shotgun', a: 'shells', mag: 5, dmg: 135, cone: 0.18, rng: 21, rate: 0.8, rel: 2.3, one: 0.42, kick: 1, loud: 64, pel: 6, two: 1},
 pistol: {n: 'Pistol', a: 'bullets', mag: 10, dmg: 38, cone: 0.07, rng: 34, rate: 0.2, rel: 1.3, kick: 0.42, loud: 44},
 revolver: {n: 'Revolver', a: 'bullets', mag: 6, dmg: 82, cone: 0.06, rng: 36, rate: 0.42, rel: 2, kick: 0.75, loud: 52},
 smg: {n: 'Submachine gun', a: 'bullets', mag: 28, dmg: 22, cone: 0.09, rng: 27, rate: 0.085, rel: 1.9, kick: 0.24, loud: 48, auto: 1, two: 1},
 rifle: {n: 'Rifle', a: 'rifle', mag: 12, dmg: 72, cone: 0.05, rng: 62, rate: 0.22, rel: 2.1, kick: 0.55, loud: 66, two: 1},
 sniper: {n: 'Hunting rifle', a: 'rifle', mag: 4, dmg: 240, cone: 0.035, rng: 110, rate: 1.2, rel: 2.7, kick: 0.95, loud: 72, two: 1},
 mounted: {n: 'Mounted gun', a: 'rifle', mag: 40, dmg: 52, cone: 0.055, rng: 75, rate: 0.11, rel: 3.4, kick: 0.22, loud: 70, auto: 1, two: 1, mnt: 1},
 cannon: {n: 'Scrap cannon', a: 'scrap', mag: 1, dmg: 330, cone: 0.26, rng: 27, rate: 0.35, rel: 1.9, kick: 1.25, loud: 82, two: 1, pel: 14, mnt: 1, big: 1},
 launcher: {n: 'Bomb launcher', a: 'pipebomb', mag: 5, dmg: 0, cone: 0.05, rng: 70, rate: 0.75, rel: 3.2, kick: 0.7, loud: 40, two: 1, mnt: 1},
 crossbow: {
  n: 'Crossbow',
  a: 'bolts',
  mag: 1,
  dmg: 210,
  cone: 0.05,
  rng: 58,
  rate: 0.3,
  rel: 1.8,
  kick: 0.3,
  loud: 5,
  two: 1,
  d: 'Silent. Bolts can be picked up again'
 },
 flaregun: {
  n: 'Flare gun',
  a: 'flares',
  mag: 1,
  dmg: 70,
  cone: 0.05,
  rng: 60,
  rate: 0.5,
  rel: 1.5,
  kick: 0.55,
  loud: 30,
  d: 'Lights up the dark and burns. The infected come to look'
 },
 lmg: {
  n: 'Heavy machine gun',
  a: 'rifle',
  mag: 60,
  dmg: 50,
  cone: 0.08,
  rng: 62,
  rate: 0.1,
  rel: 3.6,
  kick: 0.34,
  loud: 74,
  auto: 1,
  two: 1,
  slow: 0.7,
  d: 'Sixty rounds. Slow to carry'
 },
 flamer: {
  n: 'Flamethrower',
  a: 'gas',
  mag: 8,
  dmg: 15,
  cone: 0.24,
  rng: 8.5,
  rate: 0.09,
  rel: 2.6,
  kick: 0.12,
  loud: 26,
  auto: 1,
  two: 1,
  use: 0.16,
  d: 'Burns petrol. Fill it next to the cans in the truck'
 },
 nailer: {
  n: 'Nailer',
  a: 'scrap',
  per: 6,
  mag: 24,
  dmg: 13,
  cone: 0.07,
  rng: 17,
  rate: 0.13,
  rel: 2,
  kick: 0.2,
  loud: 13,
  auto: 1,
  nail: 1,
  d: 'Quiet. Nails slow them down, and enough of them hold them to the ground. Eats scrap'
 },
 turner: {
  n: 'Drum rifle',
  a: 'bullets',
  mag: 8,
  dmg: 88,
  cone: 0.05,
  rng: 52,
  rate: 0.48,
  rel: 1.2,
  one: 0.52,
  kick: 0.6,
  loud: 58,
  two: 1,
  thru: 1,
  d: 'Goes through one and hits the next. Filled round by round, fire breaks it off'
 },
 wrench: {n: 'Wrench', melee: 1, dmg: 55, rng: 2, rate: 0.5},
 bat: {n: 'Bat', melee: 1, dmg: 66, rng: 2.2, rate: 0.58},
 machete: {n: 'Machete', melee: 1, dmg: 92, rng: 2.1, rate: 0.52}
};
export const mount = {id: 'mounted', n: 40, lv: 0};
export const curGun = p =>
 p.mode === 'seat' && p.seat === 2 && TR.up?.mount ? mount : p.mode === 'car' && p.car?.gun && p.cs === p.car.gunSeat ? p.car.gun : p.guns[p.gi] || p.guns[0];
export const magOf = g => floor((WPN[g.id].mag || 0) * (1 + 0.25 * g.lv)),
 dmgOf = g => WPN[g.id].dmg * (1 + 0.25 * g.lv);
/** how many rounds p has for this gun. per: one piece makes so many, and only out of the own bag, so that nobody shoots the repairs away */
export const rounds = (p, w) => (w.per ? mine(p, w.a) * w.per : have(p, w.a));
/** how many rounds go in now */
export function goesIn(p, g) {
 const w = WPN[g.id],
  n = magOf(g) - g.n;
 return w.per ? min(floor(n / w.per), mine(p, w.a)) * w.per : min(n, floor(have(p, w.a)));
}
/** n rounds go in, and out of the bag */
export function fill(p, g, n) {
 const w = WPN[g.id];
 if (w.per) p.bag[w.a] -= n / w.per;
 else if (!use(p, w.a, n)) return false;
 g.n += n;
 return true;
}
// guns that are filled round by round (one: seconds for each). a to b: the same movement again for each, c: where the last one ends, t: from there the hand goes back
const ONE = {shotgun: {a: 0.13, b: 0.39, c: 0.29, t: 0.81}, turner: {a: 0.14, b: 0.5, c: 0.4, t: 0.7}},
 IN = 0.3,
 OUT = 0.45,
 BRK = 0.2;
/** starts to reload */
export function reload(p, g) {
 const w = WPN[g.id];
 p.relD = p.relB = p.fq = 0;
 p.relN = w.one ? goesIn(p, g) : 0;
 p.rel = p.relT = w.one ? IN + p.relN * w.one + OUT : w.rel;
 p.relS = 0;
 if (!w.one) S.reload(g.id);
}
/** how far a reload is, 0 to 1 the way the pictures in guns.js count. -1: none */
export function relK(p) {
 if (!(p.rel > 0)) return -1;
 const g = curGun(p),
  w = WPN[g.id],
  R = w.one && ONE[g.id];
 if (!R) return clamp(1 - p.rel / (w.rel || 1), 0, 1);
 if (p.relB) return (p.relB * p.rel) / BRK;
 const e = p.relT - p.rel - IN,
  i = floor(e / w.one),
  f = e / w.one - i;
 if (e < 0) return (R.a * (e + IN)) / IN;
 if (i < p.relN) return R.a + ((i < p.relN - 1 ? R.b : R.c) - R.a) * f;
 return clamp(R.t + ((1 - R.t) * (e - p.relN * w.one)) / OUT, 0, 1);
}
/** fire while it is filled round by round: the hand goes back, then it shoots with what is in it */
export function breakOff(p) {
 const g = curGun(p),
  k = relK(p);
 if (!WPN[g.id].one || g.n < 1 || p.relB || k > ONE[g.id].t) return;
 p.relB = max(0.01, k);
 p.rel = BRK;
 p.fq = 1;
}
/** true: the gun is ready again */
export function stepReload(p, d) {
 const g = curGun(p),
  w = WPN[g.id];
 p.rel -= d;
 if (w.one && !p.relB && p.relS < p.relN && p.relT - p.rel - IN >= p.relS * w.one) {
  p.relS++;
  S.round(g.id);
 }
 if (w.one && !p.relB)
  while (p.relD < p.relN && p.relT - p.rel - IN > (p.relD + 0.72) * w.one) {
   p.relD++;
   if (!fill(p, g, 1)) p.relN = p.relD;
  }
 if (p.rel > 0) return false;
 if (!w.one && w.a) fill(p, g, goesIn(p, g));
 S.noise(0.08, 1800, 0.3, 0, 'bandpass');
 return true;
}
export const newGun = (id, n) => ({id, n: n ?? WPN[id].mag ?? 0, lv: 0}),
 starter = () => [newGun('sawn'), newGun('wrench')];
export const gunCopy = (id, lod = 0) => gunMesh(id, lod);
caseSetup(
 scene,
 (x, z) => ground(x, z),
 (x, y, z, k, s) => {
  const [v, q] = S.at(x, z);
  S.clk(k === 2 ? 1300 : 3600 + rnd() * 1400, 0, min(0.1, 0.05 * s) * v, q);
 }
);
{
 const w = () => warmGuns(Object.keys(WPN)) || setTimeout(w, 40);
 setTimeout(w, 300);
}
/** seconds to put one gun away and take another: half of it each */
export const SWAP = 0.36;
/** long: on the back. short: on the thigh. tool: across the bag */
export const sort = id => (WPN[id].melee ? 'tool' : WPN[id].two && id !== 'sawn' ? 'long' : 'short');
/** as many as the body has places for (racks.js) */
export const MOST = {long: 2, short: 2, tool: 1};
/** the gun in place i comes into the hand */
export function takeGun(p, i) {
 if (i === p.gi || !p.guns[i]) return;
 p.gi = i;
 p.rel = 0;
 p.sw = SWAP;
 S.noise(0.09, 1500, 0.2, 0, 'bandpass', 600);
 note(p, WPN[p.guns[i].id].n, 1.4);
}
/** once: the gun before this one. Again within a second: the one before that, and so on */
export function nextGun(p) {
 if (p.guns.length < 2) return;
 const cur = p.guns[p.gi] || p.guns[0];
 if (!p.swL || !(G.t - p.swT < 1) || p.swL.length !== p.guns.length) {
  // last used first
  const L = [cur, ...(p.last || []), ...p.guns].filter((q, i, a) => p.guns.includes(q) && a.indexOf(q) === i);
  p.swL = p.last = L;
  p.swI = 0;
 }
 p.swT = G.t;
 p.swI = (p.swI + 1) % p.swL.length;
 takeGun(p, p.guns.indexOf(p.swL[p.swI]));
}
export function giveGun(p, id, n, lv = 0) {
 const w = WPN[id],
  same_ = p.guns.find(g => g.id === id);
 if (same_ && !w.melee) {
  const k = n ?? floor(w.mag / 2);
  if (w.a === 'gas') same_.n = min(magOf(same_), same_.n + k);
  else gain(p, w.a, w.per ? floor(k / w.per) : k);
  same_.lv = max(same_.lv, lv);
  note(p, w.n + ': took the ammo');
  return;
 }
 const g = newGun(id, n),
  s = sort(id),
  L = p.guns.filter(q => sort(q.id) === s);
 g.lv = lv;
 p.last = [p.guns[p.gi], ...(p.last || [])].filter(Boolean);
 if (L.length >= MOST[s]) {
  // no place for it on the body: the one in the hand, or the one used least lately, lies down here
  const o = L.includes(p.guns[p.gi]) ? p.guns[p.gi] : L.reduce((a, q) => (at(p, q) > at(p, a) ? q : a)),
   i = p.guns.indexOf(o);
  dropGun(p, o);
  p.guns[i] = g;
  p.gi = i;
 } else {
  p.guns.push(g);
  p.gi = p.guns.length - 1;
 }
 p.swL = null;
 p.rel = 0;
 p.sw = SWAP;
 if (n === undefined && (w.a === 'bolts' || w.a === 'flares')) gain(p, w.a, w.a === 'bolts' ? 6 : 4);
 note(p, 'Took: ' + w.n + (w.d ? '. ' + w.d : ''), w.d ? 5 : 2.6);
 S.ratchet();
}
/** how long ago it was used, as a place in the row */
const at = (p, g) => {
 const i = (p.last || []).indexOf(g);
 return i < 0 ? 99 : i;
};
/** the gun in place i lies down in front of p */
export function layGun(p, i) {
 const [g] = p.guns.splice(i, 1);
 dropGun(p, g);
 if (p.gi > i || p.gi >= p.guns.length) p.gi = max(0, p.gi - 1);
 p.rel = 0;
 p.sw = SWAP / 2;
 S.thud(p.x, p.z, 0.5);
}
export function laySack(b) {
 for (const k in b.has) if (!(b.has[k] > 0)) delete b.has[k];
 b.gone = !Object.keys(b.has).length;
 b.g.visible = !b.gone;
}
/** one press at the truck: what makes things goes into the locker, and out of it comes what one needs on the road */
export function pack(p) {
 const b = (p.bag ??= {}),
  z = roomOf(p),
  // the others want some too
  near = P.filter(q => q.on && (q === p || atRide(q, 12))).length;
 let n = 0;
 for (const k of ['scrap', 'cloth', 'wire', 'powder', 'chem', 'part']) n += shift(b, BOX, BOXN, k, 999);
 for (const g of p.guns) {
  const a = WPN[g.id].a;
  // the nailer eats scrap: some stays with you
  if (WPN[g.id].per) shift(BOX, b, z, a, 4 - mine(p, a));
  else if (a && a !== 'gas') n += shift(BOX, b, z, a, min(Math.ceil((BOX[a] || 0) / near), max(0, AMMO[a] - mine(p, a))));
 }
 for (const [k, m] of [
  ['bandage', 2],
  ['food', 1],
  ['medkit', 1]
 ])
  n += shift(BOX, b, z, k, min(Math.ceil((BOX[k] || 0) / near), max(0, m - mine(p, k))));
 note(
  p,
  n
   ? 'Packed: ammo and bandages with you, parts in the ' + (TR.ghost ? 'back' : 'locker')
   : used(b) >= z
     ? 'Your bag is full'
     : 'Nothing to pack. You have what you need'
 );
}
const AMMO = {shells: 24, bullets: 60, rifle: 36, bolts: 12, flares: 6};
function dropGun(p, g) {
 const o = layAt(p);
 addItem('gun', o.x, o.z, {temp: true, y: o.y + 0.06, gid: g.id, gn: g.n, glv: g.lv});
}
REACH.gas = p => (p.on && p.guns?.[p.gi]?.id === 'flamer' && ((p.mode === 'seat' && p.seat > 1) || TR.near(p.x, p.z, 2)) ? floor(litres()) : 0);
REACH.burn = n => drain(n);
// in the truck, beside it, or at a workbench whose bay it stands in
/** p is in the main ride or within r of it. That can also be a car */
export const atRide = (p, r) => {
 const c = TR.ghost;
 return c ? p.car === c || (p.x - c.p.x) ** 2 + (p.z - c.p.z) ** 2 < (r + 1.4) ** 2 : (p.seat >= 0 && p.mode !== 'car') || TR.near(p.x, p.z, r);
};
// what lies about tied up in a cloth is not lost when somebody saves
REACH.lying = () => items.filter(i => i.k === 'sack' && !i.gone).map(i => i.has);
REACH.near = p => atRide(p, 4) || !!(p.menu?.g?.bay && inBay(p.menu.g));
const FULL = 'Your bag is full, the rest lies on the ground';
export function note(p, t, s = 2.6) {
 p.nt = t;
 p.ntT = s;
}
const TB = {
 locker: [
  ['scrap', 1, 3, 0.8],
  ['cloth', 1, 2, 0.5],
  ['bullets', 6, 12, 0.35],
  ['shells', 2, 4, 0.3],
  ['wire', 1, 1, 0.3]
 ],
 drawer: [
  ['cloth', 1, 1, 0.4],
  ['bullets', 5, 10, 0.45],
  ['powder', 1, 2, 0.4],
  ['wire', 1, 2, 0.4],
  ['shells', 2, 3, 0.3]
 ],
 fridge: [
  ['food', 1, 2, 0.85],
  ['chem', 1, 1, 0.4]
 ],
 vending: [['food', 1, 3, 1]],
 crate: [
  ['scrap', 2, 4, 0.9],
  ['powder', 1, 2, 0.45],
  ['wire', 1, 2, 0.4],
  ['shells', 2, 5, 0.35],
  ['rifle', 4, 8, 0.25]
 ],
 medbox: [
  ['bandage', 1, 2, 0.95],
  ['antidote', 1, 1, 0.4],
  ['medkit', 1, 1, 0.35],
  ['chem', 1, 2, 0.6]
 ],
 toolbox: [
  ['part', 1, 1, 0.75],
  ['scrap', 2, 4, 0.9],
  ['wire', 1, 2, 0.6]
 ],
 gunsafe: [
  ['bullets', 8, 16, 0.8],
  ['shells', 3, 6, 0.7],
  ['rifle', 6, 10, 0.6]
 ],
 raider: [
  ['scrap', 1, 2, 0.5],
  ['cloth', 1, 1, 0.4],
  ['food', 1, 1, 0.3],
  ['bandage', 1, 1, 0.25]
 ],
 car: [
  ['scrap', 1, 3, 0.8],
  ['part', 1, 1, 0.4],
  ['bullets', 5, 10, 0.4],
  ['chem', 1, 1, 0.3]
 ],
 wreck: [
  ['scrap', 1, 3, 0.9],
  ['part', 1, 1, 0.35],
  ['wire', 1, 1, 0.4]
 ]
};
export function take(p, k, extra = []) {
 const got = [...extra];
 let left = false;
 if (k === 'raider' && rnd() < 0.4) {
  const L = 4 + floor(rnd() * 9);
  addItem('can', p.x + cos(p.yaw) * 0.6, p.z - sin(p.yaw) * 0.6, {temp: true, L});
  got.push('a can with ' + L + ' L');
 }
 for (const [i, a, b, c] of TB[k] || TB.locker)
  if (rnd() < c || (got.length === 0 && i === (TB[k] || TB.locker)[0][0])) {
   const m = Math.round((a + floor(rnd() * (b - a + 1))) * (G.mod?.loot || 1)),
    r = gain(p, i, m);
   got.push(words(i, m));
   if (r) left = true;
  }
 note(p, got.length ? 'Found ' + got.join(', ') + (left ? '. ' + FULL : '') : 'Nothing left here', 4);
 S.ui(1.4);
}
G.loot = (x, z, k) => {
 for (let i = 0; i < 2; i++) addItem(rnd() < 0.5 ? 'scrap' : 'ammo', x + (rnd() - 0.5), z + (rnd() - 0.5), {temp: true});
};
// ---- making things ----
const MAKE = [
  ['bandage', 1, {cloth: 2}],
  ['shells', 4, {scrap: 1, powder: 1}],
  ['bullets', 12, {scrap: 1, powder: 1}],
  ['bolts', 4, {scrap: 1, cloth: 1}],
  ['flares', 2, {powder: 1, chem: 1}],
  ['molotov', 1, {cloth: 1, chem: 1}],
  ['pipebomb', 1, {scrap: 2, powder: 2, wire: 1}]
 ],
 BENCH = [
  ['rifle', 8, {scrap: 2, powder: 1}],
  ['medkit', 1, {cloth: 2, chem: 2}],
  ['antidote', 1, {chem: 3, food: 1}],
  ['part', 1, {scrap: 5}]
 ];
export const UPS = {
 armor: [
  ['Steel plates', {scrap: 8}],
  ['Welded armour', {scrap: 12, part: 2}]
 ],
 engine: [
  ['Tuned engine', {part: 2, scrap: 4}],
  ['Bigger engine', {part: 4, scrap: 6}]
 ],
 tyres: [['Mud tyres', {part: 2, scrap: 3}]],
 chains: [['Snow chains', {scrap: 5, wire: 1}]],
 tank: [['Long-range tank', {scrap: 8, part: 1}]],
 rack: [['Rear rack', {scrap: 5}]],
 ram: [],
 spikes: [['Side spikes', {scrap: 7}]],
 fire: [['Fire dropper', {part: 1, scrap: 4, chem: 1}]],
 mount: [],
 lights: [['Roof lights', {wire: 3, scrap: 3}]],
 boost: [['Boost bottles', {part: 2, scrap: 4, chem: 2}]],
 harp: [['Harpoon', {part: 3, scrap: 6, wire: 2}]],
 hub: [['Hub blades', {scrap: 9, part: 1}]],
 pipes: [['Flame pipes', {part: 2, scrap: 6, chem: 1}]]
};
const PAINTS = [
 [
  'paint',
  'Paint it ',
  [
   [0, 'green', 'As it was'],
   [1, 'sand yellow', 'Raiders in the desert see you later', {chem: 1, cloth: 1}],
   [2, 'black', 'Raiders see you later in the dark', {chem: 1, cloth: 1}],
   [3, 'raider red', 'Raiders take you for one of them, until you shoot', {chem: 2, cloth: 1}],
   [4, 'rescue white', 'Roadblocks ask for half as much', {chem: 1, cloth: 1}]
  ]
 ],
 [
  'front',
  'Front: ',
  [
   [0, 'no stripes', 'Plain'],
   [1, 'two long stripes', 'Only looks fast', {cloth: 1}],
   [2, 'reflecting bars', 'Shine in any light, so friends find the truck', {wire: 1, cloth: 1}],
   [3, 'warning stripes', 'Only looks dangerous', {cloth: 1}],
   [4, 'teeth', 'Raiders on foot lose their nerve sooner', {chem: 1, cloth: 1}]
  ]
 ],
 [
  'back',
  'Back: ',
  [
   [0, 'no stripes', 'Plain'],
   [1, 'two long stripes', 'Only looks fast', {cloth: 1}],
   [2, 'reflecting bars', 'Shine in any light, so friends find the truck', {wire: 1, cloth: 1}],
   [3, 'warning stripes', 'Cars behind you ram less often', {cloth: 1}]
  ]
 ]
];
const MTG = ['', 'mounted', 'cannon', 'launcher'],
 BACKS = [
  [1, {scrap: 8, part: 3}, 'Twin machine gun. Uses rifle rounds'],
  [2, {scrap: 10, part: 2}, 'One huge blast of nuts and bolts. Uses scrap. Throws people and cars back'],
  [3, {scrap: 10, part: 3, wire: 2}, 'Sends pipe bombs far down the road. They go off when they hit somebody']
 ];
/** the gun on the post in the back of the truck: 0 none, 1 machine gun, 2 scrap cannon, 3 bomb launcher */
export function setMount(n, full = true) {
 TR.setUp('mount', n);
 const id = MTG[n] || 'mounted';
 if (mount.id !== id || full) {
  mount.id = id;
  mount.n = id === 'launcher' ? 0 : WPN[id].mag;
 }
}
let mgG = null,
 mgI = '';
const mgV = new V.Vector3();
function drawMount() {
 const on = TR.up?.mount && !TR.ghost && !P.some(p => p.on && p.mode === 'seat' && p.seat === 2);
 if (mgG) mgG.visible = !!on;
 if (!on) return;
 if (mgI !== mount.id) {
  mgG?.removeFromParent();
  mgG = gunMesh((mgI = mount.id), 1);
  for (const m of mgG.children) m.position.x += 0.055;
  scene.add(mgG);
 }
 TR.toWorld(mgV.set(0, 2.9, 1.78), mgG.position);
 mgG.quaternion.copy(TR.q);
 mgG.rotateX(-0.1);
}
const FRONTS = [
 [1, {scrap: 10}, 'Good at everything'],
 [2, {scrap: 9, part: 1}, 'Twice as deadly to whoever stands in the road'],
 [3, {scrap: 14, part: 1}, 'Goes through wrecks and barriers and throws things aside. Heavy'],
 [4, {scrap: 8, part: 3}, 'Tears raider cars open and takes their wheels off'],
 [5, {scrap: 8}, 'Bonnet, lamps and engine take almost no harm']
];
const DOES = {
 armor: 'Takes less damage',
 engine: 'More pull',
 tyres: 'More grip in mud and on ice',
 chains: 'Much more grip on ice and snow',
 tank: 'Holds 50 L more',
 rack: 'Carries three more things',
 spikes: 'Hurt whoever climbs on or claws at the sides',
 fire: 'The driver spills burning petrol on the road behind',
 mount: 'A gun in the back',
 lights: 'See further',
 boost: 'A few seconds of hard push while you hold the run button. Loud',
 harp: 'Hooks raider cars from the back right place. Rips off a wheel, or the driver',
 hub: 'Cut the tyres of cars next to you and whoever stands too close',
 pipes: 'Hold the horn: fire out of both sides. Drinks petrol'
};
const made = (p, k, n) => {
 const r = gain(p, k, n);
 S.craft?.();
 note(p, 'Made ' + words(k, n) + (r ? '. ' + FULL : ''));
 save();
};
const rowMake = (p, [k, n, c]) => ({
 t: words(k, n),
 s: cost(c),
 ok: can(p, c),
 do() {
  pay(p, c);
  made(p, k, n);
 }
});
const damage = () => {
 let n = 0;
 for (const k in TR.parts) n += max(0, 95 - TR.parts[k]);
 return Math.ceil(n / 70);
};
const inBay = g => hypot(TR.p.x - g.bay.x, TR.p.z - g.bay.z) < (g.bay.r || 5) + 2.5;
const CARN = {
  buggy: 'buggy',
  pickup: 'pickup',
  crew: 'double cab',
  box: 'box truck',
  bus: 'bus',
  sedan: 'car',
  muscle: 'muscle car',
  estate: 'estate car',
  hatch: 'little car',
  jeep: 'four by four',
  van: 'van',
  tanker: 'tanker'
 },
 // g.car: one of several, chosen before (the yard has three)
 carsIn = g =>
  g?.bay ? CARS.filter(c => !c.dead && hypot(c.p.x - g.bay.x, c.p.z - g.bay.z) < (g.bay.r || 5) + 2.5 && !c.who.some(w => w?.t === 'raider')) : [],
 carIn = g => (g?.car && !g.car.dead ? g.car : carsIn(g)[0]);
// fronts for a car: NOSE in cars.js says what each does
const NOSES = [
 [1, {scrap: 6}, 'Throws other cars aside, goes through fences. You feel a third of it'],
 [2, {scrap: 5, part: 1}, 'Deadly to whoever stands in the road, even when you drive slowly'],
 [3, {scrap: 6, part: 2}, 'Takes a wheel off the car you ram'],
 [4, {scrap: 5}, 'Walls, posts and the big ones do almost no harm to your car']
];
const CUPS = [
 ['armor', 'Side plates', {scrap: 8}, 'Takes far more before it burns'],
 ['engine', 'Straight pipes and tuning', {part: 2, scrap: 3}, 'More pull, higher top speed'],
 ['tyres', 'Wide tyres', {part: 2, scrap: 2}, 'Grip in sand, mud and snow. Harder to burst'],
 ['pipes', 'Flame pipes', {part: 2, scrap: 6, chem: 1}, 'Hold the horn: fire out of both sides. Drinks petrol']
];
export const PAGES = {
 car: (p, g) => {
  const c = carIn(g);
  if (!c)
   return {
    h: 'No car here',
    r: [
     {
      t: 'Back',
      ok: true,
      do() {
       open(p, 'bench', g);
      }
     }
    ],
    back: 'bench'
   };
  return {
   h: 'Improve the ' + CARN[c.type],
   r: [
    {
     t: 'Front of the ' + CARN[c.type],
     s: c.up.ram ? NOSE[c.up.ram].n + ' fitted' : 'Plough, spears, saws or a cage',
     ok: true,
     do() {
      open(p, 'nose', {...g, car: c});
     }
    },
    ...CUPS.map(([k, t, q, d]) => ({
     t,
     s: c.up[k] ? 'Fitted' : cost(q) + '. ' + d,
     ok: !c.up[k] && can(p, q),
     do() {
      pay(p, q);
      c.fit(k);
      S.craft?.();
      note(p, 'Fitted: ' + t);
     }
    })),
    ...(c.type === 'tanker'
     ? []
     : BACKS.map(([n, q, d]) => {
        const id = MTG[n],
         on = c.gun?.id === id;
        return {
         t: WPN[id].n + (c.seats[2]?.stand ? ' in the back' : ' on the window'),
         s: on ? 'On the car now. ' + d : cost(q) + '. ' + d,
         ok: !on && can(p, q),
         do() {
          pay(p, q);
          fitGun(c, id);
          if (id === 'launcher') c.gun.n = 0;
          S.craft?.();
          note(p, 'Fitted: ' + WPN[id].n);
          save();
         }
        };
       })),
    ...['As it was', 'Sand yellow', 'Black', 'Raider red', 'Rescue white'].map((t, i) => ({
     t: i ? 'Paint it ' + t.toLowerCase() : 'Take the paint off',
     s: c.look.paint === i ? 'On the car now' : i ? cost({cloth: 1}) : 'Free',
     ok: c.look.paint !== i && (!i || can(p, {cloth: 1})),
     do() {
      if (i) pay(p, {cloth: 1});
      c.paint(i, PNT[i]);
      S.noise(0.9, 3200, 0.22, 0, 'highpass', 900);
     }
    }))
   ],
   back: 'bench'
  };
 },
 note: (p, n) => ({
  h: n.h,
  note: n.t,
  r: [
   {
    t: n.back ? 'Back' : 'Put it back',
    s: G.newMark ? 'It is marked on your map' : '',
    ok: true,
    do() {
     G.newMark = false;
     if (n.back) open(p, 'notes');
     else p.menu = null;
    }
   }
  ]
 }),
 notes: p => ({
  h: 'Notes, ' + readCount() + ' of ' + NOTES.length,
  r: [
   {
    t: 'What we know',
    s: known().length ? '' : 'nothing yet',
    ok: known().length > 0,
    do() {
     open(p, 'note', {h: 'What we know', t: known().join('\n\n') + '\n', back: 1});
    }
   },
   ...(readCount() ? NOTES.filter(n => G.read?.[n.i]) : [{h: 'Nothing read yet', none: 1}]).map(n => ({
    t: n.h,
    ok: !n.none,
    do() {
     open(p, 'note', {...n, back: 1});
    }
   }))
  ],
  back: 'bag'
 }),
 // drawn and steered by chart.js
 map: () => ({h: 'Map', r: []}),
 // drawn and steered by inv.js
 bag: () => ({h: 'Bag', r: []}),
 craft: p => ({h: 'Make', r: MAKE.map(m => rowMake(p, m)), back: 'bag'}),
 bench: (p, g) => ({
  h: g.name || 'Workbench',
  r: [
   {
    t: 'Make things',
    ok: true,
    do() {
     open(p, 'make', g);
    }
   },
   {
    t: 'Improve a gun',
    ok: true,
    do() {
     open(p, 'guns', g);
    }
   },
   ...carsIn(g).map(c => ({
    t: 'Improve the ' + CARN[c.type],
    s: g.yd ? 'Its front is free here' : 'The car in the garage',
    ok: true,
    do() {
     open(p, 'car', {...g, car: c});
    }
   })),
   {
    t: 'Improve the truck',
    s: inBay(g) ? (g.yd && G.yard?.gift ? 'One part from the pile is free' : '') : 'Park the truck inside first',
    ok: inBay(g),
    do() {
     open(p, 'truck', g);
    }
   },
   {
    t: 'Front of the truck',
    s: inBay(g) ? (TR.up?.ram ? FRONT[TR.up.ram].n + ' fitted' : 'Ram, spears, plough, saws or a cage') : 'Park the truck inside first',
    ok: inBay(g),
    do() {
     open(p, 'front', g);
    }
   },
   {
    t: 'Gun in the back',
    s: inBay(g) ? (TR.up?.mount ? WPN[mount.id].n + ' fitted' : 'Machine gun, scrap cannon or bomb launcher') : 'Park the truck inside first',
    ok: inBay(g),
    do() {
     open(p, 'gun', g);
    }
   },
   {
    t: 'Paint and stripes',
    s: inBay(g) ? (g.yd ? 'Free here' : '') : 'Park the truck inside first',
    ok: inBay(g),
    do() {
     open(p, 'paint', g);
    }
   },
   {
    t: 'Repair the whole truck',
    s:
     TR.stand || Object.keys(TR.gone).length
      ? 'Put the missing parts on first'
      : damage()
        ? inBay(g)
          ? cost({scrap: damage()})
          : 'Park the truck inside first'
        : 'Nothing is broken',
    ok: !TR.stand && !Object.keys(TR.gone).length && damage() > 0 && inBay(g) && have(p, 'scrap') >= damage(),
    do() {
     pay(p, {scrap: damage()});
     for (const k in TR.parts) TR.fix(k, 100);
     TR.fire = 0;
     S.craft?.();
     note(p, 'The truck is as good as it gets');
    }
   }
  ]
 }),
 /** the same page as the truck's front, for a car. Free in the yard */
 nose: (p, g) => {
  const c = carIn(g);
  if (!c) return PAGES.car(p, g);
  const put = (n, t) => {
   c.fit('ram', n);
   S.craft?.();
   save();
   // in the yard it lies before the car then, and somebody lifts it on (carfront.js). The page has said what it had to
   if (g?.yd && G.yard && n) {
    layFront(c);
    S.thud(p.x, p.z, 0.8);
    p.menu.shut = G.t + 0.35;
    note(p, 'There it lies. Lift it on');
   } else note(p, t);
  };
  return {
   h: 'Front of the ' + CARN[c.type],
   r: [
    ...NOSES.map(([n, q, d]) => {
     const on = c.up.ram === n,
      fr = g?.yd && G.yard;
     return {
      t: NOSE[n].n,
      s: on ? (c.front === 0 ? 'It lies before the car. ' : 'On the car now. ') + d : (fr ? 'Free' : cost(q)) + '. ' + d,
      ok: !on && (fr || can(p, q)),
      do() {
       if (!fr) pay(p, q);
       put(n, 'Fitted: ' + NOSE[n].n);
      }
     };
    }),
    ...(c.up.ram ? [{t: 'Take it off', s: 'You see more road', ok: true, do: () => put(0, 'The front is off')}] : [])
   ],
   back: g.nose ? undefined : 'car'
  };
 },
 front: (p, g) => ({
  h: 'Front of the truck',
  r: [
   ...FRONTS.map(([n, c, d]) => {
    const on = TR.up?.ram === n,
     fr = g?.yd && (G.yard?.gift > 0 || G.yard?.fr);
    return {
     t: FRONT[n].n,
     s: on ? 'On the truck now. ' + d : (fr ? 'Free' : cost(c)) + '. ' + d,
     ok: !on && (fr || can(p, c)),
     do() {
      if (!fr) pay(p, c);
      else if (!G.yard.fr) {
       G.yard.gift--;
       G.yard.fr = true;
      }
      TR.setUp('ram', n);
      S.craft?.();
      note(p, 'Fitted: ' + FRONT[n].n);
      save();
     }
    };
   }),
   ...(TR.up?.ram
    ? [
       {
        t: 'Take it off',
        s: 'Lighter, and you see more road',
        ok: true,
        do() {
         TR.setUp('ram', 0);
         S.craft?.();
         save();
        }
       }
      ]
    : [])
  ],
  back: 'bench'
 }),
 gun: (p, g) => ({
  h: 'Gun in the back',
  r: [
   ...BACKS.map(([n, c, d]) => {
    const on = TR.up?.mount === n,
     fr = g?.yd && G.yard?.gift > 0;
    return {
     t: WPN[MTG[n]].n,
     s: on ? 'On the truck now. ' + d : (fr ? 'Free' : cost(c)) + '. ' + d,
     ok: !on && (fr || can(p, c)),
     do() {
      if (fr) G.yard.gift--;
      else pay(p, c);
      setMount(n);
      S.craft?.();
      note(p, 'Fitted: ' + WPN[MTG[n]].n);
      save();
     }
    };
   }),
   ...(TR.up?.mount
    ? [
       {
        t: 'Take it off',
        s: 'Leaves the back open',
        ok: true,
        do() {
         setMount(0);
         S.craft?.();
         save();
        }
       }
      ]
    : [])
  ],
  back: 'bench'
 }),
 paint: (p, g) => ({
  h: 'Paint and stripes',
  r: PAINTS.flatMap(([k, name, list]) =>
   list.map(([n, t, d, c0]) => {
    const c = g?.yd ? null : c0,
     on = TR.look[k] === n;
    return {
     t: name + t,
     s: on ? 'On the truck now. ' + d : (c ? cost(c) + '. ' : 'Free. ') + d,
     ok: !on && (!c || can(p, c)),
     do() {
      if (c) pay(p, c);
      TR.setLook({[k]: n});
      S.noise(0.9, 3200, 0.22, 0, 'highpass', 900);
      save();
     }
    };
   })
  ),
  back: 'bench'
 }),
 make: p => ({h: 'Make things', r: [...MAKE, ...BENCH].map(m => rowMake(p, m)), back: 'bench'}),
 guns: p => ({
  h: 'Improve a gun',
  r: p.guns.map(g => {
   const c = {part: 1 + g.lv, scrap: 3 + g.lv * 2};
   return {
    t: WPN[g.id].n + (g.lv ? ' +' + g.lv : ''),
    s: g.lv > 1 ? 'Fully improved' : cost(c),
    ok: g.lv < 2 && can(p, c),
    do() {
     pay(p, c);
     g.lv++;
     S.craft?.();
     note(p, WPN[g.id].n + (WPN[g.id].melee ? ' hits harder' : ' hits harder and holds more'));
     save();
    }
   };
  }),
  back: 'bench'
 }),
 trade: (p, g) => G.tradePage(p, g),
 truck: (p, g) => ({
  h: g?.yd && G.yard?.gift ? 'Improve the truck. One is free' : 'Improve the truck',
  r: Object.entries(UPS)
   .filter(([k]) => k !== 'ram' && k !== 'mount')
   .map(([k, l]) => {
    const n = TR.up?.[k] || 0,
     u = l[n],
     fr = g?.yd && G.yard?.gift > 0 && n === 0;
    return u
     ? {
        t: u[0],
        s: (fr ? 'Free' : cost(u[1])) + '. ' + DOES[k],
        ok: fr || can(p, u[1]),
        do() {
         if (fr) G.yard.gift--;
         else pay(p, u[1]);
         TR.setUp?.(k, n + 1);
         S.craft?.();
         note(p, 'Fitted: ' + u[0]);
         save();
        }
       }
     : {t: l[l.length - 1][0], s: 'Fitted', ok: false};
   }),
  back: 'bench'
 })
};
export function open(p, k, g) {
 p.menu = {k, g, i: 0, rp: 0};
 p.lock = true;
 S.ui();
}
export const page = p => PAGES[p.menu.k](p, p.menu.g);
export function stepMenu(p, q, hit, d) {
 if (turnPage(p, hit)) return;
 if (p.menu.k === 'bag') {
  if (hit('light') || hit('bag')) {
   p.menu = null;
   p.lock = true;
   return S.ui();
  }
  return stepInv(p, q, hit, d);
 }
 if (p.menu.k === 'map') {
  if (chartKeys(p, q, hit)) {
   p.menu = null;
   p.lock = true;
   S.ui();
  }
  return;
 }
 const m = p.menu,
  pg = page(p),
  n = pg.r.length;
 m.rp -= d;
 // it closes by itself after what was chosen
 if (m.shut && G.t > m.shut) {
  p.menu = null;
  p.lock = true;
  return;
 }
 const y = abs(q.my) > 0.5 ? Math.sign(q.my) : 0;
 if (y && (y !== m.y || m.rp < 0)) {
  m.rp = y !== m.y ? 0.38 : 0.14;
  m.i = (m.i - y + n) % n;
  S.ui(0.6);
 }
 m.y = y;
 if (hit('light') || hit('bag')) {
  // the pages of the bag close together, whichever of them is open
  if (pg.back && !TABS.some(t => t[0] === m.k)) {
   const g = m.g;
   open(p, pg.back, g);
  } else p.menu = null;
  p.lock = true;
  S.ui();
  return;
 }
 if ((hit('use') || hit('fire')) && !p.lock) {
  const r = pg.r[m.i];
  p.lock = true;
  if (r?.ok) r.do();
  else S.ui(0.5);
 }
}
// ---- healing ----
const HEAL = {bandage: [35, 1.6, 0], medkit: [85, 2.4, 45], food: [18, 1.2, 0], antidote: [10, 2, 20]};
export function heal(p, k) {
 k ??=
  p.bite && have(p, 'antidote') && p.hp > 50
   ? 'antidote'
   : p.hp < 45 && have(p, 'medkit')
     ? 'medkit'
     : have(p, 'bandage')
       ? 'bandage'
       : have(p, 'food')
         ? 'food'
         : have(p, 'medkit')
           ? 'medkit'
           : null;
 if (p.hl) return;
 if (p.carry) return note(p, 'Put down what you carry first');
 if (p.hp >= 100 && k !== 'antidote') return note(p, p.bite ? 'You need an antidote for the bite' : 'You are not hurt');
 if (!k || !have(p, k)) return note(p, 'No bandages or food left');
 p.hl = {k, t: HEAL[k][1], t0: HEAL[k][1]};
 S.noise(0.5, 1800, 0.18, 0, 'bandpass', 700);
}
export function stepHeal(p, d) {
 const h = p.hl;
 if (!h) return;
 // whoever picks something up has no hands for it any more
 if (p.carry) {
  p.hl = null;
  return;
 }
 h.t -= d;
 p.show = 1 - h.t / HEAL[h.k][1];
 if (h.t <= 0) {
  p.hl = null;
  if (have(p, h.k) > 0) {
   use(p, h.k);
   p.hp = min(100, p.hp + HEAL[h.k][0]);
   p.rads = max(0, p.rads - HEAL[h.k][2]);
   if (h.k === 'antidote') {
    p.bite = 0;
    G.endLies(p);
   }
   note(p, {antidote: 'Your head clears. What you see is real', bandage: 'Bandaged', medkit: 'Patched up', food: 'That helped'}[h.k]);
  }
 }
}
// ---- throwing ----
export const TH = [];
G.thrown = TH;
/** a bomb leaves the hand at the top of the swing, and then the arm comes down again. In seconds after the button */
export const TOSS = {at: 0.38, end: 0.74};
// the left hand on its way, in the axes of the picture: out of the belt, up where one sees it burn, back over the shoulder, over the top, down
const WAY = [
 [
  [0, -0.26],
  [0.13, -0.17],
  [0.23, -0.27],
  [0.3, -0.26],
  [TOSS.at, -0.12],
  [0.5, 0],
  [TOSS.end, -0.24]
 ],
 [
  [0, -0.42],
  [0.13, -0.14],
  [0.23, 0.02],
  [0.3, 0.11],
  [TOSS.at, 0.07],
  [0.5, -0.16],
  [TOSS.end, -0.5]
 ],
 [
  [0, -0.22],
  [0.13, -0.44],
  [0.23, -0.3],
  [0.3, -0.24],
  [TOSS.at, -0.46],
  [0.5, -0.52],
  [TOSS.end, -0.25]
 ]
];
export const tossHand = (t, o) => o.set(track(WAY[0], t), track(WAY[1], t), track(WAY[2], t));
export function toss(p) {
 const k = have(p, 'pipebomb') ? 'pipebomb' : have(p, 'molotov') ? 'molotov' : null;
 if (!k) return note(p, 'Nothing to throw. Make a petrol bomb or a pipe bomb');
 if (p.cd > 0 || p.toss) return;
 use(p, k);
 p.cd = TOSS.end;
 const g = propMesh2(k);
 g.visible = false;
 scene.add(g);
 // hands.js moves the arm and what is in it
 p.toss = {k, g, t: 0, gone: false};
 S.noise(0.1, 2600, 0.14, 0, 'bandpass', 1200);
}
const tA = new V.Vector3(),
 tB = new V.Vector3();
function stepToss(p, d) {
 const o = p.toss;
 o.t += d;
 if (!o.gone && (!p.on || p.mode !== 'foot' || p.gr || p.carry)) {
  // grabbed or on the ground before it left the hand: it stays in the bag
  o.g.removeFromParent();
  gain(p, o.k, 1);
  p.toss = null;
  return;
 }
 if (!o.gone && o.t >= TOSS.at) {
  o.gone = true;
  const c = p.cam,
   f = c.getWorldDirection(tB);
  tossHand(TOSS.at, tA).applyQuaternion(c.quaternion).add(c.position);
  // no arm reaches through a wall
  if (!World.los(c.position.x, c.position.z, tA.x + f.x * 0.1, tA.z + f.z * 0.1)) tA.copy(c.position);
  // to the place one looks at, not beside it
  f.multiplyScalar(12).add(c.position).sub(tA).normalize();
  o.g.visible = true;
  o.g.position.copy(tA);
  TH.push({
   k: o.k,
   g: o.g,
   x: tA.x,
   y: tA.y,
   z: tA.z,
   vx: f.x * 10.5 + (p.vx || 0) * 0.6,
   vy: f.y * 10.5 + 3,
   vz: f.z * 10.5 + (p.vz || 0) * 0.6,
   t: o.k === 'pipebomb' ? 2.6 : 4,
   b: 0
  });
  S.noise(0.16, 900, 0.3, 0, 'bandpass', 300);
 }
 if (o.t >= TOSS.end) p.toss = null;
}
const pc = {};
const propMesh2 = k => (pc[k] ??= gunMesh(k, 1)).clone();
/** a pipe bomb out of the launcher: goes off on whatever it hits */
export function lob(p, f, v) {
 const g = propMesh2('pipebomb');
 g.position.copy(p);
 scene.add(g);
 TH.push({
  k: 'pipebomb',
  g,
  x: p.x,
  y: p.y,
  z: p.z,
  vx: f.x * 31 + (v?.x || 0),
  vy: f.y * 31 + 2.6 + (v?.y || 0) * 0.3,
  vz: f.z * 31 + (v?.z || 0),
  t: 3.2,
  b: 0,
  imp: 0.06
 });
}
const struck = o => {
 for (const m of [...M_(), ...RA]) if (m.b && m.s !== 'dead' && m.s !== 'off' && hypot(m.x - o.x, m.z - o.z) < 0.75 && abs(m.b.p[1].y - o.y) < 1.3) return true;
 for (const c of CARS) if (!c.who.some(w => P.includes(w)) && abs(c.p.y + 0.7 - o.y) < 1.2 && hypot(c.p.x - o.x, c.p.z - o.z) < 1.7) return true;
 return false;
};
// a flare in the air or on the ground: a lamp, a flame, and something the infected walk towards
const FL = [];
export function fireFlare(p, f) {
 // white. The one red round there is goes up from wall.js
 const l = lamp(p.x, p.y, p.z, '#fff0d6', 60, 34);
 FL.push({x: p.x, y: p.y, z: p.z, vx: f.x * 34, vy: f.y * 34 + 1.2, vz: f.z * 34, t: 24, l, on: null, fire: null, b: 0});
}
function stepFlares(d) {
 for (let i = FL.length; i--;) {
  const o = FL[i];
  o.t -= d;
  if (!o.down && !o.m) {
   const ox = o.x,
    oz = o.z;
   o.vy -= 6.5 * d;
   o.vx *= 1 - 0.35 * d;
   o.vz *= 1 - 0.35 * d;
   o.x += o.vx * d;
   o.y += o.vy * d;
   o.z += o.vz * d;
   for (const m of [...M_(), ...RA])
    if (m.b && m.s !== 'dead' && hypot(m.x - o.x, m.z - o.z) < 0.75 && abs(m.b.p[1].y - o.y) < 1.2) {
     o.m = m;
     S.noise(0.4, 900, 0.4, 0, 'lowpass', 200);
     break;
    }
   const g = ground(o.x, o.z) + 0.08,
    q = {x: o.x, z: o.z};
   if (o.y < g) {
    o.y = g;
    o.vy = abs(o.vy) * 0.3;
    o.vx *= 0.45;
    o.vz *= 0.45;
    if (hypot(o.vx, o.vz) < 1.6 || o.vy < 0.5) o.down = true;
   } else if (o.y < g + 2.6 && collide(q, 0.08)) {
    o.vx *= -0.25;
    o.vz *= -0.25;
    o.x = ox;
    o.z = oz;
   }
  }
  if (o.m) {
   const m = o.m;
   if (m.s === 'dead' || m.s === 'off') {
    o.m = null;
    o.down = true;
    o.y = ground(o.x, o.z) + 0.08;
   } else {
    const c = m.b.p[1];
    o.x = c.x;
    o.y = c.y;
    o.z = c.z;
    // (it only took health away before and never killed anybody)
    if ((o.b -= d) < 0) {
     o.b = 0.5;
     m.t === 'raider' ? hurtRaider(m, 14) : hurtM(m, 17, 0, 0, false);
    }
   }
  }
  if (o.down && !o.fire) {
   o.fire = {x: o.x, y: o.y - 0.05, z: o.z, k: 0.32, l: o.t, hot: true};
   G.fires.push(o.fire);
  }
  o.l.x = o.x;
  o.l.y = o.y + (o.down ? 0.55 : 0.15);
  o.l.z = o.z;
  const k = min(1, o.t / 3);
  o.l.i = (o.down ? 46 : 70) * k * (G.calm ? 1 : 0.88 + 0.12 * Math.random());
  if (rnd() < 0.8)
   puff(o.x, o.y + 0.05, o.z, {
    vx: (rnd() - 0.5) * 0.6,
    vy: 1.2 + rnd(),
    vz: (rnd() - 0.5) * 0.6,
    s: 0.12,
    g: 0.5,
    l: 1.6,
    a: 0.22,
    r: 0.34,
    gn: 0.33,
    b: 0.31
   });
  if (rnd() < 0.9)
   puff(o.x, o.y + 0.04, o.z, {
    vx: (rnd() - 0.5) * 3,
    vy: 1 + rnd() * 2.5,
    vz: (rnd() - 0.5) * 3,
    s: 0.03,
    g: 0,
    l: 0.35,
    glow: 8,
    r: 1,
    gn: 0.9,
    b: 0.72,
    gr: 6
   });
  if ((o.n = (o.n || 0) - d) < 0) {
   o.n = 3;
   noise(o.x, o.z, 26);
  }
  if (o.t <= 0) {
   const j = LAMPS.indexOf(o.l);
   if (j >= 0) LAMPS.splice(j, 1);
   FL.splice(i, 1);
  }
 }
}
const M_ = () => G.M || [];
export function stepThrown(d) {
 for (const p of P) if (p.toss) stepToss(p, d);
 stepFlares(d);
 stepCases(d);
 drawCases();
 drawMount();
 for (let i = TH.length; i--;) {
  const o = TH[i];
  o.t -= d;
  o.vy -= 13 * d;
  const ox = o.x,
   oz = o.z;
  o.x += o.vx * d;
  o.y += o.vy * d;
  o.z += o.vz * d;
  let hit = false;
  const g = ground(o.x, o.z) + 0.06;
  if (o.y < g) {
   o.y = g;
   hit = true;
   o.vy = abs(o.vy) * 0.25;
   o.vx *= 0.3;
   o.vz *= 0.3;
  }
  const q = {x: o.x, z: o.z};
  if (o.y < g + 2.6 && collide(q, 0.1)) {
   hit = true;
   o.vx *= -0.3;
   o.vz *= -0.3;
   o.x = ox;
   o.z = oz;
  }
  o.g.position.set(o.x, o.y, o.z);
  o.g.rotation.x += d * 9;
  if (o.imp !== undefined && (o.imp -= d) < 0 && (hit || struck(o))) o.t = 0;
  if (o.k === 'pipebomb') {
   puff(o.x, o.y + 0.1, o.z, {s: 0.05, g: 0.4, l: 0.4, a: 0.4, glow: rnd() < 0.4 ? 5 : 0, r: 0.6, gn: 0.4, b: 0.2});
   if ((o.b -= d) < 0) {
    o.b = 0.35;
    S.ui(0.8);
    noise(o.x, o.z, 34);
   }
  }
  if ((o.k === 'molotov' && hit) || o.t <= 0) {
   o.g.removeFromParent();
   TH.splice(i, 1);
   boom(o.x, o.y + 0.2, o.z, o.k === 'pipebomb' ? 1 : 0.45, o.k);
   if (o.k === 'molotov') {
    S.glass(o.x, o.z);
    for (let j = 0; j < 5; j++) {
     const a = rnd() * 6.3,
      r = rnd() * 1.7,
      x = o.x + cos(a) * r,
      z = o.z + sin(a) * r;
     G.fires.push({x, y: ground(x, z), z, k: 0.7 + rnd() * 0.5, l: 9 + rnd() * 4, hot: true});
    }
   }
  }
 }
}
export const clearThrown = () => {
 for (const o of FL) {
  const j = LAMPS.indexOf(o.l);
  if (j >= 0) LAMPS.splice(j, 1);
 }
 FL.length = 0;
 for (const o of TH) o.g.removeFromParent();
 TH.length = 0;
};
// ---- things in the world to use ----
const LINE = {
  locker: 'search the locker',
  fridge: 'open the fridge',
  drawer: 'search the drawer',
  crate: 'open the crate',
  medbox: 'open the first aid box',
  gunsafe: 'open the gun cabinet',
  vending: 'force the vending machine',
  toolbox: 'search the toolbox'
 },
 near = (p, x, z, r) => hypot(x - p.x, z - p.z) < r;
const TALK = [
 'A voice on the radio: "The convoy is at the city bridge. We will not wait forever."',
 'A voice on the radio: "Stay off the road after dark. They follow the engine noise."',
 'A voice on the radio: "If the needle climbs, turn round. If it does not, look again."',
 'A voice on the radio: "Raiders on the bridge. They want petrol. Pay them or run them down."'
];
const rdNote = (p, o) => ({
 k: 'nt' + o.n.i,
 t: '{use}: read the note',
 do() {
  readNote(o.n);
  open(p, 'note', o.n);
 }
});
/** a note nearer than bd, for when something else lies beside it */
export function noteHere(p, bd) {
 for (const o of INTER)
  if (o.k === 'note' && hypot(o.x - p.x, o.z - p.z) < min(1.3, bd + 0.1) && abs(wrap(atan2(-(o.x - p.x), -(o.z - p.z)) - p.yaw)) < 0.6) return rdNote(p, o);
 return null;
}
/** can: the fuel can in the hands. Then only things that give or take petrol count */
let hitO = null;
/** what one can do here, with where it is, so that the hand can go there */
export function useHere(p, can) {
 hitO = null;
 const u = useIn(p, can);
 // the mark is where one stands before it, the thing is a little behind
 if (u && hitO) {
  const o = hitO,
   b = o.yaw === undefined || o.k === 'note' ? 0 : 0.2;
  u.at = {x: o.x - Math.sin(o.yaw || 0) * b, y: o.y, z: o.z - Math.cos(o.yaw || 0) * b};
 }
 return u;
}
function useIn(p, can) {
 let b = null,
  bd = 1.9;
 for (const o of INTER) {
  if (o.off || (can && o.k !== 'pump' && !(o.k === 'wreck' && o.fuel > 0))) continue;
  const e = hypot(o.x - p.x, o.z - p.z) - (o.k === 'note' ? 0.5 : 0);
  if (e < min(bd, (o.r || 1.6) + 0.3) && (e < 0.6 || abs(wrap(atan2(-(o.x - p.x), -(o.z - p.z)) - p.yaw)) < 1.1)) {
   if (o.used && o.k !== 'door' && o.k !== 'bed' && o.k !== 'radio' && o.k !== 'note') continue;
   b = o;
   bd = e;
  }
 }
 {
  const u = G.haulHere?.(p, can);
  if (u) return u;
 }
 if (!can) {
  const u = G.traderHere?.(p) || G.dropHere?.(p) || G.dogHere?.(p);
  if (u) return u;
 }
 if (!can)
  for (const g of GARAGES)
   if (near(p, g.bench.x, g.bench.z, 1.9))
    return {
     k: 'bn',
     t: '{use}: use the workbench',
     do() {
      open(p, 'bench', g);
     }
    };
 if (b) {
  const o = (hitO = b);
  if (o.k === 'door' && o.jam) return {k: 'dr', t: 'This door is nailed shut', soft: 1};
  if (o.k === 'door')
   return {
    k: 'dr',
    leaf: o,
    t: o.isOpen ? '{use}: close the door' : '{use}: open the door',
    do() {
     G.leaf.use(o, p);
    }
   };
  if (o.k === 'note') return rdNote(p, o);
  if (o.k === 'radio')
   return {
    k: 'ra',
    t: '{use}: turn on the radio',
    do() {
     S.noise(1.2, 2400, 0.2, 0, 'bandpass');
     G.say(TALK[(o.n = ((o.n ?? floor(rnd() * 4)) + 1) % 4)], 7);
    }
   };
  if (o.k === 'bed')
   return o.used
    ? null
    : {
       k: 'bd',
       t: 'Hold {use}: rest a moment',
       h: 3,
       do() {
        o.used = true;
        p.hp = 100;
        p.rads = max(0, p.rads - 30);
        note(p, 'You feel better');
       }
      };
  if (o.k === 'pump') return fuelFrom(p, o, 'fill up from the pump', 'This pump is empty');
  if (o.k === 'wreck') {
   if (o.fuel > 0) return fuelFrom(p, o, 'siphon the tank', 'The tank is dry');
   return {
    k: 'wk',
    t: 'Hold {use}: strip the wreck',
    h: 1.6,
    snd: 1,
    do() {
     o.used = true;
     const q = abs(Math.sin(o.x * 12.9 + o.z * 7.82) * 4375.8) % 1;
     if (q < 0.14) {
      const e = -o.z > 640 ? 'v8' : -o.z > 200 ? 'diesel' : 'van',
       yx = sin(p.yaw),
       yz = cos(p.yaw);
      addItem('engine', p.x - yx * 0.9 + yz * 0.7, p.z - yz * 0.9 - yx * 0.7, {temp: true, e});
      take(p, 'wreck', ['an engine that still turns: ' + ENG[e].n]);
     } else take(p, 'wreck');
    }
   };
  }
  return {
   k: 'se' + o.x.toFixed(1) + o.z.toFixed(1),
   t: 'Hold {use}: ' + (LINE[o.k] || 'search'),
   h: o.k === 'gunsafe' ? 2.4 : 0.8,
   snd: o.k === 'gunsafe' ? 1 : 0,
   do() {
    o.used = true;
    o.isOpen = true;
    S.open?.(o.k);
    if (o.k === 'gunsafe') {
     giveGun(p, o.gun || pick(['pistol', 'revolver', 'smg', 'rifle', 'shotgun', 'sniper', 'crossbow', 'flaregun', 'lmg', 'flamer', 'nailer', 'turner']));
     const n = p.nt;
     take(p, o.k, [n.replace('Took: ', '')]);
    } else take(p, o.k);
   }
  };
 }
 if (!can)
  for (const r of RA)
   if (r.s === 'dead' && !r.looted && r.b && near(p, r.x, r.z, 1.5))
    return {
     k: 'ry',
     t: 'Hold {use}: search the body',
     h: 1,
     at: {x: r.x, y: ground(r.x, r.z) + 0.2, z: r.z},
     do() {
      r.looted = true;
      const g = r.gun;
      if (g && WPN[g]) {
       const w = WPN[g];
       if (!w.melee) gain(p, w.a, 4 + floor(rnd() * 6));
       giveGun(p, g);
       const n = p.nt;
       take(p, 'raider', [n.replace('Took: ', '').replace(': took the ammo', ' ammo')]);
      } else take(p, 'raider');
     }
    };
 const c = (!p.carry || can) && carNear(p.x, p.z, 1.5);
 if (c && !c.dead) {
  const l = c.toLocal(v.set(p.x, ground(p.x, p.z), p.z), v);
  // the filler on this side of it (filling.js). A cap that hangs open goes first for whoever stands right at it
  const tank = TR.tanksOf(c)[l.x > 0 ? 1 : 0],
   o = (can || !p.carry) && offer(p, 'fill', tank),
   cap = o && {o, first: o.at && c.caps?.['cap' + tank.i] && hypot(o.at.x - p.x, o.at.z - p.z) < 1.1};
  // one press of the button goes one way: petrol in, or petrol out
  if (!p.q?.use) p.oil = 0;
  if (!can && cap?.first) return cap.o;
  // (a cap somebody took off to siphon: when the can is full or the tank dry it only has to go back on. In the yard petrol goes back in)
  if (can && !G.yard && TR.sipDone(tank, can)) {
   const s = offer(p, 'siphon', tank);
   if (s) return s;
  }
  if (can && cap?.first && p.oil !== 'out' && !TR.sips(tank)) return cap.o;
  // petrol in: into a car of ours, into a dry one, or when nothing more goes into the can. Else petrol out
  if (can && p.oil !== 'out' && can.L > 0.05 && l.z > -0.6 && (c.fuel <= 0 || p.cfill === c || G.yard || c.ours || can.L > CAN - 0.5)) {
   if (cap) return cap.o;
   if (abs(c.spd) > 0.6) return null;
   const full = c.K.tank - c.fuel < 0.3,
    lies = c.mat.elements[5] < 0.7;
   if (!full || c.ours || can.L > CAN - 0.5)
    return {
     k: 'cl2',
     t: full
      ? 'The tank is full'
      : lies
        ? 'It has to stand on its wheels for that'
        : 'The filler cap is further ' + (tank.m.n[2] > l.z ? 'back' : 'to the front'),
     soft: 1
    };
  }
  if (can) {
   if (l.z <= -0.6) return null;
   if (cap && p.oil !== 'out' && c.fuel <= 0) return cap.o;
   if (c.fuel <= 0 || p.oil === 'in') return null;
   if (can.L >= CAN) return {k: 'cl2', t: 'This can is full', soft: 1};
   // by hand: the hose in, a mouthful of it, and it runs (filling.js)
   const s = offer(p, 'siphon', tank);
   if (s) return s;
   if (abs(c.spd) > 0.6) return null;
   return {
    k: 'cl2',
    t:
     c.mat.elements[5] < 0.7
      ? 'It has to stand on its wheels for that'
      : floor(c.fuel) + ' L to siphon. The filler cap is further ' + (tank.m.n[2] > l.z ? 'back' : 'to the front'),
    soft: 1
   };
  }
  if (abs(c.spd) < 1) {
   // by hand, step by step (carwheel.js)
   const w = wheelAt(p, c);
   if (w) return w;
   if (c.wh.some(w => w.off && !w.lean && hypot(l.x - w.x * 1.5, l.z - w.z) < 1.15)) return {k: 'cn', t: 'You need a part to fit a wheel', soft: 1};
   if (l.z < 0 && abs(l.x) < c.K.x + 0.25 && c.hp < c.hp0 * 0.8)
    return have(p, 'scrap') > 0
     ? {
        k: 'cf',
        t: 'Hold {use}: repair the car. ' + Math.round((c.hp / c.hp0) * 100) + ' of 100. Uses 1 scrap',
        h: 2.4,
        snd: 1,
        do() {
         if (have(p, 'scrap') > 0) {
          use(p, 'scrap');
          c.fixBody();
          note(p, 'Repaired');
         }
        }
       }
     : {k: 'cn', t: 'You need scrap to repair the car', soft: 1};
  }
  // a front that lies there or hangs in half of its bolts
  const nose = () => open(p, 'nose', {yd: 1, nose: 1, car: c}),
   fr = !p.carry && frontAt(p, c, nose);
  if (fr) return fr;
  if (p.menu) return null;
  // at its nose in the yard: the fronts are free there, and the bench is far away
  if (G.yard && !p.carry && l.z < c.K.z0 + 0.5 && abs(l.x) < c.K.x + 0.2)
   return {
    k: 'cq',
    t: '{use}: ' + (c.up.ram ? 'change the front. Now: ' + NOSE[c.up.ram].n.toLowerCase() : 'choose a front for the ' + CARN[c.type]),
    do: nose
   };
  let s = -1,
   sd = 1.5;
  c.seats.forEach((q, i) => {
   const e = hypot(l.x - q.out[0], l.z - q.out[1]);
   if (e < sd && !c.who[i]) {
    sd = e;
    s = i;
   }
  });
  if (s >= 0 && abs(c.spd) < 3)
   return {
    k: 'ci',
    t: '{use}: ' + (s ? 'get in' : 'drive'),
    do() {
     p.enterCar(c, s);
    }
   };
  if (l.z > c.K.z * 0.55)
   return c.fuel > 0
    ? {k: 'cs', t: floor(c.fuel) + ' of ' + c.K.tank + ' L of petrol. Bring a can to siphon it', soft: 1}
    : {k: 'cp', t: 'The ' + c.K.tank + ' L tank is empty. Bring a can to fill it', soft: 1};
  if (!c.looted)
   return {
    k: 'cl',
    t: 'Hold {use}: search the car',
    h: 1.2,
    do() {
     c.looted = true;
     take(p, 'car');
    }
   };
 }
 return null;
}
const v = new V.Vector3();
export function fuelFrom(p, o, t, no) {
 if (o.fuel <= 0) return {k: 'em', t: no, soft: 1};
 const hose = o.k === 'pump' && TR.near(o.x, o.z, 5.5) && TR.fuel < (TR.tank || 100) - 1;
 const can = p.carry?.k === 'can' ? p.carry : null;
 if (!hose && !can)
  return {k: 'fl', t: Math.ceil(o.fuel) + ' L of petrol. Bring a can' + (o.k === 'pump' ? ', or park the truck here' : ' to siphon it'), soft: 1};
 if (!hose && can.L >= CAN) return {k: 'fl', t: 'This can is full', soft: 1};
 return {
  k: 'fu2',
  t: 'Hold {use}: ' + (hose ? 'pump petrol into the truck. ' : t + '. ') + Math.ceil(o.fuel) + ' L left',
  h: 99,
  snd: 2,
  tick(d) {
   const n = min(o.fuel, (hose ? 9 : 5) * d);
   if (hose) {
    TR.fuel = min(TR.tank || 100, TR.fuel + n);
    o.fuel -= n;
   } else {
    const m = min(n, CAN - can.L);
    can.L += m;
    o.fuel -= m;
   }
   G.cans = max(G.cans, 1);
   p.show = hose ? TR.fuel / (TR.tank || 100) : can.L / CAN;
   if ((o.nz = (o.nz || 0) - d) < 0) {
    o.nz = 1;
    noise(p.x, p.z, 18);
   }
  }
 };
}
export function stepUse(d) {
 for (const o of INTER) {
  if (o.turn) continue;
  const t = o.isOpen ? 1 : 0;
  if (o.tv === undefined) o.tv = 0;
  if (abs(o.tv - t) > 0.002) {
   o.tv += (t - o.tv) * (1 - Math.exp(-(o.slam ? 30 : 7) * d));
   o.open?.(o.tv);
  } else if (o.slam) o.slam = 0;
 }
 for (const p of P) if (p.ntT > 0) p.ntT -= d;
}
export function resetUse(s0) {
 for (const o of INTER) {
  o.f0 ??= o.fuel;
  if (-o.z > s0 - 40) {
   o.used = o.isOpen = false;
   o.fuel = o.f0;
   if (o.c) o.c.off = false;
   G.leaf.reset(o);
  }
 }
 clearThrown();
}
// ---- keeping things ----
const KEY = 'rust-rig-kit';
let kept = null;
try {
 kept = JSON.parse(localStorage.getItem(KEY) || 'null');
} catch {}
export const hasKit = () => !!kept;
export function save() {
 kept = {
  cargo: cargoKept(),
  ...packed(),
  up: {...TR.up},
  eng: TR.eng,
  rig: TR.rig,
  rigs: G.rigs || [],
  chart: packChart(),
  look: {...TR.look},
  ride:
   TR.ghost && !TR.ghost.dead ? {t: TR.ghost.type, g: TR.ghost.gang, l: {...TR.ghost.look}, u: {...TR.ghost.up}, f: TR.ghost.fuel, m: TR.ghost.gun?.id} : null,
  wear: [0, 1, 2, 3].map(i => P[i]?.wear || kept?.wear?.[i] || null),
  guns: [0, 1, 2, 3].map(i => P[i]?.guns?.map(g => ({...g})) || kept?.guns?.[i] || null)
 };
 try {
  localStorage.setItem(KEY, JSON.stringify(kept));
 } catch {}
}
export const keptRide = () => kept?.ride || null;
/** what a player has on and carries at the start of a trip. bare: only a wrench, the yard has the rest */
export function kitOf(p, bare) {
 const wq = kept?.wear?.[p.i];
 if (wq && (wq.c !== p.wear.c || wq.h !== p.wear.h || wq.col !== p.wear.col) && wq.c < 4 && wq.h < 7 && wq.col < 8) G.dress(p, wq);
 const g = kept?.guns?.[p.i];
 p.guns = g?.length ? g.filter(q => WPN[q.id]).map(q => ({...q})) : starter();
 if (!p.guns.length) p.guns = starter();
 p.gi = 0;
 p.last = p.swL = null;
 p.menu = null;
 p.hl = null;
 if (bare) p.guns = [newGun('wrench')];
}
export function loadKit() {
 unpack(kept);
 cargoRestore(kept?.cargo);
 if (TR.setUp) for (const k in UPS) TR.setUp(k, kept?.up?.[k] || 0);
 TR.setRig(kept?.rig || 'hauler');
 G.rigs = [...(kept?.rigs || [])];
 TR.setEngine(kept?.eng || 'old');
 TR.setLook({paint: 0, front: 0, back: 0, ...kept?.look});
 TR.hot = false;
 for (const p of P) kitOf(p);
 setMount(TR.up?.mount || 0);
 addChart(kept?.chart);
}
/** a new trip has a new map */
export function freshChart() {
 newChart();
 if (kept) delete kept.chart;
}
/** What a trip starts with at least: more for more people, and a second gun in the later areas. Never takes anything away */
export function supply(k, n, f = 1) {
 let got = 0;
 // everybody has their own share, the rare things lie in the locker
 const each = (i, v) => {
   for (const p of P) if (p.on && least(p, i, Math.ceil((v * f) / n))) got++;
  },
  one = (i, v) => {
   if (leastAll(i, v)) got++;
  };
 each('shells', [7, 8, 10, 12][k] + [6, 7, 8, 9][k] * n);
 each('bandage', n / f);
 if (k) each('bullets', [0, 14, 18, 24][k] + [0, 14, 16, 20][k] * n);
 if (k > 1) {
  one('medkit', 1);
  one('molotov', n > 1 ? 2 : 1);
 }
 if (k > 2) one('pipebomb', 1);
 if (f < 1) return got;
 const more = [[], ['pistol', 'pistol'], ['pistol', 'revolver'], ['shotgun', 'smg']][k];
 for (const p of P)
  if (p.on && k) {
   const id = more[p.i % 2];
   if (p.guns.filter(g => !WPN[g.id].melee).length < 2 && !p.guns.some(g => g.id === id)) p.guns.splice(1, 0, newGun(id));
  }
 return got;
}
export function wipeKit() {
 kept = null;
 try {
  localStorage.removeItem(KEY);
 } catch {}
}
