// Driving in numbers, on 96 m wide flat asphalt (the city with its walls taken away).
// node drive.cjs [hauler,runner,breaker,pickup,buggy,sedan,muscle]
const {run, page, L} = require('./h.cjs');
const WHO = (process.argv[2] || 'hauler,runner,breaker,pickup,buggy,sedan,muscle').split(',');
run(async b => {
 const p = await page(b);
 const all = await p.evaluate(WHO => {
  const {P, G, TR, CARS} = rig,
   k = 3.6,
   res = {};
  const v3 = TR.p.clone();
  H.start(1, 3);
  const q = rig.none(),
   p = P[0];
  for (const c of [...CARS]) CARS.splice(CARS.indexOf(c), 1);
  const clear = () =>
   rig.near(-1530, -1020, w => {
    w.off = true;
   });
  clear();
  for (const who of WHO) {
   const car = !rig.TR || !['hauler', 'runner', 'breaker'].includes(who);
   let o,
    c = null;
   p.mode = 'foot';
   p.car = null;
   p.seat = -1;
   if (car) {
    TR.resetFar = 1;
    rig.resetTruck(1100, {keep: false, fuel: 100, at: {x: 40, z: -1500, yaw: 0}});
    c = rig.addCar(who, 0, -1100, 0, {fuel: 60});
    rig.enterCar(p, c, 0);
    o = c;
   } else {
    TR.setRig(who);
    p.mode = 'seat';
    p.seat = 0;
    o = TR;
   }
   const step = f => {
    H.quiet();
    G.calm = false;
    p.safe = 3;
    p.hp = 100;
    G.mode = 'play';
    TR.fuel = 100;
    if (c) {
     c.fuel = 60;
     c.hp = 100;
    }
    for (const n in TR.parts) TR.parts[n] = 100;
    f && f();
    // gates and drops switch themselves on again: nothing may stand near
    rig.near(o.p.z - 40, o.p.z + 40, w => {
     w.off = true;
    });
    for (let i = CARS.length; i--;) if (CARS[i] !== c) CARS.splice(i, 1);
    H.step([q]);
    // endless street
    if (-o.p.z > 1480) {
     o.p.z += 380;
    }
    if (-o.p.z < 1062) {
     o.p.z -= 380;
    }
   };
   const put = (x = 0, s = 1080, yaw = 0, sp = 0) => {
    Object.assign(q, rig.none());
    if (c) {
     c.p.x = x;
     c.p.z = -s;
     c.p.y = rig.ground(x, -s) + (c._y ??= c.p.y - rig.ground(c.p.x, c.p.z));
     c.q.setFromAxisAngle(v3.clone().set(0, 1, 0), yaw);
     c.v.set(-Math.sin(yaw) * sp, 0, -Math.cos(yaw) * sp);
     c.w.set(0, 0, 0);
     c.st = 0;
     c.on = true;
     c.lights = false;
     for (const w of c.wh) w.sp = sp;
    } else {
     rig.resetTruck(s, {keep: true, at: {x, z: -s, yaw}});
     TR.on = true;
     TR.v.set(-Math.sin(yaw) * sp, 0, -Math.cos(yaw) * sp);
     for (const w of TR.wh) w.sp = sp;
    }
    for (let i = 0; i < 20; i++) {
     q.hand = sp ? false : true;
     step();
    }
    q.hand = false;
   };
   const spd = () => Math.hypot(o.v.x, o.v.z),
    fwd = () => o.spd;
   /** drive up to speed with the pedal, then carry on from x, s */
   const at = (kmh, x, s) => {
    put();
    let i = 0;
    while (spd() * k < kmh && i++ < 60 * 40) {
     q.mx = H.clamp(-H.wrap(Math.atan2(-(0 - o.p.x), 25) - o.yaw) * 2.6, -1, 1);
     q.gas = 1;
     step();
    }
    q.gas = 0;
    q.mx = 0;
    o.p.x = x;
    o.p.z = -s;
   };
   const straight = () => {
    q.mx = H.clamp(-H.wrap(Math.atan2(-(0 - o.p.x), -(-(-o.p.z + 25) - o.p.z)) - o.yaw) * 2.6, -1, 1);
   };
   const ey = () => {
    const m = v3.clone().set(0, 1, 0).applyQuaternion(o.q);
    return m;
   };
   // lean angles of the body: roll about its own long axis, pitch about its cross axis
   const lean = () => {
    const f = v3.clone().set(0, 0, -1).applyQuaternion(o.q),
     r = v3.clone().set(1, 0, 0).applyQuaternion(o.q);
    return [H.deg(Math.asin(H.clamp(r.y, -1, 1))), H.deg(Math.asin(H.clamp(f.y, -1, 1)))];
   };
   const slipA = () => {
    const f = v3.clone().set(0, 0, -1).applyQuaternion(o.q),
     s = spd();
    if (s < 1) return 0;
    return H.deg(H.wrap(Math.atan2(o.v.x, -o.v.z) - Math.atan2(f.x, -f.z)));
   };
   const R = (res[who] = {});
   // ---- 1. acceleration and top speed
   put();
   const l0 = (() => {
    for (let i = 0; i < 30; i++) step();
    return lean();
   })();
   let t = 0,
    t50 = 0,
    t60 = 0,
    t100 = 0,
    top = 0,
    dive = 0,
    a03 = 0,
    first = 0,
    x50 = 0,
    x0 = 0;
   let s0 = o.p.clone(),
    dist = 0,
    last = o.p.clone();
   const curve = [];
   for (let i = 0; i < 60 * 45; i++) {
    straight();
    q.gas = 1;
    step();
    t += 1 / 60;
    const v = spd() * k;
    const dd = Math.hypot(o.p.x - last.x, o.p.z - last.z);
    if (dd < 5) dist += dd;
    last.copy(o.p);
    if (!first && v > 1) first = t;
    if (i % 60 === 59 && i < 60 * 20) curve.push(Math.round(v));
    if (!t50 && v >= 50) {
     t50 = t;
     x50 = dist;
    }
    if (!t60 && v >= 60) t60 = t;
    if (!t100 && v >= 100) t100 = t;
    top = Math.max(top, v);
    dive = Math.max(dive, lean()[1] - l0[1]);
   }
   Object.assign(R, {first: H.r(first), t50: H.r(t50), t60: H.r(t60), t100: H.r(t100), top: H.r(top, 1), squat: H.r(dive, 1), kmhEachSecond: curve.join(' ')});
   // time to 90 % of top speed
   // ---- 2. braking from 60 (or from what it can do) with the pedal, and with the handbrake
   const brake = (from, hand) => {
    put(0, 1080, 0, from / k + 0.6);
    let i = 0;
    while (spd() * k < from + 0.5 && i++ < 1500) {
     straight();
     q.gas = 1;
     step();
    }
    if (spd() * k < from) return null;
    q.gas = 0;
    i = 0;
    while (spd() * k > from && i++ < 900) {
     straight();
     step();
    }
    const a = o.p.clone();
    let n = 0,
     dv = 0,
     g = 0,
     pv = spd(),
     cz = 0;
    const l1 = lean();
    let camF = 0;
    while (spd() > 0.3 && n++ < 1200) {
     straight();
     q.gas = hand ? 0 : -1;
     q.hand = !!hand;
     step();
     const v = spd();
     g = Math.max(g, (pv - v) * 60);
     pv = v;
     dv = Math.min(dv, lean()[1] - l0[1]);
    }
    q.hand = false;
    return {m: H.r(Math.hypot(o.p.x - a.x, o.p.z - a.z), 1), s: H.r(n / 60, 2), dive: H.r(dv, 1), mostG: H.r(g / 9.81, 2)};
   };
   R.brake60 = brake(60);
   R.brake50 = brake(50);
   R.hand50 = brake(50, true);
   // rolling out: lift the pedal at 50, how long to 25
   at(50.5, 0, 1080);
   {
    let n = 0;
    q.gas = 0;
    while (spd() * k > 50 && n++ < 600) {
     straight();
     step();
    }
    n = 0;
    while (spd() * k > 25 && n++ < 3600) {
     straight();
     step();
    }
    R.roll50to25 = H.r(n / 60, 1);
   }
   // ---- 3. circles
   const circle = kmh => {
    at(Math.min(kmh, top - 1), -10, 1270);
    let n = 0,
     w = 0,
     v = 0,
     m = 0,
     roll = 0,
     sl = 0;
    for (let i = 0; i < 60 * 7; i++) {
     q.mx = 1;
     const e = kmh / k - spd();
     q.gas = H.clamp(e * 0.8 + 0.25, -0.3, 1);
     step();
     if (Math.abs(o.p.x) > 46 || -o.p.z > 1470 || -o.p.z < 1070) {
      o.p.x = H.clamp(o.p.x, -30, 30);
     }
     if (i > 60 * 3) {
      w += Math.abs(o.w.y);
      v += spd();
      m++;
      roll += Math.abs(lean()[0]);
      sl += Math.abs(slipA());
     }
    }
    w /= m;
    v /= m;
    return {
     kmh: H.r(v * k, 0),
     diameter: H.r((2 * v) / w, 1),
     degPerSec: H.r(H.deg(w), 0),
     g: H.r((v * w) / 9.81, 2),
     roll: H.r(roll / m, 1),
     slip: H.r(sl / m, 1)
    };
   };
   R.c10 = circle(10);
   R.c20 = circle(20);
   R.c50 = circle(50);
   R.c80 = top > 82 ? circle(80) : 'cannot reach 80';
   // ---- 4. steering: full stick in one step, at 40 km/h: when does the nose turn, when is it all there, how fast is it gone
   const steer = kmh => {
    at(kmh, -20, 1100);
    let i;
    for (i = 0; i < 40; i++) {
     q.gas = H.clamp((kmh / k - spd()) * 0.8 + 0.2, 0, 1);
     q.mx = 0;
     step();
    }
    const y = [],
     st = [];
    for (i = 0; i < 90; i++) {
     q.mx = 1;
     q.gas = H.clamp((kmh / k - spd()) * 0.8 + 0.2, 0, 1);
     step();
     y.push(Math.abs(o.w.y));
     st.push(Math.abs(c ? c.st : 0));
    }
    const end = y.slice(60).reduce((a, b) => a + b) / 30,
     tm = f => {
      const n = y.findIndex(v => v >= end * f);
      return n < 0 ? null : H.r((n + 1) / 60, 2);
     };
    const o1 = {steady: H.r(H.deg(end), 0), t10: tm(0.1), t50: tm(0.5), t90: tm(0.9), over: H.r(Math.max(...y) / end, 2)};
    const z = [];
    for (i = 0; i < 90; i++) {
     q.mx = 0;
     step();
     z.push(Math.abs(o.w.y));
    }
    const e = z[0] || 1,
     n = z.findIndex(v => v < end * 0.1);
    o1.back90 = n < 0 ? null : H.r((n + 1) / 60, 2);
    // small stick: a tenth and a third of the way
    for (const m of [0.1, 0.33, 0.66]) {
     at(kmh, -20, 1100);
     for (i = 0; i < 100; i++) {
      q.mx = m;
      q.gas = H.clamp((kmh / k - spd()) * 0.8 + 0.2, 0, 1);
      step();
     }
     o1['at' + m] = H.r(H.deg(Math.abs(o.w.y)), 0);
    }
    return o1;
   };
   R.steer40 = steer(40);
   R.steer65 = top > 66 ? steer(65) : null;
   // ---- 5. slides: full lock with the handbrake for 1 s at 50, then let go of both and hold the pedal
   {
    at(50, -10, 1200);
    let mx = 0,
     i,
     t0 = 0,
     out = 0,
     v0 = spd();
    for (i = 0; i < 60; i++) {
     q.mx = 1;
     q.hand = true;
     q.gas = 0;
     step();
     mx = Math.max(mx, Math.abs(slipA()));
    }
    const v1 = spd();
    q.hand = false;
    let back = 0;
    for (i = 0; i < 300; i++) {
     q.mx = 0;
     q.gas = 1;
     step();
     mx = Math.max(mx, Math.abs(slipA()));
     if (!back && Math.abs(slipA()) < 5) back = (i + 1) / 60;
    }
    R.slide = {mostSlip: H.r(mx, 0), speedLeft: H.r((v1 / v0) * 100, 0) + '%', straightAgain: H.r(back, 2)};
    // full lock and full gas without the handbrake at 50: does the back step out
    at(50, -10, 1200);
    mx = 0;
    for (i = 0; i < 180; i++) {
     q.mx = 1;
     q.gas = 1;
     step();
     mx = Math.max(mx, Math.abs(slipA()));
    }
    R.powerSlip = H.r(mx, 0);
    // left-right-left at 60: does the body roll over, how far does it lean
    at(Math.min(60, top - 3), 0, 1080);
    let ro = 0,
     sm = 0;
    for (i = 0; i < 180; i++) {
     q.mx = i < 45 ? 1 : i < 105 ? -1 : 1;
     q.gas = 0.6;
     step();
     ro = Math.max(ro, Math.abs(lean()[0]));
     sm = Math.max(sm, Math.abs(slipA()));
    }
    R.swerve = {roll: H.r(ro, 1), slip: H.r(sm, 0), kmh: H.r(spd() * k, 0)};
   }
   if (c) {
    rig.CARS.splice(rig.CARS.indexOf(c), 1);
    p.car = null;
    p.mode = 'foot';
   }
  }
  return res;
 }, WHO);
 for (const w in all) {
  console.log('=== ' + w);
  for (const k in all[w])
   console.log(
    '  ' +
     k.padEnd(14) +
     (typeof all[w][k] === 'object' && all[w][k]
      ? Object.entries(all[w][k])
         .map(([a, b]) => a + ' ' + b)
         .join(', ')
      : all[w][k])
   );
 }
 require('fs').mkdirSync(__dirname + '/out', {recursive: true});
 require('fs').writeFileSync(__dirname + '/out/drive.json', JSON.stringify(all, null, 1));
});
