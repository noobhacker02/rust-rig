// What the driver sees and hears: camera against the body, field of view with speed, kerb, rough ground, crash into a wall.
// node drivecam.cjs [hauler,pickup]
const {run, page} = require('./h.cjs');
const WHO = (process.argv[2] || 'hauler,pickup').split(',');
run(async b => {
 const p = await page(b);
 const all = await p.evaluate(WHO => {
  const {P, G, TR, CARS} = rig,
   k = 3.6,
   res = {},
   V3 = () => TR.p.clone().set(0, 0, 0);
  H.start(1, 3);
  // everything a picture needs is worked out, only the drawing itself is left out
  rig.ren.render = () => {};
  const q = rig.none(),
   p = P[0],
   snd = {};
  let count = false;
  for (const n in rig.S)
   if (typeof rig.S[n] === 'function' && !['set', 'engine', 'car', 'storm', 'listen'].includes(n)) {
    const f = rig.S[n];
    rig.S[n] = (...a) => {
     if (count) snd[n] = (snd[n] || 0) + 1;
     return f.apply(rig.S, a);
    };
   }
  let keep = null;
  for (const who of WHO) {
   const car = !['hauler', 'runner', 'breaker'].includes(who),
    R = (res[who] = {});
   let o,
    c = null;
   p.mode = 'foot';
   p.car = null;
   p.seat = -1;
   if (car) {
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
   const step = (draw = true) => {
    H.quiet();
    G.calm = false;
    p.safe = 3;
    TR.fuel = 100;
    if (c) c.fuel = 60;
    rig.near(o.p.z - 40, o.p.z + 40, w => {
     w.off = w !== keep;
    });
    for (let i = CARS.length; i--;) if (CARS[i] !== c) CARS.splice(i, 1);
    H.ms += 1000 / 60;
    rig.tick(1 / 60, [q]);
    draw ? rig.render(H.ms, 1 / 60) : rig.pose(H.ms, 1 / 60);
   };
   const heal = () => {
    p.hp = 100;
    for (const n in TR.parts) TR.parts[n] = 100;
    if (c) {
     c.hp = 999;
     for (const w of c.wh) w.hp = 100;
     if (c.dr) for (const n in c.dr.parts) c.dr.parts[n] = 100;
    }
   };
   const put = (x, s) => {
    Object.assign(q, rig.none());
    heal();
    G.shake = 0;
    G.jx = G.jv = 0;
    p.look = p.lookP = 0;
    if (c) {
     const y = (c._y ??= c.p.y - rig.ground(c.p.x, c.p.z));
     c.p.set(x, rig.ground(x, -s) + y, -s);
     c.q.set(0, 0, 0, 1);
     c.v.set(0, 0, 0);
     c.w.set(0, 0, 0);
     c.st = 0;
     c.on = true;
    } else {
     rig.resetTruck(s, {keep: true, at: {x, z: -s, yaw: rig.World.roadYaw(s)}});
     TR.on = true;
    }
    q.hand = true;
    for (let i = 0; i < 60; i++) step(false);
    q.hand = false;
   };
   const spd = () => Math.hypot(o.v.x, o.v.z);
   const hold = (kmh, line) => {
    q.gas = H.clamp((kmh / k - spd()) * 0.8 + 0.15, -1, 1);
    if (line) {
     const s = -o.p.z + 14,
      tx = line(s);
     q.mx = H.clamp(-H.wrap(Math.atan2(-(tx - o.p.x), -(-s - o.p.z)) - o.yaw) * 2.6, -1, 1);
    }
   };
   const upTo = (kmh, line, max = 40) => {
    let i = 0;
    while (spd() * k < kmh && i++ < 60 * max) {
     hold(kmh + 6, line);
     q.gas = 1;
     step(false);
     if (-o.p.z > 1480) o.p.z += 380;
    }
   };
   // camera against the body: where it sits (cm) and how it is turned (degrees)
   const rel = () => {
    const iq = o.q.clone().invert(),
     v = p.cam.position.clone().sub(o.p).applyQuaternion(iq),
     Q = iq.clone().multiply(p.cam.quaternion);
    const f = V3().set(0, 0, -1).applyQuaternion(Q),
     r = V3().set(1, 0, 0).applyQuaternion(Q),
     fw = V3().set(0, 0, -1).applyQuaternion(p.cam.quaternion),
     rw = V3().set(1, 0, 0).applyQuaternion(p.cam.quaternion);
    return {
     x: v.x * 100,
     y: v.y * 100,
     z: v.z * 100,
     pitch: H.deg(Math.asin(f.y)),
     yaw: H.deg(Math.atan2(-f.x, -f.z)),
     roll: H.deg(Math.asin(r.y)),
     wp: H.deg(Math.asin(fw.y)),
     wr: H.deg(Math.asin(rw.y))
    };
   };
   const watch = (n, f) => {
    const a = rel(),
     m = {};
    for (let i = 0; i < n; i++) {
     f(i);
     step(false);
     const b = rel();
     for (const x in b) if (Math.abs(b[x] - a[x]) > Math.abs(m[x] || 0)) m[x] = b[x] - a[x];
    }
    return {
     'forward/back cm': H.r(m.z, 1),
     'aside cm': H.r(m.x, 1),
     'up/down cm': H.r(m.y, 1),
     'pitch in cab': H.r(m.pitch, 1),
     'yaw in cab': H.r(m.yaw, 1),
     'roll in cab': H.r(m.roll, 1),
     'horizon pitch': H.r(m.wp, 1),
     'horizon roll': H.r(m.wr, 1)
    };
   };
   const mid = () => 0;
   put(0, 1080);
   R.launch = watch(120, () => {
    q.gas = 1;
   });
   upTo(50, mid);
   q.gas = 0;
   q.mx = 0;
   for (let i = 0; i < 30; i++) step(false);
   R.brake = watch(90, () => {
    q.gas = -1;
   });
   put(0, 1080);
   upTo(50, mid);
   o.p.x = -20;
   for (let i = 0; i < 20; i++) {
    hold(50);
    q.mx = 0;
    step(false);
   }
   R.bend = watch(120, () => {
    hold(50);
    q.mx = 1;
   });
   // field of view, drawn frames
   R.fov = {};
   for (const v of [0, 30, 50, 70, 85]) {
    put(0, 1080);
    if (v) {
     upTo(v, mid, 25);
     if (spd() * k < v - 1) {
      R.fov[v] = 'cannot';
      continue;
     }
    }
    for (let i = 0; i < 180; i++) {
     if (v) hold(v, mid);
     step(true);
     if (-o.p.z > 1480) o.p.z += 380;
    }
    R.fov[v] = H.r(p.cam.fov, 2);
   }
   R.fovMeant =
    'at 70 km/h the code asks for +' +
    H.r(
     7 *
      (() => {
       const t = H.clamp((70 / 3.6 - 7) / 14, 0, 1);
       return t * t * (3 - 2 * t);
      })(),
     1
    );
   // rough ground at 40 km/h: how much the eye shakes. Standard deviation over 4 s
   R.rough = {};
   for (const [n, s, off] of [
    ['asphalt (desert road)', -230, 0],
    ['sand beside it', -230, 14],
    ['forest road (dirt)', 600, 0],
    ['snow road', 860, 0],
    ['city asphalt', 1090, 0]
   ]) {
    const line = z => rig.roadX(z) + off;
    put(line(s), s);
    upTo(40, line, 15);
    const y = [],
     pi = [],
     ro = [],
     sp = [];
    let vy = 0,
     ly = p.cam.position.y;
    for (let i = 0; i < 240; i++) {
     hold(40, line);
     step(false);
     const v = (p.cam.position.y - ly) * 60;
     y.push((v - vy) * 60);
     vy = v;
     ly = p.cam.position.y;
     const r = rel();
     pi.push(r.wp);
     ro.push(r.wr);
     sp.push(spd() * k);
    }
    const sd = a => {
     const m = a.reduce((x, y) => x + y) / a.length;
     return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length);
    };
    const hp = a => a.map((v, i) => (i < 6 || i > a.length - 7 ? 0 : v - a.slice(i - 6, i + 7).reduce((x, y) => x + y) / 13));
    R.rough[n] =
     `up-down ${H.r(sd(y.slice(5)), 2)} m/s2, quick pitch ${H.r(sd(hp(pi)), 3)} deg, quick roll ${H.r(sd(hp(ro)), 3)} deg, speed ${H.r(sp.reduce((a, b) => a + b) / sp.length, 0)}`;
   }
   // over a kerb, 13 cm, at 40 km/h
   {
    let ks = 0;
    for (let s = 1085; s < 1400 && !ks; s += 0.25) if (rig.ground(20, -s - 0.3) - rig.ground(20, -s) > 0.1) ks = s;
    put(20, ks - 45);
    upTo(40, () => 20, 12);
    const v0 = spd() * k,
     m = {};
    let a0 = rel(),
     vy = 0,
     ly = p.cam.position.y,
     g = 0;
    count = true;
    for (const n in snd) delete snd[n];
    for (let i = 0; i < 240; i++) {
     hold(40, () => 20);
     q.gas = 0.15;
     step(false);
     const v = (p.cam.position.y - ly) * 60;
     if (i) g = Math.max(g, Math.abs(v - vy) * 60);
     vy = v;
     ly = p.cam.position.y;
     const b = rel();
     for (const x in b) m[x] = Math.max(m[x] || 0, Math.abs(b[x] - a0[x]));
     if (-o.p.z > ks + 9) break;
    }
    count = false;
    R.kerb = {
     at: ks,
     'km/h before': H.r(v0, 0),
     after: H.r(spd() * k, 0),
     'eye jolt m/s2': H.r(g, 1),
     'horizon pitch': H.r(m.wp, 1),
     'eye in cab cm': H.r(m.y, 1),
     jx: H.r(G.jx || 0, 3),
     shake: H.r(G.shake, 2),
     sounds: JSON.stringify(snd)
    };
   }
   // into a wall
   R.crash = {};
   for (const v of [20, 40, 60]) {
    put(0, 1200 - 75);
    keep = null;
    upTo(v, mid, 12);
    const v0 = spd() * k;
    o.p.z = -1185;
    o.p.x = 0;
    rig.near(-1201, -1199, w => {
     if (w.box && !keep) keep = w;
    });
    if (!keep)
     rig.near(-1230, -1180, w => {
      if (w.box && !keep) keep = w;
     });
    const old = keep && [keep.x0, keep.x1, keep.z0, keep.z1, keep.tall, keep.brk];
    if (!keep) {
     R.crash[v] = 'no wall found';
     continue;
    }
    keep.x0 = -12;
    keep.x1 = 12;
    keep.z0 = -1201;
    keep.z1 = -1199.6;
    keep.tall = true;
    keep.brk = null;
    keep.off = false;
    heal();
    const hp0 = p.hp;
    p.safe = 0;
    for (const n in snd) delete snd[n];
    count = true;
    const a = rel(),
     m = {};
    let hit = -1,
     low = 1e9,
     shake = 0,
     jx = 0,
     calmAt = 0,
     back = 0,
     pv = spd(),
     most = 0,
     rum = 0;
    const parts0 = c ? 0 : Object.values(TR.parts).reduce((x, y) => x + y);
    for (let i = 0; i < 260; i++) {
     q.gas = hit < 0 ? 0.6 : 0;
     q.mx = 0;
     H.quiet();
     G.calm = false;
     TR.fuel = 100;
     rig.near(o.p.z - 40, o.p.z + 40, w => {
      w.off = w !== keep;
     });
     H.ms += 1000 / 60;
     rig.tick(1 / 60, [q]);
     rig.pose(H.ms, 1 / 60);
     const s = -o.v.z;
     most = Math.max(most, ((pv - s) * 60) / 9.81);
     if (hit < 0 && pv - s > 1) hit = i;
     pv = s;
     if (hit >= 0) {
      low = Math.min(low, s);
      shake = Math.max(shake, G.shake);
      jx = Math.min(jx, G.jx || 0);
      const b = rel();
      for (const x in b) if (Math.abs(b[x] - a[x]) > Math.abs(m[x] || 0)) m[x] = b[x] - a[x];
      if (G.shake > 0.05) calmAt = i - hit;
     }
     if (hit >= 0 && i > hit + 90) break;
    }
    count = false;
    R.crash[v] = {
     'km/h before': H.r(v0, 0),
     'thrown back km/h': H.r(-low * k, 0),
     'most g': H.r(most, 0),
     'health lost': H.r(hp0 - p.hp, 0),
     'parts lost': c ? '-' : H.r(parts0 - Object.values(TR.parts).reduce((x, y) => x + y), 0),
     'worst part': c
      ? '-'
      : JSON.stringify(
         Object.fromEntries(
          Object.entries(TR.parts)
           .filter(([, x]) => x < 99)
           .map(([n, x]) => [n, Math.round(x)])
         )
        ),
     shake: H.r(shake, 2),
     'shake over after s': H.r(calmAt / 60, 2),
     jx: H.r(jx, 2),
     'horizon pitch': H.r(m.wp, 1),
     'eye fwd cm': H.r(m.z, 1),
     'pitch in cab': H.r(m.pitch, 1),
     sounds: JSON.stringify(snd)
    };
    [keep.x0, keep.x1, keep.z0, keep.z1, keep.tall, keep.brk] = old;
    keep = null;
    p.safe = 3;
   }
   if (c) {
    CARS.splice(CARS.indexOf(c), 1);
    p.car = null;
    p.mode = 'foot';
   }
  }
  return res;
 }, WHO);
 const show = (x, n) => {
  for (const k in x)
   if (typeof x[k] === 'object' && x[k]) {
    console.log(
     n +
      k +
      ':' +
      (Object.values(x[k]).some(v => typeof v === 'object')
       ? ''
       : ' ' +
         Object.entries(x[k])
          .map(([a, b]) => a + ' ' + b)
          .join(', '))
    );
    if (Object.values(x[k]).some(v => typeof v === 'object')) show(x[k], n + '  ');
   } else console.log(n + k + ': ' + x[k]);
 };
 show(all, '');
 require('fs').writeFileSync(__dirname + '/out/drivecam.json', JSON.stringify(all, null, 1));
});
