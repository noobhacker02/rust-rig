// On foot (start, stop, jump, stick) and how much warning an attack gives. node foot.cjs
const {run, page} = require('./h.cjs');
run(async b => {
 const pg = await page(b);
 const r = await pg.evaluate(() => {
  const {P, G, M, TR} = rig,
   out = {move: {}, stick: {}, assist: {}, attack: {}};
  rig.ren.render = () => {};
  const PADS = [
   {index: 0, id: 'x', mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({length: 17}, () => ({pressed: false, value: 0}))}
  ];
  navigator.getGamepads = () => PADS;
  const q = rig.none(),
   p = P[0],
   X = rig.roadX(-150),
   Z = 150;
  let m = null,
   safe = true;
  const fresh = () => {
   m = null;
   H.start(1, 0);
   rig.resetTruck(-230, {keep: true});
   H.foot(p, X, Z, 0);
   Object.assign(q, rig.none());
   for (let i = 0; i < 20; i++) step();
  };
  const step = () => {
   H.quiet(m);
   G.calm = false;
   if (safe) {
    p.safe = 3;
    p.hp = 100;
   } else p.safe = 0;
   H.step([q], true);
  };
  const v = () => Math.hypot(p.vx, p.vz);
  for (const [n, k] of [
   ['walk', {my: 1}],
   ['run', {my: 1, run: true}],
   ['walk aiming', {my: 1, aim: true}],
   ['walk back', {my: -1}],
   ['aside', {mx: 1}]
  ]) {
   fresh();
   Object.assign(q, k);
   const a = [];
   for (let i = 0; i < 180; i++) {
    step();
    a.push(v());
   }
   const top = Math.max(...a),
    t9 = a.findIndex(x => x > top * 0.9),
    t5 = a.findIndex(x => x > top * 0.5);
   const z0 = p.z,
    x0 = p.x;
   Object.assign(q, rig.none());
   let i = 0;
   while (v() > 0.3 && i++ < 200) step();
   out.move[n] =
    `top ${H.r(top, 2)} m/s, half after ${H.r((t5 + 1) / 60, 2)} s, 90 % after ${H.r((t9 + 1) / 60, 2)} s, after 0.25 s ${H.r(a[14], 1)} m/s, stops in ${H.r(i / 60, 2)} s and ${H.r(Math.hypot(p.x - x0, p.z - z0), 2)} m`;
  }
  // turning round while running: how long until the other way
  fresh();
  Object.assign(q, {my: 1, run: true});
  for (let i = 0; i < 150; i++) step();
  {
   const s = Math.sign(p.vz);
   q.my = -1;
   q.run = false;
   let i = 0;
   while (Math.sign(p.vz) === s && i++ < 200) step();
   out.move['from running to the other way'] = H.r(i / 60, 2) + ' s';
  }
  fresh();
  {
   const g = rig.ground(X, Z),
    c0 = p.cam.position.y;
   q.jump = true;
   step();
   q.jump = false;
   let h = 0,
    n = 1,
    up = 0,
    c = 0;
   for (let i = 0; i < 90; i++) {
    step();
    const y = p.y - rig.ground(p.x, p.z);
    if (y > h) {
     h = y;
     up = i + 2;
    }
    c = Math.max(c, p.cam.position.y - c0);
    if (y > 0.01) n = i + 2;
    else if (i > 5) break;
   }
   out.move.jump = `${H.r(h, 2)} m high, ${H.r(n / 60, 2)} s in the air, top after ${H.r(up / 60, 2)} s, eye up ${H.r(c, 2)} m`;
  }
  // the right stick
  for (const x of [0.1, 0.16, 0.2, 0.3, 0.5, 0.7, 0.9, 1]) {
   PADS[0].axes[2] = x;
   PADS[0].axes[3] = 0;
   const a = rig.read('p0', 1 / 60);
   PADS[0].axes[2] = 0;
   PADS[0].axes[3] = x;
   const u = rig.read('p0', 1 / 60);
   PADS[0].axes[3] = 0;
   PADS[0].axes[0] = x;
   const w = rig.read('p0', 1 / 60);
   PADS[0].axes[0] = 0;
   out.stick[x] = `turn ${H.r(H.deg(Math.abs(a.lx)) * 60, 0)} deg/s, up-down ${H.r(H.deg(Math.abs(u.ly)) * 60, 0)}, walking/steering ${H.r(Math.abs(w.mx), 2)}`;
  }
  // does the view move by itself
  for (const [n, a, d, k] of [
   ['10 deg beside, 10 m, no stick', 10, 10, {}],
   ['10 deg beside, 30 m, no stick', 10, 30, {}],
   ['20 deg beside, 10 m, no stick', 20, 10, {}],
   ['10 deg beside, 10 m, aim button', 10, 10, {aim: true}]
  ]) {
   fresh();
   m = rig.spawn('runner', X + Math.sin((a * Math.PI) / 180) * d, Z - Math.cos((a * Math.PI) / 180) * d, Math.PI, 'hunt');
   rig.bindM(m);
   const mx = m.x,
    mz = m.z;
   Object.assign(q, k);
   const y0 = p.yaw;
   const t = [];
   for (let i = 0; i < 60; i++) {
    m.x = mx;
    m.z = mz;
    m.wait = 9;
    m.at = 9;
    step();
    if (i === 14 || i === 29 || i === 59) t.push(H.r(H.deg(Math.abs(H.wrap(p.yaw - y0))), 1));
   }
   out.assist[n] = `view turned ${t.join(' / ')} deg after 0.25 / 0.5 / 1 s`;
  }
  // an attack on somebody who stands still and looks at it
  for (const t of ['runner', 'stray', 'crawler', 'roofer', 'brute', 'hauler', 'digger', 'watcher']) {
   fresh();
   safe = false;
   p.hp = 100;
   m = rig.spawn(t, X, Z - 14, Math.PI, t === 'watcher' ? 'stalk' : 'hunt');
   rig.bindM(m);
   let i = 0,
    in4 = -1,
    tell = -1,
    hit = -1,
    hp = 100,
    d4 = 0,
    top = 0,
    dmg = 0,
    grab = false;
   for (; i < 60 * 25; i++) {
    step();
    const d = Math.hypot(m.x - p.x, m.z - p.z);
    top = Math.max(top, m.spd || 0);
    if (in4 < 0 && d < 4) in4 = i;
    if (tell < 0 && (m.wind > 0 || m.tell > 0 || m.rush > 0 || m.leap > 0 || (m.cr > 0.5 && t === 'roofer'))) tell = i;
    if (p.hp < hp - 0.5 || p.gr || p.mode === 'rag') {
     hit = i;
     dmg = hp - p.hp;
     grab = !!p.gr;
     break;
    }
    p.hp = hp = 100;
    if (m.s === 'off' || !m.b) break;
   }
   out.attack[t] =
    hit < 0
     ? 'no attack in 25 s (state ' + m.s + ')'
     : `${H.r(i / 60, 1)} s for 14 m, fastest ${H.r(top, 1)} m/s, first blow ${in4 < 0 ? '-' : H.r((hit - in4) / 60, 2)} s after it is within 4 m, wind-up seen ${tell < 0 ? 'NONE' : H.r((hit - tell) / 60, 2) + ' s'}, ${grab ? 'grab' : 'damage ' + H.r(dmg, 0)}`;
   safe = true;
  }
  return out;
 });
 for (const k in r) {
  console.log('== ' + k);
  for (const i in r[k]) console.log('  ' + i.padEnd(34) + r[k][i]);
 }
 require('fs').writeFileSync(__dirname + '/out/foot.json', JSON.stringify(r, null, 1));
});
