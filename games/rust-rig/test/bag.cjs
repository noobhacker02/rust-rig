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
  const {P, G, M, bag} = rig,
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
  bag.bullets = 4;
  step(5, {});
  step(150, {});
  out.load = [q.guns[0].n, bag.bullets];
  // the last bandage helps one of two
  bag.bandage = 1;
  bag.food = bag.medkit = 0;
  P.forEach(o => (o.hp = 20));
  for (const o of P) rig.heal(o, 'bandage');
  step(200, {});
  out.heal = [bag.bandage, ...P.map(o => Math.round(o.hp) > 40)];
  return out;
 });
 console.log(JSON.stringify(r));
 if (r.held !== 1 || !r.open) L.fail('holding the button opens and closes the page: ' + r.held);
 if (r.again !== 1 || !r.shut) L.fail('the button does not close it once: ' + r.again);
 if (r.load.join() !== '4,0') L.fail('four bullets become ' + r.load);
 if (r.heal[0] !== 0 || r.heal[1] === r.heal[2]) L.fail('one bandage for two: ' + r.heal);
});
