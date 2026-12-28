// Blows with bat, wrench and machete: they land when the tool arrives, not with the button. Three different ones in a row, the
// others see the same swing, both hands stay on a bat, feet on the ground, and a wall throws it back.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 const r = await p.evaluate(() => {
  const {P, G, V, World: W} = rig;
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  rig.resetTruck(-190, {keep: true});
  const p = P[0],
   out = {},
   X = W.roadX(-172) + 1.5;
  let T = 1000,
   keep = null;
  const step = fire => {
   G.spawnT = G.raidT = 9999;
   for (const m of rig.M) if (m !== keep) m.s = 'off';
   rig.clearRaiders();
   p.hp = 100;
   const q = rig.none();
   if (fire) q.fire = 1;
   rig.tick(1 / 60, [q]);
   rig.pose((T += 16.7), 1 / 60);
  };
  const place = (x, z, yaw) => Object.assign(p, {mode: 'foot', seat: -1, car: null, x, z, yaw, wyaw: yaw, pitch: 0, vx: 0, vz: 0});
  for (const id of ['bat', 'wrench', 'machete']) {
   p.guns = [{id, n: 1, lv: 0}];
   p.gi = 0;
   place(X, 172, Math.PI);
   for (let i = 0; i < 200; i++) step();
   const o = (out[id] = {kinds: [], sweep: [], hand: 0, foot: 0, late: 0});
   for (let k = 0; k < 3; k++) {
    p.st = 9;
    let was = null,
     sum = 0,
     far = 0;
    for (let i = 0; i < 38; i++) {
     step(i === 0);
     if (i === 1) o.kinds.push(p.bl.k);
     const d = new V.Vector3(0, 0, -1).applyQuaternion(p.wgun.quaternion);
     if (was) sum += d.angleTo(was);
     was = d;
     if (id === 'bat' && p.bl.two > 0.97) far = Math.max(far, p.body.p[5].distanceTo(p.wgun.position.clone().addScaledVector(d, -0.1)));
     for (const f of [11, 14]) o.foot = Math.max(o.foot, Math.abs(p.body.p[f].y - W.ground(p.body.p[f].x, p.body.p[f].z) - 0.1));
    }
    o.sweep.push(+sum.toFixed(1));
    o.hand = Math.max(o.hand, +far.toFixed(2));
   }
   o.foot = +o.foot.toFixed(2);
   // somebody stands in front
   for (let i = 0; i < 120; i++) step();
   const m = (keep = rig.spawn('runner', X, 173.3));
   for (let i = 0; i < 5; i++) step();
   m.hp = 400;
   p.st = 9;
   for (let i = 0; i < 40 && m.hp > 399; i++, o.late++) {
    m.x = X;
    m.z = 173.4;
    p.gr = null;
    place(X, 172, Math.PI);
    step(i === 0);
   }
   o.hurt = Math.round(400 - m.hp);
   m.s = 'off';
   keep = null;
  }
  // against the side of the truck
  p.guns = [{id: 'bat', n: 1, lv: 0}];
  place(rig.TR.p.x + 1.95, rig.TR.p.z, Math.PI / 2);
  for (let i = 0; i < 90; i++) step();
  p.st = 9;
  let back = false;
  for (let i = 0; i < 40; i++) {
   step(i === 0);
   back ||= p.bl.back;
  }
  out.back = back;
  // a kick: first the knee, then the boot
  place(X, 172, Math.PI);
  p.guns = [{id: 'sawn', n: 2, lv: 0}];
  for (let i = 0; i < 90; i++) step();
  Object.assign(p, {kc: 0.42, kr: 1, kh: false});
  const reach = [],
   bent = [];
  for (let i = 0; i < 24; i++) {
   step();
   const b = p.body.p;
   reach.push(b[14].z - b[12].z);
   bent.push(b[13].clone().sub(b[12]).angleTo(b[14].clone().sub(b[13])));
  }
  out.kick = [Math.max(...bent.slice(0, 8)), Math.max(...reach), bent[reach.indexOf(Math.max(...reach))]].map(v => +v.toFixed(2));
  return out;
 });
 console.log(JSON.stringify(r));
 for (const id of ['bat', 'wrench', 'machete']) {
  const o = r[id];
  if (o.kinds.join() !== '0,1,2') L.fail(id + ': not three different blows in a row: ' + o.kinds);
  if (Math.min(...o.sweep) < 3) L.fail(id + ': the others do not see it swing: ' + o.sweep);
  if (o.late < 9 || o.late > 20) L.fail(id + ': the blow lands after ' + o.late + ' pictures');
  if (o.hurt < 30) L.fail(id + ' does not hurt: ' + o.hurt);
  if (o.foot > 0.12) L.fail(id + ': a foot is off the ground by ' + o.foot);
 }
 if (r.bat.hand > 0.13) L.fail('the left hand lets go of the bat: ' + r.bat.hand);
 if (r.kick[0] < 1 || r.kick[1] < 0.6 || r.kick[2] > 0.5) L.fail('the kick is a stiff leg: ' + r.kick);
 if (!r.back) L.fail('a wall does not stop the bat');
});
