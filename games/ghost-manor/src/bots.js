// Bots. A hunter bot only gets what a player could see or hear: `hear` is called for noises that reach it, `sees` asks for
// a shimmer, a green body, a shadow in the light or a gun in the air. It never reads where a hidden hider is.
import {T, R, world, Q, levers, switches, lampAt, rayWall, now} from './world.js';
import {CFG, GUNS} from './config.js';
import {W, D, SPAWN, ROOMS, roomAt} from './mapdata.js';
import {G, shove, eye, shoot, reload, hold, hiders, hunters, fuse, flip, switchNear} from './game.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), C = 2, NX = W, NZ = D, N = NX * NZ, rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[(Math.random() * l.length) | 0];
let floor, spots;
/** where one can stand: a net of 2 by 2 studs with the height of the floor */
export const makeNet = () => {
 floor = new Float32Array(N).fill(-1); const ray = new R.Ray({x: 0, y: 9.4, z: 0}, {x: 0, y: -1, z: 0}), cap = new R.Capsule(1.6, 1.05), q = {x: 0, y: 0, z: 0, w: 1};
 for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
  const x = -W + i * C + 1, z = -D + k * C + 1; ray.origin = {x, y: 9.4, z}; const h = world.castRay(ray, 12, true, undefined, Q.solid); if (!h) continue;
  const y = 9.4 - h.timeOfImpact; if (y > 6.5) continue;
  if (!world.intersectionWithShape({x, y: y + 3.4, z}, q, cap, undefined, Q.solid)) floor[k * NX + i] = Math.max(0, y);
 }
 // only what can be reached from the hall
 const ok = new Uint8Array(N), s = [cell(SPAWN.Hunter[0][0], SPAWN.Hunter[0][2])]; ok[s[0]] = 1; while (s.length) { const c = s.pop(); for (const n of near(c)) if (!ok[n]) { ok[n] = 1; s.push(n); } }
 for (let i = 0; i < N; i++) if (!ok[i]) floor[i] = -1;
 spots = [...floor.keys()].filter(i => floor[i] >= 0);
};
const cell = (x, z) => Math.max(0, Math.min(NZ - 1, Math.floor((z + D) / C))) * NX + Math.max(0, Math.min(NX - 1, Math.floor((x + W) / C)));
const mid = c => V(-W + (c % NX) * C + 1, floor[c], -D + ((c / NX) | 0) * C + 1);
const free = (c, n) => floor[n] >= 0 && Math.abs(floor[n] - floor[c]) < 1.45;
const near = c => { const x = c % NX, z = (c / NX) | 0, o = []; const E = x < NX - 1 && free(c, c + 1), w = x > 0 && free(c, c - 1), S = z < NZ - 1 && free(c, c + NX), n = z > 0 && free(c, c - NX); if (E) o.push(c + 1); if (w) o.push(c - 1); if (S) o.push(c + NX); if (n) o.push(c - NX); if (E && S && free(c, c + NX + 1)) o.push(c + NX + 1); if (E && n && free(c, c - NX + 1)) o.push(c - NX + 1); if (w && S && free(c, c + NX - 1)) o.push(c + NX - 1); if (w && n && free(c, c - NX - 1)) o.push(c - NX - 1); return o; };
/** what is wrong with this house: places nobody can get to. Empty: a good one */
/** any place on the floor where one can stand */
export const somewhere = () => { if (!spots) makeNet(); return mid(pick(spots)); };
export const wrong = () => {
 const at = (x, z, y = 0) => { const c = cell(x, z); return [c, c + 1, c - 1, c + NX, c - NX].some(n => floor[n] >= 0 && Math.abs(floor[n] - y) < 1.5); }, o = [];
 for (const l of levers) if (!at(l.stand.x, l.stand.z, l.stand.y)) o.push('lever ' + l.n);
 for (const k in SPAWN) { if (SPAWN[k].length < 8) o.push('too few places for ' + k); for (const p of SPAWN[k]) if (!at(p[0], p[2], p[1])) o.push(k + ' ' + p); }
 for (const [n, [x0, z0, x1, z1]] of Object.entries(ROOMS)) { const l = spots.filter(c => { const p = mid(c); return p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1; }).length; if (l * 4 < (x1 - x0) * (z1 - z0) * 0.3) o.push('narrow ' + n); }
 if (levers.length !== 5) o.push('levers'); return o;
};
const snap = p => { let b = cell(p.x, p.z); if (floor[b] >= 0) return b; let best = 1e9; for (const s of spots) { const m = Math.hypot((s % NX) * C - W + 1 - p.x, ((s / NX) | 0) * C - D + 1 - p.z) + Math.abs(floor[s] - (p.y || 0)) * 2; if (m < best) { best = m; b = s; } } return b; };
export const path = (a, b) => {
 const s = snap(a), e = snap(b), g = new Map([[s, 0]]), from = new Map(), open = [[0, s]], ex = e % NX, ez = (e / NX) | 0; let n = 0;
 while (open.length && n++ < 4000) {
  let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
  const [, c] = open.splice(m, 1)[0]; if (c === e) { const o = [mid(c)]; let k = c; while (from.has(k)) o.push(mid((k = from.get(k)))); return o.reverse(); }
  for (const k of near(c)) { const w = g.get(c) + (k - c === 1 || k - c === -1 || Math.abs(k - c) === NX ? 1 : 1.42) + (near(k).length < 8 ? 0.5 : 0); if (w < (g.get(k) ?? 1e9)) { g.set(k, w); from.set(k, c); open.push([w + Math.hypot((k % NX) - ex, ((k / NX) | 0) - ez), k]); } }
 }
 return [];
};
export const newBrain = () => ({way: [], next: 0, heard: null, sus: null, wait: rnd(0, 1.5), aim: 0, seen: 0, mood: rnd(0, 1), stuck: 0, last: V(), side: 0, plan: ''});
export const hear = (a, p, range, kind) => {
 const d = eye(a).distanceTo(p); if (d > range * (rayWall(eye(a), p) ? 0.72 : 1)) return;
 const err = d * 0.13 + 0.6; a.brain.fresh = {p: V(p.x + rnd(-err, err), p.y, p.z + rnd(-err, err)), t: now, d, kind};
};
const turn = (a, x, z, y, f = 0.12) => { const w = Math.atan2(-(x - a.p1.x), -(z - a.p1.z)); let d = w - a.look; d = Math.atan2(Math.sin(d), Math.cos(d)); a.look += Math.max(-0.16, Math.min(0.16, d * f)); const e = eye(a), p = Math.atan2(y - e.y, Math.hypot(x - e.x, z - e.z)); a.pitch += (p - a.pitch) * f; return Math.abs(d); };
/** a shadow on the wall: the first time the bot goes to look, a second one soon after makes it sure */
const glimpse = (h, a, d) => { const b = h.brain; if (b.of === a && now - b.glT < 5) b.sure = now + 0.9; else { const r = d * 0.12 + 1; b.fresh = {p: V(a.p1.x + rnd(-r, r), a.p1.y, a.p1.z + rnd(-r, r)), t: now, d, kind: 'shadow'}; } b.of = a; b.glT = now; };
/** how clearly a hunter sees a hider now, from 0 to 1. The faint see-through body is only noticed from near */
const sees = (h, a) => {
 const e = eye(h), p = V(a.p1.x, a.p1.y + a.h * 0.6, a.p1.z), d = e.distanceTo(p); let s = 0;
 const armed = a.gun && G.phase === 'final';
 if (a.team === 'Hunter' || now < a.green || (a.pull > 0 && d < 60) || now - a.shotT < 0.7) s = 1; else if (armed) s = d < 55 ? 0.6 : 0.2; else { s = Math.max(a.vis * Math.max(0, 1 - d / Math.max(0.01, CFG.ShimmerRange)), d < 13 ? CFG.HiderSeen * 0.5 * (1 - d / 40) : 0); if (now < a.bump) s = 1; }
 const dir = Math.atan2(-(p.x - e.x), -(p.z - e.z)) - h.look, off = Math.abs(Math.atan2(Math.sin(dir), Math.cos(dir))); if (off > 1) return 0;
 if (s < 0.3 && a.fast > 3 && d < 34 && off < 0.7 && now > (h.brain.lit || 0)) { h.brain.lit = now + 0.5; if (Math.random() < (lampAt(V(a.p1.x, a.p1.y + 3, a.p1.z)) ? 0.12 : 0) && !rayWall(e, p, Q.see)) glimpse(h, a, d); }
 // the rings on the floor
 if (s < 0.3 && a.fast > 3 && d < (a.fast > 9 ? 40 : 16) && off < 0.8 && now > (h.brain.ring || 0)) { h.brain.ring = now + 0.4; if (Math.random() < (a.fast > 9 ? CFG.BotRings : CFG.BotRings * 0.3) && !rayWall(e, V(a.p1.x, a.p1.y + 0.6, a.p1.z), Q.see)) glimpse(h, a, d); }
 if (now < (h.brain.sure || 0) && a === h.brain.of && a.fast > 3) s = Math.max(s, 0.5);
 if (s < 0.05 || rayWall(e, p, Q.see)) return 0;
 return Math.min(1, s);
};
const go = (a, p) => { a.brain.way = path(a.p1, p); a.brain.next = 1; };
/** walk along the way. true: arrived */
const walk = (a, how, face = true) => {
 const b = a.brain, w = b.way; while (b.next < w.length && Math.hypot(w[b.next].x - a.p1.x, w[b.next].z - a.p1.z) < 1.5) b.next++;
 if (b.next >= w.length) return true;
 let x = w[b.next].x - a.p1.x, z = w[b.next].z - a.p1.z; const l = Math.hypot(x, z); x /= l; z /= l;
 if (now < b.side) { const s = b.sign; [x, z] = [x * 0.35 - z * s, z * 0.35 + x * s]; }
 Object.assign(a.inp, {x, z, sprint: how === 'run', creep: how === 'creep'});
 if (face) { const k = w[Math.min(b.next + 1, w.length - 1)]; turn(a, k.x, k.z, eye(a).y - 0.6, 0.1); }
 if ((b.tick = (b.tick || 0) + 1) % 40 === 0) { if (b.last.distanceTo(a.p1) < (how === 'creep' ? 1.6 : 3)) { b.stuck++; b.sign = Math.random() < 0.5 ? -1 : 1; b.side = now + 0.55; if (b.stuck % 3 === 2) { a.inp.jump = true; } if (b.stuck > 5) { b.stuck = 0; return true; } } else b.stuck = 0; b.last.copy(a.p1); }
 return false;
};
const aimAt = (a, p, err, need) => {
 const b = a.brain, off = turn(a, p.x, p.z, p.y, 0.22); a.brain.aim += 1 / 60; if (b.aim < need || off > 0.12 || a.gun.wait > 0) return false;
 const e = eye(a), d = p.clone().sub(e).normalize(); d.x += rnd(-err, err); d.y += rnd(-err, err) * 0.6; d.z += rnd(-err, err); return shoot(a, d.normalize());
};
const roomOf = a => roomAt(a.p1.x, a.p1.z), darkHere = a => switches.find(s => !s.on && s.room === roomOf(a));
const hunter = a => {
 const b = a.brain; if (G.phase === 'hide') { b.fresh = null; return; }
 if (a.gun.ammo === 0) reload(a);
 // eyes, four times a second
 if (now > (b.look || 0)) { b.look = now + 0.12; let best = 0, who = null; for (const h of G.all) if (h.team === 'Hider' && h.on === 'alive') { const s = sees(a, h); if (s > best) { best = s; who = h; } } if (who) { b.sus = {p: V(who.p1.x, who.p1.y + who.h * 0.55, who.p1.z), s: best, t: now}; b.seen = Math.min(1.5, b.seen + best * 0.3); } else b.seen = Math.max(0, b.seen - 0.06); }
 if (b.sus && now - b.sus.t < 0.35 && b.seen > 0.5) {
  const d = a.p1.distanceTo(b.sus.p); if (a.guns.shotgun) hold(a, d < 28 ? 'shotgun' : 'revolver');
  b.plan = 'fire'; aimAt(a, b.sus.p, 0.08 + 0.17 * (1 - b.sus.s), 0.95); if (d > 14) { if (now > (b.re || 0)) { b.re = now + 1; go(a, b.sus.p); } walk(a, 'walk', false); } return;
 }
 if (!b.guess) b.aim = Math.max(0, b.aim - 1 / 40);
 const f = b.fresh;
 if (f && f.t > (b.took || 0) && now - f.t > 0.18) {
  b.took = f.t; b.plan = 'look'; b.goal = f.p; go(a, f.p); b.wait = rnd(1, 2.4);
  // something is very near: a shot at the noise, sometimes
  b.guess = (f.kind === 'step' || f.kind === 'giggle') && f.d < 24 && Math.random() < 0.18 ? {p: V(f.p.x, f.p.y + 2.6, f.p.z), t: now + 1} : null;
 }
 if (b.guess) { if (now > b.guess.t || rayWall(eye(a), b.guess.p, Q.see)) b.guess = null; else { if (aimAt(a, b.guess.p, 0.1, 0.4)) { b.guess = null; b.aim = 0; } return; } }
 // a dark room: often it goes and puts the light on
 if (now > (b.dark || 0)) { b.dark = now + rnd(2, 5); const s = darkHere(a); if (s && Math.random() < 0.6) { b.plan = 'look'; b.sw = s; b.wait = 0.6; go(a, s.stand); } }
 if (b.sw && switchNear(a) === b.sw) { if (!b.sw.on) flip(a); b.sw = null; }
 const there = walk(a, b.plan === 'look' && b.way.length > 12 && f?.kind === 'lever' ? 'run' : 'walk');
 if (there) { b.wait -= 1 / 60; a.look += Math.sin(now * 1.3 + a.i) * 0.03; a.pitch *= 0.95; if (b.wait < 0) { b.plan = 'walk'; b.wait = rnd(0.3, 1.6); const l = levers.filter(l => l.used && !l.on); go(a, Math.random() < 0.3 && l.length ? pick(l).stand : mid(pick(spots))); if (a.gun.ammo < GUNS[a.gun.k].mag) reload(a); } }
};
const hider = a => {
 const b = a.brain, foes = hunters().filter(h => h.on === 'alive'); let close = null, cd = 99; for (const h of foes) { const d = h.p1.distanceTo(a.p1); if (d < cd) { cd = d; close = h; } }
 if (G.phase === 'final' && a.gun) {
  if (a.gun.ammo === 0) reload(a);
  const t = foes.filter(h => !rayWall(eye(a), eye(h), Q.see)).sort((x, y) => x.p1.distanceTo(a.p1) - y.p1.distanceTo(a.p1))[0];
  if (t && a.gun.ammo) { b.plan = 'fire'; aimAt(a, V(t.p1.x, t.p1.y + 3.2, t.p1.z), 0.035, 0.55); if (now > (b.dodge || 0)) { b.dodge = now + rnd(0.5, 1.2); b.sign = -b.sign || 1; } { const x = t.p1.x - a.p1.x, z = t.p1.z - a.p1.z, l = Math.hypot(x, z) || 1; a.inp.x = -z / l * b.sign; a.inp.z = x / l * b.sign; } if (b.aim > 0.3 && a.gun.wait > 0.2) b.aim = 0.1; return; }
  if (walk(a, 'walk')) go(a, foes.length && Math.random() < 0.6 ? pick(foes).p1 : mid(pick(spots))); return;
 }
 // a robot right in front: push it over and run
 if (close && cd < 4.2 && now > (b.brave || 0)) { b.brave = now + 1.2; if (now > (close.steady || 0) && -Math.sin(close.look) * (close.p1.x - a.p1.x) - Math.cos(close.look) * (close.p1.z - a.p1.z) > 0.5 * cd && Math.random() < CFG.BotShove * 5) { a.look = a.yaw = Math.atan2(a.p1.x - close.p1.x, a.p1.z - close.p1.z); shove(a); a.green = Math.max(a.green, now + 0.4); } }
 if (now < a.green && b.plan !== 'flee') { b.plan = 'flee'; let best = null, m = -1; for (let i = 0; i < 6; i++) { const p = mid(pick(spots)), d = close ? p.distanceTo(close.p1) : 0; if (d > m) { m = d; best = p; } } go(a, best); }
 if (b.plan === 'flee') { if (walk(a, 'run') || now > a.green + 3) { b.plan = 'rest'; b.wait = rnd(2, 4); } return; }
 const danger = close && cd < (a.pull ? 32 : 22) && !rayWall(eye(a), eye(close));
 if (b.plan === 'pull') { if (b.lever.on || !b.lever.used) { b.plan = 'rest'; b.wait = rnd(1, 4); return; } if (danger && !a.pull && b.mood < 0.7) return; if (now < G.charge - 0.5) { a.inp.creep = true; return; } const d = Math.hypot(b.lever.stand.x - a.p1.x, b.lever.stand.z - a.p1.z); if (d > 3) { b.plan = 'rest'; b.wait = 0.2; return; } // a robot comes into sight: leave it, what is done stays
  if (danger && a.pull && a.pull < 0.75 && cd > 5) { let best = null, m = -1; for (let i = 0; i < 6; i++) { const p = mid(pick(spots)), q = p.distanceTo(close.p1) - p.distanceTo(a.p1) * 0.5; if (q > m) { m = q; best = p; } } b.plan = 'flee'; a.pull = 0; go(a, best || mid(pick(spots))); return; }
  a.inp.use = true; return; }
 if (b.plan === 'go') { if (danger && cd < 11 && b.mood > 0.3 && (b.hush = (b.hush || 0) + 1 / 60) < 3) { a.inp.creep = true; return; } if (walk(a, danger || b.mood > 0.75 ? 'creep' : G.t < 45 && G.phase === 'hunt' ? 'run' : b.mood < 0.12 ? 'run' : 'walk')) { b.hush = 0; b.plan = b.lever ? 'pull' : 'rest'; b.wait = rnd(1, 4); } return; }
 b.wait -= 1 / 60; if (b.wait > 0 && a.still < 11) return;
 // now and then it makes the room dark first
 if (b.sw) { if (b.sw.on && switchNear(a) === b.sw) flip(a); b.sw = null; } else if (G.phase === 'hunt' && Math.random() < 0.2) { const s = switches.find(s => s.on && s.room === roomOf(a)); if (s) { b.sw = s; b.lever = null; b.plan = 'go'; b.mood = 0.5; go(a, s.stand); return; } }
 const l = levers.filter(l => l.used && !l.on && !(l.job === 'fuse' && fuse.by && fuse.by !== a)); b.lever = l.length && (G.phase === 'hunt' || G.phase === 'free') && Math.random() < (G.mode === 'test' ? 0.4 : 0.8) ? pick(l) : null; b.plan = 'go'; b.mood = rnd(0, 1); if (fuse.by === a) b.lever = levers.find(l => l.job === 'fuse');
 // the fuse first, then to the box
 if (b.lever?.job === 'fuse' && !fuse.by) { b.lever = null; go(a, fuse.p); } else go(a, b.lever ? b.lever.stand : mid(pick(spots)));
};
export const think = a => (a.team === 'Hunter' ? hunter(a) : hider(a));
