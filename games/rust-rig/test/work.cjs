// Jobs one sees oneself do. This looks at the thing, not at the hands: does every step change it, does whoever does it see that in the own picture,
// does what is done stay done, can a friend go on with it, and does it take as long as it always did?   node test/work.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 480, 270, 5);
 const r = await p.evaluate(async () => {
  const {P, G, M, TR, V} = rig,
   bad = [],
   did = [],
   KEY = ['fl', 'fr', 'rl', 'rr'],
   HUB = {fl: [-1, -2.3], fr: [1, -2.3], rl: [-1, 3.3], rr: [1, 3.3]},
   v = new V.Vector3(),
   w = new V.Vector3(),
   m = new V.Matrix4(),
   q4 = new V.Quaternion(),
   sc = new V.Vector3();
  let T = 1000;
  rig.OPT.intro = 0;
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  const step = (n, a = {}, b = {}, each) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const o of M) if (o.s !== 'dead') o.s = 'off';
    if (rig.RA.length) rig.clearRaiders();
    for (const q of P) if (q.on) q.hp = 100;
    rig.tick(1 / 60, [
     {...rig.none(), ...a},
     {...rig.none(), ...b}
    ]);
    rig.pose((T += 1000 / 60), 1 / 60);
    if (each?.() === false) return;
   }
  };
  // somebody stands in front of a wheel and looks at it
  const at = (q, k, far = 2.05) => {
   const [x, z] = HUB[k];
   TR.toWorld(v.set(x * far, 0, z), v);
   Object.assign(q, {mode: 'foot', seat: -1, car: null, x: v.x, z: v.z, y: undefined, yaw: TR.yaw + (x * Math.PI) / 2, pitch: -0.35});
   Object.assign(q, {vx: 0, vz: 0, vy: 0, mv: null, carry: null, scan: false, cr: false, hold: 0, lock: false, safe: 99, lamp: true});
  };
  const off = (k, q) => {
   if (TR.parts[k] > 0) TR.hurt(k, 999);
   const l = TR.loose.find(l => !l.by);
   l.by = q;
   q.carry = l;
   l.g.visible = false;
  };
  const tight = k => (TR.parts[k] >= 70 ? 8 : Math.max(0, Math.floor((TR.parts[k] - 10) / 7.5 + 0.01)));
  /** the nuts as they are drawn on that wheel: how far out along the axle each one is, and how it is turned. null: not there */
  const nuts = k => {
   const o = TR.wheels[KEY.indexOf(k)],
    n = o.n;
   if (!n?.isInstancedMesh || !n.visible || !o.g.visible) return [];
   return Array.from({length: n.count}, (_, j) => {
    n.getMatrixAt(j, m);
    m.decompose(v, q4, sc);
    return sc.x < 0.5 ? null : {x: v.x, a: 2 * Math.atan2(q4.x, q4.w)};
   });
  };
  const seat = 0.151,
   on = k => nuts(k).filter(o => o && Math.abs(o.x - seat) < 5e-5).length;
  /** how many of them somebody really sees: painted for one picture */
  const seen = (q, k) => {
   const n = TR.wheels[KEY.indexOf(k)].n;
   if (!n?.isInstancedMesh) return 0;
   const old = n.material,
    cv = document.querySelector('canvas'),
    c = document.createElement('canvas');
   n.material = new V.MeshBasicMaterial({color: 0xff00ff, fog: false, toneMapped: false});
   rig.render((T += 1), 1e-4);
   n.material = old;
   [c.width, c.height] = [cv.width, cv.height];
   const g = c.getContext('2d');
   g.drawImage(cv, 0, 0);
   const D = g.getImageData(0, 0, c.width, c.height).data,
    px = new Array(n.count).fill(0),
    at = px.map((_, j) => {
     n.getMatrixAt(j, m);
     v.setFromMatrixPosition(m).applyMatrix4(n.matrixWorld).project(q.cam);
     return [((v.x + 1) / 2) * c.width, ((1 - v.y) / 2) * c.height];
    });
   for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++) {
     const i = (y * c.width + x) * 4;
     if (D[i] < D[i + 1] * 1.6 + 40 || D[i + 2] < D[i + 1] * 1.6 + 40) continue;
     let j = 0;
     at.forEach((a, k) => {
      if (Math.hypot(a[0] - x, a[1] - y) < Math.hypot(at[j][0] - x, at[j][1] - y)) j = k;
     });
     px[j]++;
    }
   return px.filter(n => n >= 12).length;
  };
  /** how much the rim moves against the truck in the own picture, in thousandths of its height: the place where it is most */
  const rock = (q, k, n, use) => {
   const o = TR.wheels[KEY.indexOf(k)].g,
    first = [];
   let most = 0;
   step(n, use ? {use: true} : {}, {}, () => {
    q.cam.updateMatrixWorld(true);
    o.updateWorldMatrix(true, false);
    for (let j = 0; j < 12; j++) {
     o.localToWorld(v.set(HUB[k][0] * 0.2, 0.3 * Math.cos(j / 1.91), 0.3 * Math.sin(j / 1.91)));
     // where the same place was on the truck at first
     first[j] ||= o.parent.worldToLocal(v.clone());
     o.parent.localToWorld(w.copy(first[j])).project(q.cam);
     v.project(q.cam);
     if (Math.abs(w.x) < 1 && Math.abs(w.y) < 1) most = Math.max(most, Math.hypot((v.x - w.x) * q.cam.aspect, v.y - w.y) * 500);
    }
   });
   return most;
  };

  // ---- a wheel goes on: every nut is seen going on and turned by the tool
  rig.join(['km']);
  rig.start(0);
  rig.resetTruck(150, {keep: true});
  const q = P[0];
  at(q, 'fl');
  off('fl', q);
  step(40);
  {
   const hub = new V.Vector3();
   let n = 0,
    s = 0,
    hold = 0,
    ring = 0,
    late = 0,
    still = 0,
    far = 0,
    deep = 0,
    was = [];
   const eyes = [];
   while (s++ < 260 && !q.lock) {
    step(1, {use: true});
    ring = Math.max(ring, q.show);
    if (!q.lock && q.hold < hold) bad.push('fitting: the seconds start again at ' + hold.toFixed(2));
    hold = q.hold;
    const now = tight('fl'),
     N = nuts('fl');
    if (now > n || q.lock) {
     // it is this one, in this very moment
     const j = N.findIndex((o, j) => o && Math.abs(o.x - seat) < 5e-5 && !(was.at(-1)?.[j] && Math.abs(was.at(-1)[j].x - seat) < 5e-5));
     if (on('fl') !== now) late++;
     if (j >= 0) {
      const a = was.slice(-9).map(o => o[j]?.a ?? N[j].a);
      if (Math.max(...a) - Math.min(...a) < 0.3) still++;
      // the tool: the nearest point of it
      TR.wheels[0].n.getMatrixAt(j, m);
      w.setFromMatrixPosition(m).applyMatrix4(TR.wheels[0].n.matrixWorld);
      let d = 9;
      for (const g of Object.values(q.H.tools))
       if (g?.visible) {
        g.updateWorldMatrix(true, true);
        g.traverse(o => {
         const A = o.geometry?.attributes.position;
         for (let i = 0; A && i < A.count; i += 2) d = Math.min(d, v.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld).distanceTo(w));
        });
       }
      far = Math.max(far, d);
     } else still++;
     n = now;
     if (n === 3 || n === 6) eyes.push(n + ':' + seen(q, 'fl'));
    }
    was.push(N);
    if (!deep && TR.parts.fl > 0) {
     hub.setFromMatrixPosition(TR.wheels[0].g.matrixWorld);
     deep = 1 + rig.ground(hub.x, hub.z) + 0.56 - hub.y;
    }
   }
   const sec = (s - 1) / 60;
   did.push(`fitting ${sec.toFixed(2)} s, ${n} nuts, the tool at most ${(far * 100).toFixed(1)} cm from the nut that gets tight`);
   if (Math.abs(sec - 2.8) > 0.05) bad.push('fitting a wheel takes ' + sec.toFixed(2) + ' s, not 2.8');
   if (ring > 0) bad.push('fitting: a ring still fills up');
   if (late) bad.push(`fitting: ${late} times the nuts on the wheel are not what its health says`);
   if (still) bad.push(`fitting: ${still} nuts are tight and nobody turned them`);
   if (far > 0.04) bad.push(`fitting: the tool is ${(far * 100).toFixed(1)} cm from the nut it tightens`);
   if (deep - 1 > 0.02) bad.push(`fitting: the wheel is ${((deep - 1) * 100).toFixed(0)} cm in the road`);
   // the hands are away, a look down at it
   step(50);
   q.pitch = -0.8;
   step(2);
   eyes.push('8:' + seen(q, 'fl'));
   did.push('tight:seen in the own picture ' + eyes.join(' '));
   const need = {3: 2, 6: 4, 8: 7};
   for (const [a, b] of eyes.map(e => e.split(':'))) if (+b < need[a]) bad.push(`${a} nuts are tight, the one who did it sees ${b}`);
   if (eyes.length < 3) bad.push('fitting: it was not one nut after the other');
   if (TR.parts.fl < 100 || q.carry) bad.push('fitting: not done after ' + sec.toFixed(2) + ' s');
  }

  // ---- a loose one: it rocks, less with every nut, and what is tight stays tight
  at(q, 'fr');
  TR.parts.fr = 10;
  step(40);
  {
   const n0 = tight('fr'),
    a = [];
   let s = 0;
   for (const want of [2, 6]) {
    while (tight('fr') < want && s++ < 200) step(1, {use: true});
    a.push(rock(q, 'fr', 8, true));
    const t = tight('fr');
    step(40);
    if (tight('fr') !== t || on('fr') !== t) bad.push(`let go after ${t} nuts: ${tight('fr')} are tight, ${on('fr')} are on the wheel`);
   }
   while (!q.lock && s++ < 300) step(1, {use: true});
   step(30);
   a.push(rock(q, 'fr', 20, false));
   did.push(`a loose wheel rocks ${a.map(n => n.toFixed(1)).join(', ')} thousandths of the picture with 2, 6 and 8 nuts`);
   if (n0 || a[0] < 4 || a[1] > a[0] * 0.75 || a[2] > 0.5) bad.push('a loose wheel does not rock less with every nut: ' + a.map(n => n.toFixed(1)));
   if (tight('fr') < 8) bad.push('going on with a loose wheel does not end');
  }
  // from half as long as ever
  at(q, 'rr');
  TR.parts.rr = 40;
  step(40);
  {
   let s = 0;
   while (!q.lock && s++ < 200) step(1, {use: true});
   did.push(`tightening from 40: ${(s / 60).toFixed(2)} s`);
   if (Math.abs(s / 60 - 1.8) > 0.05) bad.push('tightening takes ' + (s / 60).toFixed(2) + ' s, not 1.8');
  }

  // only one is missing: a hand brings it, it does not fly there
  at(q, 'rl');
  TR.parts.rl = 62.5;
  step(40);
  {
   let air = 0,
    alone = 0;
   for (let s = 0; s < 150 && !q.lock; s++) {
    step(1, {use: true});
    const j = nuts('rl').findIndex(o => o && o.x - seat > 0.015);
    if (j < 0) continue;
    air++;
    TR.wheels[KEY.indexOf('rl')].n.getMatrixAt(j, m);
    w.setFromMatrixPosition(m).applyMatrix4(TR.wheels[KEY.indexOf('rl')].n.matrixWorld);
    let d = 9;
    q.dh[0].updateWorldMatrix(true, true);
    q.dh[0].traverse(o => {
     const A = o.geometry?.attributes.position;
     for (let i = 0; A && i < A.count; i += 3) {
      v.fromBufferAttribute(A, i);
      if (o.isSkinnedMesh) o.applyBoneTransform(i, v);
      d = Math.min(d, v.applyMatrix4(o.matrixWorld).distanceTo(w));
     }
    });
    alone = Math.max(alone, d);
   }
   did.push(`the only missing nut: ${air} frames in the air, the hand at most ${(alone * 100).toFixed(1)} cm away`);
   if (!air || alone > 0.04) bad.push(`the only missing nut flies: ${air} frames, the hand is ${(alone * 100).toFixed(1)} cm away`);
   if (tight('rl') < 8) bad.push('the only missing nut does not get tight');
  }

  // ---- two at it: one begins, the other goes on
  rig.join(['km', 'p1']);
  rig.start(0);
  rig.resetTruck(150, {keep: true});
  at(P[0], 'rl');
  at(P[1], 'rl', 5);
  off('rl', P[0]);
  step(40);
  for (let i = 0; i < 200 && tight('rl') < 3; i++) step(1, {use: true});
  const half = TR.parts.rl;
  // the second one cannot do the same nuts at the same time
  at(P[1], 'rl', 1.9);
  P[1].z += 0.6;
  step(12, {use: true}, {use: true});
  if (P[1].wj && P[0].wj) bad.push('two people turn the same nut');
  at(P[0], 'rl', 6);
  step(30);
  if (half < 25 || TR.parts.rl < half || P[0].carry) bad.push(`left alone half done: ${half} became ${TR.parts.rl}`);
  at(P[1], 'rl');
  {
   let s = 0;
   const from = tight('rl');
   while (!P[1].lock && s++ < 300) step(1, {}, {use: true});
   did.push(`a friend goes on at ${from} nuts and is done after ${(s / 60).toFixed(2)} s`);
   if (tight('rl') < 8 || s > 110) bad.push('a friend cannot go on with it: ' + tight('rl') + ' nuts after ' + (s / 60).toFixed(2) + ' s');
  }

  // ---- knocked over while hanging it on, a friend hangs it on and stops early, the first one holds the button again (the game stopped there with an error, 29 Dec)
  {
   const [A, B] = P;
   at(A, 'fr');
   at(B, 'fr', 3.2);
   off('fr', A);
   step(30);
   step(25, {use: true});
   if (A.wj?.k !== 'hang') bad.push('the scene is wrong: nobody is hanging a wheel on');
   rig.knock(A, 0.5, 2, 0);
   step(20, {use: true}, {});
   const l = TR.loose.find(l => !l.by);
   if (l) {
    l.by = B;
    B.carry = l;
    l.g.visible = false;
   }
   at(B, 'fr', 2.2);
   B.carry = l || null;
   step(5, {use: true}, {});
   for (let i = 0; i < 200 && tight('fr') < 2; i++) step(1, {use: true}, {use: true});
   const n = tight('fr');
   let err = '';
   try {
    // the friend lets go, the first one has had the button down all the time
    for (let i = 0; i < 200 && tight('fr') < 8; i++) step(1, {use: true}, {});
   } catch (e) {
    err = String(e.message);
   }
   did.push(`knocked over in the middle, a friend set ${n} nuts, then ${tight('fr')} are tight`);
   if (err) bad.push('the game stops when somebody comes back to a wheel a friend has hung on: ' + err);
   else if (n < 1 || tight('fr') < 8) bad.push(`back at the wheel after a friend: ${n} nuts, then ${tight('fr')}`);
   // nobody tightens a wheel that turns
   A.wj = null;
   TR.fix('fr', 0, 1);
   TR.parts.fr = 32;
   at(A, 'fr');
   step(12);
   const was = tight('fr');
   for (let i = 0; i < 40; i++) {
    TR.v.set(0, 0, -2.5);
    TR.spd = 2.5;
    step(1, {use: true}, {});
   }
   if (tight('fr') > was + 1) bad.push(`the truck drives off and the nuts go on: ${was}, then ${tight('fr')}`);
   TR.v.set(0, 0, 0);
   TR.spd = 0;
  }

  // ---- a new trip in the middle of it: nothing is left of the old one
  at(P[0], 'fl');
  off('fl', P[0]);
  step(30);
  for (let i = 0; i < 200 && tight('fl') < 2; i++) step(1, {use: true});
  step(6, {use: true});
  rig.start(0);
  step(20);
  for (const k of KEY) if (tight(k) !== 8 || nuts(k).some(o => o && Math.abs(o.x - seat) > 0.001)) bad.push('a new trip: wheel ' + k + ' is still half done');
  if (P[0].wj || P[0].hold || P[0].carry) bad.push('a new trip: player 1 is still at the wheel');
  if (Object.values(P[0].H?.tools || {}).some(g => g?.visible)) bad.push('a new trip: a tool is still in the hand');
  return {bad, did};
 });
 for (const t of r.did) console.log(t);
 for (const t of r.bad) L.fail(t);
});
