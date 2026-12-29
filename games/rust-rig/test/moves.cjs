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
  // ---- nobody moves like the one beside them, even at the same moment
  const seven = Array.from({length: 7}, (_, i) => walker('runner', i, flat.x, flat.z));
  const same = v => {
   let least = 9;
   const P0 = seven.map(w => ({...w}));
   for (let n = 0; n < 200; n++) {
    G.t += 1 / 60;
    seven.forEach(w => ((w.x = P0[0].x), go(w, v)));
    if (n < 60 || n % 10) continue;
    for (let i = 0; i < 7; i++)
     for (let j = i + 1; j < 7; j++) {
      let s = 0;
      for (let q = 1; q < 15; q++) {
       const a = seven[i].b.p,
        c = seven[j].b.p;
       s += hyp(a[q].x - a[0].x - c[q].x + c[0].x, a[q].y - c[q].y, a[q].z - a[0].z - c[q].z + c[0].z);
      }
      least = Math.min(least, s / 14);
     }
   }
   return +(least * 100).toFixed(1);
  };
  out['the two most alike, cm apart'] = {standing: same(0), walking: same(0.8), running: same(4.4)};
  for (const [k, v] of Object.entries(out['the two most alike, cm apart'])) if (v < 4) bad.push('two of them are the same when ' + k + ': ' + v + ' cm');
  // ---- a foot on the ground stays where it is, at every speed, and nothing jumps
  out.slide = {};
  out.jump = {};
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
    (out.slide[k] ??= {})[v] = +((slide / way) * 100).toFixed(1);
    (out.jump[k] ??= {})[v] = +(jump * 100).toFixed(1) + ' @' + what + ' ' + where;
    if ((slide / way) * 100 > 8) bad.push(`${k} at ${v} m/s: feet slide ${((slide / way) * 100).toFixed(0)} cm on every metre`);
    if (jump > 0.03 + 0.009 * v) bad.push(`${k} at ${v} m/s: point ${what} jumps by ${(jump * 100).toFixed(1)} % of the height`);
   }
  }
  // ---- what it costs: 16 of them, the most there can be
  const many = Array.from({length: 16}, (_, i) => walker(KINDS[i % 5], i, flat.x + i, flat.z));
  const cost = () => {
   const t = performance.now();
   for (let n = 0; n < 150; n++) many.forEach(w => go(w, 2.4));
   return (performance.now() - t) / 150;
  };
  cost();
  const c1 = cost();
  rig.MOVES.on = false;
  cost();
  const c0 = cost();
  out['ms for 16'] = {now: +c1.toFixed(2), formula: +c0.toFixed(2)};
  if (c1 > c0 + 0.6) bad.push('the movements cost ' + (c1 - c0).toFixed(2) + ' ms more for 16');
  return {out, bad};
 }, process.argv[2] === 'old');
 console.log(JSON.stringify(r.out, null, 1).replace(/\n\s{3,}/g, ' '));
 for (const x of r.bad.slice(0, 14)) L.fail(x);
});
