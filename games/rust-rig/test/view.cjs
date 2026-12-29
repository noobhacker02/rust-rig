// What you see of your own hands and of what is in them, measured on the real shape of every gun and tool:
// tools hang low and at the side, no finger in the scope, nothing is in a wall (own view and the body the others see),
// the hand is on the handle of the truck's door before it opens, and a bomb starts from the hand.
//   node test/view.cjs [part]     tools, aim, wall, door, bomb          GAME=<file>: another build, to compare
const L = require('./lib.cjs');
const only = process.argv[2];
L.run(async b => {
 L.build();
 const go = process.env.GAME;
 const p = await L.page(
  go
   ? {
      newPage: async o => {
       const q = await b.newPage(o),
        g = q.goto.bind(q);
       q.goto = (u, ...a) => g('file://' + go + '#debug-still', ...a);
       return q;
      }
     }
   : b,
  320,
  180,
  5
 );
 await p.evaluate(() => {
  const {P, G, M, TR, V, World} = rig;
  rig.OPT.intro = 0;
  rig.join(['km', 'p1']);
  rig.start(0);
  let T = 1000;
  // the whole picture belongs to the first player
  for (const [q, w] of [
   [P[0], 1],
   [P[1], 0]
  ])
   for (const k of ['x', 'y', 'w', 'h']) Object.defineProperty(q.rect, k, {get: () => (k < 'i' || k === 'w' ? w : 0), set() {}});
  window.step = (n, f = {}, each) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const m of M) if (m.s !== 'dead') m.s = 'off';
    for (const q of P) if (q.on) q.hp = 100;
    each?.(i);
    rig.tick(
     1 / 60,
     P.map((_, k) => ({...rig.none(), ...(k ? {} : f)}))
    );
    rig.pose((T += 1000 / 60), 1 / 60);
   }
   rig.settle();
  };
  window.put = (x, z, yaw, pitch, gun) => {
   const q = P[0];
   rig.clearRaiders();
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
    safe: 99
   });
   Object.assign(q, {sw: 0, rel: 0, cd: 0, aim: 0, scan: false, sv: 0, swN: false, toss: null});
   q.guns = [{id: gun, n: 6, lv: 0}];
   q.gi = 0;
   Object.assign(P[1], {mode: 'foot', seat: -1, x: x + 30, z: z + 30, y: rig.ground(x + 30, z + 30)});
   return q;
  };
  const S = 300;
  window.X = rig.roadX(S) + 3;
  window.Z = -S;
  rig.resetTruck(S - 60, {keep: true});
  window.on = o => {
   for (; o; o = o.parent) if (!o.visible) return false;
   return true;
  };
  /** every corner of a thing that is drawn, in the world */
  window.points = g => {
   const out = [],
    a = new V.Vector3();
   g.updateWorldMatrix(true, true);
   g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !on(o)) return;
    const q = o.geometry.attributes.position,
     I = o.geometry.index,
     n = I ? I.count : q.count;
    for (let i = 0; i < n; i++) {
     const j = I ? I.getX(i) : i;
     a.fromBufferAttribute(q, j);
     if (o.isSkinnedMesh) o.applyBoneTransform(j, a);
     a.applyMatrix4(o.matrixWorld);
     out.push(a.x, a.y, a.z);
    }
   });
   return out;
  };
  /** how much of the middle third of the picture it hides, and how high it reaches (0 top, 1 bottom) */
  window.cover = t => {
   const W = 96,
    H = 54,
    c = P[0].cam,
    g = new Uint8Array(W * H),
    v = [0, 1, 2].map(() => new V.Vector3());
   // the picture is 16 to 9 here, whatever the window is
   c.updateMatrixWorld();
   const side = (p, q, x, y) => (q.x - p.x) * (y - p.y) - (q.y - p.y) * (x - p.x);
   let top = 1;
   for (let i = 0; i < t.length; i += 9) {
    let ok = true;
    v.forEach((q, k) => {
     q.set(t[i + k * 3], t[i + k * 3 + 1], t[i + k * 3 + 2]).applyMatrix4(c.matrixWorldInverse);
     if (q.z > -0.03) ok = false;
    });
    if (!ok) continue;
    for (const q of v) {
     q.applyMatrix4(c.projectionMatrix);
     q.x = (q.x * 0.5 + 0.5) * W;
     q.y = (0.5 - q.y * 0.5) * H;
     if (q.x > 0 && q.x < W && q.y > 0) top = Math.min(top, q.y / H);
    }
    const x = v.map(q => q.x),
     y = v.map(q => q.y);
    for (let j = Math.max(0, Math.floor(Math.min(...y))); j <= Math.min(H - 1, Math.max(...y)); j++)
     for (let k = Math.max(0, Math.floor(Math.min(...x))); k <= Math.min(W - 1, Math.max(...x)); k++) {
      const a = side(v[0], v[1], k + 0.5, j + 0.5),
       b = side(v[1], v[2], k + 0.5, j + 0.5),
       d = side(v[2], v[0], k + 0.5, j + 0.5);
      if ((a >= 0 && b >= 0 && d >= 0) || (a <= 0 && b <= 0 && d <= 0)) g[j * W + k] = 1;
     }
   }
   let mid = 0,
    all = 0;
   g.forEach((u, i) => {
    if (!u) return;
    all++;
    if (i % W >= W / 3 && i % W < (W * 2) / 3) mid++;
   });
   return {top: +top.toFixed(2), mid: +(mid / ((W * H) / 3)).toFixed(3), all: +(all / (W * H)).toFixed(3)};
  };
  window.where = h => {
   h.updateWorldMatrix(true, false);
   return new V.Vector3().setFromMatrixPosition(h.matrixWorld);
  };
  window.ownHands = q => [q.hr, q.lh, q.dh[0], q.dh[1]].filter(on);
 });
 const say = (what, ok, t) => {
  console.log((ok ? 'ok   ' : '     ') + what + ': ' + t);
  if (!ok) L.fail(what + ': ' + t);
 };
 const GUNS = ['pistol', 'revolver', 'flaregun', 'sawn', 'nailer', 'shotgun', 'smg', 'rifle', 'sniper', 'crossbow', 'lmg', 'flamer', 'turner'],
  TOOLS = ['wrench', 'bat', 'machete'];

 if (!only || only === 'tools')
  for (const id of TOOLS) {
   const r = await p.evaluate(id => {
    const q = put(X, Z, 0.4, -0.03, id);
    step(90);
    const h = ownHands(q).map(h => cover(points(h)).all);
    return {...cover(points(q.vg[id])), hand: Math.max(0, ...h)};
   }, id);
   say(
    id + ' carried',
    r.top > 0.45 && r.mid < 0.01 && r.hand > 0.004,
    `its head reaches ${Math.round(r.top * 100)} % from the top, hides ${Math.round(r.mid * 100)} % of the middle third, hand on ${Math.round(r.hand * 1000) / 10} %`
   );
  }

 if (!only || only === 'aim') {
  const r = await p.evaluate(() => {
   const q = put(X, Z, 0.4, -0.03, 'sniper');
   step(60, {aim: true});
   const sniper = ownHands(q).reduce((n, h) => n + cover(points(h)).all, 0) + cover(points(q.vg.sniper)).all;
   put(X, Z, 0.4, -0.03, 'flamer');
   step(60, {aim: true});
   return {sniper, flamer: cover(points(q.vg.flamer)), hand: Math.max(0, ...ownHands(q).map(h => cover(points(h)).all))};
  });
  say('the scope of the hunting rifle', r.sniper === 0, `hands and gun hide ${(r.sniper * 100).toFixed(1)} % of the picture`);
  say(
   'flamethrower aimed',
   r.flamer.mid < 0.12 && r.hand > 0.004,
   `hides ${Math.round(r.flamer.mid * 100)} % of the middle third, hand on ${(r.hand * 100).toFixed(1)} %`
  );
 }

 if (!only || only === 'wall') {
  await p.evaluate(() => {
   window.FZ = Z - 1.2;
   window.WALL = rig.World.rect(X - 4, FZ - 0.3, X + 4, FZ);
   const deep = t => {
    let d = -9;
    for (let i = 2; i < t.length; i += 3) d = Math.max(d, FZ - t[i]);
    return Math.round(d * 1000) / 10;
   };
   // walks straight up to it, whatever way one looks
   window.atWall = (id, yaw, pitch, aim) => {
    WALL.off = false;
    const q = put(X, FZ + 0.7, yaw, pitch, id);
    let own = -99,
     seen = -99,
     n = 0;
    step(75, {my: Math.cos(yaw), mx: Math.sin(yaw), aim}, i => {
     q.yaw = yaw;
     q.pitch = pitch;
     // on the way there as well
     if (i > 8 && i % 9 === 0) {
      own = Math.max(own, on(q.vg[id]) ? deep(points(q.vg[id])) : -99);
      n++;
     }
    });
    if (on(q.vg[id])) own = Math.max(own, deep(points(q.vg[id])));
    seen = deep(points(q.wg[id]));
    return [own, seen, q.z - FZ];
   };
  });
  let worst = [-99, -99];
  for (const id of [...GUNS, ...TOOLS]) {
   const r = await p.evaluate(id => {
    const a = [atWall(id, 0, 0, false), atWall(id, 0, 0, true), atWall(id, 0.6, 0, false), atWall(id, -0.6, 0, false)];
    return {far: a[0][2], own: Math.max(...a.map(q => q[0])), seen: Math.max(a[0][1], a[1][1])};
   }, id);
   worst = [Math.max(worst[0], r.own), Math.max(worst[1], r.seen)];
   say(id + ' at a wall', r.far < 0.36 && r.own <= 3 && r.seen <= 3, `${r.own} cm in the wall in the own view, ${r.seen} cm on the body the others see`);
  }
  console.log('     worst: own ' + worst[0] + ' cm, others ' + worst[1] + ' cm');
  // once at a wall, then away from it: the friends must not see the gun point at the sky for ever (29 Dec)
  for (const id of ['rifle', 'pistol', 'wrench']) {
   const r = await p.evaluate(id => {
    WALL.off = false;
    let q = put(X, FZ + 0.36, 0.6, -0.7, id);
    step(60, {}, () => ((q.yaw = 0.6), (q.pitch = -0.7)));
    const up = q.wb || 0;
    q = put(X, FZ + 1.2, Math.PI, 0, id);
    q.wb = up;
    step(120, {}, () => ((q.yaw = Math.PI), (q.pitch = 0)));
    return [up, q.wb || 0];
   }, id);
   say(
    id + ' away from the wall again',
    r[1] < 0.1,
    `on the body the others see it is up by ${r[0].toFixed(2)} at the wall, ${r[1].toFixed(2)} two seconds later`
   );
  }
  const r = await p.evaluate(() => {
   // somebody right behind it is safe, and with room in front the sights work as always
   const q = put(X, FZ + 0.7, 0, 0, 'rifle');
   step(50, {my: 1, aim: true});
   const m = rig.spawnRaider(X, FZ - 0.8, {s: 'idle', gun: 'pistol', gang: 'salt', yaw: 0});
   step(2);
   const hp = m.hp;
   q.guns[0].n = 20;
   step(60, {aim: true, fire: true}, () => {
    m.x = X;
    m.z = FZ - 0.8;
    m.s = 'idle';
   });
   const hurt = hp - m.hp;
   put(X, FZ + 3, 0, 0, 'rifle');
   step(50, {aim: true});
   const c = q.gun.position;
   WALL.off = true;
   return {hurt, x: Math.abs(c.x), turn: Math.abs(q.gun.rotation.x) + Math.abs(q.gun.rotation.z)};
  });
  say('nobody is shot through it', r.hurt === 0, `${r.hurt} health gone behind the wall`);
  say('three metres away one aims as always', r.x < 0.01 && r.turn < 0.06, `gun ${(r.x * 100).toFixed(1)} cm beside the eye, turned ${r.turn.toFixed(2)}`);
 }

 if (!only || only === 'door') {
  const r = await p.evaluate(() => {
   const {TR, V} = rig,
    at = (x, y, z) => TR.toWorld(new V.Vector3(x, y, z), new V.Vector3());
   rig.resetTruck(250, {keep: true});
   TR.on = false;
   const w = at(-3.2, 0, 0.5),
    c = at(-1, 0, 0.15),
    q = put(w.x, w.z, Math.atan2(-(c.x - w.x), -(c.z - w.z)), -0.18, 'pistol');
   step(20);
   step(60, {my: 1});
   let shown = 0,
    held = 0,
    far = 9;
   for (let i = 0; i < 40 && TR.doorA[0] < 0.35; i++) {
    step(1, {use: i < 3});
    const a = TR.doorA[0],
     // the middle of the bar, found in the shape of the door
     g = at(-(1.07 + Math.sin(a) * 1.47 + Math.cos(a) * 0.05), 1.425, -1.08 + Math.cos(a) * 1.47 - Math.sin(a) * 0.05),
     h = q.dh[1];
    if (!on(h)) continue;
    const v = where(h),
     e = v.distanceTo(g);
    v.project(q.cam);
    const seen = v.z < 1 && Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9;
    if (seen) shown++;
    if (seen && e < 0.12) held++;
    if (seen) far = Math.min(far, e);
   }
   return {shown, held, far, mode: q.mode, door: TR.doorA[0]};
  });
  say(
   'the hand on the handle of the truck',
   r.held >= 8 && r.door > 0.3,
   `in the picture in ${r.shown} pictures, on the handle in ${r.held} of them (${(Math.min(r.far, 9) * 100).toFixed(0)} cm at best), door ${r.door.toFixed(2)}`
  );
 }

 if (!only || only === 'bomb')
  for (const k of ['molotov', 'pipebomb']) {
   const r = await p.evaluate(k => {
    const {G, V} = rig,
     q = put(X, Z, 0.1, 0.02, 'pistol');
    q.bag = {[k]: 2, bullets: 20};
    G.thrown.length = 0;
    step(60);
    let hand = 9,
     seen = 9,
     t = 0,
     shown = 0;
    for (let i = 0; i < 60; i++) {
     step(1, {toss: i === 0});
     const h = on(q.dh[0]) && where(q.dh[0]);
     if (h && !G.thrown.length) {
      const v = h.clone().project(q.cam);
      if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) shown++;
     }
     if (G.thrown.length) {
      const o = new V.Vector3(G.thrown[0].x, G.thrown[0].y, G.thrown[0].z);
      // one picture later it has flown 18 cm
      if (h) hand = h.distanceTo(o);
      seen = q.body.p[5].distanceTo(o);
      t = i;
      break;
     }
    }
    const left = q.bag[k];
    // hit before it leaves the hand: it is not lost
    step(60);
    step(6, {toss: true});
    q.mode = 'down';
    step(3);
    const kept = q.bag[k];
    q.mode = 'foot';
    return {hand, seen, t, shown, left, kept};
   }, k);
   say(
    k,
    r.hand < 0.3 && r.seen < 0.6 && r.shown >= 6,
    `starts ${(r.hand * 100).toFixed(0)} cm from the own hand and ${(r.seen * 100).toFixed(0)} cm from the hand the others see, ${r.t} pictures after the button, hand in the picture in ${r.shown}`
   );
   if (!process.env.GAME)
    say(k + ' stays in the bag when one falls before it is thrown', r.left === 1 && r.kept === 1, `${r.left} left after the throw, ${r.kept} after the fall`);
  }
});
