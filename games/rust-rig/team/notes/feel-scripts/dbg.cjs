const {run, page} = require('./h.cjs');
run(async b => {
 const p = await page(b);
 console.log(
  await p.evaluate(() => {
   const {P, TR} = rig,
    out = [];
   H.start(1, 3);
   P[0].mode = 'seat';
   P[0].seat = 0;
   rig.CARS.splice(0);
   rig.resetTruck(1080, {keep: true});
   TR.on = true;
   const q = rig.none();
   for (let i = 0; i < 60 * 16; i++) {
    H.quiet();
    P[0].safe = 3;
    P[0].hp = 100;
    TR.fuel = 100;
    for (const n in TR.parts) TR.parts[n] = 100;
    rig.CARS.splice(0);
    rig.near(TR.p.z - 40, TR.p.z + 40, w => {
     w.off = true;
    });
    q.gas = 1;
    q.mx = H.clamp(-H.wrap(Math.atan2(-(0 - TR.p.x), 25) - TR.yaw) * 2.6, -1, 1);
    H.step([q]);
    if (i % 20 === 0)
     out.push(
      [
       i,
       H.r(TR.p.x),
       H.r(-TR.p.z, 1),
       H.r(TR.p.y),
       H.r(TR.spd * 3.6, 1),
       H.r(TR.yaw),
       TR.surf,
       H.r(TR.slip),
       TR.gear,
       H.r(TR.rpm),
       H.r(TR.w.y),
       rig.G.mode
      ].join(' ')
     );
   }
   return out.join('\n');
  })
 );
});
