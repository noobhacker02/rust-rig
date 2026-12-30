// Nobody lies in anybody else. Trunk, head and legs of everybody who falls or lies are in the way of the others: on top of
// each other is fine, inside each other is not. Whoever lies still costs nothing, and one walks over them, not through them.
import {G, abs, exp, hypot, max, min, sqrt} from './core.js';
const LY = [],
 // how deep they may touch (skin and clothes give), and how far one step may push: nobody jumps when several fell on one spot
 SOFT = 0.004,
 STEP = 0.04,
 // sizes: 0 trunk 1 head 2 arm 3 thigh 4 shin. Who takes the push: 0 hips 1 chest 2 both 3 only these two points
 // [point, point, how far between them, size, who]. The trunk and the head first, then the legs, then the arms
 MAN = [
  [0, 1, 0, 0, 0],
  [0, 1, 0.5, 0, 2],
  [0, 1, 1, 0, 1],
  [1, 2, 0.4, 0, 1],
  [2, 2, 0, 1, 3],
  [3, 3, 0, 2, 1],
  [6, 6, 0, 2, 1],
  [9, 9, 0, 3, 0],
  [12, 12, 0, 3, 0],
  [9, 10, 0.5, 3, 3],
  [12, 13, 0.5, 3, 3],
  [10, 10, 0, 4, 3],
  [13, 13, 0, 4, 3],
  [10, 11, 0.5, 4, 3],
  [13, 14, 0.5, 4, 3],
  [11, 11, 0, 4, 3],
  [14, 14, 0, 4, 3],
  [4, 4, 0, 2, 3],
  [7, 7, 0, 2, 3],
  [4, 5, 0.5, 2, 3],
  [7, 8, 0.5, 2, 3],
  [5, 5, 0, 2, 3],
  [8, 8, 0, 2, 3]
 ],
 BEAST = [
  [0, 1, 0, 0, 0],
  [0, 1, 0.5, 0, 2],
  [0, 1, 1, 0, 1],
  [17, 17, 0, 1, 1],
  [2, 2, 0, 1, 3],
  [10, 10, 0, 2, 3],
  [13, 13, 0, 2, 3],
  [4, 4, 0, 2, 3],
  [7, 7, 0, 2, 3]
 ],
 // the points that go along when the hips or the chest are pushed
 HIPS = [
  [0, 9, 12],
  [0, 9, 12, 18]
 ],
 CHEST = [
  [1, 3, 6, 2],
  [1, 3, 6, 17, 2, 19]
 ],
 // the pieces others bump into: trunk, head, thighs, shins. From, to, and how many of the other's places are looked at (an arm on a leg does not matter)
 PIECE = [
  [0, 1, 23],
  [2, 2, 17],
  [9, 10, 17],
  [12, 13, 17],
  [10, 11, 9],
  [13, 14, 9]
 ],
 // a piece in numbers: 0-2 where it begins, 3-5 its direction, 6 length, 7-9 to the side, 10 half as wide, 11 half as deep, 12-14 middle, 15 how far it reaches
 W = 16;
let turn = 0;
/** what the others need to know about a body: its points, half the trunk from side to side (wide) and from front to back (deep), head, arm, thigh, shin.
 * `mv(i, x, y, z)`: point i has to go there, and does not fly on from it. `wake()`, `nudge(x, z, vx, vz)`: it lies loose again */
