// The desert: the truck drives a cactus flat, people walk round it, a new trip puts it up again, tumbleweed rolls over the road.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 const r = await p.evaluate(() => {
  const {P, G, TR, World: W} = rig,
   D = rig.desertAt(),
   none = () => P.map(() => rig.none()),
   quiet = () => {
    G.spawnT = G.raidT = 9999;
    for (const m of rig.M) m.s = 'off';
    rig.clearRaiders();
    P[0].hp = 100;
    P[0].safe = 3;
   },
   high = o => {
    const m = new rig.V.Matrix4();
    o.inst.getMatrixAt(o.id, m);
    return new rig.V.Vector3().setFromMatrixColumn(m, 1).length() / o.k;
   };
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  const out = {count: Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v.length]))};
  // on the road, inside the yard or where a car has to pass there is nothing solid
  out.road = Object.values(D)
   .flat()
   .filter(o => o.s !== undefined && Math.abs(o.x - W.roadX(o.s)) < W.roadHW(o.s) + 1).length;
  // over it with the truck
  const o = D.pear.find(o => o.s > -200 && o.s < 0 && !W.collide({x: o.x, z: -o.s}, 3));
  rig.resetTruck(o.s - 7, {keep: true});
  TR.p.x = o.x;
  TR.on = true;
  TR.fuel = 50;
  P[0].mode = 'seat';
  P[0].seat = 0;
  for (let i = 0; i < 300 && !o.flat; i++) {
   quiet();
   const q = none();
   q[0].gas = TR.spd < 7 ? 1 : 0;
   q[0].mx = Math.max(-1, Math.min(1, -(Math.atan2(-(o.x - TR.p.x), -(-o.s - TR.p.z)) - TR.yaw) * 2));
   rig.tick(1 / 60, q);
  }
  out.crushed = [!!o.flat, +high(o).toFixed(2)];
  // on foot, straight at one
  const c = D.barrel.find(e => e !== o && !e.flat && e.k > 1 && !W.collide({x: e.x, z: -e.s}, 2.5));
  rig.resetTruck(c.s - 12, {keep: true});
  P[0].mode = 'foot';
  P[0].seat = -1;
  P[0].x = c.x;
  P[0].z = -c.s + 2;
  P[0].y = undefined;
  let near = 9;
  for (let i = 0; i < 200; i++) {
   quiet();
   P[0].yaw = P[0].wyaw = 0;
   const q = none();
   q[0].my = 1;
   rig.tick(1 / 60, q);
   near = Math.min(near, Math.hypot(P[0].x - c.x, P[0].z + c.s));
  }
  out.walk = [+near.toFixed(2), +(-P[0].z - c.s).toFixed(1)];
  // the wind
  let cross = 0,
   was = [];
  rig.resetTruck(-300, {keep: true});
  for (let i = 0; i < 60 * 40; i++) {
   quiet();
   rig.tick(1 / 60, none());
   D.roll.forEach((e, k) => {
    const x = e.on ? e.x - W.roadX(-e.z) : null;
    if (x !== null && was[k] < 0 && x >= 0) cross++;
    was[k] = x;
    if (e.on && !(Math.abs(e.y - W.ground(e.x, e.z)) < 6)) out.lost = [e.x, e.y, e.z];
   });
  }
  out.cross = cross;
  rig.start(0);
  out.again = [!!o.flat, +high(o).toFixed(2), D.roll.some(e => e.on)];
  return out;
 });
 console.log(JSON.stringify(r));
 if (r.road) L.fail(r.road + ' things of the desert stand on the road');
 if (!r.crushed[0] || r.crushed[1] > 0.3) L.fail('the truck does not flatten a cactus: ' + r.crushed);
 if (r.walk[0] < 0.3 || r.walk[0] > 1) L.fail('somebody walks through a cactus: ' + r.walk);
 if (!r.cross || r.lost) L.fail('tumbleweed over the road: ' + r.cross + ' ' + r.lost);
 if (r.again[0] || r.again[1] < 0.9 || r.again[2]) L.fail('a new trip does not put it back: ' + r.again);
});
