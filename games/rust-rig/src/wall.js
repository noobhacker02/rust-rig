// The gate in the north of the desert opens for nobody, except for a red light in the sky. Then there are three minutes: the light sinks,
// the gate goes up, and everything that is left around here comes. Whoever is outside when it touches the sand is dead.
// How the wall looks is in wallbody.js.
import {V, G, sin, cos, atan2, hypot, min, max, abs, PI, floor, clamp, lerp, smooth, wrap, rnd, pick} from './core.js';
import {wall, inWall} from './wallbody.js';
import {ground, roadX, inside, near} from './world.js';
import {P, live, items, addItem, goDown, layAt} from './players.js';
import {TR, W, resetTruck, winchStow} from './truck.js';
import {CARS} from './cars.js';
import {M, spawn, wake} from './monsters.js';
import {RA} from './raiders.js';
import {S} from './sound.js';
import {rumble} from './input.js';
import {puff, muzzle, tracer} from './look.js';
import {note, giveGun, supply, save, gunCopy} from './gear.js';
import {resetBeat} from './beat.js';
import {SHIP, FAR} from './open.js';
import {cabin} from './places.js';
import {scene} from './stage.js';
import {makeBody} from './body.js';
/** from how far the red light works, and how far away they still hear of it */
export const SEEN = 400,
 CALLS = 300;
/** how many come, for one, two, three and four players */
export const COME = [0, 14, 20, 26, 32];
// how high the gate is, seconds after the light went up, and seconds before the end. Under FOOT nobody fits, under RIDE no truck
const OPEN = [
  [5, 0],
  [38, 1.8],
  [70, 3.4],
  [84, 5.1]
 ],
 SHUT = [
  [0.4, 0],
  [2, 1.75],
  [8, 3.2],
  [15, 5.1]
 ],
 FOOT = 1.72,
 RIDE = 3.12;
/** st: 'shut' nobody gets through, 'run' the light burns, 'past' somebody is through and it is shut behind them, 'up' it stays open (tests) */
export const GW = (G.wall = {
 st: 'shut',
 t: 0,
 T: 180,
 up: 0,
 /** how many were sent, how many may come, and how many of them were nobody's neighbours */
 sent: 0,
 all: 0,
 extra: 0,
 big: null,
 light: null,
 item: null,
 gun: null,
 by: null,
 wake: null,
 told: {},
 know: {},
 kills: 0,
 last: null
});
const line = (A, x) => {
  if (x <= A[0][0]) return A[0][1];
  for (let i = 1; i < A.length; i++) if (x <= A[i][0]) return lerp(A[i - 1][1], A[i][1], (x - A[i - 1][0]) / (A[i][0] - A[i - 1][0]));
  return A.at(-1)[1];
 },
 north = z => z < wall.gz,
 say = (t, s) => G.say?.(t, s),
 /** loud even far away: the horn and the gate are heard over the whole land */
 ear = (x, z, least) => {
  const [v, p] = S.at(x, z);
  return [max(v, least), p];
 };
