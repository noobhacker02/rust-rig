// Do the hands hold what they hold? Every point of both hands against the real shape of every gun, in the running game:
// in your own view and on the body that your friends see. A hand must lie on the gun, and nothing may go into it.
// Then the same for everything else in your own hands: wrench, can, steering wheels, bandage and so on (tools/things.cjs).
//   node test/grip.cjs [ids]     e.g. node test/grip.cjs rifle,smg   or   node test/grip.cjs wrench,can
const L = require('./lib.cjs'),
 {solid, triangles} = require('../tools/solid.cjs'),
 {THINGS, open} = require('../tools/things.cjs');
const ALL = process.argv[2]
  ? process.argv[2].split(',')
  : ['pistol', 'revolver', 'flaregun', 'sawn', 'shotgun', 'smg', 'rifle', 'sniper', 'crossbow', 'lmg', 'flamer', 'nailer', 'turner', ...Object.keys(THINGS)],
 IDS = ALL.filter(i => !THINGS[i]);
const DEEP = 0.006, // how deep skin may be pressed in
 NEAR = 0.004, // this close counts as touching
 TOUCH = {left: 0.03, right: 0.05}; // so much of the hand has to touch. On a pistol the left hand mostly lies on the right one
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.join(['p0', 'p1']);
  rig.deal(0);
  rig.start(0);
  rig.resetTruck(-190, {keep: true});
  let T = 1000;
  const V3 = rig.P[0].cam.position.constructor,
   M4 = rig.P[0].cam.matrixWorld.constructor,
   v = new V3(),
   inv = new M4();
  window.step = (n, f = {}) => {
   for (let i = 0; i < n; i++) {
    rig.G.spawnT = rig.G.raidT = 9999;
    if (rig.G.hunt) rig.G.hunt.t = 9999;
    for (const m of rig.M) if (m.s !== 'dead') m.s = 'off';
    if (rig.RA.length) rig.clearRaiders();
    rig.P.forEach(q => q.on && (q.hp = 100));
    T += 1000 / 60;
    rig.tick(
     1 / 60,
     rig.P.map((q, k) => ({...rig.none(), ...(k ? {} : f)}))
    );
    rig.pose(T, 1 / 60);
   }
  };
  // the points of a hand, seen from the gun, in tenths of a millimetre
  const add = (o, G, out, want) => {
   const g = o.geometry,
    P = g.attributes.position,
    I = g.attributes.skinIndex,
    W = g.attributes.skinWeight;
   o.updateWorldMatrix(true, false);
   for (let i = 0; i < P.count; i++) {
    if (o.isSkinnedMesh) {
     let w = 0;
     for (let k = 0; k < 4; k++) if (want(I.getComponent(i, k))) w += W.getComponent(i, k);
     if (w < 0.6) continue;
     v.fromBufferAttribute(P, i);
     o.applyBoneTransform(i, v);
    } else {
     v.fromBufferAttribute(P, i);
     if (v.z > 0.075) continue;
    }
    v.applyMatrix4(o.matrixWorld).applyMatrix4(G);
    out.push(Math.round(v.x * 1e4), Math.round(v.y * 1e4), Math.round(v.z * 1e4));
   }
  };
  window.hands = () => {
   const q = rig.P[0],
    id = q.gid,
    r = {};
   const see = o => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
   };
   q.vg[id].updateWorldMatrix(true, false);
   inv.copy(q.vg[id].matrixWorld).invert();
   // only what is drawn: the meter hangs on the left hand too and is hidden while a gun is up
   const own = (g, n) => g && see(g) && g.traverse(o => o.isMesh && see(o) && add(o, inv, (r[n] ||= []), k => k > 0));
   own(q.hr, 'own right');
   own(q.lh, 'own left');
   q.wg[id].updateWorldMatrix(true, false);
   inv.copy(q.wg[id].matrixWorld).invert();
   const m = q.body.mesh,
    all = m.skeleton.bones.length,
    half = 16 + (all - 16) / 2; // 16 bones everybody has, then the fingers of the left hand and of the right
   add(m, inv, (r['body left'] = []), k => k === 6 || (k >= 16 && k < half));
   add(m, inv, (r['body right'] = []), k => k === 9 || k >= half);
   return r;
  };
  const bod = {},
   one = new V3(1, 1, 1);
  const hold = (b, id) => {
   const y = rig.ground(0, -150);
   b.anim({
    x: 0,
    y,
    z: -150,
    yaw: 0,
    ph: 0,
    spd: 0,
    d: 1 / 60,
    aim: v.set(0, 1.5 + y, -170),
    long: !/pistol|revolver|sawn/.test(id),
    hand2: rig.gunCopy(id, 1).userData.hand2,
    grip: id,
    low: 0,
    rec: 0,
    reload: -1
   });
  };
  const both = (b, inv) => {
   const r = {left: [], right: []},
    m = b.mesh;
   add(m, inv, r.left, k => k === 6 || (k >= 16 && k < 31));
   add(m, inv, r.right, k => k === 9 || k >= 31);
   return r;
  };
  window.raider = (id, rank) => {
   const b = (bod[rank] ||= rig.makeBody('raider', {tint: 0, gang: 'toll', rank}));
   for (let i = 0; i < 40; i++) {
    rig.G.t += 1 / 60;
    hold(b, id);
   }
   return both(b, inv.compose(b.gun.p, b.gun.q, one).invert());
  };
  window.corpse = () => {
   const b = rig.makeBody('raider', {tint: 0, gang: 'toll', rank: 'normal'});
   hold(b, 'rifle');
   b.far(true);
   for (let i = 0; i < 20; i++) {
    rig.G.t += 1 / 60;
    b.anim({x: 30, y: rig.ground(30, -150), z: -150, yaw: 2, ph: 0, spd: 0, d: 1 / 60});
   }
   b.far(false);
   const r = both(b, inv.identity());
   let far = 0;
   for (const [w, h] of [
    ['left', 5],
    ['right', 8]
   ])
    for (let i = 0; i < r[w].length; i += 3)
     far = Math.max(far, Math.hypot(r[w][i] / 1e4 - b.p[h].x, r[w][i + 1] / 1e4 - b.p[h].y, r[w][i + 2] / 1e4 - b.p[h].z));
   return far;
  };
  window.take = (id, lv) => {
   const q = rig.P[0];
   Object.assign(q, {mode: 'foot', seat: -1, cr: false, x: rig.roadX(-150), z: 150, yaw: 0, pitch: 0, lamp: false, scan: false, carry: null});
   q.guns.length = 1;
   Object.assign(q.guns[0], {id, n: 5, lv});
   q.gi = 0;
   step(40);
  };
 });
 const POSES = [
  ['still', 25, {}],
  ['aiming', 25, {aim: 1}],
  ['aiming up', 25, {aim: 1}, 0.6],
  ['looking down', 25, {}, -0.7],
  ['walking', 40, {my: -1}],
  ['turning', 20, {lx: 0.08}],
  ['crouched', 30, {crouch: 1}],
  ['shooting', 4, {aim: 1, fire: 1}]
 ];
 const bad = [];
 for (const id of IDS)
  for (const lv of [0, 3]) {
   const f = {},
    name = id + (lv ? ' level ' + lv : '');
   await p.evaluate(([id, lv]) => take(id, lv), [id, lv]);
   // the gun as it is in the hand, with everything that has been built on to it
   for (const [k, g] of [
    ['own', 'vg'],
    ['body', 'wg']
   ])
    f[k] = solid((await p.evaluate(`(${triangles})(rig.P[0].${g}['${id}'])`)).T, [-0.12, -0.2, -0.46], [0.12, 0.16, 0.17], 0.003);
   const worst = {};
   for (const [pose, n, inp, pitch = 0] of lv ? POSES.filter(q => /aiming$|turning/.test(q[0])) : POSES) {
    const r = await p.evaluate(
     ([n, inp, pitch]) => {
      rig.P[0].pitch = pitch;
      step(n, inp);
      return hands();
     },
     [n, inp, pitch]
    );
    for (const w in r) {
     const a = r[w],
      N = a.length / 3,
      S = f[w.split(' ')[0]];
     let deep = 0,
      near = 0,
      at = null;
     for (let i = 0; i < a.length; i += 3) {
      const d = S(a[i] / 1e4, a[i + 1] / 1e4, a[i + 2] / 1e4);
      if (d < NEAR) near++;
      if (-d > deep) {
       deep = -d;
       at = [a[i] / 1e4, a[i + 1] / 1e4, a[i + 2] / 1e4];
      }
     }
     const q = (worst[w] ||= {deep: 0, touch: 1});
     if (deep > q.deep) Object.assign(q, {deep, when: pose, at});
     if (near / N < q.touch) Object.assign(q, {touch: near / N, loose: pose});
    }
    if ((!r['own right'] || !r['own left']) && !(id === 'sniper' && /aim|shoot/.test(pose))) bad.push(`${name} ${pose}: a hand is missing in your own view`);
   }
   for (const w in worst) {
    const q = worst[w],
     t = `${name} ${w}: ${(q.deep * 1000).toFixed(1)} mm in (${q.when} ${q.at}), touches with ${(q.touch * 100).toFixed(0)}% (${q.loose})`;
    console.log(t);
    if (q.deep > DEEP || q.touch < (/left/.test(w) && /pistol|revolver|flaregun/.test(id) ? 0.012 : TOUCH[w.split(' ')[1]])) bad.push(t);
   }
  }
 // everything that is no gun, in every moment of its job
 const T = ALL.filter(i => THINGS[i]);
 if (T.length) await open(p);
 for (const id of T)
  for (let k = 0; k < THINGS[id][1]; k++) {
   const r = await p.evaluate(([id, k]) => thing(id, k), [id, k]);
   for (const h of THINGS[id][0]) {
    const o = r?.[h];
    if (!o) {
     bad.push(`${id} ${k}: no ${h === 'L' ? 'left' : 'right'} hand on it`);
     continue;
    }
    const S = solid(o.T, [-0.13, -0.15, -0.16], [0.13, 0.15, 0.14], 0.003),
     N = o.H.length / 3;
    let deep = 0,
     near = 0,
     at = null;
    for (let i = 0; i < o.H.length; i += 3) {
     const c = [o.H[i] / 1e4, o.H[i + 1] / 1e4, o.H[i + 2] / 1e4],
      d = S(...c);
     if (d < NEAR) near++;
     if (-d > deep) {
      deep = -d;
      at = c;
     }
    }
    const t = `${id} ${k} ${h === 'L' ? 'left' : 'right'}: ${(deep * 1000).toFixed(1)} mm in (${at}), touches with ${((near / N) * 100).toFixed(0)}%`;
    console.log(t);
    if (deep > DEEP || near / N < 0.03) bad.push(t);
   }
  }
 // raiders, thin and thick, hold them too
 const R = IDS.filter(i => /^(pistol|revolver|sawn|shotgun|smg|rifle|lmg|sniper)$/.test(i));
 for (const id of R) {
  const S = solid((await p.evaluate(`(${triangles})('${id}', 1)`)).T, [-0.12, -0.2, -0.46], [0.12, 0.16, 0.17], 0.003);
  for (const rank of ['normal', 'heavy', 'boss']) {
   const r = await p.evaluate(([id, rank]) => raider(id, rank), [id, rank]);
   for (const w in r) {
    let deep = 0;
    for (let i = 0; i < r[w].length; i += 3) deep = Math.max(deep, -S(r[w][i] / 1e4, r[w][i + 1] / 1e4, r[w][i + 2] / 1e4));
    const t = `${id} raider ${rank} ${w}: ${(deep * 1000).toFixed(1)} mm in`;
    console.log(t);
    if (deep > DEEP) bad.push(t);
   }
  }
 }
 // somebody who lies still, seen from far and then from close by: the fingers are still on the hand
 const far = await p.evaluate(() => corpse());
 console.log('fingers of a body seen from far, then from near: ' + far.toFixed(2) + ' m from the wrist');
 if (far > 0.25) bad.push('fingers ' + far.toFixed(2) + ' m from the hand');
 if (bad.length) L.fail('\n' + bad.join('\n'));
});
