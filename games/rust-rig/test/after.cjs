// What is left after a fight, and what only looks like loot. Dead bodies lie on each other, not in each other, and nobody walks through one.
// A wall takes the burst of the glowing one. No painted cans or tins that nobody can take.
//   node test/after.cjs            (GAME=base.html NB=1 to look at another build in test/out)
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 7);
 const begin = await p.evaluate(() => {
  const {G, P, M} = rig;
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(1);
  window.quiet = () => {
   G.spawnT = G.raidT = G.hunt.t = 9999;
   P[0].hp = 100;
   P[0].rads = 0;
  };
  window.step = (n, f) => {
   for (let i = 0; i < n; i++) {
    quiet();
    f?.(i);
    rig.tick(1 / 60, [rig.none()]);
   }
  };
  window.clean = () => {
   rig.clearM();
   rig.clearRaiders();
   for (const m of M) m.s = 'off';
  };
  window.at = (x, z, yaw = 0, o = {}) =>
   Object.assign(P[0], {mode: 'foot', seat: -1, car: null, x, z, yaw, wyaw: yaw, pitch: 0, vx: 0, vz: 0, y: undefined, ...o});
  return G.mode;
 });
 if (begin !== 'play') L.fail('the trip does not begin: ' + begin);

 // ---- several fall on one spot ----
 // thick: how far a trunk reaches from its middle line
 const thick = {runner: 0.09, brute: 0.23, caller: 0.1, stray: 0.12, raider: 0.115};
 for (const [name, kinds] of Object.entries({
  runners: ['runner', 'runner', 'runner', 'runner', 'runner', 'runner'],
  raiders: ['raider', 'raider', 'runner', 'raider', 'runner'],
  'a big one': ['runner', 'brute', 'raider', 'runner'],
  dogs: ['stray', 'runner', 'stray', 'runner'],
  // as many as the game has at once
  // not more than six runners: the game has seven bodies for them, and with eight in here a test was red by chance when somebody else came by
  thirteen: ['runner', 'runner', 'raider', 'runner', 'raider', 'runner', 'brute', 'caller', 'runner', 'raider', 'stray', 'runner', 'raider']
 })) {
  const r = await p.evaluate(
   ([kinds, thick]) => {
    const {P, M} = rig,
     X = rig.roadX(300) + 9,
     Z = -300;
    clean();
    at(X - 3.4, Z + 0.5, -Math.PI / 2);
    step(3);
    const all = kinds.map((k, i) => {
     const x = X + Math.cos(i * 2.4) * 0.25,
      z = Z + Math.sin(i * 2.4) * 0.25;
     return k === 'raider' ? rig.spawnRaider(x, z, {s: 'idle'}) : rig.spawn(k, x, z, i * 1.7, 'stand');
    });
    step(6);
    all.forEach((m, i) => (kinds[i] === 'raider' ? rig.hurtRaider : rig.hurtM)(m, 9999, Math.cos(i * 1.9), Math.sin(i * 1.9), true, 1));
    step(60 * 7);
    // the shortest way between two pieces
    const way = (a, b, c, d) => {
     let w = 9;
     for (let i = 0; i <= 12; i++)
      for (let j = 0; j <= 12; j++) {
       const s = i / 12,
        t = j / 12,
        u = k => a[k] + (b[k] - a[k]) * s - c[k] - (d[k] - c[k]) * t;
       w = Math.min(w, Math.hypot(u('x'), u('y'), u('z')));
      }
     return w;
    };
    const o = {n: 0, trunk: -9, head: -9, up: 0};
    for (let i = 0; i < all.length; i++) {
     const a = all[i].b?.p;
     if (!a) continue;
     o.n++;
     o.up = Math.max(o.up, a[0].y - rig.ground(a[0].x, a[0].z));
     for (let j = 0; j < all.length; j++) {
      const c = all[j].b?.p;
      if (!c || i === j) continue;
      if (j > i) o.trunk = Math.max(o.trunk, thick[kinds[i]] + thick[kinds[j]] - way(a[0], a[1], c[0], c[1]));
      // a head in the trunk of somebody else
      o.head = Math.max(o.head, 0.1 + thick[kinds[j]] - way(a[2], a[2], c[0], c[1]));
     }
    }
    return {n: o.n, trunk: +(o.trunk * 100).toFixed(1), head: +(o.head * 100).toFixed(1), up: +o.up.toFixed(2)};
   },
   [kinds, thick]
  );
  console.log('heap of', name, JSON.stringify(r), 'cm');
  // (one may be missing: the game only has so many bodies near at once)
  if (r.n < kinds.length - 1) L.fail(`${name}: only ${r.n} of ${kinds.length} bodies are left to look at`);
  if (r.trunk > 5) L.fail(`${name}: two trunks lie ${r.trunk} cm in each other`);
  if (r.head > 6) L.fail(`${name}: a head is ${r.head} cm in the trunk of somebody else`);
  if (r.up > 1.1) L.fail(`${name}: somebody lies ${r.up} m up in the air`);
 }

 // ---- walking over somebody ----
 const w = await p.evaluate(() => {
  const {P} = rig,
   q = P[0],
   X = rig.roadX(300) + 9,
   Z = -300;
  clean();
  at(X - 3, Z, -Math.PI / 2);
  step(3);
  const m = rig.spawn('runner', X, Z, 0, 'stand');
  step(6);
  rig.hurtM(m, 9999, 0, 0.6, true, 0.5);
  step(60 * 5);
  const c = m.b.p[0],
   go = z => {
    at(c.x - 1.6, z, -Math.PI / 2);
    const o = {up: 0, slow: 9};
    for (let i = 0; i < 90; i++) {
     quiet();
     const n = rig.none();
     n.my = 1;
     n.mx = 0;
     rig.tick(1 / 60, [n]);
     if (i > 25 && Math.abs(q.x - c.x) < 0.45) {
      o.up = Math.max(o.up, q.y - rig.ground(q.x, q.z));
      o.slow = Math.min(o.slow, Math.hypot(q.vx, q.vz));
     }
    }
    o.past = q.x - c.x;
    return o;
   },
   over = go(c.z),
   beside = go(c.z + 3);
  return {over, beside};
 });
 console.log('over a body', JSON.stringify(w));
 if (!(w.over.up > w.beside.up + 0.06)) L.fail('one walks through a body as if it were air: the feet stay on the ground');
 if (!(w.over.slow < w.beside.slow * 0.9)) L.fail('one walks through a body as if it were air: no slower than beside it');
 if (!(w.over.past > 0.3)) L.fail('a dead body stops whoever walks: ' + w.over.past.toFixed(2));

 // ---- the glowing one bursts ----
 const s = await p.evaluate(() => {
  const {P, World: W} = rig,
   q = P[0],
   burst = (mx, mz, x, z) => {
    clean();
    at(x, z);
    step(3);
    q.hp = 100;
    const m = rig.spawn('lantern', mx, mz, 0, 'stand');
    if (!m) return null;
    rig.tick(1 / 60, [rig.none()]);
    q.hp = 100;
    q.mode = 'foot';
    rig.hurtM(m, 9999, 0, 0, true, 0.2);
    return +(100 - q.hp).toFixed(0);
   },
   see = (a, c, x, z) => rig.los(a, c, x, z),
   o = {open: burst(rig.roadX(300) + 9, -300, rig.roadX(300) + 11.2, -300), wall: [], door: []};
  // houses: one stands inside at the back or a side wall, the other outside, 2 to 3 m apart
  for (const h of W.BLD) {
   if (!h.in || h.x1 - h.x0 < 4 || h.z1 - h.z0 < 4) continue;
   const cx = (h.x0 + h.x1) / 2,
    cz = (h.z0 + h.z1) / 2;
   for (const [x, z, X, Z] of [
    [h.x0 + 1, cz, h.x0 - 1.3, cz],
    [h.x1 - 1, cz, h.x1 + 1.3, cz],
    [cx, h.z0 + 1, cx, h.z0 - 1.3],
    [cx, h.z1 - 1, cx, h.z1 + 1.3]
   ]) {
    if (o.wall.length < 6 && !see(X, Z, x, z)) o.wall.push(burst(X, Z, x, z));
    else if (o.door.length < 3 && see(X, Z, x, z)) o.door.push(burst(X, Z, x, z));
   }
  }
  return o;
 });
 console.log('the burst takes', JSON.stringify(s));
 if (!(s.open > 8)) L.fail('in the open the burst does nothing: ' + s.open);
 if (s.wall.length < 3) L.fail('no walls to try: ' + s.wall.length);
 if (s.wall.some(n => n > 0)) L.fail('the burst comes through a wall: ' + s.wall);
 if (s.door.some(n => !(n > 5))) L.fail('an open door or a window keeps the burst out: ' + s.door);

 // ---- what looks like a can is one ----
 const c = await p.evaluate(() => {
  const {V, TR, World: W} = rig,
   ray = new V.Raycaster(),
   down = new V.Vector3(0, -1, 0),
   out = {};
  clean();
  for (const t of ['pickup', 'crew']) {
   const z = -300,
    x = rig.roadX(300) + 14,
    car = rig.addCar(t, x, z, 0, {fuel: 20, gang: 'scrap'});
   car.g.updateMatrixWorld(true);
   // straight down where the painted one stood, behind the cab on the left: its top was 1.36 to 1.43 m up, what lies there now ends below 1.3
   let hit = 0,
    n = 0;
   for (let i = -2; i < 3; i++)
    for (let k = -1; k < 2; k++) {
     ray.set(car.toWorld(new V.Vector3(-0.56 + i * 0.05, 2.4, car.K.z1 - 1.04 + k * 0.04), new V.Vector3()), down);
     n++;
     if (ray.intersectObject(car.g, true).some(q => Math.abs(car.toLocal(q.point, new V.Vector3()).y - 1.4) < 0.07)) hit++;
    }
   out[t] = +(hit / n).toFixed(2);
   car.p.x += 400;
  }
  return out;
 });
 console.log('a can in the bed', JSON.stringify(c));
 for (const t in c) if (!(c[t] < 0.1)) L.fail(`a can is painted into the bed of the ${t}, nobody can take it`);
});
