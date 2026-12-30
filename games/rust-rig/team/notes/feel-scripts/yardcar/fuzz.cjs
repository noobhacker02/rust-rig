const {go, print} = require('./lib2.cjs');
const seed = +process.argv[2] || 7;
go(async p => {
 const r = await p.evaluate(async seed => {
  const X = HX, {P, G, TR, CARS, V, YARD} = rig, say = X.say, F = x => (+x).toFixed(2), H = Math.hypot;
  let s = seed; const R = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(R() * a.length)];
  const t0 = performance.now(), done = {}, errs = new Map(); let rounds = 0, stuck = new Map();
  while (performance.now() - t0 < 75000) {
   rounds++;
   const yard = R() < 0.7, log = [];
   try {
    if (yard) X.yard(['km', 'p1', 'p2', 'p3'], 1); else { rig.join(['km', 'p1', 'p2', 'p3']); rig.start(1); X.step(5); for (const [t, d] of [['pickup', 7], ['jeep', 12]]) rig.addCar(t, TR.p.x + d, TR.p.z, TR.yaw, {fuel: 5}); for (const k of ['fl', 'rr']) if (R() < 0.5) TR.hurt(k, 999); }
    X.calm = R() < 0.6;
    const on = P.filter(q => q.on), plan = on.map(() => ({u: 0, I: {}}));
    let s0 = X.petrol();
    for (let i = 0; i < 700; i++) {
     on.forEach((q, k) => {
      const L = plan[k];
      if (--L.u > 0) return;
      L.u = 10 + Math.floor(R() * 90);
      const a = R(), c = pick(CARS.filter(c => X.near(c) < 60));
      if (q.mode === 'foot' && !q.gr && a < 0.45 && c) {
       const w = pick(['wheel', 'tank', 'truck', 'nose', 'cnose']); L.w = w;
       const keep = q.carry;
       if (w === 'wheel') X.atWheel(q, c, Math.floor(R() * 4)); if (w === 'tank') X.atTank(q, c, pick([-1, 1])); if (w === 'truck') X.atTank(q); if (w === 'nose') X.atNose(q); if (w === 'cnose') X.put(q, c, 0, c.K.z0 - 0.6, 0, 0);
       if (!keep && R() < 0.6) { const k = w === 'nose' ? 'engine' : w === 'wheel' ? null : 'can'; if (k && !(k === 'engine' && !TR.gone.engine)) { const f = rig.items.find(o => o.k === k && !o.gone && !o.by); if (f) { f.by = q; q.carry = f; f.g.visible = false; } } }
       if (!yard) rig.gain?.(q, 'part', 2);
       L.I = {use: true};
      } else if (a < 0.6) L.I = {use: true};
      else if (a < 0.66) { if (R() < 0.5) rig.knock(q, 3, 3, 3, 1); L.I = {use: true}; }
      else if (a < 0.72 && c && q.mode === 'foot') { const i = c.seats.findIndex((_, i) => !c.who[i]); if (i >= 0) { q.enterCar(c, i); c.on = true; } L.I = {gas: R() * 2 - 0.6, mx: R() * 2 - 1}; }
      else if (a < 0.78) { q.hp = 0; if (!X.calm && q.mode === 'foot') rig.goDown(q); L.I = {}; }
      else if (a < 0.84) L.I = {alt: true};
      else if (a < 0.9) L.I = {fire: true, use: R() < 0.5};
      else if (a < 0.95) L.I = {menu: true, bag: true, down: true};
      else L.I = {mx: R() * 2 - 1, my: R() * 2 - 1, jump: R() < 0.3, cr: R() < 0.2};
      log.push([i, k, L.w, Object.keys(L.I).join()].join(':'));
     });
     if (R() < 0.002) { const c = pick(CARS); if (c) R() < 0.4 ? c.blow() : c.loseWheel(c.wh[Math.floor(R() * 4)]); log.push(i + ':car'); }
     X.tick(plan.map(l => ({...l.I, use: l.I.use && R() > 0.02})), i % 2 === 0);
     const n = X.nan(); if (n.length) throw new Error('NaN ' + n);
     for (const q of on) if (q.wj) done[q.wj.job + ':' + q.wj.k] = (done[q.wj.job + ':' + q.wj.k] || 0) + 1;
     for (const c of CARS) if (c.fuel > c.K.tank + 0.02 || c.fuel < 0) throw new Error('fuel ' + c.fuel);
     if (TR.fuel > (TR.tank || 100) + 0.02) throw new Error('truck fuel ' + TR.fuel);
    }
    const s1 = X.petrol(); if (yard && s1 > s0 + 0.1) { const m = 'petrol out of nothing'; errs.set(m, (errs.get(m) || '') + ` r${rounds} ${F(s0)}->${F(s1)}`); }
    // two wheels at the place of one, or a wheel nowhere
    for (const c of CARS) for (const w of c.wh) if (!w.off && w.o.parent !== c.g) { const m = 'wheel on but not on the car'; errs.set(m, 1); }
    // hands free again?
    X.step(400, []); X.calm = true;
    for (const q of on) if (q.mode === 'foot' && !q.menu && (q.wj || q.hold > 0)) { const m = `stuck wj ${q.wj?.job} hold ${F(q.hold)} ms ${q.ms}`; errs.set(m, (errs.get(m) || 0) + 1); }
    for (const q of on) { const tl = Object.entries(q.H?.tools || {}).filter(([k, g]) => g?.visible && g.parent?.visible).map(x => x[0]); if (q.mode === 'foot' && tl.length) { const m = 'tool stays: ' + tl; errs.set(m, (errs.get(m) || 0) + 1); } }
   } catch (e) { const m = String(e.stack || e).slice(0, 260); if (!errs.has(m)) errs.set(m, `round ${rounds} ${log.slice(-10).join(' ')}`); }
  }
  say(`${rounds} rounds, jobs ${JSON.stringify(done)}`);
  for (const [k, v] of errs) X.bad.push(k + ' | ' + v);
  return {did: X.did, bad: X.bad};
 }, seed);
 print(r);
});
