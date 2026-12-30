// The gate in the north of the desert: nobody gets past the wall, only the red light opens it, then there are three minutes, everything around
// comes, whoever is outside at the end is dead, and whoever is inside drives on with truck and load.
//   node test/flare.cjs              all of it, about 6 minutes
//   node test/flare.cjs wall,run     only these: wall far white wake run run4 wait end left under lost on
const L = require('./lib.cjs');
const want = (process.argv[2] || 'wall,far,white,wake,run,run4,wait,end,left,under,lost,on').split(',');
L.run(async b => {
 L.build();
 let p;
 const ok = (c, t) => (c ? console.log('  ok ' + t) : L.fail(t));
 const fresh = async () => {
  await p?.close();
  p = await L.page(b, 240, 140, 7);
  await p.evaluate(() => {
   const {G, P, TR, World: W} = rig,
    none = () => P.map(() => rig.none());
   rig.OPT.intro = 0;
   const T = (window.T = {
    S: 338,
    /** a trip that begins in the desert with n players, nothing else going on. real: everything else goes on as in the game */
    trip(n = 1, real = false, clock = 9) {
     T.real = real;
     rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
     rig.deal?.(0);
     rig.start(0);
     G.t = 30;
     rig.setClock(clock);
     T.calm();
    },
    calm() {
     // (with the clocks this high beat.js holds nobody back: then others come on top of those from the gate)
     if (T.real) return;
     G.spawnT = G.raidT = 9999;
     if (G.hunt) G.hunt.t = 9999;
    },
    on: () => P.filter(q => q.on),
    foot(q, x, s, yaw = 0) {
     Object.assign(q, {
      mode: 'foot',
      seat: -1,
      car: null,
      mv: null,
      rd: null,
      menu: null,
      carry: null,
      x,
      z: -s,
      yaw,
      wyaw: yaw,
      pitch: 0,
      vx: 0,
      vz: 0,
      y: undefined,
      hp: 100,
      safe: 5
     });
    },
    seat(q, i) {
     Object.assign(q, {mode: 'seat', seat: i, car: null, mv: null, rd: null, menu: null, carry: null, hp: 100, look: 0, lookP: 0});
    },
    truck(s, x = W.roadX(s), yaw = W.roadYaw(s)) {
     rig.resetTruck(s, {keep: true, at: {x, z: -s, yaw}});
     TR.fuel = 60;
     TR.on = TR.lights = true;
    },
    /** gives the red round and fires it into the sky */
    fire(q) {
     q.red = true;
     if (!q.guns.some(g => g.id === 'flaregun')) rig.giveGun(q, 'flaregun');
     q.gi = q.guns.findIndex(g => g.id === 'flaregun');
     q.pitch = 0.7;
     T.pull(q);
    },
    /** waits until the gun is up and loaded, then pulls the trigger once. Returns the rounds that were in it */
    pull(q) {
     for (let i = 0; i < 400 && (i < 2 || q.rel > 0 || q.sw > 0 || q.cd > 0); i++) (T.hold(), (q.gr = null), rig.tick(1 / 60, none()));
     const n = q.guns[q.gi].n;
     for (let i = 0; i < 20; i++) {
      const k = none();
      k[q.i].fire = i === 12;
      q.lock = false;
      T.hold();
      rig.tick(1 / 60, k);
      rig.pose(500 + i * 16, 1 / 60);
     }
     return n;
    },
    hold() {
     T.calm();
     TR.fuel = 60;
     for (const n in TR.parts) TR.parts[n] = 100;
    },
    /** metres beside the middle of the road where nothing stands in the next 26 m */
    free(s) {
     for (const o of [0, 1.6, -1.6, 2.8, -2.8, 4, -4]) {
      let ok = true;
      W.near(-s - 30, -s - 2, c => {
       if (c.open || c.gone || c.off) return;
       for (let k = 4; k < 26 && ok; k += 1.5) {
        const x = W.roadX(s + k) + o,
         z = -s - k;
        ok = (c.box ? Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1)) : Math.hypot(c.x - x, c.z - z) - c.r) > 1.45;
       }
      });
      // cars that stand about
      for (const c of rig.CARS) for (let k = 4; k < 26 && ok; k += 1.5) ok = Math.hypot(W.roadX(s + k) + o - c.p.x, -s - k - c.p.z) > 3;
      if (ok) return o;
     }
     return 0;
    },
    /** the driver keeps to the road and stops at `to` */
    wheel(k, to, v = 14, side = 1) {
     const s = -TR.p.z,
      g = s + 7 + TR.spd * 0.45,
      x =
       s > 348
        ? W.roadX(g) + (T.lane = (T.n = (T.n || 0) + 1) % 20 ? T.lane || 0 : T.free(s))
        : s > 312
          ? W.roadX(g) + (g > 330 && g < 346 ? rig.wall.x - W.roadX(g) : 0)
          : W.laneX(g, side, 0);
     let e = Math.atan2(-(x - TR.p.x), g - s) - TR.yaw;
     e = Math.atan2(Math.sin(e), Math.cos(e));
     k.mx = Math.max(-1, Math.min(1, -e * 2.6));
     const w = Math.min(v, Math.max(0, (to - s) * 0.5));
     k.gas = Math.max(-1, Math.min(1, (w - TR.spd) * 0.6));
     if (w < 0.3) k.hand = true;
    },
    none
   });
  });
 };
 const all = {
  // 60 tries to get past: on foot everywhere along it, jumping, off the truck's roof, in the truck, in cars, shoved
  async wall() {
   const r = await p.evaluate(() => {
    const {G, P, TR, World: W} = rig,
     X = W.roadX(338),
     q = P[0],
     out = {foot: [], back: [], roof: [], truck: [], car: [], n: 0};
    T.trip();
    const far = (list, name, f, secs, s0 = 338) => {
     let m = -1e9;
     for (let i = 0; i < secs * 60; i++) {
      T.hold();
      for (const e of rig.M) e.s = 'off';
      q.hp = 100;
      q.safe = 5;
      const k = T.none();
      m = Math.max(m, f(k[0], i));
      rig.tick(1 / 60, k);
     }
     out.n++;
     list.push([name, +m.toFixed(1)]);
    };
    T.truck(200);
    for (let x = -72; x <= 72; x += 6)
     far(
      out.foot,
      x,
      (() => {
       // (close to it: from further away he would not get past in the time even where nothing stands)
       T.foot(q, X + x, 335.4);
       return (k, i) => {
        k.my = 1;
        k.run = true;
        k.jump = i % 40 === 5;
        // along the wall as well, to find a hole
        k.mx = Math.sin(i / 25 + x) * 0.8;
        q.yaw = q.wyaw = 0;
        return -q.z;
       };
      })(),
      3.6
     );
    for (const x of [-60, -30, -10, 0, 10, 30, 60])
     far(
      out.back,
      x,
      (() => {
       T.foot(q, X + x, Math.abs(x) < 6 ? 342.4 : 341);
       return k => {
        k.my = 1;
        k.run = true;
        q.yaw = q.wyaw = Math.PI;
        return q.z;
       };
      })(),
      3.6
     );
    // the truck pushed against it, somebody on its roof jumps off to the north
    for (const x of [-40, -9, 0, 14]) {
     T.truck(329, X + x, 0);
     far(
      out.roof,
      x,
      (() => {
       T.foot(q, TR.p.x, 332.4);
       q.y = TR.p.y + 2.2;
       return (k, i) => {
        k.my = 1;
        k.run = true;
        k.jump = i % 30 === 3;
        q.yaw = q.wyaw = 0;
        return -q.z;
       };
      })(),
      3.6
     );
    }
    for (const x of [-62, -44, -24, -5, 0, 4, 22, 41, 60]) {
     T.truck(316, X + x, 0);
     T.seat(q, 0);
     far(
      out.truck,
      x,
      k => {
       k.gas = 1;
       k.boost = true;
       TR.on = true;
       TR.v.z = Math.min(TR.v.z, -15 * (TR.spd > 2 ? 0 : 1));
       return -TR.p.z;
      },
      3.4
     );
    }
    // every kind of car, straight at the gate and beside it; the last ones with somebody standing between it and the wall
    const kinds = ['buggy', 'pickup', 'crew', 'box', 'bus', 'sedan', 'muscle', 'estate', 'hatch', 'jeep', 'van', 'tanker'];
    let i = 0;
    for (const t of [...kinds, ...kinds].slice(0, 15)) {
     rig.CARS.length = 0;
     const x = [0, -3, 9, -20, 33][i++ % 5],
      c = rig.addCar?.(t, X + x, -318, 0, {});
     if (!c) continue;
     c.v.set(0, 0, -22);
     c.asleep = false;
     T.foot(q, X + x, 334.8);
     far(
      out.car,
      t + ' ' + x,
      () => {
       if (c.spd > 1) c.v.z = Math.min(c.v.z, -14);
       q.mode === 'foot' && (q.yaw = 0);
       return Math.max(-c.p.z, -q.z);
      },
      2.2
     );
    }
    return out;
   });
   // the gate hangs at 339.3 to 340.1, whoever leans against it from the south stands at 338.9
   const bad = L_ => L_.filter(e => e[1] > 339.2);
   ok(!bad(r.foot).length, `on foot nobody gets past, ${r.foot.length} tries: ${JSON.stringify(bad(r.foot))}`);
   ok(!r.back.filter(e => e[1] > -338).length, `and nobody back, ${r.back.length} tries: ${JSON.stringify(r.back.filter(e => e[1] > -338))}`);
   ok(!bad(r.roof).length, `nor off the truck's roof: ${JSON.stringify(r.roof)}`);
   ok(!bad(r.truck).length, `the truck does not get through, ${r.truck.length} tries: ${JSON.stringify(bad(r.truck))}`);
   ok(r.car.length > 9 && !bad(r.car).length, `nor any car, nor whoever it shoves, ${r.car.length} tries: ${JSON.stringify(bad(r.car))}`);
   ok(r.n >= 58, r.n + ' tries');
  },
  // at 500 m the round stays in the pocket, behind a mountain and in a house as well, at 390 m it goes up
  async far() {
   const r = await p.evaluate(() => {
    const {P, GW, World: W} = rig,
     q = P[0],
     out = [];
    if (!GW) return null;
    T.trip();
    T.truck(-300);
    // somewhere in the store, and somewhere in the desert where a mountain stands between him and the lamp over the gate
    const L = [['500 m', W.roadX(-160), -160]],
     find = (n, x0, x1, s0, s1, f) => {
      for (let s = s0; s < s1; s += 1.5) for (let x = x0; x < x1; x += 1.5) if (f(x, s)) return L.push([n, x, s]);
     },
     room = (x, s) => [-1, 0, 1].every(i => W.inside(x + i, -s) && W.inside(x, -s + i));
    find('in a house', 8, 60, 230, 320, room);
    find('behind a mountain', -260, 260, 60, 250, (x, s) => {
     const e = rig.wall.eye,
      y = W.ground(x, -s) + 1.7;
     if (W.inside(x, -s) || Math.hypot(x - e.x, s + e.z) > 380) return false;
     for (let t = 0.02; t < 1; t += 0.01) if (W.ground(x + (e.x - x) * t, -s + (e.z + s) * t) > y + (e.y - y) * t + 4) return true;
     return false;
    });
    L.push(['390 m', W.roadX(-46) + 3, -46]);
    for (const [n, x, s] of L) {
     if (GW.st !== 'shut') break;
     T.foot(q, x, s);
     T.fire(q);
     out.push([n, Math.round(Math.hypot(x - rig.wall.x, s - 338)), GW.st, !!q.red]);
    }
    return out;
   });
   if (!r) return ok(false, 'there is no gate');
   const at = n => r.find(e => e[0] === n);
   ok(at('500 m')[2] === 'shut' && at('500 m')[3], 'at 500 m it goes white and the red round is still there: ' + JSON.stringify(at('500 m')));
   for (const n of ['in a house', 'behind a mountain']) ok(at(n)?.[2] === 'shut' && at(n)[3], n + ' as well: ' + JSON.stringify(at(n)));
   ok(at('390 m')?.[2] === 'run' && !at('390 m')[3], 'at 390 m it opens the gate: ' + JSON.stringify(at('390 m')));
  },
  async white() {
   const r = await p.evaluate(() => {
    const {P, GW, World: W, wall} = rig,
     q = P[0];
    if (!GW) return null;
    T.trip();
    T.truck(200);
    T.foot(q, W.roadX(310), 310);
    rig.giveGun(q, 'flaregun');
    q.gi = q.guns.findIndex(g => g.id === 'flaregun');
    q.pitch = 0.6;
    const n0 = T.pull(q),
     shot = n0 > 0 && q.guns[q.gi].n < n0;
    for (let i = 0; i < 600; i++) {
     T.hold();
     q.hp = 100;
     q.safe = 5;
     rig.tick(1 / 60, T.none());
    }
    return {shot, st: GW.st, up: GW.up, off: !!wall.c.off};
   });
   if (!r) return ok(false, 'there is no gate');
   ok(r.shot && r.st === 'shut' && !r.up && !r.off, 'a white flare opens nothing: ' + JSON.stringify(r));
  },
  // the red round taken: the ship comes in bunches, not in one step. Who cleared her before has it quiet
  async wake() {
   const r = await p.evaluate(() => {
    const {P, G, M, GW} = rig,
     q = P[0],
     out = {};
    if (!GW) return null;
    for (const clear of [false, true]) {
     T.trip();
     T.truck(-60);
     const ship = G.bunch.all.find(b => b.name === 'at the ship');
     if (clear) {
      for (const m of M) if (m.bunch === ship) m.s = 'dead';
      ship.home = 0;
     }
     // whoever stands in the way is asleep for this
     const there = M.filter(m => m.bunch === ship && m.s !== 'dead').length + ship.home;
     T.foot(q, GW.item.x, -GW.item.z - 1.1);
     q.guns = q.guns.filter(g => g.id !== 'flaregun');
     q.pitch = -0.6;
     let used = 0,
      took = 0,
      most = 0,
      came = new Set(),
      last = 0;
     for (let i = 0; i < 80 * 60; i++) {
      T.hold();
      q.hp = 100;
      q.safe = 5;
      const k = T.none();
      if (!took) {
       k[0].use = i % 20 > 10;
       q.lock = false;
       q.yaw = q.wyaw = 0;
       if (q.red) took = i;
      }
      rig.tick(1 / 60, k);
      if (took) {
       const now = M.filter(m => m.bunch === ship && m.s === 'hunt' && !came.has(m));
       if (now.length) ((most = Math.max(most, now.length)), (last = i - took));
       for (const m of now) came.add(m);
       if (i - took > 75 * 60) break;
      }
      if (i > 600 && !took) break;
     }
     out[clear ? 'clear' : 'full'] = {
      there,
      took: !!took,
      gun: q.guns.some(g => g.id === 'flaregun'),
      came: came.size,
      most,
      secs: Math.round(last / 60),
      left: M.filter(m => m.bunch === ship && m.s === 'idle').length + ship.home
     };
    }
    return out;
   });
   if (!r) return ok(false, 'there is no red round');
   ok(r.full.took && r.full.gun, 'the red round can be taken in the cabin, and the flare gun with it: ' + JSON.stringify(r));
   ok(
    r.full.came >= r.full.there - 2 && r.full.most <= 6,
    `everybody of the ship comes (${r.full.came} of ${r.full.there}), at most ${r.full.most} in one step`
   );
   ok(r.clear.came === 0, 'whoever cleared her before has it quiet');
  },
  run: () => run(1),
  run4: () => run(4),
  // whoever waits is dead, the trip begins again, and the red round lies where it lay
  async wait() {
   const r = await p.evaluate(() => {
    const {P, G, GW, World: W} = rig,
     q = P[0],
     out = {};
    if (!GW) return null;
    T.trip();
    T.truck(200);
    T.foot(q, W.roadX(262) + 30, 262);
    T.fire(q);
    out.st = GW.st;
    out.T = GW.T;
    const at = () => [GW.item.x, GW.item.z].map(Math.round) + '';
    let t = 0;
    for (; t < 230 * 60 && !G.over; t++) {
     T.hold();
     // he waits in peace, only the light counts
     q.hp = 100;
     q.safe = 5;
     q.gr && (q.gr = null);
     if (q.mode === 'foot') T.foot(q, W.roadX(262) + 30, 262);
     for (const m of rig.M) if (Math.hypot(m.x - q.x, m.z - q.z) < 14) m.s = 'off';
     rig.tick(1 / 60, T.none());
    }
    out.secs = Math.round(t / 60);
    out.mode = q.mode;
    out.over = G.over;
    out.stage = G.stage;
    rig.start(0, true);
    out.again = {st: GW.st, gone: GW.item.gone, at: at(), up: GW.up};
    return out;
   });
   if (!r) return ok(false, 'there is no gate');
   ok(r.st === 'run' && r.T === 210 && r.over === 1 && r.stage === 0, 'whoever waits outside is dead: ' + JSON.stringify(r));
   ok(Math.abs(r.secs - 210) < 4, `after ${r.secs} seconds`);
   ok(r.again.st === 'shut' && !r.again.gone && r.again.up === 0, 'and again from the start: the gate is shut and the red round lies in the cabin');
  },
  // the numbers: 14 for one, 32 for four, one big one, and nobody after the last group
  async end() {
   for (const [n, most] of [
    [1, 14],
    [4, 32]
   ]) {
    const r = await p.evaluate(n => {
     const {P, M, G, GW, World: W} = rig;
     if (!GW) return null;
     T.trip(n, true);
     T.truck(200);
     T.on().forEach((q, i) => T.foot(q, W.roadX(286) + i * 2 - 3, 286));
     T.fire(P[0]);
     const seen = new Set(M),
      out = {T: GW.T, at: [], big: 0, most: 0, near: [], other: []};
     for (let i = 0; i < (GW.T - 1) * 60; i++) {
      T.hold();
      T.on().forEach((q, j) => {
       q.hp = 100;
       q.safe = 5;
       if (q.gr) q.gr = null;
       T.foot(q, W.roadX(286) + j * 2 - 3, 286);
      });
      const k = T.none();
      rig.tick(1 / 60, k);
      let one = 0;
      for (const m of M)
       if (!seen.has(m)) {
        seen.add(m);
        // one of the lies (lies.js): he runs past and is gone
        if (m.s === 'dash') continue;
        const e = Math.min(...T.on().map(q => Math.hypot(q.x - m.x, q.z - m.z))),
         who = [Math.round(GW.t), m.t, m.s, m.out || m.bunch?.name, m.hu ? 'hunt' : m.ch ? 'chase' : '', Math.round(e)];
        if (m.t === 'brute') out.big++;
        else if (m.gate) (one++, out.at.push(Math.round(GW.t)));
        // (whoever lives there and wakes up is not sent)
        else if (m.hu || m.ch) out.other.push(who);
        if (e < 28) out.near.push(who);
       }
      out.most = Math.max(out.most, one);
      // they are killed at once, so that nothing holds the next ones back
      for (const m of M)
       if (m.gate && m.s === 'hunt' && (Math.hypot(m.x - P[0].x, m.z - P[0].z) < 20 || Math.hypot(m.x - rig.wall.x, m.z - rig.wall.z) < 14))
        rig.hurtM(m, 999, 0, 0, false);
     }
     out.sent = GW.sent;
     out.extra = GW.extra;
     return out;
    }, n);
    if (!r) return ok(false, 'there is no gate');
    const last = Math.max(...r.at);
    ok(
     r.sent <= most && r.sent >= most * 0.8 && r.at.length <= most,
     `${n} player(s): ${r.sent} of ${most} came, ${r.extra} of them from nowhere near, seconds: ${r.at.join(' ')}`
    );
    ok(r.big === 1, `the big one comes once (${r.big})`);
    ok(r.most <= 5, `at most ${r.most} in one step`);
    ok(last <= r.T - 20, `nobody new after ${last} of ${r.T} seconds`);
    ok(!r.near.length, 'nobody appears within 28 m of anybody ' + JSON.stringify(r.near));
    ok(!r.other.length, 'and nobody else is sent meanwhile ' + JSON.stringify(r.other));
   }
  },
  // one outside, three inside, the truck outside
  async left() {
   const r = await p.evaluate(() => {
    const {P, G, GW, TR, World: W, wall} = rig,
     out = {};
    if (!GW) return null;
    T.trip(4);
    T.truck(300);
    // the engine is off, so what is in the tank stays in the tank
    TR.on = TR.lights = false;
    TR.fuel = 33;
    T.on().forEach((q, i) => T.foot(q, wall.x + i * 1.6 - 2.4, 320));
    T.fire(P[0]);
    for (let i = 0; i < 200 * 60 && GW.st === 'run'; i++) {
     T.calm();
     for (const m of rig.M) m.s = 'off';
     const k = T.none();
     T.on().forEach((q, j) => {
      q.hp = Math.max(q.hp, 90);
      if (j < 3 && GW.up > 1.9 && -q.z < 350 && q.mode === 'foot') ((k[j].my = 1), (q.yaw = q.wyaw = 0));
     });
     rig.tick(1 / 60, k);
    }
    for (let i = 0; i < 60; i++) rig.tick(1 / 60, T.none());
    out.t = Math.round(GW.last?.t);
    out.last = GW.last;
    out.modes = P.map(q => q.mode);
    out.s = P.map(q => Math.round(-q.z));
    out.truck = Math.round(-TR.p.z);
    out.fuel = Math.round(TR.fuel);
    out.stage = G.stage;
    out.over = G.over;
    out.quiet = G.beat.ph;
    out.nights = G.nights;
    out.mode = G.mode;
    // the dead one is on the way: no menu, and nobody stands up again at once
    out.text = P[3].ms;
    return out;
   });
   if (!r) return ok(false, 'there is no gate');
   ok(r.modes.slice(0, 3).every(m => m === 'foot') && r.modes[3] === 'dead' && !r.over, 'one outside is dead, three inside live: ' + JSON.stringify(r));
   ok(r.truck > 342 && r.fuel >= 33, `the truck stands behind the gate at ${r.truck} with ${r.fuel} L`);
   ok(r.stage === 1 && r.mode === 'play', 'saved like the forest reached, no menu');
  },
  // the truck and two people stand right under it when it comes down: nobody is crushed, everything goes to the nearer side
  async under() {
   const r = await p.evaluate(() => {
    const {P, G, GW, TR, World: W, wall} = rig,
     out = [];
    if (!GW) return null;
    for (const [n, z] of [
     ['nearer to the forest', -2.2],
     ['nearer to the desert', 2.4]
    ]) {
     T.trip(3);
     T.truck(338, wall.x, 0);
     TR.p.z = wall.gz + z;
     TR.on = false;
     T.foot(P[0], W.roadX(300), 300);
     T.fire(P[0]);
     T.foot(P[0], wall.x + 1, 352);
     let hurt = 0,
      wait = 0;
     for (let i = 0; i < 200 * 60 && GW.st === 'run'; i++) {
      T.calm();
      for (const m of rig.M) m.s = 'off';
      // until the last twenty seconds the truck is held where it is, and the two stand under the gate
      if (GW.T - GW.t > 16) {
       TR.p.set(wall.x - 1.6, TR.p.y, wall.gz + z);
       TR.v.set(0, 0, 0);
       T.foot(P[1], wall.x + 2.2, -(wall.gz - 0.3));
       T.foot(P[2], wall.x + 3.2, -(wall.gz + 0.4));
       P[1].safe = P[2].safe = 0;
      }
      const h = P.slice(0, 3).map(q => q.hp);
      rig.tick(1 / 60, T.none());
      if (GW.st === 'run') P.slice(0, 3).forEach((q, j) => (hurt += Math.max(0, h[j] - q.hp)));
      wait = GW.late;
     }
     out.push([
      n,
      'truck ' + (-TR.p.z).toFixed(1),
      P.slice(0, 3).map(q => q.mode),
      P.slice(0, 3).map(q => +(-q.z).toFixed(1)),
      'hurt ' + Math.round(hurt),
      GW.last && +GW.last.t.toFixed(1),
      Math.min(...Object.values(TR.parts))
     ]);
    }
    return out;
   });
   if (!r) return ok(false, 'there is no gate');
   const [a, c] = r;
   ok(+a[1].slice(6) > 343 && a[4] === 'hurt 0' && a[6] > 95, 'the truck under the gate rolls on to the nearer side, unhurt: ' + JSON.stringify(a));
   ok(a[2][1] === 'foot' && a[3][1] > 340 && a[2][2] !== 'foot' && a[3][2] < 340, 'whoever stands just inside is in, whoever stands just outside is out');
   ok(c[4] === 'hurt 0' && c[2][0] === 'foot' && c[5] < 187, 'and it does not stay open for ever for a truck: ' + JSON.stringify(c));
  },
  // 20 trips: whoever has the red round falls somewhere, and it always lies where one can walk to
  async lost() {
   const r = await p.evaluate(() => {
    const {P, G, GW, World: W, TR} = rig,
     bad = [];
    if (!GW) return null;
    T.trip(2);
    const q = P[0];
    for (let i = 0; i < 20; i++) {
     GW.st = 'shut';
     for (const m of rig.M) m.s = 'off';
     G.over = 0;
     const s = -330 + i * 34.7,
      x = W.roadX(s) + [0, 60, -40, 3, 150, -120, 20][i % 7];
     T.truck(s - 20);
     T.seat(P[1], 1);
     P[1].hp = 100;
     if (i % 5 === 3) T.seat(q, 2);
     else T.foot(q, x, s);
     q.red = true;
     GW.item.gone = true;
     G.second = true;
     rig.tick(1 / 60, T.none());
     rig.goDown(q);
     if (i % 3 === 0) q.bleed = 0.1;
     for (let j = 0; j < 40; j++) (T.hold(), rig.tick(1 / 60, T.none()));
     const it = GW.item,
      o = {x: it.x, z: it.z};
     W.collide(o, 0.3);
     const away = Math.hypot(o.x - it.x, o.z - it.z);
     if (it.gone || q.red || away > 1.2 || -it.z > 338 || Math.abs(it.y - W.ground(it.x, it.z)) > 1.6)
      bad.push([i, Math.round(s), it.gone, q.red, +away.toFixed(2), Math.round(-it.z), +(it.y - W.ground(it.x, it.z)).toFixed(1)]);
    }
    // and whoever leaves the game leaves it behind
    T.foot(q, W.roadX(100), 100);
    q.red = true;
    GW.item.gone = true;
    q.on = false;
    rig.tick(1 / 60, T.none());
    const gone = GW.item.gone;
    q.on = true;
    return {bad, gone};
   });
   if (!r) return ok(false, 'there is no red round');
   ok(!r.bad.length, '20 falls, and the red round can always be reached: ' + JSON.stringify(r.bad));
   ok(!r.gone, 'whoever leaves does not take it along');
  },
  // on from the desert through the open gate to the forest, with what lies in the truck; and nobody gets stuck at the wall behind
  async on() {
   const r = await p.evaluate(() => {
    const {P, G, GW, TR, World: W, wall, M, CARS} = rig,
     out = {};
    if (!GW) return null;
    T.trip(2);
    T.truck(296);
    T.seat(P[0], 0);
    T.seat(P[1], 1);
    const load = () => JSON.stringify([Math.round(TR.fuel), rig.BOX && {...rig.BOX}, (TR.load || []).length]);
    T.fire(P[1].mode === 'seat' ? (T.foot(P[1], W.roadX(300) + 3, 300), P[1]) : P[1]);
    T.seat(P[1], 1);
    out.st = GW.st;
    const was = load();
    let through = 0;
    for (let i = 0; i < 190 * 60; i++) {
     T.hold();
     for (const m of M) if (m.gate) m.s = 'off';
     for (const q of T.on()) ((q.hp = 100), (q.safe = 5));
     const k = T.none();
     T.wheel(k[0], GW.up > 3.3 || -TR.p.z > 336 ? 352 : 326, 7);
     rig.tick(1 / 60, k);
     if (GW.st === 'past') {
      through = i;
      break;
     }
    }
    out.secs = Math.round(through / 60);
    out.load = [was, load()];
    out.s = Math.round(-TR.p.z);
    // a minute of peace, then on: 200 m of forest. Who is behind the wall stays there or goes
    const at = [];
    for (let i = 0; i < 70 * 60; i++) {
     TR.fuel = 60;
     for (const q of T.on()) ((q.hp = 100), (q.safe = 5));
     // something lies across the road at 403 (in the game before the wall as well): he is put behind it
     if (i === 40 * 60) {
      T.truck(425);
      T.seat(P[0], 0);
      T.seat(P[1], 1);
     }
     if (i > 40 * 60) G.raidT = Math.min(G.raidT, 0.5);
     const k = T.none();
     // (the big trunk lies across the road at 482)
     T.wheel(k[0], i < 40 * 60 ? 392 : 458, i < 40 * 60 ? 1.3 : 2);
     rig.tick(1 / 60, k);
     if (i % 30 === 0) {
      for (const m of M)
       if (m.s !== 'idle' && m.s !== 'off' && m.s !== 'dead' && Math.abs(-m.z - 338) < 1.2 && Math.abs(m.x - wall.x) > 4.3)
        at.push(['in the wall', m.t, Math.round(m.x - wall.x)]);
      for (const c of CARS) if (c.raider && !c.dead && -c.p.z < 336 && -c.p.z > 200) at.push(['car behind', c.type, c.job, Math.round(-c.p.z)]);
     }
    }
    out.at = at.slice(0, 5);
    out.end = Math.round(-TR.p.z);
    out.shut = !wall.c.off && GW.up === 0;
    out.cars = CARS.filter(c => c.raider).map(c => Math.round(-c.p.z));
    return out;
   });
   if (!r) return ok(false, 'there is no gate');
   ok(r.st === 'run' && r.secs > 60 && r.secs < 130, `the truck is through after ${r.secs} s: ${JSON.stringify(r)}`);
   ok(r.load[0] === r.load[1], 'fuel and load came along');
   ok(r.shut && !r.at.length, 'shut behind them, and with a raid half a minute later nobody is in the wall and no car stands behind it: ' + r.cars);
  }
 };
 /** the whole thing with n players: red light 350 m before the gate, then drive and get in */
 async function run(n) {
  const r = await p.evaluate(n => {
   const {P, G, GW, TR, M, World: W, wall} = rig,
    out = {hurt: 0, downs: 0, kills: 0};
   if (!GW) return null;
   T.trip(n, true);
   T.truck(-12);
   const S0 = P[n > 1 ? 1 : 0];
   T.on().forEach((q, i) => T.seat(q, i));
   T.foot(S0, W.roadX(-12) + 3, -12);
   T.fire(S0);
   out.st = GW.st;
   out.from = Math.round(Math.hypot(S0.x - wall.x, S0.z - wall.z));
   T.on().forEach((q, i) => T.seat(q, i));
   TR.on = true;
   const hp = P.map(() => 100),
    seen = new Set();
   let shots = 0;
   for (let i = 0; i < 215 * 60 && GW.st === 'run' && !G.over; i++) {
    TR.fuel = 60;
    const k = T.none(),
     s = -TR.p.z;
    // slowly up to the gate, so that he is there when the truck fits, and in. (Whoever parks on the way has the neighbours in the cab:
    // at the petrol station, s 236, a lone driver was dead after a minute and a half, and in front of the shut gate as well)
    if (P[0].mode === 'seat') T.wheel(k[0], GW.up > 3.25 || s > 337 ? 353 : 322, s < 316 ? Math.max(3, Math.min(16, (322 - s) / Math.max(2, 64 - GW.t))) : 16);
    // whoever sits in the back shoots at the nearest one, twice a second, and hits every second time
    if (i % 30 === 0)
     for (const q of T.on())
      if (q.mode === 'seat' && q.seat > (n > 1 ? 0 : -1)) {
       let b = null,
        e = 26;
       for (const m of M) if (m.b && m.s === 'hunt' && Math.hypot(m.x - TR.p.x, m.z - TR.p.z) < e) ((e = Math.hypot(m.x - TR.p.x, m.z - TR.p.z)), (b = m));
       if (b && (n > 1 || Math.abs(TR.spd) < 1.5)) {
        shots++;
        if (shots % 2) rig.hurtM(b, 34, 0, 0, false);
       }
      }
    rig.tick(1 / 60, k);
    P.forEach((q, j) => {
     if (!q.on) return;
     if (q.hp < hp[j]) {
      out.hurt += hp[j] - q.hp;
      // who stands next to him when it hurts
      for (const m of M)
       if (m.b && (m.s === 'hunt' || m.s === 'grab') && Math.hypot(m.x - q.x, m.z - q.z) < 5) {
        const w = m.gate ? 'gate' : m.hu ? 'hunt' : m.ch ? 'chase' : m.out || m.bunch?.name || m.t;
        (out.by ||= {})[w] = (out.by[w] || 0) + 1;
       }
      if (rig.RA.some(e => e.b && e.s !== 'dead' && e.s !== 'off' && Math.hypot(e.x - q.x, e.z - q.z) < 60))
       (out.by ||= {}).raiders = (out.by.raiders || 0) + 1;
      out.first ??= [Math.round(GW.t), Math.round(s), rig.G.beat.ph, rig.G.beat.w];
     }
     hp[j] = q.hp;
     if (q.mode === 'down' && !q.wasDown) out.downs++;
     q.wasDown = q.mode === 'down';
    });
    for (const m of M) if (m.gate) seen.add(m);
    out.most = Math.max(out.most || 0, M.filter(m => m.b && m.s === 'hunt').length);
    if (s > 317 && !out.there) out.there = Math.round(GW.t);
    if (s > 345 && !out.in) out.in = Math.round(GW.t);
    out.close = Math.min(out.close ?? 99, ...M.filter(m => m.gate && m.s === 'hunt' && m.b).map(m => Math.hypot(m.x - TR.p.x, m.z - TR.p.z)));
   }
   out.came = seen.size;
   out.last = GW.last;
   out.modes = T.on().map(q => q.mode);
   out.stage = G.stage;
   out.hurt = Math.round(out.hurt);
   out.close = +out.close?.toFixed(1);
   out.shots = shots;
   out.s = Math.round(-TR.p.z);
   out.parts = Math.min(...Object.values(TR.parts));
   return out;
  }, n);
  if (!r) return ok(false, 'there is no gate');
  ok(
   r.st === 'run' && r.stage === 1 && r.last?.in > 0,
   `${n} player(s), red light from ${r.from} m: ${r.last?.in} inside after ${r.in} s. ${JSON.stringify(r)}`
  );
 }
 for (const n of want) {
  const t = Date.now();
  console.log(n);
  await fresh();
  await all[n]();
  console.log(`  ${Math.round((Date.now() - t) / 1000)} s`);
 }
});
