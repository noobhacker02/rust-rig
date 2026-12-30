// What a stranger broke in the open desert on 30 Dec, and what must never come back:
// where the land gets narrow nobody is thrown to the side or up onto a table mountain, from up there one gets down again,
// and what belongs to the road (gates, first fright, raiders) leaves whoever is far out in peace.
//   node test/rim.cjs        about a minute
const L = require('./lib.cjs');
L.run(async b => {
 if (!process.env.NB) L.build();
 const p = await L.page(b, 480, 270, 5);
 const r = await p.evaluate(() => {
  const {P, G, TR, World: W} = rig,
   out = {},
   none = () => P.map(() => rig.none()),
   quiet = () => {
    G.spawnT = G.hunt.t = 9999;
    for (const m of rig.M) m.s = 'off';
    P[0].hp = 100;
    P[0].safe = 3;
    TR.fuel = 50;
   },
   walk = (x, s, yaw) => Object.assign(P[0], {mode: 'foot', seat: -1, car: null, x, z: -s, yaw, wyaw: yaw, pitch: 0, vx: 0, vz: 0, y: undefined});
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  // north and south, where the land gets narrow: the longest way in one step, and where one ends
  out.lanes = [];
  rig.resetTruck(-60, {keep: true});
  for (const [s, e] of [
   [252, 1],
   [-340, -1]
  ])
   for (const x of [-290, -210, -120, 130, 170, 210, 250, 290]) {
    walk(x, s, e > 0 ? 0 : Math.PI);
    let far = 0,
     top = -99;
    for (let i = 0; i < 60 * 22; i++) {
     G.raidT = 9999;
     quiet();
     const q = none(),
      a = P[0].x,
      c = P[0].z;
     q[0].my = 1;
     q[0].run = 1;
     rig.tick(1 / 60, q);
     if (i > 3) far = Math.max(far, Math.hypot(P[0].x - a, P[0].z - c));
     top = Math.max(top, W.ground(P[0].x, P[0].z));
    }
    out.lanes.push([x, s, +far.toFixed(2), +top.toFixed(1), Math.round(P[0].x), Math.round(-P[0].z)]);
   }
  // whoever is up on a table mountain all the same: down again within half a minute
  out.down = [];
  for (const [x, s] of [
   [122, 298],
   [128, 62],
   [-262, 136]
  ]) {
   walk(x, s, 0.7);
   const top = W.ground(x, -s);
   let t = 0;
   for (; t < 60 * 30; t++) {
    G.raidT = 9999;
    quiet();
    const q = none();
    q[0].my = 1;
    rig.tick(1 / 60, q);
    if (W.ground(P[0].x, P[0].z) < top - 14) break;
   }
   out.down.push([+(top - W.ground(P[0].x, P[0].z)).toFixed(1), +(t / 60).toFixed(1)]);
  }
  // the truck stands at the ship, then at the metre of the first fright, always 160 m and more beside the road
  const said = [],
   sit = (x, s, n) => {
    rig.resetTruck(s, {keep: true, at: {x, z: -s, yaw: 0}});
    Object.assign(P[0], {mode: 'seat', seat: 0, car: null});
    for (let i = 0; i < 60 * n; i++) {
     quiet();
     rig.tick(1 / 60, none());
     if (G.msgT > 0 && said.at(-1) !== G.msg) said.push(G.msg);
    }
   };
  G.raidT = 1;
  sit(-167, 22, 5);
  out.gates = {said: said.slice(), used: rig.GT ? rig.GT.in : null};
  out.raid = rig.CARS.some(c => c.who.some(w => w?.t === 'raider'));
  sit(170, 200, 3);
  out.man = !!G.cue.man;
  // the whole way north, 230 m beside the road: nobody speaks of what is on the road, and the crate comes down out there
  const all = [];
  let crate = null;
  rig.start(0);
  for (let s = -330; s < 236; s += 14) {
   const x = W.roadX(s) + 230;
   if (W.ground(x, -s) > 12) continue;
   rig.resetTruck(s, {keep: true, at: {x, z: -s, yaw: 0}});
   Object.assign(P[0], {mode: 'seat', seat: 0, car: null});
   TR.on = true;
   for (let i = 0; i < 24; i++) {
    P[0].hp = 100;
    P[0].safe = 3;
    TR.v.z = -9;
    rig.tick(1 / 60, none());
    if (G.msgT > 0 && all.at(-1) !== G.msg) all.push(G.msg);
    if (!crate && rig.DROP?.s === 'fall') crate = Math.round(Math.hypot(rig.DROP.x - TR.p.x, rig.DROP.z - TR.p.z));
   }
  }
  out.far = {all, crate};
  // back on the road they come (not at the road block of s -120: there they talk first)
  sit(W.roadX(-270), -270, 1);
  G.raidT = 0.2;
  G.beat.on = false;
  sit(W.roadX(-270), -270, 4);
  out.raidRoad = rig.CARS.some(c => c.who.some(w => w?.t === 'raider'));
  return out;
 });
 console.log(JSON.stringify(r));
 const wild = r.lanes.filter(l => l[2] > 0.35),
  high = r.lanes.filter(l => l[3] > 17);
 if (wild.length) L.fail('where the land gets narrow somebody is thrown: ' + JSON.stringify(wild));
 if (high.length) L.fail('somebody walks up onto a table mountain: ' + JSON.stringify(high));
 if (r.down.some(d => d[0] < 14)) L.fail('no way down from a table mountain ' + JSON.stringify(r.down));
 if (r.gates.said.some(t => /crates|asleep|gates/.test(t))) L.fail('at the ship somebody talks about the gates: ' + JSON.stringify(r.gates.said));
 if (r.far.all.some(t => /lantern by the road|is on the road|crates|asleep/.test(t)))
  L.fail('230 m beside the road somebody speaks of the road: ' + JSON.stringify(r.far.all));
 if (!(r.far.crate < 130)) L.fail(`the crate for a truck in the open land comes down ${r.far.crate} m away`);
 if (r.raid) L.fail('raiders come for a truck that is far out in the desert');
 if (r.man) L.fail('the first fright is used up far beside the road');
 if (!r.raidRoad) L.fail('on the road no raiders come any more');
});
