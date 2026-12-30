// What is seen or heard in the quiet between two fights. beat.js says when, this file says what.
// It is always the same one: a road worker in a jacket that throws your light back at you. He was at the gate of the yard, he knows where you are,
// and he follows you all night. He is real: he can be shot, the mirrors, the radio and the meter know him, and a shot makes him come for you.
// Put him down and look away, and he does not lie there any more. The third time he stays down.
import {G, V, sin, cos, min, max, abs, sign, hypot, atan2, wrap, rnd, pick, ease, clamp, lerp, smooth, PI} from './core.js';
import {YZ, roadX, rside, aside, inside, los, collide, near} from './world.js';
import {TR, SEATS} from './truck.js';
import {CARS} from './cars.js';
import {S} from './sound.js';
import {rumble} from './input.js';
import {live} from './players.js';
import {spawn, moveTo, watched, poseM, letGo, knockM, TY} from './monsters.js';

/** how often he gets up again */
const LIVES = 3;
/** n: how often he was put down, m: where he is now, next: not before this time, met: how often he was seen */
export const FOL = (G.fol = {n: 0, m: null, next: 0, met: 0, t: 0, hp: 0});
const v = new V.Vector3(),
 hL = new V.Vector3(),
 hR = new V.Vector3();
/** the last kinds, and when each was there last */
const last = [],
 at = {};
let now = null;
/** from how far away nobody can see a body appear */
const FAR = () => min(43, (G.vis || 60) * 0.92);
/** what they ride in: the truck, or the car of whoever drives one */
const ride = () => {
 const L = live(),
  p = L.find(q => q.mode === 'car' && q.car);
 return p && !L.some(q => q.mode === 'seat') ? p.car : TR;
};
const dirT = () => ((ride().spd || 0) < -1 ? -1 : 1);
/** is it on the road at all? */
const road = () => aside(ride().p) < 16;
/** e metres in front of the truck, d metres to the side of the middle of the road. Out in the open land: of the way it drives */
const ahead = (e, d = 0) => {
 const r = ride();
 if (!road()) {
  const a = r.yaw ?? 0,
   k = e * dirT(),
   z = r.p.z - cos(a) * k - sin(a) * d;
  return {x: r.p.x - sin(a) * k + cos(a) * d, z, s: -z};
 }
 const s = -r.p.z + e * dirT();
 return {x: roadX(s) + d, z: -s, s};
};
const free = (x, z, r = 0.5) => {
 if (inside(x, z)) return false;
 const q = {x, z};
 collide(q, r);
 return hypot(q.x - x, q.z - z) < 0.05;
};
/** nothing to run into for e metres, and the road goes straight */
const open = (e, L) => {
 if (!road()) return true;
 const s = -TR.p.z,
  a = roadX(s + e / 2) - roadX(s),
  b = roadX(s + e) - roadX(s + e / 2);
 if (abs(b - a) > 2.4) return false;
 // nobody of you, and no car, in the way
 if ([...L.filter(p => p.mode === 'foot'), ...CARS.map(c => c.p)].some(q => -q.z > s && -q.z < s + e && abs(q.x - roadX(-q.z)) < 4)) return false;
 let ok = true;
 near(-s - e, -s - 4, w => {
  if (w.x1 !== undefined && w.x0 < roadX(s + e / 2) + 2.6 && w.x1 > roadX(s + e / 2) - 2.6) ok = false;
 });
 return ok;
};
const look = (x, z, o) => atan2(-(o.x - x), -(o.z - z));
/** he appears. After the third time somebody else has to do it */
function him(k, x, z, yaw, o) {
 const mine = FOL.n < LIVES && !FOL.m,
  // his three lives are outside the numbers. Who comes after him is one of those who live here, as long as there are any
  from = !mine && G.bunch.one(x, z),
  m = spawn('runner', x, z, yaw, 'spook', {...o, sk: k, st: 0, fol: mine, am: 1, ...(from ? {bunch: from} : {out: 'the one who follows you'})});
 if (mine) {
  FOL.m = m;
  FOL.met++;
  m.hp = FOL.hp > 0 ? FOL.hp : TY.runner.hp * 2.6;
 }
 return m;
}
const start = (k, ...m) => {
 now = {k, t: 0, m};
 last.unshift(k);
 last.length = min(last.length, 2);
 at[k] = G.t;
 return true;
};
const fear = (L, k, ms = 200) => {
 for (const p of L) ((p.sc = max(p.sc || 0, k)), rumble(p, ms, min(1, k + 0.2)));
};
/** the head turns to p and stays on them, the rest of him does not move */
function stare(m, p, d, k = 5) {
 m.stare = lerp(m.stare || 0, 1, ease(k, d));
 if (p) m.hdy = lerp(m.hdy || 0, clamp(wrap(look(m.x, m.z, p) - m.yaw), -1.5, 1.5), ease(k, d));
}
function hunt(m, gt, L) {
 m.s = 'hunt';
 m.stare = 0;
 m.gt = gt;
 m.wait = 0;
 m.goal = {x: TR.p.x, z: TR.p.z};
 S.scream(m.x, m.z, 1);
 if (L) fear(L, 0.6, 260);
}
/** is he in anybody's picture? (watched() in monsters.js asks who notices him: that is narrower, and on foot it needs the torch) */
const seen = m =>
 live().some(p => {
  p.cam.getWorldPosition(hL);
  p.cam.getWorldDirection(hR);
  const e = hypot(m.x - hL.x, m.z - hL.z),
   half = Math.atan(Math.tan((p.cam.fov * PI) / 360) * p.cam.aspect) + 0.15;
  if (e > 70 || (e > 2 && abs(wrap(atan2(hL.x - m.x, hL.z - m.z) - atan2(-hR.x, -hR.z))) > half)) return false;
  // his middle or one of his shoulders: a trunk in front of half of him does not hide him
  const sx = ((m.z - hL.z) / (e || 1)) * 0.35,
   sz = ((hL.x - m.x) / (e || 1)) * 0.35;
  return [0, 1, -1].some(k => los(hL.x, hL.z, m.x + sx * k, m.z + sz * k));
 });
