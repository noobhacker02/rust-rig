// Two people in front, one of them bitten. The bitten one has to see the lie, the friend beside them must not.
// Counts the pixels of the finished picture that change when the figure is taken away.
// Picture: test/out/cablies.png (driver bitten)
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 960, 540);
 const r = await p.evaluate(() => {
  const {P, G, M, V} = rig,
   none = () => [rig.none(), rig.none()],
   out = {};
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  rig.join(['p0', 'p1']);
  rig.start(0);
  G.spawnT = G.raidT = 9999;
  G.hunt.ph = 'calm';
  G.hunt.t = 9999;
  const step = n => {
   for (let i = 0; i < n; i++) {
    P[0].calm = P[1].calm = 99;
    rig.pose(G.t * 1000, 1 / 60);
    rig.tick(1 / 60, none());
   }
   rig.settle();
  };
  const cv = document.querySelector('canvas'),
   c2 = Object.assign(document.createElement('canvas'), {width: 640, height: 360}).getContext('2d', {willReadFrequently: true}),
   shot = ms => {
    rig.render(ms, 0);
    c2.drawImage(cv, 0, 0, 640, 360);
    return c2.getImageData(0, 0, 640, 360).data;
   };
  /** how much of a player's picture really changes when the figure is taken out of the world, in percent. Counts pixels, so a figure inside the engine does not count */
  const sees = (i, b) => {
   const ps = rig.vis.find(g => g.includes(P[i])),
    r = ps[0].rect,
    ms = G.t * 1000,
    mask = b.mesh.layers.mask;
   shot(ms);
   const a = shot(ms);
   b.mesh.layers.mask = 0;
   const c = shot(ms);
   b.mesh.layers.mask = mask;
   let n = 0,
    all = 0;
   for (let y = Math.ceil(r.y * 360); y < (r.y + r.h) * 360 - 1; y++)
    for (let x = Math.ceil(r.x * 640); x < (r.x + r.w) * 640 - 1; x++) {
     const k = (y * 640 + x) * 4;
     all++;
     if (Math.abs(a[k] - c[k]) + Math.abs(a[k + 1] - c[k + 1]) + Math.abs(a[k + 2] - c[k + 2]) > 30) n++;
    }
   return (n / all) * 100;
  };
  step(20);
  out.together = rig.vis.length;
  for (const i of [0, 1]) {
   P[i].bite = 0.4;
   P[i].wf = 2.6;
   step(80);
   out['bitten' + i] = {views: rig.vis.length, self: sees(i, P[i].wrong), friend: sees(1 - i, P[i].wrong)};
   P[i].bite = P[i].wf = 0;
   P[i].wrong.show(false);
   step(4);
  }
  out.cured = rig.vis.length;
  // a friend who looked wrong for a while is a friend again afterwards, also for somebody who hides
  P[0].bite = 0.4;
  P[0].wr = 0.4;
  step(6);
  out.wrong = P[0].wrong.mesh.visible && !(P[0].cam.layers.mask & (1 << 6));
  P[0].hid = 0.5;
  step(40);
  out.right = !P[0].wrong.mesh.visible && !!(P[0].cam.layers.mask & (1 << 6));
  // cured in the middle of it: the friend is there at once
  P[0].wr = 5;
  step(6);
  rig.give(null, 'antidote', 1);
  rig.heal(P[0], 'antidote');
  step(150);
  out.cure = [P[0].bite, P[0].wrong.mesh.visible, !!(P[0].cam.layers.mask & (1 << 6))].join();
  // alone in the truck, the first lie after a bite: it has to be seen
  P[1].on = false;
  P[0].bite = 0.4;
  P[0].lie1 = true;
  rig.scare(P[0]);
  step(80);
  out.alone = sees(0, P[0].wrong);
  P[0].wf = 0;
  P[0].wrong.show(false);
  P[1].on = true;
  P[0].bite = 0;
  // the first real grab of a trip leaves a bite, also when it is shaken off. The second one does not
  const grab = (k = 'match') => {
   const q = P[0],
    m = rig.spawn('runner', q.x + 1, q.z - 1, 0, 'hunt', {});
   step(1); // it gets its body
   q.mode = 'foot';
   q.gr = null;
   q.mv = null;
   q.y = rig.ground(q.x, q.z);
   if (!rig.grab(q, m, k)) throw Error('no grab: ' + [q.on, !!m.b, q.mode, q.y]);
   q.gr.n = 1;
   step(2);
   m.s = 'off';
   const was = q.bite;
   q.bite = 0;
   return was;
  };
  P[0].mode = 'foot';
  P[0].seat = -1;
  P[0].x = rig.roadX(300) + 2;
  P[0].z = -300;
  step(5);
  P[0].safe = P[0].gcd = 0;
  out.still = grab('still');
  P[0].safe = P[0].gcd = 0;
  out.first = grab();
  P[0].safe = P[0].gcd = 0;
  out.second = grab();
  P[0].mode = 'seat';
  P[0].seat = 0;
  P[0].bite = 0.4;
  P[0].wf = 2.6;
  step(80);
  for (let i = 0; i < 3; i++) rig.render(G.t * 1000 + i * 17, 1 / 60);
  return out;
 });
 await p.screenshot({path: L.OUT + 'cablies.png'});
 console.log(JSON.stringify(r));
 if (r.together !== 1) L.fail('two well people in front should share one picture, but there are ' + r.together);
 for (const i of [0, 1]) {
  const q = r['bitten' + i];
  if (q.self < 4) L.fail(`player ${i + 1} is bitten but does not see the lie: ${q.self.toFixed(1)}% of the picture`);
  if (q.friend > 0.3) L.fail(`player ${i + 1} is bitten, and the friend sees the lie too: ${q.friend.toFixed(1)}%`);
 }
 if (!r.wrong) L.fail('the friend never looked wrong');
 if (!r.right) L.fail('the friend stays invisible after the lie');
 if (r.cured !== 1) L.fail('cured, but the picture stays torn');
 if (r.cure !== '0,false,true') L.fail('cured during a lie, and the friend is not back: ' + r.cure);
 if (r.alone < 4) L.fail('alone in the truck, and the first lie cannot be seen: ' + r.alone);
 if (r.still) L.fail('held still for the watcher, and was bitten all the same');
 if (!r.first) L.fail('the first grab of the trip left no bite');
 if (r.second) L.fail('a grab that was shaken off should bite only once');
});
