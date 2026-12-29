// Where is a flat wide piece of road for circles and braking? node probe-ground.cjs
const {run, page} = require('./h.cjs');
run(async b => {
 const p = await page(b);
 const r = await p.evaluate(() => {
  H.start(1, 3);
  const out = [];
  for (let s = 1010; s < 1660; s += 25) {
   let lo = 1e9,
    hi = -1e9,
    sl = 0,
    walls = 0;
   for (let dx = -44; dx <= 44; dx += 2) {
    const x = rig.roadX(s) + dx,
     y = rig.ground(x, -s);
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
    sl = Math.max(sl, Math.abs(rig.ground(x + 1, -s) - y), Math.abs(rig.ground(x, -s - 1) - y));
   }
   rig.near(-s - 12, -s + 12, w => {
    if (!w.open && !w.gone) walls++;
   });
   out.push([s, H.r(rig.roadX(s), 1), H.r(lo), H.r(hi), H.r(sl, 3), walls]);
  }
  const road = [];
  for (let s = -400; s < 1015; s += 40) {
   const y = rig.ground(rig.roadX(s), -s);
   road.push([s, H.r(rig.roadX(s), 1), H.r(y, 2), H.r((rig.ground(rig.roadX(s + 5), -s - 5) - y) / 5, 3), H.r(rig.World.WIDE(s), 1)]);
  }
  return {out, road, w: Object.keys(rig.World).join(' ')};
 });
 console.log('s, roadX, lowest, highest, steepest per m, walls');
 r.out.forEach(a => console.log(a.join('\t')));
 console.log('road: s, x, y, slope, extra width');
 r.road.forEach(a => console.log(a.join('\t')));
 console.log(r.w);
});
