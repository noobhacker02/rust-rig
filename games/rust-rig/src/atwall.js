// A gun or a tool in front of a wall: first it is pulled back, then the muzzle goes up across the chest.
// For the own view (players.js) and for the body the others see (body.js). Measured on the real shape: nothing of it is ever in the wall.
import {V, min, max, lerp, smooth, ease, clamp} from './core.js';
import {near, segHit} from './world.js';

const v3 = () => new V.Vector3(),
 [a_, b_, c_, pw, p0] = Array.from({length: 5}, v3),
 [q0, qw, qs] = Array.from({length: 3}, () => new V.Quaternion()),
 m_ = new V.Matrix4(),
 N = 9,
 WIDE = {crossbow: 1},
 W = [];
/** the outline of what is in the hand, once: in nine pieces along it, four corners each, in the axes of the hand that holds it */
export function outline(g, lv = 0) {
 const u = g.userData;
 if (u.ol && u.olv === lv) return u.ol;
 const l = [];
 let z0 = 9,
  z1 = -9;
 const walk = (o, m) => {
  if (!o.visible && o !== g) return;
  o.updateMatrix();
  const t = new V.Matrix4().multiplyMatrices(m, o.matrix),
   q = o.isMesh && o.geometry.attributes.position;
  if (q)
   for (let i = 0; i < q.count; i++) {
    a_.fromBufferAttribute(q, i).applyMatrix4(t);
    l.push(a_.x, a_.y, a_.z);
    z0 = min(z0, a_.z);
    z1 = max(z1, a_.z);
   }
  for (const c of o.children) walk(c, t);
 };
 walk(g, new V.Matrix4());
 const B = Array.from({length: N}, () => [9, -9, 9, -9]),
  h = (z1 - z0) / N;
 for (let i = 0; i < l.length; i += 3) {
  const b = B[clamp(((l[i + 2] - z0) / h) | 0, 0, N - 1)];
  b[0] = min(b[0], l[i]);
  b[1] = max(b[1], l[i]);
  b[2] = min(b[2], l[i + 1]);
  b[3] = max(b[3], l[i + 1]);
 }
 u.olv = lv;
 u.ol = [];
 B.forEach((b, i) => {
  if (b[0] < 9) for (const x of [b[0], b[1]]) for (const y of [b[2], b[3]]) for (const z of i === N - 1 ? [z0 + i * h, z1] : [z0 + i * h]) u.ol.push(x, y, z);
 });
 return u.ol;
}
/** how far the thing reaches ahead of the hand when it is turned like q */
function ahead(ol, q) {
 let f = 0;
 for (let i = 0; i < ol.length; i += 3) f = max(f, -a_.set(ol[i], ol[i + 1], ol[i + 2]).applyQuaternion(q).z);
 return f;
}
/** up across the chest: d where the muzzle points, flat against the body when that is thinner */
function upright(kind, id, body, q) {
 const flat = (kind === 'long' || (body && kind === 'short')) && !WIDE[id];
 c_
  .set(!body ? -0.2 : kind === 'tool' ? 0.12 : -0.12, 0.95, kind === 'short' && !body ? -0.3 : -0.04)
  .normalize()
  .negate();
 // the top of the gun: to the right, or towards the face
 b_.set(flat ? 1 : 0, 0, flat ? 0.12 : 1);
 b_.addScaledVector(c_, -b_.dot(c_)).normalize();
 a_.crossVectors(b_, c_);
 return q.setFromRotationMatrix(m_.makeBasis(a_, b_, c_));
}
/**
 * Moves the thing out of the wall. pos and q: where it would be, x right, y up, -z ahead of `frame`; both are changed.
 * eye: seen from there. kind: long, short, tool. st: keeps how far it is up (st[slot])
 */