// ---- who is on which side. Everybody who sends somebody asks this, and everybody who walks ----
/** nobody on foot, or nobody who drives, gets through now */
const closed = car => GW.up < (car ? RIDE : FOOT);
let old = null;
/** the wall on the motorway (gates.js) was there first: this one is asked as well */
function join() {
 if (old) return;
 old = {walled: G.walled, way: G.wallWay};
 const cut = (a, b) => closed() && north(a.z) !== north(b.z) && -a.z > 200 && -b.z > 200;
 G.walled = (a, b) => old.walled(a, b) || cut(a, b);
 G.wallWay = (a, b) => {
  if (!cut(a, b)) return old.way(a, b);
  // to the gate. There they stand, side by side
  const e = north(a.z) ? -1 : 1;
  return {x: wall.x + (((a.ang ?? 1) * 7.3) % 7) - 3.5, z: wall.gz + e * 1.3};
 };
}
/** the shut wall is between this place and everybody who lives */
G.shutOut = (x, z, car) => {
 if (!closed(car) || G.yard) return false;
 const L = live();
 return L.length > 0 && !L.some(p => north(p.z) === north(z)) && abs(-z - wall.s) < 260;
};
// ---- the red round ----
/** it lies at x, z */
function lay(x, z, y) {
 const it = GW.item;
 Object.assign(it, {x, z, y: y ?? ground(x, z) + 0.05, gone: false, by: null, vy: undefined});
 it.s = -z;
 it.g.visible = true;
 it.g.position.set(it.x, it.y, it.z);
}
/** whoever has it and falls, dies or leaves drops it there */
G.dropRed = p => {
 if (!p.red) return;
 p.red = false;
 if (!GW.item) return;
 const o = layAt(p);
 let {x, z} = o;
 // never behind the wall while that is shut, and never on a rock
 if (closed() && north(z)) z = wall.gz + 3;
 if (abs(x - roadX(-z)) > 250) x = roadX(-z);
 lay(x, z);
 GW.lost = G.t;
 say('The red round lies where Player ' + (p.i + 1) + ' fell', 5);
};
G.takeRed = (p, b) => {
 b.gone = true;
 b.g.visible = false;
 p.red = true;
 S.ui(1.5);
 rumble(p, 160, 0.6);
 GW.know.red = true;
 const own = p.guns.some(g => g.id === 'flaregun');
 if (!own) {
  const g = GW.gun && !GW.gun.gone && hypot(GW.gun.x - p.x, GW.gun.z - p.z) < 6 ? GW.gun : null;
  giveGun(p, 'flaregun', g ? undefined : 0);
  if (g) {
   g.gone = true;
   g.g.visible = false;
  }
 }
 note(p, 'One red round. It opens the gate, if they see it from the wall', 6);
 if (!GW.wake && !GW.told.ship && hypot(b.x - SHIP.x, b.z + SHIP.s) < 60) {
  // the bang of the box, and the whole ship is awake
  GW.told.ship = true;
  GW.wake = {t: 1.6, n: 0};
  G.beat.own(45);
  S.noise(1.6, 190, 0.7, 0, 'lowpass', 90);
  S.scream(SHIP.x, -SHIP.s, 0.55);
 }
};
/** can the lamp over the gate be seen from here? Then they see a light that goes up here */
function lampSeen(p) {
 const a = [p.x, (p.head?.y ?? ground(p.x, p.z) + 1.7) + 0.2, p.z],
  b = wall.eye,
  n = Math.ceil(hypot(b.x - a[0], b.z - a[2]) / 3);
 for (let i = 1; i < n; i++) {
  const t = i / n;
  if (ground(lerp(a[0], b.x, t), lerp(a[2], b.z, t)) > lerp(a[1], b.y, t)) return false;
 }
 return true;
}
G.redOk = p => {
 if (!p.red || GW.st !== 'shut' || north(p.z) || G.over) return false;
 const far = hypot(p.x - wall.x, p.z - wall.z);
 if (far <= SEEN && !inside(p.x, p.z) && lampSeen(p)) return true;
 if (!GW.told.far) {
  GW.told.far = true;
  note(p, 'They cannot see it from here. The red round stays in your pocket', 5);
 }
 return false;
};
G.fireRed = p => {
 if (!G.redOk(p)) return false;
 const v = new V.Vector3(),
  f = new V.Vector3(),
  n = P.filter(q => q.on).length;
 p.cam.getWorldPosition(v);
 p.cam.getWorldDirection(f);
 p.red = false;
 Object.assign(GW, {st: 'run', t: 0, T: n === 1 ? 210 : 180, sent: 0, all: COME[n] || 14, extra: 0, big: null, next: 5, kills: 0, by: p.i, calm: 0, late: 0});
 GW.light = {x: v.x, y: v.y, z: v.z, from: [v.x + f.x * 2, v.y, v.z + f.z * 2]};
 S.gun('flaregun', v.x, v.z);
 S.noise(2.6, 1900, 0.32, 0, 'bandpass', 500);
 G.beat.own(GW.T);
 // a hunt that is already on its way turns back: enough of them come now
 if (G.hunt) Object.assign(G.hunt, {ph: 'calm', t: max(G.hunt.t || 0, GW.T)});
 say('A horn answers from the wall. The gate is moving', 5);
 return true;
};
/** lamps, horn, chains */
function horn(k = 1, len = 2.6) {
 const [v, p] = ear(wall.x, wall.z, 0.2);
 for (const [f, a] of [
  [82, 0.5],
  [123, 0.34],
  [165, 0.2]
 ])
  S.tone(f, f * 0.97, len, a * v * k, p, 'sawtooth', 520, 0, 3);
 S.noise(len, 240, 0.4 * v * k, p, 'lowpass', 160);
}
const SIX = [];
function lamps(n, k = 1) {
 wall.six.forEach((m, i) => {
  const on = i < n;
  if (SIX[i] === on && !on) return;
  SIX[i] = on;
  if (on) m.material.color.setRGB(4.2 * k, 3.1 * k, 1.7 * k);
  else m.material.color.setRGB(0.05, 0.045, 0.04);
 });
}
// ---- those who come ----
const spot = () => ({x: wall.x + (rnd() - 0.5) * 8, z: wall.gz + 4 + rnd() * 5}),
 desert = (x, z) => -z < wall.s - 9 && !inWall(x, -z),
 KIND = ['runner', 'runner', 'crawler', 'runner', 'stray', 'runner', 'runner', 'stray', 'crawler', 'runner'];
