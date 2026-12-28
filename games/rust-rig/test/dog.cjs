// The dog: begs, eats, is petted with both hands, sits and lies down, leaps into the truck and out again. No limb may jump or go into the ground.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 480, 300, 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR, DOG: g} = rig,
   out = [],
   say = (n, ok, x) => out.push([n, !!ok, x]);
  let t = 1000,
   last = null,
   worst = [0, ''],
   deep = [0, ''],
   what = '';
  const lost = [];
  const step = (n, use, until) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const m of M) m.s = 'off';
    rig.clearRaiders();
    P[0].hp = 100;
    const a = rig.none();
    a.use = !!use;
    rig.tick(
     1 / 60,
     P.map((_, k) => (k ? rig.none() : a))
    );
    rig.pose((t += 16.7), 1 / 60);
    const J = rig.dogBody().p.map(q => q.clone());
    // a joint that is nowhere passes every comparison below
    if (J.some(q => !Number.isFinite(q.x + q.y + q.z))) lost.push(what + ' ' + g.s);
    if (last)
     J.forEach((q, k) => {
      // against the hips, so that running does not count
      const e = q.clone().sub(J[0]).sub(last[k].clone().sub(last[0])).length() - (g.spd / 60) * 1.6 - (k === 18 ? 0.06 : 0);
      if (e > worst[0]) worst = [e, what + ' joint ' + k + ' ' + g.s];
     });
    last = J;
    if (g.y === undefined)
     for (const k of [5, 8, 15, 16]) {
      const e = rig.ground(J[k].x, J[k].z) - J[k].y;
      if (e > deep[0]) deep = [e, what + ' joint ' + k];
     }
    if (until?.()) return i;
   }
   return -1;
  };
  rig.join(['p0']);
  rig.start(0);
  rig.resetTruck(60, {keep: true});
  const q = P[0],
   put = (x, z) => {
    const v = TR.toWorld(TR.p.clone().set(x, 0, z), TR.p.clone());
    return v;
   };
  q.mode = 'foot';
  q.seat = -1;
  let v = put(-9, 0);
  Object.assign(q, {x: v.x, z: v.z, yaw: 0, pitch: -0.5});
  Object.assign(g, {
   on: true,
   own: false,
   s: 'wait',
   seen: 1,
   x: q.x,
   z: q.z - 1.4,
   yaw: Math.PI,
   spd: 0,
   j: null,
   look: 0,
   y: undefined,
   pet: 0,
   ft: 99,
   al: 99
  });
  const hips = () => rig.dogBody().p[0].y - rig.ground(g.x, g.z);
  step(90);
  last = null;
  worst = [0, ''];
  what = 'begging';
  step(30);
  say('it begs sitting', hips() < 0.35, hips());
  rig.give(P[0], 'food', 1);
  what = 'eating';
  step(2, true);
  say('it takes the tin', g.own && rig.all('food') === 0 && g.eat > 0);
  step(70);
  const nose = rig.dogBody().p[19];
  say('nose down to eat', nose.y - rig.ground(nose.x, nose.z) < 0.3, nose.y - rig.ground(nose.x, nose.z));
  what = 'petting after food';
  step(150);
  const hand = () => {
   const e = q.dh[1].matrix.elements,
    h = rig.dogBody().p[2];
   return q.dh[1].visible ? Math.hypot(e[12] - h.x, e[13] - h.y, e[14] - h.z) : 9;
  };
  say('a hand on its head', hand() < 0.3, hand());
  step(200);
  say('and off again', q.H.work === null && g.pet === 0);
  what = 'petting';
  step(2, true);
  step(60);
  say('petted with the button', hand() < 0.3, [hand(), q.ms]);
  step(150);
  what = 'nothing to do';
  step(240);
  say('sits down when nothing happens', hips() < 0.35, hips());
  step(900);
  say('lies down after a while', hips() < 0.28 && g.lie === 1, [hips(), g.lie]);
  what = 'getting up and running';
  v = put(-9, 14);
  Object.assign(q, {x: v.x, z: v.z});
  step(200);
  say('comes along', Math.hypot(q.x - g.x, q.z - g.z) < 4, Math.hypot(q.x - g.x, q.z - g.z));
  // everybody gets in
  Object.assign(q, {mode: 'seat', seat: 0});
  what = 'leaping in';
  const n = step(1200, false, () => g.s === 'ride' && !g.j);
  step(30);
  const l = TR.toLocal(TR.p.clone().set(g.x, g.y, g.z), TR.p.clone());
  say('it is on the boards in the back', n >= 0 && Math.abs(l.y - 1.47) < 0.03 && Math.abs(l.x) < 0.3, [n, l.x, l.y, l.z]);
  const paws = [5, 8, 15, 16].map(k => TR.toLocal(rig.dogBody().p[k], TR.p.clone()));
  say(
   'its paws are on them, not in them',
   paws.every(a => a.y > 1.46 && a.z > 1.2 && a.z < 2.75),
   paws.map(a => [a.y, a.z])
  );
  v = put(-3.4, 2);
  Object.assign(q, {mode: 'foot', seat: -1, x: v.x, z: v.z});
  what = 'leaping out';
  const m = step(400, false, () => g.s === 'follow' && !g.j);
  step(60);
  say('out again', m >= 0 && g.y === undefined, m);
  // 7 rad/s is the fastest turn: that takes the snout 12 cm in a picture
  say('no limb jumps', worst[0] < 0.125, worst);
  say('no paw in the ground', deep[0] < 0.06, deep);
  say('no joint is ever lost', !lost.length, lost.slice(0, 4));
  return out;
 });
 for (const [n, ok, x] of r) console.log((ok ? 'ok   ' : 'BAD  ') + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
 const bad = r.filter(q => !q[1]);
 if (bad.length) throw Error(bad.map(q => q[0]).join(', '));
});
