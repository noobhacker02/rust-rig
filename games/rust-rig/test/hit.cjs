// Being hit: heads swing away from the blow and come back, a runner hit in the leg stumbles on instead of freezing.
const L = require('./lib.cjs');
L.run(async b => {
 const p = await L.page(b, 640, 360, 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR} = rig,
   out = [];
  rig.join(['p0', 'p1']);
  rig.start(0);
  const q = P[0],
   w = P[1];
  let t = 1000,
   m = null;
  const step = () => {
   G.spawnT = G.raidT = G.hunt.t = 9999;
   for (const o of M) if (o !== m) o.s = 'off';
   rig.clearRaiders();
   q.hp = w.hp = 100;
   rig.pose((t += 16.7), 1 / 60);
   rig.tick(
    1 / 60,
    P.map(() => rig.none())
   );
  };
  const say = (n, ok, v) => out.push([n, !!ok, v]);
  const v = TR.toWorld(q.cam.position.clone().set(0, 0, -9), q.cam.position.clone());
  for (const z of [q, w]) {
   z.mode = 'foot';
   z.seat = -1;
  }
  const f = [-Math.sin(TR.yaw), -Math.cos(TR.yaw)];
  q.x = v.x;
  q.z = v.z;
  q.yaw = TR.yaw;
  w.x = q.x - f[1] * 3;
  w.z = q.z + f[0] * 3;
  // blows from four sides
  for (let k = 0; k < 4; k++) {
   for (let i = 0; i < 70; i++) step();
   const a = (k * Math.PI) / 2,
    dx = Math.sin(a),
    dz = Math.cos(a),
    B = q.body.p,
    at = () => (B[2].x - (B[11].x + B[14].x) / 2) * dx + (B[2].z - (B[11].z + B[14].z) / 2) * dz,
    h0 = at(),
    c0 = q.cam.position.clone();
   q.safe = 0;
   rig.hurt(q, 14, 0, {x: q.x - dx, z: q.z - dz});
   let far = 0,
    eye = 0;
   for (let i = 0; i < 20; i++) {
    step();
    far = Math.max(far, at() - h0);
    eye = Math.max(eye, (q.cam.position.x - c0.x) * dx + (q.cam.position.z - c0.z) * dz);
   }
   for (let i = 0; i < 60; i++) step();
   const back = Math.abs(at() - h0);
   say(
    'blow ' + k + ': the head goes away from it and comes back',
    far > 0.1 && far < 0.7 && eye > 0.02 && eye < 0.2 && back < 0.08,
    [far, eye, back].map(x => +x.toFixed(2)).join(' ')
   );
  }
  // the leg goes from under a runner
  for (const [at, n] of [
   [13, 'leg'],
   [1, 'chest']
  ]) {
   m = rig.spawn('runner', q.x + f[0] * 14, q.z + f[1] * 14, 0, 'hunt');
   rig.bindM(m);
   let i = 0;
   while (m.spd < 2.4 && i++ < 200) step();
   const hp = m.hp,
    x = m.x,
    z = m.z;
   rig.hurtM(m, 3, f[0] * 0.5, f[1] * 0.5, false, 1, at);
   let low = 9;
   const h0 = m.b.p[2].y - rig.ground(m.x, m.z);
   for (let k = 0; k < 24; k++) {
    step();
    low = Math.min(low, m.b.p[2].y - rig.ground(m.x, m.z));
   }
   const went = Math.hypot(m.x - x, m.z - z);
   if (n === 'leg')
    say(
     'hit in the leg: stumbles, head down, keeps going',
     m.s === 'hunt' && m.trip > 0 && h0 - low > 0.15 && went > 0.25,
     [h0 - low, went].map(k => k.toFixed(2)).join(' ')
    );
   else say('hit in the chest: no stumble, stops for a moment', !(m.trip > 0) && went < 0.5, went.toFixed(2));
   say('damage is what it was', Math.abs(hp - m.hp - 3) < 0.01, hp - m.hp);
   m.s = 'off';
  }
  // a real shot at somebody who stands still
  for (const id of ['shotgun', 'pistol']) {
   m = rig.spawn('runner', q.x + f[0] * 4, q.z + f[1] * 4, 0, 'hunt');
   rig.bindM(m);
   m.wait = 99;
   q.guns = [{id, n: 5, lv: 0}];
   q.gi = 0;
   q.cd = 0;
   q.pitch = -0.08;
   for (let i = 0; i < 40; i++) step();
   const hp = m.hp;
   for (let i = 0; i < 40; i++) {
    const a = rig.none();
    a.fire = i > 5 && i % 12 < 5;
    rig.pose((t += 16.7), 1 / 60);
    rig.tick(
     1 / 60,
     P.map((_, k) => (k ? rig.none() : a))
    );
   }
   say('a shot with the ' + id + ' hits', m.hp < hp, hp + ' > ' + m.hp.toFixed(0));
   m.s = 'off';
  }
  return out;
 });
 for (const [n, ok, v] of r) {
  console.log((ok ? 'ok   ' : 'BAD  ') + n + '  ' + (v ?? ''));
  if (!ok) L.fail(n + ' ' + v);
 }
});
