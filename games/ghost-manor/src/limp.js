// The last hit: a jerk, then a limp body that flies and falls. No blood: it ends in a puff of confetti.
import {T, R, world, GR} from './world.js';
import {CFG} from './config.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
// bone: [hangs on, from, to, radius, bends like a hinge between]
const PARTS = {
 hips: [null, V(0, -0.1), V(0, 0.35), 0.36], chest: ['hips', V(0, -0.1), V(0, 0.55), 0.4], head: ['chest', V(0, 0.2), V(0, 0.45), 0.36],
 armR: ['chest', V(0, -0.1), V(0, -1), 0.17], foreR: ['armR', V(0, -0.1), V(0, -1.35), 0.13, [0, 2.5]], armL: ['chest', V(0, -0.1), V(0, -1), 0.17], foreL: ['armL', V(0, -0.1), V(0, -1.35), 0.13, [0, 2.5]],
 legR: ['hips', V(0, -0.15), V(0, -1.3), 0.23], shinR: ['legR', V(0, -0.1), V(0, -1.4), 0.16, [-2.4, 0]], legL: ['hips', V(0, -0.15), V(0, -1.3), 0.23], shinL: ['legL', V(0, -0.1), V(0, -1.4), 0.16, [-2.4, 0]]
};
const G = (GR.limp << 16) | (GR.wall | GR.prop | GR.door);
/** rig: the body as it stands. v: its speed. dir: where the shot goes, part: bone that was hit */
export const goLimp = (rig, v, dir, part, power = 1, soft) => {
 rig.root.updateMatrixWorld(true);
 const B = {}, m = new T.Matrix4(), p = V(), q = new T.Quaternion(), s = V();
 for (const [n, [up, a0, b0, r0, lim]] of Object.entries(PARTS)) {
  const a = a0.clone().multiplyScalar(CFG.Big), b = b0.clone().multiplyScalar(CFG.Big), r = r0 * CFG.Big;
  rig.bones[n].matrixWorld.decompose(p, q, s);
  const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setRotation(q).setLinvel(v.x, v.y, v.z).setAngularDamping(2.2).setLinearDamping(0.15).setCcdEnabled(true)),
   mid = a.clone().add(b).multiplyScalar(0.5), h = a.distanceTo(b) / 2;
  world.createCollider(R.ColliderDesc.capsule(h, r).setTranslation(mid.x, mid.y, mid.z).setDensity(1).setFriction(0.8).setRestitution(0.4).setCollisionGroups(G), body);
  B[n] = {body, p0: p.clone(), p1: p.clone(), q0: q.clone(), q1: q.clone()};
  if (!up) continue;
  const at = V().setFromMatrixPosition(rig.bones[n].matrixWorld).applyMatrix4(m.copy(rig.bones[up].matrixWorld).invert()).multiplyScalar(CFG.Big); // the body is bigger than the drawing, its parts are not stretched
  const o = {x: 0, y: 0, z: 0}, j = lim ? R.JointData.revolute(at, o, {x: 1, y: 0, z: 0}) : R.JointData.spherical(at, o);
  if (lim) { j.limitsEnabled = true; j.limits = lim; }
  world.createImpulseJoint(j, B[up].body, body, true).setContactsEnabled(false);
 }
 const J = CFG.JerkForce * power, d = V(dir.x, 0, dir.z).normalize(), hit = B[part] || B.chest;
 const l = {rig, B, vy: 0, thud: 0, t: 0, jerks: soft ? 0 : 3, J, d};
 for (const o of Object.values(B)) { const k = o.body.mass(); o.body.applyImpulse({x: d.x * 17 * J * k, y: 19 * J * k, z: d.z * 17 * J * k}, true); }
 const k = hit.body.mass(); hit.body.applyImpulse({x: d.x * 34 * J * k, y: 12 * J * k, z: d.z * 34 * J * k}, true);
 return l;
};
export const stepLimp = l => {
 l.t += 1 / 60; const vy = l.B.chest.body.linvel().y; l.thud = l.vy < -22 && vy > l.vy * 0.4 ? -l.vy : 0; l.vy = vy;
 // the jerk: arms and legs are thrown about three times, weaker each time
 if (l.jerks && l.t > (3 - l.jerks) * 0.09) {
  const f = (l.jerks-- / 3) * 16 * l.J, r = () => (Math.random() - 0.5) * 2;
  for (const n of ['armR', 'armL', 'foreR', 'foreL', 'legR', 'legL', 'shinR', 'shinL', 'head']) { const b = l.B[n].body, w = b.angvel(); b.setAngvel({x: w.x + r() * f, y: w.y + r() * f, z: w.z + r() * f}, true); }
 }
 for (const o of Object.values(l.B)) { const t = o.body.translation(), q = o.body.rotation(), v = o.body.linvel(), sp = Math.hypot(v.x, v.y, v.z); if (sp > 85) { const f = 85 / sp; o.body.setLinvel({x: v.x * f, y: v.y * f, z: v.z * f}, true); } o.p0.copy(o.p1); o.q0.copy(o.q1); o.p1.set(t.x, t.y, t.z); o.q1.set(q.x, q.y, q.z, q.w); }
};
const M = new T.Matrix4(), W = new T.Matrix4(), one = V(1, 1, 1), p = V(), q = new T.Quaternion(), s = V();
export const drawLimp = (l, k) => {
 l.rig.root.position.set(0, 0, 0); l.rig.root.rotation.set(0, 0, 0); l.rig.root.updateMatrixWorld(true);
 for (const [n, o] of Object.entries(l.B)) {
  const b = l.rig.bones[n]; b.parent.updateWorldMatrix(true, false);
  W.compose(p.lerpVectors(o.p0, o.p1, k), q.slerpQuaternions(o.q0, o.q1, k), one); M.copy(b.parent.matrixWorld).invert().multiply(W).decompose(b.position, b.quaternion, s);
 }
};
export const middle = l => l.B.chest.p1;
export const push = (l, dir, f) => { for (const o of Object.values(l.B)) o.body.applyImpulse({x: dir.x * f * 0.2, y: Math.abs(f) * 0.08, z: dir.z * f * 0.2}, true); };
export const endLimp = l => { for (const o of Object.values(l.B)) world.removeRigidBody(o.body); };
