// Guns in numbers: shots and seconds to kill each enemy at 6 m, recoil, first reaction, what the shot plays, aim at the sky.
// node guns.cjs
const {run, page} = require('./h.cjs');
run(async b => {
 const pg = await page(b);
 const r = await pg.evaluate(() => {
  const {P, G, M, TR, WPN} = rig,
   out = {kill: {}, one: {}, sky: {}, cone: {}, lock: {}};
  rig.ren.render = () => {};
  H.start(1, 0);
  const p = P[0],
   q = rig.none(),
   X = rig.roadX(-150),
   Z = 150,
   snd = {};
  let count = false;
  for (const n in rig.S)
   if (typeof rig.S[n] === 'function' && !['set', 'engine', 'car', 'storm', 'listen', 'node', 'noise', 'tone', 'click', 'clk', 'at'].includes(n)) {
    const f = rig.S[n];
    rig.S[n] = (...a) => {
     if (count) snd[n] = (snd[n] || 0) + 1;
     return f.apply(rig.S, a);
    };
   }
  rig.resetTruck(-190, {keep: true});
  H.foot(p, X, Z, 0);
  const IDS = Object.keys(WPN).filter(i => !WPN[i].melee && !WPN[i].mnt);
  let m = null;
  const step = (pose, pin = 6) => {
   H.quiet(m);
   G.calm = false;
   p.safe = 3;
   p.hp = 100;
   p.x = X;
   p.z = Z;
   p.mode = 'foot';
   if (m && pin && m.s === 'hunt') {
    m.x = X;
    m.z = Z - pin;
    m.yaw = Math.PI;
    m.wait = 9;
    m.at = 9;
    m.vx = m.vz = 0;
   }
   H.step([q], pose);
  };
  const load = id => {
   p.guns = [{id, n: WPN[id].mag, lv: 0}];
   p.gi = 0;
   p.cd = p.rel = p.sw = 0;
   p.kick = 0;
   for (const a of ['shells', 'bullets', 'rifle', 'scrap', 'bolts', 'flares', 'fuel', 'nails'])
    try {
     rig.give(p, a, 90);
    } catch {}
  };
  const foe = (t, d = 6) => {
   // a dead one gives its body back only when it is dropped
   m = null;
   rig.start(0);
   rig.resetTruck(-190, {keep: true});
   H.foot(p, X, Z, 0);
   H.quiet(null);
   step(false);
   m = rig.spawn(t, X, Z - d, Math.PI, 'hunt');
   rig.bindM(m);
   let c = 0;
   while (!m.b && c++ < 40) {
    step(false, d);
    rig.bindM(m);
   }
   if (!m.b) throw Error('no body for ' + t);
   return m;
  };
  const TYPES = ['runner', 'stray', 'crawler', 'roofer', 'caller', 'watcher', 'brute', 'hauler'];
  for (const id of IDS) {
   const w = WPN[id],
    K = (out.kill[id] = {});
   for (const t of TYPES) {
    foe(t);
    load(id);
    p.yaw = 0;
    p.pitch = -0.06;
    let shots = 0,
     rel = 0,
     i = 0;
    for (let k = 0; k < 8; k++) step(true);
    while (m.s !== 'dead' && m.hp > 0 && i++ < 1500) {
     const g = p.guns[p.gi],
      n = g.n;
     if (n < (w.use || 1)) {
      g.n = w.mag;
      p.rel = 0;
      p.cd = 0;
      rel++;
      q.fire = false;
      step(false);
      continue;
     }
     p.yaw = 0;
     p.pitch = -0.06;
     q.fire = w.auto ? true : p.cd <= 0 && !q.fire;
     p.rel = 0;
     step(false);
     if (g.n < n) shots++;
    }
    q.fire = false;
    K[t] = m.s === 'dead' || m.hp <= 0 ? shots + ' / ' + H.r(Math.max(0, shots - 1) * w.rate + rel * w.rel, 1) + ' s' : 'no (' + Math.round(m.hp) + ' left)';
   }
   // one shot at somebody who cannot die: when does what happen
   foe('runner', 8);
   m.hp = 1e5;
   load(id);
   p.yaw = 0;
   p.pitch = -0.06;
   for (let k = 0; k < 40; k++) step(true, 8);
   if (!m.b) {
    out.one[id] = 'no body';
    continue;
   }
   const eul = () => {
    const f = p.cam.position.clone().set(0, 0, -1).applyQuaternion(p.cam.quaternion),
     a = p.cam.position.clone().set(1, 0, 0).applyQuaternion(p.cam.quaternion);
    return [H.deg(Math.asin(f.y)), H.deg(Math.atan2(-f.x, -f.z)), H.deg(Math.asin(a.y))];
   };
   const e0 = eul(),
    hp = m.hp,
    B = m.b.p.map(v => v.clone()),
    c0 = p.cam.position.clone();
   for (const n in snd) delete snd[n];
   count = true;
   let hitF = 0,
    seenF = 0,
    peak = 0,
    pf = 0,
    backF = 0,
    side = 0,
    far = 0,
    sh = 0,
    eye = 0,
    last;
   for (let i = 1; i <= 75; i++) {
    q.fire = i === 1;
    step(true, 8);
    if (i === 3) count = false;
    if (!hitF && m.hp < hp) hitF = i;
    let d = 0;
    for (const j of [1, 2, 4, 7]) d = Math.max(d, m.b.p[j].distanceTo(B[j]));
    if (i < 30) far = Math.max(far, d);
    if (!seenF && d > 0.03) seenF = i;
    const e = eul(),
     a = e[0] - e0[0];
    if (Math.abs(a) > Math.abs(peak)) {
     peak = a;
     pf = i;
    }
    side = Math.max(side, Math.abs(e[1] - e0[1]));
    if (!backF && i > pf + 1 && Math.abs(a) < Math.abs(peak) * 0.1) backF = i;
    sh = Math.max(sh, G.shake);
    eye = Math.max(eye, p.cam.position.distanceTo(c0));
    last = a;
   }
   out.one[id] =
    `damage after ${hitF} frame, body moved 3 cm after ${seenF} frames, most ${H.r(far * 100, 0)} cm | recoil up ${H.r(peak, 1)} deg at ${pf} frames, sideways ${H.r(side, 2)}, 90 % back after ${H.r(backF / 60, 2)} s, stays ${H.r(last, 2)} deg | shake ${H.r(sh, 2)}, eye ${H.r(eye * 100, 1)} cm | sounds ${JSON.stringify(snd)}`;
  }
  // straight up and straight down
  for (const [n, pi] of [
   ['up 70 deg', 1.22],
   ['down 65 deg', -1.13],
   ['level', 0]
  ]) {
   foe('runner', 8);
   m.hp = 1e5;
   load('pistol');
   for (let k = 0; k < 20; k++) step(true, 8);
   const h = m.hp;
   p.yaw = 0;
   p.pitch = pi;
   q.fire = true;
   step(true, 8);
   q.fire = false;
   out.sky[n] = Math.round(h - m.hp) + ' damage at 8 m';
  }
  // how far beside it may one aim and still hit
  for (const id of ['pistol', 'rifle', 'shotgun', 'smg'])
   for (const d of [3, 8, 15]) {
    let most = 0;
    for (let a = 0; a < 26; a += 0.5) {
     foe('runner', d);
     m.hp = 1e5;
     load(id);
     step(true, d);
     const h = m.hp;
     p.yaw = (a * Math.PI) / 180;
     p.pitch = -0.03;
     q.fire = true;
     step(true, d);
     q.fire = false;
     if (m.hp < h) most = a;
    }
    (out.cone[id] ??= {})[d + ' m'] = most + ' deg = ' + H.r(Math.tan((most * Math.PI) / 180) * d, 1) + ' m beside';
   }
  // does a runner get any nearer under fire
  for (const id of [null, 'smg', 'pistol', 'rifle', 'lmg']) {
   foe('runner', 16);
   m.hp = 1e5;
   load(id || 'pistol');
   let i = 0;
   while (m.spd < 3 && i++ < 200) step(true, 0);
   const z = Math.abs(m.z - p.z);
   let down = 0;
   for (i = 0; i < 120; i++) {
    const g = p.guns[0];
    if (g.n < 1) g.n = WPN[g.id].mag;
    p.rel = 0;
    p.yaw = Math.atan2(-(m.x - p.x), -(m.z - p.z));
    q.fire = !!id && (WPN[id].auto ? true : p.cd <= 0 && !q.fire);
    step(true, 0);
    if (m.s !== 'hunt') down++;
   }
   q.fire = false;
   out.lock[id || 'nobody shoots'] = 'came ' + H.r(z - Math.abs(m.z - p.z), 1) + ' m nearer in 2 s, on the ground ' + H.r(down / 60, 1) + ' s';
  }
  return out;
 });
 for (const k in r) {
  console.log('== ' + k);
  for (const i in r[k])
   console.log(
    '  ' +
     i.padEnd(10) +
     (typeof r[k][i] === 'string'
      ? r[k][i]
      : Object.entries(r[k][i])
         .map(([a, b]) => a + ' ' + b)
         .join(' | '))
   );
 }
 require('fs').writeFileSync(__dirname + '/out/guns.json', JSON.stringify(r, null, 1));
});
