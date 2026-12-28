// The nailer, the drum rifle, and filling a gun round by round: does each do its own job, and is nothing made or lost?
//   node test/newguns.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 const r = await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1']);
  rig.start(0);
  const {P, G, M, TR, BOX, WPN} = rig,
   bad = [],
   out = {};
  let T = 1000;
  const keep = new Set();
  const tick = (n = 1, f) => {
   while (n--) {
    G.spawnT = G.raidT = 9999;
    for (const m of M) if (!keep.has(m)) m.s = 'off';
    rig.clearRaiders();
    for (const q of P) ((q.hp = 100), (q.safe = 9));
    rig.tick(
     1 / 60,
     P.map((q, i) => Object.assign(rig.none(), f?.(i)))
    );
    if ((T += 16.7) % 4 < 1) rig.pose(T, 1 / 60);
   }
  };
  const me = f => i => (i ? null : f);
  rig.resetTruck(-150, {keep: true});
  const X = rig.roadX(-60),
   put = (q, x, z, yaw = 0) =>
    Object.assign(q, {mode: 'foot', seat: -1, x, z, yaw, pitch: 0, menu: null, carry: null, y: undefined, vx: 0, vz: 0, rel: 0, cd: 0, sw: 0, scan: false});
  const arm = (id, n, bag) => {
   P[0].guns = [{id, n, lv: 0}];
   P[0].gi = 0;
   P[0].bag = {...bag};
   P[0].rel = P[0].cd = 0;
   for (const k in BOX) delete BOX[k];
  };
  put(P[0], X, 60);
  put(P[1], X + 40, 60);
  tick(20);
  const mon = (t, x, z) => {
   // there are only so many bodies: the ones from before give theirs back
   if (!keep.size) rig.clearM();
   const m = rig.spawn(t, x, z, Math.PI, 'hunt');
   if (!m) return null;
   keep.add(m);
   Object.assign(m, {hp: 400, wait: 0, nk: 0, goal: {x: P[0].x, z: P[0].z}, gt: 9});
   return m;
  };
  // ---- scrap to nails: never more than there was
  arm('nailer', 0, {scrap: 3});
  const nails = () => P[0].guns[0].n + P[0].bag.scrap * 6;
  tick(1, me({reload: true}));
  tick(150);
  out.nails = [P[0].guns[0].n, P[0].bag.scrap];
  if (out.nails.join() !== '18,0') bad.push('three scrap give ' + out.nails);
  P[0].bag.scrap = 1;
  P[0].guns[0].n = 20;
  tick(1, me({reload: true}));
  tick(150);
  if (nails() !== 26 || P[0].guns[0].n !== 20) bad.push('a full tin was filled anyway: ' + P[0].guns[0].n);
  // out of the locker beside it: no, that is for the truck
  TR.toWorld(rig.V ? new rig.V.Vector3(2.4, 0, 1) : 0, (out.v = new rig.V.Vector3()));
  arm('nailer', 0, {});
  put(P[0], out.v.x, out.v.z);
  delete out.v;
  BOX.scrap = 10;
  tick(150);
  if (BOX.scrap !== 10 || P[0].guns[0].n) bad.push('the nailer eats the locker: ' + BOX.scrap);
  // a second one: its nails go back to scrap, never one each
  arm('nailer', 0, {});
  put(P[0], X, 60);
  rig.giveGun(P[0], 'nailer', 24);
  if (P[0].bag.scrap !== 4) bad.push('a second nailer gives ' + P[0].bag.scrap + ' scrap');
  // ---- nailed to the ground
  const nailed = (t, dist = 6) => {
   keep.clear();
   arm('nailer', 24, {});
   put(P[0], X, 60);
   tick(5);
   const m = mon(t, X, 60 - dist);
   if (!m) return ((out[t] = 'none here'), null);
   tick(3, i => (i ? null : {}));
   let k = 0;
   while (!m.nail && k++ < 90) {
    P[0].yaw = Math.atan2(P[0].x - m.x, P[0].z - m.z);
    tick(1, me({fire: true}));
   }
   return m;
  };
  let m = nailed('runner');
  if (!m?.nail) bad.push('nails do not hold a runner');
  else {
   const x = m.x,
    z = m.z,
    hp = 400 - m.hp;
   let far = 0,
    t = 0;
   while (m.nail && t < 300) {
    tick();
    t++;
    if (m.nail) far = Math.max(far, Math.hypot(m.x - x, m.z - z));
   }
   out.runner = {hp: Math.round(hp), held: +(t / 60).toFixed(2), slid: +far.toFixed(3)};
   if (t < 110 || t > 170 || far > 0.05) bad.push('held for ' + t / 60 + ' s, slid ' + far.toFixed(2) + ' m');
   const q = {x: m.x, z: m.z};
   put(P[0], X, 60);
   tick(90);
   out.runner.after = +Math.hypot(m.x - q.x, m.z - q.z).toFixed(2);
   if (out.runner.after < 0.6) bad.push('it never comes loose again');
  }
  // somebody runs into it: it stays, they go round
  m = nailed('runner');
  if (m?.nail) {
   const x = m.x,
    z = m.z;
   P[0].yaw = Math.atan2(P[0].x - x, P[0].z - z);
   let near = 9;
   for (let i = 0; i < 80 && m.nail; i++) {
    P[0].yaw = Math.atan2(P[0].x - m.x, P[0].z - m.z);
    tick(1, me({my: 1, run: true}));
    near = Math.min(near, Math.hypot(P[0].x - m.x, P[0].z - m.z));
   }
   out.into = [+near.toFixed(2), +Math.hypot(m.x - x, m.z - z).toFixed(3), P[0].mode];
   if (near < 0.5 || (m.nail && out.into[1] > 0.05)) bad.push('running into it: ' + out.into);
   if (P[0].mode === 'grab') bad.push('grabbed by one that is nailed down');
  }
  // something heavy pushes it: the nail is out
  m = nailed('runner');
  if (m?.nail) {
   m.x += 0.2;
   tick(2);
   if (m.nail) bad.push('a push does not tear the nail out');
  }
  // knocked down or dead: no nail left
  m = nailed('runner');
  if (m?.nail) {
   m.hp = 1;
   P[0].cd = 0;
   tick(20, me({fire: true}));
   if (m.nail) bad.push('dead and still nailed down');
  }
  // big ones only get slower
  for (const t of ['brute', 'hauler']) {
   m = nailed(t, 9);
   out[t] = !!m?.nail;
   if (m?.nail) bad.push(t + ' is held by nails');
  }
  // ---- round by round
  const count = a => P[0].guns[0].n + (P[0].bag[a] || 0);
  for (const [id, a, full] of [
   ['turner', 'bullets', 8],
   ['shotgun', 'shells', 5]
  ]) {
   keep.clear();
   arm(id, 0, {[a]: 20});
   put(P[0], X, 60);
   const seen = [];
   for (let i = 0; i < 420; i++) {
    tick();
    if (count(a) !== 20) bad.push(id + ': ' + count(a) + ' of 20 after ' + i);
    if (seen[seen.length - 1] !== P[0].guns[0].n) seen.push(P[0].guns[0].n);
    if (P[0].rel <= 0 && i > 5) break;
   }
   out[id] = seen.join('');
   if (seen.length !== full + 1) bad.push(id + ' is not filled one by one: ' + seen);
   // broken off after two
   arm(id, 0, {[a]: 20});
   let i = 0;
   while (P[0].guns[0].n < 2 && i++ < 400) tick();
   tick(1, me({fire: true}));
   let w = 0;
   while (P[0].guns[0].n === 2 && w++ < 60) tick();
   out[id + ' off'] = [P[0].guns[0].n, P[0].bag[a], +(w / 60).toFixed(2)];
   if (P[0].guns[0].n !== 1 || P[0].bag[a] !== 18 || w > 25) bad.push(id + ' broken off: ' + out[id + ' off']);
   // changing guns in the middle keeps what is in it
   tick(60);
   P[0].guns = [
    {id, n: 0, lv: 0},
    {id: 'bat', n: 0, lv: 0}
   ];
   P[0].bag = {[a]: 20};
   i = 0;
   while (P[0].guns[0].n < 2 && i++ < 400) tick();
   tick(1, me({next: true}));
   tick(120);
   if (P[0].guns[0].n !== 2 || P[0].bag[a] !== 18) bad.push(id + ' put away while filling: ' + P[0].guns[0].n + ' ' + P[0].bag[a]);
  }
  // ---- through one into the next
  for (const id of ['turner', 'revolver']) {
   keep.clear();
   arm(id, 6, {});
   put(P[0], X, 60);
   tick(3);
   const a = mon('runner', X, 54),
    c = mon('runner', X + 0.05, 51);
   if (!a || !c) {
    out[id + ' two'] = 'not two runners here';
    continue;
   }
   tick(3);
   P[0].yaw = Math.atan2(P[0].x - a.x, P[0].z - a.z);
   P[0].cd = P[0].sw = 0;
   P[0].lock = false;
   tick(2, i => (i ? null : {}));
   tick(1, me({fire: true}));
   out[id + ' shot'] = P[0].guns[0].n;
   out[id + ' two'] = [Math.round(400 - a.hp), Math.round(400 - c.hp)];
   if (!(a.hp < 400) || c.hp < 400 !== (id === 'turner')) bad.push(id + ' and two in a row: ' + out[id + ' two']);
  }
  // three in a row, the farthest one made first: the bullet goes into the next one, not over it
  keep.clear();
  arm('turner', 6, {});
  put(P[0], X, 60);
  tick(3);
  const row = [mon('runner', X, 55), mon('runner', X, 44), mon('runner', X, 51)];
  tick(3);
  P[0].yaw = Math.atan2(P[0].x - row[0].x, P[0].z - row[0].z);
  P[0].cd = P[0].sw = 0;
  tick(2, i => (i ? null : {}));
  tick(1, me({fire: true}));
  out.row = row.map(m => Math.round(400 - m.hp));
  if (!(row[2].hp < 400) || row[1].hp < 400) bad.push('three in a row: ' + out.row);
  // the truck takes a nailed one along, it does not stand in it
  m = nailed('runner');
  if (m?.nail) {
   put(P[0], X + 12, 60);
   rig.resetTruck(-(m.z + 4), {keep: true});
   TR.p.x = m.x;
   let inside = 0;
   for (let i = 0; i < 130; i++) {
    TR.v.set(0, 0, -2);
    TR.p.z -= 2 / 60;
    if (m.nail) m.nail.t = 9;
    tick();
    if (TR.near(m.x, m.z, -0.05)) inside++;
   }
   out.truck = [inside, !!m.nail, +TR.p.z.toFixed(1), +m.z.toFixed(1)];
   if (inside > 6 || m.nail) bad.push('a slow truck and a nailed one: ' + out.truck);
   rig.resetTruck(-150, {keep: true});
  }
  // nailed down it does not climb
  m = nailed('runner', 2.2);
  if (m?.nail) {
   put(P[0], m.x, m.z + 1.2);
   let up = 0;
   for (let i = 0; i < 130 && m.nail; i++) {
    Object.assign(P[0], {x: m.x, z: m.z + 1.2, y: 1.5, vy: 0, safe: 0, hp: 100});
    tick();
    up = Math.max(up, m.cl || 0, m.yc || 0);
    P[0].safe = 0;
   }
   out.climb = [up, P[0].mode];
   if (up > 0 || P[0].mode === 'rag') bad.push('nailed and still climbs: ' + out.climb);
   put(P[0], X, 60);
  }
  // on the truck: fire stops the loading and shoots, and it can be filled up again
  for (const [id, a] of [
   ['turner', 'bullets'],
   ['shotgun', 'shells']
  ]) {
   keep.clear();
   arm(id, 0, {[a]: 20});
   P[0].mode = 'seat';
   P[0].seat = 3;
   let i = 0;
   while (P[0].guns[0].n < 2 && i++ < 400) tick();
   tick(1, me({fire: true}));
   tick(75);
   const n = P[0].guns[0].n;
   tick(1, me({reload: true}));
   tick(330);
   (out.bed ??= {})[id] = [n, P[0].guns[0].n, P[0].mode + P[0].seat];
   if (n !== 1 || P[0].guns[0].n < 5) bad.push(id + ' on the truck: ' + out.bed[id]);
  }
  put(P[0], X, 60);
  // the clicks stop with the loading
  arm('turner', 0, {bullets: 20});
  let clicks = 0;
  const clk0 = rig.S?.round;
  if (clk0) {
   rig.S.round = id => (clicks++, clk0(id));
   let i = 0;
   while (P[0].guns[0].n < 2 && i++ < 400) tick();
   tick(1, me({fire: true}));
   tick(30);
   rig.S.round = clk0;
   out.clicks = clicks;
   if (clicks < 2 || clicks > 3) bad.push('two rounds, ' + clicks + ' sounds');
  } else out.clicks = 'no sound here';
  // ---- on the body: while it is loaded the end of the stock is in front of the chest
  keep.clear();
  const v = new rig.V.Vector3();
  for (const id of Object.keys(WPN).filter(k => WPN[k].two && !WPN[k].mnt && k !== 'sawn')) {
   arm(id, 0, {shells: 50, bullets: 50, rifle: 50, bolts: 9, scrap: 9});
   put(P[0], X, 60);
   let least = 9,
    n = 0;
   for (let i = 0; i < 150; i++) {
    tick();
    rig.pose((T += 16.7), 1 / 60);
    const k = rig.relK(P[0]);
    if (k < 0.18 || k > 0.8) continue;
    n++;
    const g = P[0].body.gun;
    v.set(0, 0, 0.33).applyQuaternion(g.q).add(g.p).sub(P[0].body.p[1]);
    least = Math.min(least, -Math.sin(P[0].yaw) * v.x - Math.cos(P[0].yaw) * v.z);
   }
   if (n) (out.stock ??= {})[id] = +least.toFixed(2);
   if (n && least < 0.1) bad.push(id + ': the stock is ' + least.toFixed(2) + ' m in front of the chest while loading');
  }
  // aim and change guns in the middle of it: the picture went black for good when the next thing was a tool (28 Dec)
  const all = Object.keys(WPN).filter(k => !WPN[k].mnt);
  for (const x of all)
   for (const y of all) {
    if (x === y) continue;
    arm(x, 1, {});
    P[0].guns.push({id: y, n: 1, lv: 0});
    P[0].last = P[0].swL = null;
    tick(4, me({aim: true, lx: 0.01}));
    tick(1, me({aim: true, next: true, lx: 0.01}));
    tick(4, me({lx: 0.01}));
    if (!Number.isFinite(P[0].yaw + P[0].pitch + P[0].cam.fov)) {
     bad.push('aiming with ' + x + ', then ' + y + ': the view is broken');
     P[0].yaw = P[0].pitch = 0;
    }
   }
  // saved and loaded
  arm('nailer', 11, {scrap: 2});
  P[0].guns.push({id: 'turner', n: 5, lv: 1});
  rig.saveKit();
  P[0].guns = [];
  rig.loadKit();
  if (JSON.stringify(P[0].guns.map(g => [g.id, g.n])) !== '[["nailer",11],["turner",5]]') bad.push('the save: ' + JSON.stringify(P[0].guns));
  return {out, bad};
 });
 console.log(JSON.stringify(r.out));
 for (const x of [...new Set(r.bad)].slice(0, 12)) L.fail(x);
});
