// Pictures to look at: node test/look.cjs [names]
const {open, OUT} = require('./lib.cjs');
const SHOTS = {
 hall: () => GM.camTo([0, 7, 38], [0, 5, -20]), lounge: () => GM.camTo([26, 6.5, 36], [50, 4, 12]), clock: () => GM.camTo([44, 6, 27], [24, 5, 12]), dining: () => GM.camTo([-26, 7, 38], [-46, 3, 16]), library: () => GM.camTo([-26, 7, -5], [-50, 4, -30]), study: () => GM.camTo([27, 7, -8], [50, 3, -28]), landing: () => GM.camTo([12, 11, -36], [-4, 2, 0]),
 armour: () => GM.camTo([6, 5, 30], [19, 3, 20]), sideboard: () => GM.camTo([-47, 6.4, 27], [-57, 3.6, 21]), ltable: () => GM.camTo([-36, 6, -14], [-41.5, 3.4, -21]), desk: () => GM.camTo([44, 6.4, -17], [46.5, 3.6, -26]), sofa: () => GM.camTo([35, 5.4, 15], [41, 2, 22]), table: () => GM.camTo([-30, 6.6, 14], [-39, 3.6, 22]),
 ghost: () => { GM.begin('test', 'Hider'); GM.keys.KeyW = true; for (let i = 0; i < 40; i++) GM.tick(); GM.keys.KeyW = false; GM.frame(0.02, 1); return 'hud'; },
 ghosts: () => { GM.begin('test', 'Hider'); const m = GM.G.me; GM.put(m, 0, 0.05, 20); m.look = 0.2; GM.keys.KeyW = GM.keys.ShiftLeft = true; for (let i = 0; i < 31; i++) GM.tick(); GM.keys.KeyW = GM.keys.ShiftLeft = false; GM.frame(0.02, 1); GM.camTo([5, 4, 12], [m.p1.x, 3, m.p1.z]); return 'raw'; },
 green: () => { GM.begin('test', 'Hunter'); const G = GM.G; G.all.forEach((a, i) => { a.brain && (a.brain.wait = 99); if (i) { GM.put(a, i * 4 - 8, 0.05, 14); a.yaw = Math.PI + 0.4; } }); G.all[2].inp = {}; for (let i = 0; i < 30; i++) GM.tick(); GM.drawAll(1, null, true); GM.camTo([0, 5, 25], [0, 3, 14]); return 'raw'; },
 robots: () => { GM.begin('full', 'Hider'); const G = GM.G; const r = G.all.filter(a => a.team === 'Hunter'); GM.put(r[0], -2, 0.05, 14); GM.put(r[1], 3, 0.05, 15); r[0].yaw = r[0].look = Math.PI + 0.5; r[1].yaw = r[1].look = Math.PI - 0.9; for (let i = 0; i < 3; i++) GM.tick(); GM.drawAll(1, null, false); GM.camTo([0, 5, 24], [0, 3, 14]); return 'raw'; },
 gun: () => { GM.begin('test', 'Hunter'); const m = GM.G.me; GM.put(m, 34, 0.05, 12); m.look = -2.2; for (let i = 0; i < 40; i++) GM.tick(); GM.frame(0.3, 1); GM.frame(0.3, 1); return 'hud'; },
 shot: () => { GM.begin('test', 'Hunter'); const m = GM.G.me; GM.put(m, 38, 0.05, 1); m.look = Math.PI; m.pitch = -0.1; for (let i = 0; i < 40; i++) GM.tick(); GM.frame(0.3, 1); GM.setFire(true); for (let i = 0; i < 3; i++) GM.tick(); GM.frame(0.012, 1); return 'hud'; },
 shadow: () => { GM.begin('test', 'Hunter'); const G = GM.G, a = G.all[1]; G.all.slice(1).forEach(b => (b.brain.wait = 99)); GM.put(a, 47, 0.05, 18); a.yaw = 0.6; for (let i = 0; i < 5; i++) GM.tick(); GM.put(G.me, 46, 0.05, 30); G.me.look = 0.95; GM.frame(0.3, 1); GM.frame(0.3, 1); return 'hud'; },
 run: () => { GM.begin('full', 'Hider'); const G = GM.G, r = G.all.filter(a => a.team === 'Hunter')[0]; G.phase = 'hunt'; G.t = 99; r.inp = {}; r.brain = null; GM.put(r, -8, 0.05, 14); for (let i = 0; i < 27; i++) { r.inp = {x: 1, z: 0}; r.look = -1.57; GM.tick(); } GM.drawAll(1, null, false); GM.camTo([r.p1.x + 2, 4, 23], [r.p1.x, 3, 14]); return 'raw'; },
 creep: () => { GM.begin('test', 'Hider'); const m = GM.G.me; GM.put(m, 0, 0.05, 20); m.look = 1.4; GM.keys.KeyW = GM.keys.KeyC = true; for (let i = 0; i < 40; i++) GM.tick(); GM.keys.KeyW = GM.keys.KeyC = false; GM.drawAll(1, m, true); GM.camTo([m.p1.x + 1, 4, 29], [m.p1.x, 2, m.p1.z]); return 'raw'; },
 revolver: () => { GM.begin('test', 'Hunter'); const m = GM.G.me; GM.put(m, -30, 0.05, 34); m.look = 0.6; GM.hold(m, 'revolver'); for (let i = 0; i < 40; i++) GM.tick(); GM.frame(0.3, 1); GM.frame(0.3, 1); return 'hud'; },
 aim: () => { GM.begin('test', 'Hunter'); const m = GM.G.me; GM.put(m, -30, 0.05, 34); m.look = 0.6; GM.keys.zoom = true; for (let i = 0; i < 40; i++) GM.tick(); GM.frame(0.3, 1); GM.frame(0.3, 1); GM.keys.zoom = false; return 'hud'; },
 lever: () => { GM.begin('test', 'Hider'); const m = GM.G.me, l = GM.W.levers[2]; GM.put(m, l.stand.x, 0.05, l.stand.z); m.look = Math.atan2(l.n.x, l.n.z) + 0.5; GM.keys.KeyE = true; for (let i = 0; i < 70; i++) GM.tick(); GM.keys.KeyE = false; GM.frame(0.3, 1); GM.frame(0.3, 1); return 'hud'; },
 menu: () => { document.getElementById('menu').hidden = false; return 'menu'; },
 limp: () => { GM.begin('test', 'Hunter'); const G = GM.G, a = G.all[1]; G.all.slice(1).forEach(b => (b.brain.wait = 99)); GM.put(a, 0, 0.05, 14); GM.put(G.me, 0, 0.05, 27); for (let i = 0; i < 40; i++) GM.tick(); a.hp = 10; GM.hurt(a, G.me, 60, GM.V(0, 3.5, 14), GM.V(0, 0, -1)); for (let i = 0; i < 16; i++) GM.tick(); GM.frame(0.3, 1); GM.frame(0.3, 1); return 'hud'; }
};
(async () => {
 const {p, end} = await open(+process.env.W || 960, +process.env.H || 540), want = process.argv.slice(2);
 for (const n of want.length ? want : Object.keys(SHOTS)) {
  const k = await p.evaluate(`(${SHOTS[n]})()`); await p.evaluate(k => { document.getElementById('menu').hidden = k !== 'menu'; document.getElementById('hud').hidden = k !== 'hud'; if (k !== 'hud') GM.raw(), GM.raw(); }, k);
  await p.screenshot({path: OUT + n + '.png'}); console.log(n);
 }
 await end();
})();
