// page side helpers
window.HX = (() => {
 const {P, G, M, TR, V, CARS} = rig, H = Math.hypot, v = new V.Vector3();
 let T = 1000;
 rig.OPT.intro = 0; rig.GPU.soft = false;
 document.getElementById('menu').hidden = true;
 const o = {bad: [], did: [], but: null, quiet: true, calm: true};
 const on = () => P.filter(p => p.on);
 o.on = on;
 o.tick = (I = [], pose = true) => {
  if (o.quiet) {
   G.spawnT = G.raidT = 9999;
   if (G.hunt) G.hunt.t = 9999;
   for (const m of M) if (m !== o.but && m.s !== 'dead') m.s = 'off';
   if (rig.RA.length) rig.clearRaiders();
  }
  if (o.calm) for (const q of P) if (q.on && q.mode !== 'dead' && q.mode !== 'down') q.hp = 100;
  rig.tick(1 / 60, on().map((_, i) => ({...rig.none(), ...(I[i] || {})})));
  if (pose) rig.pose((T += 1000 / 60), 1 / 60); else T += 1000 / 60;
 };
 o.step = (n, I, each) => { for (let i = 0; i < n; i++) { o.tick(typeof I === 'function' ? I(i) : I); if (each && each(i) === false) return i; } return n; };
 o.draw = () => rig.render((T += 1), 1e-4);
 o.near = c => H(c.p.x - TR.p.x, c.p.z - TR.p.z);
 o.car = t => CARS.filter(c => c.type === t && o.near(c) < 60).sort((a, b) => o.near(a) - o.near(b))[0];
 o.yard = (who, build = 1) => { rig.join(who); rig.OPT.build = build; rig.trip(0); for (let i = 0; i < 20; i++) o.tick(); };
 // stand somebody at x,z (axes of B) looking at tx,tz
 o.put = (q, B, x, z, tx, tz) => {
  B.toWorld(v.set(x, 0, z), v); const a = v.x, b = v.z;
  B.toWorld(v.set(tx, 0, tz), v);
  Object.assign(q, {mode: 'foot', seat: -1, car: null, x: a, z: b, y: undefined, yaw: Math.atan2(a - v.x, b - v.z), pitch: -0.3, vx: 0, vz: 0, vy: 0, mv: null, scan: false, cr: false, hold: 0, lock: false, safe: 99, lamp: true, sw: 0, menu: null});
 };
 o.atWheel = (q, c, i) => o.put(q, c, c.wh[i].x * 1.9, c.wh[i].z, c.wh[i].x, c.wh[i].z);
 o.CAP = {pickup: [1.003, 2.09], jeep: [0.936, 0.75], bus: [1.023, 1.15]};
 o.atTank = (q, c, side = -1) => { if (!c) return o.put(q, TR, -2.06, 1.72, -1.325, 1.76); const t = TR.tanksOf(c)[side > 0 ? 1 : 0].m.n; o.put(q, c, t[0] + side * 0.75, t[2] - side * -0.04, t[0], t[2]); };
 o.atNose = q => o.put(q, TR, 0.3, -3.98, 0, -2.4);
 o.give = (q, k, a = {}) => { const it = rig.addItem(k, q.x, q.z, {temp: true, ...a}); it.by = q; q.carry = it; it.g.visible = false; return it; };
 o.petrol = () => { let s = TR.fuel; for (const c of CARS) s += c.fuel; for (const i of rig.items) if (i.k === 'can' && !i.gone) s += i.L || 0; return s; };
 o.nan = () => { const b = []; for (const q of on()) for (const k of ['x', 'y', 'z', 'yaw', 'hp', 'hold']) if (q[k] !== undefined && !Number.isFinite(q[k])) b.push('p' + q.i + '.' + k); for (const c of CARS) if (!Number.isFinite(c.p.x + c.p.y + c.p.z + c.q.x + c.fuel)) b.push(c.type); if (!Number.isFinite(TR.p.x + TR.p.y + TR.fuel)) b.push('TR'); return b; };
 o.is = (n, f) => { const t = performance.now(); try { f(); } catch (e) { o.bad.push(n + ': ' + (e.stack || e).slice(0, 400)); } o.did.push('-- ' + n + ' ' + ((performance.now() - t) / 1000).toFixed(1) + ' s'); };
 o.say = t => o.did.push(t);
 return o;
})();
