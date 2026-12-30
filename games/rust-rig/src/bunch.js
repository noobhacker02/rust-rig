// Every place and every piece of road has its own number of infected. When they are dead it is quiet there, and it stays quiet while you are near.
// Whoever sends some asks take() first and gets at most what the places around still have, the nearest first, and they come from the side of that place.
// The counting is done in one spot: spawn() in monsters.js calls came(), and book() sees who is dead or gone (story.js, once in every step).
//   at the start + come back = dead + out there + at home, always. test/bunch.cjs holds that against the game.
// Outside the numbers, each with its reason in o.out: the road worker, the first fright, scripted fights, one huge one for each night.
import {G, sin, cos, atan2, hypot, min, max, abs, PI, rnd, rng, floor} from './core.js';
import {roadX, edge, inside, collide, ground, START, END, GATE_S} from './world.js';
import {SHIP, SLEEP} from './open.js';
import {live, plain} from './players.js';
import {S} from './sound.js';
import {M, spawn} from './monsters.js';
import {RA} from './raiders.js';

/** they come back when nobody has been so near (metres) for so long (seconds) ... */
const FAR_OFF = 300,
 AWAY = 240,
 /** ... one in so many seconds, up to this share. The rest at the next nightfall */
 EVERY = 60,
 SHARE = 0.6,
 /** nobody stands up again nearer than this */
 CLEAR = 120,
 /** so far away a place still hears that somebody is wanted */
 REACH = 160,
 /** where the ones that are sent begin. Without a body nobody walks, and a body comes at 60 m (stepM1 in monsters.js) */
 NEAR = 45,
 LAST = 57;
/** the numbers are for two. One, two, three and four players */
const CREW = [0.8, 0.8, 1, 1.15, 1.3],
 // how long a piece of road is, and how many more than those who stand there it has: desert, forest, snow, city
 PIECE = 80,
 MORE = [3, 3, 3, 4],
 // raiders who drive about, besides those in the camps
 WHEELS = [12, 10, 10, 16];
/** the places: [name for the couch, x, metres of road, radius, how many in all, along the road?]. x: null = on the road */
const PLACES = [
 ["at Dusty's garage", 24, -300, 40, 4],
 ['at the caravan', -17, -214, 28, 3],
 ['in the dry river', null, -58, 34, 5],
 ['at the ship', SHIP.x, SHIP.s, 46, 16],
 ['on the dead motorway', null, 62, 50, 9],
 ['at the petrol station', 26, 150, 38, 7],
 ['in Redfield', null, 258, 50, 11],
 ['at the forest edge', null, 336, 26, 7],
 ['at the cabin', null, 476, 28, 6],
 ['in the logging camp', null, 530, 24, 6],
 ['at the sawmill', null, 612, 30, 7],
 ['at the mountain rescue', null, 836, 28, 6],
 ['at the border gate', null, GATE_S, 26, 6],
 ['at the mountain inn', null, 962, 30, 6],
 ['on Market street', null, 1178, 30, 9],
 ['at the car park', null, 1232, 26, 8],
 ['on Police square', null, 1294, 36, 11],
 ['in the old town', null, 1424, 40, 13],
 ['on the river bank', null, 1500, 26, 7]
];
// far out in the open desert, or it would be the safest place there is. They have no name: [x, metres of road, how many]
const OUT = [
 [-150, -330, 4],
 [150, -330, 4],
 [-255, -265, 4],
 [250, -255, 4],
 [-140, -160, 4],
 [135, -190, 4],
 [-250, -110, 4],
 [255, -90, 5],
 [135, -40, 5],
 [-110, -20, 4],
 [250, 60, 5],
 [135, 100, 5],
 [-115, 120, 4],
 [-240, 150, 5],
 [235, 200, 5],
 [-150, 250, 4],
 [140, 260, 4]
];
/** who sleeps at the ship besides the five in open.js. Four strays, three crawlers and seven runners have a body, not more: two are kept for whoever hunts */
const SHIP2 = [
 ['runner', -212, 16, 0.8],
 ['runner', -186, 50, -2.6],
 ['crawler', -174, 26, 2],
 ['runner', -219, 27, 1.4],
 ['runner', -190, 13, -0.4],
 ['crawler', -208, 55, 2.9]
];
export const B = (G.bunch = {
 all: [],
 /** come back since the start; made without a number (a sender that did not ask: a mistake, the test looks at it) */
 back: 0,
 wild: 0,
 /** true while the road is filled: then everybody belongs to where they stand */
 fill: false,
 /** places whose last one has just fallen, until it was said */
 calm: [],
 step: stepBunch,
 take,
 /** a spot out of sight around q for somebody who is outside the numbers */
 spot: (q, ok) => from({x: q.x, z: q.z, r: 1e9}, q, ok, live()),
 one,
 came,
 book,
 left,
 sum,
 cry,
 at: where
});
const flat = (a, x, z) => hypot(a.x - x, a.z - z),
 /** how far from the edge of a place, 0 inside it */
 off = (b, x, z) => max(0, flat(b, x, z) - b.r),
 alive = m => m.s !== 'dead' && m.s !== 'off';
