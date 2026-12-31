// People, rounds and rules. Nothing here draws the screen; main.js does that.
import {T, R, world, scene, GR, Q, levers, switches, setLight, lampAt, setLever, rayWall, cast, onRug, resetProps, now, smash, toss, removeProp, props} from './world.js';
import {CFG, MODES, GUNS, SLOTS} from './config.js';
import {SPAWN, HOUSE} from './mapdata.js';
import * as show from './show.js';
import {makeRig, ACTS, setLook, lying, rise, dizzy, loseHat, pose, handsOn, strideOf, dispose} from './rig.js';
import {goLimp, stepLimp, drawLimp, endLimp, middle} from './limp.js';
import * as gun from './guns.js';
import {play} from './sound.js';
import {think, hear, newBrain, somewhere} from './bots.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const G = {mode: 'test', phase: 'menu', t: 0, need: 3, pulled: 0, all: [], me: null, result: null, say: () => {}, ping: () => {}, noises: [], stats: {}};
const NAMES = ['Biscuit', 'Moth', 'Pickles', 'Waffle', 'Tango', 'Nova', 'Bolt', 'Mango'], BIG = CFG.Big, TALL = 5.5 * BIG, LOW = 3, RAD = 0.92 * BIG;
let ctl;
export const hiders = () => G.all.filter(a => a.team === 'Hider' && a.on !== 'out'), hunters = () => G.all.filter(a => a.team === 'Hunter' && a.on !== 'out');
/** the recorded steps were made for walking at 15 and running at 23: which of those speeds is this one like */
export const gait = v => (v <= CFG.WalkSpeed ? (v * 15) / CFG.WalkSpeed : 15 + ((v - CFG.WalkSpeed) * 8) / Math.max(1, CFG.SprintSpeed - CFG.WalkSpeed));
const shape = h => Math.max(0.05, h / 2 - RAD);
const addActor = (i, team, me) => {
 const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased()), col = world.createCollider(R.ColliderDesc.capsule(shape(TALL), RAD).setCollisionGroups((GR.who << 16) | (0xffff ^ GR.bit)), body);
 const a = {i, name: me ? 'You' : NAMES[G.all.length % 8], me, body, col, h: TALL, p0: V(), p1: V(), v: V(), yaw: 0, look: 0, pitch: 0, phase: 0, phase0: 0, brain: me ? null : newBrain(), inp: {}};
 body.userData = {actor: a}; G.all.push(a); become(a, team, i);
 return a;
};
/** a new life in a team */
export const become = (a, team, slot = 0, turncoat = false) => {
 if (a.limp) { endLimp(a.limp); a.limp = null; }
 if (a.rig) dispose(a.rig); a.rise = 1; a.from = null; a.act = null; a.steady = now + 1; a.shoveT = -9;
 a.paint = turncoat ? 4 : slot % 4; a.rig = makeRig(a.paint, a.i % 5); a.team = team; a.on = 'alive'; a.turn = false; a.hp = turncoat ? CFG.TurncoatHealth : 100; a.stam = 1; a.duck = 0; a.air = 0; a.vis = 0; a.green = a.bump = a.shield = -9; a.still = 0; a.giggle = 0; a.pull = 0; a.kick = 0; a.v.set(0, 0, 0); a.ground = true; a.shotT = -9; a.pt = 0; a.fast = 0; a.push = V(); a.sq = a.sqv = a.lx = a.lz = a.lvx = a.lvz = 0; a.vx0 = a.vz0 = 0; a.land = 0;
 a.guns = {}; a.gun = null; a.held = null;
 a.rush = -9;
 if (team === 'Hunter') { if (!turncoat) give(a, 'blunder'); give(a, 'tommy'); give(a, 'revolver'); if (!turncoat) give(a, 'shotgun'); }
 // hunters come back where nobody stands near
 const list = SPAWN[team]; let s = list[slot % list.length];
 if (turncoat) s = list.map(q => [Math.min(...G.all.filter(b => b !== a && b.on === 'alive').map(b => Math.hypot(b.p1.x - q[0], b.p1.z - q[2])), 99), q]).sort((x, y) => y[0] - x[0])[0][1];
 put(a, s[0], s[1] + 0.05, s[2]); a.yaw = a.look = team === 'Hunter' ? 0 : Math.atan2(s[0], s[2]); a.pitch = 0;
 if (a.brain) a.brain = newBrain();
 if (turncoat) a.shield = now + 2;
};
/** still in the game, on the feet or not */
export const up = a => a.on === 'alive' || a.on === 'fall';
/** falls over like a sack, gets up again after a moment. dir: which way. Gives false when it stands too firm */
export const stumble = (a, dir, power = 1, by = a) => {
 if (a.on !== 'alive' || now < (a.steady || 0) || a.act || a.rise < 1 || G.stage || G.phase === 'over') return false;
 place(a, 1); a.sq = a.sqv = a.lx = a.lz = 0; a.on = 'fall'; a.pull = 0; dropFuse(a); a.falls = (a.falls || 0) + 1; if (a.held) a.held.visible = false; a.col.setEnabled(false); if (a.gun) a.gun.load = 0;
 a.limp = goLimp(a.rig, a.v, dir, 'chest', 0.42 * power, true); noise(a.p1.clone().setY(a.p1.y + 2), 36, 'thing', a, 'soft', 1, by); play('boing', a.me ? null : a.p1, 0.5, 50, 1.2);
 if (a.me) G.say(by !== a ? `${by.name} pushed you!` : 'Ouch! Watch where you run', 2); return true;
};
export const getUp = a => {
 const m = middle(a.limp), old = a.p1.clone(), fits = (x, y, z) => !world.intersectionWithShape({x, y: y + TALL / 2 + 0.1, z}, {x: 0, y: 0, z: 0, w: 1}, new R.Capsule(shape(TALL) - 0.05, RAD - 0.04), undefined, Q.solid); let at = null;
 for (const [x, z] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1.6, 1.6], [-1.6, 1.6], [1.6, -1.6], [-1.6, -1.6]]) { const h = cast({x: m.x + x, y: m.y + 0.6, z: m.z + z}, {x: 0, y: -1, z: 0}, 9, Q.solid); if (h) { const y = m.y + 0.6 - h.timeOfImpact; if (fits(m.x + x, y, m.z + z)) { at = V(m.x + x, y, m.z + z); break; } } }
 at ||= a.safe || old; a.from = lying(a.rig, at.x, at.y + 0.05, at.z, a.yaw); endLimp(a.limp); a.limp = null; a.rise = 0; a.on = 'alive'; a.v.set(0, 0, 0); a.steady = now + (a.team === 'Hunter' ? 7 : 2.6); put(a, at.x, at.y + 0.05, at.z);
};
/** both hands forward: whoever stands there falls over, robots too. Furniture flies */
export const shove = a => {
 if (a.on !== 'alive' || a.act || a.rise < 1 || now < (a.shoveT || -9) + 1.1 || G.stage) return; a.shoveT = now; if (a.team === 'Hider') a.yaw = a.look; a.still = 0;
 const d = V(-Math.sin(a.look), 0, -Math.cos(a.look)), near = (p, r) => { const x = p.x - a.p1.x, z = p.z - a.p1.z, l = Math.hypot(x, z); return l < r && (x * d.x + z * d.z) / (l || 1) > 0.55; }; let hit = false; a.v.addScaledVector(d, 9);
 for (const b of G.all) if (b !== a && b.on === 'alive' && Math.abs(b.p1.y - a.p1.y) < 3 && near(b.p1, 4.4) && !rayWall(eye(a), eye(b))) { hit = true; const back = b.team !== 'Hunter' || -Math.sin(b.look) * d.x - Math.cos(b.look) * d.z > 0.35; if (!back && a.me) G.say('Robots only fall from behind', 2);
  if (back && stumble(b, d, 1.5, a)) { a.shoves = (a.shoves || 0) + 1; if (b.team === 'Hunter') { b.ko = true; if (a.me) G.say(`You knocked ${b.name} out!`, 3); } } else if (!b.act) { b.v.addScaledVector(d, 16); b.sqv -= 1.5; } if (b.team === 'Hider') b.bump = now + 0.7; }
 for (const o of props) if (o.p1.y < a.p1.y + 5 && near(o.p1, 4.2)) { hit = true; const m = o.body.mass(); o.body.applyImpulse({x: d.x * m * 26, y: m * 9, z: d.z * m * 26}, true); o.by = a; o.byT = now; }
 noise(a.p1.clone().setY(a.p1.y + 3), hit ? 30 : 14, 'thing', a, 'soft', hit ? 0.9 : 0.4);
};
export const put = (a, x, y, z) => { a.p1.set(x, y, z); a.p0.copy(a.p1); a.h = TALL; a.col.setHalfHeight(shape(TALL)); a.body.setTranslation({x, y: y + TALL / 2, z}, true); a.col.setEnabled(true); };
export const give = (a, k) => { a.guns[k] = {k, ammo: GUNS[k].mag}; hold(a, k); };
/** the guns somebody has, in the order of the keys */
export const slots = a => SLOTS.filter(k => a.guns[k]);
export const hold = (a, k) => { if (!a.guns[k] || a.gun?.k === k) return; if (a.held) a.held.removeFromParent(); a.gun = a.guns[k]; a.gun.wait = Math.max(a.gun.wait || 0, 0.35); a.gun.load = 0; a.held = gun.gunMesh(k); a.rig.root.add(a.held); };
// ---- noise: everybody who is near enough hears it, people and bots alike
/** who: whoever hears it in their own head. by: who caused it, hunters do not run after each other */
export const noise = (p, range, kind, who, snd, vol = 1, by = who) => {
 if (/^(lobby|pick|change)$/.test(G.phase)) range = Math.min(range, 25); if (by && kind === 'thing') by.bumps = (by.bumps || 0) + 1;
 if (snd) play(snd, who?.me ? null : p, who?.me ? vol * 0.55 : vol, range);
 G.stats[kind] = (G.stats[kind] || 0) + 1;
 for (const a of G.all) if (a.on === 'alive' && a !== who && a.brain && !(a.team === 'Hunter' && by?.team === 'Hunter')) hear(a, p, range, kind);
 if (G.me && G.me !== who && G.me.on === 'alive' && range >= 34) { const d = p.distanceTo(G.me.p1); if (d < range) G.ping(p, kind, 1 - d / range); }
};
export const propNoise = (o, dv) => {
 if (!(now - o.byT < 3)) { // pushed by another thing: whoever set that one going is the cause of this noise too
  let q = null, m = 9; for (const w of props) if (w !== o && now - w.byT < 3) { const d = w.p1.distanceTo(o.p1); if (d < 6 && d / 3 + now - w.byT < m) { m = d / 3 + now - w.byT; q = w; } } if (q) { o.by = q.by; o.byT = q.byT; }
 }
 const by = now - o.byT < 3 ? o.by : null, p = o.p1.clone(), hard = Math.min(1, dv / 45);
 p.y += 0.5;
 if (o.kind.brk && dv > 34) { smash(o); gun.puff(p, 6, 7, 1.6, 0.14, 0x9a8c7c); noise(p, 90, 'break', null, 'crash', 0.9, by); return; }
 if (hard > 0.55) gun.puff(o.p1.clone(), 4, 5, 1.4, 0.1); noise(p, (24 + hard * 55) * (o.kind.loud || 1), 'thing', null, o.kind.snd, 0.25 + hard * 0.75, by);
};
// ---- moving
const d3 = {x: 0, y: 0, z: 0};
const move = a => {
 const i = a.inp, dt = 1 / 60, hunter = a.team === 'Hunter', frozen = (G.phase === 'hide' && hunter) || a.act === 'gulp' || a.act === 'change' || G.stage || a.rise < 0.7;
 let wx = frozen ? 0 : i.x || 0, wz = frozen ? 0 : i.z || 0; const l = Math.hypot(wx, wz); if (l > 1) { wx /= l; wz /= l; }
 // creeping: low. Under a table one stays low
 let low = !!i.creep;
 if (!low && a.h < TALL) low = !!world.intersectionWithShape({x: a.p1.x, y: a.p1.y + TALL / 2 + 0.1, z: a.p1.z}, {x: 0, y: 0, z: 0, w: 1}, new R.Capsule(shape(TALL) - 0.05, RAD - 0.06), undefined, Q.solid);
 const h = low ? LOW : TALL;
 if (h !== a.h) { a.h = h; a.col.setHalfHeight(shape(h)); const q = {x: a.p1.x, y: a.p1.y + h / 2, z: a.p1.z}; a.body.setTranslation(q, true); a.col.setTranslation(q); }
 a.duck += ((low ? 1 : 0) - a.duck) * 0.2;
 const run = i.sprint && !low && l > 0.1 && a.stam > 0 && !a.tired;
 a.stam = Math.max(0, Math.min(1, a.stam + (run ? -dt / CFG.StaminaSeconds : dt / (CFG.StaminaSeconds * 1.4)))); if (a.stam === 0) a.tired = true; if (a.stam > 0.35) a.tired = false;
 const top = (low ? CFG.CreepSpeed : run ? (hunter ? CFG.HunterSprint : CFG.SprintSpeed) : hunter ? CFG.HunterSpeed : CFG.WalkSpeed) * (a.pull ? 0 : now < a.rush ? CFG.HitRushSpeed : 1);
 const ax = wx * top - a.v.x, az = wz * top - a.v.z, al = Math.hypot(ax, az), am = (a.ground ? 150 : 50) * dt, f = al > am ? am / al : 1; a.v.x += ax * f; a.v.z += az * f;
 if (a.ground && i.jump && !low && !frozen) { a.v.y = CFG.JumpSpeed; a.ground = false; a.jumped = now; }
 a.v.y = a.ground ? -4 : Math.max(-120, a.v.y - CFG.Gravity * dt);
 d3.x = (a.v.x + a.push.x) * dt; d3.y = a.v.y * dt; d3.z = (a.v.z + a.push.z) * dt; a.push.set(0, 0, 0);
 const sp0 = Math.hypot(a.v.x, a.v.z);
 if (a.v.y > 0) ctl.disableSnapToGround(); else ctl.enableSnapToGround(0.6);
 ctl.computeColliderMovement(a.col, d3, undefined, Q.move);
 let m = ctl.computedMovement();
 // now and then the floor alone holds the body up for one step although nothing is in the way: ask again without pressing down
 if (a.ground && sp0 > 3 && Math.hypot(m.x, m.z) < Math.hypot(d3.x, d3.z) * 0.5) { let wall = false; for (let k = 0; k < ctl.numComputedCollisions(); k++) if (Math.abs(ctl.computedCollision(k)?.normal1.y ?? 1) < 0.6) wall = true; if (!wall) { d3.y = 0.02; ctl.computeColliderMovement(a.col, d3, undefined, Q.move); m = ctl.computedMovement(); } }
 const was = a.ground, fall = a.v.y, sp = Math.hypot(a.v.x, a.v.z);
 a.ground = (ctl.computedGrounded() || d3.y === 0.02) && a.v.y <= 0;
 for (let k = 0, n = ctl.numComputedCollisions(); k < n; k++) {
  const c = ctl.computedCollision(k), b = c?.collider?.parent(); if (!b?.isDynamic() || sp < 0.5) continue;
  const w = c.witness1, dx = a.v.x / sp, dz = a.v.z / sp, tx = w.x - a.p1.x, tz = w.z - a.p1.z; if (tx * dx + tz * dz < 0.1) continue;
  const bv = b.linvel(), rel = sp - (bv.x * dx + bv.z * dz); if (rel <= 0) continue;
  const J = Math.min(rel * b.mass() * 0.7, CFG.PushForce * dt); b.applyImpulseAtPoint({x: dx * J, y: J * 0.08, z: dz * J}, w, true);
  const o = b.userData?.prop; if (o) { o.by = a; o.byT = now; if (sp > 9 && now > o.quiet + 0.2) { o.quiet = now + 0.35; noise(V(w.x, w.y, w.z), 20 + sp * 1.3, 'thing', null, o.kind.snd, 0.3 + sp / 50, a); } }
 }
 if (a.v.y > 0 && m.y < d3.y * 0.3) a.v.y = 0;
 a.p0.copy(a.p1); const t = a.body.translation(); a.p1.set(t.x + m.x, t.y - a.h / 2 + m.y, t.z + m.z); a.body.setNextKinematicTranslation({x: a.p1.x, y: a.p1.y + a.h / 2, z: a.p1.z});
 if (a.p1.y < -15) put(a, 0, 0.1, 30);
 const rx = m.x / dt, rz = m.z / dt, real = Math.hypot(rx, rz); a.fast += (real - a.fast) * 0.35;
 if (real < sp * 0.6) { a.v.x += (rx - a.v.x) * 0.3; a.v.z += (rz - a.v.z) * 0.3; }
 a.air += ((a.ground ? 0 : 1) - a.air) * 0.2;
 const rug = a.p1.y > 5 && !HOUSE.seed ? Math.abs(a.p1.x) < 3.5 : onRug(a.p1);
 if (!was && a.ground && fall < -10) { a.sqv += fall * 0.075; a.land = -fall; if (fall < -24) gun.puff(a.p1.clone().setY(a.p1.y + 0.3), 7, 9, 1.7, 0.14); }
 if (was && !a.ground && a.jumped === now) a.sqv += 3.2;
 if (!was && a.ground && fall < -24) noise(a.p1.clone(), (rug ? 0.6 : 1) * 44, 'step', a, rug ? 'stepRug' : 'stepWood', 1);
 // steps: the noise comes in the moment the foot is down
 a.phase0 = a.phase;
 if (a.ground && a.fast > 0.8) {
  const p = a.phase + (a.fast * dt) / (strideOf(gait(a.fast)) * BIG); a.phase = p % 1;
  if (p >= 1 || (a.phase0 < 0.5 && p >= 0.5)) {
   // a hider steps as on water: seen by everybody, heard as well unless they creep
   if (!hunter && !/^(lobby|pick)$/.test(G.phase)) { const n = p >= 1 ? 1 : -1, q = 0.33 * BIG * n / (Math.hypot(a.v.x, a.v.z) || 1); gun.splash(V(a.p1.x - a.v.z * q, a.p1.y + 0.07, a.p1.z + a.v.x * q), low || a.fast < CFG.CreepSpeed + 1 ? 0.12 : (a.fast > (CFG.WalkSpeed + CFG.SprintSpeed) / 2 - 0.5 ? 1 : 0.55) * (rug ? 0.6 : 1)); }
   if (!low && a.fast > 4) { const loud = (a.fast > (CFG.WalkSpeed + CFG.SprintSpeed) / 2 - 0.5 ? CFG.SprintNoise : CFG.WalkNoise) * (rug ? CFG.RugQuiet : 1); noise(a.p1.clone(), loud, 'step', a, hunter ? (rug ? 'stepRug' : 'stepWood') : 'drip', 0.35 + (loud / 60) * 0.65); if (loud > 40) gun.puff(a.p1.clone().setY(a.p1.y + 0.2), 2, 3, 1, 0.09); if (hunter) play('whirr', a.me ? null : a.p1, 0.12, 30); } }
 } else a.phase += ((Math.round(a.phase * 2) / 2) - a.phase) * 0.1;
 // the body is a little soft: it leans into its way and swings back, and it is squashed when it lands
 { const c = Math.cos(a.yaw), s = Math.sin(a.yaw), ax = (a.v.x - a.vx0) / dt, az = (a.v.z - a.vz0) / dt, tx = Math.max(-0.3, Math.min(0.3, (ax * s + az * c) * 0.0021)), tz = Math.max(-0.26, Math.min(0.26, -(ax * c - az * s) * 0.0019)); a.vx0 = a.v.x; a.vz0 = a.v.z;
  a.lvx += ((tx - a.lx) * 130 - a.lvx * 13) * dt; a.lvz += ((tz - a.lz) * 130 - a.lvz * 13) * dt; a.lx += a.lvx * dt; a.lz += a.lvz * dt; a.sqv += (-a.sq * 330 - a.sqv * 14) * dt; a.sq = Math.max(-0.32, Math.min(0.28, a.sq + a.sqv * dt)); }
 // which way the body looks
 const aim = hunter || a.gun, want = aim ? a.look : a.fast > 1.5 ? Math.atan2(-a.v.x, -a.v.z) : a.yaw; if (a.act) return; let dy = want - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); a.yaw += dy * (aim ? 0.5 : 0.22);
};
/** nobody stands inside somebody else. A hunter who touches a hider feels it, and the hider shimmers */
const apart = () => {
 const l = G.all.filter(a => a.on === 'alive');
 for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
  const a = l[i], b = l[j], x = b.p1.x - a.p1.x, z = b.p1.z - a.p1.z, d = Math.hypot(x, z); if (d > RAD * 2 || Math.abs(a.p1.y - b.p1.y) > 4) continue;
  const f = ((RAD * 2 - d) / 2) * 14, k = d || 1; const held = u => (G.phase === 'hide' && u.team === 'Hunter') || u.act === 'gulp' || u.act === 'change' || G.stage; if (!held(a)) { a.push.x -= (x / k) * f; a.push.z -= (z / k) * f; } if (!held(b)) { b.push.x += (x / k) * f; b.push.z += (z / k) * f; }
  // too fast: both fall over. A robot is heavy, it only wobbles
  { const rel = ((a.v.x - b.v.x) * x + (a.v.z - b.v.z) * z) / k; if (d > 0.05 && rel > CFG.FallSpeed && !G.stage && (a.me || b.me || Math.random() < 0.3 || a.team !== b.team)) { const n = V(x / k, 0, z / k); for (const [u, s] of [[a, -1], [b, 1]]) if (u.team === 'Hider') stumble(u, n.clone().multiplyScalar(s), 0.9); else { u.sqv -= 1.5; u.lvx += 2; } } }
  if (a.team !== b.team) { const h = a.team === 'Hider' ? a : b, u = h === a ? b : a; if (now > h.bump) { noise(h.p1.clone().setY(h.p1.y + 2.5), 40, 'thing', h, 'soft', 0.9); if (u.me) { G.say('You bumped into someone!'); play('soft', null, 0.8); } } h.bump = now + 0.7; }
 }
};
// ---- guns
export const eye = a => V(a.p1.x, a.p1.y + a.h - 0.55, a.p1.z);
export const aimDir = a => V(-Math.sin(a.look) * Math.cos(a.pitch), Math.sin(a.pitch), -Math.cos(a.look) * Math.cos(a.pitch));
export const reload = a => { const g = a.gun; if (g && !g.load && g.ammo < GUNS[g.k].mag) { g.load = GUNS[g.k].reload; if (!GUNS[g.k].each) play('pump', a.me ? null : a.p1, 0.6, 50, 0.8); } };
export const shoot = (a, dir = aimDir(a)) => {
 const g = a.gun; if (!g || a.on !== 'alive' || g.wait > 0 || /^(lobby|pick|change|hide|over)$/.test(G.phase)) return false;
 const s = GUNS[g.k]; if (g.ammo < 1) { if (!g.load) { play('click', a.me ? null : a.p1, 0.5, 30); reload(a); } return false; }
 if (g.load && !s.each) return false;
 g.load = 0; g.ammo--; g.wait = s.wait; a.kick = 1; a.shotT = now;
 const from = a.me && a.team === 'Hider' ? a.aimFrom || eye(a) : eye(a), right = V(-dir.z, 0, dir.x).normalize(), tip = eye(a).addScaledVector(dir, 2.6).addScaledVector(right, 0.5).add(V(0, -0.35, 0));
 gun.muzzle(tip); noise(tip, s.noise, 'shot', a, g.k, a.me ? 1.5 : 1); gun.shell(tip.clone().addScaledVector(dir, -2), right, g.k === 'shotgun' ? 0xb01c14 : 0xb98532);
 if (s.each) setTimeout(() => play('pump', a.me ? null : a.p1, 0.5, 40), 330);
 G.stats.shots = (G.stats.shots || 0) + 1;
 for (const [b, h] of gun.fire(g.k, from, dir, tip, a.col, G.all.filter(b => b !== a && b.on === 'alive' && b.team !== a.team).map(b => Object.assign(b, {rad: RAD})))) hurt(b, a, h.n * s.damage, h.p, dir);
 return true;
};
export const hurt = (b, by, dmg, p, dir) => {
 if (b.on !== 'alive' || b.team === by?.team || now < b.shield || /^(lobby|pick|change|over)$/.test(G.phase)) return;
 // four hits for a hider, never one, and whoever is hit runs faster for a moment: being seen is not the end
 b.hp -= b.team === 'Hider' ? Math.min(GUNS[by?.gun?.k]?.cap || CFG.HitCap, dmg) : dmg; b.shield = now + CFG.HitShield; b.green = now + CFG.HitGlow; if (b.team === 'Hider') { b.rush = now + CFG.HitRush; b.stam = 1; b.tired = false; } b.still = 0;
 G.stats.hits = (G.stats.hits || 0) + 1;
 gun.sparks(p, dir.clone().negate(), b.team === 'Hider' ? 0x3cff55 : 0xffc23b, 12, 16);
 if (by?.me) { play('hit', null, 0.9); G.hitT = now; } if (b.me) { play('boing', null, 0.6); G.hurtT = now; } else play('boing', p, 0.5, 60, 1.3);
 { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), f = Math.min(1, dmg / 60) * 3.4; b.lvx += (dir.x * s + dir.z * c) * f; b.lvz -= (dir.x * c - dir.z * s) * f; b.sqv -= 1.6; }
 if (b.hp > 0) return;
 b.sq = b.lx = b.lz = 0; b.on = 'limp'; b.downT = now; dropFuse(b); b.turn = b.team === 'Hider' && G.phase !== 'final' && G.phase !== 'free'; b.col.setEnabled(false); b.pull = 0; if (b.held) { b.held.removeFromParent(); b.held = null; }
 place(b, 1);
 const y = p.y - b.p1.y; dizzy(b.rig); b.limp = goLimp(b.rig, b.v, dir, y > 4.5 * BIG ? 'head' : y > 2.8 * BIG ? 'chest' : 'legR', by?.gun?.k === 'revolver' ? 0.8 : 1);
 if (b.team === 'Hider') { const h = loseHat(b.rig); if (h) toss(h.m, h.p, h.q, {x: dir.x * 14 + b.v.x, y: 44, z: dir.z * 14 + b.v.z}, {x: Math.random() * 16 - 8, y: 9, z: Math.random() * 16 - 8}, 0.5, 0.2); } else for (let i = 0; i < 3; i++) gun.sparks(p, V(0, 1, 0), [0xd9a24a, 0x7d868f, 0x22242a][i], 7, 20);
 G.stats.downs = (G.stats.downs || 0) + 1; if (by) by.score = (by.score || 0) + 1;
 G.say(by?.me ? `You got ${b.name}!` : b.me ? (b.team === 'Hider' && G.phase !== 'final' ? 'Hit! You change sides...' : 'You are out!') : `${b.name} is ${b.team === 'Hider' && G.phase !== 'final' ? 'a turncoat now' : 'out'}`);
};
// ---- jobs: levers, a clock to wind up, and a fuse that lies somewhere and belongs into the fuse box
export const JOBS = {lever: {name: 'Lever', time: 'LeverHold', say: 'pull the lever', doing: 'Pulling the lever'}, clock: {name: 'Clock', time: 'ClockHold', say: 'wind up the clock', doing: 'Winding up the clock'}, fuse: {name: 'Fuse box', time: 'FuseHold', say: 'fix the fuse box', doing: 'Fixing the fuse'}};
export const fuse = {p: V(), by: null, on: false, m: null};
const dropFuse = a => { if (fuse.by !== a) return; fuse.by = null; fuse.p.copy(a.p1); fuse.wait = now + 1; if (a.me) G.say('You dropped the fuse'); };
const setJobs = plain => {
 const l = levers.filter(l => l.used), jobs = plain ? [] : ['lever', 'clock', 'fuse', 'lever', 'clock'].slice(0, l.length); for (let i = jobs.length; i-- > 1; ) { const j = (Math.random() * (i + 1)) | 0; [jobs[i], jobs[j]] = [jobs[j], jobs[i]]; }
 l.forEach((q, i) => { q.job = jobs[i] || 'lever'; q.t = 0; setLever(q, false); }); const box = l.find(q => q.job === 'fuse'); fuse.on = !!box; fuse.by = null; fuse.wait = 0;
 if (box) { let best = null, m = 0; for (let i = 0; i < 12; i++) { const p = somewhere(), d = p.distanceTo(box.stand); if (d > m && d < 75) { m = d; best = p; } } fuse.p.copy(best || box.stand); }
};
const stepFuse = () => {
 if (!fuse.m) { fuse.m = new T.Group(); const g = new T.CylinderGeometry(0.22, 0.22, 0.9, 14).rotateZ(Math.PI / 2), c = new T.CylinderGeometry(0.26, 0.26, 0.24, 14).rotateZ(Math.PI / 2), cap = new T.MeshStandardMaterial({color: 0xb87a2a, metalness: 0.7, roughness: 0.35}); fuse.m.add(new T.Mesh(g, new T.MeshBasicMaterial({color: new T.Color(2.6, 1.7, 0.35)}))); for (const s of [-1, 1]) { const q = new T.Mesh(c, cap); q.position.x = s * 0.45; fuse.m.add(q); } }
 if (fuse.m.parent !== scene) scene.add(fuse.m); fuse.m.visible = fuse.on && !G.stage && G.phase !== 'over'; if (!fuse.m.visible) return;
 const b = fuse.by; if (b) fuse.m.position.set(b.p1.x - Math.sin(b.yaw) * 1.1, b.p1.y + b.h * 0.5, b.p1.z - Math.cos(b.yaw) * 1.1); else { fuse.m.position.set(fuse.p.x, fuse.p.y + 1.3 + Math.sin(now * 2) * 0.15, fuse.p.z);
  if ((G.phase === 'hunt' || G.phase === 'hide') && now > fuse.wait) for (const a of hiders()) if (a.on === 'alive' && a.p1.distanceTo(fuse.p) < 2.6) { fuse.by = a; play('shell', a.me ? null : a.p1, 0.7, 40); if (a.me) { const l = levers.find(l => l.job === 'fuse'); G.say(`You have the fuse! Bring it to the fuse box: ${l.n}`, 4); } break; } }
 fuse.m.rotation.y = now * 1.4;
};
export const leverNear = a => levers.find(l => l.used && !l.on && Math.hypot(a.p1.x - l.stand.x, a.p1.z - l.stand.z) < 3.4 && Math.abs(a.p1.y - l.stand.y) < 2);
/** light switches: everybody may, hiders and robots. The click can be heard near by */
export const switchNear = a => switches.find(s => Math.hypot(a.p1.x - s.stand.x, a.p1.z - s.stand.z) < 3.2 && Math.abs(a.p1.y - s.stand.y) < 2);
export const flip = a => {
 const s = a.on === 'alive' && !a.pull && /^(hide|hunt|final|free)$/.test(G.phase) && !(a.team === 'Hunter' && G.phase === 'hide') && switchNear(a); if (!s || now < s.wait) return false;
 s.wait = now + 0.6; setLight(s, !s.on); noise(s.at.clone(), 26, 'switch', a, 'tick'); return true;
};
const pulling = a => {
 const l = a.team === 'Hider' && a.inp.use && (G.phase === 'hunt' || G.phase === 'free') && now >= G.charge && leverNear(a), J = l && JOBS[l.job || 'lever'];
 if (l && l.job === 'fuse' && fuse.by !== a) { a.pull = 0; return; }
 if (!l) { a.pull = 0; return; }
 if (!a.pull) { play('tick', a.me ? null : l.at, 0.5, 30); a.pull = Math.min(0.98, l.t || 0.001); } // go on where somebody stopped
 if (l.job === 'clock' && now > (l.tick || 0)) { l.tick = now + 0.55; noise(l.at.clone(), 34, 'thing', a, 'shell', 0.6); }
 a.job = l.job; a.pull += 1 / 60 / CFG[J.time]; l.t = Math.min(1, Math.max(l.t, a.pull)); a.yaw = Math.atan2(l.n.x, l.n.z);
 if (a.pull < 1) return;
 a.pull = 0; if (l.job === 'fuse') fuse.on = false, fuse.by = null; setLever(l, true); G.pulled++; a.pulls = (a.pulls || 0) + 1; if (G.phase === 'hunt') G.charge = now + MODES[G.mode].recharge; noise(l.at.clone(), 130, 'lever', a, null); play('lever', l.at, 1, 160);
 const left = G.need - G.pulled; G.say(left > 0 ? `${J.name} done: ${l.n}. ${left} to go` : `${J.name} done: ${l.n}`);
 if (left <= 0 && G.phase === 'hunt') finale();
};
const finale = () => {
 G.phase = 'final'; G.t = MODES[G.mode].finale; play('finale', null, 0.8);
 for (const a of hiders()) if (a.on === 'alive') { give(a, 'revolver'); give(a, 'rifle'); a.hp = 100; }
 G.say(G.me?.team === 'Hider' ? 'You have a rifle. Hunt the robots!' : 'The hiders have rifles. Watch out!', 5);
};
// ---- rounds
const clear = () => { for (const a of G.all) { if (a.limp) endLimp(a.limp); dispose(a.rig); world.removeRigidBody(a.body); } G.all.length = 0; G.me = null; };
/** role: 'Hider', 'Hunter' or nothing for chance. nobody: only bots play */
export const startRound = (mode, role, nobody) => {
 ctl ||= (() => { const c = world.createCharacterController(0.05); c.enableAutostep(0.9, 0.3, false); c.enableSnapToGround(0.6); c.setMaxSlopeClimbAngle(0.9); c.setApplyImpulsesToDynamicBodies(false); return c; })();
 clear(); resetProps(); for (const s of switches) if (!s.on) setLight(s, true); for (const c of show.st.cones || []) c.visible = false; const M = MODES[mode]; Object.assign(G, {mode, stage: false, pulled: 0, need: M.levers, result: null, stats: {}, hitT: -9, hurtT: -9, charge: 0, role});
 setJobs(mode === 'test' || nobody === 'plain');
 if (mode === 'test') { G.phase = 'free'; G.t = 0; role ||= 'Hunter'; const n = role === 'Hunter' ? 3 : 1; if (!nobody) G.me = addActor(0, role, true); for (let i = 0; i < n; i++) addActor(i + 1, role === 'Hunter' ? 'Hider' : 'Hunter'); }
 else {
  if (!role) role = Math.random() < M.hunters / M.players ? 'Hunter' : 'Hider';
  G.hideT = CFG.HideTime; const slots = Array.from({length: M.players}, (_, i) => (i < M.hunters ? 'Hunter' : 'Hider')), mine = slots.indexOf(role);
  // everybody starts green, in any order. will: what becomes of them
  slots.map((t, i) => [Math.random(), t, i === mine]).sort((x, y) => x[0] - y[0]).forEach(([, t, m], i) => { const a = addActor(i, 'Hider', !nobody && m); a.will = t; if (a.me) G.me = a; });
  world.step(); show.start();
 }
 world.step(); if (mode === 'test') play('bell', null, 0.7);
};
const end = (who, why) => { if (G.phase === 'over') return; G.phase = 'over'; G.t = 9; G.endT = now; G.result = {who, why}; const won = G.me && G.me.team === who; play(won ? 'win' : 'lose', null, 0.8); };
const rules = () => {
 if (G.phase === 'free') return;
 G.t -= 1 / 60; show.step();
 if (G.phase === 'hide' && G.t <= 0) { G.phase = 'hunt'; G.t = MODES[G.mode].time; play('bell', null, 0.8); G.say(G.me?.team === 'Hunter' ? 'Go! Listen for steps, watch the shadows' : hunters().length > 1 ? 'The robots are coming' : 'The robot is coming'); }
 else if (G.phase === 'hunt') { if (!hiders().some(up)) end('Hunter', 'Every hider was found'); else if (G.t <= 0) end('Hunter', 'Time ran out before the jobs were done'); }
 else if (G.phase === 'final') { if (!hunters().some(up) && !G.all.some(a => a.turn)) end('Hider', 'All robots are down'); else if (!hiders().some(up)) end('Hunter', 'No hider made it'); else if (G.t <= 0) end('Hider', 'They held out to the end'); }
};
/** what others see of somebody. For hunters: 0 is nothing but the shadow */
const giveaway = a => {
 const base = Math.max(0, Math.min(1, (a.fast - CFG.ShimmerSpeed) / 12)); let v = base * 0.55;
 if (now < a.bump) v = Math.max(v, 0.8); if (now - a.shotT < 0.7) v = 1; a.vis += (v - a.vis) * 0.12;
};
const after = a => {
 const wait = now - a.downT;
 if (a.on === 'fall') { stepLimp(a.limp); const m = middle(a.limp); if (a.limp.thud) { gun.puff(m.clone().setY(m.y - 0.4), 4, 5, 1.4, 0.12); play('soft', m, 0.7, 50, 0.9); } a.p0.copy(a.p1); a.p1.x = m.x; a.p1.z = m.z; a.fast = 0; if (a.limp.t > (a.ko ? CFG.RobotDown : a.team === 'Hunter' ? 1.5 : 1.1)) { a.ko = false; getUp(a); } return; }
 if (a.limp) { stepLimp(a.limp); if (a.limp.thud) { const m = middle(a.limp).clone(); m.y = Math.max(0.3, m.y - 0.6); gun.puff(m, 7, 8, 1.8, 0.14); play('soft', m, Math.min(1, a.limp.thud / 50), 60, 0.8); if (a.limp.thud > 30) play('boing', m, 0.4, 50, 1.5); } if (a.limp.t > 2.4) { gun.confetti(middle(a.limp)); endLimp(a.limp); a.last = middle(a.limp).clone(); a.limp = null; a.rig.root.visible = false; a.on = a.on === 'limp' ? 'wait' : a.on; if (!a.turn && G.phase !== 'free') a.on = 'out'; } return; }
 if (a.on !== 'wait' || G.phase === 'over') return;
 if (G.phase === 'free') { if (wait > 3.4) become(a, a.team, (Math.random() * 8) | 0); }
 else if (wait > MODES[G.mode].back) { a.turn = false; become(a, 'Hunter', 0, true); if (a.me) G.say('You are a robot now, a weak one: one rifle hit and you are out', 4); }
};
export const step = () => {
 rules(); for (const l of levers) if (!l.on) l.t = 0; // the pullers set it again in this step
 for (const a of G.all) {
  if (a.on !== 'alive') { after(a); continue; }
  if (a.rise < 1) { a.rise = Math.min(1, a.rise + 1 / 54); if (a.rise > 0.8 && a.held) a.held.visible = true; } else if (a.ground && a.fast > 2) (a.safe ||= V()).copy(a.p1);
  if (a.brain) { a.inp = {}; if (/lobby|pick|change/.test(G.phase)) { if (a.run && !a.act) think(a); else a.inp = a.inp0 || {}; } else if (G.phase !== 'over') think(a); }
  if (G.phase === 'over' && !a.me) a.inp = {};
  move(a); pulling(a); giveaway(a);
  const g = a.gun; a.kick *= 0.86;
  for (const k in a.guns) a.guns[k].wait = Math.max(0, (a.guns[k].wait || 0) - 1 / 60);
  if (g) { if (g.load && (g.load -= 1 / 60) <= 0) { const s = GUNS[g.k]; if (s.each) { g.ammo++; play('shell', a.me ? null : a.p1, 0.6, 45); g.load = g.ammo < s.mag ? s.reload : 0; if (!g.load) play('pump', a.me ? null : a.p1, 0.5, 45); } else { g.ammo = s.mag; g.load = 0; play('pump', a.me ? null : a.p1, 0.6, 45); } } }
  // who camps has to giggle
  if (a.team === 'Hider' && a.on === 'alive' && a.hp < 100 && now - (a.shield - CFG.HitShield) > CFG.HealAfter) a.hp = 100;
  a.still = a.fast < 1 && !a.pull && a.team === 'Hider' && G.phase === 'hunt' ? a.still + 1 / 60 : 0;
  if (a.still > CFG.GiggleAfter) { a.still = CFG.GiggleAfter - 7; noise(a.p1.clone().setY(a.p1.y + 4), 46, 'giggle', a, 'giggle', 0.8); if (a.me) G.say('Oops, you giggled. Move!'); }
 }
 apart(); stepFuse(); gun.step(1 / 60);
};
/** puts the body where it is, k between two steps */
export const place = (a, k) => {
 const r = a.rig; r.root.position.lerpVectors(a.p0, a.p1, k); r.root.rotation.set(a.lx, a.yaw, a.lz, 'YXZ'); { const y = 1 + a.sq, w = 1 / Math.sqrt(y); r.root.scale.set(w * BIG, y * BIG, w * BIG); }
 const c = Math.cos(a.yaw), s = Math.sin(a.yaw), sp = Math.hypot(a.v.x, a.v.z) || 1, wx = a.v.x / sp, wz = a.v.z / sp;
 let dp = a.phase - a.phase0; if (dp < -0.5) dp += 1;
 pose(r, {speed: gait(a.fast), fx: wx * c - wz * s, fz: wx * s + wz * c, phase: a.phase0 + dp * k, duck: a.duck, air: a.air, gun: a.gun ? 1 : 0, pitch: a.pitch, pull: a.pull && a.job === 'clock' ? 0.45 + 0.4 * Math.sin(now * 7) : a.pull && a.job === 'fuse' ? 0.25 + 0.12 * Math.sin(now * 16) : a.pull, kick: a.kick}, now + a.i);
 { const s = now - (a.shoveT ?? -9); if (s < 0.42) { const f = Math.sin(Math.min(1, s / 0.42) * Math.PI), b = r.bones; for (const [n, z] of [['R', 0.15], ['L', -0.15]]) { b['arm' + n].rotation.x += (1.55 - b['arm' + n].rotation.x) * f; b['arm' + n].rotation.z += (z - b['arm' + n].rotation.z) * f; b['fore' + n].rotation.x *= 1 - f * 0.9; b['hand' + n].rotation.x = 1.2 * f; } b.spine.rotation.x -= 0.3 * f; } }
 if (a.act) { r.root.position.y += a.up || 0; r.root.rotation.y += a.act === 'change' ? a.spin || 0 : 0; ACTS[a.act]?.(r.bones, now, a, r); }
 if (a.held && a.held.visible) { a.held.position.set(0.3, 4.05 - a.duck * 1.9, -0.75 + a.kick * 0.3); a.held.rotation.set(a.pitch + a.kick * 0.2, 0, 0); handsOn(r, a.held, gun.LOOKS[a.gun.k].grip, gun.LOOKS[a.gun.k].fore); }
 if (a.rise < 1 && a.from) { r.root.rotation.set(0, a.yaw, 0); r.root.scale.setScalar(BIG); rise(r, a.from, a.rise); }
};
/** where the shadow at the feet falls: away from the lamp that shines on this place, up the wall when one is near */
const mp = V(), mark = a => {
 const u = a.rig.mark.material.userData.u; a.rig.bones.hips.getWorldPosition(mp);
 if (now > (a.markT || 0) || !a.way) { a.markT = now + 0.1 + Math.random() * 0.03; const got = lampAt(mp, a.lamp), best = got && got.l; a.litTo = got ? Math.min(1, 0.45 + got.k * 0.5) : 0; // no light, no shadow
  a.lamp = best; const w = best ? V(mp.x - best.light.position.x, 0, mp.z - best.light.position.z) : V(0.4, 0, 1), h = best ? Math.max(1, best.light.position.y - a.p1.y - 2) : 9, f = Math.max(0.35, Math.min(0.95, w.length() / h)); w.setY(0); if (w.lengthSq() < 0.01) w.set(0, 0, 1); a.wayTo = w.normalize().multiplyScalar(f); a.way ||= a.wayTo.clone();
  const g = cast(mp, {x: 0, y: -1, z: 0}, 14, Q.solid); a.floor = g ? mp.y - g.timeOfImpact : a.p1.y;
  const q = a.wayTo.clone().normalize(), hit = cast({x: mp.x, y: a.floor + 1.2, z: mp.z}, q, TALL * f + 1, Q.wall || Q.see); a.wall = hit && Math.abs(hit.normal.y) < 0.3 ? [hit.normal.x, hit.normal.z, hit.normal.x * (mp.x + q.x * hit.timeOfImpact) + hit.normal.z * (mp.z + q.z * hit.timeOfImpact)] : [0, 0, -999]; }
 // the edge glows with every move, whoever stands still has only a trace of it
 { const w = a.on === 'fall' ? 0.6 : 0.14 + 0.5 * Math.min(1, a.fast / CFG.WalkSpeed); a.edge = (a.edge ?? w) + (w - (a.edge ?? w)) * 0.08; a.lit = (a.lit ?? a.litTo) + (a.litTo - (a.lit ?? a.litTo)) * 0.14; a.rig.edge.material.opacity = a.edge * a.lit; a.rig.mark.material.opacity = 0.84 * a.lit; }
 if (a.lit < 0.03) a.rig.mark.visible = a.rig.edge.visible = false;
 a.way.lerp(a.wayTo, 0.12); u.way.value.set(a.way.x, a.way.z); u.floor.value = a.ground && a.on === 'alive' ? a.rig.root.position.y : a.floor; u.wall.value.set(...a.wall);
};
/** view: whose eyes. xray: everybody green */
export const drawAll = (k, view, xray, first) => {
 const eyeAt = view ? eye(view) : V(0, 5, 0);
 for (const a of G.all) {
  if (a.on === 'wait' || a.on === 'out') { a.rig.root.visible = false; continue; }
  if (a.limp) drawLimp(a.limp, k); else place(a, k);
  const mine = a === view; a.rig.root.visible = !(mine && first) && (mine || first || !G.cam || !view || G.stage || a.act || Math.hypot(a.p1.x - G.cam.x, a.p1.z - G.cam.z) > 3.6); // nobody stands in the picture
  if (a.team === 'Hunter') setLook(a.rig, 'robot');
  else if (G.phase === 'change' && a.act !== 'change' && show.st.fade > 0) setLook(a.rig, 'glass', 0, mine || show.st.fade < 0.5, 1 - (mine ? 0.86 : 0.99) * show.st.fade, show.st.fade * (mine ? 0.9 : 0.4));
  else if (/^(lobby|pick|change)$/.test(G.phase) || G.stage) setLook(a.rig, 'green');
  else if (a.on === 'limp' || xray || now < a.green) setLook(a.rig, 'green');
  else if (a.pull > 0) setLook(a.rig, 'green'); // whoever works on a job can be seen by everybody
  else if (mine) setLook(a.rig, 'glass', 0, true, 0.14, 0.9);
  else if (!view || view.team === 'Hider' || G.phase === 'over') { const d = eyeAt.distanceTo(a.p1); setLook(a.rig, 'glass', 0, false, 0.012, (a.limp ? 0.75 : 0.42) * Math.max(0.25, 1 - d / 60)); } // friends: only an edge, so watch out
  else { const d = eyeAt.distanceTo(a.p1), seen = CFG.HiderSeen * Math.max(0, 1 - d / CFG.HiderSeenFar); setLook(a.rig, 'glass', a.vis * (now - a.shotT < 0.7 ? 1 : Math.max(0, 1 - d / Math.max(0.01, CFG.ShimmerRange))), false, seen * 0.08, seen * 1.6); }
  if (a.rig.root.visible && a.rig.mark.visible) mark(a);
 }
};
