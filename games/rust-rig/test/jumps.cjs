// Does everybody move fluidly? Measures jumps of hands, feet, heads and hips from one picture to the next, also when somebody
// changes what they do. node test/jumps.cjs 4 3 32 = players, stage, seconds. Before 27 Dec the worst was 153 cm.
const L = require('./lib.cjs'),
 fs = require('fs'),
 A = process.argv.slice(2).map(Number);
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 3);
 for (const f of ['bot.js', 'jumps.js']) await p.evaluate(fs.readFileSync(__dirname + '/' + f, 'utf8'));
 const r = await p.evaluate(
  a => {
   const o = rig.pose;
   rig.pose = (ms, d) => {
    o(ms, d);
    jumps.look(d);
   };
   bot(...a);
   return jumps.worst();
  },
  A.length ? A : [4, 1, 32]
 );
 const g = {};
 for (const o of r) {
  const [w, s, k] = o.k.split(' | '),
   e = (g[w + ' | ' + s] ??= {n: 0, bad: 0});
  e[k] = o.cm;
  e.n = Math.max(e.n, o.n);
  e.bad += o.bad;
 }
 const top = e => Math.max(e.hand || 0, e.foot || 0, e.head || 0),
  l = Object.entries(g).sort((x, y) => top(y[1]) - top(x[1]));
 if (!l.length) L.fail('nobody was measured');
 console.log('biggest jump in cm: hand foot head hip elbow knee');
 for (const [k, e] of l.slice(0, 12))
  console.log(k.padEnd(40), ['hand', 'foot', 'head', 'hip', 'elbow', 'knee'].map(q => String(Math.round(e[q] || 0)).padStart(4)).join(' '));
 // a stray is its own small body and still jerks more, a foot swings faster than a hand
 // getting up from every side while one turns round at once: a leg changed sides half way (68 cm at the knee, 30 Dec)
 const up = await p.evaluate(() => {
  rig.start(1);
  const {P, G, TR} = rig,
   q = P[0],
   s = -TR.p.z + 14;
  let T = 5e5,
   ups = 0;
  const step = () => {
   G.spawnT = G.raidT = G.hunt.t = 9999;
   for (const m of rig.M) if (m.s !== 'dead') m.s = 'off';
   q.hp = 100;
   rig.tick(
    1 / 60,
    P.map(() => rig.none())
   );
   rig.pose((T += 1000 / 60), 1 / 60);
  };
  for (let i = 0; i < 48; i++) {
   const a = (i * Math.PI) / 8;
   Object.assign(q, {
    mode: 'foot',
    seat: -1,
    car: null,
    gr: null,
    mv: null,
    carry: null,
    x: rig.roadX(s) + 1,
    z: -s,
    y: undefined,
    vx: 0,
    vz: 0,
    up: 0,
    yaw: a * 2.3
   });
   for (let j = 0; j < 12; j++) step();
   // (from here on it counts, not the leap out of the seat)
   if (!i) for (const k in jumps.out) delete jumps.out[k];
   rig.knock(q, Math.sin(a) * 4, 2, Math.cos(a) * 4);
   for (let j = 0; j < 400 && q.mode === 'rag'; j++) step();
   if (q.up > 0) ups++;
   // (long enough: the leap to the next place must not count as getting up)
   for (let j = 0; j < 100; j++) {
    q.yaw += i % 3 ? (i % 2 ? 0.063 : -0.063) : 0;
    step();
   }
  }
  return {ups, w: jumps.worst().filter(o => /getting up/.test(o.k))};
 });
 const most = up.w.reduce((m, o) => (/foot$|knee$/.test(o.k) ? Math.max(m, o.cm) : m), 0);
 console.log(`up from the ground ${up.ups} times, biggest jump of a leg ${most.toFixed(0)} cm`);
 if (up.ups < 40) L.fail(`only ${up.ups} of 48 got up`);
 if (most > 35) L.fail(`getting up, a leg jumps ${most.toFixed(0)} cm in one picture`);
 for (const [k, e] of l) if (e.hand > 45 || e.head > 45 || e.foot > 55) L.fail(k + ': ' + Math.round(top(e)) + ' cm in one picture');
});
