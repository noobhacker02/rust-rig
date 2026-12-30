// helpers in the page: a team that defends itself, a watcher that looks for people out of nothing, and the account in every step
(() => {
 const {G, P, M, TR, RA} = rig, D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
 const C = (window.C = {});
 C.D = D;
 C.on = () => P.filter(p => p.on);
 C.L = () => P.filter(p => p.on && p.mode !== 'dead');
 C.near = m => Math.min(1e9, ...C.L().map(p => D(p, m)));
 C.none4 = () => P.map(() => rig.none());
 C.SHIP = rig.World.SHIP;
 C.place = n => G.bunch?.all.find(b => b.name.includes(n));
 C.foot = (p, x, z, yaw) => Object.assign(p, {mode: 'foot', seat: -1, car: null, x, z, y: rig.ground(x, z), vx: 0, vz: 0, gr: null, dr: null, mv: null, bite: 0, ...(yaw === undefined ? {} : {yaw, wyaw: yaw, pitch: 0})});
 C.start = (n, k, clock) => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
  rig.start(k);
  if (clock !== undefined) rig.setClock(clock);
  C.log = {appear: [], gone: [], acc: '', said: [], raidSaid: 0, stand: 0};
  C.prev = new Map();
  C.t = 0;
  C.last = '';
 };
 C.kill = m => { if (m.b && m.s !== 'dead') rig.hurtM(m, 9999, 0, 1, true); if (m.s !== 'dead' && m.s !== 'off') ((m.hp = 0), (m.s = 'dead')); };
 // the team shoots: every `each` seconds one of those who hunt within r metres, for each player with free hands
 C.wait = [1, 1.5, 2, 2.5];
 C.help = (d, r = 22, each = 3.5) => C.on().forEach((p, i) => {
  if (p.mode === 'dead' || p.mode === 'down' || (C.wait[i] -= d) > 0) return;
  let b = null, e = r;
  for (const m of M) if (m.b && ['hunt', 'grab', 'drag', 'door', 'idle'].includes(m.s) && !(m.dg?.under > 0.5)) { const q = D(p, m); if (q < e && rig.los(p.x, p.z, m.x, m.z)) ((e = q), (b = m)); }
  if (b) { rig.hurtM(b, 110, (b.x - p.x) / (e || 1), (b.z - p.z) / (e || 1), false); C.wait[i] = each; return; }
  e = 40;
  for (const x of RA) if (x.b && !x.dead && x.hp > 0 && x.s !== 'surrender' && !(x.cs && x.cs.st !== 'fight')) { const q = D(p, x); if (q < e && rig.los(p.x, p.z, x.x, x.z)) ((e = q), (b = x)); }
  if (b) { rig.hurtRaider(b, 110, (b.x - p.x) / e, (b.z - p.z) / e); C.wait[i] = 5; }
 });
 // seen: by day anything within 80 m in the picture and not behind something, at night what a lamp shows (the game's own two rules), and at night in the headlights up to 60 m
 C.seen = m => {
  const k = G.brk4;
  if (k.plain(m.x, m.z)) return 'day';
  if (k.watched(m)) return 'lamp';
  if (TR.lights !== false && TR.on !== undefined && G.clock.light <= 0.2) {
   const a = Math.atan2(-(m.x - TR.p.x), -(m.z - TR.p.z)), q = Math.abs(Math.atan2(Math.sin(a - TR.yaw), Math.cos(a - TR.yaw)));
   if (q < 0.35 && D(TR.p, m) < 60 && C.L().some(p => p.mode === 'seat' && rig.los(p.x, p.z, m.x, m.z))) return 'headlights';
  }
  return '';
 };
 C.step = Q => {
  rig.tick(1 / 60, Q || C.none4());
  C.watch();
 };
 C.watch = () => {
  C.t += 1 / 60;
  const g = C.log, t = +C.t.toFixed(1);
  // bodies that appear or go
  const now = new Set(M);
  for (const m of M) {
   const b = C.prev.get(m);
   if (m.b && !b?.b && b) { const s = C.seen(m); if (s) g.appear.push([t, m.t, m.s, Math.round(C.near(m)), s, m.sk || '']); }
   if (m.b && !b) { const s = C.seen(m); if (s) g.appear.push([t, m.t, m.s, Math.round(C.near(m)), s + ' new', m.sk || '']); }
   if (!m.b && b?.b && m.s !== 'dead') { const s = C.seen(m); if (s) g.gone.push([t, m.t, b.s + '>' + m.s, Math.round(C.near(m)), s]); }
   C.prev.set(m, {b: m.b, s: m.s});
  }
  for (const m of [...C.prev.keys()]) if (!now.has(m)) { const b = C.prev.get(m); if (b.b && b.s !== 'dead') { const s = C.seen(m); if (s) g.gone.push([t, m.t, b.s + '>cut', Math.round(C.near(m)), s]); } C.prev.delete(m); }
  if (G.bunch && !g.acc) {
   const s = G.bunch.sum(), m = s.men;
   if (s.full + s.back !== s.dead + s.home + s.out) g.acc = t + 's ' + JSON.stringify(s);
   else if (s.wild) g.acc = t + 's without a number ' + s.wild;
   else if (m.full + m.back !== m.dead + m.home + m.out) g.acc = t + 's men ' + JSON.stringify(m);
  }
  if (G.msgT > 0 && G.msg !== C.last) { C.last = G.msg; g.said.push(t + ' ' + G.msg.slice(0, 60)); }
 };
 C.keep = (p, hp = 100) => { p.hp = hp; if (p.mode === 'down' || p.mode === 'dead') p.mode = 'foot'; };
 C.sumLog = () => ({acc: C.log.acc || 'ok', appear: C.log.appear.length, appearList: C.log.appear.slice(0, 12), gone: C.log.gone.length, goneList: C.log.gone.slice(0, 12)});
})();
