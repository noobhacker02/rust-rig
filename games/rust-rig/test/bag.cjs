// The bag: the page opens once however long the button is held, nothing is used that is not there, and everybody who uses something says who they are
const L = require('./lib.cjs');
const fs = require('fs');
L.run(async b => {
 L.build();
 // only bag.js and the tests know the list itself
 for (const f of fs.readdirSync(__dirname + '/../src')) {
  const t = fs.readFileSync(__dirname + '/../src/' + f, 'utf8');
  if (f !== 'bag.js' && /(?<![\w'./])bag(\.\w|\[)/.test(t)) L.fail(f + ' reaches into the bag past have / use / put');
 }
 const p = await L.page(b, 320, 200);
 const r = await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1']);
  rig.start(0);
  const {P, G, M} = rig,
   out = {};
  let T = 1000;
  const step = (n, f) => {
   let k = 0;
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    for (const m of M) m.s = 'off';
    const was = !!P[0].menu;
    rig.tick(1 / 60, [Object.assign(rig.none(), f), rig.none()]);
    rig.pose((T += 16.7), 1 / 60);
    if (!!P[0].menu !== was) k++;
   }
   return k;
  };
  P.forEach((q, i) => Object.assign(q, {mode: 'foot', seat: -1, x: rig.roadX(-150) + i * 3, z: 150, yaw: 0}));
  step(10, {});
  out.held = step(60, {bag: true});
  out.open = !!P[0].menu;
  step(3, {});
  out.again = step(30, {bag: true});
  out.shut = !P[0].menu;
  step(3, {});
  // a gun loads what there is and no more
  const q = P[0];
  q.guns = [{id: 'pistol', n: 0, lv: 0}];
  q.gi = 0;
  rig.give(q, 'bullets', 4);
  step(5, {});
  step(150, {});
  out.load = [q.guns[0].n, rig.all('bullets')];
  // the last bandage helps the one who has it
  for (const k of ['food', 'medkit']) rig.give(null, k, 0);
  rig.give(q, 'bandage', 1);
  P.forEach(o => (o.hp = 20));
  for (const o of P) rig.heal(o, 'bandage');
  step(200, {});
  out.heal = [rig.all('bandage'), ...P.map(o => Math.round(o.hp) > 40)];
  return out;
 });
 console.log(JSON.stringify(r));
 if (r.held !== 1 || !r.open) L.fail('holding the button opens and closes the page: ' + r.held);
 if (r.again !== 1 || !r.shut) L.fail('the button does not close it once: ' + r.again);
 if (r.load.join() !== '4,0') L.fail('four bullets become ' + r.load);
 if (r.heal[0] !== 0 || r.heal[1] === r.heal[2]) L.fail('one bandage for two: ' + r.heal);
 // nothing appears out of nothing and nothing is lost, whatever four people do with their pages
 const t = await p.evaluate(() => {
  rig.join(['p0', 'p1', 'p2', 'p3']);
  rig.start(0);
  const {P, G, M, TR, BOX} = rig,
   K = [
    'shells',
    'bullets',
    'rifle',
    'bolts',
    'flares',
    'bandage',
    'medkit',
    'antidote',
    'food',
    'scrap',
    'cloth',
    'wire',
    'powder',
    'chem',
    'part',
    'molotov',
    'pipebomb'
   ],
   out = {bad: []};
  let T = 1000,
   seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tick = f => {
   G.spawnT = G.raidT = 9999;
   for (const m of M) m.s = 'off';
   rig.clearRaiders();
   rig.tick(
    1 / 60,
    P.map((q, i) => Object.assign(rig.none(), f?.(i)))
   );
   if ((T += 16.7) % 5 < 1) rig.pose(T, 1 / 60);
  };
  const count = () => {
   const n = {};
   for (const k of K) n[k] = rig.all(k);
   for (const i of rig.items) if (i.k === 'sack' && !i.gone) for (const k in i.has) n[k] += i.has[k];
   // what is loaded came out of a bag
   for (const q of P) for (const g of q.guns) if (rig.WPN[g.id].a && rig.WPN[g.id].a !== 'gas') n[rig.WPN[g.id].a] += Math.floor(g.n + 0.01);
   for (const i of rig.items) if (i.k === 'gun' && !i.gone && i.temp && rig.WPN[i.gid].a) n[rig.WPN[i.gid].a] += Math.floor((i.gn || 0) + 0.01);
   return JSON.stringify(n);
  };
  rig.resetTruck(-150, {keep: true});
  const spot = i => {
   const w = TR.toWorld(new rig.V.Vector3(i % 2 ? 2.4 : -2.4, 0, 1 + i), new rig.V.Vector3()),
    far = i > 1 ? 14 : 0;
   Object.assign(P[i], {mode: 'foot', seat: -1, x: w.x + far, z: w.z, yaw: i, hp: 100, safe: 9, menu: null, carry: null, y: undefined});
  };
  P.forEach((_, i) => spot(i));
  for (let i = 0; i < 20; i++) tick();
  for (const q of P) for (const k of K) if (rnd() < 0.6) rig.gain(q, k, 1 + Math.floor(rnd() * 30));
  for (let i = 0; i < 200; i++) tick();
  const n0 = count();
  let moved = 0,
   last = '';
  const keys = [...Array(16).fill('alt'), 'heal', 'bag', 'next', 'toss'];
  const cmd = P.map(() => ({}));
  for (let i = 0; i < 2000 && !out.bad.length; i++) {
   P.forEach((q, j) => {
    if (i % 3) return (cmd[j] = {});
    const r = rnd();
    cmd[j] = !q.menu
     ? {bag: true}
     : q.menu.k !== 'bag'
       ? {light: true}
       : r < 0.3
         ? {mx: Math.sign(rnd() - 0.5)}
         : r < 0.45
           ? {my: Math.sign(rnd() - 0.5)}
           : {[keys[Math.floor(rnd() * keys.length)]]: true};
   });
   tick(j => cmd[j]);
   const n = count();
   if (n !== n0) out.bad.push('step ' + i + ' ' + JSON.stringify(cmd) + ' ' + n0 + ' -> ' + n);
   const now = JSON.stringify(P.map(q => q.bag)) + JSON.stringify(BOX);
   if (now !== last) moved++;
   last = now;
   for (const q of P) for (const k in q.bag) if (q.bag[k] < 0) out.bad.push('less than nothing: ' + k);
   for (const k in BOX) if (BOX[k] < 0) out.bad.push('less than nothing in the locker: ' + k);
  }
  out.moved = moved;
  P.forEach((q, i) => ((q.menu = null), spot(i)));
  for (let i = 0; i < 30; i++) tick();
  // the pages say what is true: as many places as there are things
  for (const b of [BOX, ...P.map(q => q.bag)]) if (rig.layout(b).length !== rig.used(b)) out.bad.push('places ' + rig.layout(b).length + ' and ' + rig.used(b));
  // a full bag: what does not fit lies on the ground, and comes along later
  for (const i of rig.items) if (i.temp) i.gone = true;
  const far = P[2];
  for (const k of K) rig.give(null, k, 0);
  for (const i of rig.items) if (i.k === 'sack') i.gone = true;
  far.bag = {shells: 24 * 8};
  out.full = [rig.gain(far, 'scrap', 5), rig.sackBy(far)?.has.scrap];
  far.bag = {};
  far.yaw = Math.atan2(far.x - rig.sackBy(far).x, far.z - rig.sackBy(far).z);
  far.pitch = -0.6;
  for (let i = 0; i < 5; i++) tick();
  out.say = far.ms;
  tick(j => (j === 2 ? {use: true} : null));
  tick();
  out.back = [far.bag.scrap, !!rig.sackBy(far)];
  // never out of a friend's bag, but out of the locker when that is near
  P[0].bag = {};
  P[1].bag = {scrap: 5};
  P[3].bag = {scrap: 5};
  BOX.scrap = 3;
  out.reach = [rig.have(P[0], 'scrap'), rig.have(P[1], 'scrap'), rig.have(P[3], 'scrap')];
  // saved in the middle of a page: everybody's things are in it, and come back
  P[2].bag = {bandage: 2};
  P[0].menu = {k: 'craft', i: 0, rp: 0};
  rig.saveKit();
  P.forEach(q => ((q.bag = {}), (q.menu = null)));
  rig.loadKit();
  out.kept = [P[0].bag, P[1].bag, P[2].bag, P[3].bag, BOX].map(b => JSON.stringify(b)).join(' ');
  // an old save: one bag for all goes into the locker
  rig.unpack({bag: {scrap: 50, shells: 200, petrol: 3, food: 0}});
  out.old = JSON.stringify(BOX);
  // supplies: everybody their own, nothing taken away
  P.forEach(q => (q.bag = {}));
  for (const k in BOX) delete BOX[k];
  P[0].bag = {shells: 100};
  rig.supply(1, 4);
  out.supply = P.map(q => [q.bag.shells, q.bag.bandage, q.bag.bullets].join('/'));
  // dead far from the truck: it all lies there. Near it: in the locker
  for (const k in BOX) delete BOX[k];
  P[3].bag = {shells: 7, food: 1};
  Object.assign(P[3], {mode: 'down', bleed: 0.001});
  P[3].body.ragStart(0, 0, 0);
  for (let i = 0; i < 4; i++) tick();
  out.dead = [P[3].mode, JSON.stringify(P[3].bag), JSON.stringify(rig.items.filter(i => i.k === 'sack' && !i.gone).map(i => i.has))];
  return out;
 });
 console.log(JSON.stringify(t, null, 1).slice(0, 2500));
 for (const x of t.bad) L.fail(x.slice(0, 900));
 if (t.moved < 60) L.fail('the pages hardly moved anything: ' + t.moved);
 if (t.full.join() !== '5,5' || t.back.join() !== '5,false') L.fail('what does not fit: ' + t.full + ' / ' + t.back);
 if (!/5 scrap/.test(t.say || '')) L.fail('no words for the bundle on the ground: ' + t.say);
 if (t.reach.join() !== '3,8,5') L.fail('what one can reach: ' + t.reach);
 if (t.kept !== '{} {"scrap":5} {"bandage":2} {"scrap":5} {"scrap":3}') L.fail('the save: ' + t.kept);
 if (t.old !== '{"scrap":50,"shells":200}') L.fail('an old save: ' + t.old);
 if (t.supply[0] !== '100/1/18' || new Set(t.supply.slice(1)).size !== 1) L.fail('supplies: ' + t.supply);
 if (t.dead[0] !== 'dead' || t.dead[1] !== '{}' || !/"shells":7/.test(t.dead[2])) L.fail('the things of somebody who is dead: ' + t.dead);
 // what the breaker found (28 Dec)
 const u = await p.evaluate(() => {
  rig.join(['p0', 'p1', 'p2', 'p3']);
  rig.start(0);
  const {P, G, M, TR, BOX} = rig,
   bad = [];
  let T = 5000;
  const tick = (f, n = 1) => {
   while (n--) {
    G.spawnT = G.raidT = 9999;
    for (const m of M) m.s = 'off';
    rig.clearRaiders();
    rig.tick(
     1 / 60,
     P.map((q, i) => Object.assign(rig.none(), f?.(i)))
    );
    if ((T += 16.7) % 5 < 1) rig.pose(T, 1 / 60);
   }
  };
  const put = (q, x, z, yaw = 0) => Object.assign(q, {mode: 'foot', seat: -1, x, z, yaw, hp: 100, safe: 9, menu: null, carry: null, y: undefined});
  const empty = () => {
   P.forEach(q => (q.bag = {}));
   for (const k in BOX) delete BOX[k];
   for (const i of rig.items) if (i.k === 'sack') i.gone = true;
  };
  const sacks = () => rig.items.filter(i => i.k === 'sack' && !i.gone);
  rig.resetTruck(-150, {keep: true});
  const x0 = rig.roadX(-150);
  P.forEach((q, i) => put(q, x0 + 9 + i * 2, 150));
  tick(null, 10);
  // a car as the main ride has a locker as well
  empty();
  const car = rig.CARS.find(c => !c.dead && !c.who.some(Boolean));
  if (!car) bad.push('no car to try it with');
  else {
   BOX.scrap = 5;
   rig.setRide(car);
   put(P[0], car.p.x + 2.2, car.p.z);
   put(P[1], car.p.x + 25, car.p.z);
   if (rig.have(P[0], 'scrap') !== 5 || rig.have(P[1], 'scrap') !== 0)
    bad.push('the locker of a car: ' + rig.have(P[0], 'scrap') + ' near, ' + rig.have(P[1], 'scrap') + ' far');
   put(P[0], car.p.x + 25, car.p.z);
   rig.enterCar(P[0], car, 0);
   if (rig.have(P[0], 'scrap') !== 5) bad.push('no locker for the one who sits in the car');
   put(P[0], x0 + 9, 150);
   P[0].car = null;
   car.who[0] = null;
   rig.setRide(null);
  }
  // a bundle beside every kind of furniture, never in it
  let where = '',
   inIt = 0,
   n = 0;
  for (const o of rig.INTER) {
   if (!['locker', 'drawer', 'fridge', 'crate', 'medbox', 'toolbox', 'gunsafe', 'vending'].includes(o.k) || o.y === undefined || n >= 120) continue;
   empty();
   put(P[0], o.x, o.z);
   rig.collide(P[0], 0.33);
   P[0].yaw = Math.atan2(P[0].x - o.x, P[0].z - o.z);
   P[0].y = rig.ground(P[0].x, P[0].z) + 0.05;
   P[0].bag = {shells: 24 * 8};
   rig.gain(P[0], 'scrap', 3);
   const b = sacks()[0];
   // beside the truck it goes into the locker
   if (!b) continue;
   const q = {x: b.x, z: b.z};
   n++;
   // on top of it is fine
   if (b.y - rig.ground(b.x, b.z) < 0.25 && rig.collide(q, 0.15) && Math.hypot(b.x - P[0].x, b.z - P[0].z) > 0.05)
    (inIt++, (where = [o.k, o.x, o.z, b.x - P[0].x, b.z - P[0].z, b.y - rig.ground(b.x, b.z), q.x - b.x, q.z - b.z].join(' ')));
  }
  // from a jump or the roof of a car it does not stay in the air. In a free place: at the old one something 1.4 m high stands,
  // and by the luck of the world the bundle lay on top of that (which is right) or beside it
  const free = (x, z) => {
   let near = 9;
   rig.near(z - 5, z + 5, c => (near = Math.min(near, c.box ? Math.max(c.x0 - x, x - c.x1, c.z0 - z, z - c.z1) : Math.hypot(c.x - x, c.z - z) - c.r)));
   return near > 2;
  };
  let zf = 120;
  while (!free(x0 + 9, zf) && zf > 20) zf -= 2;
  if (!free(x0 + 9, zf)) bad.push('no free place, the test measures nothing');
  empty();
  put(P[0], x0 + 9, zf);
  P[0].y = rig.ground(P[0].x, P[0].z) + 1;
  P[0].bag = {};
  P[0].bag.shells = 24 * 8;
  rig.gain(P[0], 'scrap', 3);
  const up = sacks()[0].y - rig.ground(sacks()[0].x, sacks()[0].z);
  if (up > 0.2) bad.push('the bundle hangs ' + up.toFixed(2) + ' m up');
  // what lies about is kept when somebody saves
  rig.saveKit();
  P.forEach(q => (q.bag = {}));
  rig.loadKit();
  if (BOX.scrap !== 3) bad.push('a bundle is lost with the save: ' + JSON.stringify(BOX));
  // two down, the bandage lies beside one of them
  empty();
  P.slice(2).forEach(q => (q.on = false));
  put(P[0], x0 + 9, 120);
  put(P[1], x0 + 60, 120);
  tick(null, 5);
  P[0].bag = {shells: 24 * 8};
  rig.gain(P[0], 'bandage', 1);
  P[0].bag = {};
  for (const q of P.slice(0, 2)) {
   Object.assign(q, {mode: 'down', bleed: 40});
   q.body.ragStart(0, 0, 0);
  }
  tick(null, 20);
  G.onDead(P[1]);
  if (G.over) bad.push('game over with a bandage beside them');
  if (rig.have(P[0], 'bandage') !== 1) bad.push('whoever is down does not get the bandage beside them');
  // the page closes when something grabs you, and the driver has to stop first
  P.slice(2).forEach(q => (q.on = true));
  G.over = 0;
  P.forEach((q, i) => put(q, x0 + 9 + i * 2, 150));
  tick(null, 5);
  Object.assign(P[0], {mode: 'seat', seat: 0});
  tick(null, 3);
  TR.v.set(0, 0, -8);
  tick(i => (i ? null : {gas: 1}), 3);
  tick(i => (i ? null : {bag: true, gas: 1}));
  tick();
  const at8 = [P[0].menu, +TR.spd.toFixed(1)];
  if (P[0].menu) bad.push('the driver opens the page at ' + at8[1] + ' m/s');
  // packing: the locker is shared out
  empty();
  rig.resetTruck(-150, {keep: true});
  P.forEach((q, i) => put(q, TR.p.x + 2.6, TR.p.z - 1 + i));
  tick(null, 3);
  Object.assign(BOX, {shells: 24, bandage: 4});
  P[0].guns = [{id: 'sawn', n: 2, lv: 0}];
  P[0].gi = 0;
  tick(i => (i ? null : {bag: true}));
  tick();
  tick(i => (i ? null : {heal: true}));
  tick();
  const got = [P[0].bag.shells, P[0].bag.bandage].join();
  if (got !== '6,1') bad.push('one of four packs ' + got);
  return {bad, inIt, n, where};
 });
 console.log(JSON.stringify(u).slice(0, 900));
 for (const x of u.bad) L.fail(x);
 if (u.n < 60 || u.inIt > 0) L.fail('bundles in the furniture: ' + u.inIt + ' of ' + u.n);
});
