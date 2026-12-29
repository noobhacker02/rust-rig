// The doors of houses as real things on hinges. They swing both ways, whoever walks against an open one pushes it,
// a kick or a run bursts a shut one open, and whoever stands behind it gets it in the face.
import {G, sin, cos, abs, min, max, sign, clamp, hypot} from './core.js';
import {INTER, near} from './world.js';
import {P} from './players.js';
import {M} from './monsters.js';
import {DOOR} from './doors.js';
import {S} from './sound.js';
const MAX = 1.62,
 KNOCK = 2.6; // metres a second at which a door knocks somebody over
/** seconds from the button to the moment the hand is on the handle */
const HAND = 0.18,
 // as close as one stands to a handle to use it, and how fast one steps there
 NEAR = 0.6,
 STEP = 2.6,
 K0 = {x: 0, y: 0, z: 0, set: put3},
 K1 = {x: 0, y: 0, z: 0, set: put3};
function put3(x, y, z) {
 this.x = x;
 this.y = y;
 this.z = z;
}
let L = null,
 // the length of this step
 DT = 1 / 60;
/** a wall or a house right behind it: this door goes nowhere */
const blind = o => {
 let k = false;
 near(o.z - 1.2, o.z + 1.2, c => {
  if (c === o.c || !c.box || c.brk || c.z1 - c.z0 < 0.3 || c.x1 - c.x0 < 0.3) return;
  for (const s of [-0.5, 0.5])
   if (o.x + sin(o.yaw) * s > c.x0 && o.x + sin(o.yaw) * s < c.x1 && o.z + cos(o.yaw) * s > c.z0 && o.z + cos(o.yaw) * s < c.z1) k = true;
 });
 return k;
};
const all = () => {
 if (!L) {
  L = INTER.filter(o => o.k === 'door' && o.turn);
  for (const o of L) if (blind(o)) o.jam = true;
 }
 return L;
};
const put = (o, a) => {
 o.a = a;
 o.turn(a);
};
const shut = o => {
 put(o, 0);
 o.av = 0;
 o.wait = 0;
 o.pull = null;
 o.to = null;
 o.isOpen = false;
 o.c.off = false;
};
const free = o => {
 o.isOpen = true;
 o.c.off = true;
};
/** a point seen from the hinge: along the wall and out of the wall */
const at = (o, x, z) => {
 const dx = x - o.hx,
  dz = z - o.hz;
 return [dx * cos(o.yaw) - dz * sin(o.yaw), dx * sin(o.yaw) + dz * cos(o.yaw)];
};
const side = (o, p) => (at(o, p.x, p.z)[1] >= 0 ? 1 : -1);
/** the hand of p: opens away from them, or pulls it shut. Until the hand is there the door stays as it is */
export function useLeaf(o, p) {
 if (o.wait > 0) return;
 o.held = 0;
 o.by = p;
 // which side they stand on, and how far the handle is
 o.sd = side(o, p);
 onLeaf(o, p.x, p.z, undefined, K0, K1);
 o.far = hypot(K0.x - p.x, K0.z - p.z);
 o.wait = clamp((o.far - NEAR) / STEP, HAND, 0.75);
}
/** somebody who moves by themselves is not moved by the door */
const still = p => !p.q || abs(p.q.mx || 0) + abs(p.q.my || 0) < 0.3;
/** p goes to x, z as seen from the hinge, no further than a step */
function stepTo(o, p, x, z, d) {
 const [u, n] = at(o, p.x, p.z),
  l = hypot(x - u, z - n),
  k = min(1, (STEP * d) / (l || 1)),
  a = (x - u) * k,
  b = (z - n) * k;
 // the feet know about it
 p.stv = hypot(a, b) / DT;
 p.x += a * cos(o.yaw) + b * sin(o.yaw);
 p.z += b * cos(o.yaw) - a * sin(o.yaw);
}
/** the hand is on its way: a step to the handle. False: they are gone */
function reach(o, p, d) {
 if (p.mode !== 'foot' || p.gr || p.mv) return false;
 onLeaf(o, p.x, p.z, undefined, K0, K1);
 const l = hypot(K0.x - p.x, K0.z - p.z);
 // walked away from it, or it was too far for the arm after all
 if (l > o.far + 0.35 || (o.wait <= d && l > 1.15)) return false;
 if (l <= NEAR || !still(p)) return true;
 const [u, n] = at(o, p.x, p.z),
  [hu, hn] = at(o, K0.x, K0.z);
 if (hn * o.sd < -0.1) {
  // it hangs on the other side: into the doorway for it, and only through the middle
  const m = clamp(hu, min(0.38, o.w / 2), o.w - 0.38);
  stepTo(o, p, m, (u > 0.3 && u < o.w - 0.23) || n * o.sd < 0.45 ? min(-0.25, hn * o.sd + 0.6) * o.sd : max(0.5, n * o.sd) * o.sd, d);
 } else stepTo(o, p, hu, o.sd * max(0.45, hn * o.sd), d * min(1, (l - NEAR) / (STEP * d)));
 return true;
}
/** where somebody at x, z touches it, u metres from the hinge (or at the handle), and which way that runs: to their right */
export function onLeaf(o, x, z, u, out, dir) {
 const w = o.yaw + (o.a || 0),
  c = cos(w),
  s = sin(w),
  k = (x - o.hx) * s + (z - o.hz) * c >= 0 ? 1 : -1,
  l = u ?? o.w - 0.1,
  n = u === undefined ? 0.073 : 0.03;
 // lx, lz: the house may lean, and the door with it (places.js)
 out.set(o.hx + c * l + s * n * k + (o.lx || 0), o.y + 0.12, o.hz - s * l + c * n * k + (o.lz || 0));
 // seen from in front of it the wall runs to the right, from behind to the left
 dir.set(c * k, 0, -s * k);
 return k;
}
/** kicked or run into from x, z at speed v */
export function burst(o, x, z, v) {
 if (o.jam) return S.thud(o.x, o.z, 1);
 free(o);
 o.to = o.pull = null;
 o.wait = 0;
 o.av = (at(o, x, z)[1] >= 0 ? 1 : -1) * v;
 S.thud(o.x, o.z, 1.3);
 S.noise(0.18, 700, 0.5, 0, 'lowpass', 160);
}
/** thrown shut by nobody */
export function slamLeaf(o) {
 o.to = 0;
 o.wait = 0;
 o.slam = 1;
}
export function resetLeaf(o) {
 if (!o.turn) return;
 all();
 shut(o);
 o.slam = 0;
 if (o.ajar && !o.jam) (free(o), put(o, o.dir * 1.45));
}
/** the kick of somebody who looks along fx, fz: the doors in front of them. How many */
export function kickLeaves(p, fx, fz, k) {
 let n = 0;
 for (const o of all()) {
  if (abs(o.z - p.z) > 3 || abs(o.x - p.x) > 3 || abs((p.y ?? 0) + 1 - o.y) > 1.6) continue;
  const w = o.yaw + o.a,
   mx = o.hx + (cos(w) * o.w) / 2 - p.x,
   mz = o.hz - (sin(w) * o.w) / 2 - p.z,
   d = hypot(mx, mz);
  if (d > 1.55 || mx * fx + mz * fz < 0.4 * d) continue;
  if (o.jam) S.metal(o.x, o.z, 0.5);
  else if (!o.isOpen) burst(o, p.x, p.z, 9 * k);
  else {
   // an open one flies the way the foot goes: across the leaf
   const nx = -sin(w),
    nz = -cos(w);
   o.to = o.pull = null;
   o.wait = 0;
   o.av += sign(nx * fx + nz * fz) * 9 * k;
   S.thud(o.x, o.z, 0.8);
  }
  n++;
 }
 return n;
}
export function stepLeaves(d) {
 DT = d || DT;
 for (const o of all()) {
  if (o.a === undefined) resetLeaf(o);
  if (o.wait > 0) {
   const p = o.by;
   if (!reach(o, p, d)) o.wait = 0;
   else if ((o.wait -= d) <= 0) {
    if (o.isOpen) {
     o.to = 0;
     o.pull = p;
    } else {
     free(o);
     o.to = side(o, p) * 1.5;
    }
    S.open?.('door');
   }
  }
  if (!o.isOpen) continue;
  if (o.to === null && abs(o.av) < 0.01 && !P.some(p => p.on && abs(p.z - o.z) < 60)) continue;
  // whoever pulls it shut steps back out of its way: out of the doorway, or as far as the leaf is long
  if (o.pull) {
   const p = o.pull,
    [u, n] = at(o, p.x, p.z),
    e = o.a * o.sd > 0 ? 0.5 : u < o.w + 0.35 ? o.w + 0.37 : 0;
   if (o.to !== 0 || p.mode !== 'foot' || p.gr || p.mv || !still(p) || hypot(u, n) > 2.5) o.pull = null;
   else if (n * o.sd < e) {
    // hardly faster than the handle comes along, it is in their hand
    onLeaf(o, p.x, p.z, undefined, K0, K1);
    stepTo(o, p, u, e * o.sd, d * clamp((0.72 - hypot(K0.x - p.x, K0.z - p.z)) * 8, 0.35, 1));
   }
  }
  // a hand pulls or pushes, then it swings free and the hinge brakes it
  if (o.to !== null) {
   o.av += (clamp((o.to - o.a) * (o.slam ? 160 : 40), o.slam ? -90 : -14, o.slam ? 90 : 14) - o.av * (o.slam ? 3 : 7)) * d;
   o.held = (o.held || 0) + d;
   if (o.to === 0 && (abs(o.a) < 0.03 || (o.slam && o.a * (o.a + o.av * d) < 0))) {
    S.thud(o.x, o.z, o.slam ? 1.7 : 0.4);
    o.slam = 0;
    shut(o);
    continue;
   }
   if (o.held > 3) o.to = null;
  } else o.av -= o.av * min(1, 2.2 * d) + sign(o.av) * min(abs(o.av), 0.8 * d);
  let a = o.a + o.av * d;
  if (abs(a) > MAX) {
   a = sign(a) * MAX;
   if (abs(o.av) > 5) S.thud(o.x, o.z, min(1.4, abs(o.av) / 8));
   o.av *= -0.25;
  }
  for (const l of [P, M, G.RA || []])
   for (const q of l) {
    if (abs(q.x - o.x) > 2 || abs(q.z - o.z) > 2) continue;
    if (l === P ? !q.on || q.mode !== 'foot' : !q.b || q.on || q.car || ['off', 'dead', 'rag', 'grab', 'drag', 'board'].includes(q.s)) continue;
    if (l === P && abs((q.y ?? 0) + 1 - o.y) > 1.6) continue;
    const [x, z] = at(o, q.x, q.z),
     c = cos(a),
     s = sin(a),
     u = x * c - z * s,
     n = -x * s - z * c,
     r = 0.31;
    if (u < -0.05 || u > o.w + 0.12 || abs(n) >= r) continue;
    const sd = sign(n) || 1;
    // the edge of the leaf is round: past the end it only touches
    if (abs(o.av) * u > KNOCK && sign(o.av) === sd && q !== o.pull && !(o.kn > G.t)) {
     o.kn = G.t + 0.5;
     const k = abs(o.av) * u,
      wx = (-s * cos(o.yaw) - c * sin(o.yaw)) * sd,
      wz = (s * sin(o.yaw) - c * cos(o.yaw)) * sd;
     DOOR.body(q, wx * k, wz * k, k * 1.15);
     o.av *= -0.3;
    }
    const pen = r - abs(n),
     b = clamp(a - (sd * pen) / max(u, 0.3), -MAX, MAX),
     rest = pen - abs(b - a) * max(u, 0.3);
    // somebody's hand on it is not stronger than a body, it only feels heavier
    if (sign(b - a) !== sign(o.av) || abs(b - a) / d > abs(o.av)) o.av = clamp((b - a) / d, -4.5, 4.5);
    a = b;
    if (rest > 0.002) {
     const wx = -s * cos(o.yaw) - c * sin(o.yaw),
      wz = s * sin(o.yaw) - c * cos(o.yaw);
     q.x += wx * sd * rest;
     q.z += wz * sd * rest;
    }
   }
  put(o, a);
 }
}
G.leaf = {use: useLeaf, burst, kick: kickLeaves, slam: slamLeaf, reset: resetLeaf, on: onLeaf};