/** whose place is this? */
function where(x, z) {
 let b = null,
  e = 1e9;
 for (const q of B.all) {
  if (q.own) continue;
  // a named place goes before the road that runs through it, up to its edge
  const e_ = flat(q, x, z) / (q.r || 1),
   d = q.name ? (e_ < 1 ? e_ - 2 : e_) : e_ + 0.4;
  if (d < e) ((e = d), (b = q));
 }
 return b;
}
const make = (name, x, s, r, n, o) => {
 const b = {name, x, z: -s, r, full: 0, want: n, home: 0, dead: 0, back: 0, away: 0, t: 0, spots: [], own: false, told: false, ...o};
 B.all.push(b);
 return b;
};
/** a new trip: every place has everybody again. Called before stageM() puts them there */
export function resetBunch() {
 B.all.length = 0;
 B.back = B.wild = 0;
 B.calm.length = 0;
 B.fill = true;
 const k = CREW[G.P.filter(p => p.on).length] || 1;
 B.men = WHEELS.map(n => ({full: Math.round(n * k), home: Math.round(n * k), fresh: Math.round(n * k), dead: 0, back: 0}));
 B.part = '';
 for (const [name, x, s, r, n] of PLACES) make(name, x ?? roadX(s), s, r, n);
 // what is left of the road, in pieces
 for (let s = START + PIECE / 2, i = 0; s < END; s += PIECE, i++) {
  const x = roadX(s);
  if (B.all.some(b => b.name && abs(b.x - x) < 30 && abs(-b.z - s) < PIECE * 0.3)) continue;
  make('', x, s, PIECE / 2, 0, {more: MORE[s < 345 ? 0 : s < 668 ? 1 : s < 1010 ? 2 : 3]});
 }
 for (const [x, s, n] of OUT) make('', x, s, 40, n);
}
/** everybody stands there now: the rest of each number waits out of sight, "at home" */
export function fillBunch() {
 const n = G.P.filter(p => p.on).length,
  k = CREW[n] || 1,
  r = rng(4711 + (G.road || 0));
 // those who sleep at the ship, and one or two at each place far out in the open
 if (!G.stage) {
  const ship = B.all.find(b => b.x === SHIP.x);
  for (const [t, x, s, w, o] of [...SLEEP, ...SHIP2]) spawn(t, x, -s, w, 'idle', {nap: t === 'stray' ? 0 : 1, ...o, bunch: ship});
  for (const b of B.all) {
   if (b.name || abs(b.x - roadX(-b.z)) < 60) continue;
   for (let i = 0, j = 0; i < 12 && j < 2; i++) {
    const a = r() * 6.28,
     e = 6 + r() * 24,
     x = b.x + sin(a) * e,
     z = b.z + cos(a) * e;
    if (!room(x, z)) continue;
    j++;
    spawn(j === 2 && r() < 0.4 ? 'stray' : 'runner', x, z, r() * 6.28, 'idle', {bunch: b});
   }
  }
 }
 for (const b of B.all) {
  if (b.own) continue;
  const here = b.full;
  b.home = max(0, b.want ? Math.round(b.want * k) - here : Math.round(b.more * k));
  // a place where many stand anyway has a few more behind the houses
  if (b.name && b.home < 2) b.home = 2;
  b.full += b.home;
 }
 B.fill = false;
}
/** somebody joins in the middle of a trip: more of them, wherever there still are some */
B.join = () => {
 const n = G.P.filter(p => p.on).length,
  k = (CREW[n] || 1) / (CREW[n - 1] || 1) - 1;
 if (!(k > 0)) return;
 for (const b of B.all) {
  if (b.own || b.told || b.home < 1) continue;
  const m = Math.round(b.full * k);
  b.home += m;
  b.full += m;
 }
 for (const g of B.men) {
  const m = Math.round(g.fresh * k);
  g.home += m;
  g.full += m;
  g.fresh += m;
 }
};
/** a bunch that nobody else gets anybody from (the second gate keeps its own) */
export function ownBunch(name, x, s, n) {
 // whoever clears the place around it has to clear this one too
 const host = where(x, -s),
  b = make(name, x, s, 1, 0, {own: true, host});
 b.home = b.full = n;
 host.guest = b;
 return b;
}
const room = (x, z) => {
 if (inside(x, z) || -z < START + 4 || -z > END - 4 || abs(x - roadX(-z)) > edge(-z) - 12) return false;
 const q = {x, z};
 collide(q, 0.7);
 return hypot(q.x - x, q.z - z) < 0.05 && abs(ground(x + 1, z) - ground(x - 1, z)) < 1.6 && abs(ground(x, z + 1) - ground(x, z - 1)) < 1.6;
};
/** the nearest place around x,z that still has somebody at home */
function one(x, z, far = REACH) {
 let b = null,
  e = far;
 for (const q of B.all) {
  if (q.own || q.home < 1) continue;
  const d = off(q, x, z);
  if (d < e) ((e = d), (b = q));
 }
 return b;
}
/** a spot to start from for one of b who is sent to q: on the side of his own place, never where somebody looks by day */
function from(b, q, ok, L) {
 const there = flat(b, q.x, q.z) > min(24, b.r),
  a0 = atan2(b.x - q.x, b.z - q.z);
 for (let i = 0; i < 30; i++) {
  const w = there ? (i < 14 ? 0.55 : i < 22 ? 1.1 : 2) : PI,
   a = a0 + (rnd() * 2 - 1) * w,
   e = NEAR + rnd() * (LAST - NEAR),
   x = q.x + sin(a) * e,
   z = q.z + cos(a) * e;
  if (!room(x, z) || (ok && !ok(x, z)) || L.some(p => flat(p, x, z) < 30) || plain(x, z)) continue;
  return {x, z, bunch: b};
 }
 return null;
}
/** up to n who can come to `q`, the nearest places first, each with the spot he starts from. []: nobody is left around here. ok(x, z): what else the spot has to be. far: how far away a place still hears it */
function take(n, q, ok, far = REACH) {
 const out = [],
  L = live();
 for (const b of B.all.filter(b => !b.own && b.home > 0 && off(b, q.x, q.z) < far).sort((a, b) => off(a, q.x, q.z) - off(b, q.x, q.z))) {
  for (let k = b.home; k-- && out.length < n;) {
   const s = from(b, q, ok, L);
   if (!s) break;
   out.push(s);
  }
  if (out.length >= n) break;
 }
 return out;
}
/** somebody is there now. Called by spawn() for everybody */
function came(m) {
 if (m.out) return;
 // a real dead one is nobody
 if (m.play === 2) return void (m.out = 'dead already');
 if (B.fill) {
  const b = (m.bunch ||= where(m.x, m.z));
  b.full++;
  b.spots.push({t: m.t, x: m.x, z: m.z, yaw: m.yaw, o: {nap: m.nap || 0}, m});
  return;
 }
 const b = m.bunch?.home > 0 ? m.bunch : one(m.x, m.z);
 m.bunch = b;
 if (b) b.home--;
 else B.wild++;
}
/** who has died is off the number, who has lost you is at home again: in the nearest place, or in its own when that one is cleared */
function book() {
 for (const r of RA) if (r.s === 'dead') B.gone(r);
 for (const m of M) {
  if (!m.bunch || m.paid || alive(m)) continue;
  m.paid = true;
  const b = m.bunch;
  // (hp: whoever was killed and lost its body in the same step is dead all the same)
  if (m.s === 'off' && m.hp > 0) {
   // never in one that was cleared: nobody stands up again there because a neighbour lost its way
   const w = where(m.x, m.z);
   (b.own || w.told ? b : w).home++;
  } else {
   b.dead++;
   const h = b.host || b;
   if (!left(h) && !h.told) {
    h.told = true;
    B.calm.push({b: h, t: 0, wind: false});
   }
  }
 }
}
/** how many of a place are still alive. The digger deep in the ground and the watcher are nobody's neighbours */
function left(b) {
 let n = b.home + (b.guest ? left(b.guest) : 0);
 for (const m of M) if (m.bunch === b && alive(m) && m.t !== 'digger' && m.t !== 'watcher') n++;
 return n;
}
/** the whole account, for the test */
function sum() {
 const r = {full: 0, back: B.back, dead: 0, home: 0, out: 0, wild: B.wild};
 for (const b of B.all) ((r.full += b.full), (r.dead += b.dead), (r.home += b.home));
 for (const m of M) if (m.bunch && !m.paid) r.out++;
 r.men = {full: 0, back: 0, dead: 0, home: 0, out: 0};
 for (const g of B.men) for (const k of ['full', 'back', 'dead', 'home']) r.men[k] += g[k];
 for (const q of RA) if (q.band && !q.paid) r.men.out++;
 return r;
}
/** nobody is left around p: from where the next ones are something answers, far away. So it is quiet here and not over */
function cry(p) {
 let b = null,
  e = 1e9;
 for (const q of B.all) {
  const d = flat(q, p.x, p.z);
  if (d > REACH && d < e && !q.own && left(q)) ((e = d), (b = q));
 }
 if (!b) return;
 const x = p.x + ((b.x - p.x) / e) * 26,
  z = p.z + ((b.z - p.z) / e) * 26;
 if (rnd() < 0.5) S.stray(x, z, 0);
 else S.scream(x, z, 0.62);
}
/** a place that still has somebody breathes, very low. This is what stops when the last one falls */
function breathe(b) {
 const [v, p] = S.at(b.x, b.z),
  k = max(0.09, min(0.4, v * 2.4));
 S.noise(1.9, 210, 0.42 * k, p, 'bandpass', 130);
 S.noise(1.5, 330, 0.3 * k, p * 0.6, 'bandpass', 170, 0.7);
 S.tone(74 + rnd() * 16, 58, 1.7, 0.16 * k, p, 'sawtooth', 240, 0.2, 7);
}
// ---- raiders: one number for each of the four areas, the camps and those who drive between them together. They do not grow back:
// new ones come over the road with the morning, in their cars, and one sees and hears them come
const zone = s => (s < 345 ? 0 : s < 668 ? 1 : s < 1010 ? 2 : 3),
 band = (B.band = z => B.men[zone(-z)]);
