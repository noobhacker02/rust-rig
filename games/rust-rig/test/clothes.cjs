// What the four players and the raiders wear: no hole in coat or trousers, the layers really stand off the body, and every corner of them moves with it.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 const r = await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1', 'p2', 'p3']);
  rig.start(0);
  // close by, or a raider gets no body
  rig.resetTruck(-190, {keep: true});
  const all = rig.P.map((q, i) => ['player ' + i, q.body, 0]),
   seen = new Set();
  for (const gang of ['salt', 'toll', 'timber'])
   for (const rank of ['normal', 'normal', 'normal', 'heavy', 'boss']) {
    const r = rig.spawnRaider(rig.roadX(-172), 172, {gang, rank, gun: 'rifle'});
    for (let k = 0; k < 3 && !r?.b; k++)
     rig.tick(
      1 / 60,
      rig.P.map(() => rig.none())
     );
    r?.b?.far(false);
    if (r?.b && !seen.has(r.b.look)) all.push(['raider ' + r.b.look, r.b, 1]);
    seen.add(r?.b?.look);
    rig.clearRaiders();
   }
  return all.map(([name, body, man]) => {
   // the biggest skinned body somewhere in what makeBody gave back
   let g = null;
   const see = (o, d) => {
    if (!o || typeof o !== 'object' || d > 3) return;
    if (o.traverse) o.traverse(m => m.geometry?.attributes?.aMt && (g = !g || m.geometry.index.count > g.index.count ? m.geometry : g));
    else for (const k in o) see(o[k], d + 1);
   };
   see(body, 0);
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
   // the tip of both boots: straight on from the ball of the foot
   let toe = 0;
   for (const s of [-1, 1])
    for (const x of [-0.02, 0, 0.02]) {
     let hit = false;
     for (let i = 0; i < I.length && !hit; i += 3) {
      const t = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3],
       e = (a, b) => (P[b] - P[a]) * (0.03 - P[a + 1]) - (P[b + 1] - P[a + 1]) * (s * 0.14 + x - P[a]),
       [a, b, c] = [e(t[0], t[1]), e(t[1], t[2]), e(t[2], t[0])];
      hit = Math.min(P[t[0] + 2], P[t[1] + 2], P[t[2] + 2]) < -0.15 && ((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0));
     }
     if (!hit) toe++;
    }
   return {name, man, tris: Math.round(I.length / 3), bad, holes, toe};
  });
 });
 for (const q of r) console.log(Object.values(q).join(' '));
 if (r.length < 12) L.fail(`only ${r.length} bodies looked at`);
 for (const q of r) {
  if (q.bad) L.fail(`${q.name}: ${q.bad} corners that belong to no bone`);
  if (q.holes) L.fail(`${q.name}: ${q.holes} holes in coat or trousers`);
  if (q.toe) L.fail(`${q.name}: the boots are open in front`);
  if (q.tris < (q.man ? 25000 : 45000) || q.tris > 75000) L.fail(`${q.name}: ${q.tris} triangles, the layers are missing or far too heavy`);
 }
});
