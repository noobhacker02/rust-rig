// Handing something to a friend: it goes over once, is in one pair of hands only, and can be put down afterwards.
const L = require('./lib.cjs');
L.run(async b => {
 const p = await L.page(b, 640, 360, 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR} = rig;
  rig.join(['p0', 'p1']);
  rig.start(0);
  const [q, w] = P,
   out = [];
  let t = 1000;
  const step = (use, alt) => {
   G.spawnT = G.raidT = 9999;
   for (const o of M) o.s = 'off';
   rig.clearRaiders();
   const a = rig.none(),
    c = rig.none();
   a.use = !!use;
   c.alt = !!alt;
   rig.pose((t += 16.7), 1 / 60);
   rig.tick(
    1 / 60,
    P.map((_, i) => (i === 0 ? a : i === 1 ? c : rig.none()))
   );
  };
  const place = far => {
   const v = TR.toWorld(q.cam.position.clone().set(-6, 0, 2), q.cam.position.clone());
   for (const z of [q, w]) {
    z.mode = 'foot';
    z.seat = -1;
   }
   q.x = v.x;
   q.z = v.z;
   q.yaw = 0.4;
   w.x = q.x - Math.sin(0.4) * far;
   w.z = q.z - Math.cos(0.4) * far;
   w.yaw = 0.4 + Math.PI;
   q.pitch = w.pitch = -0.2;
  };
  const can = rig.items.find(i => i.k === 'can' && !i.gone);
  const take = () => {
   w.carry = null;
   can.by = q;
   q.carry = can;
  };
  const say = (n, ok) => out.push([n, !!ok]);
  place(3.4);
  take();
  for (let i = 0; i < 30; i++) step();
  say('nobody in reach: no offer', !/hand it over/.test(q.ms));
  place(1.5);
  for (let i = 0; i < 30; i++) step();
  say('offer', /hand it over/.test(q.ms));
  for (let i = 0; i < 50; i++) step(true);
  say('it changed hands, once, though the button stayed down', !q.carry && w.carry === can && can.by === w);
  step();
  step(false, true);
  for (let i = 0; i < 60; i++) step();
  say('put down', !w.carry && !can.by && !can.gone);
  place(1.5);
  take();
  const other = rig.items.find(i => i !== can && !i.gone && !i.by && i.g);
  say('there is a second thing', other);
  other.by = w;
  w.carry = other;
  for (let i = 0; i < 10; i++) step();
  say('hands full: no offer', w.carry === other && q.carry === can && !/hand it over/.test(q.ms));
  other.by = w.carry = null;
  for (let i = 0; i < 10; i++) step();
  say('hands free again: offer', /hand it over/.test(q.ms));
  return out;
 });
 for (const [n, ok] of r) {
  console.log((ok ? 'ok   ' : 'BAD  ') + n);
  if (!ok) L.fail(n);
 }
});
