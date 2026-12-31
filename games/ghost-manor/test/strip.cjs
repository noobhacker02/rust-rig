// Film strips: eight pictures in a row of something that moves. node test/strip.cjs [names] -> test/out/strip-name.png
const {open} = require('./lib.cjs'), {execFileSync} = require('child_process'), path = require('path');
const FILMS = {
 // [before, what happens at picture i, steps between two pictures]
 hit: [() => { GM.begin('test', 'Hunter'); const G = GM.G, h = G.all[1]; G.all.slice(1).forEach(a => { a.brain = null; a.inp = {}; GM.put(a, 0, 40, 0); }); GM.put(h, 0.5, 0.05, 12); h.yaw = Math.PI; GM.put(G.me, 0, 0.05, 20); G.me.look = 0; G.me.pitch = -0.1; h.hp = 20; for (let i = 0; i < 40; i++) GM.tick(); }, i => { if (i === 1) { GM.G.all[1].hp = 20; GM.shoot(GM.G.me); } }, 7],
 rifle: [() => { GM.begin('test', 'Hunter'); const m = GM.G.me; GM.put(m, 0, 0.05, 23); GM.G.all.slice(1).forEach(a => { a.brain = null; a.inp = {}; GM.put(a, 0, 40, 0); }); m.guns.rifle = {k: 'rifle', ammo: 4}; GM.hold(m, 'rifle'); for (let i = 0; i < 90; i++) { GM.tick(); GM.frame(1 / 60, 1); } }, i => { if (i === 1) GM.shoot(GM.G.me); }, 8],
 reload: [() => { GM.begin('test', 'Hunter'); const m = GM.G.me; GM.put(m, 0, 0.05, 23); GM.G.all.slice(1).forEach(a => { a.brain = null; a.inp = {}; GM.put(a, 0, 40, 0); }); GM.hold(m, 'revolver'); m.gun.ammo = 1; for (let i = 0; i < 60; i++) GM.tick(); }, i => { if (i === 1) GM.reload(GM.G.me); }, 15],
 land: [() => { GM.begin('test', 'Hider'); const G = GM.G, m = G.me; G.all.slice(1).forEach(a => { a.brain = null; a.inp = {}; GM.put(a, 0, 40, 0); }); GM.put(m, 0, 6, 12); m.yaw = m.look = Math.PI - 0.6; m.green = GM.W.now + 9; m.ground = false; GM.S.fix = [[0, 4, 21], [0, 2.6, 12]]; }, () => {}, 4],
 turn: [() => { GM.begin('test', 'Hider'); const G = GM.G, m = G.me; G.all.slice(1).forEach(a => { a.brain = null; a.inp = {}; GM.put(a, 0, 40, 0); }); GM.put(m, -9, 0.05, 12); m.green = GM.W.now + 9; GM.S.fix = [[0, 5, 24], [0, 2.6, 12]]; GM.G.me = null; m.me = false; m.brain = null; }, i => { const m = GM.G.all[0]; m.inp = {x: i < 4 ? 1 : -1, z: 0, sprint: true}; }, 9]
};
(async () => {
 const want = process.argv.slice(2), {p, end} = await open(640, 360);
 for (const n of want.length ? want : Object.keys(FILMS)) {
  const [pre, at, gap] = FILMS[n], out = [];
  await p.evaluate(`(() => { GM.S.fix = null; (${pre})(); })()`);
  for (let i = 0; i < 8; i++) { await p.evaluate(`(() => { (${at})(${i}); const F = GM.S.fix; for (let k = 0; k < ${gap}; k++) { GM.tick(); if (!F && k % 3 === 0) GM.pose(0.05); } if (F) { GM.drawAll(1, null, false); GM.camTo(...F); GM.raw(); } else GM.frame(0.001, 1); })()`); const f = path.join(__dirname, 'out', `f-${n}${i}.png`); await p.screenshot({path: f}); out.push('-i', f); }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...out, '-filter_complex', 'xstack=inputs=8:layout=0_0|w0_0|0_h0|w0_h0|0_h0+h1|w0_h0+h1|0_h0+h1+h2|w0_h0+h1+h2', path.join(__dirname, 'out', `strip-${n}.png`)]);
 }
 await end();
})();