export const lier = o => {
 const T = o.beast ? BEAST : MAN;
 return {
  on: false,
  still: false,
  id: (turn += 1),
  size: [o.deep, o.head, o.arm, o.thigh, o.shin],
  places: T,
  // where its places are, and the way it is laid out for the others, in this step
  at: new Float64Array(T.length * 3),
  box: new Float64Array(W * (o.beast ? 2 : 6)),
  fresh: false,
  ...o
 };
};
/** it falls or lies from now on, or no longer. Whoever lay on it falls */
export function lies(me, on) {
 if (me.on === on) return;
 me.on = on;
 me.still = me.fresh = false;
 const i = LY.indexOf(me);
 if (on) return void (i < 0 && LY.push(me));
 if (i >= 0) LY.splice(i, 1);
 const a = me.p[0];
 for (const o of LY) if (o.still && hypot(o.p[0].x - a.x, o.p[0].z - a.z) < 2.4) o.wake();
}
/** where the trunk, the head and the legs are now */
function measure(o) {
 const B = o.box,
  p = o.p,
  s = o.size;
 for (let n = 0, k = 0; k < B.length; n++, k += W) {
  const a = p[PIECE[n][0]],
   b = p[PIECE[n][1]],
   f = n || o.beast ? 1 : 1.15;
  let x = (b.x - a.x) * f,
   y = (b.y - a.y) * f,
   z = (b.z - a.z) * f,
   l = sqrt(x * x + y * y + z * z);
  B[k] = a.x;
  B[k + 1] = a.y;
  B[k + 2] = a.z;
  B[k + 12] = a.x + x * 0.5;
  B[k + 13] = a.y + y * 0.5;
  B[k + 14] = a.z + z * 0.5;
  if (l > 1e-4) ((x /= l), (y /= l), (z /= l));
  else ((x = z = l = 0), (y = 1));
  B[k + 3] = x;
  B[k + 4] = y;
  B[k + 5] = z;
  B[k + 6] = l;
  B[k + 10] = B[k + 11] = n ? s[n < 2 ? 1 : n < 4 ? 3 : 4] : o.deep;
  if (!n && o.wide !== o.deep) {
   const L = p[3],
    R = p[6];
   let sx = R.x - L.x,
    sy = R.y - L.y,
    sz = R.z - L.z;
   const c = sx * x + sy * y + sz * z;
   sx -= x * c;
   sy -= y * c;
   sz -= z * c;
   const m = sqrt(sx * sx + sy * sy + sz * sz) || 1;
   B[7] = sx / m;
   B[8] = sy / m;
   B[9] = sz / m;
   B[10] = o.wide;
  }
  B[k + 15] = l * 0.5 + max(B[k + 10], B[k + 11]);
 }
}
let nx = 0,
 ny = 0,
 nz = 0;
