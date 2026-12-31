// Plays the game in steps and measures. node test/play.cjs [feel rules quick full all]
const {open, ok} = require('./lib.cjs');
const T = {
 // moving, noise, things, guns, the last hit
 feel: () => {
  const o = {}, G = GM.G, run = n => { for (let i = 0; i < n; i++) GM.tick(); }, calm = () => G.all.forEach(a => a.brain && Object.assign(a.brain, {wait: 999, plan: 'rest', way: []}));
  const speed = (keys, n = 60) => { GM.begin('test', 'Hider'); calm(); G.all[1].on = 'out'; GM.put(G.me, 0, 0.05, 36); G.me.look = 0; run(5); for (const k of keys) GM.keys[k] = true; run(15); G.stats = {}; const z = G.me.p1.z; run(n); for (const k of keys) GM.keys[k] = false; const r = {v: ((z - G.me.p1.z) / n) * 60, steps: G.stats.step || 0}; run(40); return r; };
  o.creep = speed(['KeyW', 'KeyC']); o.walk = speed(['KeyW']); o.sprint = speed(['KeyW', 'ShiftLeft']);
  // the foot on the ground does not slide: how far it moves while it stands
  GM.begin('test', 'Hider'); calm(); G.all[1].on = 'out'; GM.put(G.me, 0, 0.05, 36); G.me.look = 0; GM.keys.KeyW = true; run(40); let slide = 0, prev = null, n = 0; for (let i = 0; i < 50; i++) { GM.tick(); GM.place(G.me, 1); G.me.rig.root.updateMatrixWorld(true); const f = GM.V().setFromMatrixPosition(G.me.rig.bones.footR.matrixWorld), q = G.me.phase; if (q > 0.02 && q < GM.CLIPS.jog.stand - 0.03) { if (prev) { slide = Math.max(slide, Math.hypot(f.x - prev.x, f.z - prev.z)); n++; } prev = f; } else prev = null; } GM.keys.KeyW = false; o.slide = slide; o.slideN = n; o.stand = [GM.CLIPS.jog.stand, GM.CLIPS.jog.way, GM.CLIPS.jog.off, GM.CLIPS.sprint.stand, GM.CLIPS.sprint.way];
  // walk into a chair
  GM.begin('test', 'Hider'); calm(); G.all[1].on = 'out'; const ch = GM.W.addProp('chair', 0, 0, 24, 0); run(10); GM.put(G.me, 0, 0.05, 32); G.me.look = 0; G.stats = {}; const c0 = ch.p1.clone(); GM.keys.KeyW = true; run(50); GM.keys.KeyW = false; o.chair = ch.p1.distanceTo(c0); o.chairNoise = G.stats.thing || 0;
  // all things lie still when nobody touches them
  GM.begin('test', 'Hunter'); calm(); G.all.slice(1).forEach(a => (a.on = 'out')); run(200); o.awake = GM.W.props.filter(p => !p.body.isSleeping()).map(p => p.name); o.moved = GM.W.props.filter(p => Math.hypot(p.p1.x - p.home[0], p.p1.y - p.home[1], p.p1.z - p.home[2]) > 0.4).map(p => p.name + ' ' + p.home.slice(0, 3)); o.things = GM.W.props.length;
  // a shot at a vase and at a chair
  const at = (p, h) => { const e = GM.eye(G.me), d = p.clone().setY(p.y + h).sub(e).normalize(); G.me.gun.wait = 0; return GM.shoot(G.me, d); };
  const v = GM.W.addProp('vase', 0, 0, 20), c2 = GM.W.addProp('chair', 5, 0, 20); GM.put(G.me, 0, 0.05, 34); run(20); const before = GM.W.props.length; at(v.p1, 0.9); run(2); o.vaseBroke = GM.W.props.length === before - 1; const c20 = c2.p1.clone(); at(c2.p1, 3.5); run(40); o.shotChair = c2.p1.distanceTo(c20);
  // a wall stops a shot, two hits and the body goes limp
  const h = G.all[1]; GM.become(h, 'Hider'); h.brain.wait = 999; GM.put(h, -30, 0.05, 8); GM.put(G.me, -14, 0.05, 8); G.me.guns.shotgun.ammo = 5; run(3); at(h.p1, 3); o.wall = h.hp; GM.put(h, 0, 0.05, 10); GM.put(G.me, 0, 0.05, 20); run(3); at(h.p1, 3); o.one = h.hp; o.oneOn = h.on; run(30); GM.put(h, 0, 0.05, 10); h.brain.plan = 'rest'; h.brain.wait = 999; run(1); at(h.p1, 3); run(60); GM.put(h, 0, 0.05, 10); h.brain.plan = 'rest'; h.brain.wait = 999; run(1); at(h.p1, 3); run(60); GM.put(h, 0, 0.05, 10); h.brain.plan = 'rest'; h.brain.wait = 999; run(1); at(h.p1, 3); o.two = h.on; const p0 = h.p1.clone(); let far = 0, high = 0, fast = 0, gap = 0; for (let i = 0; i < 130; i++) { GM.tick(); if (h.limp) { const B = h.limp.B, m = B.chest.p1; far = Math.max(far, Math.hypot(m.x - p0.x, m.z - p0.z)); high = Math.max(high, m.y); for (const b of Object.values(B)) fast = Math.max(fast, b.p1.distanceTo(b.p0) * 60); gap = Math.max(gap, Math.abs(B.shinL.p1.distanceTo(B.legL.p1) - 1.42)); } } o.limp = {far, high, fast, gap, low: h.limp && Math.min(...Object.values(h.limp.B).map(b => b.p1.y))}; run(120); o.back = h.on;
  // creep under the long table and stay low there
  GM.begin('test', 'Hider'); calm(); GM.W.props.filter(p => /chair/.test(p.name)).forEach(p => p.body.setTranslation({x: 0, y: 1, z: 0}, true)); GM.put(G.me, -36, 0.05, 30); run(3); G.me.look = 0; GM.keys.KeyC = GM.keys.KeyW = true; run(60); GM.keys.KeyC = GM.keys.KeyW = false; run(10); o.under = {z: G.me.p1.z, y: G.me.p1.y, h: G.me.h};
  // up the stairs
  GM.put(G.me, 0, 0.05, -8); G.me.look = 0; GM.keys.KeyW = true; run(110); GM.keys.KeyW = false; o.stairs = {y: G.me.p1.y, z: G.me.p1.z};
  // through a shut door, and it falls shut again
  GM.begin('test', 'Hider'); calm(); G.all[1].on = 'out'; const d = GM.W.doors[0]; GM.put(G.me, -46, 0.05, -8); G.me.look = Math.PI; run(5); GM.keys.KeyW = true; let wide = 0; for (let i = 0; i < 60; i++) { GM.tick(); wide = Math.max(wide, Math.abs(d.open)); } GM.keys.KeyW = false; o.door = {z: G.me.p1.z, wide}; GM.put(G.me, 0, 0.05, 30); run(420); o.doorShut = Math.abs(d.open);
  return o;
 },
 // levers, finale, turncoats, giggle, clock
 rules: () => {
  const o = {}, G = GM.G, run = n => { for (let i = 0; i < n; i++) GM.tick(); }, still = () => G.all.forEach(a => a.brain && Object.assign(a, {on: a.team === 'Hunter' ? 'alive' : a.on}) && (a.brain = Object.assign(a.brain, {wait: 9999})));
  GM.CFG.HideTime = 10; GM.begin('quick', 'Hider'); o.start = [G.phase, G.all.length, G.all.filter(a => a.team === 'Hunter').length]; run(600); run(5); o.hunt = G.phase; const hunter = G.all.find(a => a.team === 'Hunter');
  const freeze = () => G.all.forEach(a => { if (a.brain) { a.brain = Object.assign(a.brain, {plan: 'rest', wait: 9999, way: [], fresh: null}); } });
  GM.put(hunter, 0, 0.05, 36); let n = 0; for (const l of GM.W.levers.slice(0, 4).map(l => (l.job = 'lever', l))) { freeze(); GM.put(hunter, 10, 0.05, 38); hunter.gun.wait = 9; GM.put(G.me, l.stand.x, l.stand.y + 0.05, l.stand.z); G.me.hp = 100; GM.keys.KeyE = true; for (let i = 0; i < 200 && !l.on; i++) { if (!i) G.charge = 0; GM.tick(); n++; hunter.gun.wait = 9; } GM.keys.KeyE = false; run(2); } o.pulled = G.pulled; o.leverSteps = n / 3; o.final = G.phase; o.rifle = G.me.gun?.k; o.pressed = GM.W.levers.filter(l => l.on).length;
  hunter.on === 'alive' && (GM.hurt(hunter, G.me, 100, hunter.p1.clone().setY(3), GM.V(0, 0, 1))); run(200); o.end = [G.phase, G.result?.who];
  GM.begin('quick', 'Hunter'); run(620); const v = G.all.find(a => a.team === 'Hider'); v.shield = 0; GM.hurt(v, G.me, 60, v.p1.clone().setY(3), GM.V(0, 0, 1)); run(40); o.oneHit = v.on; GM.hurt(v, G.me, 60, v.p1.clone().setY(3), GM.V(0, 0, 1)); run(40); GM.hurt(v, G.me, 60, v.p1.clone().setY(3), GM.V(0, 0, 1)); run(40); GM.hurt(v, G.me, 60, v.p1.clone().setY(3), GM.V(0, 0, 1)); run(410); o.turncoat = [v.team, v.on, Object.keys(v.guns).join()];
  GM.begin('quick', 'Hider'); run(620); G.all.forEach(a => { if (a.team === 'Hunter') a.on = 'wait', a.downT = 1e9; }); GM.put(G.me, -57, 0.05, 38); G.stats = {}; run(60 * 17); o.giggle = G.stats.giggle || 0; G.t = 0.01; run(3); o.time = [G.phase, G.result?.who];
  // found by the breaker on 30 Dec: changing guns is no way round the wait, a turncoat comes back in the finale too, a bot does shoot at a giggle, hunters do not hear each other
  GM.begin('test', 'Hunter'); run(30); GM.shoot(G.me); GM.hold(G.me, 'revolver'); run(1); GM.hold(G.me, 'shotgun'); o.wait = G.me.gun.wait;
  GM.begin('quick', 'Hider'); run(620); for (const a of G.all) { a.brain = null; a.inp = {}; a.steady = 1e9; } const h2 = G.all.find(a => a.team === 'Hunter'); G.me.shield = 0; for (let i = 0; i < 3; i++) { GM.hurt(G.me, h2, 60, G.me.p1.clone().setY(3), GM.V(0, 0, 1)); run(40); } GM.hurt(G.me, h2, 60, G.me.p1.clone().setY(3), GM.V(0, 0, 1)); G.phase = 'final'; G.t = 60; run(420); o.late = [G.me.team, G.me.on];
  let guess = 0; for (let k = 0; k < 25; k++) { GM.begin('test', 'Hider'); const b = G.all[1]; GM.put(G.me, 0, 0.05, 10); GM.put(b, 0, 0.05, 24); b.look = 0; run(30); b.brain.took = 0; GM.noise(G.me.p1.clone().setY(4), 46, 'giggle', G.me, 'giggle'); const s = G.stats.shots || 0; run(75); if ((G.stats.shots || 0) > s) guess++; } o.guess = guess;
  GM.begin('full', 'Hider', true); const hs = G.all.filter(a => a.team === 'Hunter'); hs[0].brain.fresh = null; GM.noise(hs[1].p1.clone(), 60, 'step', hs[1], 'stepWood'); o.deaf = !hs[0].brain.fresh;
  o.sounds = ['stepWood', 'stepRug', 'wood', 'glass', 'metal', 'soft', 'giggle', 'shotgun', 'revolver', 'rifle', 'crash', 'lever', 'tick', 'click', 'shell', 'pump', 'pop', 'boing', 'hit', 'whirr', 'win', 'lose', 'bell', 'finale'].filter(k => !GM.has(k)); o.lua = GM.luau().length;
  return o;
 }
};
/** bots only, whole rounds */
const rounds = (mode, count) => {
 const G = GM.G, o = {n: 0, hider: 0, open: 0, len: 0, levers: 0, final: 0, shots: 0, downs: 0, ms: 0, stuck: 0};
 for (let r = 0; r < count; r++) {
  GM.startRound(mode, 'Hider', true); let i = 0, fin = 0; const t = performance.now(), lim = 60 * 400;
  while (G.phase !== 'over' && i++ < lim) { GM.step(); GM.W.step((a, b) => a.kind && GM.S.pn(a, b)); if (G.phase === 'final') fin = 1; for (const a of G.all) if (!isFinite(a.p1.x) || a.p1.y < -2 || Math.abs(a.p1.x) > 60 || Math.abs(a.p1.z) > 42) o.stuck++; }
  o.ms += (performance.now() - t) / i; o.n++; o.open += G.phase !== 'over'; o.hider += G.result?.who === 'Hider'; o.len += i / 60; o.levers += G.pulled; o.final += fin; o.shots += G.stats.shots || 0; o.downs += G.stats.downs || 0;
 }
 for (const k of ['len', 'levers', 'shots', 'downs', 'ms']) o[k] = +(o[k] / o.n).toFixed(2); return o;
};
(async () => {
 const what = process.argv[2] || 'all', {p, end} = await open(320, 180); await p.evaluate(() => GM.sound());
 if (/feel|all/.test(what)) {
  const r = await p.evaluate(`(${T.feel})()`); console.log(JSON.stringify(r)); const near = (a, b, d) => Math.abs(a - b) < d;
  ok(near(r.creep.v, 10.5, 1) && r.creep.steps === 0, 'creeping: 10.5 studs a second and not one step to hear'); ok(near(r.walk.v, 19, 1.4) && r.walk.steps > 1, 'walking can be heard'); ok(near(r.sprint.v, 27, 2) && r.sprint.steps > 2, 'sprinting can be heard'); ok(r.slide < 0.029 && r.slideN > 3, 'a foot that stands does not slide');
  ok(r.chair > 1.5 && r.chairNoise > 0, 'a chair moves and makes a noise when walked into'); ok(!r.awake.length && !r.moved.length, 'things lie still when nobody touches them: ' + r.moved + ' ' + r.awake); ok(r.vaseBroke, 'a vase breaks when shot'); ok(r.shotChair > 1 && r.shotChair < 30, 'a chair flies when shot');
  ok(r.wall === 100, 'a wall stops a shot'); ok(r.one > 0 && r.one < 100 && r.oneOn === 'alive', 'one hit does not end it'); ok(r.two === 'limp' && r.limp.far > 2 && r.limp.far < 45 && r.limp.high < 16 && r.limp.gap < 0.5 && r.limp.low > -0.5, 'the fourth one: jerk, limp, stays in one piece'); ok(r.back === 'alive', 'comes back in the physics room');
  ok(r.under.h < 4 && r.under.z < 25 && r.under.z > 18, 'one can creep under the table and stays low'); ok(r.stairs.y > 5.8, 'up the stairs'); ok(r.door.z > 3 && r.door.wide > 0.5 && r.doorShut < 0.25, 'a door swings open and falls shut');
 }
 if (/rules|all/.test(what)) {
  const r = await p.evaluate(`(${T.rules})()`); console.log(JSON.stringify(r));
  ok(r.start.join() === 'hide,4,1' && r.hunt === 'hunt', 'quick round: 4 players, 1 hunter, hiding first'); ok(r.pulled === 4 && r.final === 'final' && r.rifle === 'rifle', 'four jobs bring the finale and a rifle'); ok(r.end.join() === 'over,Hider', 'all robots down: hiders win'); ok(r.oneHit === 'alive' && r.turncoat.join('|') === 'Hunter|alive|tommy,revolver', 'a hider who is hit four times comes back as a weak robot'); ok(r.wait > 0.8, 'changing guns does not skip the wait'); ok(r.late.join() === 'Hunter,alive', 'hit just before the finale: still comes back as a hunter'); ok(r.guess >= 1 && r.guess <= 16, 'a bot sometimes shoots at a giggle: ' + r.guess + ' of 25'); ok(r.deaf, 'hunters do not run after each other'); ok(!r.sounds.length, 'every sound is there: ' + r.sounds); ok(r.giggle > 0 && r.time.join() === 'over,Hunter', 'camping makes you giggle, time up: hunters win');
 }
 for (const m of ['quick', 'full']) if (what === m || what === 'all') { const n = +process.argv[3] || 6, r = await p.evaluate(`GM.S.pn = GM.noiseOf, (${rounds})('${m}', ${n})`); console.log(m, JSON.stringify(r)); ok(!r.open && !r.stuck, m + ': every round comes to an end, nobody leaves the house'); }
 await end();
})();
