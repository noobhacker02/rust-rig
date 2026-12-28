// four players in the yard, player 1 stands still: does the big roof lamp stay the same while the others walk about?
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 160, 100, 5);
 const r = await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1', 'p2', 'p3']);
  rig.trip(0);
  const P = rig.P,
   none = () => P.map(() => rig.none());
  let ms = 1000;
  for (let i = 0; i < 130; i++) {
   ms += 17;
   rig.tick(1 / 60, none());
   rig.pose(ms, 1 / 60);
  }
  const ls = [];
  rig.scene.traverse(o => {
   if (o.isPointLight) ls.push(o);
  });
  const W = [
   [17, 460],
   [-15, 458],
   [-18, 480],
   [17, 484],
   [0, 448],
   [0, 489]
  ];
  let jump = 0,
   off = 0,
   n = 0,
   minI = 1e9,
   last = null,
   anyJump = 0;
  const was = new Map();
  for (let i = 0; i < 120; i++) {
   ms += 17;
   for (const k of [1, 2, 3]) {
    const t = i / 12 + k * 2,
     a = W[Math.floor(t) % 6],
     c = W[(Math.floor(t) + 1) % 6],
     f = t % 1,
     q = P[k];
    q.x = a[0] + (c[0] - a[0]) * f;
    q.z = a[1] + (c[1] - a[1]) * f;
    q.y = rig.ground(q.x, q.z);
    q.vx = q.vz = 0;
   }
   rig.pose(ms, 1 / 60);
   rig.render(ms, 1 / 60);
   const m = ls.find(l => l.intensity > 0 && Math.abs(l.distance - 27) < 0.01),
    I = m ? m.intensity : 0;
   if (i > 3) {
    n++;
    if (!I) off++;
    minI = Math.min(minI, I);
    jump = Math.max(jump, Math.abs(I - last));
   }
   last = I;
   // any light: a jump in place while it is lit
   for (const l of ls) {
    const o = was.get(l),
     k = l.position.x + ',' + l.position.z;
    if (o && i > 3 && o.k !== k) anyJump = Math.max(anyJump, Math.max(o.i, l.intensity));
    was.set(l, {k, i: l.intensity});
   }
  }
  return {z: [P[0].x, P[0].z].map(v => +v.toFixed(1)), n, off, minI, jump, movedWhileLit: +anyJump.toFixed(1)};
 });
 console.log(JSON.stringify(r));
 if (r.off || r.jump > 1) L.fail?.('the big lamp of the yard blinks: dark in ' + r.off + ' of ' + r.n + ' frames');
 if (r.movedWhileLit > 8) L.fail?.('a lit lamp jumps to another place: ' + r.movedWhileLit);
});
