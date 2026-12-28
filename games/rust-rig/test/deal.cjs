// The road number: the same number is the same road, number 0 is the road as it was built, and the truck gets through on all of them.
// node test/deal.cjs [how many numbers]
const L = require('./lib.cjs');
const N = +process.argv[2] || 40;
L.run(async b => {
 L.build();
 const p = await L.page(b, 640, 360, 5);
 const r = await p.evaluate(N => {
  const {G, M, RA, World: Wo} = rig,
   out = {bad: [], n: {}};
  rig.join(['p0', 'p1']);
  const f = v => Math.round(v * 50),
   cars = () => rig.WRK.map(w => [f(w.x), f(-w.s), f(w.yaw)].join()).join('|'),
   tops = () => rig.WRK.map(w => w.c.map(q => [f(q.x), f(q.z), f(q.top ?? 0)].join()).join()).join('|'),
   loot = () =>
    rig.items
     .filter(i => !i.temp)
     .map(i => [i.k, f(i.x), f(i.y), f(i.z)].join())
     .join('|'),
   who = () => M.map(m => [m.t, f(m.x), f(m.z)].join()).join('|') + '/' + RA.length,
   lamps = () => Wo.LAMPS.map(l => +(l.on !== false)).join(''),
   all = () => ({cars: cars(), tops: tops(), loot: loot(), who: who(), lamps: lamps(), sky: G.stormAt + '/' + G.snowAt}),
   go = (no, k = 0) => {
    rig.deal(no);
    rig.start(k);
    return all();
   },
   same = (a, b, w) => {
    for (const k in a) if (a[k] !== b[k]) out.bad.push(w + ': other ' + k);
   };
  const open = [];
  for (let s = -390; s < 1500; s += 10) open.push(rig.way(s, s + 30));
  out.shut = open.filter(v => !v).length;
  // some of them lie half in a hedge as it is
  const stuck = () =>
   M.filter(m => {
    const e = {x: m.x, z: m.z};
    if (m.t === 'digger' || m.play) return false;
    for (let k = 0; k < 3; k++) rig.collide(e, 0.3);
    return Math.hypot(e.x - m.x, e.z - m.z) > 0.25;
   }).map(m => m.t + ' ' + (-m.z | 0) + '/' + (m.x - rig.roadX(-m.z)).toFixed(1));
  const o = go(0),
   n0 = stuck().length,
   a = go(7);
  go(12);
  same(a, go(7), 'road 7 again');
  // what somebody pushed or took is back as well
  const w = rig.WRK.find(q => !q.fixed && q.s > -300 && q.s < 0);
  rig.items[3].home = {...rig.items[3].home};
  rig.start(1);
  rig.start(0);
  same(a, all(), 'road 7 after Try again');
  same(o, go(0), 'road 0');
  const diff = (x, y) => {
   x = x.split('|');
   y = y.split('|');
   return x.filter(q => !y.includes(q)).length;
  };
  const cans = s => rig.items.filter(i => i.k === 'can' && !i.temp && i.s < s).length,
   c0 = [345, 668, 1010, 2000].map(cans);
  const D = {cars: 0, loot: 0, who: 0, storm: 0, none: 0, n: 0};
  for (let i = 1; i <= N; i++) {
   const no = (i * 37) % 999 || 5,
    q = go(no);
   D.n++;
   D.cars += diff(q.cars, o.cars);
   D.loot += diff(q.loot, o.loot);
   D.who += M.length;
   if (G.stormAt > 1e8) D.none++;
   open.forEach((v, j) => {
    if (v && !rig.way(j * 10 - 390, j * 10 - 360)) out.bad.push(`road ${no}: shut at ${j * 10 - 390}`);
   });
   if ('' + [345, 668, 1010, 2000].map(cans) !== '' + c0) out.bad.push(`road ${no}: other number of cans in an area`);
   for (const w of rig.WRK)
    if (w.b0 && w.x0 !== w.b0[0]) {
     const c = Math.cos(w.yaw),
      n = Math.sin(w.yaw),
      g = (a, e) => rig.ground(w.x + c * a + n * e, w.z - n * a + c * e) - rig.ground(w.x, w.z),
      C = Math.cos(w.b0[2]),
      S = Math.sin(w.b0[2]),
      h = (a, e) => rig.ground(w.b0[0] + C * a + S * e, w.b0[1] - S * a + C * e) - rig.ground(...w.b0);
     for (const a of [-w.w, w.w])
      for (const e of [-0.65 * w.L, 0.65 * w.L])
       if (Math.abs(g(a, e) - h(a, e)) > 0.1) out.bad.push(`road ${no}: a wheel of the car at ${w.s | 0} is off by ${(g(a, e) - h(a, e)).toFixed(2)}`);
     for (const i of rig.items) if (!i.temp && Math.hypot(i.x - w.x, i.z - w.z) < 1.6) out.bad.push(`road ${no}: ${i.k} in a car at ${w.s | 0}`);
    }
   let s = stuck();
   // the trader and the dropped crate are not part of the number, they can stand beside somebody once
   for (let k = 0; k < 2 && s.length > n0; k++) {
    rig.start(0);
    s = stuck();
   }
   if (s.length > n0) out.bad.push(`road ${no}: stands in something: ${s}`);
  }
  for (const k of ['cars', 'loot', 'who', 'none']) out.n[k] = +(D[k] / D.n).toFixed(2);
  out.built = M0(o);
  function M0(o) {
   return o.who.split('|').length;
  }
  rig.deal(0);
  // the real way in: a new trip gets a number, "Try again" keeps it
  G.sameRoad = undefined;
  const seen = [];
  for (let i = 0; i < 4; i++) {
   rig.trip(0);
   seen.push(G.road);
   rig.start(0);
   if (G.road !== seen[i]) out.bad.push('Try again has another road');
  }
  out.seen = seen;
  if (new Set(seen).size < 3 || seen.includes(0)) out.bad.push('new trips are not new: ' + seen);
  return out;
 }, N);
 console.log(
  `${N} roads. For each: ${r.n.cars} cars and ${r.n.loot} finds somewhere else, ${r.n.who} infected (built: ${r.built}), without a storm ${r.n.none * 100}%. Drawn: ${r.seen}`
 );
 for (const q of r.bad.slice(0, 25)) console.log(' ' + q);
 if (r.bad.length) throw Error(r.bad.length + ' faults');
 if (r.n.loot < 15 || r.n.cars < 2) throw Error('the roads are all the same');
});
