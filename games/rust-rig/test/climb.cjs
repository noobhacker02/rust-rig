// Climbs and vaults all over the map: a player walks at everything that can be climbed and jumps. Afterwards they stand on or behind it,
// not inside something, not falling through, and they can walk away. node test/climb.cjs [how many] [first seed]
const L = require('./lib.cjs');
const N = +(process.argv[2] || 400),
 seed = +(process.argv[3] || 1);
L.run(async b => {
 L.build();
 const p = await L.page(b, 320, 200, 5);
 await p.evaluate(() => {
  rig.join(['p0']);
  rig.start(0);
 });
 const all = {n: 0, bad: []};
 for (let part = 0; part < 8; part++) {
  const r = await p.evaluate(
   ([N, seed, part]) => {
    const {P, G, M, TR} = rig,
     p = P[0];
    let q = seed * 7919 + part * 104729;
    const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
    const S0 = -400 + part * 257,
     bad = [];
    let n = 0,
     tries = 0;
    rig.resetTruck(S0 + 128, {keep: true});
    const none = rig.none();
    const step = (k, o) => {
     for (let i = 0; i < k; i++) {
      G.spawnT = G.raidT = 9999;
      for (const m of M) m.s = 'off';
      rig.clearRaiders();
      p.hp = 100;
      p.st = 5;
      rig.tick(1 / 60, [Object.assign(rig.none(), o)]);
     }
    };
    while (n < N / 8 && tries++ < N * 400) {
     const s = S0 + R() * 257,
      x = rig.roadX(s) + (R() - 0.5) * 60,
      z = -s,
      a = R() * 6.283,
      y = rig.support(x, z, rig.ground(x, z) + 0.4, 0.2).y;
     if (y < rig.ground(x, z) - 0.05) continue;
     const dx = -Math.sin(a),
      dz = -Math.cos(a),
      l = rig.ledge(x, y, z, dx, dz, 1.15, 2.25);
     if (!l || l.o) continue;
     // a place where a person can stand to begin with
     const c = {x, z, r: 0.33, y};
     rig.collide(c, 0.33);
     if (Math.hypot(c.x - x, c.z - z) > 0.02) continue;
     Object.assign(p, {
      mode: 'foot',
      seat: -1,
      car: null,
      x,
      z,
      y,
      yaw: a,
      wyaw: a,
      pitch: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      mv: null,
      gnd: true,
      co: 0,
      sl: null,
      rd: null,
      up: 0,
      carry: null,
      q: null,
      dv: 0
     });
     G.mode = 'play';
     step(2, {});
     if (p.mode !== 'foot' || Math.hypot(p.x - x, p.z - z) > 0.1) continue;
     step(1, {jump: true, my: 1});
     if (!p.mv) continue;
     n++;
     const m = {k: p.mv.k, h: +p.mv.h.toFixed(2)},
      to = p.mv.b.clone();
     for (let i = 0; i < 120 && p.mv; i++) step(1, {});
     const e = {x: p.x, y: p.y, z: p.z};
     step(20, {});
     const why = [];
     if (p.mode !== 'foot') why.push('mode ' + p.mode);
     else {
      if (e.y - p.y > 0.6 && m.k === 'climb') why.push('fell ' + (e.y - p.y).toFixed(2));
      if (Math.hypot(e.x - p.x, e.z - p.z) > 0.75) why.push('pushed ' + Math.hypot(e.x - p.x, e.z - p.z).toFixed(2));
      if (p.y < rig.ground(p.x, p.z) - 0.1) why.push('under the ground');
      // out again: some direction must be free
      const x1 = p.x,
       z1 = p.z,
       y1 = p.y;
      let far = 0;
      for (let k = 0; k < 8 && far < 0.7; k++) {
       Object.assign(p, {x: x1, z: z1, y: y1, vx: 0, vz: 0, vy: 0, mv: null, yaw: a + (k * Math.PI) / 4, wyaw: a + (k * Math.PI) / 4, pitch: 0});
       step(40, {my: 1});
       far = Math.max(far, Math.hypot(p.x - x1, p.z - z1));
      }
      if (far < 0.7) why.push('stuck ' + far.toFixed(2));
     }
     if (why.length)
      bad.push(
       [why.join(', '), m.k, m.h, 'from', x.toFixed(1), (-z).toFixed(1), 'yaw', a.toFixed(2), 'to', to.x.toFixed(1), to.y.toFixed(1), (-to.z).toFixed(1)].join(
        ' '
       )
      );
    }
    return [n, bad];
   },
   [N, seed, part]
  );
  all.n += r[0];
  all.bad.push(...r[1]);
 }
 console.log(all.n + ' climbs, ' + all.bad.length + ' wrong');
 for (const q of all.bad.slice(0, 40)) console.log('  ' + q);
 if (all.n < N * 0.7) throw Error('too few climbs: ' + all.n);
 if (all.bad.length > Math.max(2, N * 0.002)) throw Error(all.bad.length + ' of ' + all.n + ' climbs go wrong');
});