/** a raider is there now. Called by spawnRaider() for everybody */
B.cameMan = r => {
 if (r.out) return;
 const g = (r.band = band(r.z));
 // the people of a camp are there from the start
 if (r.cs) g.full++;
 else if (g.home > 0) g.home--;
 else B.wild++;
};
/** a raider has left: dead, or back to the others */
B.gone = r => {
 if (!r.band || r.paid) return;
 r.paid = true;
 if (r.hp <= 0 || r.s === 'dead') r.band.dead++;
 else r.band.home++;
};
let slow = 0;
/** once in every step, after everybody has moved */
export function stepBunch(d) {
 book();
 const L = live();
 if (!L.length) return;
 // ---- the last one of a place is dead: one breath of wind, and when nobody is after them any more, one small line
 for (let i = B.calm.length; i--;) {
  const q = B.calm[i],
   close = L.some(p => off(q.b, p.x, p.z) < 90);
  q.t += d;
  if (!q.wind && q.t > 1.6) {
   q.wind = true;
   if (close) (S.noise(3.4, 260, 0.2, -0.3, 'bandpass', 520), S.noise(3.8, 480, 0.13, 0.35, 'bandpass', 190, 0.9));
  }
  if (q.t < 3) continue;
  // (a piece of road has no name: there only the sound tells it)
  if (q.t > 40 || !q.b.name || !close) B.calm.splice(i, 1);
  else if (G.beat.since > 2.5 && G.msgT <= 0) {
   B.calm.splice(i, 1);
   G.say?.('Nobody left ' + q.b.name, 4, true);
  }
 }
 slow -= d;
 if (slow > 0) return;
 slow += 0.5;
 if (slow < -1) slow = 0;
 // a test that keeps all clocks still wants nobody to stand up again
 const held = G.beat.held(),
  fell = B.part === 'evening' && G.clock.part === 'night';
 if (B.part === 'night' && G.clock.part === 'morning') {
  for (const g of B.men) {
   const k = max(0, g.fresh - g.home);
   g.home += k;
   g.back += k;
  }
  // the first of them soon after the sun
  G.raidT = min(G.raidT, 25);
 }
 B.part = G.clock.part;
 let near = null,
  ne = 46;
 for (const b of B.all) {
  if (b.own) continue;
  let e = 1e9;
  for (const p of L) e = min(e, off(b, p.x, p.z));
  if (e < ne && !b.told && b.home + b.spots.length > 0) ((ne = e), (near = b));
  // ---- they come back only when nobody has been near for a long time
  b.away = e < FAR_OFF ? 0 : b.away + 0.5;
  if (b.away > AWAY) {
   const now = b.home + b.spots.reduce((n, q) => n + (q.m && !q.m.paid && alive(q.m) ? 1 : 0), 0);
   b.t += 0.5;
   let k = 0;
   if (fell) k = max(0, b.full - now);
   else if (b.t >= EVERY && now < floor(b.full * SHARE)) k = 1;
   if (b.t >= EVERY) b.t = 0;
   if (k) {
    b.home += k;
    b.back += k;
    B.back += k;
    b.told = false;
   }
  } else b.t = 0;
  // ---- whoever is at home stands about there again before somebody comes: far enough away, and nobody looks
  if (!held && b.home > 0 && b.spots.length && e > CLEAR && e < CLEAR + 90) {
   const s = b.spots.find(q => !q.m || q.m.paid);
   if (s && L.every(p => flat(p, s.x, s.z) > CLEAR) && !plain(s.x, s.z, 260)) s.m = spawn(s.t, s.x, s.z, s.yaw, 'idle', {...s.o, bunch: b});
  }
 }
 // ---- the sound of a place that is not empty
 if (near && G.beat.ph === 'rest' && G.t > (B.bt || 0)) {
  if (left(near)) breathe(near);
  B.bt = G.t + 7 + rnd() * 8;
 }
 if ((B.bt || 0) > G.t + 20) B.bt = 0;
}
