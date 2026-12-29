// Do the infected move like living things? Numbers for what pictures cannot show: feet that slide, jumps, everybody the same.
//   node test/moves.cjs          node test/moves.cjs old   the movement by formula, to compare
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 160, 100, 5);
 const r = await p.evaluate(old => {
  const {G, M} = rig,
   bad = [],
   out = {};
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  for (const m of M) m.s = 'off';
  rig.MOVES.on = !old;
  const PH = {runner: 2.3, brute: 2.4, hauler: 2, lantern: 2.7, caller: 2.6},
   KINDS = Object.keys(PH),
   // how fast each kind really goes in the game
   REAL = {runner: [0.8, 5.5], brute: [0.8, 6], hauler: [0.8, 5.5], lantern: [0.8, 2.6], caller: [0.8, 5]},
   hyp = Math.hypot;
  /** a body that goes straight on at v m/s from x, z */
  const walker = (k, i, x, z, yaw = Math.PI) => ({b: rig.makeBody(k, {look: k === 'runner' ? [0, 1, 2, 3, 1, 0, 2][i % 7] : 0}), k, x, z, yaw, ph: 0, v: 0});
  const go = (w, v, d = 1 / 60, more = {}) => {
   w.v += Math.max(-6 * d, Math.min(6 * d, v - w.v));
   w.x -= Math.sin(w.yaw) * w.v * d;
   w.z -= Math.cos(w.yaw) * w.v * d;
   w.ph += w.v * d * PH[w.k];
   w.b.anim({x: w.x, y: rig.ground(w.x, w.z), z: w.z, yaw: w.yaw, ph: w.ph, spd: w.v, mo: true, look: 0.8, lean: 0.3, d, jaw: 0, ...more});
  };
  const flat = {x: rig.roadX(300), z: -300};
  // ---- nobody moves like the one beside them. Compared at the moment where the two are most alike, so starting at another time does not count
  const seven = Array.from({length: 7}, (_, i) => walker('runner', i, flat.x, flat.z));
  const same = (v, secs) => {
   const film = seven.map(() => []);
   for (let n = 0; n < 60 + secs * 60; n++) {
    G.t += 1 / 60;
    seven.forEach((w, i) => {
     w.x = flat.x;
     w.z = flat.z;
     go(w, v);
     if (n < 60 || n % 4) return;
     const p = w.b.p;
     film[i].push(p.slice(3, 15).flatMap(q => [q.x - p[0].x, q.y - p[0].y, q.z - p[0].z]));
    });
   }
   let least = 99,
    who = '';
   for (let i = 0; i < 7; i++)
    for (let j = 0; j < 7; j++) {
     if (i === j) continue;
     // for every tenth moment of the one the most alike moment of the other
     let s = 0,
      c = 0;
     for (let a = 0; a < film[i].length; a += 3) {
      let m = 99;
      for (const f of film[j]) {
       let e = 0;
       for (let q = 0; q < 36; q += 3) e += hyp(film[i][a][q] - f[q], film[i][a][q + 1] - f[q + 1], film[i][a][q + 2] - f[q + 2]);
       if (e < m) m = e;
      }
      s += m / 12;
      c++;
     }
     if (s / c < least) ((least = s / c), (who = i + '-' + j));
    }
   return [+(least * 100).toFixed(1), who];
  };
  const AL = (out['the two most alike, cm apart'] = {standing: same(0, 3), walking: same(0.8, 3), running: same(4.4, 2)});
  for (const [k, v] of Object.entries(AL)) if (v[0] < 3) bad.push(`two of them (${v[1]}) are the same when ${k}: ${v[0]} cm`);
  // ---- who stands is not a statue: the chest goes at least 4 cm this way and that in ten seconds
  out['chest of those who stand, cm in 10 s'] = KINDS.map(k => {
   const w = walker(k, 0, flat.x, flat.z);
   let lo = 1e9,
    hi = -1e9,
    lz = 1e9,
    hz = -1e9;
   for (let n = 0; n < 600; n++) {
    G.t += 1 / 60;
    go(w, 0);
    if (n < 60) continue;
    const c = w.b.p[3];
    lo = Math.min(lo, c.x);
    hi = Math.max(hi, c.x);
    lz = Math.min(lz, c.z);
    hz = Math.max(hz, c.z);
   }
   const m = Math.max(hi - lo, hz - lz) * 100;
   if (m < 4) bad.push(`${k} stands like a statue: its shoulders move ${m.toFixed(1)} cm in 10 s`);
   return k + ' ' + m.toFixed(0);
  }).join(', ');
  // ---- a foot on the ground stays where it is, at every speed, and nothing jumps
  out.slide = {};
  out.jump = {};
  out.pace = {};
  for (const k of KINDS) {
   const all = Array.from({length: k === 'runner' ? 5 : 2}, (_, i) => walker(k, i, flat.x, flat.z));
   for (const v of [0.5, 0.9, 1.6, 2.4, 3.4, 4.6]) {
    let slide = 0,
     way = 0,
     jump = 0,
     what = '',
     where = '';
    for (const w of all) {
     const last = [];
     let a = null,
      c = null;
     for (let n = 0; n < 300; n++) {
      G.t += 1 / 60;
      if (w.z < flat.z - 14 || w.z > flat.z + 14) {
       w.yaw += Math.PI;
       for (let q = 0; q < 40; q++) go(w, v);
       last.length = 0;
       a = c = null;
      }
      go(w, v);
      if (n < 90) continue;
      way += w.v / 60;
      const p = w.b.p,
       pts = [11, 14, 15, 16].map(i => ({i, x: p[i].x, z: p[i].z, h: p[i].y - rig.ground(p[i].x, p[i].z) - w.b.sole[i > 14 ? 1 : 0]}));
      // of all that is on the ground something has to stand still: that carries it. The other foot may drag
      const down = pts.map((q, i) => (last[i] && q.h < 0.025 && last[i].h < 0.025 ? hyp(q.x - last[i].x, q.z - last[i].z) : 9)),
       least = Math.min(...down);
      if (least < 9) slide += least;
      last.splice(0, 4, ...pts);
      for (let i = 0; i < 17; i++) {
       const q = p[i];
       if (a && c) {
        const e = hyp(q.x - 2 * a[i][0] + c[i][0], q.y - 2 * a[i][1] + c[i][1], q.z - 2 * a[i][2] + c[i][2]) / w.b.height;
        // heads twitch, that is meant
        if (i !== 2 && e > jump) ((jump = e), (what = i), (where = w.b.move?.() + ' ' + n));
       }
      }
      c = a;
      a = p.map(q => [q.x, q.y, q.z]);
     }
    }
    const pace = all[0].b.pace?.() || 1;
    (out.pace[k] ??= {})[v] = +pace.toFixed(2);
    if (v < REAL[k][1] && v > REAL[k][0] && (pace < 0.7 || pace > 1.6)) bad.push(`${k} at ${v} m/s steps ${pace.toFixed(1)} times as fast as a living one`);
    (out.slide[k] ??= {})[v] = +((slide / way) * 100).toFixed(1);
    (out.jump[k] ??= {})[v] = +(jump * 100).toFixed(1) + ' @' + what + ' ' + where;
    if ((slide / way) * 100 > 8) bad.push(`${k} at ${v} m/s: feet slide ${((slide / way) * 100).toFixed(0)} cm on every metre`);
    if (jump > 0.03 + 0.009 * v) bad.push(`${k} at ${v} m/s: point ${what} jumps by ${(jump * 100).toFixed(1)} % of the height`);
   }
  }
  // ---- those who wait do not stand on one spot like posts, but they stay where they were put. And who fell gets up over one knee
  if (!old) {
   Object.assign(rig.P[0], {mode: 'foot', seat: -1, x: flat.x, z: flat.z + 45, safe: 99, lamp: false});
   const all = Array.from({length: 8}, (_, i) => rig.spawn('runner', flat.x - 9 + (i % 4) * 6, flat.z + 12 - (i >> 2) * 7)),
    from = all.map(m => [m.x, m.z, 0]);
   for (let n = 0; n < 40 * 60; n++) {
    G.spawnT = G.raidT = 9999;
    G.hunt.t = 9999;
    rig.P[0].hp = 100;
    rig.pose(1000 + n * 17, 1 / 60);
    rig.tick(1 / 60, [rig.none()]);
    all.forEach((m, i) => (from[i][2] = Math.max(from[i][2], hyp(m.x - from[i][0], m.z - from[i][1]))));
   }
   const far = from.map(f => +f[2].toFixed(1));
   out['how far they shamble in 40 s, m'] = far.join(' ') + ', ' + all.map(m => m.s).join(' ');
   if (far.filter(x => x > 0.5).length < 4) bad.push('those who wait stand like posts');
   if (Math.max(...far) > 5) bad.push('one of them wandered off: ' + Math.max(...far) + ' m');
   // whoever comes close is seen in full detail, and keeps the clothes it had when somebody goes away and comes back
   rig.clearM();
   const m = rig.spawn('runner', flat.x, flat.z + 12, 0, 'hunt'),
    go1 = (n, f) => {
     for (let i = 0; i < n; i++) {
      G.spawnT = G.raidT = G.hunt.t = 9999;
      Object.assign(rig.P[0], {hp: 100, safe: 9});
      f?.();
      rig.pose(90000 + i * 17, 1 / 60);
      rig.tick(1 / 60, [rig.none()]);
     }
    };
   const come = w => Object.assign(w, {goal: {x: rig.P[0].x, z: rig.P[0].z}, gt: 9});
   come(m);
   go1(5);
   const look0 = m.b?.look;
   let near = 99;
   go1(500, () => {
    come(m);
    const e = hyp(m.x - rig.P[0].x, m.z - rig.P[0].z);
    if (m.b && m.b.isFar === false) near = Math.max(near === 99 ? 0 : near, e);
   });
   out['full detail from, m'] = +near.toFixed(1);
   if (near < 9 || near > 22) bad.push('full detail comes at the wrong distance: ' + near.toFixed(1) + ' m');
   const z0 = rig.P[0].z;
   m.s = 'idle';
   m.nap = 1;
   rig.P[0].z = z0 + 260;
   go1(30, () => (m.s = 'idle'));
   const gone = !m.b;
   rig.P[0].z = z0;
   go1(30, () => (m.s = 'idle'));
   out['clothes before and after going away'] = [look0, m.b?.look, gone].join(' ');
   if (gone && m.b?.look !== look0) bad.push('it changed its clothes while nobody looked: ' + look0 + ' -> ' + m.b?.look);
   // their feet are heard, on the second trip too
   const steps = [];
   for (const trip of [1, 2]) {
    if (trip === 2) {
     rig.start(0);
     Object.assign(rig.P[0], {mode: 'foot', seat: -1, x: flat.x, z: flat.z + 45});
    }
    rig.clearM();
    const step = rig.S.step;
    let n = 0;
    rig.S.step = (...a) => (n++, step(...a));
    rig.P[0].vx = rig.P[0].vz = 0;
    const w = rig.spawn('runner', flat.x, flat.z + 26, 0, 'hunt');
    go1(150, () => come(w));
    rig.S.step = step;
    steps.push(n);
   }
   out['steps heard on trip 1 and 2'] = steps.join(' ');
   if (Math.min(...steps) < 3) bad.push('nobody hears their feet: ' + steps);
  }
  // ---- what it costs: 11 of them, more there cannot be at once
  const many = Array.from({length: 11}, (_, i) => walker(KINDS[i % 5], i, flat.x + i, flat.z));
  // turn by turn and the best of nine each: a machine that is shared stops for a moment now and then, and one such stop in one of
  // the two was a red test (29 Dec on GitHub: 0.91 against 0.39)
  const cost = () => {
   const t = performance.now();
   for (let n = 0; n < 50; n++) many.forEach(w => go(w, 2.4));
   return (performance.now() - t) / 50;
  };
  let c1 = 99,
   c0 = 99;
  for (let r = 0; r < 9; r++) {
   rig.MOVES.on = true;
   cost();
   c1 = Math.min(c1, cost());
   rig.MOVES.on = false;
   cost();
   c0 = Math.min(c0, cost());
  }
  out['ms for 11'] = {now: +c1.toFixed(2), formula: +c0.toFixed(2)};
  if (c1 > c0 + 0.4) bad.push('the movements cost ' + (c1 - c0).toFixed(2) + ' ms more for 11');
  return {out, bad};
 }, process.argv[2] === 'old');
 console.log(JSON.stringify(r.out, null, 1).replace(/\n\s{3,}/g, ' '));
 for (const x of r.bad.slice(0, 14)) L.fail(x);
});
