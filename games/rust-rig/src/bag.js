// What people have with them: who has how much, who pays, what fits. Nobody else changes it: always have / use / put with the player.
import {G, floor} from './core.js';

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
const EMPTY = {
 scrap: 2,
 cloth: 1,
 wire: 0,
 powder: 0,
 chem: 0,
 part: 0,
 shells: 10,
 bullets: 0,
 bolts: 0,
 flares: 0,
 rifle: 0,
 bandage: 1,
 medkit: 0,
 antidote: 0,
 food: 1,
 molotov: 0,
 pipebomb: 0
};
/** for now one for everybody. Only this file, the save and the tests touch it */
export const bag = {...EMPTY};
/** the flamethrower drinks from the cans in the back of the truck. Set by gear.js: how much p can reach, and taking it */
export const GAS = {has: p => 0, take(n) {}};
/** how much of it p can use here and now */
export const have = (p, k) => (k === 'gas' ? GAS.has(p) : bag[k] || 0);
/** p uses n of it. False: there is not enough, nothing happens */
export function use(p, k, n = 1) {
 if (have(p, k) < n) return false;
 if (k === 'gas') GAS.take(n);
 else bag[k] -= n;
 return true;
}
/** p gets n of it. Gives back what does not fit */
export function put(p, k, n) {
 bag[k] = (bag[k] || 0) + n;
 return 0;
}
/** all there is, whoever has it: only for the save */
export const all = k => bag[k] || 0;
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
/** the bags of a new trip, from the save if there is one */
export function unpack(kept) {
 Object.assign(bag, EMPTY, kept || {});
 delete bag.petrol;
 bag.shells = Math.max(bag.shells, 8);
}
export const packed = () => ({...bag});
/** the people of a trip have at least n of it together. True: something was missing */
export function least(k, n) {
 if (all(k) >= n) return false;
 bag[k] = floor(n);
 return true;
}
