// Clothes in layers. A piece (pocket, flap, cuff, patch) is cut out of the body's own surface along an exact line and lifted, with a
// rounded edge, so it has thickness, throws a shadow on what is under it and bends with the body.
import {V, min, max, abs, hypot, clamp, smooth} from './core.js';

/** distance inside a box with round corners, seen flat */
export const rbox = (u, v, a, b, r) => {
 const x = abs(u) - a + r,
  y = abs(v) - b + r;
 return r - hypot(max(x, 0), max(y, 0)) - min(max(x, y), 0);
};
const v3 = () => new V.Vector3(),
 P = v3(),
 A = v3(),
 B = v3(),
 N = v3();
/**
 * out: the lists a body is built from. nt: only the first nt triangles are looked at.
 * o.f(x, y, z, nx, ny, nz) metres inside the piece, below 0 outside. o.t thickness, o.r how wide the edge is, o.fine how often the
 * triangles are halved, o.under(x, y, z) what lies under it already, o.k(x, y, z) thinner somewhere, o.paint(c, mt, x, y, z)
 */
export function raise(out, nt, o) {
 const {f, t, r = t, fine = 1, under, k, paint} = o,
  LV = [0, 0.1 * r, 0.42 * r, r],
  // a new corner: [place, normal, colour, over, mt, weights, bones, inside]
  vs = [],
  mid = new Map(),
  base = new Map(),
  tris = [];
 const old = i => {
  let q = base.get(i);
  if (q === undefined) {
   const g = (a, n) => out[a].slice(i * n, i * n + n),
    p = g('p', 3),
    n = g('nr', 3);
   q = vs.length;
   vs.push({p, n, c: g('c', 3), c2: g('c2', 4), mt: g('mt', 4), uv: g('uv', 2), w: g('w', 4), b: g('b', 4), d: f(...p, ...n)});
   base.set(i, q);
  }
  return q;
 };
 const between = (i, j, u, d) => {
  if (i > j) return between(j, i, 1 - u, d);
  const key = i + ',' + j + ',' + (d === undefined ? 'm' : d);
  let q = mid.get(key);
  if (q !== undefined) return q;
  const a = vs[i],
   b = vs[j],
   m = (x, y) => x.map((v, n) => v + (y[n] - v) * u),
   W = new Map();
  a.w.forEach((w, n) => w && W.set(a.b[n], (W.get(a.b[n]) || 0) + w * (1 - u)));
  b.w.forEach((w, n) => w && W.set(b.b[n], (W.get(b.b[n]) || 0) + w * u));
  const L = [...W].sort((x, y) => y[1] - x[1]).slice(0, 4),
   s = L.reduce((x, y) => x + y[1], 0) || 1;
  while (L.length < 4) L.push([0, 0]);
  const p = m(a.p, b.p),
   n = m(a.n, b.n),
   l = hypot(...n) || 1;
  q = vs.length;
  vs.push({
   p,
   n: n.map(v => v / l),
   c: m(a.c, b.c),
   c2: m(a.c2, b.c2),
   mt: m(a.mt, b.mt),
   uv: a.uv,
   w: L.map(x => x[1] / s),
   b: L.map(x => x[0]),
   d: d ?? f(...p, ...n)
  });
  mid.set(key, q);
  return q;
 };
 const cut = (a, b, c, n) => {
  const [x, y, z] = [vs[a].d, vs[b].d, vs[c].d],
   hi = max(x, y, z);
  // far inside there is nothing to be exact about
  if (n > 0 && hi > -0.02 && (under || k || min(x, y, z) < r + 0.012)) {
   const p = between(a, b, 0.5),
    q = between(b, c, 0.5),
    s = between(c, a, 0.5);
   cut(a, p, s, n - 1);
   cut(p, b, q, n - 1);
   cut(s, q, c, n - 1);
   cut(p, q, s, n - 1);
   return;
  }
  if (hi <= 0) return;
  // along every line of height
  for (let l = 0; l < 4; l++) {
   const lo = LV[l],
    up = l < 3 ? LV[l + 1] : 1e9;
   let poly = [a, b, c];
   for (const [lim, sg] of [
    [lo, 1],
    [up, -1]
   ]) {
    const next = [];
    poly.forEach((i, n) => {
     const j = poly[(n + 1) % poly.length],
      di = (vs[i].d - lim) * sg,
      dj = (vs[j].d - lim) * sg;
     if (di >= 0) next.push(i);
     if (di > 1e-7 !== dj > 1e-7 && abs(di - dj) > 1e-9 && di * dj < 0) next.push(between(i, j, di / (di - dj), lim));
    });
    poly = next;
    if (poly.length < 3) break;
   }
   for (let i = 1; i < poly.length - 1; i++) tris.push(poly[0], poly[i], poly[i + 1]);
  }
 };
 for (let i = 0; i < nt * 3; i += 3) {
  const a = out.i[i],
   p = out.p,
   x = p[a * 3],
   y = p[a * 3 + 1],
   z = p[a * 3 + 2];
  // far away from it: not even looked at
  if (o.box && (abs(x) < o.box[0] || abs(x) > o.box[1] || y < o.box[2] || y > o.box[3])) continue;
  cut(old(a), old(out.i[i + 1]), old(out.i[i + 2]), fine);
 }
 if (!tris.length) return 0;
 const at = new Map(),
  n0 = out.n,
  nr = [],
  ps = [];
 for (const i of tris) {
  if (at.has(i)) continue;
  const q = vs[i],
   e = clamp(q.d / r, 0, 1),
   h = 0.0005 + (under ? under(...q.p, ...q.n) : 0) + t * Math.sqrt(max(0, 1 - (1 - e) * (1 - e))) * (k ? k(...q.p) : 1);
  at.set(i, ps.length);
  const p = q.p.map((v, n) => v + q.n[n] * h);
  ps.push(p);
  nr.push([0, 0, 0]);
  const c = [...q.c],
   mt = [...q.mt];
  paint?.(c, mt, ...q.p);
  // dirt sits along the edge, the edge itself is worn bright
  const w = 1 - 0.3 * (1 - smooth(0, 0.35, e)) + 0.12 * smooth(0.3, 0.8, e) * (1 - smooth(0.8, 1, q.d / r / 1.6));
  out.p.push(...p);
  out.c.push(c[0] * w, c[1] * w, c[2] * w);
  out.c2.push(...q.c2);
  out.mt.push(mt[0], mt[1], mt[2], mt[3] * w);
  out.uv.push(...q.uv);
  out.w.push(...q.w);
  out.b.push(...q.b);
  out.n++;
 }
 for (let i = 0; i < tris.length; i += 3) {
  const [a, b, c] = [at.get(tris[i]), at.get(tris[i + 1]), at.get(tris[i + 2])];
  A.fromArray(ps[a]);
  B.fromArray(ps[b]).sub(A);
  P.fromArray(ps[c]).sub(A);
  N.crossVectors(B, P);
  for (const j of [a, b, c]) ((nr[j][0] += N.x), (nr[j][1] += N.y), (nr[j][2] += N.z));
  out.i.push(n0 + a, n0 + b, n0 + c);
 }
 for (const [i, j] of at) {
  const n = nr[j],
   l = hypot(...n),
   q = vs[i].n;
  // lying flat it keeps the smooth look of the body
  const e = l > 1e-12 ? 0.75 : 0,
   m = n.map((v, k) => (l > 1e-12 ? (v / l) * e : 0) + q[k] * (1 - e)),
   s = hypot(...m) || 1;
  out.nr.push(m[0] / s, m[1] / s, m[2] / s);
 }
 return tris.length / 3;
}
/** what the four players wear over their skin of cloth. S: places on the arm: at(x, y, z) along it, off(x, y, z) from its middle, ua, fa, r */
export function jacket(out, S) {
 const nt = out.i.length / 3,
  body = (x, y, z) => S.off(x, y, z) - S.r * 1.3,
  edge = u => {
   const e = clamp(u, 0, 1);
   return Math.sqrt(1 - (1 - e) * (1 - e));
  },
  HEM = S.hem,
  hem = (x, y, z) => (y < HEM || y > HEM + 0.182 || body(x, y, z) < 0 ? 0 : 0.012 * edge((y - HEM) / 0.01) * smooth(HEM + 0.182, HEM + 0.082, y)),
  // canvas and leather that is not in the colour of the coat
  lea = (c, mt) => {
   ((c[0] = 0.034), (c[1] = 0.022), (c[2] = 0.015));
   ((mt[0] = 0.45), (mt[1] = 0.62), (mt[3] = 0));
  },
  brass = (c, mt) => {
   ((c[0] = 0.24), (c[1] = 0.17), (c[2] = 0.075));
   ((mt[0] = -1), (mt[1] = 0.4), (mt[3] = 0));
  },
  shade = q => (c, mt) => {
   for (let i = 0; i < 3; i++) c[i] *= q;
   mt[3] *= q;
  },
  // over the seam where coat and trousers run into each other in one skin
  coat = q => (c, mt) => {
   c[0] = c[1] = c[2] = 0;
   mt[0] = 1;
   mt[3] = 0.27 * q;
  },
  put = o => raise(out, nt, o);
 let n = 0;
 // the hem hangs over the trousers
 n += put({
  f: (x, y, z) => min(y - HEM, HEM + 0.192 - y, body(x, y, z)),
  t: 0.012,
  r: 0.01,
  k: (x, y) => smooth(HEM + 0.182, HEM + 0.082, y),
  paint: coat(0.98),
  box: [0, 0.27, HEM - 0.06, HEM + 0.22]
 });
 // yoke over the shoulders, down to the seam across the chest
 const yo = (x, y, z) => min(y - 1.372 - abs(x) * 0.1, 0.176 - abs(x)),
  yoke = (x, y, z) => 0.0045 * edge(yo(x, y, z) / 0.0045);
 n += put({f: yo, t: 0.0045, paint: coat(0.84), box: [0, 0.3, 1.33, 1.6]});
 // cuffs
 const L = S.ua + S.fa;
 n += put({
  f: (x, y, z) => (body(x, y, z) > 0.02 ? -1 : min(S.at(x, y, z) - L + 0.058, L - 0.004 - S.at(x, y, z))),
  t: 0.0075,
  paint: coat(0.86),
  box: [0.2, 0.9, 0.7, 1.3]
 });
 // the flap over the zip, with studs
 const pl = (x, y, z) => (z > 0 ? -1 : min(0.021 - abs(x - 0.009), y - 0.842, 1.478 - y)),
  under = (x, y, z) => hem(x, y, z) + (yo(x, y, z) > 0 ? yoke(x, y, z) : 0);
 n += put({f: pl, t: 0.006, r: 0.005, fine: 2, under, paint: coat(0.95), box: [0, 0.06, 0.8, 1.52]});
 const stud = (list, on, box) =>
  put({f: (x, y, z) => (z > 0 ? -1 : max(...list.map(([a, b]) => 0.0072 - hypot(x - a, y - b)))), t: 0.0042, r: 0.005, fine: 3, under: on, paint: brass, box});
 n += stud(
  [0.9, 1.01, 1.12, 1.23, 1.34].map(y => [0.009, y]),
  (x, y, z) => under(x, y, z) + 0.0055,
  [0, 0.04, 0.87, 1.37]
 );
 // pockets with a flap: on the chest and at the hips
 for (const [px, py, w, h, t] of [
  [0.092, 1.262, 0.042, 0.052, 0.01],
  [0.098, 0.968, 0.05, 0.047, 0.012]
 ]) {
  const bag = (x, y, z) => (z > 0 || body(x, y, z) < 0 ? -1 : rbox(abs(x) - px, y - py, w, h, 0.009)),
   on = (x, y, z) => under(x, y, z) + t * edge(bag(x, y, z) / 0.009),
   fy = py + h - 0.016,
   box = [px - w - 0.03, px + w + 0.03, py - h - 0.03, py + h + 0.04];
  n += put({f: bag, t, r: 0.009, fine: 2, under, paint: coat(0.97), box});
  n += put({
   f: (x, y, z) => (z > 0 || body(x, y, z) < 0 ? -1 : rbox(abs(x) - px, y - fy, w + 0.004, 0.0235, 0.006)),
   t: 0.006,
   r: 0.005,
   fine: 2,
   under: on,
   paint: coat(0.86),
   box
  });
  n += stud(
   [
    [px, fy - 0.012],
    [-px, fy - 0.012]
   ],
   (x, y, z) => on(x, y, z) + 0.0055,
   box
  );
 }
 // elbows: leather, sewn on
 for (const E of S.el)
  n += put({
   f: (x, y, z) => 0.062 - hypot((x - E.x) * 1.15, (y - E.y) * 0.95, z - E.z - 0.05),
   t: 0.0045,
   fine: 2,
   paint: lea,
   box: [abs(E.x) - 0.12, abs(E.x) + 0.12, E.y - 0.12, E.y + 0.12]
  });
 // trousers: a bag on each thigh, patches on the knees, turned up at the bottom
 const th = (x, y, z) => (y > 0.83 ? -1 : min(rbox(z, y - 0.672, 0.058, 0.076, 0.012), abs(x) - 0.122)),
  onT = (x, y, z) => 0.018 * edge(th(x, y, z) / 0.013);
 // (a long coat hangs over them)
 if (HEM > 0.7) n += put({f: th, t: 0.018, r: 0.013, fine: 2, paint: shade(0.92), box: [0.08, 0.3, 0.55, 0.8]});
 if (HEM > 0.7)
  n += put({
   f: (x, y, z) => (y > 0.83 ? -1 : min(rbox(z, y - 0.73, 0.063, 0.025, 0.006), abs(x) - 0.118)),
   t: 0.007,
   r: 0.006,
   fine: 2,
   under: onT,
   paint: shade(0.78),
   box: [0.08, 0.3, 0.66, 0.8]
  });
 n += put({
  f: (x, y, z, a, b, c) => min(rbox(abs(x) - 0.112, y - 0.5, 0.052, 0.078, 0.022), (-c - 0.12) * 0.05),
  t: 0.007,
  r: 0.006,
  fine: 2,
  paint: lea,
  box: [0.02, 0.21, 0.38, 0.62]
 });
 n += put({f: (x, y) => min(y - 0.158, 0.206 - y), t: 0.008, r: 0.007, paint: shade(0.85), box: [0, 0.3, 0.12, 0.25]});
 return n;
}
/** what raiders wear: v 0 coat with a harness, 1 jacket with the tyre, 2 bare arms and a road sign, 3 hunter's jacket */
export function scav(out, S) {
 const nt = out.i.length / 3,
  {v, bare, boot} = S,
  body = (x, y, z) => S.off(x, y, z) - S.r * 1.3,
  put = o => raise(out, nt, o),
  shade = q => c => {
   for (let i = 0; i < 3; i++) c[i] *= q;
  },
  // cl 0.4: the colour of the gang does not go over it
  mat = (r, g, b, m, h) => (c, mt) => {
   ((c[0] = r), (c[1] = g), (c[2] = b));
   ((mt[0] = m), (mt[1] = h), (mt[3] = 0));
  },
  lea = mat(0.04, 0.026, 0.018, 0.45, 0.62),
  iron = mat(0.12, 0.11, 0.1, -1, 0.5),
  rubber = mat(0.022, 0.021, 0.02, 0.2, 0.8),
  // torn and mended: no straight line at the bottom
  torn = (x, z) => 0.009 * Math.sin(x * 47 + z * 31) + 0.006 * Math.sin(x * 121 - z * 83 + v),
  HEM = S.hem;
 let n = 0;
 // the hem hangs over the trousers
 n += put({
  f: (x, y, z) => min(y - HEM - torn(x, z), HEM + 0.115 - y, body(x, y, z)),
  t: 0.013,
  r: 0.01,
  fine: 2,
  k: (x, y) => smooth(HEM + 0.115, HEM + 0.04, y),
  paint: v ? null : shade(0.9),
  box: [0, 0.27, HEM - 0.06, HEM + 0.15]
 });
 if (!bare) {
  // yoke, collar side, cuffs held by a strap
  n += put({f: (x, y) => min(y - 1.372 - abs(x) * 0.1, 0.17 - abs(x)), t: 0.005, paint: shade(0.8), box: [0, 0.3, 1.33, 1.6]});
  const L = S.ua + S.fa,
   cu = (x, y, z) => (body(x, y, z) > 0.02 ? -1 : min(S.at(x, y, z) - L + 0.066, L - 0.004 - S.at(x, y, z)));
  n += put({f: cu, t: 0.008, paint: shade(0.78), box: [0.2, 0.9, 0.7, 1.3]});
  n += put({
   f: (x, y, z) => (body(x, y, z) > 0.02 ? -1 : 0.0105 - abs(S.at(x, y, z) - L + 0.036)),
   t: 0.005,
   r: 0.004,
   fine: 2,
   under: () => 0.008,
   paint: lea,
   box: [0.2, 0.9, 0.7, 1.3]
  });
  for (const E of S.el)
   n += put({
    f: (x, y, z) => 0.064 - hypot((x - E.x) * 1.1, (y - E.y) * 0.9, z - E.z - 0.05),
    t: v === 1 ? 0.011 : 0.0055,
    fine: 2,
    paint: v === 1 ? rubber : lea,
    box: [abs(E.x) - 0.12, abs(E.x) + 0.12, E.y - 0.12, E.y + 0.12]
   });
 }
 // a bag on the thigh, only on the side without the knife
 if (v) {
  const th = (x, y, z) => (y > HEM - 0.01 || x > 0 ? -1 : min(rbox(z, y - 0.685, 0.06, 0.07, 0.012), abs(x) - 0.12));
  n += put({f: th, t: 0.022, r: 0.014, fine: 2, paint: shade(0.85), box: [0.08, 0.3, 0.55, 0.82]});
  n += put({
   f: (x, y, z) => (x > 0 ? -1 : min(rbox(z, y - 0.738, 0.065, 0.024, 0.006), abs(x) - 0.116)),
   t: 0.007,
   r: 0.006,
   fine: 2,
   under: (x, y, z) => 0.022 * Math.sqrt(1 - (1 - clamp(th(x, y, z) / 0.014, 0, 1)) ** 2),
   paint: lea,
   box: [0.08, 0.3, 0.66, 0.82]
  });
 }
 // knees: a plate on a rubber pad with two straps round the leg, or leather that was sewn on
 const front = c => (-c - 0.1) * 0.05,
  knee = (x, y, c, a, b, r) => min(rbox(abs(x) - 0.112, y - 0.5, a, b, r), front(c)),
  kb = [0.0, 0.22, 0.36, 0.64];
 if (v === 1 || v === 3) {
  for (const y0 of [0.548, 0.452]) n += put({f: (x, y) => 0.011 - abs(y - y0), t: 0.0045, r: 0.004, fine: 2, paint: lea, box: [0, 0.25, y0 - 0.05, y0 + 0.05]});
  n += put({f: (x, y, z, a, b, c) => knee(x, y, c, 0.053, 0.08, 0.03), t: 0.013, r: 0.01, fine: 2, paint: rubber, box: kb});
  n += put({
   f: (x, y, z, a, b, c) => knee(x, y, c, 0.041, 0.064, 0.024),
   t: 0.006,
   r: 0.004,
   fine: 2,
   under: () => 0.013,
   paint: v === 1 ? iron : lea,
   box: kb
  });
 } else n += put({f: (x, y, z, a, b, c) => knee(x, y, c, 0.05, 0.085, 0.016), t: 0.007, r: 0.006, fine: 2, paint: lea, box: kb});
 // trousers bunched over the boot, two straps round the shaft
 n += put({
  f: (x, y) => min(y - boot - 0.045 - 0.006 * Math.sin(x * 60), boot + 0.1 - y),
  t: 0.009,
  r: 0.008,
  paint: shade(0.82),
  box: [0, 0.3, boot, boot + 0.14]
 });
 for (const y0 of [boot - 0.005, boot - 0.075])
  if (y0 > 0.12)
   n += put({f: (x, y) => 0.01 - abs(y - y0), t: 0.005, r: 0.004, fine: 2, paint: mat(0.05, 0.034, 0.022, 0.45, 0.55), box: [0, 0.3, y0 - 0.05, y0 + 0.05]});
 return n;
}
