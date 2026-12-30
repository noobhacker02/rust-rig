// O1, third run: the trial of the wide land. Does it start, what does it cost, how far does the truck get, what does it look like.
process.env.NB = '1';
const L = require('/tmp/claude-0/s/931595994763/scratchpad/o1-work/proto/test/lib.cjs'),
 fs = require('fs');
const O = '/tmp/claude-0/s/931595994763/scratchpad/o1-work/';
(async () => {
 const b = await L.open();
 const load = {};
 process.env.GAME = 'proto.html';
 const p = await L.page(b, 960, 540, 5);
 load.proto = await p.evaluate(() => Math.round(performance.now()));
 const save = (n, r) => { fs.writeFileSync(O + n + '.json', JSON.stringify(r, null, 1)); console.log(n, JSON.stringify(r).slice(0, 5000)); };
 await p.evaluate(() => {
  document.getElementById('menu').hidden = true;
  rig.GPU.soft = false; rig.OPT.intro = 0;
  const {P, G, TR, World: W, M} = rig;
  window.H = {
   quiet() { G.spawnT = G.raidT = 9999; if (G.hunt) G.hunt.t = 9999; if (G.chase) ((G.chase.on = false), (G.chase.t = 99)); for (const q of P) if (q.on) ((q.hp = 100), (q.safe = 3)); TR.fuel = 50; },
   none: () => P.map(() => rig.none()),
   foot(q, x, z, yaw) { Object.assign(q, {mode: 'foot', seat: -1, car: null, x, z, yaw, wyaw: yaw, pitch: 0, vx: 0, vz: 0, y: undefined}); }
  };
 });
 // pictures first: they are what counts
 const shot = async (name, f, arg) => {
  await p.evaluate(([src, arg]) => {
   new Function('arg', 'const {P,G,TR,World:W,M}=rig,q=P[0];' + src)(arg);
   for (let i = 0; i < 25; i++) { H.quiet(); for (const m of rig.M) if (m.s === "hunt") m.s = "off"; rig.tick(1 / 60, H.none()); }
   rig.G.msgT = 0;
   const t = performance.now();
   for (let i = 0; i < 5; i++) rig.render(t + i * 400, 0.4);
  }, [f, arg]);
  await p.screenshot({path: O + 'pics/new-' + name + '.png'});
 };
 await p.evaluate(() => { rig.join(['p0']); rig.start(0); rig.setWeather?.('clear'); });
 await shot('road-start', 'rig.resetTruck(-392,{keep:true});H.foot(q,W.roadX(-384)-3,384,0.55);');
 await shot('road-start-right', 'rig.resetTruck(-392,{keep:true});H.foot(q,W.roadX(-384)+3,384,-0.5);');
 await shot('60-out', 'rig.resetTruck(-208,{keep:true});H.foot(q,W.roadX(-200)+60,200,-Math.PI/2);');
 await shot('120-out', 'rig.resetTruck(-208,{keep:true});H.foot(q,W.roadX(-200)-120,170,Math.PI/2);');
 await shot('ship-far', 'rig.resetTruck(-30,{keep:true});H.foot(q,W.roadX(10)-14,-10,1.45);');
 await shot('ship', 'H.foot(q,-150,-8,1.05);');
 await shot('ship-truck', 'rig.resetTruck(0,{keep:true,at:{x:-160,z:10,yaw:0.75}});TR.on=true;q.mode="seat";q.seat=0;');
 await shot('track', 'rig.resetTruck(-250,{keep:true,at:{x:-172,z:252,yaw:0.7}});TR.on=true;H.foot(q,-166,262,0.45);');
 await shot('river', 'H.foot(q,-120,40,1.3);');
 console.log('pictures done');
 save('r3-reach', await p.evaluate(() => {
  const {P, TR, World: W, G} = rig, out = [];
  for (const s of [-340, -240, -150, -60, 190, 260, -300]) for (const e of [-1, 1]) {
   rig.resetTruck(s, {keep: true, at: {x: W.roadX(s) + e * 14, z: -s, yaw: -e * Math.PI / 2}});
   P[0].mode = 'seat'; P[0].seat = 0; TR.on = true;
   let mx = 0, last = 0, v = 0;
   for (let i = 0; i < 60 * 30; i++) {
    H.quiet(); for (const n in TR.parts) TR.parts[n] = 100;
    const q = H.none(); q[0].gas = 1; q[0].my = 1;
    rig.tick(1 / 60, q);
    const d = (TR.p.x - W.roadX(-TR.p.z)) * e; v = Math.max(v, Math.abs(TR.spd));
    if (d > mx + 0.05) { mx = d; last = i; }
    if (i - last > 150) break;
   }
   out.push([s, e, +mx.toFixed(0), +(last / 60).toFixed(1), +v.toFixed(1)]);
  }
  return out;
 }));
 save('r3-cost', await p.evaluate(() => {
  const {P, G, TR, World: W, M} = rig, out = {};
  const measure = () => {
   rig.settle();
   const t = performance.now(), calls = [], tri = [], ms = [];
   for (let i = 0; i < 7; i++) { const a = performance.now(); rig.render(t + i * 17, 1 / 60); if (i > 2) { ms.push(performance.now() - a); calls.push(rig.info().render.calls); tri.push(rig.info().render.triangles); } }
   const a = performance.now();
   for (let i = 0; i < 60; i++) { H.quiet(); rig.tick(1 / 60, H.none()); }
   ms.sort((a, b) => a - b);
   return {calls: Math.max(...calls), tri: Math.round(Math.max(...tri) / 1000) + 'k', ms: +ms[1].toFixed(0), tick: +((performance.now() - a) / 60).toFixed(2)};
  };
  for (const n of [1, 4]) {
   rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
   for (const [k, x, s] of [['road', null, -360], ['road', null, -200], ['road', null, 64], ['road', null, 260], ['land', -196 + 40, 10], ['land', 150, -110], ['land', 206, -172], ['land', -150, -276]]) {
    rig.start(0); rig.setWeather?.('clear');
    const X = x ?? W.roadX(s);
    rig.resetTruck(s, {keep: true, at: {x: X, z: -s, yaw: 0}});
    let i = 0;
    for (const q of P) if (q.on) { H.foot(q, X + [3.5, -3.5, 5, -5][i], -s - [6, 5, 1, 0][i], [0, 0.6, -1.2, 1.4][i]); i++; }
    for (let k = 0; k < 30; k++) { H.quiet(); rig.tick(1 / 60, H.none()); }
    out[n + ' ' + k + ' ' + Math.round(X) + ',' + s] = measure();
   }
   if (n > 1) {
    rig.start(0); rig.setWeather?.('clear'); rig.resetTruck(-60, {keep: true});
    [[-160, 20], [200, -160], [0, -200], [-90, 180]].forEach(([x, s], i) => H.foot(P[i], x, -s, i));
    for (let k = 0; k < 30; k++) { H.quiet(); rig.tick(1 / 60, H.none()); }
    out['4 split up over the land'] = measure();
   }
  }
  out.heap = performance.memory?.usedJSHeapSize;
  return out;
 }));
 await p.close();
 process.env.GAME = 'base.html';
 const q = await L.page(b, 960, 540, 5);
 load.base = await q.evaluate(() => Math.round(performance.now()));
 save('r3-load', load);
 await b.close();
 process.exit(0);
})().catch(e => { console.log('ERR', e.stack); process.exit(1); });
