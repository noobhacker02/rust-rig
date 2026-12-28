// Bitten people see things that are not there. Forces many of them on two players and checks that every kind turns up,
// that a player who was not bitten never gets one, that nobody is hurt by something that is not real,
// and that the radiation meter never lies: with nothing real around it stays low, however many things are seen.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, +(process.argv[2] || 1));
 const r = await p.evaluate(async () => {
  const {P, G, M, TR} = rig,
   seen = {bitten: {}, well: {}},
   none = () => [rig.none(), rig.none()];
  rig.join(['p0', 'p1']);
  rig.start(1);
  G.spawnT = G.raidT = 9999;
  G.hunt.ph = 'calm';
  G.hunt.t = 9999;
  const place = seat => {
   P.slice(0, 2).forEach((q, i) => {
    q.mode = seat ? 'seat' : 'foot';
    q.seat = seat ? i : -1;
    if (!seat) {
     q.x = rig.roadX(440) + i * 3;
     q.z = -440;
    }
   });
  };
  let hurt = 0,
   why = null,
   meter = 0,
   quiet = 0,
   calm = 0,
   left = 0;
  for (const seat of [false, true]) {
   // in the seats: out in the desert, where the sky is open
   if (seat) rig.resetTruck(-200, {keep: true});
   place(seat);
   for (let f = 0; f < 60 * (seat ? 100 : 170); f++) {
    // every 20 s nothing real at all for 9 s, so that only lies are left
    for (const m of M) if (m.s === 'hunt' || m.s === 'idle' || (f % 1200 < 540 && m.s !== 'dead' && !P[0].gr && !P[1].gr)) m.s = 'off';
    P[0].bite = 0.7;
    P[1].bite = 0;
    if (f % 200 === 0) P[0].calm = P[1].calm = 0;
    // no waiting between the big ones here, so that every kind turns up in the time there is
    if (f % 1200 === 0) P[0].visT = 0;
    if (!seat) P[1].yaw = P[0].yaw += 0.02;
    else P[1].yaw = P[0].yaw;
    // raiders are real and shoot, their bullets would be mistaken for lies. New ones turn up on the way
    if (rig.RA.length) rig.clearRaiders();
    const hp = P[0].hp,
     before = P[0].mode + ' gr ' + (P[0].gr?.m?.t + ' ' + P[0].gr?.k) + ' dr ' + P[0].dr?.m?.t,
     dragged = !!P[0].dr?.m?.b; // before the step: at its end they may have let go
    rig.pose(G.t * 1000, 1 / 60);
    rig.tick(1 / 60, none());
    // a real one close by may hurt, or one with a body that drags you away The rest may not
    const real = dragged || M.some(m => m.b && m.s !== 'off' && Math.hypot(m.x - P[0].x, m.z - P[0].z) < 5);
    if (P[0].hp < hp && !P[0].gr && !real)
     (hurt++,
      (why ??= []).push(
       [
        +(hp - P[0].hp).toFixed(3),
        before,
        P[0].mode,
        seat,
        f,
        M.filter(m => m.b)
         .map(m => m.t + ' ' + m.s + ' ' + Math.hypot(m.x - P[0].x, m.z - P[0].z).toFixed(0))
         .join(),
        rig.RA.filter(r => r.b && !r.dead)
         .map(r => r.s + ' ' + Math.hypot(r.x - P[0].x, r.z - P[0].z).toFixed(0))
         .join()
       ].join('|')
      ));
    // nothing real within 60 m for two seconds: then the meter has to be as quiet as the friend's
    quiet = M.some(m => m.s !== 'off' && m.s !== 'dead' && Math.hypot(m.x - P[0].x, m.z - P[0].z) < 60) ? 0 : quiet + 1;
    if (quiet > 120) {
     calm++;
     meter = Math.max(meter, P[0].geig - P[1].geig);
    }
    P.slice(0, 2).forEach((q, i) => {
     const o = seen[i ? 'well' : 'bitten'];
     for (const k of ['wr', 'wf', 'beh', 'pg']) if (q[k] > 0) o[k] = (o[k] || 0) + 1;
     if (q.vis) o[q.vis.k] = (o[q.vis.k] || 0) + 1;
     else if (rig.visionOf(i).length) left++;
    });
   }
  }
  // each of the big ones: only on the layer of the one who is bitten, gone with the antidote, and nothing has to be built for it
  const big = {},
   run = n => {
    for (let i = 0; i < n; i++) {
     for (const m of M) m.s = 'off';
     P[0].bite = 0.5;
     P[0].calm = P[1].calm = 9;
     rig.pose(G.t * 1000, 1 / 60);
     rig.tick(1 / 60, none());
    }
    rig.render(G.t * 1000, 1 / 60);
   };
  // first everything as in the menu, then what belongs to these two places anyway
  await rig.buildShaders(2);
  for (const seat of [true, false, true]) {
   place(seat);
   G.endLies(P[0]);
   run(60);
  }
  for (const k of ['moon', 'lamps', 'door']) {
   place(k !== 'door');
   G.endLies(P[0]);
   rig.render(G.t * 1000, 1 / 60);
   const n = rig.programs();
   let ok = false;
   for (let i = 0; i < 40 && !ok; i++) ok = rig.startVision(P[0], k);
   run(90);
   const on = P[0].vis?.k === k;
   G.endLies(P[0]);
   big[k] = [ok && on, rig.programs() - n, !P[0].vis && !rig.visionOf(0).length].join();
  }
  // the door: where the player can walk to, never in something that drives. The moon: only in free sky
  const spot = {n: 0, low: 0, car: 0, moon: 0, blind: 0};
  for (const [a, b] of [
   [1578, 1642],
   [-300, 300],
   [700, 1000]
  ])
   for (let i = 0; i < 30; i++) {
    const s = a + ((b - a) * i) / 30,
     q = P[0];
    if (i % 5 === 0) rig.resetTruck(s + 6, {keep: true});
    TR.spd = 0;
    G.endVision(q);
    q.mode = 'foot';
    q.seat = -1;
    q.x = rig.World.roadX(s) + (i % 3) * 2 - 2;
    q.z = -s;
    q.wyaw = i;
    q.cam.position.set(q.x, rig.World.ground(q.x, q.z) + 1.65, q.z);
    q.cam.rotation.set(0, i, 0, 'YXZ');
    q.cam.updateMatrixWorld(true);
    if (rig.startVision(q, 'door')) {
     spot.n++;
     if (Math.abs(rig.World.ground(q.vis.x, q.vis.z) - rig.World.ground(q.x, q.z)) > 1.2) spot.low++;
     if (TR.near(q.vis.x, q.vis.z, 0.7) || rig.CARS.some(c => Math.hypot(c.p.x - q.vis.x, c.p.z - q.vis.z) < 1.5)) spot.car++;
    }
    G.endVision(q);
    if (rig.startVision(q, 'moon')) {
     spot.moon++;
     const c = q.cam.position;
     if (!rig.World.openSky(c.x, c.y, c.z, q.vis.x, q.vis.y, q.vis.z)) spot.blind++;
    }
    G.endVision(q);
   }
  // inside a street with walls on both sides the map of heights has to say no
  spot.wall = rig.World.openSky(rig.World.roadX(1200), rig.World.ground(rig.World.roadX(1200), -1200) + 1.7, -1200, 1, 0.2, 0);
  // ten minutes with a strong bite: how many big ones, and does one kind follow itself
  const list = [];
  P[0].mode = 'foot';
  P[0].visT = 0;
  P[0].visK = null;
  const t0 = G.t;
  for (let t = 0; t < 600; t += 3) {
   G.t = t0 + t;
   P[0].bite = 0.9;
   const c = rig.visions(P[0]);
   if (c.length && rig.startVision(P[0], c[0])) list.push(P[0].vis.k);
   if (P[0].vis && t > 0) G.endVision(P[0]);
  }
  G.t = t0;
  spot.many = list.length;
  spot.twice = list.filter((k, i) => k === list[i - 1]).length;
  return {spot, big, left, seen, hurt, why: why?.slice(0, 6), meter, calm: calm / 60};
 });
 console.log(JSON.stringify(r));
 if (r.spot.n < 60 || r.spot.moon < 25) L.fail('hardly any door or moon finds a place: ' + JSON.stringify(r.spot));
 if (r.spot.low || r.spot.car || r.spot.blind || r.spot.wall)
  L.fail('a door out of reach or inside a car, or a moon behind something: ' + JSON.stringify(r.spot));
 if (r.spot.many > 12 || r.spot.many < 4) L.fail('big lies in ten minutes: ' + r.spot.many);
 for (const k in r.big) if (r.big[k] !== 'true,0,true') L.fail(k + ' (starts, things built in the middle of the drive, gone when cured): ' + r.big[k]);
 if (r.left) L.fail('something stays after a lie: ' + r.left);
 for (const k of ['wr', 'wf', 'beh', 'pg', 'moon', 'lamps', 'door']) if (!r.seen.bitten[k]) L.fail('never seen by the bitten player: ' + k);
 for (const k of ['wr', 'wf', 'pg', 'moon', 'lamps', 'door']) if (r.seen.well[k]) L.fail('a player who is well sees a lie: ' + k);
 if (r.hurt) L.fail('hurt by something that is not real: ' + r.hurt);
 if (r.meter > 0.2) L.fail('nothing real is near, but the meter of the bitten player goes up: ' + r.meter.toFixed(2));
 if (r.calm < 20) L.fail('only ' + r.calm.toFixed(0) + ' s without anything real near, too short to say something about the meter');
});
