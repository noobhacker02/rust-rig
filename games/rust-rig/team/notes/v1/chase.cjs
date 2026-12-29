process.env.NB = '1';
const L = require('/home/user/rust-rig/games/rust-rig/test/lib.cjs');
L.run(async b => {
 for (const n of [1, 4]) {
  const p = await L.page(b, 320, 180, 5);
  const r = await p.evaluate(n => {
   const {P, G, TR, CARS, M} = rig, out = [];
   rig.OPT.intro = 0;
   rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
   for (const s0 of [380, 460, 540]) {
    rig.start(1);
    rig.resetTruck(s0, {keep: true});
    TR.on = TR.lights = true;
    P.slice(0, n).forEach((q, i) => Object.assign(q, {mode: 'seat', seat: i, car: null}));
    let T = 1000;
    const step = k => { for (let i = 0; i < k; i++) { G.spawnT = 9999; if (G.hunt) G.hunt.t = 9999; for (const m of M) if (m.s !== 'dead') m.s = 'off'; for (const q of P) if (q.on) q.hp = 100; const s = -TR.p.z + 11 / 60; TR.p.z = -s; TR.p.x = rig.roadX(s); TR.v.set(0, 0, -11); TR.spd = 11; rig.tick(1 / 60, P.map(() => rig.none())); rig.pose((T += 1000 / 60), 1 / 60); } };
    step(30);
    rig.raidCars(n > 2 ? 2 : 1, {dark: true, behind: true});
    let lit = '';
    const row = [];
    for (let k = 0; k < 88; k++) {
     step(15);
     const cs = CARS.filter(c => c.raider && !c.dead && c.who?.some(w => w?.t === 'raider'));
     const d = cs.map(c => (-c.p.z > -TR.p.z ? 'AHEAD ' : '') + Math.round(Math.hypot(c.p.x - TR.p.x, c.p.z - TR.p.z)));
     if (!lit && cs.some(c => c.lights)) lit = `lamps on after ${(k + 1) / 4} s at ${d.join(', ')} m`;
     if (k % 12 === 0) row.push(d.join('/'));
    }
    out.push(`${n} players, s ${s0}: ${lit || 'never lit'} | ${row.join(' ')}`);
   }
   return out;
  }, n);
  for (const l of r) console.log(l);
  await p.close();
 }
});
