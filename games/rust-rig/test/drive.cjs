// How the truck and a car drive and what the driver feels: the start, the gears, the foot off the pedal, the head, a kerb, rough ground.
// On the wide street of the city with its walls taken away. node test/drive.cjs [hauler,runner,breaker,pickup]
const L = require('./lib.cjs');
const WHO = (process.argv[2] || 'hauler,runner,breaker,pickup').split(',');
L.run(async b => {
 const p = await L.page(b, 160, 100, 5);
 const r = await p.evaluate(WHO => {
  const {P, G, TR, M, CARS} = rig,
   out = {},
   bad = [],
   q = rig.none(),
   dt = 1 / 60,
   KMH = 3.6,
   wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
   clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
   r1 = x => Math.round(x * 10) / 10;
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(3);
  const p = P[0];
  let ms = 1000,
   o = TR,
   c = null,
   kerbs = 0,
   E = [0, 0, 0];
  const K0 = TR.ev.kerb;
  TR.ev.kerb = CARS.ev.kerb = (...a) => (kerbs++, K0?.(...a));
  /** one step. x: where across the street it is meant to drive */
  const step = (x = null) => {
   G.spawnT = G.raidT = 9999;
   if (G.hunt) G.hunt.t = 9999;
   if (G.chase) ((G.chase.on = false), (G.chase.t = 99));
   for (const m of M) m.s = 'off';
   if (rig.RA?.length) rig.clearRaiders();
   Object.assign(p, {safe: 3, hp: 100});
   G.mode = 'play';
   TR.fuel = 100;
   if (c) ((c.fuel = 60), (c.hp = 100));
   for (const n in TR.parts) TR.parts[n] = 100;
   rig.near(o.p.z - 40, o.p.z + 40, w => (w.off = true));
   for (let i = CARS.length; i--;) if (CARS[i] !== c) CARS.splice(i, 1);
   if (x !== null) q.mx = clamp(-wrap(Math.atan2(-(x - o.p.x), 25) - o.yaw) * 2.6, -1, 1);
   rig.pose((ms += 1000 / 60), dt);
   // (now, before the vehicle goes on)
   E = eye();
   rig.tick(dt, [q, rig.none(), rig.none(), rig.none()]);
   if (-o.p.z > 1480) o.p.z += 380;
  };
  const put = (x, s) => {
   Object.assign(q, rig.none());
   if (c) {
    c.p.set(x, rig.ground(x, -s) + (c.hi ??= c.p.y - rig.ground(c.p.x, c.p.z)), -s);
    c.q.set(0, 0, 0, 1);
    c.v.set(0, 0, 0);
    c.w.set(0, 0, 0);
    c.on = true;
   } else {
    rig.resetTruck(s, {keep: true, at: {x, z: -s, yaw: 0}});
    TR.on = true;
   }
   for (let i = 0; i < 40; i++) ((q.hand = i < 20), step());
  };
  const kmh = () => Math.hypot(o.v.x, o.v.z) * KMH;
  /** the eye against the vehicle, along, up and across, in cm */
  const v = TR.p.clone(),
   eye = () => {
    v.copy(p.cam.position).sub(o.p).applyQuaternion(o.q.clone().conjugate());
    return [v.x * 100, v.y * 100, v.z * 100];
   };
  for (const who of WHO) {
   const car = who === 'pickup',
    R = (out[who] = {});
   p.mode = 'foot';
   p.car = null;
   p.seat = -1;
   c = null;
   if (car) {
    TR.resetFar = 1;
    rig.resetTruck(1100, {keep: false, fuel: 100, at: {x: 40, z: -1500, yaw: 0}});
    c = o = rig.addCar(who, 0, -1100, 0, {fuel: 60});
    rig.enterCar(p, c, 0);
   } else {
    o = TR;
    TR.setRig(who);
    p.mode = 'seat';
    p.seat = 0;
   }
   // ---- the start
   put(0, 1080);
   const e0 = E;
   let t50 = 0,
    t = 0,
    gap = 0,
    longest = 0,
    back = 0,
    last = 0,
    most = 0,
    w0 = 0;
   const each = [];
   q.gas = 1;
   for (let i = 0; i < 60 * 13; i++) {
    step(0);
    t += dt;
    const w = kmh();
    if (!t50 && w >= 50) t50 = t;
    if (t < 1.2) back = Math.max(back, E[2] - e0[2]);
    if (i % 60 === 59 && each.length < 8) each.push(Math.round(w));
    most = Math.max(most, w);
    // how long the push in the back is away while it changes gear
    const ac = (w - w0) / KMH / dt;
    w0 = w;
    if (t > 0.4 && w < 60) {
     gap = ac < 0.3 * last ? gap + dt : ((last = Math.max(ac, last * 0.985)), 0);
     longest = Math.max(longest, gap);
    }
   }
   R['0 to 50, s'] = r1(t50);
   R['each second'] = each.join(' ');
   R.top = Math.round(most);
   R['no push at a gear change, s'] = +longest.toFixed(2);
   R['head back at the start, cm'] = r1(back);
   // ---- foot off the pedal
   q.gas = 0;
   while (kmh() > 50) step(0);
   let roll = 0;
   while (kmh() > 25 && roll < 30) (step(0), (roll += dt));
   R['50 to 25, s'] = r1(roll);
   // ---- hard on the brakes
   const brake = () => {
    q.gas = 1;
    for (let i = 0; i < 900 && kmh() < 50; i++) step(0);
    q.gas = 0;
    for (let i = 0; i < 30; i++) step(0);
    const e = E;
    let f = 0;
    q.gas = -1;
    for (let i = 0; i < 45; i++) (step(0), (f = Math.max(f, e[2] - E[2])));
    q.gas = 0;
    return f;
   };
   R['head forward when braking, cm'] = r1(brake());
   G.calm = true;
   R['the same with Less movement'] = r1(brake());
   G.calm = false;
   // ---- a kerb of 13 cm and what the ground does
   if (who === 'hauler' || car) {
    const run = (x, s, d, st) => {
     put(x, s);
     q.gas = 1;
     for (let i = 0; i < 900 && kmh() < 40; i++) step(x);
     if (st) ((o.p.z = -st), (o.p.x = x), (o.p.y += rig.ground(x, -st) - rig.ground(x, -s)));
     kerbs = 0;
     const n = Math.round(d * 60);
     for (let i = 0; i < n; i++) ((q.gas = kmh() < 40 ? 0.6 : 0.1), step(x));
     return kerbs;
    };
    let ks = 0;
    for (let s = 1085; s < 1400 && !ks; s += 0.25) if (rig.ground(20, -s - 0.3) - rig.ground(20, -s) > 0.1) ks = s;
    R['jolts: kerb'] = run(20, ks - 45, 1.6, ks - 6);
    R['jolts: 6 s of street'] = run(0, 1080, 6);
    if (!R['jolts: kerb']) bad.push(who + ': nobody feels a kerb');
    if (R['jolts: 6 s of street'] > 1) bad.push(who + ': jolts on a smooth street: ' + R['jolts: 6 s of street']);
   }
   const LIM = {hauler: [5, 70, 79], runner: [4.4, 80, 92], breaker: [5, 60, 70], pickup: [5, 80, 95]}[who];
   if (!t50 || t50 > LIM[0]) bad.push(`${who}: 0 to 50 in ${r1(t50)} s, at most ${LIM[0]}`);
   if (most < LIM[1] || most > LIM[2]) bad.push(`${who}: top speed ${Math.round(most)}, meant ${LIM[1]} to ${LIM[2]}`);
   if (longest < 0.1 || longest > 0.4) bad.push(`${who}: a gear change nobody feels, or one that hangs: ${longest.toFixed(2)} s without a push`);
   if (!car && (roll < 5 || roll > 11)) bad.push(`${who}: from 50 to 25 without the pedal in ${r1(roll)} s`);
   if (R['head forward when braking, cm'] < 2 || R['head forward when braking, cm'] > 6)
    bad.push(`${who}: the head goes ${R['head forward when braking, cm']} cm forward when braking`);
   if (R['the same with Less movement'] > 0.5) bad.push(`${who}: Less movement still moves the head ${R['the same with Less movement']} cm`);
  }
  // ---- half the pedal up a hill: it must not change gear all the time
  {
   const T = {m: 2600, load: 170, o: {top: [6.2, 10.8, 15.4, 19.9], F: 21500, back: [6.4, 14500], m: 2600}},
    /** drives in a straight line with the real gearbox. up: the slope */
    go = (o, m, k, gas, up, v, sec, each) => {
     const b = rig.box(o),
      h = 1 / 120;
     let s = 0,
      n = 0,
      g = 1;
     for (let t = 0; t < sec; t += h) {
      rig.gears(b, h, gas, v, v, true, k);
      v = Math.max(0, v + (Math.min(b.out, 8.6 * m) / m - 9.81 * (0.02 + up) - 0.0009 * v * v) * h);
      s += v * h;
      if (b.g !== g) (n++, (g = b.g));
      each?.(t, s);
     }
     return {s, n, v};
    };
   let most = 0;
   for (const up of [0.08, 0.12, 0.16, 0.2, 0.25]) for (const gas of [0.4, 0.5, 0.7]) most = Math.max(most, go(T.o, 2770, 2600 / 2770, gas, up, 6, 10).n);
   out['gear changes in 10 s up a hill, at most'] = most;
   if (most > 5) bad.push('it hunts for a gear uphill: ' + most + ' changes in 10 s');
   // ---- raiders at the wheel stay near when the truck pulls away from 20 km/h
   for (const type of ['pickup', 'van', 'sedan']) {
    const K = rig.addCar(type, 40, -1120, 0, {fuel: 10}).K,
     at = [];
    go(T.o, 2770, 2600 / 2770, 1, 0, 5.6, 6, (t, s) => at.push(s));
    let i = 0,
     behind = 0;
    go({top: K.v, F: K.F, back: [6.5, 1e4], m: K.m}, K.m, 1.35, 1, 0, 5.6, 6, (t, s) => (behind = Math.max(behind, at[i++] - s)));
    out[type + ' falls behind, m'] = r1(behind);
    if (behind > 8) bad.push(`raiders in a ${type} fall ${behind.toFixed(0)} m behind and never get to ram`);
   }
  }
  // ---- two in front share one picture: the head moves there too
  {
   rig.join(['p0', 'p1']);
   rig.start(3);
   c = null;
   o = TR;
   P[0].mode = P[1].mode = 'seat';
   P[0].seat = 0;
   P[1].seat = 1;
   // (whoever drove a car had the truck ride along with it)
   TR.ghost = null;
   for (const a of [P[0], P[1]]) ((a.car = null), (a.rect.gone = false));
   TR.setRig('hauler');
   put(0, 1080);
   const both = () => {
    const cam = rig.cabView([P[0], P[1]]);
    v.copy(cam.position).sub(o.p).applyQuaternion(o.q.clone().conjugate());
    return v.z * 100;
   };
   q.gas = 1;
   let z = 0,
    rest = 0,
    f = 0;
   const see = () => {
    // (asked for between the picture and the step, like the others)
    const t = rig.tick;
    rig.tick = (...a) => ((z = both()), t(...a));
    step(0);
    rig.tick = t;
   };
   for (let i = 0; i < 900 && kmh() < 50; i++) step(0);
   if (kmh() < 49) bad.push('two in front: the truck does not drive, the test measures nothing');
   q.gas = 0;
   for (let i = 0; i < 30; i++) see();
   rest = z;
   q.gas = -1;
   for (let i = 0; i < 45; i++) (see(), (f = Math.max(f, rest - z)));
   out['shared picture of two, forward when braking, cm'] = r1(f);
   if (rig.cabView([P[0], P[1]]) === P[0].cam) bad.push('two in front do not share a picture: the test measures nothing');
   if (f < 1.5) bad.push('two in front: their shared picture does not move when braking: ' + r1(f) + ' cm');
   q.gas = 0;
  }
  // ---- rough ground: felt, but no drum roll
  {
   c = null;
   o = TR;
   TR.ghost = null;
   p.mode = 'foot';
   p.car = null;
   TR.setRig('hauler');
   for (const [st, n] of [
    [0, 'forest road'],
    [1, 'desert, beside the road']
   ]) {
    rig.start(st);
    // (a new start can put the second one into a car, then the truck only rides along with it)
    P.forEach((a, i) => Object.assign(a, {car: null, mode: i < 2 ? 'seat' : a.mode, seat: i}));
    TR.ghost = null;
    const s0 = -TR.p.z,
     x = st ? 7 : 0;
    put(rig.roadX(s0) + x, s0);
    kerbs = 0;
    let fast = 0;
    for (let i = 0; i < 60 * 8 && -TR.p.z < s0 + 90; i++) {
     q.gas = kmh() < 40 ? 0.8 : 0.1;
     step(rig.roadX(-TR.p.z + 12) + x);
     fast = Math.max(fast, kmh());
    }
    out['jolts: ' + n] = kerbs;
    if (fast < 35) bad.push(n + ': too slow, the test measures nothing: ' + Math.round(fast));
    if (kerbs > 8) bad.push(n + ': a drum roll, ' + kerbs + ' jolts in 90 metres');
   }
  }
  // ---- pushing the truck for more than 99 seconds without a break: it stopped the game with an error once
  {
   rig.start(1);
   P.forEach(a => Object.assign(a, {car: null, mode: 'foot', seat: -1}));
   TR.ghost = null;
   const w = TR.toWorld(TR.p.clone().set(0, 0, 5.3), TR.p.clone());
   Object.assign(P[0], {mode: 'foot', seat: -1, carry: null, x: w.x, z: w.z, y: rig.ground(w.x, w.z), yaw: TR.yaw, pitch: 0, lock: false});
   const h = Object.assign(rig.none(), {use: true}),
    go = n => {
     for (let i = 0; i < n; i++) rig.tick(1 / 60, [h, rig.none(), rig.none(), rig.none()]);
    };
   go(20);
   if (P[0].key !== 'pu' || !(P[0].hold > 0.1)) bad.push('nobody pushes the truck, the test measures nothing: ' + P[0].key);
   P[0].hold = 98.9;
   try {
    go(20);
   } catch (e) {
    bad.push('99 seconds of pushing stop the game: ' + e.message);
   }
  }
  // ---- the pause and the last screen are silent, also after the next pictures
  {
   const S = rig.S,
    {set, engine} = S,
    heard = {};
   let n = 9e5,
    now = 'play';
   S.set = (k, v) => void (v > 0 && (heard[now] ??= new Set()).add(k));
   S.engine = on => void (on && (heard[now] ??= new Set()).add('engine'));
   TR.on = true;
   for (const k of ['play', 'pause', 'end']) {
    now = k;
    if (k === 'pause') rig.pause();
    if (k === 'end') ((G.mode = 'play'), G.finish(false));
    for (let i = 0; i < 3; i++) rig.render((n += 16), 1 / 60);
    if (k !== 'play' && heard[k]) bad.push(`${k}: still to be heard: ${[...heard[k]].join(', ')}`);
   }
   if (!heard.play?.has('engine')) bad.push('no engine while playing: the test of the pause measures nothing');
   Object.assign(S, {set, engine});
  }
  return {out, bad};
 }, WHO);
 console.log(JSON.stringify(r.out, null, 1).replace(/\n\s{3,}/g, ' '));
 for (const x of r.bad) L.fail(x);
});
