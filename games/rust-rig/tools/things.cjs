// Everything own hands hold that is no gun, in the running game: wrench, can, steering wheels, bandage, door handle and so on.
// tools/grips.cjs closes the hands on these very shapes, test/grip.cjs measures afterwards how deep they are in.
//   await open(page); const r = await page.evaluate(([id, k]) => thing(id, k), ['can', 0]);   r = {L: {T, H}, R: {T, H}}, only the hands that are at it
// T: triangles round the hand, nine numbers each, metres. H: the points of the hand itself, tenths of a millimetre. Both in the frame the hand was put
// in (the handle runs along y through the middle, the elbow is towards +z). k: another moment of the same job
/** which hands are at it, and how many moments there are */
exports.THINGS = {
 wrench: ['R', 3],
 bat: ['RL', 2],
 machete: ['R', 2],
 can: ['R', 2],
 rim: ['LR', 3],
 carrim: ['LR', 2],
 roll: ['R', 3],
 box: ['L', 2],
 tin: ['L', 2],
 spoon: ['R', 3],
 needle: ['R', 2],
 // a house door: the lever itself, the moment the door begins to move and a little later
 latch: ['L', 2]
};
exports.open = p =>
 p.evaluate(() => {
  rig.OPT.intro = 0;
  // in the menu there are people too, but no door reacts
  if (rig.G.mode !== 'play') {
   rig.join(['p0', 'p1']);
   rig.deal(0);
   rig.start(0);
  }
  rig.resetTruck(-190, {keep: true});
  const {P, V, G, TR} = rig,
   q = P[0],
   v = new V.Vector3(),
   tri3 = [new V.Vector3(), new V.Vector3(), new V.Vector3()],
   inv = new V.Matrix4(),
   m = new V.Matrix4();
  let T = 1000,
   shutMe = null;
  const step = (n, f = {}, each) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const z of rig.M) if (z.s !== 'dead') z.s = 'off';
    if (rig.RA.length) rig.clearRaiders();
    P.forEach(o => o.on && (o.hp = 100));
    T += 1000 / 60;
    rig.tick(
     1 / 60,
     P.map((_, k) => ({...rig.none(), ...(k ? {} : f)}))
    );
    rig.pose(T, 1 / 60);
    if (each?.() === false) return;
   }
  };
  const foot = (id = 'wrench') => {
    Object.assign(q, {
     mode: 'foot',
     seat: -1,
     car: null,
     cr: false,
     x: rig.roadX(-150),
     z: 150,
     y: undefined,
     vx: 0,
     vz: 0,
     yaw: 0,
     wyaw: 0,
     pitch: 0,
     lamp: false,
     scan: false,
     carry: null,
     hl: null,
     gr: null,
     mv: null,
     safe: 99
    });
    q.guns.length = 1;
    Object.assign(q.guns[0], {id, n: 5, lv: 0});
    q.gi = 0;
    step(40);
   },
   heal = (k, t) => {
    foot();
    q.hl = {k, t0: 3, t: 3};
    step(Math.round(t * 60));
   };
  const DO = {
   tool(id, k) {
    foot(id);
    if (k) step(k === 1 ? 9 : 14, {fire: true});
    return [q.vg[id]];
   },
   can(k) {
    foot();
    const c = rig.items.find(i => i.k === 'can' && !i.gone);
    c.by = q;
    q.carry = c;
    step(40 + k * 17, k ? {my: -1} : {});
    const o = [q.hm.can];
    return o;
   },
   rim(k) {
    Object.assign(q, {mode: 'seat', seat: 0, car: null, carry: null, hl: null, look: 0, lookP: -0.3});
    TR.on = true;
    step(30);
    if (k) step(14, {mx: k === 1 ? 1 : -1});
    // only the wheel itself, not the cab round it
    let w = null;
    TR.g.traverse(
     o =>
      !w &&
      o.children.length &&
      Math.abs(o.position.x + 0.5) < 0.06 &&
      Math.abs(o.position.y - 1.44) < 0.08 &&
      Math.abs(o.position.z + 0.6) < 0.1 &&
      o.rotation.x < -0.6 &&
      (w = o)
    );
    return [w];
   },
   carrim(k) {
    const c = (window.CAR ||= rig.addCar('jeep', rig.roadX(-240), 240, 0, {fuel: 30}));
    foot();
    q.x = c.p.x + 2;
    q.z = c.p.z;
    rig.enterCar(q, c, 0);
    step(30);
    if (k) step(14, {mx: 1});
    return [c.sw];
   },
   latch(k) {
    foot();
    for (const o of rig.INTER.filter(o => o.k === 'door' && !o.jam && !o.isOpen)) {
     const nx = Math.sin(o.yaw),
      nz = Math.cos(o.yaw);
     Object.assign(q, {x: o.x + nx, z: o.z + nz, y: undefined, vx: 0, vz: 0, yaw: Math.atan2(nx, nz), wyaw: Math.atan2(nx, nz), pitch: 0});
     step(20);
     if (Math.hypot(q.x - o.x - nx, q.z - o.z - nz) > 0.25) continue;
     let n = -1;
     step(60, {use: true}, () => (Math.abs(o.a) > 0.01 ? ++n < k * 4 : true));
     // shut again only when the next scene comes: now it is still to be measured
     shutMe = o;
     if (n >= 0 && q.dh[0].visible && q.H?.key === 'leaf' && !q.H.clip?.flat) return near();
     G.leaf.reset(o);
    }
    return null;
   }
  };
  /** everything of the world that is near the left hand */
  const near = () => {
   const c = new V.Vector3().setFromMatrixPosition(q.dh[0].matrix),
    all = [];
   rig.scene.traverseVisible(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh) return;
    for (let k = o; k; k = k.parent) if (q.dh.includes(k) || q.ua.includes(k) || k === q.cam || k === q.wgun || k === q.wmet || k === q.body.mesh) return;
    const g = o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
    if (v.distanceTo(c) < g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() + 0.2) all.push(o);
   });
   return all;
  };
  const seen = (o, top) => {
   for (let k = o; k; k = k.parent) {
    if (!k.visible) return false;
    if (k === top) return true;
   }
   return true;
  };
  window.thing = (id, k = 0) => {
   // whatever the last scene has left behind
   q.carry = q.hl = null;
   if (shutMe) G.leaf.reset(shutMe);
   let o;
   if (/wrench|bat|machete/.test(id)) o = DO.tool(id, k);
   else if (DO[id]) o = DO[id](k);
   else {
    heal({roll: 'bandage', box: 'medkit', tin: 'food', spoon: 'food', needle: 'antidote'}[id], 0.75 + k * 0.37);
    o = [q.H.tools[id]];
   }
   if (!o || !o[0]) return null;
   const out = {};
   for (const [n, i] of [
    ['L', 0],
    ['R', 1]
   ]) {
    const h = q.dh[i];
    if (!h.visible) continue;
    h.updateWorldMatrix(true, true);
    inv.copy(h.matrix).invert();
    const A = [],
     H = [];
    for (const top of o) {
     top.updateWorldMatrix(true, true);
     top.traverse(o => {
      if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !seen(o, top) || o.material?.transparent) return;
      const g = o.geometry,
       B = g.attributes.position,
       I = g.index,
       K = g.attributes.aS,
       N = I ? I.count : B.count;
      m.multiplyMatrices(inv, o.matrixWorld);
      for (let j = 0; j + 2 < N; j += 3) {
       // marks are only pictures (solid.cjs)
       if (K && K.getX(I ? I.getX(j) : j) % 16 === 7) continue;
       let near = false;
       for (let c = 0; c < 3; c++) {
        tri3[c].fromBufferAttribute(B, I ? I.getX(j + c) : j + c).applyMatrix4(m);
        if (tri3[c].lengthSq() < 0.05) near = true;
       }
       // big ones may lie across the hand without a corner near it
       if (!near && tri3[0].distanceTo(tri3[1]) < 0.12 && tri3[0].distanceTo(tri3[2]) < 0.12) continue;
       if (!near && Math.min(tri3[0].length(), tri3[1].length(), tri3[2].length()) > 1.5) continue;
       for (const p of tri3) A.push(+p.x.toFixed(5), +p.y.toFixed(5), +p.z.toFixed(5));
      }
     });
    }
    h.traverse(o => {
     if (!o.isSkinnedMesh) return;
     const B = o.geometry.attributes.position,
      I = o.geometry.attributes.skinIndex,
      W = o.geometry.attributes.skinWeight;
     for (let j = 0; j < B.count; j++) {
      let w = 0;
      for (let c = 0; c < 4; c++) if (I.getComponent(j, c) > 0) w += W.getComponent(j, c);
      if (w < 0.6) continue;
      v.fromBufferAttribute(B, j);
      o.applyBoneTransform(j, v);
      v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      H.push(Math.round(v.x * 1e4), Math.round(v.y * 1e4), Math.round(v.z * 1e4));
     }
    });
    out[n] = {T: A, H};
   }
   return out;
  };
 });