export function atWall(st, slot, id, kind, ol, pos, q, frame, ex, ez, d, at) {
 W.length = 0;
 const R = 1.45;
 near(ez - R, ez + R, w => {
  if (w.tall && (w.box ? w.x0 < ex + R && w.x1 > ex - R && w.z0 < ez + R && w.z1 > ez - R : Math.hypot(w.x - ex, w.z - ez) < w.r + R)) W.push(w);
 });
 const was = st[slot] || 0;
 if (!W.length && was < 0.002) return (st[slot] = 0);
 p0.copy(pos);
 q0.copy(q);
 upright(kind, id, !!at.body, qw);
 pw.set(at.x, at.y, -max(0.02, 0.29 - ahead(ol, qw)) + (at.z || 0));
 // a wall on the right: in front of the belly, there is no room beside the hip
 if (at.body && W.length) {
  let n = 9;
  for (const w of W) {
   const x = w.box ? clamp(ex, w.x0, w.x1) - ex : w.x - ex,
    z = w.box ? clamp(ez, w.z0, w.z1) - ez : w.z - ez,
    l = Math.hypot(x, z) - (w.box ? 0 : w.r);
   if (l < n) ((n = l), b_.set(x, 0, z).normalize());
  }
  const r = clamp(b_.applyQuaternion(qs.setFromRotationMatrix(frame).invert()).x * 1.6, 0, 1);
  pw.x = lerp(at.x, -0.02, r);
  pw.z -= (at.z || 0) * r;
 }
 const put = k => {
  const u = smooth(0.12, 1, k);
  pos.copy(p0);
  // back along the barrel first
  pos.z += (at.back ?? 0.14) * smooth(0, 0.4, k);
  pos.lerp(pw, u);
  q.slerpQuaternions(q0, qw, u);
 };
 const hit = (k, air) => {
  put(k);
  m_.compose(pos, q, a_.set(1, 1, 1)).premultiply(frame);
  for (let i = 0; i < ol.length; i += 3) {
   a_.set(ol[i], ol[i + 1], ol[i + 2]).applyMatrix4(m_);
   const x = a_.x - ex,
    z = a_.z - ez,
    l = Math.hypot(x, z) || 1,
    f = 1 + air / l;
   for (const w of W) if (segHit(ex, ez, ex + x * f, ez + z * f, w)) return true;
  }
  return false;
 };
 /** how far it has to come up to leave so much air */
 const need = air => {
  if (!W.length || !hit(0, air)) return 0;
  for (let i = 1; i <= 10; i++)
   if (!hit(i / 10, air)) {
    let a = (i - 1) / 10,
     b = i / 10;
    for (let n = 0; n < 4; n++) {
     const m = (a + b) / 2;
     if (hit(m, air)) a = m;
     else b = m;
    }
    return b;
   }
  return 1;
 };
 // a hand's breadth before the wall it starts by itself, and it is never later than the wall
 // and once one stands or aims elsewhere than where the arm was in a wall, it may come down again. Not while standing still: it would go up and down there
 const at0 = (st[slot + 'q'] ??= {now: [0, 0, 0, 0, 0], deep: [0, 0, 0, 0, 0]});
 a_.set(0, 0, -1).applyQuaternion(q0).transformDirection(frame);
 const n5 = at0.now,
  o5 = at0.deep;
 ((n5[0] = ex), (n5[1] = ez), (n5[2] = a_.x), (n5[3] = a_.y), (n5[4] = a_.z));
 if (st[slot + 'x'] > 0 && (Math.hypot(ex - o5[0], ez - o5[1]) > 0.12 || a_.x * o5[2] + a_.y * o5[3] + a_.z * o5[4] < 0.985))
  st[slot + 'x'] = max(0, st[slot + 'x'] - 1.5 * d);
 const more = st[slot + 'x'] || 0,
  k = (st[slot] = max(lerp(was, need(0.13), ease(11, d)), need(0.015), more));
 put(k);
 if (!W.length || k < 0.02) st[slot + 'x'] = 0;
 // a wall at the side: it does not help to lift it, it has to come away from there
 if (k > 0.9) {
  push(ol, m_.compose(pos, q, a_.set(1, 1, 1)).premultiply(frame), ex, ez, 0.015);
  if (P.x || P.z) pos.add(a_.set(P.x, 0, P.z).applyQuaternion(qs.setFromRotationMatrix(frame).invert()));
 }
 return k;
}
/** how it has to move to be out of all walls: in P */
const P = {x: 0, z: 0};
function push(ol, m, ex, ez, air) {
 P.x = P.z = 0;
 for (const w of W) {
  let nx = 0,
   nz = 0,
   far = 0;
  if (w.box) {
   // the side of the wall on which the eye is
   const dx = max(w.x0 - ex, 0, ex - w.x1),
    dz = max(w.z0 - ez, 0, ez - w.z1);
   if (dx > dz) nx = ex > w.x1 ? 1 : -1;
   else nz = ez > w.z1 ? 1 : -1;
  } else {
   const l = Math.hypot(ex - w.x, ez - w.z) || 1;
   nx = (ex - w.x) / l;
   nz = (ez - w.z) / l;
  }
  const at = w.box ? (nx ? nx * (nx > 0 ? w.x1 : w.x0) : nz * (nz > 0 ? w.z1 : w.z0)) : nx * w.x + nz * w.z + w.r;
  for (let i = 0; i < ol.length; i += 3) {
   a_.set(ol[i], ol[i + 1], ol[i + 2]).applyMatrix4(m);
   a_.x += P.x;
   a_.z += P.z;
   // only what is before or behind this very wall, not beside it
   if (w.box && (nx ? a_.z < w.z0 || a_.z > w.z1 : a_.x < w.x0 || a_.x > w.x1)) continue;
   if (!w.box && Math.hypot(a_.x - w.x, a_.z - w.z) > w.r + air) continue;
   far = max(far, at + air - (a_.x * nx + a_.z * nz));
  }
  far = min(far, 0.3);
  P.x += nx * far;
  P.z += nz * far;
 }
}
/** where the arm really held it (m: in the world). Still in a wall: next time further up. How far in, in metres */
export function atWallCheck(st, slot, ol, m, ex, ez) {
 if (!W.length) return 0;
 push(ol, m, ex, ez, 0);
 const deep = Math.hypot(P.x, P.z);
 if (deep > 0.01) {
  st[slot + 'x'] = min(1, max(st[slot] || 0, st[slot + 'x'] || 0) + 0.1);
  const q5 = st[slot + 'q'];
  if (q5) for (let i = 0; i < 5; i++) q5.deep[i] = q5.now[i];
 }
 return deep;
}
