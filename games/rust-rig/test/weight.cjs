// Weight: lorries and buses give a little when they are rammed, wheels climb over bodies, a hard crash throws cans out of the
// back and nothing is lost by it. Everything is driven with the pedals. node test/weight.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 160, 100, 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR, BIG} = rig,
   out = {bad: []},
   log = [];
  G.say = (
   (f = G.say) =>
   (t, k) => (log.push(t), f(t, k))
  )();
  rig.OPT.intro = 0;
  rig.join(['p0']);
  const q = rig.none(),
   tick = (n, f) => {
    for (let i = 0; i < n; i++) {
     P[0].safe = 3;
     P[0].hp = 100;
     f?.();
     rig.tick(1 / 60, [q]);
    }
   },
   quiet = () => {
    for (const m of M) m.s = 'off';
    for (const x of rig.RA || []) x.s = 'off';
    G.chase.on = false;
    G.chase.t = 99;
   },
   go = s => {
    rig.start(0);
    rig.resetTruck(s, {keep: true});
    P[0].mode = 'seat';
    P[0].seat = 0;
    Object.assign(q, rig.none());
    quiet();
    tick(30);
   },
   // the vertices a dead vehicle owns: the middle of them
   mid = w => {
    let x = 0,
     z = 0,
     n = 0;
    for (const [bk, a, e] of w.r) {
     const g = bk.mesh?.geometry?.attributes.position.array;
     if (!g) continue;
     for (let i = a; i < e; i += 7) {
      x += g[i * 3];
      z += g[i * 3 + 2];
      n++;
     }
    }
    return [x / n, z / n];
   },
   litres = () => TR.cargo.reduce((n, c) => n + (c?.k === 'can' ? c.L : 0), 0);
  out.big = BIG.map(w => w.t + ' ' + Math.round(w.s) + (w.fixed ? ' fixed' : ''));

  // ---- a bus and a lorry, rammed at about 15 m/s
  out.ram = [];
  for (const w of [BIG.find(w => w.t === 'bus' && w.s > 1000), BIG.find(w => w.t === 'lorry' && w.s > 60 && w.s < 700)]) {
   if (!w) {
    out.bad.push('one kind of heavy vehicle is not there');
    continue;
   }
   // a short run-up with the speed already on: further back stand rocks and trees
   go(w.s - 22);
   const c = w.c.reduce((a, k) => (k.z > a.z ? k : a)),
    x0 = w.x,
    z0 = w.z,
    m0 = mid(w),
    fr = [w.x, w.z, w.yaw];
   TR.p.x = c.x + 0.4;
   TR.p.z = c.z + 15;
   TR.v.set(0, 0, -12);
   let top = 0;
   tick(420, () => {
    q.gas = 1;
    const e = Math.atan2(-(c.x + 0.4 - TR.p.x), -(c.z - TR.p.z)) - TR.yaw;
    q.mx = Math.max(-1, Math.min(1, -Math.atan2(Math.sin(e), Math.cos(e)) * 2.6));
    top = Math.max(top, TR.spd);
    if (Math.hypot(w.x - x0, w.z - z0) > 0.01) q.gas = 0;
   });
   const d = Math.hypot(w.x - x0, w.z - z0),
    m1 = mid(w);
   out.ram.push([w.t, Math.round(w.s), 'top', +top.toFixed(1), 'moved', +d.toFixed(2), 'turned', +(w.yaw - fr[2]).toFixed(3)]);
   if (d < 0.02) out.bad.push(w.t + ' did not give at all');
   if (d > 2.5) out.bad.push(w.t + ' slid like a small car: ' + d.toFixed(2));
   if (Math.hypot(m1[0] - m0[0] - (w.x - x0), m1[1] - m0[1] - (w.z - z0)) > 0.35) out.bad.push(w.t + ': what you see did not go along');
   rig.start(1);
   if (Math.hypot(w.x - x0, w.z - z0) > 1e-6) out.bad.push(w.t + ' did not go home');
  }

  // ---- wheels over bodies
  out.body = [];
  const over = (alive, with_) => {
   go(-150);
   const s = -115;
   let up = 0,
    lift = 0;
   const x = rig.roadX(s);
   if (with_) {
    const w = rig.spawn('runner', x - 0.95, -s);
    tick(5);
    rig.knockM(w, 0, 0.5, 0, 99);
    out.w = w;
   }
   const w = out.w;
   delete out.w;
   tick(90);
   if (w && !alive) {
    w.hp = 1;
    rig.hurtM(w, 5, 0, 0);
    tick(60);
   }
   const from = w && [w.x, w.z],
    gx = (w ? w.x : x - 0.95) + 0.95;
   tick(400, () => {
    q.gas = TR.spd < 9 ? 0.7 : 0;
    const e = Math.atan2(-(gx - TR.p.x), Math.max(4, -Math.min(-7, -s - TR.p.z))) - TR.yaw;
    q.mx = Math.max(-1, Math.min(1, -e * 2.6));
    if (-TR.p.z > s - 6 && -TR.p.z < s + 9) {
     up = Math.max(up, Math.abs(G.jx || 0));
     lift = Math.max(lift, TR.p.y - rig.ground(TR.p.x, TR.p.z));
    }
   });
   return {
    kick: +up.toFixed(3),
    lift: +lift.toFixed(3),
    state: w?.s,
    rolled: !!w?.rolled,
    s: Math.round(-TR.p.z),
    at: from && [+(from[0] - x).toFixed(2), +(-from[1] - s).toFixed(2)]
   };
  };
  out.has = ['spawn', 'knockM', 'hurtM'].filter(k => rig[k]);
  if (rig.spawn && rig.knockM) {
   out.body = [over(false, false), over(true, true), over(false, true)];
   if (!out.body[1].rolled || !out.body[2].rolled) out.bad.push('drove over a body and felt nothing');
  }

  // ---- a hard crash: as fast as it goes into a bus
  const w = BIG.find(w => w.t === 'bus' && w.s < 0);
  go(w.s - 125);
  for (let i = 0; i < 8; i++) TR.cargo[i] = i % 2 ? {k: 'can', L: 10 + i} : null;
  const L0 = litres(),
   seen = new Set(rig.items.filter(i => i.k === 'can' && !i.gone)),
   c = w.c.reduce((a, k) => (k.z > a.z ? k : a)),
   vs = [];
  let top = 0,
   dv = 0,
   early = 0;
  tick(900, () => {
   const s = -TR.p.z,
    far = c.z - TR.p.z < -42;
   q.gas = dv > 5 ? 0 : 1;
   const tx = far ? rig.World.laneX(s + 7 + TR.spd * 0.45, -1, 0) : c.x,
    tz = far ? TR.p.z - 7 - TR.spd * 0.45 : c.z,
    e = Math.atan2(-(tx - TR.p.x), -(tz - TR.p.z)) - TR.yaw;
   q.mx = Math.max(-1, Math.min(1, -Math.atan2(Math.sin(e), Math.cos(e)) * 2.6));
   top = Math.max(top, TR.spd);
   vs.push(TR.v.clone());
   if (vs.length > 8) vs.shift();
   dv = Math.max(dv, vs[0].distanceTo(TR.v));
   if (dv < 5) early = L0 - litres();
  });
  out.dv = +dv.toFixed(1);
  if (top < 11) out.bad.push('it never got fast enough for a crash');
  if (early) out.bad.push('something fell out without a crash');
  tick(120);
  const fresh = rig.items.filter(i => i.k === 'can' && !i.gone && !seen.has(i));
  out.crash = {
   top: +top.toFixed(1),
   left: litres(),
   out: fresh.map(i => [i.L, +(i.x - TR.p.x).toFixed(1), +(i.z - TR.p.z).toFixed(1), +(i.y - rig.ground(i.x, i.z)).toFixed(2), i.vy === undefined])
  };
  if (Math.abs(litres() + fresh.reduce((n, i) => n + i.L, 0) - L0) > 0.01) out.bad.push('petrol got lost in the crash');
  if (!fresh.length) out.bad.push('nothing flew out');
  if (fresh.some(i => i.vy !== undefined)) out.bad.push('a can never came to rest');
  if (fresh.some(i => i.y - rig.ground(i.x, i.z) > 0.5)) out.bad.push('a can hangs in the air');

  // ---- a box on the bonnet: stays while the truck stands, slides forward when it brakes
  go(-150);
  const at = () => TR.toLocal(box.p, TR.p.clone()),
   box = rig.addLoose('tyre', 0, 0, 0);
  TR.toWorld(box.p.set(0, 1.95, -2.35), box.p);
  box.pp.copy(box.p);
  box.sl = false;
  tick(120);
  const s0 = at();
  let vm = 0;
  const tr = [];
  tick(420, () => {
   q.gas = 1;
   const e = Math.atan2(-(rig.World.laneX(-TR.p.z + 7 + TR.spd * 0.45, 1, 0) - TR.p.x), 7 + TR.spd * 0.45) - TR.yaw;
   q.mx = Math.max(-1, Math.min(1, -e * 2.6));
   vm = Math.max(vm, TR.spd);
  });
  tr.push(at().z);
  tick(150, () => {
   q.gas = -1;
   q.mx = 0;
  });
  q.gas = 0;
  const s1 = at();
  out.slide = [+vm.toFixed(1), +tr[0].toFixed(2), +TR.spd.toFixed(1)];
  out.box = [s0, s1].map(a => [a.x, a.y, a.z].map(n => +n.toFixed(2)));
  if (s0.y < 0.9 || s0.y > 1.94 || Math.hypot(s0.x, s0.z + 2.35) > 1.2) out.bad.push('the tyre did not lie on the bonnet');
  if (Math.hypot(s1.x - s0.x, s1.z - s0.z) < 0.2) out.bad.push('the tyre is glued to the bonnet when braking');

  // ---- flame pipes on every car of your own: burn who stands beside it, not who sits in it, and drink petrol
  out.fire = [];
  for (const t of ['buggy', 'pickup', 'crew', 'bus', 'box', 'sedan', 'muscle', 'estate', 'hatch', 'jeep', 'van', 'tanker']) {
   go(-150);
   const x = rig.roadX(-130),
    c = rig.addCar(t, x + 3.5, 130, 0, {fuel: 20});
   if (!c) {
    out.bad.push('no car ' + t);
    continue;
   }
   tick(30);
   c.fit('pipes');
   rig.enterCar(P[0], c, 0);
   const m = [1, -1].map(e => {
    const v = c.toWorld(TR.p.clone().set(e * 2.9, 0, 0), TR.p.clone()),
     m = rig.spawn('runner', v.x, v.z);
    m.hp = 60;
    return m;
   });
   const f0 = c.fuel;
   P[0].hp = 100;
   for (let i = 0; i < 90; i++) {
    m.forEach(
     (m, i) =>
      m.s !== 'dead' &&
      c
       .toWorld(TR.p.clone().set((i ? -1 : 1) * 2.9, 0, 0), TR.p.clone())
       .toArray()
       .forEach((n, k) => k === 1 || (m[k ? 'z' : 'x'] = n))
    );
    q.horn = true;
    P[0].safe = 3;
    rig.tick(1 / 60, [q]);
   }
   q.horn = false;
   const r = [t, m.map(m => m.s).join('/'), +(f0 - c.fuel).toFixed(2), Math.round(P[0].hp)];
   out.fire.push(r.join(' '));
   if (m.some(m => m.s !== 'dead') || f0 - c.fuel < 0.5 || P[0].hp < 99) out.bad.push('flame pipes: ' + r.join(' '));
   c.g.visible = false;
  }
  out.log = log.filter(t => /flew/.test(t));
  return out;
 });
 // whoever lies on the road stays there: measured over 4 s, because a rock may push somebody off itself first.
 // (1 of 20 glided on by himself for ever, up to 1.5 m a second, and the wheels passed where he had been)
 r.glide = await p.evaluate(() => {
  const {G, P, TR} = rig,
   far = [];
  let t = 5e5,
   n = 0;
  const go = k => {
   while (k--) {
    G.spawnT = G.raidT = 9999;
    rig.pose((t += 1000 / 60), 1 / 60);
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
   }
  };
  rig.start(1);
  for (let r = 0; r < 12; r++) {
   rig.clearM();
   const s = 540 + r * 9;
   TR.p.set(rig.roadX(s - 30), rig.ground(rig.roadX(s - 30), 30 - s) + 0.8, 30 - s);
   TR.v.set(0, 0, 0);
   go(10);
   const W = [0, 1, 2, 3, 4, 5].map(k => rig.spawn('runner', rig.roadX(s + k * 2) - 3 + (k % 3) * 3, -s - k * 2, 0, r % 2 ? 'hunt' : 'idle'));
   W.forEach(w => rig.bindM(w));
   go(5 + r * 6);
   W.forEach((w, k) => rig.knockM(w, k % 3 === 1 ? 2 : 0, 0.5, k % 3 === 2 ? -3 : 0, 99));
   go(130);
   const A = W.map(w => [w.x, w.z]);
   go(240);
   W.forEach((w, k) => {
    if (w.s !== 'rag' || !w.b) return;
    n++;
    far.push(Math.hypot(w.x - A[k][0], w.z - A[k][1]));
   });
  }
  return {n, furthest: +Math.max(...far).toFixed(2), gliding: far.filter(v => v > 1.2).length};
 });
 if (r.glide.n < 15 || r.glide.gliding) r.bad.push('lying ones glide: ' + JSON.stringify(r.glide));
 console.log(JSON.stringify(r, null, 1));
 if (r.bad.length) L.fail(r.bad.join('; '));
});
