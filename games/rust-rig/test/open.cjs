// The open desert: the truck leaves the road almost anywhere, one walks far out and back, a track leads to the ship,
// the infected find you out there, her lamp is seen from the road, and the other three areas are what they were.
const L = require('./lib.cjs');
// 2,000 heights of forest, snow and city, taken from the game before the desert was opened
const OLD = 310214512;
L.run(async b => {
 L.build();
 const p = await L.page(b, 480, 270, 5);
 const r = await p.evaluate(() => {
  const {P, G, TR, World: W} = rig,
   out = {},
   none = () => P.map(() => rig.none()),
   quiet = () => {
    G.spawnT = G.raidT = G.hunt.t = 9999;
    for (const m of rig.M) m.s = 'off';
    rig.clearRaiders();
    P[0].hp = 100;
    P[0].safe = 3;
    TR.fuel = 50;
    for (const n in TR.parts) TR.parts[n] = 100;
   },
   drive = (x, s, yaw) => {
    rig.resetTruck(s, {keep: true, at: {x, z: -s, yaw}});
    Object.assign(P[0], {mode: 'seat', seat: 0, car: null});
    TR.on = true;
   },
   walk = (x, z, yaw) => Object.assign(P[0], {mode: 'foot', seat: -1, car: null, x, z, yaw, wyaw: yaw, pitch: 0, vx: 0, vz: 0, y: undefined});
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  // the other areas
  let n = 0;
  for (let i = 0; i < 2000; i++) {
   const s = 346 + ((i * 0.618034) % 1) * 1350,
    x = -72 + ((i * 0.754878) % 1) * 144;
   n = (Math.imul(n, 31) + Math.round(W.ground(x, -s) * 1000)) | 0;
  }
  out.old = n;
  // 14 blind tries: full gas away from the road
  out.tries = [];
  for (const s of [-340, -240, -150, -60, 190, 260, -300])
   for (const e of [-1, 1]) {
    drive(W.roadX(s) + e * 14, s, (-e * Math.PI) / 2);
    let far = 0,
     last = 0;
    for (let i = 0; i < 1800 && i - last < 150 && far < 110; i++) {
     quiet();
     const q = none();
     q[0].gas = q[0].my = 1;
     rig.tick(1 / 60, q);
     const d = (TR.p.x - W.roadX(-TR.p.z)) * e;
     if (d > far + 0.05) ((far = d), (last = i));
    }
    out.tries.push(Math.round(far));
   }
  // on foot: 250 m out and back. 'under' = metres below the ground, 'stood' = longest time without getting on
  rig.resetTruck(-60, {keep: true});
  walk(W.roadX(-60) + 6, 60, -Math.PI / 2);
  let under = 0,
   stood = 0,
   st = 0,
   out_ = 0,
   way = 1,
   t = 0;
  const a = [P[0].x, P[0].z];
  for (; t < 60 * 170; t++) {
   quiet();
   const q = none(),
    m = P[0];
   m.yaw = m.wyaw = (-way * Math.PI) / 2 + (stood > 40 ? 0.9 : 0);
   q[0].my = 1;
   q[0].run = true;
   rig.tick(1 / 60, q);
   under = Math.max(under, W.ground(m.x, m.z) - (m.y ?? 0));
   if (Math.hypot(m.x - a[0], m.z - a[1]) > 0.5) ((a[0] = m.x), (a[1] = m.z), (stood = 0));
   else st = Math.max(st, ++stood);
   const d = m.x - W.roadX(-m.z);
   out_ = Math.max(out_, d);
   if (way > 0 && (d > 250 || (st > 400 && stood > 400))) way = -1;
   if (way < 0 && d < 8) break;
  }
  out.walk = {
   out: Math.round(out_),
   back: Math.round(P[0].x - W.roadX(-P[0].z)),
   under: +under.toFixed(2),
   stood: +(st / 60).toFixed(1),
   s: Math.round(t / 60)
  };
  // along the track to the ship, round, and back
  const T = W.TRACK;
  if (T) {
   drive(T[0][0], T[0][1], Math.atan2(-(T[2][0] - T[0][0]), T[2][1] - T[0][1]));
   const go = pts => {
    let i = 0,
     k = 0,
     slow = 0;
    for (; k < 60 * 75 && i < pts.length; k++) {
     quiet();
     const c = pts[i],
      dx = c[0] - TR.p.x,
      dz = -c[1] - TR.p.z,
      l = Math.hypot(dx, dz);
     if (l < (i === pts.length - 1 ? 5 : 8)) {
      i++;
      continue;
     }
     let e = Math.atan2(-dx, -dz) - TR.yaw;
     e = Math.atan2(Math.sin(e), Math.cos(e));
     const q = none();
     q[0].mx = Math.max(-1, Math.min(1, -e * 2.4));
     q[0].gas = TR.spd < (Math.abs(e) > 0.5 ? 4.5 : 9) ? 1 : 0;
     if (TR.spd > 11) q[0].brake = 1;
     rig.tick(1 / 60, q);
     if (Math.abs(TR.spd) < 0.3) slow++;
    }
    return [i === pts.length, Math.round(k / 60), +(slow / 60).toFixed(1)];
   };
   out.there = go(T);
   out.atShip = Math.round(Math.hypot(TR.p.x - W.SHIP.x, TR.p.z + W.SHIP.s));
   out.home = go([...T].reverse());
  }
  // a hunt comes to somebody 150 m out, and reaches them
  rig.resetTruck(-60, {keep: true, at: {x: W.roadX(-60) + 160, z: 60, yaw: 0}});
  for (const m of rig.M) m.s = 'off';
  walk(W.roadX(-60) + 150, 60, 0);
  G.beat.on = false;
  Object.assign(G.hunt, {ph: 'calm', t: 0});
  G.gcd = 0;
  let near = 99,
   hurt = 0;
  for (let i = 0; i < 60 * 60 && !(hurt && near < 3); i++) {
   G.raidT = G.spawnT = 9999;
   P[0].safe = 0;
   if (P[0].hp < 100) hurt = 1;
   P[0].hp = 100;
   if (P[0].mode !== 'foot') break;
   rig.tick(1 / 60, none());
   for (const m of rig.M) if (m.s !== 'off' && m.s !== 'dead') near = Math.min(near, Math.hypot(m.x - P[0].x, m.z - P[0].z));
  }
  G.beat.on = true;
  out.hunt = {near: +near.toFixed(1), hurt, off: Math.round(P[0].x - W.roadX(-P[0].z)), kind: G.hunt.kind};
  return out;
 });
 console.log(JSON.stringify(r));
 const ok = r.tries.filter(d => d >= 100).length;
 if (r.old !== OLD) L.fail('the ground of forest, snow or city has changed: ' + r.old);
 if (ok < 10) L.fail(`the truck gets 100 m off the road in only ${ok} of 14 tries`);
 if (r.walk.out < 249 || r.walk.back > 9) L.fail('on foot one does not get 250 m out and back');
 if (r.walk.under > 0.3) L.fail('somebody walks under the ground');
 if (r.walk.stood > 5) L.fail('somebody gets stuck on the way');
 if (!r.there?.[0] || !r.home?.[0] || r.atShip > 45) L.fail('the track to the ship cannot be driven, there and back');
 if (r.there?.[2] > 4 || r.home?.[2] > 6) L.fail('the truck stands still on the track');
 if (r.hunt.near > 3 || r.hunt.off < 120) L.fail('far out no hunt reaches you: the safest place in the game');
 // her lamp, from three places on the road: the same picture with it and without
 for (const [s, off] of [
  [-150, 0],
  [-90, -2],
  [-30, 0]
 ]) {
  const d = await p.evaluate(
   ([s, off]) => {
    const {P, G, World: W} = rig;
    if (!W.SHIP) return 0;
    const x = W.roadX(s) + off,
     yaw = Math.atan2(-(W.SHIP.x - x), W.SHIP.s - s);
    G.calm = true;
    for (const m of rig.M) m.s = 'off';
    rig.resetTruck(s - 60, {keep: true});
    Object.assign(P[0], {mode: 'foot', seat: -1, car: null, x, z: -s, yaw, wyaw: yaw, pitch: 0, y: undefined});
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
    const pic = on => {
     const t = performance.now();
     W.FAR.off = !on;
     for (let i = 0; i < 3; i++) rig.render(5000 + i * 16, 1 / 60);
     const g = rig.ren.getContext(),
      w = g.drawingBufferWidth,
      h = g.drawingBufferHeight,
      a = new Uint8Array(w * h * 4);
     g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, a);
     return [a, w, h];
    };
    const [a, w, h] = pic(true),
     [c] = pic(false);
    let top = 0;
    // only the middle of the picture: that is where she lies
    for (let y = (h * 0.4) | 0; y < h * 0.75; y++) for (let x = (w * 0.42) | 0; x < w * 0.58; x++) top = Math.max(top, a[(y * w + x) * 4] - c[(y * w + x) * 4]);
    W.FAR.off = false;
    return top;
   },
   [s, off]
  );
  console.log('lamp from s', s, 'brighter by', d);
  if (d < 40) L.fail('the lamp of the ship is not seen from the road at ' + s);
 }
});
