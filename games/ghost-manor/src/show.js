// The show round a round: the green lobby, the light that picks a hunter, the change into a robot, the victory stage.
// Everything happens in the hall, on the places of SPAWN.Hunter: they are free in every house.
import {T, scene, now, cast, Q, toss, resetProps} from './world.js';
import {SPAWN} from './mapdata.js';
import {G, become, put, shove, getUp} from './game.js';
import {parts, dropParts, gasp, loseHat, ACTS} from './rig.js';
import {endLimp} from './limp.js';
import * as gun from './guns.js';
import {play} from './sound.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, ON = 3.3, DOWN = 3.8;
/** seconds of each part */
export const LONG = {lobby: 6.5, pick: 3,  change: 5.6, end: 14};
export const st = {c: V(), f: 1, cones: [], cuts: 0};
/** the middle of the stage and the side with more room: there stands the camera */
const stage = () => { const l = SPAWN.Hunter; st.c.set(0, 0, 0); for (const p of l) st.c.add(V(...p)); st.c.multiplyScalar(1 / l.length); const far = s => cast(st.c.clone().setY(5), V(0, 0, s), 40, Q.solid)?.timeOfImpact ?? 40; st.f = far(1) > far(-1) ? 1 : -1; };
const face = a => { a.yaw = st.f < 0 ? 0 : Math.PI; a.v.set(0, 0, 0); a.p0.copy(a.p1); a.duck = 0; };
/** n people in a row, dz in front of the middle */
const row = (l, dz, w) => l.forEach((a, i) => { put(a, st.c.x + (i - (l.length - 1) / 2) * w, st.c.y + 0.05, st.c.z + st.f * dz); face(a); });
const cones = n => {
 while (st.cones.length < n) {
  const g = new T.Group(), m = o => new T.MeshBasicMaterial({color: 0xfff0b0, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false});
  const c = new T.Mesh(new T.CylinderGeometry(0.5, 2.3, 9.5, 28, 1, true), m(0.16)), d = new T.Mesh(new T.CircleGeometry(2.3, 32).rotateX(-Math.PI / 2), m(0.5)); c.position.y = 4.75; d.position.y = 0.06; g.add(c, d); g.visible = false; scene.add(g); st.cones.push(g);
 }
 return st.cones;
};
export const start = () => {
 stage(); G.stage = false; for (const c of st.cones) c.visible = false;
 const l = G.all, from = SPAWN.Hunter.slice(0, 8).sort((p, q) => (q[2] - p[2]) * st.f || Math.abs(p[0] - st.c.x) - Math.abs(q[0] - st.c.x)); // whoever plays stands in front: there the camera has room
 [...l].sort((a, b) => !!b.me - !!a.me).forEach((a, i) => { const p = from[i % from.length]; put(a, p[0], p[1] + 0.05, p[2]); a.act = null; face(a); a.look = a.yaw; if (a.me) a.look = a.yaw += Math.PI; }); // whoever plays looks at the others, with the open hall behind the camera
 if (G.fast) { for (const a of l) if (a.will === 'Hunter') robot(a); return begin(); }
 G.phase = 'lobby'; G.t = LONG.lobby;
};
const chosen = () => G.all.filter(a => a.will === 'Hunter');
/** becomes a hunter on the spot */
const robot = a => { const p = a.p1.clone(), y = a.yaw, k = a.look; dropParts(a.rig); become(a, 'Hunter', G.all.filter(b => b.team === 'Hunter').length); put(a, p.x, p.y, p.z); a.yaw = y; a.look = k; };
const begin = () => {
 if (G.fast) { row(G.all.filter(a => a.team === 'Hider'), 7, 2.2); row(G.all.filter(a => a.team === 'Hunter'), -3.4, 4.6); for (const a of G.all) if (a.team === 'Hider') a.look = a.yaw; }
 for (const a of G.all) { if (a.team === 'Hider') gasp(a.rig, false); if (a.act) { a.act = null; if (a.brain) a.brain.wait = 0; } a.up = 0; if (a.held) a.held.visible = true; if (a.team === 'Hunter') { a.look = a.yaw; a.pitch = 0; } else a.pitch = Math.max(-0.5, Math.min(0.5, a.pitch)); }
 G.phase = 'hide'; G.t = G.hideT; play('bell', null, 0.7); if (G.me) G.say(!G.fast ? '' : G.me.team === 'Hider' ? `You are see-through now. Run and hide! Then do any ${G.need} jobs, M is the map` : 'You are the robot. Wait until you have started up', 5);
};
/** bots before the hunt: they stroll and hop, push each other for fun, and back away from whoever changes */
const stroll = t => {
 const star = G.phase === 'change' ? chosen()[0] : null;
 for (const a of G.all) if (a.brain && a.on === 'alive' && a.act !== 'change' && a.act !== 'gulp') {
  a.inp0 = {};
  if (star) {
   if (t > 4) { a.act = null; a.run = true; continue; } // now they run
   a.run = false; const x = star.p1.x - a.p1.x, z = star.p1.z - a.p1.z, d = Math.hypot(x, z) || 1; a.look = Math.atan2(-x, -z); if (d < 9) { a.inp0 = {x: -x / d * 0.45, z: -z / d * 0.45}; a.act = null; } else { a.act = 'scared'; a.yaw = a.look; }
   continue;
  }
  if (now > (a.idle || 0)) { a.idle = now + 0.6 + Math.random() * 1.6; const p = SPAWN.Hunter[(Math.random() * SPAWN.Hunter.length) | 0]; a.to = Math.random() < 0.6 ? p : null; a.inp0.jump = Math.random() < 0.35; if (Math.random() < 0.12) { const b = G.all.find(b => b !== a && b.on === 'alive' && !b.act && a.p1.distanceTo(b.p1) < 4 && !(b.me && b.falls)); if (b) { a.look = a.yaw = Math.atan2(a.p1.x - b.p1.x, a.p1.z - b.p1.z); shove(a); } } }
  if (a.to) { const x = a.to[0] - a.p1.x, z = a.to[2] - a.p1.z, d = Math.hypot(x, z); if (d > 1.5) { a.inp0.x = x / d * 0.55; a.inp0.z = z / d * 0.55; } }
 }
};
/** the player's head turns to whoever was chosen, once, softly; a move of the mouse stops it */
const turnTo = (m, p) => { if (!st.turn) return; if (st.look !== undefined && Math.abs(m.look - st.look) > 1e-4) { st.turn = 0; return; } let d = Math.atan2(m.p1.x - p.x, m.p1.z - p.z) - m.look - Math.min(0.75, 5 / Math.max(5, m.p1.distanceTo(p))); d = Math.atan2(Math.sin(d), Math.cos(d)); m.look += d * 0.07; st.look = m.look; if (Math.abs(d) < 0.05) st.turn = 0; };
/** one step of 1/60 s */
export const step = () => {
 const t = LONG[G.phase] - G.t, was = t - 1 / 60, at = x => was < x && t >= x; G.count = '';
 if (/lobby|pick|change/.test(G.phase)) stroll(t);
 if (G.phase === 'lobby') {
  const c = Math.ceil(G.t); if (c <= 3 && c > 0) { G.count = c; if (st.last !== c) { st.last = c; play('tick', null, 1, 80, 0.7 + (3 - c) * 0.12); play('lever', null, 0.25); } }
  if (G.t <= 0) {
   st.last = 0; G.phase = 'pick'; G.t = LONG.pick; st.turn = 0; cones(chosen().length); play('bell', null, 0.8);
   st.hops = chosen().map((w, k) => { const n = 11 + k * 2, l = []; let last = -1; for (let i = 0; i < n; i++) { let j; do j = (Math.random() * G.all.length) | 0; while (j === last); last = j; l.push([2.1 * ((i + 1) / n) ** 1.7, i === n - 1 ? G.all.indexOf(w) : j]); } if (l[n - 2][1] === l[n - 1][1]) l[n - 2][1] = (l[n - 1][1] + 1) % G.all.length; st.cones[k].on = null; return l; });
   G.say(chosen().length > 1 ? 'Who are the robots?' : 'Who is the robot?', 2.2);
  }
 } else if (G.phase === 'pick') {
  if (t < 0.8) G.count = 'START!';
  if (at(2.15)) { st.turn = 1; st.look = undefined; } if (G.me && !chosen().includes(G.me) && chosen()[0]) turnTo(G.me, chosen()[0].p1);
  st.hops.forEach((l, k) => { for (const [i, [w, j]] of l.entries()) if (at(w)) { const c = st.cones[k], a = G.all[j]; c.visible = true; c.on = a; if (i < l.length - 1) { play('tick', null, 0.7, 80, 0.9 + (i % 3) * 0.12); a.sqv += 1.6; } else { if (a.on === 'fall') getUp(a); a.act = 'gulp'; a.v.set(0, 0, 0); gasp(a.rig, true); a.sqv -= 3; play('lever', null, 0.7); if (!k) G.say(chosen().map(b => (b.me ? 'You' : b.name)).join(' and ') + (chosen().length > 1 ? ' are the robots!' : chosen()[0].me ? ' are the robot!' : ' is the robot!'), 4); } } });
  if (G.t <= 0) { G.phase = 'change'; G.t = LONG.change; const l = chosen(); for (const c of st.cones) c.visible = false; for (const a of l) { a.act = 'change'; a.actT = 0; a.bits = parts(a.rig, l.indexOf(a) % 4); a.look0 = a.look; } for (const a of G.all) if (!l.includes(a)) gasp(a.rig, true); }
 } else if (G.phase === 'change') {
  st.fade = sm((t - 4.1) / 1.1); if (at(4.1)) { play('giggle', null, 0.6); G.say(G.me?.team === 'Hider' ? 'You fade away. Run!' : '', 3); }
  for (const [n, a] of chosen().entries()) {
   a.actT = t; const o = n * 0.05, F = V(-Math.sin(a.yaw), 0, -Math.cos(a.yaw)); a.v.set(0, 0, 0);
   // whoever changes sees it from the front, the camera swings round
   if (a.me) { const w = a.yaw + Math.PI - 0.5 + t * 0.12; let d = w - a.look; d = Math.atan2(Math.sin(d), Math.cos(d)); a.look += d * 0.06; a.pitch += (-0.06 - a.pitch) * 0.06; }
   a.up = t < ON + 0.2 ? sm((t - 0.2) / 0.9) * 2.6 + Math.sin(t * 5) * 0.12 * sm(t - 0.4) : 2.6 * Math.max(0, 1 - ((t - ON - 0.2) / (DOWN - ON - 0.2)) ** 2); a.spin = Math.PI * 6 * sm((t - 0.8) / 2.6);
   if (at(0.2)) play('whirr', null, 0.5, 80, 0.7); if (at(0.9)) play('finale', null, 0.5);
   for (const [i, b] of (a.bits || []).entries()) {
    const s = 0.8 + i * 0.125 + o, k = Math.max(0, Math.min(1, (t - s) / 0.45)), e = 1 - k * k; b.m.visible = t > s; b.m.scale.set(1.5, 1.06, 1.5); // over the soft body, which is thicker
    b.m.position.copy(b.from).multiplyScalar(e); b.m.rotation.set(b.turn.x * e, b.turn.y * e, b.turn.z * e);
    if (at(s + 0.45)) { b.m.getWorldPosition(b.p); gun.sparks(b.p, F.clone().setY(0.3), 0xffc23b, 5, 11); play('metal', null, 0.3 + i * 0.012, 80, 0.8 + i * 0.045); a.sqv += i % 2 ? 1.1 : -1.1; }
   }
   if (at(2.75)) { const h = loseHat(a.rig); if (h) { toss(h.m, h.p, h.q, {x: 6 - n * 12, y: 46, z: 9}, {x: 7, y: 9, z: 5}, 0.5, 0.2); play('boing', null, 0.6); } }
   if (at(ON)) { robot(a); a.bits = null; a.act = 'change'; a.actT = t; a.held.visible = false; const p = a.p1.clone(); p.y += 5; p.addScaledVector(F, 1.5); gun.muzzle(p); gun.sparks(p, F.clone().setY(0.4), 0xff5a2a, 22, 20); play('pan', null, 0.8, 80, 0.6); play('boing', null, 0.3, 80, 0.6); st.shake = 1; }
   if (at(DOWN)) { a.sqv -= 5.5; gun.puff(a.p1.clone().setY(a.p1.y + 0.3), 14, 12, 2.2, 0.2); play('crash', null, 0.5, 80, 0.5); play('soft', null, 1, 80, 0.6); st.shake = 1.6; }
   if (at(4.5)) { a.held.visible = true; play('pump', null, 0.8); }
  }
  if (G.t <= 0) { st.fade = 1; begin(); }
 } else if (G.phase === 'over' && G.me) {
  const e = now - G.endT; if (!G.stage && e > 1.5) victory();
  if (G.stage) { const l = G.all.filter(a => a.team === G.result.who); if (now > (st.next || 0)) { st.next = now + (G.result.who === 'Hider' ? 0.75 : 1.5); const a = l[(Math.random() * l.length) | 0], p = a.p1.clone().add(V(Math.random() * 4 - 2, 7, 0)); gun.confetti(p, G.result.who === 'Hider' ? 60 : 30); } }
 }
};
/** the winners dance in front, the others hang their heads behind them */
const victory = () => {
 stage(); G.stage = true; G.say('', 0); resetProps(); st.next = 0; const who = G.result.who;
 for (const a of G.all) { const p = a.paint; if (a.limp) { endLimp(a.limp); a.limp = null; } become(a, a.team, a.team === 'Hunter' && p < 4 ? p : a.i, a.team === 'Hunter' && p === 4); if (a.held) { a.held.removeFromParent(); a.held = null; } a.guns = {}; a.gun = null; a.inp = {}; a.act = a.team === who ? (who === 'Hider' ? 'party' : 'robo') : 'sad'; }
 const won = G.all.filter(a => a.team === who); row(won, 1.5, 2.6); G.all.filter(a => a.team !== who).forEach((a, i) => { row([a], -0.8 - (i >> 1) * 0.9, 0); put(a, st.c.x + (i % 2 ? -1 : 1) * Math.min(9.6, won.length * 1.3 + 1.4 + (i >> 1) * 1.7), st.c.y + 0.05, st.c.z - st.f * (0.8 + (i >> 1) * 0.9)); face(a); }); // the losers stand at both sides
 play(who === 'Hider' ? 'dance' : 'robo', null, 0.6);
};
/** camera of the show: true while it is running */
export const film = (cam, dt) => {
 if (!G.stage) return false;
 const c = st.c, e = now - G.endT - 1.5, n = G.all.filter(q => q.team === G.result.who).length, a = Math.sin(e * 0.4) * 0.32, d = 9 + n * 0.3 + sm(e / 1.8) * (2.5 + n * 0.5), h = 2.4 + sm(e / 1.8) * 1.6, from = V(), to = V(c.x, c.y + 3.7, c.z + st.f * 2.2);
 from.set(to.x + Math.sin(a) * d, c.y + h, to.z + st.f * Math.cos(a) * d); const w = from.clone().sub(to), L = w.length(); w.normalize(); // the whole row has to be seen, not only its middle
 let far = L; for (const s of [-1, 0, 1]) { const q = to.clone(); q.x += s * Math.min(8, G.all.length * 1.2); const v = from.clone().sub(q), m = v.length(), hit = cast(q, v.divideScalar(m), m + 0.8, Q.solid); if (hit) { const v2 = Math.max(0, hit.timeOfImpact - 0.8) / m * L; far = Math.min(far, s ? Math.max(8, v2) : v2); } } if (far < L) from.copy(to).addScaledVector(w, Math.max(1.5, far));
 cam.position.copy(from); cam.lookAt(to); if (Math.abs(cam.fov - 58) > 0.01) { cam.fov = 58; cam.updateProjectionMatrix(); } return true;
};
/** shaking floor when a robot lands, and the light that follows whoever it is on */
export const draw = (cam, dt) => { st.shake = (st.shake || 0) * Math.exp(-dt * 6); if (st.shake > 0.01) { cam.position.x += Math.sin(now * 71) * st.shake * 0.12; cam.position.y += Math.sin(now * 93) * st.shake * 0.12; } for (const c of st.cones) if (c.visible && c.on) c.position.copy(c.on.p1); };
/** how dark the house gets while the light picks */
export const dim = () => (G.phase === 'pick' ? 0.6 : G.phase === 'change' ? 0.85 : 1);
export {ACTS};
