// Doors as things: every house door opens, lets you through both ways without going through you, bursts open from a kick or a run,
// truck doors do not swing through people, cars can be locked. Pictures: test/out/doors*.png
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 960, 540);
 await p.evaluate(() => {
  rig.join(['p0', 'p1']);
  rig.start(0);
  rig.G.spawnT = rig.G.raidT = 9999;
  const {P, G, TR} = rig;
  window.T = 0;
  window.go = (n, I, each) => {
   for (let i = 0; i < n; i++) {
    T += 1000 / 60;
    rig.pose(T, 1 / 60);
    rig.tick(
     1 / 60,
     P.map((q, j) => Object.assign(rig.none(), j === 0 ? I : {}))
    );
    if (each?.() === false) return i;
   }
   return n;
  };
  window.put = (q, x, z, yaw) =>
   Object.assign(q, {mode: 'foot', seat: -1, x, z, y: undefined, vx: 0, vz: 0, yaw, wyaw: yaw, pitch: 0, mv: null, gr: null, safe: 9, hp: 100});
  // how far somebody is from the leaf of a door
  window.gap = (o, q) => {
   const w = o.yaw + o.a,
    dx = q.x - o.hx,
    dz = q.z - o.hz,
    u = Math.max(0, Math.min(o.w, dx * Math.cos(w) - dz * Math.sin(w)));
   return Math.hypot(dx - Math.cos(w) * u, dz + Math.sin(w) * u);
  };
  window.D = rig.INTER.filter(o => o.k === 'door');
 });
 // the hand is on the handle before the door moves, and goes with it
 const h = await p.evaluate(() => {
  const q = rig.P[0],
   out = [];
  rig.P[1].mode = 'dead';
  q.scan = false;
  for (const o of D.filter(o => !o.jam && !o.isOpen).slice(0, 5)) {
   rig.M.forEach(m => m.b && rig.freeM(m, false));
   const nx = Math.sin(o.yaw),
    nz = Math.cos(o.yaw);
   put(q, o.x + nx, o.z + nz, Math.atan2(nx, nz));
   go(20, {});
   if (Math.hypot(q.x - o.x - nx, q.z - o.z - nz) > 0.25) continue;
   const h = q.body.p[5].clone(),
    e = h.clone();
   let far = 9,
    own = 9,
    n = 0;
   go(40, {use: true}, () => {
    n++;
    if (Math.abs(o.a) < 0.02) return;
    // the first moment it moves
    rig.G.leaf.on(o, q.x, q.z, undefined, h, e);
    far = h.distanceTo(q.body.p[5]);
    own = h.distanceTo(e.setFromMatrixPosition(q.dh[0].matrix));
    return false;
   });
   out.push([n, +far.toFixed(2), +own.toFixed(2), q.dh[0].visible]);
   rig.G.leaf.reset(o);
  }
  return out;
 });
 console.log('pictures until it moves, hand of the body and own hand to the handle: ' + JSON.stringify(h));
 if (h.length < 2) L.fail('no shut door to try');
 // the wrist is a hand's breadth away from what the hand holds
 for (const [n, far, own, on] of h)
  if (n < 6 || n > 24 || far > 0.2 || own > 0.12 || !on) L.fail('a door opens without a hand on the handle: ' + [n, far, own, on]);
 let r = await p.evaluate(() => {
  const {P} = rig,
   q = P[0],
   out = {n: D.length, open: D.filter(o => o.isOpen).length, wrong: D.filter(o => Math.abs(o.a) > 0.3 !== !!o.c.off).length, stuck: [], through: 0, worst: 9};
  out.jam = D.filter(o => o.jam).length;
  for (const o of D.filter(o => !o.jam))
   for (const s of [1, -1]) {
    // stand 1.3 m in front of it, open it when it is shut, walk 2.6 m straight on
    const nx = Math.sin(o.yaw) * s,
     nz = Math.cos(o.yaw) * s,
     yaw = Math.atan2(nx, nz);
    const cx = o.hx + (Math.cos(o.yaw) * o.w) / 2,
     cz = o.hz - (Math.sin(o.yaw) * o.w) / 2;
    put(q, cx + nx * 1.15, cz + nz * 1.15, yaw);
    P[1].mode = 'dead';
    // the infected are somebody else's test
    rig.M.forEach(m => m.b && rig.freeM(m, false));
    go(3, {});
    if (Math.hypot(q.x - cx, q.z - cz) > 1.7 || Math.abs(q.y + 1 - o.y) > 0.7) continue;
    if (!o.isOpen) go(3, {use: true}) && go(40, {});
    let d = 9;
    go(110, {my: 1}, () => {
     rig.M.forEach(m => m.b && rig.freeM(m, false));
     d = Math.min(d, gap(o, q));
     return (q.x - cx) * nx + (q.z - cz) * nz > -0.7;
    });
    const past = -((q.x - cx) * nx + (q.z - cz) * nz);
    out.worst = Math.min(out.worst, d);
    if (past < 0.6)
     out.stuck.push([
      Math.round(o.x),
      Math.round(o.z),
      s,
      +past.toFixed(1),
      o.isOpen,
      +o.a.toFixed(1),
      q.mode,
      q.hp,
      q.nt,
      rig.M.filter(m => m.b && Math.hypot(m.x - q.x, m.z - q.z) < 6)
       .map(m => m.t + m.s)
       .join()
     ]);
    else out.through++;
   }
  // two pictures: a door half open with a friend behind it
  rig.GPU.soft = false;
  const o = D.find(o => o.ajar && !o.jam);
  put(q, o.x + Math.sin(o.yaw) * 1.9, o.z + Math.cos(o.yaw) * 1.9, o.yaw);
  put(P[1], o.x - Math.sin(o.yaw) * 0.5, o.z - Math.cos(o.yaw) * 0.5, o.yaw + Math.PI);
  P[1].on = true;
  go(30, {});
  rig.settle();
  for (let i = 0; i < 3; i++) rig.render(T + i * 17, 1 / 60);
  return out;
 });
 console.log(JSON.stringify(r));
 await p.screenshot({path: L.OUT + 'doors.png'});
 if (r.wrong) L.fail(r.wrong + ' doors look open and are shut, or the other way round');
 if (r.worst < 0.24) L.fail('somebody went through a door leaf: ' + r.worst);
 if (r.stuck.length) L.fail('no way through ' + r.stuck.length + ' ways: ' + JSON.stringify(r.stuck));
 // kick, run, somebody behind it, slam
 r = await p.evaluate(() => {
  const {P, M} = rig,
   q = P[0],
   out = {};
  const o = D.find(o => !o.jam && o.w > 0.8 && rig.los(...[4, 0.6].flatMap(d => [o.x + Math.sin(o.yaw) * d, o.z + Math.cos(o.yaw) * d])));
  const side = (s, d) => ({
   x: o.hx + (Math.cos(o.yaw) * o.w) / 2 + Math.sin(o.yaw) * s * d,
   z: o.hz - (Math.sin(o.yaw) * o.w) / 2 + Math.cos(o.yaw) * s * d,
   yaw: Math.atan2(Math.sin(o.yaw) * s, Math.cos(o.yaw) * s)
  });
  const a = side(1, 0.9),
   c = side(-1, 0.75);
  rig.G.leaf.reset(o);
  if (o.isOpen) ((o.ajar = false), rig.G.leaf.reset(o));
  put(q, a.x, a.z, a.yaw);
  const m = rig.spawn('runner', c.x, c.z, 0, 'idle');
  P[1].mode = 'dead';
  go(4, {});
  const hp = m.hp;
  out.before = [o.isOpen, m.s];
  out.kicked = rig.G.leaf.kick(q, -Math.sin(a.yaw), -Math.cos(a.yaw), 1);
  go(25, {});
  out.after = [o.isOpen, m.s, +(hp - m.hp).toFixed(0), +o.a.toFixed(2)];
  m.hp = 0;
  rig.freeM?.(m, false);
  // pulled shut again by hand
  put(q, a.x, a.z, a.yaw);
  rig.G.leaf.use(o, q);
  go(90, {});
  out.shut = [o.isOpen, o.a];
  // at a run
  const e = side(1, 4);
  put(q, e.x, e.z, e.yaw);
  let top = 0;
  go(100, {my: 1, run: true}, () => ((top = Math.max(top, Math.hypot(q.vx, q.vz))), !o.isOpen));
  out.top = +top.toFixed(1);
  out.run = [o.isOpen, +((q.x - o.x) * Math.sin(o.yaw) + (q.z - o.z) * Math.cos(o.yaw)).toFixed(1)];
  return out;
 });
 console.log(JSON.stringify(r));
 if (!r.kicked || !r.after[0] || r.after[2] <= 0) L.fail('a kick does not throw the door into the one behind it');
 if (r.shut[0]) L.fail('it does not shut');
 if (!r.run[0]) L.fail('running against it does not burst it open');
 // the truck door and somebody beside it
 r = await p.evaluate(() => {
  const {P, TR} = rig,
   q = P[0],
   w = (x, z) => TR.toWorld(TR.p.clone().set(x, 0, z), TR.p.clone());
  TR.resetDoors?.();
  const at = w(-1.75, -0.45);
  put(q, at.x, at.z, 0);
  TR.door[0] = 1;
  go(50, {});
  const l = TR.toLocal(TR.p.clone().set(q.x, TR.p.y, q.z), TR.p.clone());
  const out = {open: TR.doorA[0], me: [l.x, l.z]};
  // then lean on it from outside
  TR.door[0] = null;
  const s = w(-2.3, -1.9);
  put(q, s.x, s.z, Math.PI + TR.yaw);
  go(70, {my: 1});
  out.pushed = TR.doorA[0];
  return out;
 });
 console.log(JSON.stringify(r));
 if (r.open < 0.8) L.fail('the truck door does not open beside somebody');
 if (r.pushed > r.open - 0.2) L.fail('nobody can push the truck door shut');
 // a car: locked, the raider has to beat it in
 r = await p.evaluate(() => {
  const {P, TR} = rig,
   q = P[0],
   out = [];
  for (const lock of [false, true]) {
   const c = rig.addCar('jeep', rig.roadX(-200), 200, 0, {fuel: 30});
   put(q, c.p.x + 2, c.p.z, 0);
   rig.enterCar(q, c, 0);
   go(30, {});
   if (lock) (go(2, {scan: true}), go(5, {}));
   const text = q.ms;
   const o = c.toWorld(TR.p.clone().set(-2.4, 0, -0.2), TR.p.clone());
   const ra = rig.spawnRaider(o.x, o.z, {yaw: 0});
   q.safe = 0;
   const t = go(1500, {}, () => {
    ra.hp = 100;
    q.hp = 100;
    q.gcd = 0;
    return q.mode === 'car';
   });
   out.push({lock: c.dr.lock[0] || lock, text, secs: +(t / 60).toFixed(1), door: Math.round(c.dr.parts.doorL), mode: q.mode, ra: ra.s});
   ra.hp = 0;
   ra.x += 500;
   q.gr = null;
   rig.dropCar?.(c);
  }
  return out;
 });
 console.log(JSON.stringify(r));
 if (!/lock the doors/.test(r[0].text)) L.fail('nobody is told that a car can be locked');
 if (r[1].secs < r[0].secs + 2) L.fail('the lock of a car does not help');
});
