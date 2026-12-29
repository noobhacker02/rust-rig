// What friends see somebody do: healing has both hands and its things, helping up touches, the gun stays low on the way up from the
// ground, and no foot goes through an edge on the way over it
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 320, 200, 5);
 const r = await p.evaluate(() => {
  const {P, G, M} = rig,
   bad = [],
   did = [];
  let T = 1000;
  rig.join(['p0', 'p1']);
  rig.start(0);
  const step = (n, o) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    for (const m of M) m.s = 'off';
    rig.clearRaiders();
    rig.tick(1 / 60, [Object.assign(rig.none(), o?.(i)), rig.none()]);
    rig.pose((T += 17), 1 / 60);
   }
  };
  const put = (i, x, z, yaw, pitch = 0) =>
   Object.assign(P[i], {
    mode: 'foot',
    seat: -1,
    car: null,
    x,
    z,
    y: rig.ground(x, z),
    yaw,
    wyaw: yaw,
    pitch,
    vx: 0,
    vz: 0,
    vy: 0,
    mv: null,
    gnd: true,
    carry: null,
    scan: false
   });
  const X = rig.roadX(150) + 5;
  rig.resetTruck(-190, {keep: true});
  put(1, X - 8, 150, 0);
  for (const k of ['bandage', 'medkit', 'food', 'antidote']) {
   put(0, X, 150, 0);
   step(20);
   Object.assign(P[0], {hp: 30, safe: 9, hl: null, bite: k === 'antidote' ? 1 : 0});
   rig.give(P[0], k, 2);
   rig.heal(P[0], k);
   let seen = 0,
    n = 0;
   while (P[0].hl && n++ < 300) {
    step(1);
    if (!P[0].hl) break;
    const t = Object.values(P[0].H.tools).filter(g => g?.visible).length;
    if (t && P[0].dh[0].visible && P[0].dh[1].visible) seen++;
   }
   did.push(k + ' ' + seen + '/' + n);
   if (seen < n * 0.8) bad.push(k + ': hands and things are only there in ' + seen + ' of ' + n + ' pictures');
   step(2);
   if (Object.values(P[0].H.tools).some(g => g?.visible)) bad.push(k + ': something stays in the hand afterwards');
  }
  // in the seats as well, and whoever is grabbed or knocked over stops
  for (const s of [1, 2]) {
   Object.assign(P[0], {mode: 'seat', seat: s, car: null, carry: null, hp: 30, safe: 9, hl: null, bite: 0});
   step(10);
   rig.give(rig.P[0], 'bandage', 2);
   rig.heal(P[0], 'bandage');
   step(40);
   if (!P[0].hl || !Object.values(P[0].H.tools).some(g => g?.visible) || !P[0].dh[1].visible) bad.push('seat ' + s + ': healing cannot be seen');
   rig.knock(P[0], 0, 1, 0, 0.5);
   if (P[0].hl) bad.push('knocked over and still healing');
   step(120);
  }
  // knocked out of a seat beside a wall: never through it
  let wn = 0;
  const wl = [];
  rig.World.near(-1600, 0, w => w.box && w.z1 - w.z0 > 4 && w.x1 - w.x0 < 1.2 && wl.push(w));
  for (const w of wl) {
   const s = -(w.z0 + w.z1) / 2,
    x = (w.x0 + w.x1) / 2,
    sd = x > rig.roadX(s) ? -1 : 1;
   if (wn > 9 || Math.abs(x - rig.roadX(s)) > 30) continue;
   // only where a truck can stand
   const cx = x + sd * (1.25 + (w.x1 - w.x0) / 2),
    room = z => {
     const c = {x: cx, z: z - s, r: 0.33};
     rig.collide(c, 1);
     return Math.hypot(c.x - cx, c.z - z + s) < 0.05;
    };
   if (![-2, 0, 2].every(room)) continue;
   wn++;
   for (const k of sd > 0 ? [0, 2] : [1, 3]) {
    rig.resetTruck(s, {keep: true});
    step(1);
    rig.TR.p.x = x + sd * (1.25 + (w.x1 - w.x0) / 2);
    step(2);
    Object.assign(P[0], {mode: 'seat', seat: k, car: null, carry: null, hp: 100, safe: 9, hl: null});
    step(2);
    const S = rig.TR.toWorld(new rig.V.Vector3(rig.SEATS[k].x, 1, rig.SEATS[k].z), new rig.V.Vector3());
    rig.knock(P[0], 0, 1, 0, 0.6);
    step(5);
    const B = P[0].body.p[0];
    if ((B.x - x) * sd < -0.1 && rig.World.segHit(S.x, S.z, B.x, B.z, w)) bad.push('seat ' + k + ' at ' + s.toFixed(0) + ': knocked out through the wall');
    step(60);
   }
  }
  did.push(wn + ' walls beside the seats');
  // helping up: both hands lie on the body, from whichever side one comes. Measured to the skin, not to the joints inside:
  // to the nearest joint it was red or green by the way somebody happened to lie (29 Dec), while the hands were 10 to 30 cm above them every time
  const PIECES = [
    [0, 1, 0.12],
    [1, 3, 0.07],
    [1, 6, 0.07],
    [3, 4, 0.05],
    [4, 5, 0.042],
    [6, 7, 0.05],
    [7, 8, 0.042],
    [0, 9, 0.09],
    [0, 12, 0.09],
    [9, 10, 0.075],
    [12, 13, 0.075],
    [1, 2, 0.06]
   ],
   skin = (q, x) => {
    let m = x.distanceTo(q[2]) - 0.1;
    for (const [a, b, r] of PIECES) {
     const d = q[b].clone().sub(q[a]),
      t = Math.max(0, Math.min(1, x.clone().sub(q[a]).dot(d) / (d.lengthSq() || 1)));
     m = Math.min(m, d.multiplyScalar(t).add(q[a]).distanceTo(x) - r);
    }
    return m;
   };
  rig.resetTruck(-190, {keep: true});
  const gaps = [];
  for (let n = 0; n < 4; n++) {
   put(0, X + 6, 147, 0);
   put(1, X, 147 - n * 0.7, n * 1.6);
   step(3);
   P[1].safe = 0;
   rig.goDown(P[1]);
   step(90);
   const q = P[1].body.p,
    w = n * 1.3,
    near = [9, 9];
   put(0, q[1].x + Math.sin(w) * 1.1, q[1].z + Math.cos(w) * 1.1, w, -0.75);
   for (let i = 0; i < 80 && P[1].mode === 'down'; i++) {
    P[0].safe = 9;
    step(1, () => ({use: true}));
    // the middle of the palm, not the wrist
    [5, 8].forEach((h, k) => {
     const w = P[0].body.p[h];
     near[k] = Math.min(
      near[k],
      skin(
       q,
       w
        .clone()
        .sub(P[0].body.p[h - 1])
        .setLength(0.09)
        .add(w)
      )
     );
    });
   }
   gaps.push(...near);
   if (P[1].mode === 'down') P[1].mode = 'foot';
  }
  did.push('helping: hands to the skin ' + gaps.map(v => v.toFixed(2)).join(' ') + ' m');
  if (Math.max(...gaps) > 0.05) bad.push('helping up without touching: ' + Math.max(...gaps).toFixed(2) + ' m');
  // up from the ground
  put(0, X, 150, 0);
  step(5);
  P[0].safe = 0;
  rig.knock(P[0], 0, 1.5, -2, 1.1);
  for (let i = 0; i < 400 && P[0].mode === 'rag'; i++) step(1);
  while (P[0].up > 0.02) {
   step(1);
   const c = P[0].body.p;
   if (P[0].up < 0.4 && c[8].y > c[2].y - 0.25) {
    bad.push('getting up: the gun hand is at the face');
    break;
   }
  }
  // over things
  let n = 0,
   low = 0;
  for (let i = 0; i < 90000 && n < 24; i++) {
   const s = -150 + ((i * 7.13) % 1500),
    x = rig.roadX(s) + ((i * 3.7) % 40) - 20,
    z = -s,
    a = (i * 1.9) % 6.28,
    y = rig.support(x, z, rig.ground(x, z) + 0.4, 0.2).y,
    l = rig.ledge(x, y, z, -Math.sin(a), -Math.cos(a), 1.15, 2.25);
   if (!l || l.o || l.top - y < 0.75) continue;
   const c = {x, z, r: 0.33, y};
   rig.collide(c, 0.33);
   if (Math.hypot(c.x - x, c.z - z) > 0.02) continue;
   rig.resetTruck(s - 30, {keep: true});
   put(0, x, z, a);
   P[0].st = 5;
   step(4);
   put(0, x, z, a);
   for (let k = 0; k < 20 && !P[0].mv; k++) step(1, () => ({jump: k === 2}));
   if (!P[0].mv) continue;
   n++;
   while (P[0].mv) {
    step(1);
    const m = P[0].mv;
    if (!m || m.t < 0.3 || m.t > 0.9) continue;
    for (const j of [11, 14]) {
     const f = P[0].body.p[j],
      on = (f.x - m.e.x) * m.dx + (f.z - m.e.z) * m.dz,
      e = Math.hypot(m.b.x - m.e.x, m.b.z - m.e.z);
     if (on > 0.05 && on < Math.min(e, 0.4) - 0.25 && f.y < m.e.y - 0.04) low = Math.max(low, m.e.y - f.y);
    }
   }
  }
  did.push(n + ' times over something, a foot ' + low.toFixed(2) + ' m in it at most');
  if (n < 12) bad.push('only ' + n + ' things to go over');
  if (low > 0.15) bad.push('a foot goes ' + low.toFixed(2) + ' m through an edge');
  return {bad, did};
 });
 for (const q of r.did) console.log(' ' + q);
 for (const q of r.bad) console.log(' BAD ' + q);
 if (r.bad.length) throw Error(r.bad.length + ' faults');
});
