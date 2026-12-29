// pictures of each of his appearances on the road. node test/dbg_kinds.cjs kind ...
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 for (const k of process.argv.slice(2)) {
  const p = await L.page(b, 960, 540, 5);
  await p.evaluate(() => {
   rig.OPT.intro = 0;
   rig.GPU.soft = false;
   document.getElementById('menu').hidden = true;
   rig.join(['km']);
   window.T = 1000;
   window.go = (n, f, q) => {
    for (let i = 0; i < n; i++) {
     f?.(i);
     rig.pose((T += 16.7), 1 / 60);
     rig.tick(1 / 60, [q || rig.none()]);
    }
   };
   window.show = () => rig.render(T, 1 / 60);
  });
  const r = await p.evaluate(k => {
   const {G, P, TR, M} = rig,
    q = P[0];
   rig.start(+(window.area ?? 0) || 1);
   const foot = k === 'edge' || k === 'howl';
   for (const m of M)
    if (m.s !== 'off') {
     m.hp = 0;
     m.s = 'off';
    }
   G.beat.on = false;
   G.spawnT = 800;
   G.raidT = 800;
   G.hunt.t = 800;
   G.chase.t = 800;
   const v = {glass: 0, lights: 9}[k] ?? 13;
   if (foot) Object.assign(q, {mode: 'foot', x: TR.p.x + 5, z: TR.p.z - 6, yaw: 1.2, wyaw: 1.2, lamp: true});
   else Object.assign(q, {mode: 'seat', seat: 0, yaw: 0, pitch: 0});
   TR.on = TR.lights = true;
   window.v0 = v;
   window.gas = Object.assign(rig.none(), {gas: 1});
   // on rails: this is about pictures, not about driving
   window.hold = () => {
    if (foot) return;
    gas.gas = v0 && TR.spd < v0 ? 1 : 0;
    const s = -TR.p.z,
     a = Math.atan2(-(rig.roadX(s + 3) - rig.roadX(s - 3)), 6);
    TR.p.x = rig.roadX(s);
    TR.yaw = a;
    if (v0) {
     TR.v.set(-Math.sin(a) * v0, 0, -Math.cos(a) * v0);
    }
   };

   go(20, hold, gas);
   const can = rig.SPOOKS[k].can([q], Math.abs(TR.spd)),
    fol = {...G.fol, m: G.fol.m && G.fol.m.s},
    got = rig.spook([q], k);
   return {
    can,
    spd: TR.spd,
    vis: G.vis,
    fol,
    got,
    s: -TR.p.z,
    m: M.filter(m => m.s === 'spook').map(m => [m.x, m.z, m.b ? 1 : 0, Math.hypot(m.x - TR.p.x, m.z - TR.p.z)])
   };
  }, k);
  console.log(k, JSON.stringify(r));
  const times = {cross: [100, 25, 20], watch: [150, 50, 30], block: [80, 40, 40], lights: [80, 75, 30], glass: [165, 60, 30], edge: [40, 60, 40], howl: []}[k];
  let i = 0;
  for (const n of times) {
   const o = await p.evaluate(
    ([n, k]) => {
     go(n, hold, gas);
     const {TR, M, P} = rig,
      q = P[0],
      m = M.find(m => m.fol && m.s !== 'off');
     if (m && k === 'edge') {
      q.yaw = q.wyaw = Math.atan2(-(m.x - q.x), -(m.z - q.z)) + 0.05;
      q.pitch = -0.02;
      go(2);
     }
     show();
     return m && [m.s, m.sk, +m.st.toFixed(1), !!m.b, +(m.x - TR.p.x).toFixed(1), +(m.z - TR.p.z).toFixed(1), m.onto || 0, TR.flick];
    },
    [n, k]
   );
   console.log('  ', n, JSON.stringify(o));
   await p.screenshot({path: L.OUT + `k-${k}-${i++}.png`, timeout: 60000});
  }
  await p.close();
 }
});
