// O1, second run: what a picture costs today, with 1 and 4 players, together and far apart; pictures from 60 and 120 m beside the road.
process.env.NB = '1';
process.env.GAME = 'base.html';
const L = require('/tmp/claude-0/s/931595994763/scratchpad/o1/games/rust-rig/test/lib.cjs'),
 fs = require('fs');
const O = '/tmp/claude-0/s/931595994763/scratchpad/o1-work/';
(async () => {
 const b = await L.open();
 const p = await L.page(b, 960, 540, 5);
 const save = (n, r) => { fs.writeFileSync(O + n + '.json', JSON.stringify(r, null, 1)); console.log(n, JSON.stringify(r).slice(0, 5000)); };
 save('r2-cost', await p.evaluate(() => {
  const {P, G, TR, World: W, M} = rig, out = {};
  document.getElementById('menu').hidden = true;
  rig.GPU.soft = false;
  rig.OPT.intro = 0;
  const quiet = () => { G.spawnT = G.raidT = 9999; if (G.hunt) G.hunt.t = 9999; if (G.chase) ((G.chase.on = false), (G.chase.t = 99)); for (const q of P) if (q.on) ((q.hp = 100), (q.safe = 3)); TR.fuel = 50; };
  const kinds = () => {
   const c = {};
   const add = (k, o) => { const g = o.geometry, n = ((g.index ? g.index.count : g.attributes.position?.count || 0) / 3) * (o.isInstancedMesh ? o.count : 1); (c[k] ??= [0, 0]); c[k][0]++; c[k][1] += Math.round(n); };
   rig.scene.traverseVisible(o => { if (!o.isMesh && !o.isPoints && !o.isLine) return; add(o.isSkinnedMesh ? 'body' : o.isInstancedMesh ? 'inst' : 'mesh', o); });
   return c;
  };
  const measure = n => {
   rig.settle();
   let t = performance.now();
   for (let i = 0; i < 3; i++) rig.render(t + i * 17, 1 / 60);
   const calls = [], tri = [], ms = [];
   for (let i = 3; i < 7; i++) {
    const a = performance.now();
    rig.render(t + i * 17, 1 / 60);
    ms.push(performance.now() - a);
    calls.push(rig.info().render.calls); tri.push(rig.info().render.triangles);
   }
   let a = performance.now();
   for (let i = 0; i < 60; i++) { quiet(); rig.tick(1 / 60, P.map(() => rig.none())); }
   const tick = (performance.now() - a) / 60;
   ms.sort((a, b) => a - b);
   return {calls: Math.max(...calls), tri: Math.round(Math.max(...tri) / 1000) + 'k', ms: +ms[1].toFixed(0), tick: +tick.toFixed(2), kinds: kinds()};
  };
  for (const n of [1, 4]) {
   rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
   for (const s of [-360, -200, -60, 64, 150, 260]) {
    rig.start(0);
    rig.setWeather?.('clear');
    rig.resetTruck(s, {keep: true});
    let i = 0;
    for (const q of P) if (q.on) { Object.assign(q, {mode: 'foot', seat: -1, car: null, x: W.roadX(s) + [3.5, -3.5, 5, -5][i], z: -s - [6, 5, 1, 0][i], yaw: [0, 0.6, -1.2, 1.4][i], wyaw: 0, pitch: 0, vx: 0, vz: 0, y: undefined}); i++; }
    for (let k = 0; k < 30; k++) { quiet(); rig.tick(1 / 60, P.map(() => rig.none())); }
    out[n + '@' + s] = measure(n);
   }
   if (n > 1) {
    // split up: one here, the others 150 to 450 m away
    rig.start(0); rig.setWeather?.('clear');
    rig.resetTruck(-60, {keep: true});
    [-360, -200, -60, 150].forEach((s, i) => { const q = P[i]; Object.assign(q, {mode: 'foot', seat: -1, car: null, x: W.roadX(s) + 4, z: -s, yaw: 0, wyaw: 0, pitch: 0, vx: 0, vz: 0, y: undefined}); });
    for (let k = 0; k < 30; k++) { quiet(); rig.tick(1 / 60, P.map(() => rig.none())); }
    out['4 split up'] = measure(4);
   }
  }
  return out;
 }));
 // ---- pictures: one player on foot with a torch, 60 and 120 m beside the road
 await p.evaluate(() => { rig.join(['p0']); rig.start(0); rig.setWeather?.('clear'); rig.OPT.hud = 0; });
 const shot = async (name, s, e, d, turn, lit) => {
  await p.evaluate(([s, e, d, turn, lit]) => {
   const {P, G, TR, World: W, M} = rig, q = P[0], z = -s, x = W.roadX(s) + e * d;
   for (const m of M) if (m.s === 'hunt') m.s = 'off';
   rig.resetTruck(s - 8, {keep: true});
   Object.assign(q, {mode: 'foot', seat: -1, car: null, x: W.roadX(s) + e * Math.min(d, 60), z, vx: 0, vz: 0, y: undefined, pitch: 0, safe: 3, hp: 100});
   // turn 0: away from the road, 1: along it, 2: back to it
   q.yaw = q.wyaw = turn === 0 ? -e * Math.PI / 2 : turn === 1 ? 0 : e * Math.PI / 2;
   for (let i = 0; i < 20; i++) { G.spawnT = G.raidT = 9999; rig.tick(1 / 60, P.map(() => rig.none())); }
   if (d > 60) { q.x = x; q.y = W.ground(x, z); }
   q.yaw = q.wyaw = turn === 0 ? -e * Math.PI / 2 : turn === 1 ? 0 : e * Math.PI / 2;
   const L0 = rig.PL.map(o => [o.d, o.hi, o.mi]);
   if (lit) for (const o of rig.PL) ((o.d = 0.004), (o.hi = 5), (o.mi = 16));
   const t = performance.now();
   for (let i = 0; i < 5; i++) rig.render(t + i * 400, 0.4);
   rig.PL.forEach((o, i) => ([o.d, o.hi, o.mi] = L0[i]));
  }, [s, e, d, turn, !!lit]);
  await p.screenshot({path: O + 'pics/' + name + '.png'});
 };
 for (const [n, s, e] of [['desert', -200, 1], ['forest', 560, 1], ['snow', 820, -1], ['city', 1230, 1]]) {
  for (const d of [60, 120]) for (const t of n === 'desert' ? [0, 1, 2] : [0, 2]) await shot(`${n}-${d}-${['out', 'along', 'back'][t]}`, s, e, d, t);
 }
 for (const d of [60, 120]) for (const t of [0, 1, 2]) await shot(`desert-${d}-${['out', 'along', 'back'][t]}-lit`, -200, 1, d, t, true);
 console.log('pictures done');
 await b.close();
 process.exit(0);
})().catch(e => { console.log('ERR', e.stack); process.exit(1); });
