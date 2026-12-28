// What somebody has but does not hold hangs on the body: every gun once, in the hand or on the back, thigh or bag, never both.
// Pictures: test/out/racks*.png
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 640, 400);
 const r = await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1', 'p2', 'p3']);
  rig.start(0);
  const {P, G, M} = rig,
   bad = new Set(),
   all = Object.keys(rig.WPN).filter(k => !rig.WPN[k].mnt);
  let T = 1000;
  const step = (n, f = () => ({}), look = true) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    for (const m of M) m.s = 'off';
    rig.tick(
     1 / 60,
     P.map((q, j) => Object.assign(rig.none(), f(j)))
    );
    rig.pose((T += 16.7), 1 / 60);
    if (look)
     for (const q of P) {
      const on = Object.entries(q.racks).filter(e => e[1].visible).length,
       hand = q.wgun.visible ? 1 : 0;
      if (on + hand !== q.guns.length)
       bad.add(q.mode + (q.scan ? ' scan' : '') + (q.carry ? ' carry' : '') + ': has ' + q.guns.length + ', hand ' + hand + ', body ' + on);
      // not the same gun twice
      if (hand && Object.entries(q.racks).some(e => e[1].visible && e[0].startsWith(q.gid) && q.guns.filter(g => g.id === q.gid).length < 2))
       bad.add(q.gid + ' in the hand and on the body');
     }
   }
  };
  const stand = () =>
   P.forEach((q, i) =>
    Object.assign(q, {mode: 'foot', seat: -1, x: rig.roadX(-150) + (i - 1.5) * 2, z: 150, yaw: 0, scan: false, carry: null, hp: 100, safe: 9})
   );
  // every gun there is, on every one of the four
  for (let k = 0; k < all.length; k += 2) {
   P.forEach((q, i) => {
    const long = all.filter(id => rig.WPN[id].two && id !== 'sawn' && !rig.WPN[id].melee),
     short = all.filter(id => !long.includes(id) && !rig.WPN[id].melee),
     tool = all.filter(id => rig.WPN[id].melee);
    q.guns = [long[(k + i) % long.length], long[(k + i + 1) % long.length], short[(k + i) % short.length], tool[(k + i) % tool.length]].map(id => ({
     id,
     n: 5,
     lv: 0
    }));
    q.gi = k % 4;
   });
   stand();
   step(20);
   P.forEach(q => (q.scan = true));
   step(6);
   P.forEach(q => (q.scan = false));
   for (let j = 0; j < 4; j++) step(24, () => (j < 4 ? {next: j % 2 === 0} : {}));
  }
  // other clothes: they hang on the new body, and outside of what it wears
  for (let c = 0; c < 4; c++) {
   P[0].guns = ['pistol', 'nailer', 'rifle', 'bat'].map(id => ({id, n: 5, lv: 0}));
   P[0].gi = 3;
   rig.dress(P[0], {...P[0].wear, c});
   step(40);
   for (const [k, g] of Object.entries(P[0].racks)) if (g.visible && g.parent !== P[0].body.mesh) bad.add(k + ' hangs on the old clothes');
   if (Object.values(P[0].racks).filter(g => g.visible).length !== 3) bad.add('clothes ' + c + ': not all guns are there');
  }
  // back in clothes worn before: the same holsters, nothing new is made
  const made = Object.keys(P[0].racks).length;
  for (let k = 0; k < 8; k++) {
   rig.dress(P[0], {...P[0].wear, c: k % 4});
   step(3);
  }
  if (Object.keys(P[0].racks).length !== made) bad.add('changing clothes makes more and more holsters');
  // the others stay where they are when one of them comes into the hand
  P[0].guns = ['rifle', 'pistol', 'shotgun', 'revolver', 'bat'].map(id => ({id, n: 5, lv: 0}));
  P[0].gi = 0;
  P[0].last = P[0].swL = null;
  step(30);
  const seen = {},
   order = [];
  for (let j = 0; j < 9; j++) {
   for (const [k, g] of Object.entries(P[0].racks)) if (g.visible) (seen[k.replace(/\d.*/, '')] ??= new Set()).add(k);
   order.push(P[0].gid);
   // twice at once goes two back, once after a while goes to the one before
   const twice = j % 3 === 2;
   step(2, i => (i ? {} : {next: true}));
   step(3);
   if (twice) step(2, i => (i ? {} : {next: true}));
   step(80);
  }
  for (const k in seen) if (seen[k].size > 1) bad.add(k + ' hangs in ' + seen[k].size + ' places');
  if (order.slice(0, 3).join() !== 'rifle,pistol,rifle' || new Set(order).size < 3) bad.add('changing guns goes ' + order);
  // on a seat nothing sticks through the seat
  Object.assign(P[0], {mode: 'seat', seat: 0});
  Object.assign(P[1], {mode: 'seat', seat: 1});
  step(5, undefined, false);
  const seat = P.slice(0, 2).map(q => Object.values(q.racks).filter(g => g.visible).length);
  stand();
  step(5);
  // nothing piles up
  const n = P.map(q => Object.keys(q.racks).length);
  step(120, () => ({next: Math.floor(T / 100) % 2 === 0}));
  return {bad: [...bad].slice(0, 9), order: order.join(' '), seat, n, more: P.map((q, i) => Object.keys(q.racks).length - n[i])};
 });
 console.log(JSON.stringify(r));
 for (const t of r.bad) L.fail(t);
 if (r.seat.some(Boolean)) L.fail('guns on the back of somebody on a front seat');
 if (r.more.some(k => k > 4)) L.fail('things on the body pile up: ' + r.more);
 await p.evaluate(() => {
  document.getElementById('menu').hidden = true;
  const c = rig.filmCam,
   z = 150,
   x = rig.roadX(-150),
   y = rig.ground(x, z);
  c.fov = 40;
  c.position.set(x + 2, y + 1.8, z + 6);
  c.lookAt(x, y + 1, z);
  c.updateMatrixWorld(true);
  rig.G.mode = 'intro';
  for (let i = 0; i < 3; i++) rig.render(5000 + i, 1 / 600);
 });
 await p.screenshot({path: L.OUT ? L.OUT + '/racks.png' : 'test/out/racks.png'});
});
