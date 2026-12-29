// Climbing into the truck and out of it: take the handle, step back while the door swings, up on the step, in, pull it shut.
// Over the side of the bed with both hands on the rail. Only looks, when somebody sits is up to players.js.
import {V, sin, cos, min, max, abs, PI, clamp, lerp, smooth} from './core.js';
import {ground} from './world.js';
import {TR, SEATS} from './truck.js';
import {put, state, flowHands} from './hands.js';

const v3 = () => new V.Vector3(),
 qt = () => new V.Quaternion(),
 UP = new V.Vector3(0, 1, 0),
 [A, B, C, D, P, Q, h, e, g, r] = Array.from({length: 10}, v3),
 [qa, qb, qc, qd, qi, qh] = Array.from({length: 6}, qt),
 m = new V.Matrix4(),
 // the hinge of a cab door in the truck, how long it is, and the height of the rail of the bed
 HX = 1.07,
 HZ = -1.08,
 RAIL = 1.84,
 // the bar of the handle outside: from the hinge, and how high
 GRIP_L = 1.47,
 GRIP_Y = 1.425;
/** seconds until the hand is on the handle and the door may move */
export const REACH_IN = 0.2;
/** where it starts, seen from the truck, so it also works while the truck rolls */
export function boardStart(p) {
 p.ml = TR.toLocal(p.m0, p.ml || v3());
 p.mlq = (p.mlq || qt()).copy(TR.q).conjugate().multiply(p.mq);
}
const look = (q, from, to) => q.setFromRotationMatrix(m.lookAt(from, to, UP));
/** a place on the door in the truck, `l` from the hinge, `n` in front of its outside */
function onDoor(i, l, y, n, o) {
 const s = i ? 1 : -1,
  a = TR.doorA[i];
 return o.set(s * (HX + sin(a) * l + cos(a) * n), y, HZ + cos(a) * l - sin(a) * n);
}
/** one hand on `at` (in the truck), holding something that runs along `along`. False when it is out of reach */
function hold(p, i, at, along, hands, stretch) {
 const c = p.cam;
 TR.toWorld(h.copy(at), h);
 const far = h.distanceTo(c.position);
 if (far > (stretch ? 1.7 : 1.06)) return false;
 // the arm stretches out after it
 if (far > 0.95 && stretch)
  h.sub(c.position)
   .multiplyScalar(0.95 / far)
   .add(c.position);
 r.set(1, 0, 0).applyQuaternion(c.quaternion).setY(0).normalize();
 // towards the shoulder, so the sleeve ends behind the eye

 e.copy(c.position)
  .addScaledVector(r, i ? 0.24 : -0.24)
  .addScaledVector(UP, -0.36)
  .addScaledVector(g.crossVectors(UP, r), -0.12);
 e.sub(h).multiplyScalar(0.6).add(h);
 g.copy(along).applyQuaternion(TR.q);
 put(p, i, h, e, g, stretch && far > 1.06 ? 1 : 0);
 hands[i].copy(h);
 return true;
}
/** the picture of one step. `K` is lent by players.js: hL, hR, the hands on the wheel */
export function boardPose(p, d, gy, K) {
 const i = p.seat,
  s = SEATS[i],
  sd = s.side,
  inn = p.dir > 0,
  cab = i < 2,
  // first the hand goes to the handle, the door is still shut. Then everything else
  t_ = clamp(p.mt, 0, 1),
  pre = inn && cab ? REACH_IN / p.mT : 0,
  lead = pre ? min(1, t_ / pre) : 1,
  u = clamp((t_ - pre) / (1 - pre), 0, 1),
  c = p.cam,
  b = p.body,
  hands = [K.hL, K.hR],
  // facing the truck the free edge of the door is to the right of the driver's side and to the left of the other
  rear = sd < 0 ? 1 : 0;
 A.copy(p.ml);
 qa.copy(p.mlq);
 if (inn) {
  D.set(...s.eye);
  qd.identity();
  if (cab) {
   // out of the way of the door, then through the opening
   B.set(sd * clamp(abs(A.x), 1.78, 2.2), A.y, clamp(A.z, 0.72, 1.3));
   C.set(sd * 1.0, 2.02, 0.26);
   look(qb, B, P.set(sd * 1.1, 1.35, 0.1));
   // the first third: the eyes are on the handle and on the own hand that pulls it. They follow it half of its way
   onDoor(i, GRIP_L, GRIP_Y, 0.05, P).lerp(Q.set(sd * (HX + 0.05), GRIP_Y, HZ + GRIP_L), 0.5);
   look(qh, A, P);
   look(qc, C, P.set(sd * 0.1, 1.45, -1));
  } else {
   B.set(sd * 1.72, 2.35, lerp(A.z, s.eye[2], 0.6));
   C.set(sd * 1.05, 3.1, s.eye[2]);
   look(qb, B, P.set(sd * 0.7, 1.75, s.eye[2]));
   look(qc, C, P.set(0, 2.4, s.eye[2] - 0.8));
  }
 } else {
  TR.toLocal(D.set(p.x, gy + 1.64, p.z), D);
  qd.setFromAxisAngle(UP, p.yaw).premultiply(qi.copy(TR.q).conjugate());
  if (cab) {
   B.set(sd * 0.72, 1.96, 0.1);
   C.set(sd * 1.5, 1.8, 0.16);
   look(qb, B, P.set(sd * 1.7, 1.2, -0.3));
   look(qc, C, P.set(sd * 2.6, 0.9, 0.1));
  } else {
   B.set(sd * 1.0, 3.05, s.eye[2]);
   C.set(sd * 1.7, 2.4, s.eye[2] + 0.1);
   look(qb, B, P.set(sd * 3, 1.1, s.eye[2]));
   look(qc, C, P.set(sd * 1.2, 1.5, s.eye[2]));
  }
 }
 const w = smooth(0.26, 0.76, u);
 A.lerp(B, smooth(0, inn ? 0.32 : 0.42, u));
 // a step towards the handle first
 if (inn && cab) A.x -= sd * max(0, abs(A.x) - 1.72) * sin(PI * smooth(0, 0.3, u));
 C.lerp(D, smooth(0.52, 1, u));
 A.lerp(C, w);
 if (inn && cab) qa.slerp(qh, smooth(0, 0.75, lead)).slerp(qb, smooth(0.13, 0.36, u));
 else qa.slerp(qb, smooth(0, 0.34, u));
 qc.slerp(qd, smooth(0.5, 1, u));
 TR.toWorld(A, c.position);
 c.quaternion.copy(TR.q).multiply(qa.slerp(qc, w));

 // the hands
 const got = [false, false];
 if (cab) {
  const pillar = () => hold(p, rear, P.set(sd * 1.1, 1.66, 0.42), Q.set(0, 1, 0), hands),
   shut = l => hold(p, 1 - rear, onDoor(i, l, 1.46, -0.1, P), Q.set(0, 0.25, 1), hands, inn);
  if (inn) {
   if (u < 0.34) got[rear] = hold(p, rear, onDoor(i, GRIP_L, GRIP_Y, 0.05, P), Q.set(0, 0, -1), hands);
   else if (u < 0.64) got[rear] = pillar();
   if (!i && u > 0.6) {
    K.wheel(K.hL, K.hR);
    // the wheel is given in the truck
    for (const k of [0, 1]) got[k] = hands[k].distanceTo(A) < 1.06;
    if (got[0] || got[1]) K.drive(p);
    for (const k of [0, 1]) TR.toWorld(hands[k], hands[k]);

    for (const k of [0, 1]) if (!got[k]) p.dh[k].visible = false;
   }
   if (u > 0.72 && shut(1.08)) got[1 - rear] = true;
  } else {
   if (u < 0.36) got[1 - rear] = shut(1.08);
   if (u > 0.24 && u < 0.86) got[rear] = pillar();
  }
 } else if (inn ? u < 0.66 : u > 0.26 && u < 0.9)
  for (const k of [0, 1]) {
   // along the rail, the way one stands
   const z = s.eye[2] + (k === rear ? 0.24 : -0.24);
   got[k] = hold(p, k, P.set(sd * 1.13, RAIL, z), Q.set(0, 0, 1), hands);
  }
 state(p).key = 'board' + (inn ? (u < 0.34 ? 0 : u < 0.72 ? 1 : 2) : u < 0.5 ? 3 : 4);
 flowHands(p, d);

 // the body
 const sit = cab && (inn ? u > 0.62 : u < 0.36);
 let a;
 if (sit) a = {x: s.x + A.x - s.eye[0], y: s.y + A.y - s.eye[1], z: s.z + A.z - s.eye[2], yaw: 0, sit: true, lean: 0.12, headPitch: 0, mat: TR.g.matrixWorld};
 else {
  // on the ground, then a foot on the step, then in
  const up = inn ? smooth(0.3, 0.62, u) : 1 - smooth(0.4, 0.78, u),
   y0 = ground(c.position.x, c.position.z),
   y = lerp(y0, max(y0, c.position.y - (cab ? 1.3 : 1.36)), up);
  g.set(0, 0, -1).applyQuaternion(c.quaternion);
  a = {
   x: c.position.x,
   y,
   z: c.position.z,
   yaw: Math.atan2(-g.x, -g.z),
   ph: u * 7,
   spd: 1.3 * (1 - up),
   crouch: clamp((1.64 - (c.position.y - y)) / 0.62, 0, 1),
   lean: 0.3 * sin(u * PI),
   headPitch: Math.asin(clamp(g.y, -1, 1)) * 0.6,
   mat: K.ID4
  };
 }
 if (sit) for (const k of [0, 1]) if (got[k]) TR.toLocal(hands[k], hands[k]);
 if (got[0]) a.handL = K.hL;
 if (got[1]) a.handR = K.hR;
 b.anim(a);
 // and what one sees of oneself
 const yaw = p.yaw;
 g.set(0, 0, -1).applyQuaternion(c.quaternion);
 p.yaw = Math.atan2(-g.x, -g.z);
 K.own(p, false, sit ? 0 : 0.2);
 p.yaw = yaw;
}
