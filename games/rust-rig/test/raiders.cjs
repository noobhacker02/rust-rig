// Raiders move and hold their guns at every distance, and nobody holds something that was put down long ago
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 320, 200, 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR} = rig,
   bad = [];
  let T = 1000;
  rig.join(['p0']);
  rig.start(0);
  rig.resetTruck(-190, {keep: true});
  const step = (n, z) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    for (const m of M) m.s = 'off';
    const x = rig.roadX(-z) + 1;
    if (z) Object.assign(P[0], {mode: 'foot', seat: -1, car: null, x, z, y: rig.ground(x, z), yaw: 0, hp: 100, safe: 9});
    rig.tick(1 / 60, [rig.none()]);
    rig.pose((T += 17), 1 / 60);
   }
  };
  let n = 0;
  for (const far of [14, 30, 36, 50]) {
   step(60, 120 + far);
   const A = rig.RA.filter(r => r.b && r.s !== 'dead' && r.s !== 'off'),
    a = A.map(r => r.b.p.map(v => v.x + v.y + v.z)),
    seen = A.map(() => 0);
   for (let k = 0; k < 20; k++) {
    step(2, 120 + far);
    A.forEach((r, i) => r.b && r.b.p.forEach((v, j) => (seen[i] += Math.abs(v.x + v.y + v.z - a[i][j]))));
   }
   A.forEach((r, i) => {
    if (!r.b) return;
    n++;
    const d = r.gm && !r.gm.fall ? r.gm.position.distanceTo(r.b.p[8]) : 0;
    if (d > 0.4) bad.push(`${far} m: a ${r.gun} is ${d.toFixed(1)} m from the hand`);
    if (seen[i] < 1e-4) bad.push(`${far} m: one with a ${r.gun} stands like a statue (${r.s})`);
   });
  }
  return {bad, n};
 });
 console.log(r.n + ' raiders looked at');
 for (const q of r.bad.slice(0, 12)) console.log(' ' + q);
 if (r.bad.length || r.n < 8) throw Error(r.bad.length + ' faults, ' + r.n + ' raiders');
});