/** n more, from around the gate: whoever still lives within 300 m first, then such as nobody has seen before */
function group(n) {
 n = min(n, GW.all - GW.sent);
 if (n < 1) return 0;
 const q = {x: wall.x, z: wall.gz + 10},
  L = G.bunch.take(n, q, desert, CALLS);
 let near = L.length;
 while (L.length < n) {
  const s = G.bunch.spot(q, desert);
  if (!s) break;
  L.push(s);
 }
 L.forEach((s, i) => {
  const g = spot(),
   k = KIND[(GW.sent + i) % KIND.length];
  spawn(k, s.x, s.z, atan2(-(g.x - s.x), -(g.z - s.z)), 'hunt', {
   goal: g,
   gt: 90,
   gate: 1,
   wait: rnd() * 1.4,
   ...(i < near ? {bunch: s.bunch} : {out: 'the gate'})
  });
 });
 GW.sent += L.length;
 GW.extra += L.length - near;
 if (L.length) {
  const s = L[0];
  rnd() < 0.5 ? S.scream(s.x, s.z, 0.9) : S.growl(s.x, s.z, 1.6);
 }
 return L.length;
}
const come = () => M.filter(m => m.gate && m.s !== 'dead' && m.s !== 'off');
/** the guards behind the plates shoot at whoever is nearest to the gate */
function guards(d, soft = 1) {
 if ((GW.g = (GW.g ?? 2) - d) > 0) return;
 GW.g = (1.25 + rnd() * 1.5) * soft;
 let b = null,
  bd = 52;
 for (const m of M)
  if (m.b && m.s === 'hunt') {
   const e = hypot(m.x - wall.x, m.z - wall.z - 4);
   if (e < bd) {
    bd = e;
    b = m;
   }
  }
 if (!b) return;
 const g = pick(wall.guns),
  y = (b.b.p?.[1]?.y ?? ground(b.x, b.z) + 1.1) + (rnd() - 0.5) * 0.2,
  l = hypot(b.x - g[0], b.z - g[2]) || 1,
  hit = rnd() < 0.8;
 muzzle(g[0], g[1], g[2], (b.x - g[0]) / l, (y - g[1]) / l, (b.z - g[2]) / l);
 tracer(g[0], g[1], g[2], b.x + (hit ? 0 : rnd() - 0.5), y, b.z + (hit ? 0 : 1.2));
 S.gun('rifle', g[0], g[2]);
 if (!hit) return;
 b.hp -= b.t === 'brute' ? 70 : 45;
 b.lit = 0.3;
 if (b.hp <= 0) GW.kills++;
}
// ---- the gate goes up and down, and nobody is under it ----
/** something as long as `half` to both sides stands in the gate: to which side is it nearer? 0: it is clear of it */
function under(o, half, z = o.z) {
 return abs(o.x - wall.x) < wall.w + 1.4 && abs(z - wall.gz) < half ? (z < wall.gz ? -1 : 1) : 0;
}
/** the truck is longer behind its middle than in front of it */
const truckIn = () => {
 const c = abs(cos(TR.yaw)),
  q = cos(TR.yaw) * ((TR.z0 + TR.z1) / 2);
 return under(TR.p, ((TR.z1 - TR.z0) / 2) * c + 1.4 * (1 - c) + 0.6, TR.p.z + q);
};
function setGate(up, d) {
 const was = GW.up;
 GW.up = up;
 wall.g.position.y = wall.y + up;
 wall.c.off = up >= FOOT;
 wall.ride.off = up < FOOT || up >= RIDE;
 if (abs(up - was) > 1e-4 && (GW.rat = (GW.rat ?? 0) - d) < 0) {
  GW.rat = 0.36;
  const [v, p] = ear(wall.x, wall.z, 0.05);
  S.noise(0.16, 420, 0.5 * v, p, 'bandpass', 180);
  S.noise(0.34, 120, 0.4 * v, p, 'lowpass', 70);
  if (rnd() < 0.3) S.metal(wall.x, wall.gz, 0.35);
 }
}
/** what stands in the way of the gate goes to the nearer side. True: it has to wait for a truck */
function clear(up, d, down) {
 let wait = false;
 if (!down) return false;
 if (up < RIDE + 0.12) {
  const e = truckIn();
  if (e && !TR.ghost) {
   wait = true;
   TR.asleep = false;
   TR.p.z += e * 2.6 * d;
   TR.v.set(0, TR.v.y, e * 2.6);
   if (W.st !== 'stow') winchStow();
  }
  for (const c of CARS) {
   const q = under(c.p, 2.9);
   if (!q) continue;
   wait = true;
   c.asleep = false;
   c.p.z += q * 2.6 * d;
   c.v.z = q * 2.6;
  }
 }
 if (up < FOOT + 0.35)
  for (const p of P)
   if (p.on && (p.mode === 'foot' || p.mode === 'down' || p.mode === 'rag')) {
    const e = under(p, 0.95);
    if (!e) continue;
    const z = e * 3.4 * d;
    p.z += z;
    if (p.mode !== 'foot') for (const q of p.body.p) q.z += z;
    if (up < FOOT) wait = true;
   }
 return wait;
}
// ---- the end ----
/** they were outside */
function lostOut(p) {
 p.menu = null;
 goDown(p);
 p.selfUp = undefined;
 p.bleed = 0;
 p.hp = 0;
 note(p, 'The light is out, and you are outside', 6);
}
/** a truck that stayed outside: they pull it in. It stands behind the gate, where nobody is and as few as possible look */
function towIn() {
 let best = null,
  b = 1e9;
 for (let i = 0; i < 18; i++) {
  const s = 351 + (i % 6) * 5,
   x = roadX(s) + [1.4, -2.4, 5][floor(i / 6)],
   z = -s;
  let c = i * 0.2;
  for (const p of live()) {
   const e = hypot(p.x - x, p.z - z);
   if (e < 6) c += 100;
   if (abs(wrap(atan2(p.x - x, p.z - z) - (p.wyaw ?? p.yaw))) < 1) c += 5;
  }
  for (const q of CARS) if (hypot(q.p.x - x, q.p.z - z) < 7) c += 60;
  near(z - 5, z + 5, w => {
   if (w.box ? w.x0 < x + 2 && w.x1 > x - 2 && w.z0 < z + 4.5 && w.z1 > z - 4.5 : hypot(w.x - x, max(0, abs(w.z - z) - 3.4)) < w.r + 1.5) c += 40;
  });
  if (c < b) ((b = c), (best = {x, z, yaw: 0.2}));
 }
 if (W.st !== 'stow') winchStow();
 resetTruck(-best.z, {keep: true, at: best});
 S.thud(best.x, best.z, 1);
}
function end() {
 const L = live(),
  inn = L.filter(p => north(p.z)),
  out = L.filter(p => !north(p.z));
 GW.last = {t: GW.t, in: inn.length, out: out.length, sent: GW.sent, all: GW.all, extra: GW.extra, kills: GW.kills};
 GW.light = null;
 S.metal(wall.x, wall.gz, 1.7);
 S.thud(wall.x, wall.gz, 1.6);
 if (out.length) {
  // nobody gets up again by themselves out there
  G.second = true;
  out.forEach(lostOut);
 }
 if (!inn.length) {
  GW.st = 'shut';
  say('The light is out. The gate is shut', 6);
  return;
 }
 GW.st = 'past';
 G.second = false;
 if (!TR.ghost && !north(TR.p.z)) towIn();
 // like a zone reached today, only that nobody comes back to life at once
 G.stage = max(G.stage, 1);
 const got = supply(1, P.filter(p => p.on).length, 0.6);
 save();
 G.clockAt = G.clock.t;
 // one quiet minute
 resetBeat(60);
 G.spawnT = max(G.spawnT, 60);
 G.raidT = max(G.raidT, 75);
 if (G.hunt) G.hunt.t = max(G.hunt.t || 0, 75);
 if (RA.chase) RA.chase.off = true;
 const names = ['', 'one', 'two', 'three', 'four'],
  on = P.filter(p => p.on).length;
 say(
  'You are through' +
   (on < 2
    ? ''
    : inn.length === on
      ? '. All ' + names[on] + ' made it'
      : '. ' +
        (inn.length === 1 ? 'Player ' + (inn[0].i + 1) : names[inn.length][0].toUpperCase() + names[inn.length].slice(1) + ' of ' + names[on]) +
        ' made it') +
   (got ? '. The guards left something for you in the truck' : ''),
  8
 );
}
/** those who were still coming have nobody left to come to */
function sweep() {
 for (const m of M) {
  if (m.s === 'dead' || m.s === 'off' || north(m.z) || -m.z < 200) continue;
  if (!live().some(p => hypot(p.x - m.x, p.z - m.z) < 9)) m.s = 'off';
 }
}
/** the light: up in two seconds and a half, then it hangs over the wall on its little parachute and sinks as the time runs out */
function light(d) {
 const l = GW.light,
  k = clamp(GW.t / 2.6, 0, 1),
  e = 1 - (1 - k) ** 3,
  r = clamp(1 - (GW.t - 2.6) / (GW.T - 2.6), 0, 1),
  x = wall.x + 5 * sin(GW.t * 0.21),
  // at first it hangs behind the wall, so that it is seen over it from the road. The wind takes it back to the sand in front of the gate
  z = wall.z + lerp(15, -45, r ** 0.7) + 3 * cos(GW.t * 0.17),
  g = ground(x, z);
 l.x = lerp(l.from[0], x, e);
 l.z = lerp(l.from[2], z, e);
 l.y = lerp(l.from[1], max(g, wall.y) + 0.3 + 66 * r ** 0.92, e);
 if (k < 1) l.y += sin(k * PI) * 34;
 l.r = r;
 // near its end it burns unevenly
 const low = GW.T - GW.t < 24 && !G.calm ? 0.72 + 0.28 * sin(GW.t * 31) * sin(GW.t * 7.3) : 1;
 l.k = min(1, GW.t / 1.6) * low;
 if (rnd() < 0.7)
  puff(l.x, l.y + 0.4, l.z, {vx: (rnd() - 0.5) * 0.5, vy: 1.1, vz: (rnd() - 0.5) * 0.5, s: 0.35, g: 1.5, l: 3.4, a: 0.2, r: 0.5, gn: 0.09, b: 0.07});
 puff(l.x, l.y, l.z, {vx: (rnd() - 0.5) * 2, vy: -1 - rnd() * 3, vz: (rnd() - 0.5) * 2, s: 0.07, g: 0, l: 0.7, glow: 5, r: 1, gn: 0.13, b: 0.06, gr: 5});
}
const mayCome = () => GW.st === 'run' && GW.T - GW.t > 28;
export function stepWall(d) {
 const L = live(),
  eye = L.length ? L.reduce((a, p) => min(a, hypot(p.x - wall.x, p.z - wall.z)), 1e9) : 1e9;
 stepWake(d, L);
 learn(L);
 // whoever leaves the game does not take it along
 for (const p of P) if (p.red && (!p.on || p.mode === 'dead')) G.dropRed(p);
 // the round is never gone for good
 if (GW.st === 'shut' && GW.item?.gone && !P.some(p => p.on && p.red)) lay(cabin.red[0], cabin.red[2], cabin.red[1]);
 if (GW.st === 'up' || GW.st === 'past') {
  if (GW.st === 'past') {
   // the last ones that slipped in, and quiet
   GW.after = (GW.after ?? 0) + d;
   if (GW.after < 14) guards(d, 0.7);
   if (GW.after > 1.5 && !GW.swept) ((GW.swept = true), sweep());
  }
  lamps(0);
  G.red = max(0, (G.red || 0) - d * 1.6);
  return;
 }
 if (GW.st === 'shut') {
  lamps(0);
  G.red = max(0, (G.red || 0) - d * 1.6);
  if (eye < 45) guards(d, 2.6);
  return;
 }
 GW.t += d;
 const left = GW.T - GW.t,
  n = L.length;
 light(d);
 // (when somebody has his hands full the beat goes on to the next thing by itself: not now)
 if (G.beat.w !== 'own' || G.beat.ph !== 'wave') G.beat.own(max(6, left));
 G.red = GW.light.k * smooth(560, 380, eye) * (0.7 + 0.3 * GW.light.r);
 // the six lamps are the clock for whoever does not look up: one goes out in every sixth of the time, and the horn blows
 const six = min(6, Math.ceil((left / GW.T) * 6 - 0.001));
 if (GW.t < 1.4) lamps(0);
 else if (GW.t < 3.2) lamps(floor((GW.t - 1.4) / 0.3) + 1);
 else {
  if (six !== GW.six) {
   if (GW.six !== undefined && six > 0) horn(0.8, 1.7);
   GW.six = six;
  }
  lamps(six, six < 2 && !G.calm ? 0.55 + 0.45 * Math.sign(sin(GW.t * 9)) : 1);
 }
 if (!GW.blew && GW.t > 1.5) {
  GW.blew = true;
  horn(1, 4);
 }
 if (left < 24 && (GW.hn = (GW.hn ?? 0) - d) < 0) {
  GW.hn = 1.5;
  horn(0.75, 1.7);
 }
 // who comes
 if (GW.sent < GW.all && mayCome() && (GW.next -= d) < 0) {
  const w = GW.all / 4,
   got = come().length < 7 + n * 1.6 ? group(3 + floor(rnd() * 2.4)) : 0;
  GW.next = got ? clamp((GW.T - 40) / w, 10, 38) * (0.85 + rnd() * 0.3) : 2.5;
 }
 // the last ones together
 if (!GW.end && GW.sent < GW.all && left < 32) ((GW.end = true), group(5));
 if (!GW.big && GW.t > GW.T / 2 && mayCome()) {
  const s = G.bunch.spot({x: wall.x, z: wall.gz + 10}, desert);
  if (s) {
   GW.big = spawn('brute', s.x, s.z, 0, 'hunt', {goal: {x: TR.p.x, z: TR.p.z}, gt: 80, gate: 1, out: 'the gate'});
   S.scream(s.x, s.z, 0.42);
   G.shake = max(G.shake, 0.3);
   say('Something huge heard the horn', 4);
  }
 }
 guards(d, 1 + n * 0.12);
 // the gate
 const down = left < 15.5 || GW.calm > 0,
  want = min(line(OPEN, GW.t), GW.calm > 0 ? max(0, 5.1 - (GW.t - GW.calm) * 0.75) : line(SHUT, left)),
  wait = clear(want, d, down),
  to = wait ? max(want, want < FOOT ? FOOT : RIDE + 0.02) : want;
 setGate(down ? (wait ? max(GW.up, 0) : min(GW.up, max(to, GW.up - 1.6 * d))) : to, d);
 if (wait) GW.late += d;
 // everybody who lives is in: they shut it at once
 if (!GW.calm && GW.t > 30 && n && L.every(p => -p.z > wall.s + 5) && (GW.in = (GW.in ?? 0) + d) > 2.5) {
  GW.calm = GW.t;
  say('"They are in! Down with it!"', 4);
 } else if (!L.every(p => -p.z > wall.s + 5)) GW.in = 0;
 if ((left <= 0 || GW.calm > 0) && GW.up <= 0.02) {
  setGate(0, d);
  return end();
 }
 // a truck stuck in the gate cannot keep it open for ever
 if (left < -6) {
  setGate(0, d);
  end();
 }
}
/** the ship wakes: in bunches, not all in one step */
function stepWake(d, L) {
 const w = GW.wake;
 if (!w || (w.t -= d) > 0) return;
 const ship = G.bunch.all.find(b => b.x === SHIP.x),
  q = L.find(p => p.red) || L[0];
 if (!ship || !q || hypot(q.x - SHIP.x, q.z + SHIP.s) > 190 || (w.n += 1) > 9) return void (GW.wake = null);
 const n = 3 + floor(rnd() * 2.6),
  A = M.filter(m => m.bunch === ship && m.s === 'idle')
   .sort((a, b) => hypot(a.x - q.x, a.z - q.z) - hypot(b.x - q.x, b.z - q.z))
   .slice(0, n);
 for (const m of A) {
  wake(m);
  Object.assign(m, {nap: 0, goal: {x: q.x, z: q.z}, gt: 40, wait: rnd() * 1.2});
 }
 let k = A.length;
 if (k < n && ship.home > 0)
  for (const s of G.bunch.take(n - k, q, undefined, 60).filter(s => s.bunch === ship)) {
   spawn('runner', s.x, s.z, atan2(-(q.x - s.x), -(q.z - s.z)), 'hunt', {goal: {x: q.x, z: q.z}, gt: 40, bunch: ship});
   k++;
  }
 w.got = (w.got || 0) + k;
 if (A[0]) S.scream(A[0].x, A[0].z, 0.8);
 if (!k) GW.wake = null;
 w.t = 7 + rnd() * 4;
}
/** what one understands by standing in front of it */
function learn(L) {
 if (GW.st !== 'shut') return;
 for (const p of L) {
  if (p.mode !== 'foot' && p.mode !== 'seat' && p.mode !== 'car') continue;
  const far = hypot(p.x - wall.x, p.z - wall.gz);
  if (far > 60 || north(p.z)) continue;
  if (far < 34 && !GW.know.wall) {
   GW.know.wall = true;
   say('"No red light, no gate!" somebody shouts from the wall', 6);
  }
  if (!GW.know.words && far > 30 && far < 52) GW.know.words = true;
  const m = wall.man;
  if (p.mode === 'foot' && m && hypot(p.x - m.x, p.z - m.z) < 2.3 && !(p.sawMan > G.t - 40)) {
   p.sawMan = G.t;
   GW.know.man = true;
   note(p, 'The flare gun in this hand is empty. Four white cases lie in the sand', 6);
  }
 }
}
/** the page "What we know": only what somebody has really seen, read or heard */
export const known = () => {
 const k = GW.know,
  o = [];
 if (G.read?.[G.redNote]) o.push('Something red opens the gate in the north. It is written on the back of a card with a red star.');
 if (k.wall) o.push('There is a wall across the road, from rock to rock. They only open for a red light.');
 if (k.man) o.push('White flares do not count. Somebody tried it four times and lies in front of the gate.');
 if (k.words) o.push('RED OR DEAD is painted on the road before the wall.');
 if (k.red)
  o.push(
   'The captain of the ship in the west kept one red round. ' +
    (P.some(p => p.on && p.red) ? 'We have it.' : GW.st === 'shut' ? 'It has to be fired where the lamp over the gate can be seen.' : 'We used it.')
  );
 if (GW.st === 'past') o.push('The gate is shut behind us. Nobody goes back.');
 return o;
};
/** a new trip, or the same one again from zone k */
export function resetWall(k) {
 Object.assign(GW, {
  st: k > 0 ? 'past' : 'shut',
  t: 0,
  up: 0,
  sent: 0,
  all: 0,
  extra: 0,
  big: null,
  light: null,
  wake: null,
  told: {},
  kills: 0,
  calm: 0,
  late: 0
 });
 for (const n of ['six', 'blew', 'hn', 'end', 'in', 'after', 'swept', 'g', 'lost']) delete GW[n];
 if (k > 0) GW.after = 99;
 G.red = 0;
 join();
 for (const p of P) p.red = false;
 if (!GW.item) {
  GW.item = addItem('red', cabin.red[0], cabin.red[2], {y: cabin.red[1]});
  GW.gun = addItem('gun', cabin.gun[0], cabin.gun[2], {y: cabin.gun[1], gid: 'flaregun', glv: 0});
  const g = gunCopy('flaregun', 1),
   [x, z] = wall.man.hand;
  g.rotation.set(0, 1.9, PI / 2);
  g.position.set(x, ground(x, z) + 0.04, z);
  scene.add(g);
  crew();
 }
 lay(cabin.red[0], cabin.red[2], cabin.red[1]);
 GW.gun.gone = false;
 GW.gun.g.visible = true;
 setGate(0, 0);
 lamps(0);
}
/** for tests that drive on: it stands open and nothing happens */
export function openWall() {
 GW.st = 'up';
 setGate(wall.up, 0);
}
// ---- the people on the wall ----
const CREW = [];
function crew() {
 for (let i = 0; i < 3; i++) {
  const b = makeBody('human', {tint: [1, 2, 0][i]});
  b.show(false);
  const g = gunCopy('rifle', 1);
  g.visible = false;
  scene.add(g);
  CREW.push({b, g, u: i * 3.1, on: false, yaw: 0});
 }
}
const hl = new V.Vector3(),
 hr = new V.Vector3();
