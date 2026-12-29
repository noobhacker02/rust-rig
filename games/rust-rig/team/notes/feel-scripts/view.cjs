// own view with the wrench, bat, machete: carried low and ready
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 640, 360, 5);
 await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  rig.join(['km']);
  rig.start(0);
  for (const m of rig.M) m.s = 'off';
 });
 for (const id of ['wrench', 'bat', 'machete'])
  for (const near of [0, 1]) {
   await p.evaluate(
    ([id, near]) => {
     const q = rig.P[0];
     Object.assign(q, {mode: 'foot', seat: -1, x: rig.roadX(300) + 3, z: -300, yaw: 0.4, pitch: -0.05, hp: 100, safe: 99});
     q.guns = [{id, n: 5, lv: 0}];
     q.gi = 0;
     rig.clearM();
     if (near) {
      const m = rig.spawn('runner', q.x - 3, q.z - 6, 0, 'hunt');
      m.wait = 99;
     }
     window.t = window.t || 1000;
     for (let i = 0; i < 70; i++) {
      rig.pose((window.t += 16.7), 1 / 60);
      rig.tick(1 / 60, [rig.none()]);
     }
     rig.render(window.t, 1 / 60);
    },
    [id, near]
   );
   await p.screenshot({path: L.OUT + `view-${id}-${near}.png`, timeout: 60000});
  }
});
