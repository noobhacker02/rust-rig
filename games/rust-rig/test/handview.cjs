// Pictures of hands, to look at them (no test): the own ones with a wrench, the pistol aimed, the shotgun, a can and the wheel,
// the hands of a friend 1.5 m away and those of a raider 3 m away. One sheet with the whole pictures, one with the hands cut out in full size.
//   node test/handview.cjs [name] [scenes]     e.g. node test/handview.cjs old wheel,friend
const L = require('./lib.cjs'),
 fs = require('fs'),
 {execFileSync} = require('child_process');
const NAME = process.argv[2] || 'now',
 ALL = ['pistol', 'smg', 'rifle', 'shotgun', 'crossbow', 'wrench', 'can', 'wheel', 'bandage', 'medkit', 'friend', 'raider', 'hold'],
 WHAT = process.argv[3] ? process.argv[3].split(',') : ALL,
 D = L.OUT + 'hands-' + NAME + '/';
L.run(async b => {
 L.build();
 fs.mkdirSync(D, {recursive: true});
 const with_ = {
   newPage: async o => {
    const q = await b.newPage(o);
    // GAME=<file>: another build, to compare
    const go = q.goto.bind(q);
    q.goto = (u, ...a) => go(process.env.GAME ? 'file://' + process.env.GAME + '#debug-still' : u, ...a);
    await q.addInitScript(() => {
     // the same luck at the start of every picture, whatever happened before
     window.SEED = 5;
     Math.random = () => {
      const s = (window.SEED = (window.SEED + 0x6d2b79f5) | 0);
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
     };
    });
    return q;
   }
  },
  p = await L.page(with_, 1280, 720);
 await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  rig.join(['km', 'p1']);
  rig.start(0);
  rig.level(2, 1);
  let T = 1000;
  const {P, G, M, TR} = rig,
   v = new rig.V.Vector3();
  // the whole picture belongs to the first player, the friend is only looked at
  const only = (q, w) => {
   for (const k of ['x', 'y', 'w', 'h']) Object.defineProperty(q.rect, k, {get: () => (k < 'i' || k === 'w' ? w : 0), set() {}});
  };
  only(P[0], 1);
  only(P[1], 0);
  window.step = (n, f = {}, keep) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const m of M) if (m.s !== 'dead') m.s = 'off';
    if (!keep) rig.clearRaiders();
    for (const q of P) if (q.on) q.hp = 100;
    rig.tick(
     1 / 60,
     P.map((_, k) => ({...rig.none(), ...(k ? {} : f)}))
    );
    rig.pose((T += 1000 / 60), 1 / 60);
   }
  };
  window.put = (i, x, z, yaw, pitch, gun) => {
   const q = P[i];
   Object.assign(q, {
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
    carry: null,
    hl: null,
    hp: 100,
    safe: 99,
    sw: 0,
    rel: 0,
    cd: 0,
    aim: 0,
    scan: false,
    sv: 0,
    swN: false
   });
   q.guns = [{id: gun || 'wrench', n: 6, lv: 0}];
   q.gi = 0;
  };
  /** where hands are on the screen: the box round these points of the world, in pixels */
  window.box = pts => {
   const c = P[0].cam;
   let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
   for (const q of pts) {
    v.copy(q).project(c);
    if (v.z > 1) continue;
    const x = (v.x * 0.5 + 0.5) * 1280,
     y = (0.5 - v.y * 0.5) * 720;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
   }
   return [x0, y0, x1, y1];
  };
  window.scene_ = what => {
   const S = 300,
    x = rig.roadX(S) + 3,
    z = -S,
    me = P[0];
   rig.clearRaiders();
   rig.resetTruck(what === 'wheel' ? S : S - 60, {keep: true});
   TR.on = TR.lights = true;
   G.t = 40;
   G.msgT = 0;
   Object.assign(P[1], {mode: 'foot', seat: -1, car: null, x: x + 40, z: z + 40, carry: null});
   const own = () =>
    [me.hr, me.hl_, me.dh[0], me.dh[1]]
     .filter(h => {
      for (let o = h; o; o = o.parent) if (!o.visible) return false;
      return true;
     })
     .flatMap(h => {
      h.updateWorldMatrix(true, false);
      return [
       [-0.05, -0.06, -0.07],
       [0.07, 0.06, 0.02],
       [0.03, 0, 0.12]
      ].map(a => new rig.V.Vector3(...a).applyMatrix4(h.matrixWorld));
     });
   if (what === 'wrench') {
    put(0, x, z, 0.4, -0.05, 'wrench');
    step(70);
    return own;
   }
   // any gun: held at the hip, with a + behind its name aimed. The pistol is always aimed
   const gun = what.replace('+', '');
   if (rig.WPN[gun]) {
    put(0, x, z, 0.4, -0.03, gun);
    step(70, {aim: what !== gun || gun === 'pistol'});
    return own;
   }
   if (what === 'bandage' || what === 'medkit' || what === 'food' || what === 'antidote') {
    put(0, x, z, 0.4, -0.25, 'wrench');
    step(20);
    me.hl = {k: what, t0: 3, t: 3};
    step(58);
    return own;
   }
   if (what === 'can') {
    put(0, x, z, 0.4, -0.25, 'wrench');
    const c = rig.items.find(i => i.k === 'can' && !i.gone);
    c.by = me;
    me.carry = c;
    step(70);
    return own;
   }
   if (what === 'hold') {
    // no scene of the game: both hands held up to the light, a fist from its back and an open hand from the palm
    put(0, x, z, 0.4, -0.03, 'pistol');
    step(30);
    const {V, scene} = rig,
     c = me.cam;
    c.updateWorldMatrix(true, false);
    // [hand, how far open, where, the way its sleeve goes]: the left one shows its back, the right one its palm
    for (const [g, o, at, way] of [
     [me.dh[0], 0, [-0.1, 0.05, -0.46], [-0.62, -0.78, 0.12]],
     [me.dh[1], 1, [0.13, -0.02, -0.46], [0.42, -0.9, 0.1]]
    ]) {
     g.visible = true;
     g.open(o);
     for (let i = 0; i < 90; i++) g.settle(1 / 30);
     let src;
     g.traverse(k => k.isSkinnedMesh && (src = k));
     const bones = src.skeleton.bones.map(b => {
       const k = new V.Bone();
       k.matrixAutoUpdate = k.matrixWorldAutoUpdate = false;
       k.matrixWorld.copy(b.matrixWorld);
       return k;
      }),
      m = new V.SkinnedMesh(src.geometry, src.material);
     m.bindMode = V.DetachedBindMode;
     m.bind(
      new V.Skeleton(
       bones,
       bones.map(() => new V.Matrix4())
      ),
      new V.Matrix4()
     );
     m.frustumCulled = false;
     m.receiveShadow = true;
     m.matrixAutoUpdate = false;
     const Z = new V.Vector3(...way).normalize(),
      X = new V.Vector3(0, 0, -1);
     X.addScaledVector(Z, -X.dot(Z)).normalize();
     m.matrix
      .makeBasis(X, new V.Vector3().crossVectors(Z, X), Z)
      .setPosition(...at)
      .premultiply(c.matrixWorld);
     scene.add(m);
     g.visible = false;
    }
    return () => [new V.Vector3(-0.3, -0.2, -0.62), new V.Vector3(0.3, 0.2, -0.62)].map(q => q.applyMatrix4(c.matrixWorld));
   }
   if (what === 'wheel') {
    Object.assign(me, {mode: 'seat', seat: 0, car: null, carry: null, look: 0, lookP: -0.3, guns: [{id: 'pistol', n: 6, lv: 0}], gi: 0});
    for (let i = 0; i < 50; i++) {
     step(1);
     me.lookP = -0.42;
    }
    return own;
   }
   const far = what === 'friend' ? 1.5 : 3,
    yaw = 0.4,
    hx = x - Math.sin(yaw) * far,
    hz = z - Math.cos(yaw) * far;
   put(0, x, z, yaw, what === 'friend' ? -0.22 : -0.14, 'wrench');
   if (what === 'friend') {
    put(1, hx, hz, yaw + Math.PI - 0.8, -0.05, 'shotgun');
    step(50);
    // a gun held up, as when something is near
    P[1].rdy = 90;
    for (let i = 0; i < 40; i++) {
     P[1].rdy = 90;
     step(1);
    }
    const q = P[1].body.p;
    return () => [q[5], q[8]].flatMap(w => [w.clone().addScalar(0.09), w.clone().addScalar(-0.09)]);
   }
   const r = rig.spawnRaider(hx, hz, {s: 'idle', gun: 'rifle', gang: 'salt', yaw: yaw + Math.PI + 0.5});
   for (let i = 0; i < 40; i++) {
    r.cd = 9;
    step(1, {}, true);
    r.x = hx;
    r.z = hz;
    r.yaw = yaw + Math.PI + 0.5;
   }
   return () => [r.b.p[5], r.b.p[8]].flatMap(w => [w.clone().addScalar(0.09), w.clone().addScalar(-0.09)]);
  };
  window.show = what => {
   SEED = 5;
   const f = scene_(what);
   for (const id of ['hud', 'obj']) document.getElementById(id).hidden = true;
   rig.settle();
   for (let i = 0; i < 2; i++) rig.render((T += 16.7), 1 / 60);
   return box(f());
  };
 });
 const cuts = [];
 for (const what of WHAT) {
  const t0 = Date.now(),
   r = await p.evaluate(w => show(w), what);
  await p.screenshot({path: D + what + '.png', timeout: 90000});
  cuts.push([what, r]);
  console.log(what, Date.now() - t0 + ' ms', r.map(v => Math.round(v)).join(' '));
 }
 // the hands in full size, 480 x 360, twice as big when they are far away
 const list = [];
 for (const [what, [x0, y0, x1, y1]] of cuts) {
  const w = what === 'raider' || what === 'friend' ? 320 : 640,
   h = w * 0.75,
   x = Math.round(Math.max(0, Math.min(1280 - w, (x0 + x1) / 2 - w / 2))),
   y = Math.round(Math.max(0, Math.min(720 - h, (y0 + Math.min(y1, 720)) / 2 - h / 2)));
  execFileSync('ffmpeg', [
   '-v',
   'error',
   '-y',
   '-i',
   D + what + '.png',
   '-vf',
   `crop=${w}:${h}:${x}:${y},scale=640:480:flags=lanczos`,
   D + 'cut-' + what + '.png'
  ]);
  list.push(D + 'cut-' + what + '.png');
 }
 const sheet = (files, w, h, out) =>
  execFileSync('ffmpeg', [
   '-v',
   'error',
   '-y',
   ...files.flatMap(f => ['-i', f]),
   '-filter_complex',
   files.map((_, i) => `[${i}]scale=${w}:${h}[a${i}]`).join(';') +
    ';' +
    files.map((_, i) => `[a${i}]`).join('') +
    (files.length > 1 ? `xstack=inputs=${files.length}:fill=black:layout=${files.map((_, i) => `${(i % 4) * w}_${Math.floor(i / 4) * h}`).join('|')}` : 'null'),
   '-frames:v',
   '1',
   '-q:v',
   '3',
   out
  ]);
 sheet(
  WHAT.map(w => D + w + '.png'),
  640,
  360,
  L.OUT + `hands-${NAME}.jpg`
 );
 sheet(list, 480, 360, L.OUT + `hands-${NAME}-cut.jpg`);
 console.log(`pictures: test/out/hands-${NAME}.jpg, test/out/hands-${NAME}-cut.jpg`);
});
