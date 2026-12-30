// Raiders in a camp: the deal is kept, a refusal is answered, who comes back is shot at, and what they shout is true.
//   node test/camp.cjs          node test/camp.cjs 7 for other luck
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 160, 100, +process.argv[2] || 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR, RA} = rig,
   bad = [],
   out = {};
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1']);
  rig.start(0);
  let cs = null,
   shots = 0;
  const step = (n, f) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    G.hunt && (G.hunt.t = 9999);
    for (const m of M) m.s = 'off';
    f?.(i);
    const m0 = RA.map(r => r.mag);
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
    RA.forEach((r, j) => r.mag < m0[j] && shots++);
   }
  };
  const seat = () => P.forEach((q, i) => Object.assign(q, {mode: 'seat', seat: i, hp: 100, safe: 9, carry: null, menu: null}));
  const foot =
   (x, z, k = 0) =>
   () => {
    P.forEach((q, i) =>
     Object.assign(q, {mode: 'foot', seat: -1, car: null, x: i ? x + k : x, z, y: rig.ground(x, z), hp: 100, safe: 9, vx: 0, vz: 0, menu: null, carry: null})
    );
   };
  const blocks = () => {
   rig.start(0);
   return RA.camps.filter(c => c.camp.kind === 'block');
  };
  // ---- the gun in the hand is the gun that shoots
  const guns = new Map();
  for (const r of RA) {
   if (guns.has(r.gun) && guns.get(r.gun) !== r.w) bad.push(r.rank + ' has a ' + r.gun + ' in the hand and shoots with something else');
   guns.set(r.gun, r.w);
  }
  // ---- a deal is a deal
  for (const answer of ['pay', 'refuse']) {
   cs = blocks()[0];
   rig.resetTruck(cs.camp.s - 17, {keep: true});
   TR.fuel = 60;
   seat();
   shots = 0;
   let t = 0;
   while (!RA.deal && t++ < 60 * 20) step(1, seat);
   if (!RA.deal) {
    bad.push(answer + ': no offer in 20 seconds, they are ' + cs.st);
    continue;
   }
   const before = shots,
    ok = RA[answer](P[0]);
   shots = 0;
   let first = 0;
   for (let i = 0; i < 60 * (answer === 'pay' ? 25 : 10); i++) {
    step(1, seat);
    if (shots && !first) first = i / 60;
   }
   // paid: off you go, right past them. They step aside and that is all
   if (answer === 'pay')
    step(60 * 6, () => {
     seat();
     TR.v.set(0, TR.v.y, -9);
     TR.p.x += (rig.roadX(-TR.p.z) - TR.p.x) * 0.1;
    });
   out[answer] = {ok, before, shots, first: +first.toFixed(1), st: cs.st};
   if (!ok || before) bad.push(answer + ': shots before the answer');
   if (answer === 'pay' ? shots : !shots || first > 5) bad.push(answer + ': ' + JSON.stringify(out[answer]));
  }
  // ---- away for a minute and back: they still know how to fight
  for (const k of [0, 1, 2]) {
   rig.start(0);
   cs = RA.camps[k];
   if (!cs) break;
   const c = cs.camp;
   rig.resetTruck(c.s - 40, {keep: true});
   step(60 * 13, foot(c.x + 9, c.z + 9));
   step(60 * 60, foot(c.x, c.z + 78));
   shots = 0;
   const m0 = new Map(cs.squad.map(r => [r, 0]));
   for (let i = 0; i < 60 * 15; i++) {
    const m = cs.squad.map(r => r.mag);
    step(1, foot(c.x + 9, c.z + 9));
    cs.squad.forEach((r, j) => r.mag < m[j] && m0.set(r, m0.get(r) + 1));
   }
   const idle = cs.squad.filter(r => r.b && r.s === 'idle' && r.tgt && cs.st === 'fight').length;
   (out.back ??= []).push([c.id, cs.st, shots, idle, cs.squad.map(r => r.s + ':' + m0.get(r)).join(' ')]);
   if (idle) bad.push(c.id + ': ' + idle + ' look at you in the middle of a fight and do nothing');
  }
  // ---- what they shout: every call has its cause, and who hears it knows that place and nothing newer
  const n = {},
   sup = {all: 0, told: 0},
   jobs = [];
  // "lost" is right when nobody near sees one in the moment it is shouted. Later in the same step somebody else may see one (red once in six runs, 29 Dec)
  rig.CALLS.push = function (q) {
   if (q.kind === 'lost') q.alone = !RA.some(o => o !== q.r && o.b && o.tgt && Math.hypot(o.x - q.r.x, o.z - q.r.z) < 24);
   return Array.prototype.push.call(this, q);
  };
  const NEED = ['see', 'lost', 'reload', 'heard'];
  // four fights, two of them walked past at 15 m, partly in a house: hardly a shot there. Whoever keeps you down does not run empty in every one of them:
  // up to ten more until each shout was heard once, all of them at 13 m in the open (at 15 m ten more were no use: red twice in nine runs on 29 Dec)
  for (let seed = 0; seed < 14 && (seed < 4 || !NEED.every(k => n[k])); seed++) {
   out.fights = seed + 1;
   rig.start(0);
   cs = RA.camps[[2, 0, 2, 0][seed % 4]];
   const c = cs.camp;
   rig.resetTruck(c.s - 40, {keep: true});
   let last = rig.CALLS[rig.CALLS.length - 1],
    killed = 0,
    x = c.x + 9,
    z = c.z + 9;
   const rel = new Map(),
    lastRel = {t: -99};
   for (let i = 0; i < 60 * 45; i++) {
    const knew = new Map(cs.squad.map(r => [r, r.goal ? r.goal.x + ' ' + r.goal.z : '']));
    // in the open, then behind something far off, then from the other side
    const a = i / 60;
    x = c.x + (a < 14 ? 9 : a < 22 ? 9 + (a - 14) * 4 : a < 30 ? -10 : 9);
    z = c.z + (a < 22 ? 9 : a < 30 ? 14 : 9);
    if (seed === 2 || seed === 3) ((x += 3), (z -= 4 * Math.sin(a * 0.5)));
    step(1, foot(x, z, 1.5));
    for (const r of cs.squad) {
     if (r.rel >= 0 && !(rel.get(r) >= 0) && r.role === 'sup' && r.tgt && r.b && cs.st === 'fight' && G.t - lastRel.t > 6.1) {
      sup.all++;
      if (rig.CALLS.some(q => q.kind === 'reload' && q.r === r && G.t - q.t < 0.1)) sup.told++;
      lastRel.t = G.t;
     }
     rel.set(r, r.rel);
    }
    const k = rig.CALLS.indexOf(last) + 1;
    for (const q of rig.CALLS.slice(k)) {
     n[q.kind] = (n[q.kind] || 0) + 1;
     const r = q.r,
      real = {
       see: () => P.some(p => Math.hypot(p.x - q.x, p.z - q.z) < 1),
       lost: () => !r.tgt && q.alone,
       reload: () => r.rel >= 0,
       down: () => RA.some(o => o.s === 'dead' && Math.hypot(o.x - q.x, o.z - q.z) < 2.5),
       round: () => r.role === 'flank',
       bomb: () => G.thrown.length > 0,
       out: () => r.mag <= 0 && r.mags <= 0,
       last: () => r.fear > 0
      }[q.kind]();
     if (!real) bad.push('"' + q.kind + '" is not true');
     if (q.kind === 'see')
      for (const o of cs.squad) {
       const e = Math.hypot(o.x - r.x, o.z - r.z);
       if (o === r || !o.goal || o.tgt || !o.b) continue;
       const same = Math.hypot(o.goal.x - q.x, o.goal.z - q.z) < 0.01;
       // they may know the place already, because they saw you there themselves
       if (knew.get(o) === o.goal.x + ' ' + o.goal.z) continue;
       if (e > 26 && same) bad.push('heard from ' + e.toFixed(0) + ' m');
       if (same) n.heard = (n.heard || 0) + 1;
      }
    }
    last = rig.CALLS[rig.CALLS.length - 1];
    // the one who keeps you down dies: somebody else has the job soon
    if (!killed && a > 9 && cs.st === 'fight') {
     const s = cs.squad.find(r => r.role === 'sup' && r.b && r.s !== 'dead' && r.s !== 'rag');
     if (s && cs.squad.some(r => r !== s && r.b && r.s !== 'dead' && r.w.rg > 20)) {
      rig.hurtRaider(s, 999, 0, 0);
      killed = G.t;
     }
    }
    if (killed > 0 && G.t - killed > 3) {
     // unless those who could have run away
     const can = cs.squad.filter(r => r.b && !['dead', 'flee', 'surrender'].includes(r.s) && r.w.rg > 20);
     if (can.length) jobs.push(can.some(r => r.role === 'sup'));
     killed = -1;
    }
   }
  }
  out.calls = n;
  out.sup = sup;
  out.jobs = jobs;
  for (const k of NEED) if (!n[k]) bad.push('nobody ever shouts or hears: ' + k);
  if (jobs.length && !n.down) bad.push('somebody died and nobody said it');
  if (sup.told < sup.all * 0.8) bad.push('reloading without a word: ' + JSON.stringify(sup));
  if (jobs.includes(false)) bad.push('nobody took over: ' + jobs);
  // ---- hurt badly: some give up or run, not everybody goes on
  let gave = 0,
   all = 0;
  for (let k = 0; k < 3; k++) {
   rig.start(0);
   cs = RA.camps[k];
   if (!cs) break;
   const c = cs.camp;
   rig.resetTruck(c.s - 40, {keep: true});
   step(60 * 8, foot(c.x + 9, c.z + 9));
   for (const r of cs.squad) if (r.b && r.s !== 'dead') (all++, rig.hurtRaider(r, r.hp - 20, 1, 0));
   step(30, foot(c.x + 9, c.z + 9));
   gave += cs.squad.filter(r => r.s === 'flee' || r.s === 'surrender').length;
  }
  out.hurt = gave + ' of ' + all;
  if (!gave || gave === all) bad.push('hurt: ' + out.hurt + ' give up or run');
  // ---- out of the way of bombs, fire and the truck, but not always in time
  const open = {x: rig.roadX(210), z: -210},
   one = (x, z, i) => {
    const r = rig.spawnRaider(x, z, {rank: 'normal', gun: 'rifle'});
    Object.assign(r, {nerve: ((i % 10) + 0.5) / 10, s: 'hunt', gt: 9, goal: {x: x + 3, z}, yaw: 0});
    return r;
   },
   ten = (f, m = 10) => {
    let n = 0;
    for (let i = 0; i < m; i++) {
     rig.start(0);
     rig.clearRaiders();
     rig.resetTruck(260, {keep: true});
     n += f(i) ? 1 : 0;
    }
    return n;
   },
   away = foot(open.x + 14, open.z + 14),
   bomb = left => i => {
    const r = one(open.x, open.z, i);
    step(40, away);
    if (!r.b) return bad.push('nobody there to bomb');
    const a = i * 0.63,
     x = r.x + 2 * Math.sin(a),
     z = r.z + 2 * Math.cos(a);
    G.thrown.push({k: 'pipebomb', g: rig.gunCopy('pipebomb', 1), x, y: rig.ground(x, z) + 0.06, z, vx: 0, vy: 0, vz: 0, t: left, b: 0});
    step(Math.round(left * 60) + 20, away);
    return r.hp > 0 && r.s !== 'dead' && !rig.inWall?.(r);
   },
   // a real driver, and one who stands in the way until they notice it
   ram = v => i => {
    const r = one(open.x + ((i % 5) - 2) * 0.35, open.z, i),
     x0 = r.x;
    step(40, away);
    r.x = x0;
    r.z = open.z;
    rig.resetTruck(-(r.z + v * 2 + 3), {keep: true});
    let saw = 0;
    for (let k = 0; k < 60 * 4.5; k++) {
     P.forEach((q, j) =>
      Object.assign(q, j ? {mode: 'foot', seat: -1, x: open.x + 14, z: open.z + 30, hp: 100, safe: 9} : {mode: 'seat', seat: 0, hp: 100, safe: 9})
     );
     G.spawnT = G.raidT = 9999;
     for (const m of M) m.s = 'off';
     if (r.dodge?.kind === 'ride') saw = 1;
     if (!saw && r.s !== 'rag' && r.s !== 'dead') Object.assign(r, {x: x0, z: open.z, vx: 0, vz: 0, s: 'hunt', rel: -1});
     TR.v.set(0, TR.v.y, -v);
     TR.p.x += (open.x - TR.p.x) * 0.1;
     rig.tick(1 / 60, [Object.assign(rig.none(), {gas: 1}), rig.none()]);
     if (r.s === 'rag' || r.s === 'dead' || r.hp < 90) return true;
     if (TR.p.z < open.z - 8) break;
    }
    if (TR.p.z > open.z - 5) bad.push('the truck did not come by: ' + (TR.p.z - open.z).toFixed(1));
    if (!saw) bad.push('nobody looked up at ' + v + ' m/s');
    return false;
   };
  out.dodge = {
   bombEarly: ten(bomb(1.6)),
   bombLate: ten(bomb(0.7)),
   // (sixty tries and not twenty: 55 of 100 get hit, and with twenty tries the limits were crossed by luck alone)
   fast: ten(ram(12), 60),
   slow: ten(ram(6), 20),
   fire: ten(i => {
    const r = one(open.x, open.z, i);
    step(40, away);
    for (const k of [0, 1, 2]) G.fires.push({x: r.x + 0.4 * k, y: rig.ground(r.x, r.z), z: r.z + 0.3, k: 1, l: 9, hot: true});
    step(120, away);
    return r.hp > 40 && r.hp < 101 && !G.fires.some(f => f.hot && Math.hypot(f.x - r.x, f.z - r.z) < 0.9);
   })
  };
  const D = out.dodge;
  if (D.bombEarly < 7) bad.push('a bomb at 2 m, 1.6 s left: only ' + D.bombEarly + ' of 10 live');
  if (D.bombLate > 2) bad.push('a bomb at 2 m, 0.7 s left: ' + D.bombLate + ' of 10 live');
  if (D.fast < 20 || D.fast > 46) bad.push('truck at 12 m/s hits ' + D.fast + ' of 60');
  if (D.slow > 5) bad.push('truck at 6 m/s hits ' + D.slow + ' of 20');
  if (D.fire < 8) bad.push('out of the fire: ' + D.fire + ' of 10');
  // ---- they take cover, also in the second game on the same page
  out.cover = [0, 1].map(k => {
   if (k) G.t = 600;
   rig.start(0);
   cs = RA.camps[2];
   const c = cs.camp;
   rig.resetTruck(c.s - 40, {keep: true});
   let all = 0,
    cov = 0;
   for (let i = 0; i < 60 * 20; i++) {
    step(1, foot(c.x + 9, c.z + 9));
    for (const r of cs.squad) if (r.tgt && r.b && cs.st === 'fight') (all++, (cov += r.cov ? 1 : 0));
   }
   return +(cov / (all || 1)).toFixed(2);
  });
  if (out.cover.some(k => k < 0.1)) bad.push('no cover: ' + out.cover);
  // ---- a line of fire between them and you: round it, not into it
  out.line = ten(i => {
   const r = one(open.x, open.z, i);
   step(40, foot(open.x, open.z + 20));
   Object.assign(r, {x: open.x, z: open.z, hp: 100, role: 'push'});
   for (let k = -3; k <= 3; k++) G.fires.push({x: open.x + k * 0.9, y: rig.ground(open.x, open.z + 6), z: open.z + 6, k: 1, l: 14, hot: true});
   step(60 * 10, foot(open.x, open.z + 20));
   return r.hp > 99;
  });
  if (out.line < 8) bad.push('into the fire: only ' + out.line + ' of 10 did not get burnt');
  // ---- ammunition ends, and so does courage
  out.dry = ten(i => {
   const r = one(open.x, open.z, i);
   let n = 0,
    empty = 0;
   r.mags = 1;
   // some shoot slowly, from behind cover: up to two minutes until the last bullet is gone, and then ten seconds to make up their mind
   for (let k = 0; k < 60 * 120 && empty < 600 && r.s !== 'flee' && r.s !== 'surrender'; k++) {
    const m = r.mag;
    step(1, foot(open.x, open.z + 12));
    if (r.mag < m) n++;
    if (r.mag <= 0 && r.mags <= 0) empty++;
   }
   if (empty >= 600) bad.push('nothing left to shoot for ten seconds, and still there: ' + r.s);
   if (n > r.w.mag * 2) bad.push('two magazines, ' + n + ' shots');
   return (r.s === 'flee' || r.s === 'surrender') && n > r.w.mag;
  });
  const fall = (all, dead) => i => {
   const R = [];
   for (let k = 0; k < all; k++) R.push(one(open.x + (k % 4) * 1.6 - 2, open.z - (k >> 2) * 2, k ? 9 : i));
   step(40, foot(open.x, open.z + 24));
   for (let k = 1; k <= dead; k++) (rig.hurtRaider(R[k], 999, 0, 0), step(20, foot(open.x, open.z + 24)));
   return R[0].s === 'flee' || R[0].s === 'surrender';
  };
  // 60 of 100 and 10 of 100, measured: forty tries each, so that luck alone does not make it red
  out.courage = [ten(fall(4, 3), 40), ten(fall(8, 2), 40)];
  if (out.dry < 8) bad.push('nothing left to shoot, and only ' + out.dry + ' of 10 stop');
  if (out.courage[0] < 14 || out.courage[0] > 34 || out.courage[1] > 10) bad.push('courage, the last of four, one of eight, of 40: ' + out.courage);
  // ---- a fire that lies about does not end a deal
  cs = blocks()[0];
  rig.resetTruck(cs.camp.s - 17, {keep: true});
  TR.fuel = 60;
  for (let t = 0; !RA.deal && t < 1200; t++) step(1, seat);
  RA.pay(P[0]);
  step(30, seat);
  const w = cs.squad.find(r => r.b && r.s === 'idle');
  for (let k = 0; k < 4; k++)
   G.fires.push({x: w.x + 0.4 * Math.sin(k * 1.57), y: rig.ground(w.x, w.z), z: w.z + 0.4 * Math.cos(k * 1.57), k: 1, l: 9, hot: true});
  step(240, seat);
  out.paidFire = [cs.st, Math.round(w.hp)];
  if (cs.st !== 'paid' || w.hp > 99) bad.push('a fire at a paid camp: ' + out.paidFire);
  // ---- a car full of them behind a truck that stands still: they get out and fight
  rig.start(0);
  rig.clearRaiders();
  rig.resetTruck(20, {keep: true});
  shots = 0;
  rig.raidCars(1, {behind: true});
  let on = 0;
  for (let i = 0; i < 60 * 45; i++) {
   step(1, seat);
   if (!i) continue;
   if (RA.some(r => r.b && !r.car && (r.s === 'hunt' || r.s === 'cover' || r.s === 'board' || r.s === 'grab'))) on++;
  }
  out.chase = {shots, seconds: Math.round(on / 60)};
  if (!shots || !on) bad.push('a chase: ' + JSON.stringify(out.chase));
  return {out, bad};
 });
 console.log(JSON.stringify(r.out, null, 1).replace(/\n\s{3,}/g, ' '));
 for (const x of r.bad.slice(0, 12)) L.fail(x);
});
