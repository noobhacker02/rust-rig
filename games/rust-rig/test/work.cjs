// Jobs one sees oneself do. This looks at the thing, not at the hands: does every step change it, does whoever does it see that in the own picture,
// does what is done stay done, can a friend go on with it, and does it take as long as it always did?   node test/work.cjs
// The second half (engine, petrol, fuse):   node test/work.cjs fill
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 480, 270, 5);
 // node test/work.cjs door: only these jobs in the yard, without the wheels
 const r = await p.evaluate(async want => {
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
  const wheels = () => {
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
  };
  if (!want) wheels();

  // ---- the jobs in the yard, from this list. Only the thing is looked at: how often it changes and comes to rest, and how near a hand, a tool or
  // what is carried is in that moment
  // (half: still at it after 1.3 s, so long one of them holds the button before the friend comes. prep: what is wrong with the truck, scrap: it is mended with that)
  // deep: how far a point of a hand (in the axes of the truck) is in the metal it works on
  const X1 = y => (y < 1.58 ? 1.085 - 0.05 * ((1.3 - y) / 0.5) ** 2 : 1.069 - 0.094 * ((y - 1.58) / 0.85) ** 1.3),
   dp = new V.Vector3(),
   dq = new V.Quaternion(),
   /** the sheet of a door on its hinges: 4 cm thick, with a hole for the window */
   inDoor = i => w => {
    const s = i ? 1 : -1;
    if (!(TR.fit['door' + 'LR'[i]] > 0) || !TR.hung[i]) return 0;
    TR.doorPlace(i, TR.hung[i], dp, dq);
    w.sub(dp).applyQuaternion(dq.invert());
    const [x, y, z] = [w.x * s, w.y, w.z];
    if (y < 0.85 || y > 2.4 || z < 0.05 || z > 1.6 || (y > 1.64 && y < 2.33 && z > 0.24 && z < 1.52)) return 0;
    const out = X1(y) - 1.07;
    return x < out && x > out - 0.042 ? Math.min(out - x, x - out + 0.042) : 0;
   },
   /** the chrome ring of a bowl, and the rim of the lamp in it */
   inRing = i => w => {
    const r = Math.hypot(w.x - (i ? 0.72 : -0.72), w.y - 1.36);
    return Math.max(0, 0.0185 - Math.hypot(r - 0.233, w.z + 3.104), TR.fit['lamp' + 'LR'[i]] > 1 ? 0.0154 - Math.hypot(r - 0.198, w.z + 3.1) : 0);
   };
  /** the tank of the truck, the beam of the bed over it and the side of the bed */
  const inTank = w =>
    Math.max(
     w.z > 1.49 && w.z < 2.51 ? 0.238 - Math.hypot(w.x + 1, w.y - 0.8) : 0,
     w.z > 1.39 ? Math.min(w.x + 1.205, 0.995 - w.y, w.y - 0.865) : 0,
     w.z > 1.4 && w.y > 1.02 && w.y < 1.7 ? Math.min(w.x + 1.193, 0.05) : 0
    ),
   /** the skin of a car round its filler: flat there, as it was measured */
   inSkin =
    (x, y0, z0, lean = 0) =>
    w =>
     Math.abs(w.y - y0) < 0.25 && Math.abs(w.z - z0) < 0.3 ? Math.min(0.3, x + (y0 - w.y) * lean - Math.abs(w.x)) : 0,
   car = t => () => G.CR.find(c => c.type === t),
   /** petrol: a can of 20 L, a tank with nothing or little in it. Whatever leaves the can is in the tank */
   petrol = (n, body, at, to, y, deep) => ({
    n: 'petrol into the ' + n,
    fill: 1,
    k: 'can',
    L: 20,
    keep: 1,
    body,
    at,
    to,
    mouth: [to[0], y, to[1]],
    prep: () => ((body?.() || TR).fuel = body ? 0 : 3),
    in: () => (body?.() || TR).fuel > (body ? 19.95 : 22.95) && !(body ? body().caps?.['cap' + (at[0] > 0 ? 1 : 0)] : TR.fit?.fuel),
    sum: c => c.L + (body?.() || TR).fuel,
    sec: 3.84,
    steps: body ? 3 : 4,
    deep
   }),
   /** and out of a car somebody left on the road: an empty can, 12 L in the tank */
   siphon = (n, type, at, to, y, deep) => {
    const J = {
     n: 'siphon ' + n,
     fill: 1,
     k: 'can',
     L: 0.01,
     keep: 1,
     road: () => (J.c = rig.addCar(type, rig.roadX(70) + 3, -70, 0, {fuel: 12, gang: 'scrap'})),
     body: () => J.c,
     at,
     to,
     mouth: [to[0], y, to[1]],
     in: () => J.c.fuel < 0.01 && !J.c.caps?.['cap' + (at[0] > 0 ? 1 : 0)],
     sum: c => c.L + J.c.fuel,
     sec: 5.28,
     steps: 4,
     go: 130,
     deep
    };
    return J;
   };
  const whole = k => () => !TR.gone[k] && TR.parts[k] > 50,
   JOBS = [
    {n: 'engine', fill: 1, k: 'engine', at: [0.3, -3.98], to: [0, -2.4], in: whole('engine'), sec: 4.27, steps: 6, go: 114},
    petrol('truck', null, [-2.06, 1.72], [-1.325, 1.76], 0.965, inTank),
    petrol('pickup', car('pickup'), [-1.75, 2.05], [-1.003, 2.09], 0.9, inSkin(1.003, 0.9, 2.09)),
    petrol('four by four', car('jeep'), [1.68, 0.79], [0.936, 0.75], 0.9, inSkin(0.936, 0.9, 0.75)),
    petrol('bus', car('bus'), [-1.77, 1.11], [-1.023, 1.15], 0.96, inSkin(1.023, 0.96, 1.15, -0.07)),
    siphon('a pickup', 'pickup', [-1.76, 2.05], [-1.003, 2.09], 0.9, inSkin(1.003, 0.9, 2.09)),
    siphon('a small car', 'hatch', [1.59, 0.85], [0.83, 0.81], 0.9, inSkin(0.83, 0.9, 0.81, 0.31)),
    {
     n: 'fuse',
     fill: 1,
     // nobody carries it, it comes out of the pocket. In the yard the engine and the battery would come first
     free: 1,
     at: [0.5, -4.4],
     to: [0.6, -3.5],
     prep: () => (TR.fix('engine', 100, 1), (TR.noB = false), (rig.W.fuse = false), (G.fuse = true)),
     in: () => rig.W.fuse,
     sec: 1.54,
     steps: 3,
     go: 50,
     // the lamp of the holder is lit when it is in, and only then
     lamp: () => {
      let l = null;
      TR.g.traverse(o => o.isMesh && o.userData.gauge && Math.hypot(o.position.x - 0.672, o.position.z + 3.45) < 0.02 && (l = o));
      return l;
     }
    },
    {n: 'battery', k: 'battery', at: [-0.4, -3.98], to: [-0.4, -2.6], in: () => !TR.noB, sec: 2.65, steps: 3},
    {n: 'left headlight', k: 'lamp', at: [-0.76, -4.12], to: [-0.72, -3.0], in: whole('lampL'), sec: 2.0, steps: 4, deep: inRing(0)},
    {n: 'right headlight', k: 'lamp', off: 'lampR', at: [0.76, -4.12], to: [0.72, -3.0], in: whole('lampR'), sec: 2.0, steps: 4, deep: inRing(1)},
    {
     n: 'mended headlight',
     scrap: true,
     at: [-0.76, -4.12],
     to: [-0.72, -3.0],
     prep: () => (TR.fix('lampL', 100, 1), (TR.parts.lampL = 5)),
     in: whole('lampL'),
     sec: 2.4,
     // (five, but the old one is still flying when the new one gets its plug)
     steps: 4
    },
    {n: 'left door', k: 'door', sd: 0, at: [-2.04, -1.6], to: [-1.12, -0.94], in: whole('doorL'), sec: 3.0, steps: 5, deep: inDoor(0)},
    {n: 'right door', k: 'door', sd: 1, off: 'doorR', at: [2.04, -1.6], to: [1.12, -0.94], in: whole('doorR'), sec: 3.0, steps: 5, deep: inDoor(1)}
   ].filter(J => (want === 'fill' ? J.fill : want ? J.n.includes(want) : !J.fill)),
   box = new V.Box3(),
   inv = new V.Matrix4(),
   rel = new V.Matrix4();
  /** every mesh of the truck that is there, and where. Without the bonnet: that opens by itself */
  let root = TR.shape;
  const look = () => {
   const all = new Map();
   root.updateMatrixWorld(true);
   inv.copy(root.matrixWorld).invert();
   const walk = o => {
    if (!o.visible) return;
    if (o.isMesh && !o.isInstancedMesh && !o.material?.transparent) {
     rel.multiplyMatrices(inv, o.matrixWorld);
     const A = o.geometry.attributes.position;
     // (a cable changes its shape, not its place)
     all.set(o, [...rel.elements, A.count < 400 ? A.getX(A.count - 1) + A.getY(A.count - 1) + A.getZ(A.count - 1) : 0]);
    }
    for (const c of o.children) walk(c);
   };
   for (const o of root.children) if (!(Math.abs(o.position.y - 1.42) < 0.01 && Math.abs(o.position.z + 1.36) < 0.01)) walk(o);
   return all;
  };
  const same = (a, b) => a && b && a.every((x, i) => Math.abs(x - b[i]) < 2e-4);
  /** metres from the hands, the tools and the carried thing to these meshes */
  const reach = (q, list) => {
   const pts = [];
   const from = g => {
    if (!g?.visible) return;
    g.updateWorldMatrix(true, true);
    g.traverse(o => {
     const A = o.geometry?.attributes.position;
     for (let i = 0; A && o.visible && i < A.count; i += 5) {
      const w = new V.Vector3().fromBufferAttribute(A, i);
      if (o.isSkinnedMesh) o.applyBoneTransform(i, w);
      pts.push(w.applyMatrix4(o.matrixWorld));
     }
    });
   };
   q.dh.forEach(from);
   Object.values(q.H.tools).forEach(from);
   if (q.carry) from(q.hm[q.hk]);
   let d = 9;
   for (const o of list) {
    o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    for (const w of pts) d = Math.min(d, box.distanceToPoint(w));
   }
   return d;
  };
  const yard = (J, q, far = 0) => {
   const B = J.body?.() || TR;
   B.toWorld(v.set(J.at[0] + far, 0, J.at[1] - far * 0.2), v);
   const x = v.x,
    z = v.z;
   B.toWorld(v.set(J.to[0], 0, J.to[1]), v);
   Object.assign(q, {mode: 'foot', seat: -1, car: null, x, z, y: undefined, yaw: Math.atan2(x - v.x, z - v.z), pitch: -0.3, vx: 0, vz: 0, vy: 0, mv: null});
   Object.assign(q, {carry: null, scan: false, cr: false, hold: 0, lock: false, safe: 99, lamp: true, sw: 0});
  };
  const give = (J, q) => {
    // the truck of one or two players has only a left lamp and a left door off
    if (J.off) ((TR.parts[J.off] = 0), (TR.gone[J.off] = 1));
    J.prep?.();
    if (J.scrap) return void rig.give(q, 'scrap', 3);
    if (J.free) return;
    const o =
     (J.L ? null : rig.items.find(o => o.k === J.k && !o.gone && !o.by && (J.sd === undefined || (o.sd || 0) === J.sd))) ||
     rig.addItem(J.k, q.x, q.z, {temp: true, ...(J.L ? {L: J.L} : {}), ...(J.sd === undefined ? {} : {sd: J.sd})});
    o.by = q;
    q.carry = o;
    o.g.visible = false;
    return o;
   },
   /** the same can in the hands of the other one */
   pass = (o, q) => {
    for (const p of P) if (p.carry === o) p.carry = null;
    o.by = q;
    q.carry = o;
    o.g.visible = false;
   };
  rig.join(['km', 'p1']);
  rig.start(0);
  /** a new trip for it: in the yard, or out on the road with a car there */
  const again = J => {
   if (!J.road) return rig.trip(0);
   rig.start(0);
   J.road();
   step(12);
  };
  for (const J of JOBS) {
   const [A, B] = P,
    // until the first thing is done there: an engine has to be lifted in
    go = J.go || 80,
    after = (go / 60).toFixed(1);
   again(J);
   yard(J, A);
   yard(J, B, 5);
   root = J.body?.()?.g || TR.shape;
   const can = give(J, A),
    all = J.sum?.(can);
   // the bonnet is open already
   TR.hoodT = 4;
   step(60);
   // what sways by itself (the aerial, the skull on its string) does not count
   const idle = new Set();
   let was = look();
   step(40, {}, {}, () => {
    const now = look();
    for (const [o, a] of now) if (!same(a, was.get(o))) idle.add(o);
    was = now;
   });
   // one goes through with it
   let first = 0,
    inn = 0,
    gap = 0,
    since = 0,
    early = 0,
    spill = 0,
    wet = 0,
    lips = 0,
    held = null,
    rest = 9,
    moved = new Set(),
    n = 0,
    s = 0,
    ring = 0,
    hand = 0,
    when = 0,
    hold = 0,
    deep = 0,
    deepAt = '';
   const marks = [];
   while (s++ < 400 && !A.lock) {
    step(1, {use: true});
    ring = Math.max(ring, A.show);
    if (!A.lock && A.hold < hold) bad.push(`${J.n}: the seconds start again at ${hold.toFixed(2)}`);
    hold = A.hold;
    if (J.sum) spill = Math.max(spill, Math.abs(J.sum(can) - all));
    // the finger tips and the palm: how deep is the deepest point of them
    if (J.deep && s % 3 === 0 && !A.lock)
     A.dh.forEach((h, j) => {
      if (!h.visible) return;
      h.updateWorldMatrix(true, true);
      h.traverse(o => {
       const Q = o.isSkinnedMesh && o.visible && o.geometry.attributes.position;
       for (let n = 0; Q && n < Q.count; n += 4) {
        o.applyBoneTransform(n, v.fromBufferAttribute(Q, n));
        const m = J.deep((J.body?.() || TR).toLocal(v.applyMatrix4(o.matrixWorld), w));
        if (m > deep) ((deep = m), (deepAt = `${j ? 'right' : 'left'} hand, ${A.wj?.k} ${(s / 60).toFixed(2)} s`));
       }
      });
     });
    // and what they carry (the pipe of the can goes in, that is what it is for)
    if (J.keep && J.deep && s % 3 === 0 && !A.lock && A.H.work?.w > 0.99) {
     const g = A.hm[A.hk];
     g.updateWorldMatrix(true, true);
     for (const o of g.children) {
      const Q = o.isMesh && o.visible && !o.material.transparent && o !== g.juice?.c.m && !g.juice?.b.includes(o) && o.geometry.attributes.position;
      for (let n = 0; Q && n < Q.count; n += 3) {
       const m = J.deep((J.body?.() || TR).toLocal(v.fromBufferAttribute(Q, n).applyMatrix4(o.matrixWorld), w));
       if (m > deep) ((deep = m), (deepAt = `the can, ${A.wj?.k} ${(s / 60).toFixed(2)} s`));
      }
     }
    }
    const now = look(),
     ch = [...new Set([...was.keys(), ...now.keys()])].filter(o => !idle.has(o) && !same(was.get(o), now.get(o)));
    // what is carried there counts as well: is it seen to move against the truck?
    const g = A.carry && A.hm?.[A.hk],
     at = g && g.position.clone().applyMatrix4(inv);
    if (ch.length || (at && held && at.distanceTo(held) > 0.002)) {
     first ||= s / 60;
     since = s;
    }
    held = at;
    // the other end of the hose comes off the can and up to the lips
    const o0 = g?.hose?.p0;
    if (o0 && !lips && Math.hypot(o0[0], o0[1] - 0.29, o0[2] + 0.13) > 0.1) (n++, (lips = 1), marks.push(`sucked ${(s / 60).toFixed(2)}`));
    // petrol that runs in the hose is seen as well
    const run = (g?.juice?.b.some(m => m.visible) ? g.juice.b[0].position.y + g.juice.b[1].position.y : 0) + (o0 ? o0[0] * 3 + o0[1] : 0);
    if (Math.abs(run - wet) > 0.002) since = s;
    wet = run;
    // the end of its hose comes to the mouth and stays there
    if (J.keep && g?.tip && !A.lock) {
     g.updateWorldMatrix(true, true);
     const d = g.tip
      .getWorldPosition(v)
      .applyMatrix4(inv)
      .distanceTo(w.set(...J.mouth));
     if (d < 0.05 && !inn) (n++, (inn = s), marks.push(`hose in ${(s / 60).toFixed(2)}`));
     if (inn && s - inn < 100 && d > 0.05) bad.push(`${J.n}: the hose slips out of the tank`);
    }
    gap = Math.max(gap, (s - since) / 60);
    if (J.lamp?.()?.visible && !(TR.fit.winch > 1 || J.in())) early++;
    if (ch.length) {
     ch.forEach(o => moved.add(o));
     rest = 0;
    } else if (++rest === 3 && moved.size) {
     // it moved and lies still now: that is one step one sees
     n++;
     marks.push(((s - 3) / 60).toFixed(2));
     moved.clear();
    }
    if (ch.length) {
     // (a needle shows it, nobody has to touch it)
     const l = ch.filter(o => now.has(o) && !o.userData.gauge);
     if (l.length) {
      const m = reach(A, l);
      if (m > hand) ((hand = m), (when = s / 60));
     }
    }
    was = now;
   }
   const sec = (s - 1) / 60;
   if (moved.size) (n++, marks.push(sec.toFixed(2)));
   did.push(`${J.n}: ${sec.toFixed(2)} s, ${n} steps one sees (${marks}), a hand or tool at most ${(hand * 100).toFixed(1)} cm away (at ${when.toFixed(2)} s)`);
   if (J.deep) did.push(`${J.n}: a hand is at most ${(deep * 1000).toFixed(0)} mm in the metal (${deepAt})`);
   if (deep > 0.0205) bad.push(`${J.n}: a hand is ${(deep * 1000).toFixed(0)} mm in the metal: ${deepAt}`);
   if (!J.in()) bad.push(`${J.n}: not done after ${sec.toFixed(2)} s`);
   if (J.lamp) {
    const l = J.lamp();
    did.push(`${J.n}: the lamp ${l ? (l.visible ? 'burns' : 'is dark') : 'is missing'} at the end${early ? `, and ${early} pictures too early` : ''}`);
    if (!l?.visible || early) bad.push(`${J.n}: the lamp ${early ? 'burns with no fuse in' : l ? 'stays dark' : 'is missing'}`);
   }
   if (n < J.steps) bad.push(`${J.n}: the thing changes ${n} times before it is done, not ${J.steps}: one waits`);
   if (ring > 0) bad.push(`${J.n}: a ring fills up`);
   if (Math.abs(sec - J.sec) > 0.12) bad.push(`${J.n}: takes ${sec.toFixed(2)} s, not ${J.sec}`);
   if (hand > 0.04) bad.push(`${J.n}: it moves with nobody near, ${(hand * 100).toFixed(0)} cm`);
   if (J.fill) {
    did.push(`${J.n}: the first change after ${first.toFixed(2)} s, never more than ${gap.toFixed(2)} s without one`);
    if (!first || first > 0.4) bad.push(`${J.n}: nothing changes for ${first.toFixed(2)} s`);
    if (gap > 0.7) bad.push(`${J.n}: ${gap.toFixed(2)} s without anything one sees`);
   }
   if (J.sum) {
    did.push(`${J.n}: at most ${(spill * 1000).toFixed(1)} ml are neither in the can nor in the tank, ${can.L.toFixed(2)} L are left in the can`);
    if (spill > 0.05) bad.push(`${J.n}: ${spill.toFixed(2)} L of petrol are gone`);
   }

   // begun, let go: it stays. A friend goes on with empty hands, and needs less
   again(J);
   yard(J, A);
   yard(J, B, 5);
   root = J.body?.()?.g || TR.shape;
   const c2 = give(J, A);
   step(40);
   step(go, {use: true});
   const half = look(),
    left = c2?.L;
   step(50);
   if (J.keep) {
    did.push(`${J.n}: let go after ${after} s, ${left.toFixed(1)} L are left in the can`);
    if (A.carry !== c2 || left < 1 || left > 19) bad.push(`${J.n}: let go after ${after} s, and the can has ${left.toFixed(1)} L`);
    if (Math.abs(c2.L - left) > 1e-6) bad.push(`${J.n}: it runs on after they let go`);
    if (Math.abs(J.sum(c2) - all) > 0.05) bad.push(`${J.n}: petrol is gone after they let go`);
    if (Math.abs(A.hm.can.position.y - A.cam.position.y) < 0.4 || new V.Vector3(0, 1, 0).applyQuaternion(A.hm.can.quaternion).y < 0.9)
     bad.push(`${J.n}: the can does not come up again`);
   } else if (A.carry || J.in()) bad.push(`${J.n}: let go after ${after} s, and it is ${J.in() ? 'done' : 'still in the hands'}`);
   yard(J, A, -5);
   yard(J, B);
   if (J.keep) pass(c2, B);
   step(30);
   const later = look();
   // (the cap on the other side of a car is there for whoever stands on that side)
   if ([...later].filter(([o, a]) => !half.has(o) && !(J.keep && a[12] * J.at[0] < 0.01)).length) bad.push(`${J.n}: it changes when nobody is there`);
   for (s = 0; s < 400 && !B.lock; s++) step(1, {}, {use: true});
   did.push(`${J.n}: let go after ${after} s, a friend goes on and needs ${(s / 60).toFixed(2)} s`);
   if (!J.in() || s / 60 > sec - 0.5) bad.push(`${J.n}: a friend cannot go on with it: ${J.in() ? 'done' : 'not done'} after ${(s / 60).toFixed(2)} s`);

   // knocked over in the middle with the button down all the time, a friend does it meanwhile, then they are back
   again(J);
   yard(J, A);
   yard(J, B, 5);
   const c3 = give(J, A);
   step(40);
   step(go, {use: true});
   rig.knock(A, 0.5, 2, 0);
   step(6, {use: true});
   yard(J, B);
   if (J.keep) pass(c3, B);
   let err = '';
   try {
    // (they cannot be at it at the same time)
    let both = 0;
    for (s = 0; s < 500 && !J.in(); s++) {
     step(1, {use: true}, {use: s < 40 || s > 200});
     if (A.wj && B.wj && G.t - A.wj.now < 0.1 && G.t - B.wj.now < 0.1) both++;
    }
    if (both) bad.push(`${J.n}: two people do the same step`);
    step(40, {use: true}, {use: true});
   } catch (e) {
    err = String(e.message);
   }
   if (err) bad.push(`${J.n}: the game stops after somebody was knocked over at it: ${err}`);
   else if (!J.in()) bad.push(`${J.n}: knocked over in the middle, and nobody can end it`);

   // done, let go, and the button again at once, with something else at their feet
   again(J);
   yard(J, A);
   yard(J, B, 5);
   give(J, A);
   step(40);
   err = '';
   let took = '';
   try {
    for (s = 0; s < 500 && !A.lock; s++) {
     if (s === 60)
      rig.addItem('can', A.x - Math.sin(A.yaw) * 0.45 + Math.cos(A.yaw) * 0.25, A.z - Math.cos(A.yaw) * 0.45 - Math.sin(A.yaw) * 0.25, {temp: true, L: 20});
     step(1, {use: true});
    }
    step(3);
    for (s = 0; s < 8 && !A.carry; s++) step(1, {use: true});
    took = A.carry?.k;
    step(60);
   } catch (e) {
    err = String(e.message);
   }
   if (err) bad.push(`${J.n}: the game stops when they pick something up right after it: ${err}`);
   else did.push(`${J.n}: something else in the hands right after it: ${took || 'nothing'}, fine`);

   // a new trip in the middle of it, and another truck: clean
   again(J);
   yard(J, A);
   give(J, A);
   step(40);
   step(80, {use: true});
   rig.trip(0);
   step(5);
   if (A.wj || A.hold || Object.keys(TR.fit || {}).length) bad.push(`${J.n}: a new trip, and it is still half done`);
   if (Object.values(A.H?.tools || {}).some(g => g?.visible)) bad.push(`${J.n}: a new trip, and the tool is still in the hand`);
  }
  return {bad, did};
 }, process.argv[2] || '');
 for (const t of r.did) console.log(t);
 for (const t of r.bad) L.fail(t);
});
