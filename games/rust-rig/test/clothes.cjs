// What the four players wear: no hole in coat or trousers, the layers really stand off the body, and every corner of them moves with it.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 const r = await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1', 'p2', 'p3']);
  rig.start(0);
  return rig.P.map(q => {
   // the biggest skinned body somewhere in what makeBody gave back
   let g = null;
   const see = (o, d) => {
    if (!o || typeof o !== 'object' || d > 3) return;
    if (o.traverse) o.traverse(m => m.geometry?.attributes?.aMt && (g = !g || m.geometry.index.count > g.index.count ? m.geometry : g));
    else for (const k in o) see(o[k], d + 1);
   };
   see(q.body, 0);
   const A = g.attributes,
    P = A.position.array,
    W = A.skinWeight.array,
    I = g.index.array,
    n = A.position.count;
   let bad = 0;
   for (let i = 0; i < n; i++) {
    const s = W[i * 4] + W[i * 4 + 1] + W[i * 4 + 2] + W[i * 4 + 3];
    if (!(Math.abs(s - 1) < 0.02) || !isFinite(P[i * 3] + P[i * 3 + 1] + P[i * 3 + 2])) bad++;
   }
   // straight out of the middle of each leg, all the way round: there has to be cloth
   let holes = 0;
   for (const s of [-1, 1])
    for (let y = 0.22; y < 0.8; y += 0.0413)
     for (let a = 0.05; a < 6.28; a += 0.31) {
      const o = [s * (y < 0.5 ? 0.115 : 0.105), y, y < 0.5 ? 0.012 : -0.003],
       dx = Math.cos(a),
       dz = Math.sin(a);
      let hit = false;
      for (let t = 0; t < I.length && !hit; t += 3) {
       const [i, j, k] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
       if ((P[i + 1] - y) * (P[j + 1] - y) > 0 && (P[i + 1] - y) * (P[k + 1] - y) > 0) continue;
       // cut the triangle at this height, then the line in the plane with the ray
       const c = [];
       for (const [u, v] of [
        [i, j],
        [j, k],
        [k, i]
       ])
        if (P[u + 1] < y !== P[v + 1] < y) {
         const f = (y - P[u + 1]) / (P[v + 1] - P[u + 1]);
         c.push([P[u] + (P[v] - P[u]) * f - o[0], P[u + 2] + (P[v + 2] - P[u + 2]) * f - o[2]]);
        }
       if (c.length < 2) continue;
       const [e, f] = c,
        h0 = e[0] * dz - e[1] * dx,
        h1 = f[0] * dz - f[1] * dx;
       if (h0 * h1 > 0 || h0 === h1) continue;
       const w = h0 / (h0 - h1);
       hit = (e[0] + (f[0] - e[0]) * w) * dx + (e[1] + (f[1] - e[1]) * w) * dz > 0;
      }
      if (!hit) holes++;
     }
   return {tris: I.length / 3, bad, holes};
  });
 });
 console.log(JSON.stringify(r));
 r.forEach((q, i) => {
  if (q.bad) L.fail(`player ${i}: ${q.bad} corners that belong to no bone`);
  if (q.holes) L.fail(`player ${i}: ${q.holes} holes in coat or trousers`);
  if (q.tris < 45000 || q.tris > 75000) L.fail(`player ${i}: ${q.tris} triangles, the layers are missing or far too heavy`);
 });
});