/** in the red light their own lamps are only half as bright: it is the red one that counts now */
function dim() {
 const k = 1 - 0.55 * (G.red || 0) * (1 - G.clock.light);
 for (const l of wall.lights) {
  l.i0 ??= l.i;
  l.i = l.i0 * k;
 }
}
/** two walk up and down on the containers, one stands beside the lamps. Drawn only when somebody is near enough to see them */
export function drawWall(L, n, d) {
 const e0 = L.reduce((a, p) => (p.on ? min(a, hypot(p.x - wall.x, p.z - wall.z)) : a), 1e9),
  on = e0 < 150;
 CREW.forEach((c, i) => {
  if (c.on !== on) {
   c.on = on;
   c.b.show(on);
   c.g.visible = on;
  }
  if (!on) return;
  const w = wall.walk[i],
   run = GW.st === 'run';
  let x,
   y,
   z = w.z,
   spd = 0,
   yaw;
  if (w.a === w.b || run) {
   x = lerp(w.a, w.b, 0.3 + 0.4 * ((i * 0.37) % 1));
   yaw = PI + sin(n * 0.0004 + i * 2) * 0.7;
  } else {
   // to the end, look out, turn, and back
   const len = abs(w.b - w.a),
    t = (n / 1000 / (len / 1.05 + 5) + i * 0.4) % 2,
    q = t % 1,
    k = clamp((q * (len / 1.05 + 5)) / (len / 1.05), 0, 1),
    go = t < 1 ? 1 : -1;
   x = go > 0 ? lerp(w.a, w.b, k) : lerp(w.b, w.a, k);
   spd = k < 1 ? 1.05 : 0;
   yaw = k < 1 ? (go * (w.b - w.a) > 0 ? -PI / 2 : PI / 2) : PI + sin(n * 0.0007) * 0.5;
  }
  y = w.y(x);
  c.yaw += wrap(yaw - c.yaw) * min(1, d * 5);
  c.ph = (c.ph || 0) + spd * d * 3.4;
  const s = sin(c.yaw),
   k = cos(c.yaw),
   at = (v, a, b, f) => v.set(x + a * k - f * s, y + b, z - a * s - f * k),
   aim = run ? 1 : 0;
  at(hr, 0.16, 1.12 + aim * 0.26, 0.2);
  at(hl, -0.1, 1.2 + aim * 0.24, 0.46);
  c.b.anim({x, y, z, yaw: c.yaw, ph: c.ph, spd, crouch: 0, lean: 0.04, headPitch: -0.15, handL: hl, handR: hr});
  c.g.position.copy(hr).lerp(hl, 0.32);
  c.g.position.y += 0.03;
  c.g.rotation.set(run ? -0.24 : 0.12, c.yaw, 0, 'YXZ');
 });
 dim();
 drawLight();
}
/** the two lights that are seen from far away: the lamp over the gate, and the red one */
function drawLight() {
 const l = GW.light,
  a = FAR.two;
 if (!a) return;
 const p = a.geometry.attributes.position,
  t = a.geometry.attributes.tint,
  b = a.geometry.attributes.big;
 p.setXYZ(0, wall.eye.x, wall.eye.y, wall.eye.z);
 const day = 1 - 0.9 * G.clock.light;
 t.setXYZ(0, 2.6 * day, 2.1 * day, 1.4 * day);
 b.setX(0, 13);
 if (l) {
  p.setXYZ(1, l.x, l.y, l.z);
  const k = l.k * (G.calm ? 1 : 0.92 + 0.08 * Math.random());
  t.setXYZ(1, 7 * k, 0.8 * k, 0.42 * k);
  b.setX(1, 26);
 } else t.setXYZ(1, 0, 0, 0);
 p.needsUpdate = t.needsUpdate = b.needsUpdate = true;
}
