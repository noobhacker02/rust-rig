// A gun as a solid: from its triangles, how far any point is from the surface (negative inside). For tools/grips.cjs and test/grip.cjs
const pt = (px, py, pz, T, o) => {
 // squared distance from a point to triangle o of T
 const ax = T[o],
  ay = T[o + 1],
  az = T[o + 2],
  abx = T[o + 3] - ax,
  aby = T[o + 4] - ay,
  abz = T[o + 5] - az,
  acx = T[o + 6] - ax,
  acy = T[o + 7] - ay,
  acz = T[o + 8] - az,
  apx = px - ax,
  apy = py - ay,
  apz = pz - az,
  d1 = abx * apx + aby * apy + abz * apz,
  d2 = acx * apx + acy * apy + acz * apz;
 let u = 0,
  v = 0;
 const a = abx * abx + aby * aby + abz * abz,
  b = abx * acx + aby * acy + abz * acz,
  c = acx * acx + acy * acy + acz * acz,
  d3 = d1 - a,
  d4 = d2 - b,
  d5 = d1 - b,
  d6 = d2 - c;
 if (d1 <= 0 && d2 <= 0);
 else if (d3 >= 0 && d4 <= d3) u = 1;
 else if (d1 * d4 - d3 * d2 <= 0 && d1 >= 0 && d3 <= 0) u = d1 / (d1 - d3);
 else if (d6 >= 0 && d5 <= d6) v = 1;
 else if (d5 * d2 - d1 * d6 <= 0 && d2 >= 0 && d6 <= 0) v = d2 / (d2 - d6);
 else if (d3 * d6 - d5 * d4 <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
  v = (d4 - d3) / (d4 - d3 + (d5 - d6));
  u = 1 - v;
 } else {
  const va = d3 * d6 - d5 * d4,
   vb = d5 * d2 - d1 * d6,
   vc = d1 * d4 - d3 * d2,
   q = 1 / (va + vb + vc);
  u = vb * q;
  v = vc * q;
 }
 const x = apx - u * abx - v * acx,
  y = apy - u * aby - v * acy,
  z = apz - u * abz - v * acz;
 return x * x + y * y + z * z;
};
/** T: numbers, nine per triangle. lo, hi: the box that matters. h: cell */
exports.solid = (T, lo, hi, h = 0.0025, band = 0.03) => {
 const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1),
  [nx, ny, nz] = n,
  D = new Float32Array(nx * ny * nz).fill(band * band),
  W = [0, 1, 2].map(() => new Int16Array(nx * ny * nz + 1)),
  at = (i, j, k) => i + nx * (j + ny * k),
  N = T.length / 9;
 for (let t = 0; t < N; t++) {
  const o = t * 9,
   a = [],
   b = [];
  let out = false;
  for (let c = 0; c < 3; c++) {
   const q = [T[o + c], T[o + 3 + c], T[o + 6 + c]],
    l = Math.min(...q),
    m = Math.max(...q);
   a.push(Math.max(0, Math.ceil((l - band - lo[c]) / h)));
   b.push(Math.min(n[c] - 1, Math.floor((m + band - lo[c]) / h)));
   if (a[c] > b[c]) out = true;
  }
  if (!out)
   for (let k = a[2]; k <= b[2]; k++)
    for (let j = a[1]; j <= b[1]; j++)
     for (let i = a[0]; i <= b[0]; i++) {
      const d = pt(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h, T, o),
       q = at(i, j, k);
      if (d < D[q]) D[q] = d;
     }
  // the surfaces a straight line passes, along all three axes: in counts one, out takes one off
  for (let c = 0; c < 3; c++) {
   const u = (c + 1) % 3,
    v = (c + 2) % 3,
    A = [T[o + u], T[o + v]],
    B = [T[o + 3 + u], T[o + 3 + v]],
    C = [T[o + 6 + u], T[o + 6 + v]],
    ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
   if (Math.abs(ar) < 1e-14) continue;
   const e = 1.37e-5, // never exactly on an edge
    u0 = Math.max(0, Math.ceil((Math.min(A[0], B[0], C[0]) - lo[u] - e) / h)),
    u1 = Math.min(n[u] - 1, Math.floor((Math.max(A[0], B[0], C[0]) - lo[u] - e) / h)),
    v0 = Math.max(0, Math.ceil((Math.min(A[1], B[1], C[1]) - lo[v] - e) / h)),
    v1 = Math.min(n[v] - 1, Math.floor((Math.max(A[1], B[1], C[1]) - lo[v] - e) / h));
   for (let i = u0; i <= u1; i++)
    for (let j = v0; j <= v1; j++) {
     const x = lo[u] + i * h + e,
      y = lo[v] + j * h + e,
      s = ((x - A[0]) * (C[1] - A[1]) - (y - A[1]) * (C[0] - A[0])) / ar,
      r = ((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])) / ar;
     if (s < 0 || r < 0 || s + r > 1) continue;
     const w = T[o + c] + s * (T[o + 3 + c] - T[o + c]) + r * (T[o + 6 + c] - T[o + c]);
     let k = Math.ceil((w - lo[c]) / h);
     if (k >= n[c]) continue;
     if (k < 0) k = 0;
     const g = [0, 0, 0];
     g[c] = k;
     g[u] = i;
     g[v] = j;
     // the normal looks back along the line: going in
     W[c][at(...g)] += ar > 0 ? -1 : 1;
    }
  }
 }
 for (let c = 0; c < 3; c++) {
  const st = [1, nx, nx * ny][c],
   g = [0, 0, 0],
   u = (c + 1) % 3,
   v = (c + 2) % 3;
  for (g[u] = 0; g[u] < n[u]; g[u]++)
   for (g[v] = 0; g[v] < n[v]; g[v]++) {
    g[c] = 0;
    let q = at(...g),
     s = 0;
    for (let k = 0; k < n[c]; k++, q += st) W[c][q] = s += W[c][q];
   }
 }
 for (let i = 0; i < D.length; i++) {
  const d = Math.sqrt(D[i]),
   s = (W[0][i] > 0) + (W[1][i] > 0) + (W[2][i] > 0);
  D[i] = s > 1 ? -d : d;
 }
 return field({D, lo, n, h, band});
};
/** the distance anywhere, out of the measured grid. `grid` is kept on it, so that it can be put away and read again */
const field = (exports.field = grid => {
 const {D, lo, n, h, band} = grid,
  [nx, ny, nz] = n,
  at = (i, j, k) => i + nx * (j + ny * k);
 const f = (x, y, z) => {
  x = (x - lo[0]) / h;
  y = (y - lo[1]) / h;
  z = (z - lo[2]) / h;
  const i = Math.floor(x),
   j = Math.floor(y),
   k = Math.floor(z);
  if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return 0.08;
  x -= i;
  y -= j;
  z -= k;
  const q = at(i, j, k),
   a = nx,
   b = nx * ny,
   m = (p, r, t) => p + (r - p) * t;
  // further than was measured: far
  const r = m(m(m(D[q], D[q + 1], x), m(D[q + a], D[q + a + 1], x), y), m(m(D[q + b], D[q + b + 1], x), m(D[q + a + b], D[q + a + b + 1], x), y), z);
  return r > band * 0.98 ? 0.08 : r;
 };
 f.grid = grid;
 return f;
});
/** runs in the page: every triangle of a gun, in its own frame. id: its name, or a gun that is in the game */
exports.triangles = (id, lod) => {
 const g = id.traverse ? id : rig.gunCopy(id, lod),
  out = [],
  inv = g.matrixWorld.clone();
 g.updateWorldMatrix(true, true);
 inv.copy(g.matrixWorld).invert();
 g.traverse(o => {
  if (!o.isMesh) return;
  for (let q = o; q !== g; q = q.parent) if (!q.visible) return;
  const P = o.geometry.attributes.position,
   I = o.geometry.index,
   v = new o.position.constructor(),
   n = I ? I.count : P.count;
  // marks people left on a gun are flat pictures in front of it (guns.js, picture 7): no hand lies on those
  const K = o.geometry.attributes.aS;
  for (let i = 0; i < n; i++) {
   if (K && K.getX(I ? I.getX(i) : i) % 16 === 7) continue;
   v.fromBufferAttribute(P, I ? I.getX(i) : i)
    .applyMatrix4(o.matrixWorld)
    .applyMatrix4(inv);
   out.push(+v.x.toFixed(5), +v.y.toFixed(5), +v.z.toFixed(5));
  }
 });
 return {T: out, h2: g.userData.hand2 && g.userData.hand2.toArray()};
};
