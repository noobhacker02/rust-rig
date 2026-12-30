// Somebody who plays for the first time: only presses controller buttons and does what the screen says.
// window.first(n, limits) plays from the menu to the petrol station and tells when what happened.
window.first = (n, LIM) => {
 const R = rig,
  {G, P, TR, M} = R,
  H = Math.hypot,
  wr = a => Math.atan2(Math.sin(a), Math.cos(a)),
  cl = (x, a) => Math.max(-a, Math.min(a, x)),
  dt = 1 / 60,
  at = {},
  ev = [],
  v = TR.p.clone(),
  $ = i => document.getElementById(i);
 const PADS = Array.from({length: 4}, (_, i) => ({
  index: i,
  id: 'pretend',
  mapping: 'standard',
  connected: true,
  axes: [0, 0, 0, 0],
  buttons: Array.from({length: 17}, () => ({pressed: false, value: 0}))
 }));
 navigator.getGamepads = () => PADS;
 let T = 0,
  f = 0,
  ms = 0;
 const L = t => ev.push(Math.round(T) + 's ' + t),
  mark = (k, t) => {
   if (at[k] === undefined) {
    at[k] = Math.round(T);
    L(t || k);
   }
  };
 const btn = (i, k, on) => Object.assign(PADS[i].buttons[k], {pressed: !!on, value: +on || (on ? 1 : 0)});
 const clear = () => PADS.forEach(p => (p.axes.fill(0), p.buttons.forEach(b => ((b.pressed = false), (b.value = 0)))));
 const poll = () => R.poll((ms += 1000 / 60));
 const tap = (i, k) => {
  btn(i, k, 1);
  poll();
  btn(i, k, 0);
  poll();
 };
 const out = why => ({
  why,
  T: Math.round(T),
  at,
  ev,
  s: Math.round(-TR.p.z),
  mode: G.mode,
  goal: R.goal(),
  people: P.slice(0, n).map(
   p =>
    p.mode +
    p.seat +
    ' ' +
    p.x.toFixed(1) +
    ',' +
    (p.z - 444).toFixed(1) +
    ' ' +
    (p.carry ? 'carries ' + (p.carry.k || 'a wheel') : '') +
    ' "' +
    (p.ms || '') +
    '"'
  )
 });
 // ---- the menu: everybody presses a button, then Start ----
 for (let i = 0; i < n; i++) tap(i, 0);
 if (R.joined().length !== n) return out('only ' + R.joined().length + ' of ' + n + ' got into the game');
 tap(0, 9);
 if (G.mode !== 'intro') return out('no film after the menu but ' + G.mode);
 for (; G.mode === 'intro' && T < 90; T += dt) R.filmTick(dt);
 if (G.mode !== 'play') return out('the film does not end');
 L('film over');
 at.film = Math.round(T);
 T = 0;
 // ---- helpers ----
 const world = (x, z) => {
  const w = TR.toWorld(v.set(x, 0, z), v);
  return {x: w.x, z: w.z};
 };
 const look = (i, p, g) => {
  const e = wr(Math.atan2(-(g.x - p.x), -(g.z - p.z)) - p.yaw);
  PADS[i].axes[2] = Math.abs(e) < 0.02 ? 0 : -Math.sign(e) * (0.16 + 0.84 * Math.sqrt(Math.min(1, Math.abs(e) * 1.6)));
  return e;
 };
 /** walks round the truck instead of into it, and along the way the game knows. True when there */
 const go = (i, p, g, near) => {
  let t = g;
  const a = TR.toLocal(v.set(p.x, TR.p.y, p.z), v).clone(),
   b = TR.toLocal(v.set(g.x, TR.p.y, g.z), v).clone();
  let cross = false;
  if (H(a.x, a.z) < 14)
   for (let k = 1; k < 24; k++) {
    const x = a.x + ((b.x - a.x) * k) / 24,
     z = a.z + ((b.z - a.z) * k) / 24;
    if (Math.abs(x) < 1.35 && z > -3.7 && z < 5.6) cross = true;
   }
  if (cross) {
   const e = a.z + b.z < 2 ? -4.9 : 6.5,
    sx = Math.sign(a.x) || 1;
   t = Math.abs(a.z - e) < 0.6 || a.z < -4.4 || a.z > 6.1 ? world((Math.sign(b.x) || 1) * 2.2, e) : world(sx * 2.2, e);
  } else if (H(g.x - p.x, g.z - p.z) > 2) t = R.route(p, g) || g;
  const d = H(g.x - p.x, g.z - p.z);
  const e = look(i, p, d < near ? g : t);
  if (d < near) return true;
  PADS[i].axes[1] = Math.abs(e) < 0.9 ? (d < 1.6 ? -0.6 : -1) : 0;
  btn(i, 10, d > 5 && Math.abs(e) < 0.5);
  // really got somewhere? The speed alone does not tell, somebody who pushes against a wall has one too
  const w = (p.was ??= {x: p.x, z: p.z, t: T});
  if (T - w.t > 0.5) {
   p.slow = PADS[i].axes[1] && H(p.x - w.x, p.z - w.z) < 0.25 ? (p.slow || 0) + 0.5 : 0;
   p.was = {x: p.x, z: p.z, t: T};
  }
  if (p.slow > 0.7) p.side = 0.9;
  // still no way: step back and hop, like off the back of a car
  if (p.slow > 3) ((p.slow = 0), (p.back = 1.6));
  if ((p.back = (p.back || 0) - dt) > 0) {
   PADS[i].axes[1] = 1;
   btn(i, 0, p.back > 0.8 && p.back < 0.95);
   return false;
  }
  if ((p.side = (p.side || 0) - dt) > 0) PADS[i].axes[0] = Math.floor(T / 3) % 2 ? 1 : -1;
  return false;
 };
 const ITEM = {engine: 'gone', battery: 'noB', doorL: 'door', doorR: 'door', lampL: 'lamp', lampR: 'lamp'};
 const claim = {};
 /** what is still missing, as the line on top says it */
 const jobs = () => {
  const a = [];
  for (const k of ['fl', 'fr', 'rl', 'rr'])
   // (one that only hangs on its studs still needs its nuts, a battery that only stands in its tray its cables)
   if (TR.parts[k] < 70)
    a.push({
     id: k,
     hung: TR.parts[k] > 0,
     find: () => TR.loose.find(l => !l.by && !Object.values(claim).some(c => c.it === l)),
     pos: l => l.p,
     put: world(k[1] === 'l' ? -1.9 : 1.9, k[0] === 'f' ? -2.3 : 2.4),
     is: c => !c.k && c.p && TR.parts[k] <= 0
    });
  const it = k => () =>
   R.items
    .filter(o => o.k === k && !o.gone && !o.by && o.z > 440 && !Object.values(claim).some(c => c.it === o))
    .sort((q, w) => H(q.x - TR.p.x, q.z - TR.p.z) - H(w.x - TR.p.x, w.z - TR.p.z))[0];
  if (TR.gone.engine) a.push({id: 'engine', hung: TR.fit?.engine > 0, find: it('engine'), pos: o => o, put: world(0, -4.3), is: c => c.k === 'engine'});
  if (TR.noB) a.push({id: 'battery', hung: TR.fit?.battery > 0, find: it('battery'), pos: o => o, put: world(0.5, -4.3), is: c => c.k === 'battery'});
  for (const [k, x] of [
   ['doorL', -1.9],
   ['doorR', 1.9]
  ])
   if (TR.gone[k]) a.push({id: k, hung: TR.fit?.[k] > 0, find: it('door'), pos: o => o, put: world(x, -0.2), is: c => c.k === 'door'});
  for (const [k, x] of [
   ['lampL', -0.9],
   ['lampR', 0.9]
  ])
   if (TR.gone[k]) a.push({id: k, hung: TR.fit?.[k] > 0, find: it('lamp'), pos: o => o, put: world(x, -4.2), is: c => c.k === 'lamp'});
  if (/petrol/.test(R.goal()) || TR.fuel < 38)
   a.push({
    id: 'can',
    find: () =>
     R.items
      .filter(o => o.k === 'can' && !o.gone && !o.by && o.z > 440 && o.L > 1)
      .sort((q, w) => H(q.x - TR.p.x, q.z - TR.p.z) - H(w.x - TR.p.x, w.z - TR.p.z))[0],
    pos: o => o,
    put: world(-1.95, 2.15),
    is: c => c.k === 'can' || c.home
   });
  return a;
 };
 /** the gun house: one for everybody who has none */
 const gun = i => {
  const p = P[i];
  if (!G.yard || p.guns.some(q => q.id !== 'wrench')) return null;
  const L = R.items.filter(o => o.k === 'gun' && !o.gone && !o.by && o.z > 440);
  return L[i % Math.max(1, L.length)];
 };
 const press = (i, p) => {
  if (/Hold/.test(p.ms || '')) btn(i, 0, !p.lock);
  else btn(i, 0, f % 24 < 8);
 };
 const board = (i, p) => {
  // the first one drives, the others take the seat beside and the back
  const free = [0, 1, 2, 3].filter(k => !P.some(q => q.on && q !== p && q.seat === k)),
   seat = i ? (free.find(k => k >= i) ?? free.find(k => k)) : 0,
   w = world(R.SEATS[seat].x, R.SEATS[seat].z);
  if (!go(i, p, world(...R.SEATS[seat].out), 0.5)) return;
  look(i, p, w);
  if ([/drive/, /get in/, /climb|truck gun/, /climb/][seat].test(p.ms || '')) btn(i, 0, f % 24 < 8);
 };
 // ---- the trip ----
 let still = 0,
  sum0 = '',
  last = '';
 while (G.mode === 'play' && T < LIM.end) {
  T += dt;
  f++;
  clear();
  const s = -TR.p.z,
   J = G.yard ? jobs() : [];
  if (G.yard && !J.length) mark('built', 'the truck is whole');
  for (const [i, c] of Object.entries(claim)) if (!J.some(j => j.id === c.id)) delete claim[i];
  for (let i = 0; i < n; i++) {
   const p = P[i],
    pad = PADS[i];
   if (p.gr) {
    const k = p.gr.k;
    mark('grab', 'player ' + (i + 1) + ' is grabbed: ' + k);
    if (k === 'wiggle') pad.axes[0] = f % 20 < 10 ? 1 : -1;
    else if (k === 'match') btn(i, {use: 0, light: 1, alt: 2}[p.gr.key], f % 30 < 10);
    else if (k !== 'still') btn(i, 0, f % 9 < 4);
    continue;
   }
   if (p.dr) {
    btn(i, 0, f % 9 < 4);
    continue;
   }
   if (p.mode === 'seat') {
    if (p.seat > 1 && !G.yard) {
     // from the back: turn to the nearest one and shoot
     const m = [...M.filter(m => m.b && m.s === 'hunt'), ...R.RA.filter(r => r.b && !r.dead && r.hp > 0)]
      .map(m => [H(m.x - p.head.x, m.z - p.head.z), m])
      .filter(([d, m]) => d < 30 && R.los(p.head.x, p.head.z, m.x, m.z))
      .sort((a, b) => a[0] - b[0])[0]?.[1];
     if (m) {
      const e = wr(Math.atan2(-(m.x - p.head.x), -(m.z - p.head.z)) - p.wyaw);
      pad.axes[2] = Math.abs(e) < 0.03 ? 0 : -Math.sign(e) * (0.16 + 0.84 * Math.sqrt(Math.min(1, Math.abs(e) * 1.6)));
      btn(i, 7, Math.abs(e) < 0.15 && f % 14 < 6);
     }
     btn(i, 3, R.WPN[p.guns[p.gi]?.id] && p.guns[p.gi].n === 0 && f % 60 < 6);
    }
    if (G.yard && J.length) btn(i, 0, f % 24 < 8);
    else if (p.seat === 0) {
     const inY = !!G.yard,
      dz = TR.p.z - 444,
      la = 6 + Math.abs(TR.spd) * 0.7,
      open = R.YARD.gate.k > 0.9;
     let tx = 0,
      tz = 432,
      want = 6;
     if (inY) {
      if (dz > 22) tz = 444 + 14;
      if (!open) want = dz > 13 ? 4 : 0;
      if (P.some(q => q.on && q.mode !== 'seat')) want = 0;
     } else {
      const o = window.lane(s, p, n, f);
      tx = R.roadX(s + la) + o;
      tz = -(s + la);
      want = Math.min(12, p.clear < 26 ? 3 + p.clear * 0.35 : 12);
     }
     let e = wr(Math.atan2(-(tx - TR.p.x), -(tz - TR.p.z)) - TR.yaw),
      m = cl(-e * 2.6, 1),
      g = cl((want - TR.spd) * 0.6, 1);
     if (want < 0.5) g = TR.spd > 0.5 ? -1 : 0;
     p.no = want > 2 && Math.abs(TR.spd) < 0.6 ? (p.no || 0) + dt : 0;
     if (p.no > 5) ((g = p.no % 6 < 3 ? -1 : 1), g < 0 && (m = -m));
     // a new player holds the trigger, that starts the engine too
     if (inY && !TR.on) g = 1;
     pad.axes[0] = Math.abs(m) < 0.03 ? 0 : Math.sign(m) * (0.16 + 0.84 * Math.abs(m));
     if (g > 0) btn(i, 7, g);
     else if (g < 0) btn(i, 6, -g);
    }
    continue;
   }
   if (p.mode !== 'foot' || p.hl) continue;
   const c = p.carry;
   if (c) {
    const j = J.find(j => j.id === claim[i]?.id && j.is(c)) || J.find(j => j.is(c));
    if (!j || (c.k === 'can' && c.L < 0.05)) {
     delete claim[i];
     btn(i, 7, f % 24 < 8);
    } else {
     claim[i] = {id: j.id, it: c};
     const there = go(i, p, j.put, 0.55);
     if (/^Hold/.test(p.ms || '') && !/take/.test(p.ms)) {
      pad.axes[0] = pad.axes[1] = 0;
      btn(i, 0, !p.lock);
     } else if (there) pad.axes[2] = Math.sin(T * 2) > 0 ? 0.5 : -0.5;
    }
    continue;
   }
   // the nuts of a wheel somebody has just lifted on, the cables of a battery, a lamp on its cable, a door on one hinge, an engine without its bolts
   const nuts = J.find(j => j.hung && !P.some(o => o !== p && o.on && o.wj?.part === j.id));
   if (nuts) {
    delete claim[i];
    const there = go(i, p, nuts.put, 0.55);
    if (/^Hold.*(wheel|battery|headlight|door|engine|V8)/.test(p.ms || '')) {
     pad.axes[0] = pad.axes[1] = 0;
     btn(i, 0, !p.lock);
    } else if (there) pad.axes[2] = Math.sin(T * 2) > 0 ? 0.5 : -0.5;
    continue;
   }
   let q = claim[i];
   if (q && (q.it.by || q.it.gone)) q = claim[i] = null;
   if (!claim[i]) {
    delete claim[i];
    for (const j of J) {
     if (j.hung) continue;
     if (Object.values(claim).some(k => k?.id === j.id) || P.some(o => o.on && o.carry && j.is(o.carry) && o !== p && j.id[0] !== 'f' && j.id[0] !== 'r'))
      continue;
     const it = j.find();
     if (it) {
      claim[i] = {id: j.id, it, j};
      break;
     }
    }
    q = claim[i];
   }
   const w = !q && gun(i);
   if (w) {
    const there = go(i, p, w, 1);
    if (/take/.test(p.ms || '') && (there || H(w.x - p.x, w.z - p.z) < 2)) press(i, p);
   } else if (q) {
    const j = J.find(j => j.id === q.id);
    const there = j && go(i, p, j.pos(q.it), 1);
    if (/pick up|take|lift/.test(p.ms || '') && (there || H(j.pos(q.it).x - p.x, j.pos(q.it).z - p.z) < 2.2)) press(i, p);
   } else if (!J.length || !G.yard) board(i, p);
  }
  R.pose(T * 1000, dt);
  R.tick(dt);
  if (!G.yard) mark('gate', 'out of the gate');
  if (
   M.some(m => m.b && m.s === 'hunt' && P.some(p => p.on && H(m.x - p.x, m.z - p.z) < 25)) ||
   R.RA.some(r => r.b && !r.dead && P.some(p => p.on && H(r.x - p.x, r.z - p.z) < 25))
  )
   mark('fight', 'first enemy after them');
  if (G.cue.man) mark('scare', 'first scare: somebody on the road');
  if (-TR.p.z > 108) {
   mark('station', 'at the petrol station');
   return out('');
  }
  for (const p of P) if (p.on && !isFinite(p.x + p.z + p.yaw + p.hp)) return out('a number is not a number');
  const o = R.goal();
  if (!G.yard && TR.fuel <= 0) return out('the tank is empty before the first petrol station');
  if (o.replace(/\d+/, '') !== last.replace(/\d+/, '')) L('"' + (last = o) + '"');
  // somebody who gets nowhere for 45 seconds is stuck
  if (f % 60 === 0) {
   const u = JSON.stringify([
    Math.round(TR.p.x / 3),
    Math.round(TR.p.z / 3),
    J.map(j => j.id),
    Math.round(TR.fuel),
    R.YARD.gate.k > 0.5,
    P.map(p => p.on && p.seat)
   ]);
   still = u === sum0 ? still + 1 : 0;
   sum0 = u;
   if (still > 45) return out('stuck: nothing got done for 45 seconds');
  }
  for (const k of ['gate', 'station']) if (at[k] === undefined && T > LIM[k]) return out('too slow: not at the ' + k + ' after ' + LIM[k] + ' seconds');
 }
 return out(G.mode === 'play' ? 'time is up' : 'the trip ended: ' + $('et').textContent);
};