/** how deep a ball sits in piece k, and in n the way out */
function depth(B, k, x, y, z, r) {
 const ux = B[k + 3],
  uy = B[k + 4],
  uz = B[k + 5],
  L = B[k + 6],
  rs = B[k + 10],
  rf = B[k + 11];
 let dx = x - B[k],
  dy = y - B[k + 1],
  dz = z - B[k + 2];
 const al = dx * ux + dy * uy + dz * uz,
  t = al < 0 ? 0 : al > L ? L : al;
 dx -= ux * t;
 dy -= uy * t;
 dz -= uz * t;
 const l = sqrt(dx * dx + dy * dy + dz * dz);
 if (l >= max(rs, rf) + r) return 0;
 let e = l / (rf + r);
 if (rs !== rf) {
  // wider than deep: how far out it is, measured in its own size to each side
  const s = dx * B[k + 7] + dy * B[k + 8] + dz * B[k + 9],
   g = al - t,
   a = s / (rs + r),
   c = g / ((rs + rf) * 0.5 + r);
  e = sqrt(a * a + max(0, l * l - s * s - g * g) / ((rf + r) * (rf + r)) + c * c);
 }
 if (e >= 1) return 0;
 if (l < 0.02) {
  // right in the middle: no way is shorter than another
  nx = nz = 0;
  ny = 1;
  return rf + r;
 }
 nx = dx / l;
 ny = dy / l;
 nz = dz / l;
 return min(rf + r, l * (1 / e - 1));
}
/** out of everybody else, once per step, in turns: this step the one gives way, the next step the other. True when it touched somebody */
export function apart(me, n) {
 const p = me.p,
  h = p[0],
  T = me.places,
  A = me.at,
  bs = me.beast ? 1 : 0;
 let any = false,
  known = false;
 me.fresh = false;
 for (const o of LY) {
  if (o === me || (!o.still && (n + me.id + o.id + (me.id > o.id ? 1 : 0)) & 1)) continue;
  const q = o.p[0],
   dx = h.x - q.x,
   dz = h.z - q.z,
   far = me.reach + o.reach;
  if (dx * dx + dz * dz > far * far || abs(h.y - q.y) > far) continue;
  if (!known) {
   known = true;
   for (let i = 0, k = 0; i < T.length; i++, k += 3) {
    const a = p[T[i][0]],
     b = p[T[i][1]],
     t = T[i][2];
    A[k] = a.x + (b.x - a.x) * t;
    A[k + 1] = a.y + (b.y - a.y) * t;
    A[k + 2] = a.z + (b.z - a.z) * t;
   }
  }
  if (!o.fresh || !o.still) ((o.fresh = true), measure(o));
  const B = o.box;
  // legs first, the trunk has the last word
  for (let b = B.length / W - 1; b >= 0; b--) {
   const k = b * W,
    mx = B[k + 12],
    my = B[k + 13],
    mz = B[k + 14],
    R = B[k + 15] + 0.03,
    m = min(PIECE[b][2], T.length);
   for (let i = 0, c = 0; i < m; i++, c += 3) {
    const S = T[i],
     r = me.size[S[3]],
     x = A[c] - mx,
     y = A[c + 1] - my,
     z = A[c + 2] - mz;
    if (x * x + y * y + z * z > (R + r) * (R + r)) continue;
    const u = p[S[0]],
     v = p[S[1]],
     t = S[2];
    // side by side they may touch a bit more, or a heap creeps apart and never comes to rest
    let d = depth(B, k, u.x + (v.x - u.x) * t, u.y + (v.y - u.y) * t, u.z + (v.z - u.z) * t, r);
    if (d > 0) d -= SOFT + 0.008 * (1 - abs(ny));
    if (d <= 0) continue;
    any = true;
    const who = S[4];
    if (!b && who < 3 && d > o.deep * 0.8) {
     // deep inside: away from the middle of the other one, not through it. The higher one goes up
     const e = hypot(dx, dz) || 1;
     nx = (dx / e) * 0.8;
     nz = (dz / e) * 0.8;
     ny = h.y + p[1].y > q.y + o.p[1].y ? 0.6 : -0.2;
    }
    d = min(STEP, d);
    const X = nx * d,
     Y = ny * d,
     Z = nz * d;
    if (who === 3) {
     // held between two joints: both come along
     me.mv(S[0], X, Y, Z);
     if (S[0] !== S[1]) me.mv(S[1], X, Y, Z);
     continue;
    }
    const w = who === 2 ? 0.5 : who;
    if (w < 1) for (const j of HIPS[bs]) me.mv(j, X * (1 - w), Y * (1 - w), Z * (1 - w));
    if (w > 0) for (const j of CHEST[bs]) me.mv(j, X * w, Y * w, Z * w);
   }
  }
 }
 return any;
}
let under = null;
/** how much higher a foot comes down here, because somebody lies there. y = the ground */
export function onBody(x, z, y) {
 let h = 0;
 under = null;
 for (const o of LY) {
  const a = o.p[0],
   b = o.p[1];
  if (abs(a.x - x) > 1.2 || abs(a.z - z) > 1.2) continue;
  const vx = (b.x - a.x) * 1.3,
   vz = (b.z - a.z) * 1.3,
   m = vx * vx + vz * vz || 1e-6,
   t = max(0, min(1, ((x - a.x) * vx + (z - a.z) * vz) / m)),
   e = hypot(x - a.x - vx * t, z - a.z - vz * t) / (o.wide + 0.2);
  if (e >= 1) continue;
  const top = a.y + (b.y - a.y) * t + o.deep - y;
  // still falling, or on top of something: nobody steps up there
  if (top > 0.62 || top < 0.05) continue;
  const k = top * (1 - e * e) * (1 - 0.3 * e * e);
  if (k > h) {
   h = k;
   under = o;
  }
 }
 return h;
}
/** somebody on foot goes over whoever lies here: back how much higher the feet are. It costs speed, and the first touch moves the body a bit */
export function stepOver(p, y, d) {
 const h = onBody(p.x, p.z, y);
 if (h < 0.03) return 0;
 if (hypot(p.vx, p.vz) > 0.8 && !(abs(G.t - p.trod) < 0.5)) under.nudge(p.x, p.z, p.vx * 0.35, p.vz * 0.35);
 p.trod = G.t;
 const s = exp(-7 * min(1, h / 0.2) * d);
 p.vx *= s;
 p.vz *= s;
 return h;
}
