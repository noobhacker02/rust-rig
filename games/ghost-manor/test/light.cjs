// The light. node test/light.cjs [pictures...]  pictures to look at (Q=High|Medium|Low, TAG=name in front)
// node test/light.cjs air: a hider nobody sees cuts a dark shaft into the light
// node test/light.cjs cost: what each level costs against Low. node test/light.cjs leak: nothing stays behind after new houses and sizes
const {open, OUT, ok} = require('./lib.cjs'), Q = process.env.Q || 'High', TAG = process.env.TAG || Q;
const alone = `GM.begin('test','Hunter');GM.G.all.forEach((a,i)=>{if(a.brain)a.brain.wait=99;a.inp={};if(i)GM.put(a,0,-60,0);});`;
const inHouse = n => `${alone}GM.house(${n});GM.G.all.forEach(a=>{GM.put(a,0,-60,0)});{const R=Object.entries(GM.ROOMS).filter(r=>r[0]!=='hall').sort((a,b)=>(b[1][2]-b[1][0])*(b[1][3]-b[1][1])-(a[1][2]-a[1][0])*(a[1][3]-a[1][1]))[0][1];GM.camTo([R[0]+4,7,R[1]+4],[(R[0]+R[2])/2,3.6,(R[1]+R[3])/2]);}`;
const SHOTS = {
 hall: alone + 'GM.camTo([0,7,38],[0,5,-20])', library: alone + 'GM.camTo([-26,7,-5],[-50,4,-30])', lounge: alone + 'GM.camTo([31,6.5,38],[52,3.5,12])', dining: alone + 'GM.camTo([-26,7,38],[-46,3,16])', study: alone + 'GM.camTo([27,7,-8],[50,3,-28])',
 dark: alone + 'GM.camTo([-6,5,-8],[-21,2.5,-27])', sofa: alone + 'GM.camTo([33,5.4,13],[41,2,22])', floor: alone + 'GM.camTo([-14,4.5,38],[8,1,0])', house5: inHouse(5), house12: inHouse(12),
 gun: `${alone}{const m=GM.G.me;GM.put(m,34,.05,12);m.look=-2.2;for(let i=0;i<40;i++)GM.tick();GM.frame(.3,1);}'hud'`,
 shot: `${alone}{const m=GM.G.me;GM.put(m,38,.05,1);m.look=Math.PI;m.pitch=-.1;for(let i=0;i<40;i++)GM.tick();GM.frame(.3,1);GM.setFire(true);for(let i=0;i<3;i++)GM.tick();GM.frame(.012,1);}'hud'`,
 // a hider nobody sees stands between the fire and the camera
 shaft: `${alone}{const a=GM.G.all[1];GM.put(a,52,.05,20);a.yaw=1.2;for(let i=0;i<4;i++)GM.tick();GM.CFG.HiderSeen=0;GM.drawAll(1,GM.G.me,false);GM.camTo([43,4,25],[56,3.6,17]);}`,
 shaft2: `${alone}{const a=GM.G.all[1];GM.put(a,14.5,.05,32);a.yaw=1;for(let i=0;i<4;i++)GM.tick();GM.CFG.HiderSeen=0;GM.drawAll(1,GM.G.me,false);GM.camTo([5,3.2,26],[18,5.5,35]);}`,
 robot: `GM.begin('full','Hider');{const r=GM.G.all.filter(a=>a.team==='Hunter');r.forEach((a,i)=>{a.brain=null;a.inp={};GM.put(a,i*5-3,.05,14);a.yaw=a.look=Math.PI+(i?-.8:.5);});for(let i=0;i<5;i++)GM.tick();GM.drawAll(1,null,false);GM.camTo([0,5,24],[0,3,14]);}`,
 ghost: `GM.begin('test','Hider');GM.keys.KeyW=true;for(let i=0;i<40;i++)GM.tick();GM.keys.KeyW=false;GM.frame(.02,1);'hud'`
};
(async () => {
 const want = process.argv.slice(2), {p, end} = await open(+process.env.W || 1280, +process.env.H || 720);
 await p.evaluate(n => GM.pic?.part(n), +process.env.PART || 0); const level = q => p.evaluate(q => GM.pic?.level(q), q);
 if (want[0] === 'cost') {
  const n = +process.env.N || 5, res = {};
  for (const v of (process.env.V || 'hall,lounge').split(',')) {
   await p.evaluate(SHOTS[v]); const best = {};
   for (let r = 0; r < n; r++) for (const q of process.env.OLD ? ['Low'] : ['Low', 'Medium', 'High']) { await level(q); const t = await p.evaluate(() => { const g = GM.ren().getContext(), b = new Uint8Array(4), one = () => { const t = performance.now(); GM.raw(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); return performance.now() - t; }; one(); return Math.min(one(), one()); }); best[q] = Math.min(best[q] ?? 1e9, t); }
   res[v] = best; console.log(v, Object.entries(best).map(([q, t]) => `${q} ${Math.round(t)} ms, ${(t / best.Low).toFixed(2)}`).join('  '));
  }
  return end();
 }
 if (want[0] === 'leak') {
  const r = await p.evaluate(async () => {
   const ren = GM.ren(), out = {}, count = () => { GM.raw(); GM.raw(); return ren.info.memory.textures; };
   GM.pic.level('High'); GM.house(5); count(); GM.house(12); const a = count(); for (let i = 0; i < 4; i++) { GM.house(5); count(); GM.house(12); count(); } out.house = [a, count()];
   const b = count(); for (let i = 0; i < 6; i++) { for (const s of [0.5, 0.8, 1]) { GM.S.res = s; dispatchEvent(new Event('resize')); count(); } } out.size = [b, count()];
   for (let i = 0; i < 4; i++) for (const q of ['Low', 'Medium', 'High']) { GM.pic.level(q); count(); } out.level = [b, count()]; GM.pic.level('Low'); out.low = [b, count()]; out.gl = ren.getContext().getError(); return out;
  });
  console.log(JSON.stringify(r)); for (const k of ['house', 'size', 'level']) ok(r[k][0] === r[k][1], `${k}: as many pictures in memory as before (${r[k]})`); ok(r.low[1] < r.low[0], `Low gives the memory back (${r.low})`); ok(!r.gl, 'the card reports no error'); return end();
 }
 if (want[0] === 'air') {
  await level('High'); for (const v of ['shaft', 'shaft2']) { await p.evaluate(SHOTS[v]); const r = await p.evaluate(() => { const g = GM.ren().getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, a = GM.G.all[1], shot = on => { a.rig.shade.visible = a.rig.hatShade.visible = on; GM.W.lights.forEach(l => (l.light.shadow.needsUpdate = true)); GM.raw(); const b = new Uint8Array(w * h * 4); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, b); return b; }; GM.pic.part(3); shot(true); const A = shot(true), B = shot(false); GM.pic.part(0); let n = 0; for (let i = 0; i < A.length; i += 4) if (B[i] > 40 && A[i] < B[i] * 0.8) n++; return (100 * n) / (w * h); }); ok(r > 2, `${v}: nobody is seen, but the lit air gets darker behind them on ${r.toFixed(1)} % of the picture`); }
  return end();
 }
 await level(Q);
 for (const n of want.length ? want : Object.keys(SHOTS)) {
  const k = await p.evaluate(SHOTS[n]); await p.evaluate(k => { document.getElementById('menu').hidden = true; document.getElementById('hud').hidden = k !== 'hud'; for (let i = 0; i < 3; i++) { GM.W.lights.forEach(l => (l.light.shadow.needsUpdate = true)); if (k !== 'hud') GM.raw(); else GM.frame(0.0001, 1); } }, k === 'hud' ? 'hud' : '');
  await p.screenshot({path: `${OUT}${TAG}-${n}.png`}); console.log(n);
 }
 await end();
})();
