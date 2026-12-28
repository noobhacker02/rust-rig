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
});
