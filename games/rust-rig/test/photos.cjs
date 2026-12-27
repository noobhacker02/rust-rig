// Photos of the best moments: makes the moments happen, ends the trip and looks at the photos. Pictures: test/out/photos*.png
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 960, 540);
 const r = await p.evaluate(async () => {
  const R = rig,
   {G, P, TR, M} = R;
  R.GPU.soft = false;
  R.join(['p0', 'p1']);
  R.start(0);
  R.settle();
  let t = 0;
  const run = (s, I = []) => {
   for (let i = 0; i < s * 60; i++) {
    t += 1000 / 60;
    R.pose(t, 1 / 60);
    R.tick(1 / 60, I);
    if (i % 6 === 0 && R.album().wants.some(w => G.t >= w.from)) R.render(t, 1 / 60);
   }
  };
  run(2);
  const out = {};
  // somebody gets out, an infected takes hold of them
  const a = P[1];
  Object.assign(a, {mode: 'foot', seat: -1, x: TR.p.x + 4, z: TR.p.z - 7, y: 0, yaw: Math.PI, wyaw: Math.PI, vx: 0, vz: 0});
  a.y = R.ground(a.x, a.z);
  run(0.3);
  const m = R.spawn('runner', a.x, a.z + 1.2, 0, 'hunt');
  for (let i = 0; i < 40 && !a.gr; i++) {
   run(0.05);
   if (!a.gr) R.grab(a, m, 'mash');
  }
  R.render(t, 1 / 60);
  R.settle();
  out.grab = !!a.gr;
  out.why = [!!m.b, m.s, a.mode, a.mv?.k, a.y - R.ground(a.x, a.z)];
  run(1.2);
  out.one = R.album().shots.map(s => s.k);
  if (a.gr) ((a.gr = null), (a.mode = 'foot'));
  M.forEach(m => (m.hp = 0));
  run(0.5);
  // the truck drives into something hard
  TR.ev.crash(12, TR.p);
  run(0.6);
  // the friend goes down where the driver can see it
  G.t += 9;
  Object.assign(a, {mode: 'foot', gr: null, mv: null, x: TR.p.x + 2.7, z: TR.p.z - 11, vx: 0, vz: 0, safe: 0, hp: 100});
  a.y = R.ground(a.x, a.z);
  run(0.2);
  // the driver has got out and looks at it
  Object.assign(P[0], {mode: 'foot', seat: -1, x: a.x - 1, z: a.z + 4.5, y: a.y, vx: 0, vz: 0, yaw: -0.2, wyaw: -0.2, pitch: -0.15, safe: 9});
  R.hurt(a, 500);
  run(2.5);
  out.all = R.album().shots.map(s => s.k + ': ' + s.line);
  G.finish(false);
  R.render(t + 16, 1 / 60);
  out.hung = [...document.querySelectorAll('#pics figure')].map(f => {
   const c = f.querySelector('canvas'),
    d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
   let s = 0;
   for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2];
   return f.textContent + ' ' + Math.round((s / d.length / 3) * 4);
  });
  return out;
 });
 console.log(JSON.stringify(r, null, 1));
 if (!r.grab || !r.one.includes('grab')) L.fail('no photo of the grab');
 if (!r.all.some(t => t.startsWith('down'))) L.fail('no photo of the friend on the ground');
 if (r.hung.length < 3) L.fail('only ' + r.hung.length + ' photos on the end screen');
 await p.screenshot({path: L.OUT + 'photos.png'});
 for (const [w, h] of [
  [1920, 1080],
  [1280, 720],
  [390, 664],
  [844, 390]
 ]) {
  await p.setViewportSize({width: w, height: h});
  await p.waitForTimeout(300);
  await p.screenshot({path: L.OUT + `photos_${w}.png`});
  const over = await p.evaluate(() => {
   const e = document.getElementById('end').getBoundingClientRect();
   return [...document.querySelectorAll('#pics figure')].filter(f => {
    const q = f.getBoundingClientRect();
    return (
     q.width &&
     (q.right > innerWidth + 12 ||
      q.left < -12 ||
      q.top < -12 ||
      q.bottom > innerHeight + 12 ||
      (q.left < e.right - 8 && q.right > e.left + 8 && q.top < e.bottom - 8 && q.bottom > e.top + 8))
    );
   }).length;
  });
  if (over) L.fail(`${w}x${h}: ${over} photos over the words or over the edge`);
 }
});
