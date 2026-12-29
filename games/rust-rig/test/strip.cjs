// Films bodies that walk past the camera, for looking at movement: old and new side by side, as a sheet of pictures or as a film.
//   node test/strip.cjs '{"name":"walks","who":["runner","runner","runner"],"v":0.9,"sec":3,"n":8}'
//   v = speed in m/s (or a list, one for each), old:1 = the movement by formula, fps:24 = a film instead of a sheet, view:"side"|"front"
const L = require('./lib.cjs'),
 fs = require('fs'),
 {execFileSync} = require('child_process');
const o = {
 name: 'strip',
 who: ['runner', 'runner', 'runner', 'runner', 'runner'],
 v: 0.9,
 sec: 3,
 n: 8,
 view: 'side',
 w: 960,
 h: 400,
 gap: 1.5,
 bright: 1.35,
 ...JSON.parse(process.argv[2] || '{}')
};
L.run(async b => {
 L.build();
 const p = await L.page(b, o.w, o.h, 5);
 await p.evaluate(o => {
  const {G, P, M} = rig;
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  rig.MOVES && (rig.MOVES.on = !o.old);
  // a stretch of road with nothing on it
  let S0 = o.at || 0;
  for (let q = 60; !S0 && q < 330; q += 4) {
   let n = 0;
   rig.near(-q - 18, -q + 14, w => {
    const x = rig.roadX(q),
     a = w.box ? Math.max(w.x0 - x, x - w.x1) : Math.abs(w.x - x) - (w.r || 0);
    if (a < 6.5) n++;
   });
   for (const c of rig.CARS) if (Math.hypot(c.p.x - rig.roadX(q), c.p.z + q) < 24) n++;
   if (!n) S0 = q;
  }
  console.log('road free at ' + S0);
  // nobody else in the picture, the truck behind the camera with its lamps on
  rig.near(-S0 - 60, -S0 + 60, w => (w.off = true));
  for (const m of M) m.s = 'off';
  rig.resetTruck(S0 - (o.view === 'side' ? 0 : 16), {keep: true});
  if (o.view === 'side') rig.TR.p.x += 40;
  rig.TR.on = rig.TR.lights = true;
  G.t = 20;
  const x0 = rig.roadX(S0),
   all = o.who.map((k, i) => {
    const b = rig.makeBody(k, {look: k === 'runner' ? [0, 1, 2, 3, 1, 0, 2][i % 7] : 0}),
     v = Array.isArray(o.v) ? o.v[i % o.v.length] : o.v;
    b.show?.(true);
    return {
     b,
     k,
     v,
     x: x0 + (o.view === 'side' ? 0 : (i - (o.who.length - 1) / 2) * o.gap),
     z: -S0 + (o.view === 'side' ? (i - (o.who.length - 1) / 2) * o.gap : 0),
     yaw: o.view === 'side' ? -Math.PI / 2 : Math.PI,
     ph: i * 1.7,
     s: 0
    };
   });
  let T = 1000;
  window.go = (n, draw) => {
   for (let k = 0; k < n; k++) {
    G.t += 1 / 60;
    for (const m of all) {
     const u = m.v * Math.min(1, m.s / 0.6);
     m.s += 1 / 60;
     // on the spot for the camera: the ground goes past instead
     m.x -= (Math.sin(m.yaw) * u) / 60;
     m.z -= (Math.cos(m.yaw) * u) / 60;
     m.ph += (u / 60) * ({runner: 2.3, brute: 2.4, hauler: 2, lantern: 2.7, caller: 2.6}[m.k] || 2.4) * (m.k === 'runner' ? 1.12 : 1);
     m.b.anim({
      x: m.x,
      y: rig.ground(m.x, m.z),
      z: m.z,
      yaw: m.yaw,
      ph: m.ph,
      spd: u,
      mo: true,
      look: o.look ?? 0.85,
      lean: m.k === 'runner' ? 0.32 : 0.2,
      headRoll: 0.18 * Math.sin(m.ph * 1.3),
      twist: 0.14 * Math.sin(m.ph),
      d: 1 / 60,
      jaw: 0.3,
      reach: o.reach || 0
     });
    }
   }
   if (!draw) return;
   const c = rig.filmCam,
    m = all[all.length >> 1],
    ax = all.reduce((a, q) => a + q.x, 0) / all.length,
    az = all.reduce((a, q) => a + q.z, 0) / all.length,
    y = rig.ground(ax, az),
    far = Math.max(3.2, all.length * o.gap * 0.95) * (o.zoom || 1);
   G.mode = 'intro';
   for (const id of ['hud', 'obj']) document.getElementById(id).hidden = true;
   c.fov = 34;
   if (o.view === 'side') (c.position.set(ax + 0.6, y + 1.5, az + far), c.lookAt(ax, y + 0.92, az), c.position.set(ax, y + 1.25, az + far));
   else (c.position.set(ax, y + 1.35, az + far * (m.yaw ? 1 : -1)), c.lookAt(ax, y + 0.95, az));
   if (o.view === 'side') {
    // seen from the side: a row in depth would hide them, so the camera stands at an angle in front
    c.position.set(ax + far * 0.9, y + 1.7, az + far * 0.35);
    c.lookAt(ax, y + 0.9, az);
   }
   c.updateMatrixWorld();
   for (let i = 0; i < (o.fps ? 1 : 2); i++) rig.render((T += 16.7), 1 / 60);
   G.mode = 'play';
  };
  go(60);
  rig.settle();
  go(1, true);
  go(1, true);
 }, o);
 const N = o.fps ? Math.round(o.sec * o.fps) : o.n,
  D = L.OUT + 'strip-' + o.name;
 fs.rmSync(D, {recursive: true, force: true});
 fs.mkdirSync(D);
 for (let i = 0; i < N; i++) {
  await p.evaluate(n => go(n, true), Math.max(1, Math.round((o.sec * 60) / N)));
  await p.screenshot({path: `${D}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 92});
 }
 const gamma = `eq=gamma=${o.bright}:brightness=0.02`;
 const F = o.fps
  ? ['-framerate', String(o.fps), '-i', D + '/%03d.jpg', '-vf', gamma, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', D + '.mp4']
  : [
     '-i',
     D + '/%03d.jpg',
     '-vf',
     `${gamma},scale=${o.tw || 640}:-1,tile=${o.cols || 2}x${Math.ceil(N / (o.cols || 2))}`,
     '-frames:v',
     '1',
     '-q:v',
     '4',
     D + '.jpg'
    ];
 execFileSync('ffmpeg', ['-v', 'error', '-y', ...F]);
 console.log('picture: ' + D + (o.fps ? '.mp4' : '.jpg'));
});
