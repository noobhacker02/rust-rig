// Does an attack really come? Four players held on the road where many infected play dead: how many of the hunters reach them,
// and has any of them no body? node test/hunts.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 160, 100, 5);
 const s = await p.evaluate(() => {
  const {P, G, M, TR} = rig,
   log = [];
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1', 'p2', 'p3']);
  const H = G.hunt;
  let came = 0,
   made = 0,
   inv = 0,
   hunts = 0;
  for (const s of [60, 1200, 1230, 1290, 1410]) {
   rig.start(0);
   rig.resetTruck(s, {keep: true});
   let reach = new Set(),
    all = new Set(),
    un = new Map();
   const put = () =>
    P.forEach((q, i) =>
     Object.assign(q, {
      mode: 'foot',
      seat: -1,
      car: null,
      x: rig.roadX(s - 3 * i) + 2.5 + (i % 2),
      z: -(s - 3 * i),
      y: undefined,
      vx: 0,
      vz: 0,
      hp: 100,
      safe: 1,
      carry: null,
      gr: null,
      mv: null
     })
    );
   for (let i = 0; i < 60; i++) {
    put();
    G.spawnT = G.raidT = 9999;
    H.t = 9999;
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
   }
   H.ph = 'calm';
   H.t = 0;
   G.gcd = 0;
   let st = 0,
    i = 0;
   for (; i < 60 * 42; i++) {
    put();
    G.spawnT = G.raidT = 9999;
    G.gcd = 0;
    for (const m of M) if (!m.hu && m.s === 'hunt') m.s = 'off';
    if (H.ph === 'calm' && st) break;
    if (H.ph !== 'calm') st = 1;
    else if (i > 900) break;
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
    if (H.ph === 'attack')
     for (const m of M)
      if (m.hu === 2 && m.t === 'runner') {
       all.add(m);
       if (!m.b && m.s === 'hunt') un.set(m, (un.get(m) || 0) + 1);
       if (m.b && P.some(q => Math.hypot(m.x - q.x, m.z - q.z) < 5)) reach.add(m);
      }
   }
   hunts++;
   made += all.size;
   came += reach.size;
   const iv = [...un.values()].filter(v => v > 300).length;
   inv += iv;
   log.push(
    s +
     ' ' +
     H.kind +
     ': runners in the attack ' +
     all.size +
     ', reached players ' +
     reach.size +
     ', bodyless >5 s ' +
     iv +
     ', lasted ' +
     (i / 60).toFixed(0) +
     ' s'
   );
  }
  return {log, made, came, inv};
 });
 console.log(s.log.join('\n') + '\nhunters ' + s.made + ', reached ' + s.came + ', without a body ' + s.inv);
 if (s.made < 8 || s.inv > s.made * 0.2 || s.came < s.made * 0.5) L.fail('the attack does not come');
});
