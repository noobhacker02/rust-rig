// What grows and lies in the desert besides grass: prickly pears, barrel cactus, Joshua trees, slabs of sandstone, bones,
// tumbleweed. They stand in groups with bare sand between them, like real ones do. A few tumbleweeds roll over the road in the wind.
import {V, G, sin, cos, hypot, min, max, abs, PI, clamp, lerp, rng, fbm, sqrt} from './core.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ground, roadX, collide} from './world.js';
import {WILD} from './open.js';
let R = rng(4711);
const u = (a, b) => a + (b - a) * R(),
 pick = a => a[(R() * a.length) | 0];
/** its fruit: a small fig with a flat top */
function fig(m, p, d) {
 const A = new V.Vector3(d.z, 0, -d.x).normalize(),
  B = new V.Vector3().crossVectors(d, A),
  I = [];
 for (const [t, r, c] of [
  [-0.01, 0.012, '#7a3040'],
  [0.03, 0.024, '#9a2c42'],
  [0.062, 0.021, '#b23a4c'],
  [0.072, 0.014, '#6d2230'],
  [0.066, 0.001, '#4a1a22']
 ])
  for (let j = 0; j < 7; j++) {
   const a = (j / 7) * PI * 2,
    x = A.x * cos(a) + B.x * sin(a),
    y = A.y * cos(a) + B.y * sin(a),
    z = A.z * cos(a) + B.z * sin(a),
    k = t > 0.065 ? 0.9 : 0.1;
   I.push(m.v(p.x + d.x * t + x * r, p.y + d.y * t + y * r, p.z + d.z * t + z * r, [x + d.x * k, y + d.y * k, z + d.z * k], c));
  }
 for (let i = 0; i < 4; i++)
  for (let j = 0; j < 7; j++) {
   const k = (j + 1) % 7;
   m.t(I[i * 7 + j], I[i * 7 + k], I[i * 7 + 7 + j], I[i * 7 + k], I[i * 7 + 7 + k], I[i * 7 + 7 + j]);
  }
}
/** one flat pad of a prickly pear: root, the way it grows, the way its face looks */
function pad(m, b, U, N, h, w, col, fruit, low) {
 const S = new V.Vector3().crossVectors(U, N).normalize(),
  c = b.clone().addScaledVector(U, h * 0.5),
  I = [],
  P = new V.Vector3(),
  n = new V.Vector3(),
  A = low ? 5 : 9,
  B = low ? 8 : 14;
 for (let i = 0; i <= A; i++) {
  const f = (i / A) * PI;
  for (let j = 0; j < B; j++) {
   const a = (j / B) * PI * 2,
    k = w * 0.5 * sin(f) ** 0.8 * (1 - 0.24 * cos(f)),
    t = 0.032 * sin(f) ** 0.6;
   P.copy(c)
    .addScaledVector(U, -cos(f) * h * 0.5)
    .addScaledVector(S, cos(a) * k)
    .addScaledVector(N, sin(a) * t);
   n.set(0, 0, 0)
    .addScaledVector(U, -cos(f) * 0.5)
    .addScaledVector(S, cos(a) * 0.6)
    .addScaledVector(N, sin(a))
    .normalize();
   const e = abs(cos(a)) ** 5 * 0.5 + (f > 2.6 ? 0.3 : 0);
   I.push(m.v(P.x, P.y, P.z, [n.x, n.y, n.z], e > 0.42 ? '#8d8a63' : col, (0.82 + 0.3 * (i / A)) * (0.93 + 0.14 * ((i * 5 + j * 3) % 4) * 0.33)));
  }
 }
 for (let i = 0; i < A; i++)
  for (let j = 0; j < B; j++) {
   const a = I[i * B + j],
    b_ = I[i * B + ((j + 1) % B)],
    c_ = I[(i + 1) * B + j],
    d = I[(i + 1) * B + ((j + 1) % B)];
   m.t(a, c_, b_, b_, c_, d);
  }
 // tufts of spines on both faces
 if (!low)
  for (const e of [-1, 1])
   for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * w * 0.27 + u(-0.015, 0.015),
     y = (((i / 3) | 0) - 0.9) * h * 0.26 + u(-0.015, 0.015);
    P.copy(c)
     .addScaledVector(U, y)
     .addScaledVector(S, x)
     .addScaledVector(N, e * 0.026);
    for (let k = 0; k < 2; k++)
     m.spike(P.x, P.y, P.z, N.x * e * 0.05 + u(-0.03, 0.03), N.y * e * 0.05 + u(-0.01, 0.04), N.z * e * 0.05 + u(-0.03, 0.03), 0.0025, '#e3d6ac', '#8c6b3a');
   }
 if (fruit)
  for (let i = -1; i < 2; i++) {
   P.copy(b)
    .addScaledVector(U, h * (0.985 - abs(i) * 0.05))
    .addScaledVector(S, i * w * 0.24);
   fig(
    m,
    P,
    n
     .copy(U)
     .addScaledVector(S, i * 0.4)
     .normalize()
   );
  }
}
const pear = (mk, low) => {
 const m = mk(),
  was = R;
 // the same plant both times: its shape has a row of numbers of its own
 R = rng(812);
 const grow = (b, U, N, lv, s) => {
  const h = u(0.27, 0.36) * s,
   w = h * u(0.72, 0.86);
  const col = pick(['#5d6b48', '#69744f', '#566444', '#73775a']),
   fr = lv > 1 && R() < 0.75,
   on = R;
  R = rng(lv * 77 + 5);
  pad(m, b, U, N, h, w, col, fr, low);
  R = on;
  if (lv > 2) return;
  const S = new V.Vector3().crossVectors(U, N).normalize();
  const k = lv ? 1 + (R() < 0.5) : 2;
  for (let i = 0; i < k; i++) {
   const e = k > 1 ? (i ? 1 : -1) * u(0.35, 0.75) : u(-0.3, 0.3),
    U2 = U.clone().addScaledVector(S, e).normalize();
   U2.y = max(U2.y, 0.25);
   U2.normalize();
   const N2 = N.clone().applyAxisAngle(U2, u(-0.9, 0.9));
   N2.addScaledVector(U2, -N2.dot(U2)).normalize();
   grow(
    b
     .clone()
     .addScaledVector(U, h * 0.93 - abs(e) * h * 0.13)
     .addScaledVector(S, e * w * 0.42),
    U2,
    N2,
    lv + 1,
    s * 0.93
   );
  }
 };
 for (let i = 0; i < 5; i++) {
  const a = i * 1.257 + u(-0.3, 0.3),
   U = new V.Vector3(cos(a) * 0.45, 1, sin(a) * 0.45).normalize(),
   f = a + u(0.6, 2.4),
   N = new V.Vector3(cos(f), 0, sin(f));
  N.addScaledVector(U, -N.dot(U)).normalize();
  grow(new V.Vector3(cos(a) * 0.16, -0.05, sin(a) * 0.16), U, N, 0, u(0.85, 1.1));
 }
 R = was;
 return m.done();
};
/** three round ribbed cactus with a crown of dry flowers */
const barrel = (mk, low) => {
 const m = mk(),
  one = (x, z, r, h) => {
   const A = low ? 6 : 11,
    ribs = 13,
    B = ribs * (low ? 2 : 4),
    I = [];
   for (let i = 0; i <= A; i++) {
    const f = lerp(0.12, PI * 0.93, i / A);
    for (let j = 0; j < B; j++) {
     const a = (j / B) * PI * 2,
      w = 0.5 + 0.5 * cos(a * ribs),
      k = r * sin(f) ** 0.75 * (0.84 + 0.16 * w),
      y = h * 0.5 * (1 + cos(f)) - 0.05 - 0.05 * Math.exp(-((f / 0.35) ** 2)) * h;
     I.push(
      m.v(
       x + cos(a) * k,
       y,
       z + sin(a) * k,
       [cos(a) * sin(f), cos(f) * 0.8 + 0.1, sin(a) * sin(f)],
       w > 0.8 ? '#8a8560' : w < 0.2 ? '#262e1c' : '#4b5636',
       0.8 + 0.3 * (1 - i / A)
      )
     );
    }
   }
   for (let i = 0; i < A; i++)
    for (let j = 0; j < B; j++) {
     const a = I[i * B + j],
      b = I[i * B + ((j + 1) % B)],
      c = I[(i + 1) * B + j],
      d = I[(i + 1) * B + ((j + 1) % B)];
     m.t(a, b, c, b, d, c);
    }
   const top = m.v(x, h * 0.9, z, [0, 1, 0], '#b7a25a');
   for (let j = 0; j < B; j++) m.t(top, I[(j + 1) % B], I[j]);
   for (let q = 0; q < (low ? 0 : ribs); q++) {
    const a = (q / ribs) * PI * 2;
    for (let i = 1; i < 9; i++) {
     const f = lerp(0.25, PI * 0.8, i / 9),
      k = r * sin(f) ** 0.75,
      y = h * 0.5 * (1 + cos(f)) - 0.05;
     for (const e of [-0.5, 0.1, 0.6])
      m.spike(x + cos(a) * k, y, z + sin(a) * k, cos(a + e) * 0.055, 0.02 + cos(f) * 0.04, sin(a + e) * 0.055, 0.003, '#d9a05a', '#7a3a22');
    }
   }
   for (let i = 0; i < 9; i++) {
    const a = i * 0.7,
     k = r * 0.27;
    for (let j = 0; j < 5; j++) {
     const b = a + j * 1.257;
     m.leaf(x + cos(a) * k, h * 0.93, z + sin(a) * k, cos(b) * 0.035, 0.035, sin(b) * 0.035, 0.012, [0, 1, 0], '#b8862e', '#e0b445');
    }
   }
  };
 one(0, 0, 0.27, 0.5);
 one(0.46, 0.18, 0.2, 0.33);
 one(-0.18, 0.42, 0.15, 0.24);
 return m.done();
};
/** a Joshua tree: shaggy arms that fork, a ball of daggers at every end */
const joshua = (T, h) => {
 const m = T.mk(),
  L = [],
  q = new V.Vector3(),
  dagger = (p, d) => {
   for (let i = 0; i < 64; i++) {
    const y = u(-0.55, 1),
     e = sqrt(max(0, 1 - y * y)),
     a = i * 2.4,
     v = new V.Vector3(cos(a) * e, y, sin(a) * e).addScaledVector(d, 0.55).normalize(),
     l = u(0.26, 0.38);
    m.leaf(
     p.x + v.x * 0.05,
     p.y + v.y * 0.05,
     p.z + v.z * 0.05,
     v.x * l,
     v.y * l,
     v.z * l,
     0.016,
     [v.x, v.y + 0.4, v.z],
     y < -0.1 ? '#6b5c38' : '#46552f',
     y < -0.1 ? '#8b7a4c' : pick(['#7d8a55', '#6c7c48', '#8f9862'])
    );
   }
  },
  arm = (p, d, l, r, lv) => {
   const bend = new V.Vector3(u(-0.25, 0.25), 0.35, u(-0.25, 0.25)).multiplyScalar(l * (lv ? 0.5 : 0.12)),
    F = (t, o) =>
     o
      .copy(p)
      .addScaledVector(d, l * t)
      .addScaledVector(bend, t * t);
   const g = T.tube(F, t => r * (1 - t * 0.22) + (lv ? 0 : 0.1 * Math.exp(-t * 7)), 9, lv ? 5 : 9, 0.12, 9);
   L.push(T.paintG(g, (c, x, y, z) => c.set('#5d4a36').lerp(new V.Color('#8a7556'), clamp(fbm(x * 9 + z * 5, y * 14, 2) * 1.2 - 0.1, 0, 1))));
   // dead leaves hang down along it like fur
   for (let i = 0; i < l * (lv ? 60 : 34); i++) {
    const t = u(lv ? 0.12 : 0.45, 1),
     a = R() * 6.283,
     k = r * (1 - t * 0.22);
    F(t, q);
    m.leaf(
     q.x + cos(a) * k,
     q.y,
     q.z + sin(a) * k,
     cos(a) * 0.05,
     -u(0.1, 0.2),
     sin(a) * 0.05,
     0.013,
     [cos(a), 0.2, sin(a)],
     '#6a573a',
     pick(['#94825a', '#7c6844', '#a3926a'])
    );
   }
   const e = F(1, new V.Vector3());
   if (lv > 2 || (lv > 1 && R() < 0.45)) return dagger(e, d);
   const a0 = R() * 6.283,
    n = lv ? 2 : 3;
   for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * 6.283,
     o = u(0.55, 0.95),
     v = new V.Vector3(cos(a) * sin(o), cos(o), sin(a) * sin(o)).addScaledVector(d, 0.25).normalize();
    arm(e.clone().addScaledVector(d, -0.05), v, u(0.55, 0.85) * (h / 3.4) * (1 - lv * 0.1), r * 0.8, lv + 1);
   }
  };
 arm(new V.Vector3(0, -0.2, 0), new V.Vector3(0.05, 1, 0.03).normalize(), h * 0.42, 0.17, 0);
 return mergeGeometries([m.done(), ...L]);
};
const weed = mk => {
 const m = mk();
 for (let i = 0; i < 170; i++) {
  const y = 1 - (2 * (i + 0.5)) / 170,
   e = sqrt(1 - y * y),
   a = i * 2.4,
   d = new V.Vector3(cos(a) * e, y, sin(a) * e),
   s = new V.Vector3(u(-1, 1), u(-1, 1), u(-1, 1)).cross(d).normalize();
  let p = d.clone().multiplyScalar(0.1),
   r = 0.0075;
  for (let k = 0; k < 4; k++) {
   const f = (k + 1) / 4,
    q = d
     .clone()
     .multiplyScalar(0.1 + 0.3 * sin(f * 1.7))
     .addScaledVector(s, 0.34 * f * f);
   m.spike(p.x, p.y, p.z, q.x - p.x, q.y - p.y, q.z - p.z, r, k ? '#b0905c' : '#80643f', k > 1 ? '#d8bb84' : '#b0905c', 0.75);
   if (k > 1) {
    const w = new V.Vector3(u(-1, 1), u(-1, 1), u(-1, 1)).multiplyScalar(0.1);
    m.spike(q.x, q.y, q.z, w.x, w.y, w.z, 0.004, '#b08f58', '#cdb07a');
   }
   p = q;
   r *= 0.75;
  }
 }
 return m.done();
};
/** what is left of a cow: skull with horns, a back, ribs that stick out of the sand */
const bones = T => {
 const L = [],
  bone = (f, r, seg = 6, n = 9) =>
   L.push(
    T.paintG(T.tube(f, r, seg, n, 0.05, 3), (c, x, y, z) =>
     c.set('#cfc3a4').lerp(new V.Color('#8c7a58'), clamp(0.75 - y * 2.4 + fbm(x * 9, z * 9, 2) * 0.5, 0, 1))
    )
   );
 for (let i = 0; i < 7; i++) {
  const z = -0.5 + i * 0.17,
   k = 0.8 + 0.25 * sin((i / 6) * PI);
  for (const e of [-1, 1]) {
   if ((i === 5 && e > 0) || (i === 1 && e < 0)) continue;
   const b = i === 3 && e > 0 ? 0.55 : 1;
   bone(
    (t, o) => o.set(e * 0.34 * k * sin(t * 2.5 * b), 0.02 + 0.5 * k * (0.5 + 0.5 * cos(PI - t * 2.7 * b)), z + t * 0.12),
    t => 0.02 * (1.1 - t * 0.6)
   );
  }
 }
 bone(
  (t, o) => o.set(0.03 * sin(t * 5), 0.03 + 0.02 * sin(t * 40), lerp(-0.75, 0.85, t)),
  t => 0.036 + 0.014 * sin(t * 62),
  7,
  40
 );
 // skull, half sunk, a little away
 const sk = T.lump(77, 1.4, 1, 2, 0.12);
 const p = sk.attributes.position;
 for (let i = 0; i < p.count; i++) {
  let x = p.getX(i),
   y = p.getY(i),
   z = p.getZ(i);
  const k = lerp(1, 0.52, clamp((z + 0.2) / 1.1, 0, 1));
  const eye = Math.exp(-(((abs(x) - 0.75) / 0.3) ** 2 + ((y - 0.25) / 0.34) ** 2 + ((z + 0.05) / 0.28) ** 2));
  p.setXYZ(i, x * k * 0.13 * (1 - 0.4 * eye), y * k * 0.1 * (1 - 0.2 * eye), z * 0.26);
 }
 sk.computeVertexNormals();
 sk.setAttribute('uv', new V.BufferAttribute(new Float32Array(p.count * 2), 2));
 T.paintG(sk, (c, x, y, z) =>
  c
   .set('#d6caac')
   .lerp(new V.Color('#1d1610'), Math.exp(-(((abs(x) - 0.082) / 0.03) ** 2 + ((y - 0.022) / 0.03) ** 2 + ((z + 0.013) / 0.06) ** 2)) + (z > 0.2 ? 0.55 : 0))
 );
 const H = [sk],
  dark = (x, y, z, a, b, c) => {
   const g = T.lump(5, 2, 1, 1, 0.15).scale(a, b, c).translate(x, y, z);
   g.setAttribute('uv', new V.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
   H.push(T.paintG(g, q => q.set('#120c08')));
  };
 for (const e of [-1, 1]) {
  // eye sockets under a brow, nostrils, the gap between jaw and cheek
  dark(e * 0.083, 0.03, 0.0, 0.03, 0.032, 0.042);
  dark(e * 0.024, 0.042, 0.215, 0.014, 0.016, 0.034);
  dark(e * 0.062, -0.052, 0.12, 0.014, 0.012, 0.09);
 }
 for (const e of [-1, 1])
  H.push(
   T.paintG(
    T.tube(
     (t, o) => o.set(e * (0.1 + 0.3 * sin(t * 1.6)), 0.05 + 0.26 * t * t, -0.17 + 0.05 * t),
     t => 0.034 * (1 - t * 0.85),
     7,
     9,
     0.05,
     3
    ),
    (c, x, y) => c.set('#8a7a5c').lerp(new V.Color('#2b2219'), clamp(y * 4.5, 0, 1))
   )
  );
 const g = mergeGeometries(H.map(q => (q.index ? q : q)));
 g.rotateX(0.25);
 g.rotateZ(0.2);
 g.rotateY(0.7);
 g.translate(0.55, 0.09, 1.15);
 return mergeGeometries([...L, g]);
};
/** thin beds of sandstone, broken off and slid over each other */
const slabs = (T, seed) => {
 const L = [];
 let y = 0;
 for (let i = 0; i < 5; i++) {
  const g = T.lump(seed + i * 7, 1.5, 1, 2, 0.95),
   w = 1.45 - i * 0.16 + u(-0.22, 0.22),
   h = u(0.09, 0.2),
   p = g.attributes.position;
  for (let k = 0; k < p.count; k++) {
   // flat top and bottom, a broken edge
   const a = p.getY(k);
   p.setY(k, Math.sign(a) * min(1, abs(a) * 2.1));
  }
  g.scale(w, h, w * u(0.62, 0.85));
  g.rotateY(R() * 6);
  g.rotateZ(u(-0.08, 0.08));
  g.translate(u(-0.34, 0.34), y + h * 0.55, u(-0.3, 0.3));
  y += h * 1.45;
  g.computeVertexNormals();
  L.push(g);
 }
 return T.paintG(mergeGeometries(L), (c, x, y, z, n) => {
  const b = fbm(y * 9 + seed, x * 0.6 + z * 0.4, 2);
  c.set('#8f5a3e')
   .lerp(new V.Color('#bd8c62'), clamp(b * 1.5 - 0.25, 0, 1))
   .multiplyScalar(0.72 + 0.4 * max(0, n));
 });
};
const roll = [];
/** where everything stands, for the tests and pictures */
export const DESERT = {};
export function desert(T) {
 const {inst, clear, wild, breaks, soft, flat, stone, mow, projUV} = T;
 const K = {pear: [], barrel: [], ja: [], jb: [], sa: [], sb: [], weed: [], bones: []},
  all = [];
 const put = (k, x, s, o, r) => {
  const d = abs(x - roadX(s));
  if (s < -404 || s > 336 || !clear(x, s, r) || !wild({x, s}) || all.some(q => hypot(q[0] - x, q[1] - s) < q[2] + o.w)) return false;
  // never inside something that stands there already
  if (collide({x, z: -s}, o.w + 0.25)) return false;
  all.push([x, s, o.w]);
  K[k].push({x, s, r: R() * 6.283, ...o});
  return d;
 };
 for (let i = 0; i < 96; i++) {
  // a group: one kind that leads, one or two others between it
  const s = u(-402, 334),
   e = R() < 0.5 ? -1 : 1,
   x = roadX(s) + e * (9 + 44 * R() ** 1.6),
   lead = pick(['pear', 'pear', 'barrel', 'joshua', 'joshua', 'slab', 'slab']),
   n = lead === 'joshua' ? 2 + R() * 3 : 3 + R() * 5;
  for (let j = 0; j < n; j++) {
   const a = R() * 6.283,
    c = (lead === 'joshua' ? 9 : 5) * sqrt(R()),
    X = x + cos(a) * c,
    Z = s + sin(a) * c,
    k = R() < 0.62 ? lead : pick(['pear', 'barrel', 'barrel', 'slab']);
   if (k === 'pear') put('pear', X, Z, {k: u(0.75, 1.35), w: 0.6}, 7);
   else if (k === 'barrel') put('barrel', X, Z, {k: u(0.7, 1.3), w: 0.45, lie: 1}, 6.5);
   else if (k === 'joshua') {
    const q = u(0.8, 1.35);
    const kk = R() < 0.5 ? 'ja' : 'jb';
    if (put(kk, X, Z, {k: q, w: 0.8}, 13)) breaks('joshua', K[kk].at(-1), 0.24 * q);
   } else {
    const q = u(0.45, 1.25);
    const kk = R() < 0.5 ? 'sa' : 'sb';
    if (put(kk, X, Z, {k: q, w: 1.3 * q, d: 0.12 * q, lie: 1}, 14)) breaks('stone', K[kk].at(-1), 1.05 * q);
   }
  }
 }
 for (let i = 0; i < 60; i++) {
  const s = u(-402, 334);
  put('weed', roadX(s) + (R() < 0.5 ? -1 : 1) * u(6.5, 34), s, {k: u(0.8, 1.5), w: 0.4, d: -0.3}, 6);
 }
 for (let i = 0; i < 9; i++) {
  const s = -390 + i * 80 + u(-25, 25);
  put('bones', roadX(s) + (R() < 0.5 ? -1 : 1) * u(8, 15), s, {k: u(0.95, 1.2), w: 0.9, lie: 1}, 7.5);
 }
 // and what stands far out, sown in open.js
 for (const [k, x, s, a, b] of WILD) {
  if (collide({x, z: -s}, 0.9)) continue;
  const o = {x, s, r: a * 6.283, wide: 1};
  if (k === 'pear') K.pear.push({...o, k: 0.75 + b * 0.6, w: 0.6});
  else if (k === 'joshua') K[a < 0.5 ? 'ja' : 'jb'].push(((o.k = 0.8 + b * 0.75), breaks('joshua', o, 0.24 * o.k), o));
  else K[a < 0.5 ? 'sa' : 'sb'].push(((o.k = 0.5 + b * 1.1), (o.d = 0.12 * o.k), (o.lie = 1), breaks('stone', o, 1.05 * o.k), o));
 }
 for (const k in K) mow(K[k]);
 Object.assign(DESERT, K, {roll});
 const W = weed(T.mk);
 // near with every spine, further off a simple one
 for (const [f, L, far] of [
  [pear, K.pear, 62],
  [barrel, K.barrel, 48]
 ]) {
  inst(f(T.mk, true), soft, L, false, far, -18, 20);
  for (const o of L) o.lowInst = o.inst;
  inst(f(T.mk), soft, L, false, 18, 18, 20);
 }
 inst(joshua(T, 3.4), flat, K.ja, true);
 inst(joshua(T, 4.3), flat, K.jb, true);
 inst(projUV(slabs(T, 5)), stone, K.sa);
 inst(projUV(slabs(T, 31)), stone, K.sb);
 inst(W, soft, K.weed, false, 46);
 inst(bones(T), soft, K.bones, false, 60);
 for (let i = 0; i < 4; i++) {
  const m = new V.Mesh(W, soft);
  m.visible = false;
  T.root.add(m);
  roll.push({m, k: 0.95 + i * 0.16, wait: i * 5 + 2, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0});
 }
}
const ax = new V.Vector3(),
 qt = new V.Quaternion(),
 o_ = {x: 0, z: 0};
const flat_ = [],
 D3 = new V.Object3D(),
 nrm = new V.Vector3();
function shape(o, ky) {
 const e = 0.5;
 D3.position.set(o.x, ground(o.x, -o.s) - (o.d || 0), -o.s);
 nrm.set(ground(o.x - e, -o.s) - ground(o.x + e, -o.s), 2 * e, ground(o.x, -o.s - e) - ground(o.x, -o.s + e)).normalize();
 if (o.lie || ky < 1) D3.quaternion.setFromUnitVectors(ax.set(0, 1, 0), nrm).multiply(qt.setFromAxisAngle(ax.set(0, 1, 0), o.r));
 else D3.rotation.set(0, o.r, 0);
 D3.scale.set(o.k * (ky < 1 ? 1.2 : 1), o.k * ky, o.k * (ky < 1 ? 1.2 : 1));
 D3.updateMatrix();
 for (const m of [o.inst, o.lowInst]) {
  m.setMatrixAt(o.id, D3.matrix);
  m.instanceMatrix.needsUpdate = true;
 }
}
/** a new trip: what was driven flat stands again, and nothing rolls yet */
export function resetDesert() {
 for (const o of flat_.splice(0)) {
  o.flat = false;
  shape(o, 1);
 }
 roll.forEach((q, i) => {
  q.on = q.m.visible = false;
  q.wait = i * 5 + 2;
 });
}
/** the truck drives cactus flat, people walk round it. crush: what is seen and heard of it */
export function stepCactus(TR, P, crush) {
 const z = TR.p.z,
  foot = P.filter(p => p.on && p.mode === 'foot');
 if (-z > 380 && !foot.length) return;
 for (const kind of ['pear', 'barrel'])
  for (const o of DESERT[kind]) {
   if (o.flat) continue;
   const r = (kind === 'pear' ? 0.5 : 0.34) * o.k;
   if (abs(z + o.s) < 9 && abs(TR.spd) > 0.8 && abs(TR.p.x - o.x) < 9 && TR.near(o.x, -o.s, r * 0.6)) {
    o.flat = true;
    flat_.push(o);
    shape(o, 0.16);
    crush(o.x, ground(o.x, -o.s) + 0.4, -o.s);
    continue;
   }
   for (const p of foot) {
    const dx = p.x - o.x,
     dz = p.z + o.s,
     q = r + 0.22;
    if (abs(dx) > q || abs(dz) > q) continue;
    const l = hypot(dx, dz) || 1e-3;
    if (l < q) {
     p.x = o.x + (dx / l) * q;
     p.z = -o.s + (dz / l) * q;
    }
   }
  }
}
/** tumbleweeds on the move: the wind blows them over the road, the truck throws them up. Only to look at */
export function stepWeeds(d, TR) {
 const s = -TR.p.z;
 for (const q of roll) {
  if (!q.on) {
   q.m.visible = false;
   q.wait -= d * (0.4 + 0.5 * (G.wind || 0));
   if (q.wait > 0 || s < -404 || s > 300 || G.mode !== 'play') continue;
   const S = s + u(14, 62);
   q.x = roadX(S) - u(20, 30);
   q.z = -S;
   if (S < -404 || S > 330 || collide(((o_.x = q.x), (o_.z = q.z), o_), 0.5)) {
    q.wait = 1;
    continue;
   }
   q.on = true;
   q.r = 0.4 * q.k;
   q.y = ground(q.x, q.z) + q.r;
   q.vx = 2;
   q.vz = q.vy = 0;
   q.age = 0;
   q.m.scale.setScalar(q.k);
   q.m.quaternion.setFromAxisAngle(ax.set(R(), 1, R()).normalize(), R() * 6);
  }
  q.age += d;
  const w = G.wind || 1,
   gust = 0.75 + 0.5 * sin(q.age * 0.9 + q.k * 9),
   g = ground(q.x, q.z) + q.r;
  q.vx += ((1.6 + w * 1.7) * gust - q.vx) * min(1, d * 0.8);
  q.vz += (0.6 * sin(q.age * 0.6 + q.k * 20) - q.vz) * min(1, d * 0.7);
  q.vy -= 5.5 * d;
  q.y += q.vy * d;
  // it is not round: every turn makes it hop a little
  if (q.y < g) {
   q.y = g;
   q.vy = max(0, -q.vy * 0.45) + min(1.5, hypot(q.vx, q.vz) * 0.24) * R();
  }
  if (TR.near(q.x, q.z, q.r * 0.7) && q.y < TR.p.y + 2.2) {
   q.vx += (TR.v.x * 1.25 - q.vx) * 0.6 + u(-2, 2);
   q.vz += (TR.v.z * 1.25 - q.vz) * 0.6;
   q.vy = max(q.vy, 1.5 + min(4, abs(TR.spd) * 0.22));
  }
  o_.x = q.x + q.vx * d;
  o_.z = q.z + q.vz * d;
  if (collide(o_, q.r * 0.8) && q.y < g + 0.25) q.vy = max(q.vy, 0.8);
  const mx = o_.x - q.x,
   mz = o_.z - q.z,
   l = hypot(mx, mz);
  q.x = o_.x;
  q.z = o_.z;
  if (l > 1e-5) q.m.quaternion.premultiply(qt.setFromAxisAngle(ax.set(mz / l, 0, -mx / l), l / q.r));
  q.m.position.set(q.x, q.y, q.z);
  q.m.visible = true;
  if (abs(q.x - roadX(-q.z)) > 48 || abs(q.z - TR.p.z) > 95 || q.age > 45) {
   q.on = false;
   q.wait = u(4, 16);
  }
 }
}
