// The inventory page: your bag, your guns, and beside it the locker of the truck or what lies on the ground here. Pictures instead of lines.
import {G, abs, hypot, max, min, floor} from './core.js';
import {TR} from './truck.js';
import {P, sackBy} from './players.js';
import {WPN, magOf, heal, note, open, laySack, layGun, pack, takeGun} from './gear.js';
import {BOX, BOXN, REACH, layout, roomOf, used, shift, mine, words} from './bag.js';
import {S} from './sound.js';
import ART from '../assets/icons.webp';
import NAMES from './icons.json';

export const TABS = [
 ['bag', 'Bag'],
 ['craft', 'Make'],
 ['map', 'Map'],
 ['notes', 'Notes']
];
const W = 5,
 W2 = 4,
 HEALS = ['bandage', 'medkit', 'antidote', 'food'],
 BITS = ['scrap', 'cloth', 'wire', 'powder', 'chem', 'part'],
 cap = s => s[0].toUpperCase() + s.slice(1);
/** the picture of a thing. z: how big */
export const pic = (k, z) => {
 const i = NAMES.indexOf(k);
 return `<i style="width:${z}px;height:${z}px;background-position:${-(i % 8) * z}px ${-floor(i / 8) * z}px;background-size:${8 * z}px"></i>`;
};
export const css = `.inv i,.strip i{display:inline-block;background-image:url(${ART});vertical-align:middle}`;
/** what is on the page of p now: cells with their place on it. b: the list they belong to */
export function cells(p) {
 const L = [],
  near = REACH.near(p),
  sack = near ? null : sackBy(p),
  grid = (list, n, x0, w, y0, b) => {
   const m = max(n, list.length);
   for (let i = 0; i < m; i++) L.push({x: x0 + (i % w), y: y0 + floor(i / w), b, has: list[i] || null, over: n > 0 && i >= n});
   return Math.ceil(m / w);
  };
 const rows = grid(layout(p.bag || {}), roomOf(p), 0, W, 0, 'bag');
 p.guns.forEach((g, i) => L.push({x: i, y: rows, b: 'gun', g, i}));
 if (near) grid(layout(BOX), BOXN, W, W2, 0, 'box');
 else if (sack) grid(layout(sack.has), 0, W, W2, 0, 'sack');
 return {L, near, sack, rows};
}
const at = (p, L) => {
 const m = p.menu;
 m.x ??= 0;
 m.y ??= 0;
 return (
  L.find(c => c.x === m.x && c.y === m.y) ||
  // the place is gone: the nearest one that is still there
  L.reduce((a, c) => (hypot(c.x - m.x, c.y - m.y) < hypot(a.x - m.x, a.y - m.y) ? c : a))
 );
};
/** what the two buttons do with it */
function acts(p, c, v) {
 if (!c) return {};
 if (c.b === 'gun') return {use: c.i === p.gi ? '' : 'Take in hand', alt: p.guns.length > 1 && p.mode === 'foot' ? 'Lay it down' : ''};
 if (!c.has) return {};
 const k = Object.keys(c.has)[0],
  a = {alt: c.b === 'bag' ? (v.near ? 'Into the truck' : 'Lay it down') : 'Into your bag'};
 if (HEALS.includes(k)) a.use = k === 'antidote' ? (p.bite > 0 ? 'Use it' : '') : p.hp < 100 ? (k === 'food' ? 'Eat it' : 'Use it') : '';
 else if (BITS.includes(k)) a.use = 'Make something';
 return a;
}
export function stepInv(p, q, hit, d) {
 const m = p.menu,
  v = cells(p);
 let c = at(p, v.L);
 ((m.x = c.x), (m.y = c.y));
 m.rp -= d;
 const mx = abs(q.mx) > 0.5 ? Math.sign(q.mx) : 0,
  my = abs(q.my) > 0.5 ? -Math.sign(q.my) : 0,
  dir = mx || my ? mx + ',' + my : '';
 if (dir && (dir !== m.dir || m.rp < 0)) {
  m.rp = dir !== m.dir ? 0.34 : 0.13;
  let b = null,
   bd = 1e9;
  for (const o of v.L) {
   const x = o.x - m.x,
    y = o.y - m.y,
    f = my ? y * my : x * mx,
    s = my ? abs(x) : abs(y);
   if (f <= 0) continue;
   // up and down stay on their own side
   const e = f + s * 3 + (my && o.x >= W !== m.x >= W ? 99 : 0);
   if (e < bd) ((bd = e), (b = o));
  }
  if (b) ((m.x = b.x), (m.y = b.y), S.ui(0.6));
  c = b || c;
 }
 m.dir = dir;
 if (p.lock) return;
 const a = acts(p, c, v);
 if (hit('use') || hit('fire')) {
  p.lock = true;
  if (!a.use) return S.ui(0.5);
  if (c.b === 'gun') {
   p.menu = null;
   return takeGun(p, c.i);
  }
  const k = Object.keys(c.has)[0];
  if (BITS.includes(k)) return open(p, 'craft');
  heal(p, k);
  p.menu = null;
 } else if (hit('alt')) {
  p.lock = true;
  if (!a.alt) return S.ui(0.5);
  if (c.b === 'gun') return layGun(p, c.i);
  let n = 0;
  if (c.b === 'bag' && !v.near) {
   for (const k in c.has) p.bag[k] -= c.has[k];
   REACH.spill(p, c.has);
   n = 1;
  } else {
   const [from, to, z] = c.b === 'bag' ? [p.bag, BOX, BOXN] : [c.b === 'box' ? BOX : v.sack.has, (p.bag ??= {}), roomOf(p)];
   for (const k in c.has) n += shift(from, to, z, k, c.has[k]);
   if (v.sack) laySack(v.sack);
  }
  if (n) S.ui(1.2);
  else (S.ui(0.5), note(p, c.b === 'bag' ? 'The locker is full' : 'Your bag is full'));
 } else if (hit('heal') && v.near) {
  p.lock = true;
  pack(p);
  S.ui(1.4);
 }
}
const count = n => `<b>${n}</b>`;
/** esc, kc: from main.js, writes text and the picture of a button */
export function invHtml(p, esc, kc) {
 const v = cells(p),
  s = at(p, v.L),
  a = acts(p, s, v),
  Z = 40,
  cell = c => {
   const on = c === s ? ' on' : '';
   if (c.b === 'gun') {
    const w = WPN[c.g.id];
    return `<div class="c g${on}${c.i === p.gi ? ' held' : ''}">${pic('gun ' + c.g.id, 46)}${w.melee ? '' : count(floor(c.g.n + 0.01))}</div>`;
   }
   if (!c.has) return `<div class="c${on}"></div>`;
   const ks = Object.keys(c.has);
   return `<div class="c full${on}${c.over ? ' over' : ''}">${
    ks.length === 1
     ? pic(ks[0], Z) + count(c.has[ks[0]])
     : `<div class="mix n${ks.length > 4 ? 6 : 4}">${ks.map(k => `<span>${pic(k, ks.length > 4 ? 15 : 19)}${c.has[k]}</span>`).join('')}</div>`
   }</div>`;
  },
  // more than four rows: the ones round the mark
  part = (b, w = W2) => {
   const L = v.L.filter(c => c.b === b),
    top = max(0, min((s.b === b ? s.y : 0) - 1, Math.ceil(L.length / w) - 4));
   return L.slice(top * w, (top + 4) * w)
    .map(cell)
    .join('');
  },
  own = `<div class="half"><h4>Your bag<u>${used(p.bag || {})} of ${roomOf(p)}</u></h4><div class="gr w5">${part('bag', W)}</div><div class="gr w5 guns">${part('gun', W)}</div></div>`,
  other = v.near
   ? `<div class="half"><h4>${TR.ghost ? 'In the back' : 'Truck locker'}<u>${used(BOX)} of ${BOXN}</u></h4><div class="gr w4">${part('box')}</div></div>`
   : v.sack
     ? `<div class="half"><h4>On the ground</h4><div class="gr w4">${part('sack')}</div></div>`
     : `<div class="half far"><h4>${TR.ghost ? 'In the back' : 'Truck locker'}</h4><p>Too far away. Go to the ${TR.ghost ? 'car' : 'truck'} to put things in and take them out.</p></div>`;
 let t = '';
 if (s.b === 'gun') {
  const w = WPN[s.g.id];
  t = `<b>${esc(w.n)}</b> ${w.melee ? '' : esc(`${floor(s.g.n + 0.01)} of ${magOf(s.g)} loaded, ${w.a === 'gas' ? 'burns petrol' : words(w.a, floor(mine(p, w.a))) + ' in your bag'}`)}`;
 } else if (s.has)
  t = `<b>${cap(
   Object.entries(s.has)
    .map(([k, n]) => words(k, n))
    .join(', ')
  )}</b>`;
 const nt = p.ntT > 0 ? `<em>${esc(p.nt)}</em>` : '';
 return `${tabs(p, kc)}<div class="two">${pair(p) ? (s.x < W ? own : other) : own + other}</div><div class="what">${nt || t || 'Empty'}</div><div class="keys">${a.use ? kc(p, 'use') + a.use : ''}${a.alt ? kc(p, 'alt') + a.alt : ''}${v.near ? kc(p, 'heal') + 'Pack' : ''}${kc(p, 'light')}Close</div>`;
}
/** the names of the pages on top, with the buttons that turn them */
export const tabs = (p, kc) =>
 `<div class="tabs">${kc(p, 'next')}${TABS.map(([k, n]) => `<span class="${p.menu.k === k ? 'on' : ''}">${n}</span>`).join('')}${kc(p, 'toss')}</div>`;
/** the next or the last page. False: this is not one of them */
export function turnPage(p, hit) {
 const i = TABS.findIndex(t => t[0] === p.menu.k),
  n = hit('next') ? -1 : hit('toss') ? 1 : 0;
 if (i < 0 || !n || p.lock) return false;
 open(p, TABS[(i + n + TABS.length) % TABS.length][0]);
 return true;
}
/** the other one in the front of the truck, in the same picture. Whoever is bitten has their own */
export const pair = p => (p.mode === 'seat' && p.seat < 2 && !p.bite ? P.find(q => q !== p && q.on && q.mode === 'seat' && q.seat < 2 && !q.bite) : null);
/** the friend beside p has a page open already */
export const taken = p => pair(p)?.menu;
