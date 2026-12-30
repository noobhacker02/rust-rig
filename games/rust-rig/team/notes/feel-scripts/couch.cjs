// node couch.cjs <old|new> part part ...   one browser, one page, one part after the other
const [, , K, ...parts] = process.argv, W = __dirname, fs = require('fs');
process.env.GAME = 'dbg.html'; process.env.NB = '1';
const L = require(W + '/' + K + '/test/lib.cjs');
const PARTS = {
 // the whole road at 13 m/s without a stop: where does a huge one stand in the way
 bigs: ([n, k, to]) => {
  C.start(n, k); const {G, M, TR} = rig, out = [], seen = new Set(); C.on().forEach((p, i) => Object.assign(p, {mode: 'seat', seat: i}));
  let s = -TR.p.z; const s0 = s; G.raidT = 800; G.hunt.t = 800;
  for (let f = 0; f < 60 * 200 && s < to; f++) { s += 13 / 60; TR.p.x = rig.roadX(s) + 2; TR.p.z = -s; TR.v?.set?.(0, 0, -13); TR.spd = 13; TR.on = true; TR.fuel = 40; for (const p of C.on()) { p.hp = 100; if (p.mode !== 'seat') Object.assign(p, {mode: 'seat', seat: C.on().indexOf(p)}); } G.raidT = 800; rig.tick(1 / 60, C.none4()); for (const m of M) if (m.blk && !seen.has(m)) { seen.add(m); out.push(m.t + ' at ' + Math.round(-m.z) + ' m, after ' + Math.round(f / 60) + ' s'); } }
  return {from: Math.round(s0), to: Math.round(s), huge: out};
 },
 // who stands inside a named place (its own radius) and is counted somewhere else: 'Nobody left' is said while he stands there
 edges: () => { const o = {}; C.start(4, 0); C.step(); const {G, M} = rig; for (const b of G.bunch.all) if (b.name && !b.own) { const L = M.filter(m => m.s !== 'dead' && m.s !== 'off' && m.play !== 2 && m.bunch !== b && C.D(m, b) < b.r + 6).map(m => m.t + ' ' + Math.round(C.D(m, b)) + ' m' + (m.bunch ? (m.bunch.name ? ' (' + m.bunch.name + ')' : ' (road)') : ' [' + m.out + ']')); if (L.length) o[b.name + ', radius ' + b.r] = L.join(', '); } return o; },
 // a place is cleared and said to be, the neighbours live. The team stays there, then goes 150 m away and comes back
 again: ([n, name, sec]) => {
  C.start(n, 0); const {G, M, TR} = rig, b = C.place(name), out = {}; rig.resetTruck(-b.z, {keep: true, at: {x: b.x + 9, z: b.z, yaw: 0}});
  const at = (x, z) => C.on().forEach((p, i) => { if (p.mode !== 'grab' && p.mode !== 'drag') C.foot(p, x + i * 1.5, z + i); p.hp = 100; p.yaw += 0.012; });
  at(b.x, b.z); C.step(); for (const m of [...M]) if (m.bunch === b) C.kill(m); (b.dead += b.home), (b.home = 0);
  const L = [];
  for (let f = 0; f < sec * 60; f++) { at(b.x, b.z); C.help(1 / 60, 26, 2); C.step(); if (f % 1800 === 0) L.push(Math.round(C.t) + 's told ' + b.told + ' left ' + G.bunch.left(b)); }
  out.stay = L; const t0 = C.t; let k = 0;
  for (let f = 0; f < 35 * 60; f++) { k = Math.min(175, f / 60 * 10); const s = -b.z + k; at(rig.roadX(s), -s); TR.p.x = rig.roadX(s) + 3; TR.p.z = -s; C.help(1 / 60, 26, 2); C.step(); }
  out.away = Math.round(C.near(b)) + ' m from the middle, ' + Math.round(C.t - t0) + ' s later: standing there ' + M.filter(m => m.bunch === b && m.s === 'idle').map(m => m.t + ' ' + Math.round(C.D(m, b)) + ' m').join(', ') + '; left ' + G.bunch.left(b) + ', told ' + b.told; out.said = C.log.said; return out;
 },
 // the supply crate is broken open: who comes? [players, area, 1 = all raiders of the area are dead]
 crate: ([n, k, none]) => {
  C.start(n, k); const {G, M, RA, P, TR} = rig, D = rig.DROP, out = {}, s = -TR.p.z + 40, x = rig.roadX(s) + 9;
  C.step(); if (G.bunch && none) { const g = G.bunch.band(-s); g.dead += g.home; g.home = 0; }
  C.on().forEach((p, i) => C.foot(p, x + 1.2 + i, -s, 1.5708));
  Object.assign(D, {s: 'down', x, z: -s, y: rig.ground(x, -s), h: 0, t: 9, heard: 1, a: k, cl: 1}); const p = P[0]; p.yaw = p.wyaw = Math.atan2(-(D.x - p.x), -(D.z - p.z)); p.carry = null;
  const a = new Set(M), b = new Set(RA), job = G.dropHere(p); if (!job) return {no: [D.s, D.x - p.x, D.z - p.z]};
  job.do(); out.infected = M.filter(m => !a.has(m)).map(m => m.t + ' ' + Math.round(C.near(m)) + ' m'); out.raiders = RA.filter(r => !b.has(r)).map(r => (r.gun || r.w?.n || 'raider') + ' ' + Math.round(C.near(r)) + ' m'); if (G.bunch) out.wild = G.bunch.wild; return out;
 },
 // who hunts and does not get there: the team stands at x, z from the middle of the ship (a spot the game lets somebody stand on)
 stuck: ([n, sec, spots]) => {
  C.start(n, 0); const {G, M} = rig, b = C.place('ship'), out = {spots: []}, still = [], hold = new Map();
  rig.resetTruck(-b.z, {keep: true, at: {x: b.x + 24, z: b.z, yaw: 0}});
  const at = spots.map(([x, z]) => { const q = {x: b.x + x, z: b.z + z}; for (let i = 0; i < 6; i++) rig.World.collide(q, 0.35); out.spots.push([+(q.x - b.x).toFixed(1), +(q.z - b.z).toFixed(1), rig.inside(q.x, q.z) ? 'inside' : 'outside']); return q; });
  const put = () => C.on().forEach((p, i) => { const q = at[i % at.length]; if (p.mode !== 'grab' && p.mode !== 'drag' && C.D(p, q) > 0.8) C.foot(p, q.x, q.z); C.keep(p); p.yaw += 0.01; });
  put(); C.step(); let ph = {}, fight = 0; const sent = new Set();
  for (let f = 0; f < sec * 60; f++) {
   put(); C.help(1 / 60); C.step(); ph[G.beat.ph] = (ph[G.beat.ph] || 0) + 1 / 60;
   for (const m of M) if (m.s === 'hunt' && m.b) {
    const h = hold.get(m); if (!h || C.D(h, m) > 1) hold.set(m, {x: m.x, z: m.z, t: C.t});
    else if (C.t - h.t > 12 && !h.said) { h.said = 1; still.push(Math.round(C.t) + 's ' + m.t + ' at ' + [m.x - b.x, m.z - b.z].map(v => v.toFixed(1)) + ', team ' + C.near(m).toFixed(1) + ' m, in sight ' + C.on().some(p => rig.los(p.x, p.z, m.x, m.z)) + ', inside ' + !!rig.inside(m.x, m.z)); }
   }
  }
  for (const k in ph) ph[k] = Math.round(ph[k]); out.phases = ph; out.still = still; out.left = G.bunch ? G.bunch.left(b) : '-'; out.end = M.filter(m => m.s === 'hunt' && C.near(m) < 26).map(m => m.t + ' ' + C.near(m).toFixed(1) + ' m'); return out;
 },
 // through the camp of the raiders at speed: do they come after you, and how many are left there. nobody shoots
 camp: ([n, k]) => {
  C.start(n, k); const {G, RA, TR, P} = rig, out = {camps: RA.camps.map(c => [c.c?.n || c.c?.name || '', Math.round(-(c.z ?? c.c?.z ?? 0)), c.squad?.length, c.st, c.c?.cars?.length])};
  const cs = RA.camps.find(c => c.squad?.length && c.camp?.cars?.length); out.camps = RA.camps.map(c => [Math.round(c.camp.s), c.squad.length, c.camp.cars?.length || 0]); if (!cs) return out;
  const cz = cs.squad.reduce((a, r) => a + r.z, 0) / cs.squad.length, s0 = -cz;
  G.spawnT = 5000 && 500; G.hunt.t = 500;
  C.on().forEach((p, i) => Object.assign(p, {mode: 'seat', seat: i}));
  let s = s0 - 120; const st = []; let raid = null, last = '';
  for (let f = 0; f < 60 * 60; f++) {
   if (s < s0 + 260) s += 14 / 60;
   if (s - s0 > -35 && !cs.x4) { cs.x4 = 1; cs.st = 'fight'; RA.deal = null; }
   TR.p.x = rig.roadX(s) + 2; TR.p.z = -s; TR.yaw = 0; TR.v?.set?.(0, 0, s < s0 + 260 ? -14 : 0); TR.spd = s < s0 + 260 ? 14 : 0; TR.fuel = 40; for (const p of C.on()) C.keep2 ? 0 : (p.hp = 100);
   C.step();
   const q = cs.st + (cs.sent ? ' sent' : '') + ' beat ' + G.beat.ph + G.beat.w + (G.beat.due ? ' due' : '') + (RA.chase ? ' chase ' + RA.chase.cars.length + (RA.chase.off ? ' off' : '') : '');
   if (q !== last) { last = q; st.push(Math.round(C.t) + 's ' + Math.round(s - s0) + 'm ' + q); }
   if (RA.chase && !raid) raid = {t: Math.round(C.t), cars: RA.chase.cars.length, men: RA.filter(r => r.car).length, left: cs.squad.filter(r => r.s !== 'off' && r.s !== 'dead').length};
  }
  out.st = st; out.raid = raid || 'nobody comes'; out.squad = cs.squad.length + ' at first, now ' + cs.squad.filter(r => r.s !== 'off' && r.s !== 'dead').length; out.said = C.log.said; Object.assign(out, C.sumLog()); return out;
 },
 // four players 300 m apart, three minutes; one of them in a house all the time; then everybody dies and tries again
 apart: ([sec]) => {
  C.start(4, 0); const {G, M} = rig, SH = C.SHIP, at = [[SH.x + 14, SH.s], [rig.roadX(62) + 5, 62], [rig.roadX(258) + 6, 258], [rig.roadX(-214) - 14, -214]], out = {};
  const h = []; for (let x = -40; x < 60 && !h.length; x += 1.5) for (let s = 220; s < 300; s += 1.5) if (rig.inside(x, -s) && rig.inside(x + 1, -s) && rig.inside(x, -s - 1)) { h.push([x, s]); break; }
  if (h.length) at[2] = h[0]; out.house = h[0] || 'none found';
  const cnt = [0, 0, 0, 0], seen = [new Set(), new Set(), new Set(), new Set()], still = {}; const hold = new Map();
  for (let f = 0; f < sec * 60; f++) {
   C.on().forEach((p, i) => { if (p.mode !== 'grab' && p.mode !== 'drag') C.foot(p, at[i][0], -at[i][1]); C.keep(p); p.yaw += 0.01; }); C.help(1 / 60); C.step();
   for (const m of M) if (m.s === 'hunt' || m.s === 'hold') {
    C.on().forEach((p, i) => { if (C.D(p, m) < 20) seen[i].add(m); });
    const h = hold.get(m); if (!h || C.D(h, m) > 0.7) hold.set(m, {x: m.x, z: m.z, t: C.t}); else if (C.t - h.t > 9 && !h.said) { h.said = 1; still[Math.round(C.t) + 's ' + m.t + ' ' + m.s + (m.b ? '' : ' no body') + ' ' + Math.round(C.near(m)) + 'm from the team'] = 1; }
   }
  }
  out['came to each of the four'] = seen.map(s => s.size); out['stood still for 9 s'] = Object.keys(still); Object.assign(out, C.sumLog());
  // dead, again
  for (const p of C.on()) p.hp = 0, p.mode = 'dead'; for (let f = 0; f < 60 * 8; f++) { rig.tick(1 / 60, C.none4()); }
  out.over = [G.mode, G.over]; C.start(4, 0); C.step(); out.again = JSON.stringify(G.bunch.sum()); return out;
 },
 // how many stand at each place at the start and how many are hidden (they only come when one is sent)
 table: () => { const o = {}; for (const n of [1, 4]) { C.start(n, 0); C.step(); o[n + 'p'] = rig.G.bunch.all.filter(b => b.name).map(b => b.name.replace(/^(at|in|on) (the )?/, '') + ' ' + (b.full - b.home) + '+' + b.home).join(', '); o[n + 'p road'] = rig.G.bunch.all.filter(b => !b.name).map(b => (b.full - b.home) + '+' + b.home).join(' '); } o.yard = (() => { try { rig.startYard?.(); return 'M ' + rig.M.length + ' ' + rig.G.yard; } catch (e) { return 'ERROR ' + e.message; } })(); return o; },
 // everybody in the desert is dead, the bot drives through: what is left to meet
 zone: ([n, sec]) => {
  C.start(n, 0); const tk = rig.tick; let once = true; const met = {}, seen = new Set();
  rig.tick = (...q) => {
   if (once) { once = false; tk(...q); for (const m of [...rig.M]) if (-m.z < 345) C.kill(m); for (const b of rig.G.bunch.all) if (-b.z < 400) ((b.dead += b.home), (b.home = 0)); for (const r of rig.RA) if (-r.z < 345) (r.hp = 0, r.s = 'dead'); const g = rig.G.bunch.band(0); g.dead += g.home; g.home = 0; C.prev = new Map(); return; }
   const r = tk(...q); C.watch(); for (const m of rig.M) if (m.b && !seen.has(m) && m.s !== 'dead' && C.near(m) < 30) { seen.add(m); const k = Math.round(C.t) + 's ' + m.t + ' ' + m.s + (m.sk || '') + ' ' + (m.out || m.bunch?.name || 'road'); met[k] = 1; } return r; };
  const o = bot(n, 0, sec); rig.tick = tk; return {to: o.s, met: Object.keys(met), said: C.log.said, ...C.sumLog()};
 },
 // how long until a place is really clear when a team stands in it and shoots what comes: [players, place, seconds, clock]
 clear: ([n, name, sec, clock]) => {
  C.start(n, 0, clock); const {G, M} = rig, b = C.place(name), out = {};
  rig.resetTruck(-b.z, {keep: true, at: {x: b.x + 7, z: b.z, yaw: 0}});
  const st = C.on().map((p, i) => ({x: b.x + (i % 2 ? 3 : -3), z: b.z + (i > 1 ? 3 : -3)}));
  const put = () => C.on().forEach((p, i) => { if (p.mode !== 'grab' && p.mode !== 'drag') C.foot(p, st[i].x, st[i].z); C.keep(p); p.yaw += 0.01; });
  put(); C.step();
  for (const m of [...M]) if (m.bunch === b && m.s === 'idle' || m.bunch === b && m.s === 'rag') C.kill(m);
  out.full = b.full; out.home0 = b.home; out.left = [];
  let f = 0; const met = new Set();
  for (; f < sec * 60; f++) {
   put(); C.help(1 / 60); C.step();
   for (const m of M) if (m.b && m.s === 'hunt' && C.near(m) < 20) met.add(m);
   if (f % 1800 === 0) out.left.push(G.bunch.left(b));
   if (C.log.said.some(s => /Nobody left/.test(s))) break;
  }
  out.rest = M.filter(m => m.bunch === b && m.s !== 'dead' && m.s !== 'off').map(m => m.t + ' ' + m.s + (m.play ? ' plays dead' : '') + (m.b ? '' : ' no body') + ', ' + Math.round(C.D(m, b)) + ' m from the middle, team ' + Math.round(C.near(m)) + ' m'); out.homeEnd = b.home;
  out.sec = Math.round(f / 60); out.met = met.size; out.said = C.log.said.filter(s => !/radio/.test(s)); Object.assign(out, C.sumLog()); return out;
 },
 // everything around the ship is dead. One player stands there: what happens in the minutes after
 empty: ([n, sec, clock, only]) => {
  C.start(n, 0, clock); const {G, M, S} = rig, SH = C.SHIP, out = {};
  rig.resetTruck(SH.s, {keep: true, at: {x: SH.x + 20, z: -SH.s, yaw: 0}});
  const put = () => C.on().forEach((p, i) => { if (p.mode !== 'grab' && p.mode !== 'drag') C.foot(p, SH.x + 14 + i, -SH.s - 3 * i); C.keep(p); p.yaw += 0.004; });
  put(); C.step();
  for (const m of [...M]) if (!only || C.D(m, {x: SH.x, z: -SH.s}) < 60) C.kill(m);
  if (G.bunch && only) { const b = C.place('ship'); (b.dead += b.home), (b.home = 0); }
  if (G.bunch && !only) for (const b of G.bunch.all) if (Math.hypot(b.x - SH.x, b.z + SH.s) < 230) ((b.dead += b.home), (b.home = 0));
  const known = new Set(M), snd = {}, hu = []; let ph = '', t0 = 0;
  for (const k of ['jump', 'sting', 'omen', 'scream', 'under', 'erupt', 'swell', 'whisper', 'gurgle', 'stray', 'growl', 'step']) if (S[k]) { const o = S[k]; S[k] = (...q) => { (snd[k] ??= []).push(Math.round(C.t)); return o.apply(S, q); }; S[k].o = o; }
  const fresh = [], beat = []; let bp = '';
  for (let f = 0; f < sec * 60; f++) {
   put(); C.help(1 / 60); C.step();
   if (G.hunt.ph !== ph) { hu.push(ph + ' ' + (C.t - t0).toFixed(1)); ph = G.hunt.ph; t0 = C.t; }
   if (G.beat.ph + G.beat.w !== bp) { bp = G.beat.ph + G.beat.w; beat.push(Math.round(C.t) + bp); }
   for (const m of M) if (!known.has(m)) { known.add(m); fresh.push(Math.round(C.t) + ' ' + m.t + ' ' + m.s + (m.sk || '') + ' ' + Math.round(C.near(m)) + 'm' + (m.out ? ' [' + m.out + ']' : '')); }
  }
  for (const k in snd) S[k] = S[k].o; for (const k in snd) snd[k] = [...new Set(snd[k])].join(' ');
  if (G.bunch) out.around = G.bunch.all.filter(b => Math.max(0, Math.hypot(b.x - SH.x - 14, b.z + SH.s) - b.r) < 160 && !b.own).reduce((n, b) => n + b.home, 0) + ' still at home within 160 m, at the ship ' + C.place('ship').home;
  out.fresh = fresh; out.hunt = hu.join(', '); out.beat = beat.join(' '); out.snd = snd; out.said = C.log.said; Object.assign(out, C.sumLog()); return out;
 },
 // one of the petrol station runs after the truck and loses it. Everybody else there dies. Is the place clear then?
 lure: ([name, sec]) => {
  C.start(1, 0); const {G, M, P, TR} = rig, b = C.place(name), out = {};
  G.beat.on = false; G.spawnT = G.raidT = 9999; G.hunt.t = 9999; G.chase.t = 9999;
  rig.resetTruck(-b.z, {keep: true, at: {x: b.x, z: b.z + 12, yaw: 0}});
  const p = P[0]; C.foot(p, b.x, b.z + 8); C.step();
  const mine = M.filter(m => m.bunch === b && m.s !== 'dead'), v = mine.filter(m => m.t === 'runner').sort((a, c) => C.D(a, p) - C.D(c, p))[0];
  for (const m of mine) if (m !== v) C.kill(m);
  (b.dead += b.home), (b.home = 0);
  if (!v) return {none: mine.length};
  v.nap = 0; v.s = 'hunt'; v.goal = {x: p.x, z: p.z}; v.gt = 20;
  // the player runs/drives away at 9 m/s, always 12 m ahead of him, for 14 s, then is gone
  const L = [];
  for (let f = 0; f < 14 * 60; f++) { const k = Math.min(140, f / 60 * 7); C.foot(p, rig.roadX(-b.z + k), b.z - k); C.keep(p); C.step(); if (f % 120 === 0) L.push([v.s, Math.round(C.D(v, b)), Math.round(C.D(v, p))]); }
  G.beat.on = true;
  for (let f = 0; f < 30 * 60; f++) { C.foot(p, rig.roadX(-b.z + 300), b.z - 300); C.keep(p); C.step(); if (f % 300 === 0) L.push([v.s, Math.round(C.D(v, b)), Math.round(C.D(v, p))]); }
  out.path = L; out.vEnd = [v.s, !!v.b, 'from the place ' + Math.round(C.D(v, b)) + ' m, radius ' + b.r]; out.left = G.bunch.left(b);
  // back at the place: does it still breathe, is anything said?
  const S = rig.S, n0 = S.noise; let br = 0; S.noise = (...q) => { if (q[0] === 1.9 && q[1] === 210) br++; return n0.apply(S, q); };
  for (let f = 0; f < sec * 60; f++) { C.foot(p, b.x, b.z); C.keep(p); C.step(); }
  S.noise = n0; out.breath = br; out.said = C.log.said; out.vEnd2 = [v.s, !!v.b, Math.round(C.D(v, b))]; out.left2 = G.bunch.left(b); Object.assign(out, C.sumLog()); return out;
 },
 // the ship is cleared and said to be. Others were after the team, the team drives off, comes back within four minutes
 back: ([n]) => {
  C.start(n, 0); const {G, M, P} = rig, b = C.place('ship'), out = {};
  const at = (dx, dz) => { C.on().forEach((p, i) => { C.foot(p, b.x + dx + i, b.z + dz); C.keep(p); }); rig.TR.p.set(b.x + dx + 6, rig.TR.p.y, b.z + dz); };
  rig.resetTruck(-b.z, {keep: true, at: {x: b.x + 20, z: b.z, yaw: 0}});
  at(14, 0); C.step();
  for (const m of [...M]) if (m.bunch === b) C.kill(m);
  (b.dead += b.home), (b.home = 0);
  for (let f = 0; f < 12 * 60; f++) { at(14, 0); C.step(); }
  out.said = C.log.said.slice(-2); out.left0 = G.bunch.left(b); out.told = b.told;
  // two hunts from next door: they are after the team when it leaves
  for (let k = 0; k < 2; k++) { for (const q of G.bunch.take(3, {x: b.x + 14, z: b.z})) rig.spawn('runner', q.x, q.z, 0, 'hunt', {goal: {x: b.x + 14, z: b.z}, gt: 20, am: 1, bunch: q.bunch}); for (let f = 0; f < 5 * 60; f++) { at(14, 0); C.step(); } }
  out.sent = M.filter(m => m.s === 'hunt').length;
  // away, 9 m/s, to 150 m
  for (let f = 0; f < 22 * 60; f++) { const k = Math.min(200, 14 + f / 60 * 9); at(k, 0); C.step(); }
  out.home = b.home; out.left1 = G.bunch.left(b); out.told1 = b.told;
  for (let f = 0; f < 15 * 60; f++) { at(200, 0); C.step(); }
  out.stand = M.filter(m => m.bunch === b && m.s === 'idle').map(m => m.t + ' ' + Math.round(C.D(m, b)) + ' m from the ship'); out.left2 = G.bunch.left(b); out.home2 = b.home; Object.assign(out, C.sumLog()); return out;
 },
 // who is sent on foot, does he get there? [stage, road metre, clock]
 hunts: ([k, s, clock, n, times]) => {
  C.start(n, k, clock); const {G, M, TR} = rig, x = rig.roadX(s) + 5, out = {hunts: []};
  rig.resetTruck(s, {keep: true, at: {x: x + 4, z: -s, yaw: 0}});
  const put = () => C.on().forEach((p, i) => { if (p.mode !== 'grab' && p.mode !== 'drag') C.foot(p, x + i * 1.2 - 2, -s + 3 + i); C.keep(p); p.safe = 0; p.yaw += 0.01; });
  put(); for (const m of [...M]) if (C.near(m) < 90) m.s = 'off';
  for (let i = 0; i < times; i++) {
   G.beat.ph = 'wave'; G.beat.w = 'hunt'; G.beat.t = G.beat.len = 80; G.hunt.ph = 'calm'; G.hunt.t = 0; G.gcd = 0; G.spawnT = 500; G.raidT = 800;
   const t0 = C.t; let first = null; const ids = new Set(), near = new Set(), d0 = [];
   let kind = '', f = 0;
   for (; f < 75 * 60; f++) {
    put(); C.step(); G.spawnT = 500;
    if (G.hunt.ph === 'sign') kind = G.hunt.kind;
    for (const m of M) if (m.hu === 2) { if (!ids.has(m)) { ids.add(m); d0.push(Math.round(C.near(m))); } }
    for (const m of ids) if (m.b && C.near(m) < 5 && !near.has(m)) { near.add(m); first ??= +(C.t - t0).toFixed(1); setTimeout(() => 0); }
    // whoever has touched the team is shot
    for (const m of near) if (m.s !== 'dead' && C.near(m) < 2.2) C.kill(m);
    if (G.hunt.ph === 'calm' && f > 120) break;
   }
   out.hunts.push(kind + ': sent ' + ids.size + ' from ' + d0.join('/') + ' m, there ' + near.size + ', first after ' + first + ' s, over after ' + Math.round(f / 60) + ' s' + ([...ids].filter(m => !near.has(m)).map(m => ' [' + m.t + ' ' + m.s + (m.b ? '' : ' no body') + ' ' + Math.round(C.near(m)) + 'm]').join('')));
   for (const m of [...M]) if (C.near(m) < 60 && m.s !== 'dead') m.s = 'off';
   for (let f = 0; f < 30; f++) { put(); C.step(); }
  }
  Object.assign(out, C.sumLog()); return out;
 },
 // the bot drives, day or night: who appears or goes in plain sight
 seen: ([n, k, sec, clock]) => {
  C.start(n, k, clock); const tk = rig.tick, sa = rig.start; let once = true, ch = 0, am = 0, hu = 0; const known = new Set();
  rig.tick = (...q) => { if (once) { once = false; if (clock !== undefined) rig.setClock(clock); C.prev = new Map(); C.log = {appear: [], gone: [], acc: '', said: []}; C.t = 0; for (const m of rig.M) known.add(m); } const r = tk(...q); C.watch(); for (const m of rig.M) if (!known.has(m)) { known.add(m); if (m.ch) ch++; else if (m.am && m.s === 'hunt') am++; else if (m.hu) hu++; } return r; };
  const o = bot(n, k, sec); rig.tick = tk;
  return {to: o.s, sec: Math.round(C.t), clock: +rig.G.clock.t.toFixed(1), light: +rig.G.clock.light.toFixed(2), 'runners at the truck': ch, ambient: am, hunt: hu, ...C.sumLog()};
 }
};
L.run(async b => {
 let p = null;
 for (const q of parts) {
  const [k, a] = q.split('='), t = Date.now();
  if (!p) { p = await L.page(b, 160, 100, 7); await p.evaluate(fs.readFileSync(W + '/' + K + '/test/bot.js', 'utf8')); await p.evaluate(fs.readFileSync(W + '/couch.js', 'utf8')); }
  const r = await p.evaluate(PARTS[k], JSON.parse(a || '[]')).catch(e => ({ERROR: e.message.slice(0, 700)}));
  console.log(`## ${K} ${q} (${((Date.now() - t) / 1000).toFixed(0)} s)\n` + Object.entries(r).map(([k, v]) => '  ' + k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v))).join('\n'));
 }
});