/** he goes. As long as somebody looks he runs, and as soon as nobody does he is gone. side: which way */
function leave(m, d, side = m.lr || 1) {
 if (!seen(m)) return letGo(m, true);
 m.stare = 0;
 m.jaw = 0.4;
 const e = nearest(m),
  z = e ? sign(m.z - e.z) || 1 : 1;
 if (!m.to || hypot(m.to.x - m.x, m.to.z - m.z) < 1.5) m.to = {x: m.x + side * 15, z: m.z + z * 9};
 moveTo(m, m.to, 8, d);
}
const nearest = m => live().reduce((a, p) => (!a || hypot(p.x - m.x, p.z - m.z) < hypot(a.x - m.x, a.z - m.z) ? p : a), null);
const front = p => (p.mode === 'seat' && p.seat < 2) || p.mode === 'car';
const alone = (p, L) => L.length < 2 || L.every(q => q === p || hypot(q.x - p.x, q.z - p.z) > 9);

/** can: does it fit now. go: put him there. step: what he does. jump: only when sudden scares are switched on */
export const SPOOKS = {
 // sprints across the road, right in front of the light
 cross: {
  can: (L, sp) => sp > 4 && road(),
  go() {
   const sd = rnd() < 0.5 ? -1 : 1,
    sp = abs(ride().spd),
    // he starts where nobody sees him yet and is in the middle of the road when you are about 17 m away
    side = clamp((25 * 8.2) / sp, 15, 27),
    e = min(17 + (sp * side) / 8.2, FAR() + 6);
   for (let i = 0; i < 6; i++) {
    const a = ahead(e + i * 0.7, (i % 2 ? -sd : sd) * side),
     b = ahead(e + 5, (i % 2 ? sd : -sd) * 24),
     c = ahead(e + 2, 0);
    if (!free(a.x, a.z) || !los(a.x, a.z, c.x, c.z)) continue;
    return start('cross', him('cross', a.x, a.z, look(a.x, a.z, b), {goal: {x: b.x, z: b.z}}));
   }
  },
  step(m, d) {
   if (!m.cried && m.st > 0.9) ((m.cried = 1), S.growl(m.x, m.z, 1.3), S.step(m.x, m.z, 'dirt', 2.4));
   m.jaw = 0.7;
   if (m.far || moveTo(m, m.goal, 8.2, d) < 1.5 || m.st > 9) ((m.far = 1), leave(m, d));
  }
 },
 // stands beside the road and only turns his head after you. Every second time he starts to run when you have passed him
 watch: {
  can: (L, sp) => sp > 3 && road(),
  go() {
   const sd = rnd() < 0.5 ? -1 : 1;
   for (let i = 0; i < 8; i++) {
    const q = ahead(FAR() + 6 + rnd() * 9),
     x = rside(q.s, (i % 2 ? -sd : sd) * (4.3 + rnd() * 1.3));
    if (!free(x, q.z) || !los(ride().p.x, ride().p.z, x, q.z)) continue;
    return start('watch', him('watch', x, q.z, look(x, q.z, TR.p), {bad: rnd() < 0.5}));
   }
  },
  step(m, d, p, nd) {
   const past = (m.z - ride().p.z) * dirT();
   m.jaw = lerp(m.jaw, past > 0 ? 0.6 : 0.06, ease(3, d));
   stare(m, p, d);
   if (m.bad && past > 6) {
    hunt(m, 7, live());
    // as fast as you drive, for a few seconds and only while you drive
    fast = {m, t: 8, Y: m.Y};
    m.Y = {...TY.runner, v: clamp(abs(ride().spd) * 0.86, 6, 10.5)};
   } else if (nd > 74 || past > 14 || m.st > 40) leave(m, d);
  }
 },
 // stands in the middle of the road. Then he comes
 block: {
  can: (L, sp) => sp > 3 && road(),
  go() {
   for (let i = 0; i < 6; i++) {
    const q = ahead(FAR() + 3 + i * 1.5, (rnd() - 0.5) * 1.6);
    if (!free(q.x, q.z) || !los(ride().p.x, ride().p.z, q.x, q.z)) continue;
    return start('block', him('block', q.x, q.z, look(q.x, q.z, TR.p)));
   }
  },
  step(m, d, p, nd) {
   stare(m, p, d);
   m.jaw = 0.05;
   // (at the open gate of the yard he waits until you are outside)
   if (G.yard ? p && p.z < YZ - 1 && nd < 23 : nd < 23 || m.st > 9) hunt(m, 14, live());
   else if (nd > 74) leave(m, d);
  }
 },
 // the headlights die for a moment. When they come back he stands in front of you
 lights: {
  jump: 1,
  can: (L, sp) => sp < 14 && TR.on && TR.batt > 20 && L.some(front) && !TR.flick && open(34, L),
  go: () => start('lights'),
  tick(w, d, L) {
   TR.flick = w.t < 1.1 ? 1 : w.t < 2.5 ? 2 : 0;
   if (w.t > 1.1 && !w.dark) ((w.dark = 1), S.noise(0.05, 3000, 0.5, 0, 'highpass'), S.tone(90, 40, 0.5, 0.3, 0, 'sine'));
   if (w.t > 1.5 && !w.put) {
    w.put = 1;
    const q = ahead(clamp(abs(TR.spd) * 2.3 + 6.5, 8, 34), (rnd() - 0.5) * 1.4);
    if (!free(q.x, q.z)) return true;
    w.m.push(him('lights', q.x, q.z, look(q.x, q.z, TR.p), {lr: rnd() < 0.5 ? -1 : 1}));
   }
   if (w.t > 2.5 && !w.lit) {
    w.lit = 1;
    const m = w.m[0];
    if (m) (S.scream(m.x, m.z, 1.1), S.jump(0.8), fear(L, 0.9, 420));
   }
   return w.t > 2.6 && !w.m.some(m => m.s === 'spook');
  },
  step(m, d, p) {
   if (m.st < 1.9 && hypot(m.x - TR.p.x, m.z - TR.p.z) > 7) {
    m.jaw = now?.lit ? 1 : 0.1;
    stare(m, p, d, 20);
   } else leave(m, d);
  }
 },
 // you stand still. He comes out of the dark, up on the bonnet, and has both hands on the glass in front of your face
 glass: {
  jump: 1,
  can: (L, sp) =>
   sp < 0.6 &&
   !TR.ghost &&
   TR.parts.glass > 0 &&
   TR.parts.bonnet > 0 &&
   !(TR.hoodT > 0) &&
   L.some(p => p.mode === 'seat' && p.seat < 2) &&
   !L.some(p => p.mode === 'foot' && TR.toLocal(v.set(p.x, TR.p.y, p.z), v).z < 0 && v.length() < 14),
  go(L) {
   const p = pick(L.filter(q => q.mode === 'seat' && q.seat < 2)),
    sd = p.seat ? 1 : -1;
   for (let i = 0; i < 8; i++) {
    const e = i % 2 ? -sd : sd;
    TR.toWorld(v.set(e * (9 + rnd() * 5), 0, 2 + rnd() * 8), v);
    if (!free(v.x, v.z)) continue;
    return start('glass', him('glass', v.x, v.z, TR.yaw, {seat: p.seat, lr: e}));
   }
  },
  step(m, d) {
   const p = live().find(q => q.mode === 'seat' && q.seat === m.seat),
    x = SEATS[m.seat].x * 0.8;
   if (!m.onto) {
    if (m.gone_) return leave(m, d);
    if (abs(TR.spd) > 2 || !p || m.st > 9) return void (m.gone_ = m.st);
    // round the corner of the bumper, then up
    const l = TR.toLocal(v.set(m.x, TR.p.y, m.z), v),
     to = l.z > -4.4 && abs(l.x) < 2.2 + abs(m.lr) ? TR.toWorld(hL.set(m.lr * 2.6, 0, -5.4), hL) : TR.toWorld(hL.set(x + m.lr * 0.5, 0, -4.9), hL);
    m.jaw = 0.5;
    if (moveTo(m, to, 7.2, d) < 0.7 && l.z < -4.1 && abs(l.x) < 2) {
     m.onto = m.st;
     // he takes off from where he stands
     TR.toLocal(v.set(m.x, TR.p.y, m.z), v);
     m.from = [v.x, v.z];
     S.thud(m.x, m.z, 1.1);
    }
    return;
   }
   const u = m.st - m.onto;
   TR.toWorld(v.set(lerp(m.from[0], x, smooth(0, 0.4, u)), 0, lerp(m.from[1], -1.9, smooth(0, 0.5, u))), v);
   m.x = v.x;
   m.z = v.z;
   m.yaw = TR.yaw + PI;
   if (u > 0.42 && !m.hit) {
    m.hit = 1;
    S.metal(m.x, m.z, 1.2);
    S.thud(m.x, m.z, 1.6);
    S.jump(0.75);
    G.shake = max(G.shake, 0.35);
    if (p) fear([p], 1, 420);
    fear(
     live().filter(q => q !== p && q.mode === 'seat'),
     0.55,
     200
    );
   }
   if (u > 1.1 && !m.cried) ((m.cried = 1), S.scream(m.x, m.z, 0.9));
   // drive off and he falls down
   if (abs(TR.spd) > 3) {
    m.onto = 0;
    m.gone_ = m.st;
    knockM(m, TR.v.x * 0.4 + rnd() - 0.5, 1.5, TR.v.z * 0.4, 1.2);
    return;
   }
   // and off again, over the wing. He is not done with you
   if (u > 2.7) {
    m.onto = 0;
    m.gone_ = m.st;
    TR.toWorld(v.set(m.lr * 2.4, 0, -0.6), v).sub(TR.p);
    knockM(m, v.x, 1.6, v.z, 1.1);
   }
  },
  pose(m) {
   if (!m.onto) return false;
   const u = m.st - m.onto,
    x = lerp(m.from[0], SEATS[m.seat].x * 0.8, smooth(0, 0.4, u)),
    on = u > 0.42;
   m.b.anim({
    x,
    y: lerp(0.7, 1.57, smooth(0, 0.35, u)),
    z: lerp(m.from[1] + 0.3, -1.78, smooth(0, 0.5, u)),
    yaw: PI,
    crawl: true,
    palm: true,
    spd: on ? 0 : 3,
    ph: u * 13,
    headPitch: 0.25,
    headRoll: 0.5 * smooth(0.9, 1.5, u),
    jaw: 0.25 + 0.75 * smooth(1, 1.3, u),
    mat: TR.g.matrixWorld,
    handL: on ? hL.set(x + 0.27, 1.98, -1.27) : null,
    handR: on ? hR.set(x - 0.25, 2.07, -1.25) : null
   });
   return true;
  }
 },
 // on foot: he stands at the end of your light and looks at you. Look back, or go there, and he turns and is gone
 edge: {
  can: L => L.some(p => p.mode === 'foot' && !inside(p.x, p.z) && !p.gr),
  go(L) {
   const p = pick(L.filter(q => q.mode === 'foot' && !inside(q.x, q.z) && !q.gr));
   for (let i = 0; i < 16; i++) {
    const a = p.wyaw + (rnd() < 0.5 ? -1 : 1) * (0.75 + rnd() * 0.9),
     e = 19 + rnd() * 9,
     x = p.x - sin(a) * e,
     z = p.z - cos(a) * e,
     o = {x, z};
    if (!free(x, z) || !los(p.x, p.z, x, z) || watched(o) || L.some(q => hypot(q.x - x, q.z - z) < 16)) continue;
    const m = him('edge', x, z, look(x, z, p), {who: p.i, eye: 0});
    S.step(x, z, 'dirt', 3);
    return start('edge', m);
   }
  },
  step(m, d, p, nd) {
   if (m.gone_) return leave(m, d);
   stare(m, p, d);
   // somebody has him in the middle of the picture: he lets you look for a moment
   const seen = live().some(
    q => q.mode === 'foot' && hypot(q.x - m.x, q.z - m.z) < 34 && abs(wrap(look(q.x, q.z, m) - q.wyaw)) < 0.3 && los(q.x, q.z, m.x, m.z)
   );
   if (seen && !m.eye) (S.omen(1.2), p && fear([p], 0.5, 160));
   if (seen) m.eye += d;
   m.jaw = 0.05 + 0.5 * smooth(0.7, 1.3, m.eye);
   if (m.eye > 1.5 || nd < 12 || (m.eye > 0 && m.st > 16)) {
    m.gone_ = m.st;
    m.lr = rnd() < 0.5 ? -1 : 1;
    if (p) {
     // away from whoever looks, not across their feet
     const a = look(p.x, p.z, m) + m.lr * 0.5;
     m.to = {x: m.x - sin(a) * 24, z: m.z - cos(a) * 24};
    }
    S.growl(m.x, m.z, 1.4);
   } else if (nd > 50 || m.st > 28) leave(m, d);
  }
 },
 // on foot, alone, in the dark: somebody walks round you, always where you do not look. Only steps. Look there and it is quiet. Then he is right behind you
 round: {
  can: L => G.clock.light < 0.3 && L.some(p => p.mode === 'foot' && !p.gr && alone(p, L)),
  go(L) {
   const p = pick(L.filter(q => q.mode === 'foot' && !q.gr && alone(q, L)));
   start('round');
   return Object.assign(now, {p, a: p.wyaw + PI + rnd() - 0.5, r: 12, sd: rnd() < 0.5 ? -1 : 1, st: 0, n: 0, q: 0});
  },
  tick(w, d) {
   const p = w.p,
    // the side he is on, and whether somebody looks there
    at = r => [p.x - sin(w.a) * r, p.z - cos(w.a) * r];
   if (!p.on || p.mode !== 'foot' || p.gr) return true;
   if (w.q > 0) {
    w.q += d;
    if (w.q < w.len) return false;
    w.a = p.wyaw + PI;
    const [x, z] = at(1.6);
    // (when he is dead for good it is somebody else)
    FOL.n < LIVES ? S.radio(x, z, 2) : S.growl(x, z, 1.5);
    S.step(x, z, 'dirt', 2.4);
    fear([p], 0.55, 240);
    return true;
   }
   w.a += w.sd * d * 0.42;
   w.r = max(7, w.r - d * 0.45);
   if ((w.st -= d) < 0) {
    w.st = 0.46 + rnd() * 0.1;
    S.step(...at(w.r), 'dirt', 2.6);
    w.n++;
   }
   if ((w.n > 4 && abs(wrap(w.a - p.wyaw)) < 0.7) || w.n > 24) Object.assign(w, {q: 0.01, len: 1.7 + rnd() * 1.6});
   return false;
  }
 }
};
/** he stands at this place in the road, right now (outside the gate of the yard) */
export function inRoad(x, z) {
 const m = him('block', x, z, look(x, z, {x, z: z + 1}));
 start('block', m);
 return m;
}
/** he was left alone until now: a bang near him, a hit */
G.wakeSpook = m => {
 if (m.s !== 'spook') return;
 m.onto = 0;
 hunt(m, 12);
 m.wait = 0.3 + rnd() * 0.3;
};
/** one that fits, never one of the last two, and none twice in two minutes: only when nothing else fits, after 80 seconds. k: this one and no other */
export function spook(L, k) {
 if (now || (G.t < FOL.next && !k)) return false;
 const sp = abs(ride().spd || 0),
  fit = Object.keys(SPOOKS).filter(
   q => (k ? q === k : q !== 'block' && !(G.t - at[q] < 80)) && !(SPOOKS[q].jump && G.opt?.scare === 0) && SPOOKS[q].can(L, sp)
  ),
  rare = fit.filter(q => k || (!last.includes(q) && !(G.t - at[q] < 120))),
  a = rare.length ? rare : fit;
 while (a.length) {
  const q = a.splice((rnd() * a.length) | 0, 1)[0];
  if (SPOOKS[q].go(L)) {
   FOL.next = G.t + 20;
   return q;
  }
 }
 return false;
}
/** it is over: lights on, and he goes as soon as nobody looks */
export function spookOff() {
 if (now?.k === 'lights') TR.flick = false;
 if (now) for (const m of now.m) if (m.s === 'spook' && !m.onto) m.bye = 1;
 now = null;
}
export const spookNow = () => now?.k;
/** whoever runs faster than he should: until when, and what he was like before */
let fast = null;
/** every step */
export function stepSpooks(d) {
 if (fast && ((fast.t -= d) < 0 || fast.m.s !== 'hunt' || nearest(fast.m)?.mode === 'foot')) ((fast.m.Y = fast.Y), (fast = null));
 if (now) {
  now.t += d;
  // no body free for him, although he is near: then not this time
  for (const m of now.m) {
   const p = nearest(m);
   m.nob = m.s === 'spook' && !m.b && p && hypot(m.x - p.x, m.z - p.z) < 34 ? (m.nob || 0) + d : 0;
   if (m.nob > 0.5) letGo(m, true);
  }
  const K = SPOOKS[now.k];
  if ((K.tick ? K.tick(now, d, live()) : !now.m.some(m => m.s === 'spook')) || now.t > 45) spookOff();
 }
 // where is he? Down, and nobody looks: then he does not lie there any more
 const m = FOL.m;
 if (!m) return;
 // his radio still talks. Before you see him, and when he is behind you
 if (m.b && m.s !== 'dead' && m.s !== 'off' && (FOL.rad = (FOL.rad ?? 0.5) - d) < 0) {
  FOL.rad = m.s === 'hunt' ? 2.2 + rnd() * 2 : 3 + rnd() * 3;
  S.radio(m.x, m.z, 2.4);
 }
 if (m.s === 'off') {
  FOL.m = null;
  // he lay dead and you drove away: that was one of his lives too
  if (FOL.t > 0) Object.assign(FOL, {n: FOL.n + 1, t: 0, hp: 0, next: G.t + 50});
 } else if (m.s === 'dead') {
  FOL.t += d;
  const e = min(99, ...live().map(p => hypot(p.x - m.x, p.z - m.z)));
  if (FOL.t > 3.5 && FOL.n + 1 < LIVES && e > 5 && !seen(m)) {
   letGo(m, true);
   m.fol = false;
   FOL.m = null;
   FOL.hp = 0;
   if (e < 26) {
    G.say?.('It is not lying there any more', 5);
    S.radio(m.x, m.z, 2);
   }
  }
  if (FOL.t < 3.5) return;
  if (!FOL.m || FOL.n + 1 >= LIVES) {
   if (FOL.m && e < 30) {
    G.say?.('This time it stays down', 5);
    S.radio(m.x, m.z, 1.6);
   }
   FOL.n++;
   FOL.t = 0;
   FOL.m = null;
   FOL.next = G.t + 50;
  }
 } else {
  FOL.t = 0;
  FOL.hp = m.hp;
 }
}
/** one step of him. monsters.js calls it for the state 'spook' */
G.stepSpook = (m, d, p, nd) => {
 const K = SPOOKS[m.sk];
 m.st += d;
 if (!K) return letGo(m, true);
 if (m.bye) leave(m, d);
 else K.step(m, d, p, nd);
 if (m.s === 'spook' && m.b && !K.pose?.(m)) poseM(m, d);
};
/** a new trip: what was seen before counts no longer */
export function resetSpooks() {
 spookOff();
 last.length = 0;
 fast = null;
 for (const k in at) delete at[k];
 Object.assign(FOL, {n: 0, m: null, next: 0, met: 0, t: 0, hp: 0});
}
