// What people have with them: who has how much, who pays, what fits. Nobody else changes it: always have / use / put with the player.
import {G, floor, min, max} from './core.js';
const ceil = Math.ceil;

export const NAME1 = {
 scrap: ['scrap', 'scrap'],
 cloth: ['cloth', 'cloth'],
 wire: ['wire', 'wire'],
 powder: ['gunpowder', 'gunpowder'],
 chem: ['spirit', 'spirit'],
 part: ['car part', 'car parts'],
 shells: ['shell', 'shells'],
 bullets: ['bullet', 'bullets'],
 bolts: ['bolt', 'bolts'],
 flares: ['flare', 'flares'],
 gas: ['L of petrol from a can', 'L of petrol from the cans'],
 rifle: ['rifle round', 'rifle rounds'],
 bandage: ['bandage', 'bandages'],
 medkit: ['medkit', 'medkits'],
 antidote: ['antidote', 'antidotes'],
 food: ['food tin', 'food tins'],
 molotov: ['petrol bomb', 'petrol bombs'],
 pipebomb: ['pipe bomb', 'pipe bombs'],
 petrol: ['L of petrol', 'L of petrol']
};
/** how many of a kind go in one place. What has no number of its own shares: bits for making things, and bombs */
const SIZE = {shells: 24, bullets: 60, rifle: 36, bolts: 12, flares: 6, bandage: 4, food: 4, medkit: 2, antidote: 2},
 MIX = [
  ['bits', 12, ['scrap', 'cloth', 'wire', 'powder', 'chem', 'part']],
  ['bombs', 3, ['molotov', 'pipebomb']]
 ];
export const KINDS = [...Object.keys(SIZE), ...MIX.flatMap(m => m[2])];
/** the locker of the truck, for everybody */
export const BOX = {};
export const BOXN = 16;
/** set by gear.js. lying: what lies on the ground tied up. near: is the locker in reach of p. gas, burn: the flamethrower drinks from the cans in the back. spill: puts things on the ground beside p */
export const REACH = {near: p => false, gas: p => 0, burn(n) {}, spill(p, has) {}, lying: () => []};
const own = p => (p.bag ??= {}),
 grp = k => MIX.find(m => m[2].includes(k)),
 num = (b, g) => g[2].reduce((n, k) => n + (b[k] || 0), 0);
/** places of p's own bag */
export const roomOf = p => (G.P.filter(q => q.on).length < 2 ? 10 : 8) + (p.big ? 4 : 0);
/** how many places are taken */
export const used = b => {
 let n = 0;
 for (const k in SIZE) n += ceil((b[k] || 0) / SIZE[k]);
 for (const g of MIX) n += ceil(num(b, g) / g[1]);
 return n;
};
/** how many more of k go in */
export function fits(b, places, k) {
 const g = grp(k),
  z = g ? g[1] : SIZE[k],
  c = g ? num(b, g) : b[k] || 0;
 return max(0, places - used(b)) * z + (used(b) > places ? 0 : ceil(c / z) * z - c);
}
/** what lies in each place: a list of {k: n} */
export function layout(b) {
 const L = [];
 for (const k in SIZE) for (let n = b[k] || 0; n > 0; n -= SIZE[k]) L.push({[k]: min(n, SIZE[k])});
 for (const [, z, ks] of MIX) {
  let c = null,
   f = 0;
  for (const k of ks)
   for (let n = b[k] || 0; n > 0;) {
    if (!f) (L.push((c = {})), (f = z));
    const m = min(n, f);
    c[k] = m;
    n -= m;
    f -= m;
   }
 }
 return L;
}
/** takes n of k from one and gives them to the other, as many as go in */
export function shift(a, b, places, k, n) {
 const m = min(n, a[k] || 0, fits(b, places, k));
 if (m > 0) ((a[k] -= m), (b[k] = (b[k] || 0) + m));
 return m;
}
/** how much of it p can use here and now: their own, and the locker when it is in reach. Never a friend's */
export const have = (p, k) => (k === 'gas' ? REACH.gas(p) : (own(p)[k] || 0) + (REACH.near(p) ? BOX[k] || 0 : 0));
export const mine = (p, k) => own(p)[k] || 0;
/** p uses n of it, the own ones first. False: there is not enough, nothing happens */
export function use(p, k, n = 1) {
 if (have(p, k) < n) return false;
 if (k === 'gas') REACH.burn(n);
 else {
  const m = min(n, mine(p, k));
  p.bag[k] = mine(p, k) - m;
  if (n > m) BOX[k] -= n - m;
 }
 return true;
}
/** p gets n of it, then the locker if it is in reach. Gives back what does not fit */
export function put(p, k, n) {
 for (const [b, z] of REACH.near(p)
  ? [
     [own(p), roomOf(p)],
     [BOX, BOXN]
    ]
  : [[own(p), roomOf(p)]]) {
  const m = min(n, fits(b, z, k));
  b[k] = (b[k] || 0) + m;
  n -= m;
 }
 return n;
}
/** p gets n of it, and what does not fit lies on the ground beside them. Gives back how much that is */
export function gain(p, k, n) {
 const r = put(p, k, n);
 if (r > 0) REACH.spill(p, {[k]: r});
 return r;
}
/** everything p has goes into the locker, also when it is full */
export function hand(p) {
 for (const k in own(p)) BOX[k] = (BOX[k] || 0) + p.bag[k];
 p.bag = {};
}
/** all there is, whoever has it */
export const all = k => G.P.reduce((n, p) => n + mine(p, k), BOX[k] || 0);
export const words = (k, n) => n + ' ' + NAME1[k][n === 1 ? 0 : 1];
export const cost = c =>
 Object.entries(c)
  .map(([k, n]) => words(k, n))
  .join(', ');
export const can = (p, c) => Object.entries(c).every(([k, n]) => have(p, k) >= n);
/** false: not enough, nothing is taken */
export function pay(p, c) {
 if (!can(p, c)) return false;
 for (const k in c) use(p, k, c[k]);
 return true;
}
const clean = o => Object.fromEntries(Object.entries(o || {}).filter(([k, n]) => KINDS.includes(k) && n > 0));
/** the bags of a new trip, from the save if there is one. An older save had one bag for all: it goes into the locker */
export function unpack(kept) {
 for (const k in BOX) delete BOX[k];
 Object.assign(BOX, clean(kept?.box || kept?.bag || {scrap: 2, cloth: 1}));
 for (let i = 0; i < 4; i++) {
  const p = G.P[i],
   b = kept ? clean(kept.bags?.[i]) : {food: 1};
  if (p?.on) p.bag = b;
  else if (kept) for (const k in b) BOX[k] = (BOX[k] || 0) + b[k];
 }
}
/** what is kept. Bundles on the ground count as being in the locker, else they would be lost */
export const packed = () => {
 const box = clean(BOX);
 for (const has of REACH.lying()) for (const k in clean(has)) box[k] = (box[k] || 0) + has[k];
 return {box, bags: [0, 1, 2, 3].map(i => clean(G.P[i]?.bag))};
};
/** p has at least n of it, out of the locker first, else new. True: something was missing. Never takes anything away */
export function least(p, k, n) {
 const d = floor(n) - mine(p, k);
 if (d <= 0) return false;
 const m = min(d, BOX[k] || 0);
 if (m) BOX[k] -= m;
 own(p)[k] = mine(p, k) + d;
 return d > m;
}
/** the same for the locker, counting what everybody has */
export function leastAll(k, n) {
 if (all(k) >= n) return false;
 BOX[k] = (BOX[k] || 0) + n - all(k);
 return true;
}
