// O1, first run: how far from the road can one walk and drive, what stands there, what a picture costs. Read only.
process.env.NB = '1';
process.env.GAME = 'base.html';
const L = require('/tmp/claude-0/s/931595994763/scratchpad/o1/games/rust-rig/test/lib.cjs'),
 fs = require('fs');
const O = '/tmp/claude-0/s/931595994763/scratchpad/o1-work/';
(async () => {
 const b = await L.open();
 const p = await L.page(b, 640, 360, 5);
 const save = (n, r) => { fs.writeFileSync(O + n + '.json', JSON.stringify(r, null, 1)); console.log(n, JSON.stringify(r).slice(0, 3000)); };
 // ---- 1. the ground beside the road, no walking
 save('r1-ground', await p.evaluate(() => {
  const {World: W} = rig, A = {desert: [-420, 345], forest: [345, 668], snow: [668, 1010], city: [1040, 1640]}, out = {};
  for (const [k, [a, z]] of Object.entries(A)) {
   const row = {};
   for (const d of [5, 10, 20, 30, 40, 50, 58, 66, 74, 90, 100, 110]) {
    const h = [], st = [];
    for (let s = a + 5; s < z; s += 7) for (const e of [-1, 1]) {
     const x = W.roadX(s) + e * d, y = W.ground(x, -s) - W.roadY(s), y2 = W.ground(x + e * 2, -s) - W.roadY(s);
     h.push(y); st.push(Math.abs(y2 - y) / 2);
    }
    h.sort((a, b) => a - b); st.sort((a, b) => a - b);
    row[d] = [h[h.length >> 1], h[(h.length * 0.1) | 0], h[(h.length * 0.9) | 0], st[st.length >> 1], st[(st.length * 0.9) | 0]].map(v => +v.toFixed(2));
   }
   out[k] = row;
  }
  return out;
 }));
 // ---- 2. what stands there: solid things and drawn things by distance from the road
 save('r1-things', await p.evaluate(() => {
  const {World: W} = rig, A = {desert: [-420, 345], forest: [345, 668], snow: [668, 1010], city: [1040, 1640]}, out = {}, B = [0, 10, 20, 40, 60, 74, 95, 130],
   band = d => { for (let i = B.length - 1; i >= 0; i--) if (d >= B[i]) return B[i]; return 0; };
  for (const [k, [a, z]] of Object.entries(A)) {
   const c = {}, seen = new Set();
   W.near(-z, -a, w => { if (seen.has(w)) return; seen.add(w); const q = band(Math.abs(w.x - W.roadX(-w.z))); c[q] = (c[q] || 0) + 1; });
   const inst = {}, tri = {};
   const m4 = new rig.V.Matrix4();
   let meshes = 0, mt = 0;
   rig.scene.traverse(o => {
    if (o.isInstancedMesh && o.count > 1) {
     const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3;
     for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m4);
      const x = m4.elements[12], s = -m4.elements[14];
      if (s < a || s > z) continue;
      const q = band(Math.abs(x - W.roadX(s)));
      inst[q] = (inst[q] || 0) + 1; tri[q] = (tri[q] || 0) + t;
     }
    } else if (o.isMesh && o.geometry?.attributes?.position && !o.isSkinnedMesh) {
     const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
     const s = -(g.boundingSphere.center.z + (o.matrixAutoUpdate ? o.position.z : 0));
     if (s > a && s < z) { meshes++; mt += (g.index ? g.index.count : g.attributes.position.count) / 3; }
    }
   });
   out[k] = {solid: c, inst, tri: Object.fromEntries(Object.entries(tri).map(([k, v]) => [k, Math.round(v)])), meshes, mt: Math.round(mt), bld: W.BLD.filter(b => -b.z0 > a && -b.z1 < z).map(b => [b.id, Math.round(-(b.z0 + b.z1) / 2), Math.round((b.x0 + b.x1) / 2 - W.roadX(-(b.z0 + b.z1) / 2))]), camps: (W.CAMPS || []).filter(c => (c.s ?? -c.z) > a && (c.s ?? -c.z) < z).length};
  }
  out.heap = performance.memory?.usedJSHeapSize;
  return out;
 }));
 // ---- 3. drive and walk straight away from the road
 save('r1-reach', await p.evaluate(() => {
  const {P, G, TR, World: W, M} = rig, out = {};
  const quiet = () => { G.spawnT = G.raidT = 9999; if (G.hunt) G.hunt.t = 9999; if (G.chase) ((G.chase.on = false), (G.chase.t = 99)); for (const m of M) m.s = 'off'; rig.clearRaiders(); P[0].hp = 100; P[0].safe = 3; TR.fuel = 50; };
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  const S = {desert: [-340, -240, -150, -60, 60, 190, 320], forest: [380, 450, 560, 640], snow: [700, 820, 940]};
  const none = () => P.map(() => rig.none());
  for (const [k, L] of Object.entries(S)) {
   out[k] = {drive: [], walk: []};
   for (const s of L) for (const e of [-1, 1]) {
    rig.resetTruck(s, {keep: true, at: {x: W.roadX(s), z: -s, yaw: -e * Math.PI / 2}});
    P[0].mode = 'seat'; P[0].seat = 0; TR.on = true;
    for (const n in TR.parts) TR.parts[n] = 100;
    let mx = 0, t10 = 0, last = 0, why = '';
    for (let i = 0; i < 60 * 14; i++) {
     quiet();
     for (const n in TR.parts) TR.parts[n] = 100;
     const q = none(); q[0].gas = 1; q[0].my = 1;
     rig.tick(1 / 60, q);
     const d = (TR.p.x - W.roadX(-TR.p.z)) * e;
     if (d > mx + 0.05) { mx = d; last = i; }
     if (i - last > 180) break;
    }
    out[k].drive.push([s, e, +mx.toFixed(1), +(last / 60).toFixed(1), +(W.ground(TR.p.x, TR.p.z) - W.roadY(s)).toFixed(1), Math.round(-TR.p.z - s)]);
    // walking
    rig.resetTruck(s - 30, {keep: true});
    const p = P[0];
    Object.assign(p, {mode: 'foot', seat: -1, car: null, x: W.roadX(s) + e * 5, z: -s, vx: 0, vz: 0, yaw: -e * Math.PI / 2, wyaw: -e * Math.PI / 2, pitch: 0});
    p.y = undefined;
    let m2 = 0; last = 0;
    for (let i = 0; i < 60 * 40; i++) {
     quiet();
     p.yaw = p.wyaw = -e * Math.PI / 2;
     const q = none(); q[0].my = 1; q[0].run = 1; q[0].sprint = 1;
     rig.tick(1 / 60, q);
     const d = (p.x - W.roadX(-p.z)) * e;
     if (d > m2 + 0.05) { m2 = d; last = i; }
     if (i - last > 150) break;
    }
    out[k].walk.push([s, e, +m2.toFixed(1), +(last / 60).toFixed(1), +(W.ground(p.x, p.z) - W.roadY(s)).toFixed(1)]);
   }
  }
  return out;
 }));
 await b.close();
 console.log('done');
 process.exit(0);
})().catch(e => { console.log('ERR', e.stack); process.exit(1); });
