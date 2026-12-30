// The cars in the yard: a pickup or a four by four has to be put together before the gate opens, by hand and with buttons only. And the four fronts one can
// choose for it: seen from outside, and what each does is measured against no front.   node test/yardcar.cjs [part of the name of a scene]
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 320, 180, 5);
 const r = await p.evaluate(async want => {
  const {P, G, M, TR, V, CARS} = rig,
   bad = [],
   did = [],
   H = Math.hypot,
   v = new V.Vector3(),
   wr = a => Math.atan2(Math.sin(a), Math.cos(a)),
   cl = (x, a) => Math.max(-a, Math.min(a, x)),
   is = (n, f) => {
    if (want && !n.includes(want)) return;
    const t = performance.now();
    try {
     f();
     did.push(`-- ${n}: ${((performance.now() - t) / 1000).toFixed(1)} s`);
    } catch (e) {
     bad.push(`${n}: ${e.stack?.slice(0, 300)}`);
    }
   };
  let T = 1000;
  rig.OPT.intro = 0;
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  /** a step of the rules and of the picture, without drawing it. I: the buttons of each one, but: this one of the monsters may do something */
  const tick = (I = [], but) => {
   G.spawnT = G.raidT = 9999;
   if (G.hunt) G.hunt.t = 9999;
   for (const o of M) if (o !== but && o.s !== 'dead') o.s = 'off';
   if (rig.RA.length) rig.clearRaiders();
   rig.tick(
    1 / 60,
    P.filter(p => p.on).map((_, i) => ({...rig.none(), ...I[i]}))
   );
   rig.pose((T += 1000 / 60), 1 / 60);
  };
  const yard = who => {
    rig.join(who);
    rig.OPT.build = 1;
    rig.trip(0);
    for (let i = 0; i < 30; i++) tick();
   },
   near = c => H(c.p.x - TR.p.x, c.p.z - TR.p.z),
   /** (there are others of the same kind out on the road) */
   car = t => CARS.filter(c => c.type === t && near(c) < 40).sort((a, b) => near(a) - near(b))[0],
   /** what goes for this game and for the one before it, that had no nuts on its cars */
   nuts = w => (w.off ? 0 : (w.nuts ?? 5)),
   NAME = ['front left', 'front right', 'rear left', 'rear right'],
   open = () => rig.YARD.gate.k > 0.02;
  /** buttons to get there: turn to it, and forwards. Nothing when one is there. Round the car by way of a place in front of or behind it */
  const go = (p, g, close = 0.4, face) => {
   const d = H(g.x - p.x, g.z - p.z),
    t = d < close ? face || g : d > 3 ? rig.route(p, g) || g : g,
    e = wr(Math.atan2(-(t.x - p.x), -(t.z - p.z)) - p.yaw),
    I = {lx: cl(e, 0.07)};
   if (d >= close) {
    I.my = Math.abs(e) < 0.8 ? (d < 1.5 ? 0.55 : 1) : 0;
    // against something: a step to the side
    const w = (p.was_ ??= {x: p.x, z: p.z, n: 0});
    if (++w.n > 30) {
     p.stuck = H(p.x - w.x, p.z - w.z) < 0.15 ? 40 : 0;
     p.was_ = {x: p.x, z: p.z, n: 0};
    }
    if (p.stuck > 0 && p.stuck--) I.mx = p.i % 2 ? 1 : -1;
   }
   I.there = d < close && Math.abs(e) < 0.12;
   return I;
  };
  const place = (c, x, z) => {
   c.toWorld(v.set(x, 0, z), v);
   return {x: v.x, z: v.z};
  };
  /** in front of a wheel of this car */
  const atWheel = (c, i) => [place(c, c.wh[i].x * 2.25, c.wh[i].z), place(c, c.wh[i].x, c.wh[i].z)];
  /** what somebody does who has just come in here: whatever this car lacks, one thing after the other */
  const helper = (p, c, only) => {
   const say = p.ms || '';
   if (p.mode !== 'foot') return {};
   const free = c.wh.filter(w => nuts(w) < 5 && !P.some(o => o !== p && o.on && (o.wj?.part === w || o.goal_ === w)) && (!only || only(w)));
   if (!p.carry && free.length) {
    const w = (p.goal_ = free.includes(p.goal_) ? p.goal_ : free[0]),
     I = go(p, ...atWheel(c, w.i ?? c.wh.indexOf(w)).toSpliced(1, 0, 0.35));
    if (/^Hold.*wheel/.test(say) && (I.there || p.wj)) return {use: !p.lock};
    return I;
   }
   p.goal_ = null;
   if (c.fuel < 19.6) {
    const k = p.carry;
    if (k?.k === 'can') {
     const I = go(p, place(c, -(c.K.x + 0.75), 1.3), 0.4, place(c, 0, 1.3));
     return /pour/.test(say) && H(p.x - c.p.x, p.z - c.p.z) < 3.3 ? {use: !p.lock} : I;
    }
    const can = rig.items
     .filter(o => o.k === 'can' && !o.gone && !o.by && o.L > 8)
     .sort((a, b) => H(a.x - p.x, a.z - p.z) - H(b.x - p.x, b.z - p.z))
     .filter(o => !P.some(q => q !== p && q.can_ === o))[0];
    if (!can) return {};
    p.can_ = can;
    const I = go(p, can, 0.9);
    return /pick up the fuel can/.test(say) ? {...I, my: 0, use: (p.f_ = (p.f_ || 0) + 1) % 24 < 6} : I;
   }
   p.can_ = null;
   // the can goes away from the car, or it lies where one wants to get in
   if (p.carry) {
    const I = go(p, p, 9, {x: 2 * p.x - c.p.x, z: 2 * p.z - c.p.z});
    return I.there ? {fire: (p.f_ = (p.f_ || 0) + 1) % 24 < 6} : {lx: I.lx};
   }
   // done: get in, everybody has a seat, the first one drives
   const s = p.i,
    q = c.seats[s],
    I = go(p, place(c, q.out[0], q.out[1]), 0.45, place(c, q.x, q.z));
   return /drive|get in/.test(say) && I.there ? {use: (p.f_ = (p.f_ || 0) + 1) % 24 < 6} : I;
  };
  /** at the wheel of it: to the gate, wait until it is open and everybody is in, and out */
  const wheel = (c, all) => {
   const dz = c.p.z - 444,
    ok = rig.YARD.gate.k > 0.9 && all(),
    tz = dz > 22 && c.p.x > 3 ? 444 + 9 : 432,
    e = wr(Math.atan2(-(0 - c.p.x), -(tz - c.p.z)) - c.yaw),
    to = ok ? 5 : dz > 14 && all() ? 3 : 0;
   return {mx: cl(-e * 2.4, 1), gas: !c.on && all() ? 1 : cl((to - c.spd) * 0.7, 1)};
  };

  // ---- it is not whole when one comes in, and it says so
  is('not whole', () => {
   for (const [n, who, need] of [
    [1, ['km'], 1],
    [4, ['km', 'p1', 'p2', 'p3'], 2]
   ]) {
    yard(who);
    for (const t of ['pickup', 'jeep', 'bus']) {
     const c = car(t),
      off = c.wh.filter(w => w.off);
     if (t === 'bus') {
      if (off.length || c.fuel < 20) bad.push(`${n}: the bus is not ready to go: ${off.length} wheels off, ${c.fuel.toFixed(0)} L`);
      continue;
     }
     const k = t === 'pickup' ? need : 1;
     if (off.length !== k) bad.push(`${n} players: ${off.length} wheels are off the ${t}, not ${k}`);
     if (c.fuel > 15) bad.push(`${n} players: the ${t} has ${c.fuel.toFixed(0)} L already`);
     // it stands level, and its axle on something
     const up = v.set(0, 1, 0).applyQuaternion(c.q).y;
     if (up < 0.998) bad.push(`${n} players: the ${t} stands ${((Math.acos(up) * 180) / Math.PI).toFixed(1)} degrees askew`);
     for (const w of off) {
      const h = w.rig?.h.getWorldPosition(new V.Vector3());
      if (!h || !w.rig.h.visible) bad.push(`${t}: nothing is left on the axle without a wheel`);
      else if (Math.abs(h.y - rig.ground(h.x, h.z) - w.R0) > 0.1)
       bad.push(`${t}: the bare axle is ${(h.y - rig.ground(h.x, h.z)).toFixed(2)} m high, not ${w.R0}`);
      const o = w.o.position,
       y = o.y - rig.ground(o.x, o.z),
       d = H(o.x - (h?.x ?? 0), o.z - (h?.z ?? 0));
      if (y < w.R0 * 0.9 || y > w.R0 * 1.15) bad.push(`${t}: the wheel leans with its middle ${y.toFixed(2)} m over the ground, it is ${w.R0} m to its tread`);
      if (d < 0.5 || d > 1.6) bad.push(`${t}: the wheel leans ${d.toFixed(2)} m from its place`);
     }
     // whoever stands at it reads what it needs, the friend at the truck is alone with the truck
     const q = P[0],
      [a, f] = atWheel(c, off[0] ? c.wh.indexOf(off[0]) : 0);
     for (const [i, o] of P.filter(p => p.on).entries()) Object.assign(o, {x: a.x + i * 0.3, z: a.z + i * 0.2, y: undefined});
     Object.assign(q, {x: a.x, z: a.z, yaw: Math.atan2(a.x - f.x, a.z - f.z)});
     for (let i = 0; i < 20; i++) tick();
     G.msgT = 0;
     const o = rig.goal();
     did.push(`${n} players at the ${t}: "${o}"`);
     for (const w of off)
      if (!o.includes(NAME[c.wh.indexOf(w)])) bad.push(`at the ${t} the line on top does not name the ${NAME[c.wh.indexOf(w)]} wheel: "${o}"`);
     if (!/petrol/.test(o)) bad.push(`at the ${t} the line on top says nothing of petrol: "${o}"`);
    }
    // they change their mind
    for (const [t, re] of [
     ['bus', /bus is ready/],
     ['truck', /needs.*engine/]
    ]) {
     const c = car('bus');
     for (const [i, q] of P.filter(p => p.on).entries()) {
      const a = t === 'bus' ? place(c, c.K.x + 0.9, i * 0.4) : TR.toWorld(v.set(-2, 0, i * 0.4), v);
      Object.assign(q, {x: a.x, z: a.z, y: undefined, vx: 0, vz: 0});
     }
     for (let i = 0; i < 10; i++) tick();
     G.msgT = 0;
     if (!re.test(rig.goal())) bad.push(`${n} players at the ${t}: "${rig.goal()}"`);
    }
   }
  });

  // ---- the gate waits for exactly that: wheel, nuts, petrol, engine
  is('gate', () => {
   yard(['km']);
   const c = car('pickup'),
    p = P[0],
    w = c.wh[0],
    shut = why => {
     for (let i = 0; i < 100; i++) tick([{gas: 0.6}]);
     if (open()) bad.push(`the gate opens for a pickup with ${why}`);
     G.msgT = 0;
     if (c.p.z < 444 + 18 && /wheel|nut/.test(why)) bad.push(`the pickup drives off with ${why}`);
     return rig.goal();
    };
   p.enterCar(c, 0);
   did.push('sitting in it: "' + shut('a wheel off') + '"');
   if (w.nuts !== undefined) {
    c.hangWheel(w);
    w.nuts = 3;
    const o = shut('two nuts missing');
    if (!/nuts/.test(o)) bad.push('three nuts are on, and the line on top says: "' + o + '"');
    c.fixWheel(w);
   } else if (w.off) c.fixWheel(w);
   shut('8 L in its tank');
   c.fuel = 20;
   for (let i = 0; i < 100; i++) tick([{gas: c.p.z > 444 + 12 ? 0.2 : -0.5}]);
   if (!open()) bad.push(`everything is on, and the gate stays shut: "${rig.goal()}"`);
  });

  // ---- with buttons only, one alone and four together: wheel on, tank filled, out through the gate
  for (const who of [['km'], ['km', 'p1', 'p2', 'p3']])
   is(`drive out with ${who.length}`, () => {
    yard(who);
    const c = car('pickup'),
     on = P.filter(p => p.on),
     at = {},
     crew = on.slice(0, Math.min(c.seats.length, on.length));
    let t = 0,
     by = new Map(),
     hold = 0;
    for (; t < 60 * 100 && G.yard; t++) {
     const all = () => crew.every(p => p.car === c);
     tick(on.map(p => (p.car === c ? (p.cs === 0 ? wheel(c, all) : {}) : crew.includes(p) || !at.whole ? helper(p, c) : {})));
     for (const p of on) if (p.wj?.job === 'cwheel') by.set(p.wj.part, p.i);
     hold = Math.max(hold, ...on.map(p => (p.wj ? p.hold : 0)));
     if (!at.wheels && c.wh.every(w => nuts(w) > 4)) at.wheels = t / 60;
     if (!at.whole && at.wheels && c.fuel >= 19.5) at.whole = t / 60;
     if (!at.gate && open()) at.gate = t / 60;
     // those who find no seat go out on foot
     if (at.whole) for (const p of on.slice(crew.length)) Object.assign(p, {x: 3, z: 444 - 12, y: undefined, carry: null});
    }
    did.push(
     `${who.length} players: wheels on after ${at.wheels?.toFixed(0)} s, petrol ${at.whole?.toFixed(0)} s, the gate opens ${at.gate?.toFixed(0)} s, out after ${(t / 60).toFixed(0)} s, ${new Set(by.values()).size} at the wheels, the button down for ${hold.toFixed(1)} s`
    );
    if (G.yard)
     bad.push(
      `${who.length} players: not out after ${(t / 60).toFixed(0)} s: ` +
       JSON.stringify({
        at,
        goal: rig.goal(),
        gate: rig.YARD.gate.k,
        car: [c.p.x, c.p.z - 444, c.fuel, c.on],
        who: on.map(p => [p.mode, +p.x.toFixed(1), +(p.z - 444).toFixed(1), p.carry?.k, p.ms])
       })
     );
    if (at.gate < at.whole) bad.push(`${who.length} players: the gate opens before the pickup is whole`);
    if (who.length > 1 && new Set(by.values()).size < 2) bad.push('nobody shared the work: ' + JSON.stringify([...by.values()]));
    if (!hold) bad.push(`${who.length} players: nobody put the wheel on by hand`);
   });
  // ---- step by step: every nut by itself, with the hands at it, and none of them in the metal
  const put = (p, [a, f], far = 0) =>
    Object.assign(p, {
     ...{
      mode: 'foot',
      seat: -1,
      car: null,
      x: a.x + (a.x - f.x) * far,
      z: a.z + (a.z - f.z) * far,
      y: undefined,
      yaw: Math.atan2(a.x - f.x, a.z - f.z),
      pitch: -0.3
     },
     ...{vx: 0, vz: 0, vy: 0, mv: null, carry: null, scan: false, cr: false, hold: 0, lock: false, safe: 99, lamp: true, sw: 0}
    }),
   m4 = new V.Matrix4(),
   /** how many nuts are drawn on their seat */
   seated = w => {
    const n = w.rig?.o.n;
    if (!n || w.off) return 0;
    let k = 0,
     x0 = 9;
    const X = [];
    for (let j = 0; j < 5; j++) {
     n.getMatrixAt(j, m4);
     if (v.setFromMatrixScale(m4).x > 0.5) X.push(v.setFromMatrixPosition(m4).x);
    }
    for (const x of X) x0 = Math.min(x0, x);
    for (const x of X) if (x - w.rig.Q.x < 5e-4) k++;
    return k;
   },
   /** every point of the hands, the sleeves and the tools */
   points = (p, f, every = 5) => {
    for (const g of [...p.dh, ...Object.values(p.H?.tools || {})]) {
     if (!g?.visible) continue;
     g.updateWorldMatrix(true, true);
     g.traverse(o => {
      const A = o.visible && o.geometry?.attributes.position;
      for (let i = 0; A && i < A.count; i += every) {
       v.fromBufferAttribute(A, i);
       if (o.isSkinnedMesh) o.applyBoneTransform(i, v);
       f(v.applyMatrix4(o.matrixWorld), g);
      }
     });
    }
   };
  is('by hand', () => {
   for (const [t, i] of [
    ['pickup', 0],
    ['jeep', 3]
   ]) {
    yard(['km']);
    const c = car(t),
     w = c.wh[i],
     p = P[0],
     q = new V.Vector3(),
     o = new V.Vector3(),
     inv = new V.Quaternion();
    put(p, atWheel(c, i));
    for (let k = 0; k < 40; k++) tick();
    let s = 0,
     ring = 0,
     alone = 0,
     late = 0,
     far = 0,
     deep = 0,
     jump = 0,
     n = 0,
     where = '';
    const marks = [];
    w.o.getWorldPosition(q);
    while (s++ < 400 && !p.lock) {
     tick([{use: true}]);
     ring = Math.max(ring, p.show);
     w.o.getWorldPosition(o);
     const moved = o.distanceTo(q);
     jump = Math.max(jump, moved);
     q.copy(o);
     // while it moves there is a hand at it: how far is the nearest one from the tyre
     if (w.off && moved > 0.004) {
      let d = 9;
      w.o.getWorldQuaternion(inv).invert();
      points(p, a => {
       a.sub(o).applyQuaternion(inv);
       d = Math.min(d, H(Math.max(0, H(a.y, a.z) - w.R0), Math.max(0, Math.abs(a.x) - w.R0 * 0.36)));
      });
      alone = Math.max(alone, d);
     }
     if (nuts(w) > n && !w.off) {
      n = nuts(w);
      marks.push((s / 60).toFixed(2));
      if (seated(w) !== n) late++;
      // the tool is on the one that got tight
      const j = w.rig?.Q.ord[n - 1];
      if (j >= 0) {
       w.rig.o.n.getMatrixAt(j, m4);
       w.rig.o.n.updateWorldMatrix(true, false);
       const at = new V.Vector3().setFromMatrixPosition(m4).applyMatrix4(w.rig.o.n.matrixWorld);
       let d = 9;
       points(p, (a, g) => p.dh.includes(g) || (d = Math.min(d, a.distanceTo(at))), 2);
       far = Math.max(far, d);
      }
     }
     // the side of the car, but not the open arch the wheel sits in
     if (s % 3 === 0)
      points(p, a => {
       c.toLocal(a, a);
       const d = (t === 'pickup' ? 0.9 : 0.86) - Math.abs(a.x);
       if (a.y > 0.62 && a.y < 1.05 && Math.abs(a.z) < 2 && H(a.y - 0.5, a.z - w.z) > 0.62 && d > deep) ((deep = d), (where = `${(s / 60).toFixed(2)} s`));
      });
    }
    const sec = (s - 1) / 60;
    did.push(
     `${t}: ${sec.toFixed(2)} s, a nut tight at ${marks.join(' ')}, the tool at most ${(far * 100).toFixed(1)} cm from it, the wheel moves at most ${(jump * 100).toFixed(1)} cm in a picture, a hand ${(alone * 100).toFixed(1)} cm from it, ${(deep * 100).toFixed(1)} cm in the metal ${where}`
    );
    if (w.off || nuts(w) < 5) bad.push(`${t}: the wheel is not on after ${sec.toFixed(2)} s`);
    if (marks.length < 5) bad.push(`${t}: it is not one nut after the other: ${marks.length}`);
    if (ring > 0) bad.push(`${t}: a ring fills up, one waits`);
    if (Math.abs(sec - 3) > 0.15) bad.push(`${t}: takes ${sec.toFixed(2)} s, not 3 as before`);
    if (late) bad.push(`${t}: ${late} times the nuts one sees are not the nuts that are tight`);
    if (far > 0.04) bad.push(`${t}: the tool is ${(far * 100).toFixed(1)} cm from the nut it tightens`);
    if (alone > 0.08) bad.push(`${t}: the wheel moves with no hand nearer than ${(alone * 100).toFixed(1)} cm`);
    if (jump > 0.12) bad.push(`${t}: the wheel jumps ${(jump * 100).toFixed(0)} cm in one picture`);
    if (deep > 0.03) bad.push(`${t}: a hand or tool is ${(deep * 100).toFixed(1)} cm in the side of the car at ${where}`);
    for (let k = 0; k < 90; k++) tick();
    // it stands on its wheels like one that never had one off
    const high = c => c.wh.map(w => w.o.getWorldPosition(o).y),
     now = high(c);
    rig.OPT.build = 0;
    rig.trip(0);
    for (let k = 0; k < 90; k++) tick();
    const d = high(car(t)).map((y, k) => Math.abs(y - now[k]));
    if (Math.max(...d) > 0.03 || w.jack > 0)
     bad.push(`${t}: with its wheel on it stands ${(Math.max(...d) * 100).toFixed(1)} cm askew, the stand still there: ${w.jack > 0}`);
   }
  });

  // ---- let go before it hangs: it leans there again. After the second nut: they stay, a friend goes on
  is('a friend', () => {
   yard(['km', 'p1']);
   const c = car('pickup'),
    w = c.wh[0],
    [A, B] = P,
    at = atWheel(c, 0),
    o = w.o.position.clone();
   put(A, at);
   put(B, at, 4);
   for (let k = 0; k < 40; k++) tick();
   for (let k = 0; k < 30; k++) tick([{use: true}]);
   const up = w.o.position.distanceTo(o);
   for (let k = 0; k < 70; k++) tick();
   if (up < 0.1) bad.push('half a second of lifting and the wheel has not moved');
   if (!w.off || w.o.position.distanceTo(o) > 0.03)
    bad.push(`let go while lifting: ${w.off ? (w.o.position.distanceTo(o) * 100).toFixed(0) + ' cm from where it leaned' : 'it is on'}`);
   for (let k = 0; k < 200 && nuts(w) < 2; k++) tick([{use: true}]);
   const n = nuts(w);
   for (let k = 0; k < 40; k++) tick();
   if (nuts(w) !== n || n !== 2 || seated(w) !== 2) bad.push(`let go after two nuts: ${nuts(w)} are tight, one sees ${seated(w)}`);
   // both at once: only one of them turns it
   put(B, at, 0.1);
   for (let k = 0; k < 6; k++) tick([{use: true}, {use: true}]);
   if (A.wj && B.wj) bad.push('two people turn the same nut');
   put(A, at, 4);
   put(B, at);
   for (let k = 0; k < 20; k++) tick();
   let s = 0;
   while (s++ < 300 && !B.lock) tick([{}, {use: true}]);
   did.push(`a friend goes on after ${n} nuts and is done after ${(s / 60).toFixed(2)} s`);
   if (nuts(w) < 5 || w.off || s / 60 > 2) bad.push(`a friend cannot go on with it: ${nuts(w)} nuts after ${(s / 60).toFixed(2)} s`);
  });

  // ---- a new trip in the middle of it: nothing is left of the old one, and out on the road there is no stand
  is('second trip', () => {
   yard(['km', 'p1', 'p2', 'p3']);
   const c = car('pickup'),
    A = P[0];
   put(A, atWheel(c, 0));
   for (let k = 0; k < 30; k++) tick();
   for (let k = 0; k < 200 && nuts(c.wh[0]) < 3; k++) tick([{use: true}]);
   c.fuel = 30;
   c.fit('ram', 3);
   yard(['km']);
   const d = car('pickup'),
    off = d.wh.filter(w => w.off).map(w => d.wh.indexOf(w));
   if (off.join() !== '0' || d.wh.some(w => !w.off && nuts(w) < 5)) bad.push(`a second trip: wheels ${off} are off, nuts ${d.wh.map(nuts)}`);
   if (d.fuel > 8.5) bad.push(`a second trip: ${d.fuel.toFixed(0)} L are left in the pickup`);
   if (d.up.ram || Object.entries(d.kit || {}).some(([k, m]) => k.startsWith('ram') && m.visible))
    bad.push('a second trip: the front of the last one is still on it');
   if (P[0].wj || P[0].hold || Object.values(P[0].H?.tools || {}).some(g => g?.visible)) bad.push('a second trip: player 1 is still at the wheel');
   const st = rig.stands?.() ?? 0;
   rig.OPT.build = 0;
   rig.trip(0);
   for (let k = 0; k < 20; k++) tick();
   const all = [car('pickup'), car('jeep')];
   if (all.some(c => c.wh.some(w => w.off || nuts(w) < 5) || c.fuel < 20)) bad.push('without building the cars are not ready either');
   rig.start(0);
   for (let k = 0; k < 20; k++) tick();
   did.push(`stands: ${st} in the yard with one player, ${rig.stands?.()} on the road`);
   if (st !== 2 || rig.stands()) bad.push(`stands: ${st} in the yard, ${rig.stands?.()} on the road`);
  });

  // ---- out on the road: a car has lost a wheel. A new one costs a part, and goes on by hand as well
  is('on the road', () => {
   rig.join(['km']);
   rig.start(0);
   const s = 60,
    x = rig.roadX(s),
    c = rig.addCar('sedan', x, -s, 0, {fuel: 20, gang: 'scrap'}),
    w = c.wh[1],
    p = P[0];
   for (let k = 0; k < 40; k++) tick();
   c.loseWheel(w);
   for (let k = 0; k < 200; k++) tick();
   put(p, atWheel(c, 1));
   for (let k = 0; k < 20; k++) tick();
   const none = p.ms;
   rig.give(p, 'part', 2);
   for (let k = 0; k < 10; k++) tick();
   const say = p.ms,
    had = rig.have(p, 'part');
   let k = 0,
    ring = 0;
   // let go with the new one in the air: it leans at the car, and is paid for
   for (let k = 0; k < 30; k++) tick([{use: true}]);
   for (let k = 0; k < 70; k++) tick();
   if (w.lean) {
    const e = w.o.position.distanceTo(w.lean.p),
     y = w.o.position.y - rig.ground(w.o.position.x, w.o.position.z);
    if (e > 0.03 || y > w.R0 * 1.2)
     bad.push(`let go on the road: the new wheel is ${(e * 100).toFixed(0)} cm from where it should lean, ${y.toFixed(2)} m high`);
    if (!w.rig.old) bad.push('the wheel it lost is gone from the road');
   }
   while (k++ < 400 && !p.lock) {
    tick([{use: true}]);
    ring = Math.max(ring, p.show);
   }
   for (let k = 0; k < 100; k++) tick();
   did.push(`on the road: "${none}", then "${say}", ${(k / 60).toFixed(2)} s, parts ${had} to ${rig.have(p, 'part')}`);
   if (!/part/.test(none || '') || !/1 part/.test(say || '')) bad.push('on the road it does not say what a wheel costs');
   if (w.off || nuts(w) < 5 || ring > 0) bad.push(`on the road: ${w.off ? 'no wheel' : nuts(w) + ' nuts'}, ring ${ring.toFixed(2)}`);
   if (had - rig.have(p, 'part') !== 1) bad.push(`on the road a wheel costs ${had - rig.have(p, 'part')} parts`);
   if (!w.rig) return;
   // with two nuts it does not go far, with five it does
   const run = n => {
     rig.start(0);
     const c = rig.addCar('sedan', x, -s, 0, {fuel: 20, gang: 'scrap'}),
      w = c.wh[1];
     for (let k = 0; k < 30; k++) tick();
     w.nuts = n;
     Object.assign(p, {x: c.p.x, z: c.p.z});
     p.enterCar(c, 0);
     let l = 0;
     for (let k = 0; k < 900 && !w.off && l < 40; k++) {
      tick([{gas: c.spd < 7 ? 0.8 : 0, mx: cl(c.yaw * 2 - (c.p.x - rig.roadX(-c.p.z)) * 0.2, 1)}]);
      l += Math.abs(c.spd) / 60;
     }
     return [l, w.off];
    },
    [a, off] = run(5),
    left = w.rig?.old,
    [b, off2] = run(2);
   did.push(`with five nuts it holds ${a.toFixed(0)} m, with two it is ${off2 ? 'gone' : 'still there'} after ${b.toFixed(0)} m`);
   if (left) bad.push('after a new trip the old wheel still lies on the road');
   if (off || a < 39) bad.push(`with five nuts the wheel is ${off ? 'gone' : 'on'} after ${a.toFixed(0)} m`);
   if (!off2 || b < 10) bad.push(`with two nuts the wheel is ${off2 ? 'gone' : 'on'} after ${b.toFixed(0)} m`);
  });

  // ---- the fronts: four shapes that stay out of ground and wheels, and look different from ten metres
  const FRONTS = ['none', 'plough', 'spears', 'saws', 'cage'],
   shown = c => Object.entries(c.kit || {}).filter(([k, m]) => k.startsWith('ram') && m.visible);
  is('fronts one sees', () => {
   yard(['km']);
   for (const t of ['pickup', 'jeep', 'bus', 'sedan', 'hatch']) {
    const c = car(t) || rig.addCar(t, 3, 470, 0, {fuel: 20}),
     geo = new Set();
    for (let n = 1; n < 5; n++) {
     c.fit('ram', n);
     const L = shown(c);
     if (L.length !== 1) {
      bad.push(`${t}: ${L.length} fronts at once`);
      continue;
     }
     geo.add(L[0][1].geometry);
     const A = L[0][1].geometry.attributes.position,
      w = c.wh[1];
     let low = 9,
      wheel = 0,
      long = 0;
     for (let i = 0; i < A.count; i++) {
      const [x, y, z] = [A.getX(i), A.getY(i), A.getZ(i)];
      low = Math.min(low, y);
      long = Math.max(long, c.K.z0 - z);
      // the front wheels, straight ahead and turned as far as they go
      for (const s of [-1, 0, 1]) {
       const a = s * c.K.lock,
        dx = Math.abs(x) - w.x,
        dz = z - w.z,
        X = dx * Math.cos(a) - dz * Math.sin(a),
        Z = dx * Math.sin(a) + dz * Math.cos(a);
       if (Math.abs(X) < w.R0 * 0.36) wheel = Math.max(wheel, w.R0 - H(y - w.R0, Z));
      }
     }
     did.push(`${t} ${FRONTS[n]}: lowest ${low.toFixed(2)} m, ${long.toFixed(2)} m in front, ${(wheel * 100).toFixed(1)} cm in a wheel`);
     if (low < 0.12) bad.push(`${t} ${FRONTS[n]}: ${low.toFixed(2)} m over the ground`);
     if (wheel > 0) bad.push(`${t} ${FRONTS[n]}: ${(wheel * 100).toFixed(1)} cm in a front wheel`);
     if (long > 1.1) bad.push(`${t} ${FRONTS[n]}: sticks out ${long.toFixed(2)} m`);
    }
    if (geo.size < 4) bad.push(`${t}: only ${geo.size} different fronts`);
    c.fit('ram', 0);
    if (shown(c).length) bad.push(`${t}: taken off, and it is still there`);
   }
   // how different two of them are from far away: the squares of 4 cm their outlines fill, from the front and from the side of the road. (Not with real
   // pictures: the fires in the yard change more points of a small picture than spears do. The pictures one looks at oneself)
   const c = car('pickup'),
    p = P[0],
    outline = (n, a) => {
     c.fit('ram', n);
     const geo = shown(c)[0][1].geometry,
      A = geo.attributes.position,
      I = geo.index,
      S = new Set(),
      at = i => {
       const k = I ? I.getX(i) : i;
       return [(A.getX(k) * Math.cos(a) + A.getZ(k) * Math.sin(a)) / 0.04, A.getY(k) / 0.04];
      };
     for (let i = 0; i < (I || A).count; i += 3) {
      const [[x, y], [u, w], [q, r]] = [at(i), at(i + 1), at(i + 2)],
       D = (w - r) * (x - q) + (q - u) * (y - r);
      S.add(Math.round(x) * 999 + Math.round(y));
      if (Math.abs(D) < 1e-6) continue;
      for (let X = Math.ceil(Math.min(x, u, q)); X <= Math.max(x, u, q); X++)
       for (let Y = Math.ceil(Math.min(y, w, r)); Y <= Math.max(y, w, r); Y++) {
        const e = ((w - r) * (X - q) + (q - u) * (Y - r)) / D,
         f = ((r - y) * (X - q) + (x - q) * (Y - r)) / D;
        if (e >= 0 && f >= 0 && e + f <= 1) S.add(X * 999 + Y);
       }
     }
     return S;
    },
    D = [];
   for (const a of [0, 0.7]) {
    const O = [1, 2, 3, 4].map(n => outline(n, a));
    for (let i = 0; i < 4; i++) {
     if (O[i].size * 0.0016 < 0.12) bad.push(`${FRONTS[i + 1]}: one sees ${(O[i].size * 0.0016).toFixed(2)} square metres of it`);
     for (let j = i + 1; j < 4; j++) {
      const both = [...O[i]].filter(k => O[j].has(k)).length;
      D.push([1 - both / (O[i].size + O[j].size - both), `${FRONTS[i + 1]}/${FRONTS[j + 1]} ${a ? 'from the side' : 'from the front'}`]);
     }
    }
   }
   D.sort((a, b) => a[0] - b[0]);
   did.push(`the outlines most alike: ${D[0][1]} (${(D[0][0] * 100).toFixed(0)} % is different), ${D[1][1]} (${(D[1][0] * 100).toFixed(0)} %)`);
   if (D[0][0] < 0.4) bad.push(`${D[0][1]}: the outlines are the same but for ${(D[0][0] * 100).toFixed(0)} %`);
   // chosen with buttons: the page at its nose, free here, every one of the four
   c.fit('ram', 0);
   const got = [];
   let say = '';
   for (let n = 1; n < 5; n++) {
    put(p, [place(c, 0, c.K.z0 - 1.3), place(c, 0, 0)]);
    for (let i = 0; i < 12; i++) tick();
    say ||= p.ms;
    tick([{use: true}]);
    for (let i = 0; i < 4; i++) tick();
    if (!p.menu) break;
    for (let i = 1; i < n; i++) {
     tick([{my: -1}]);
     tick();
    }
    tick([{use: true}]);
    tick();
    tick();
    tick([{bag: true}]);
    for (let i = 0; i < 4; i++) tick();
    got.push(c.up.ram);
   }
   did.push(`at the nose: "${say}", chosen with buttons: ${got.map(n => FRONTS[n || 0]).join(', ')}`);
   if (!/front/.test(say || '') || got.join() !== '1,2,3,4') bad.push(`at the nose of the pickup: "${say}", chosen: ${got}`);
  });

  // ---- a front by hand: chosen it lies before the car, two hands lift it on, then two bolts on each side. A friend can go on with it
  is('a front by hand', () => {
   const m4 = new V.Matrix4(),
    o = new V.Vector3(),
    e = new V.Vector3(),
    box = new V.Box3();
   for (const [t, n] of [
    ['pickup', 1],
    ['jeep', 3],
    ['pickup', 2],
    ['bus', 4]
   ]) {
    const name = `${t}, ${FRONTS[n]} by hand`,
     /** chosen with buttons, by whoever stands before it */
     choose = () => {
      yard(['km', 'p1']);
      const c = car(t),
       [A, B] = P,
       f = [place(c, 0, c.K.z0 - 1.35), place(c, 0, 0)];
      for (const w of c.wh) if (w.off) c.fixWheel(w);
      for (const q of [A, B]) q.menu = null;
      put(A, f);
      put(B, f, 1.2);
      for (let i = 0; i < 40; i++) tick();
      put(A, f);
      for (let i = 0; i < 12; i++) tick();
      tick([{use: true}]);
      for (let i = 0; i < 4; i++) tick();
      for (let i = 1; i < n; i++) {
       tick([{my: -1}]);
       tick();
      }
      tick([{use: true}]);
      for (let i = 0; i < 40; i++) tick();
      return [c, A, B, f];
     },
     away = c => {
      const g = shown(c)[0]?.[1];
      return g ? g.position.length() + Math.abs(g.rotation.x) : 0;
     };
    let [c, A, B, f] = choose();
    const g = shown(c)[0]?.[1];
    if (c.up.ram !== n || !g) {
     bad.push(`${name}: it was not chosen (${c.up.ram})`);
     A.menu = null;
     continue;
    }
    if (A.menu) bad.push(`${name}: the page stays open, and nobody sees where it lies`);
    A.menu = null;
    if (away(c) < 0.2) {
     bad.push(`${name}: it is on the car the moment the row is pressed, nobody lifts it`);
     continue;
    }
    // on the ground, not in it and not over it
    g.updateWorldMatrix(true, false);
    const Q = g.geometry.attributes.position;
    let low = 9;
    for (let i = 0; i < Q.count; i++) {
     o.fromBufferAttribute(Q, i).applyMatrix4(g.matrixWorld);
     low = Math.min(low, o.y - rig.ground(o.x, o.z));
    }
    if (Math.abs(low) > 0.05) bad.push(`${name}: it lies ${(low * 100).toFixed(0)} cm over the ground`);
    if (!/lift/.test(A.ms || '')) bad.push(`${name}: one reads "${A.ms}"`);
    let s = 0,
     ring = 0,
     jump = 0,
     alone = 0,
     far = 0,
     cross = 0,
     still = 0,
     gap = 0,
     tool = 9,
     when = '',
     was = g.position.clone(),
     k = c.front;
    const marks = [];
    while (s++ < 400 && !A.lock) {
     tick([{use: true}]);
     ring = Math.max(ring, A.show);
     const d = g.position.distanceTo(was);
     jump = Math.max(jump, d);
     was.copy(g.position);
     // as long as it moves both hands are at it
     if (d > 0.004) {
      g.updateWorldMatrix(true, false);
      m4.copy(g.matrixWorld).invert();
      for (const h of A.dh) {
       let near = 9;
       points(
        {dh: [h], H: {tools: {}}},
        a => {
         o.copy(a).applyMatrix4(m4);
         for (let i = 0; i < Q.count; i += 3) near = Math.min(near, o.distanceTo(e.fromBufferAttribute(Q, i)));
        },
        9
       );
       alone = Math.max(alone, near);
      }
     }
     const b = c.frontRig?.bolt || [],
      turn = b.reduce((x, q) => x + q.rotation.y, 0);
     gap = turn === still && d < 1e-4 ? gap + 1 : 0;
     if (gap > 42) bad.push(`${name}: nothing one sees for ${gap} pictures`);
     still = turn;
     // the left hand stays on the left of the right one
     A.cam.updateMatrixWorld();
     const x = A.dh.map(h => (h.updateWorldMatrix(true, false), o.setFromMatrixPosition(h.matrixWorld).project(A.cam).x));
     if (A.H.work?.w > 0.95 && !A.H.work.fin && x[0] > x[1] - 0.05 && !cross++)
      when = `${(s / 60).toFixed(2)} s, ${A.H.work.step}, ${x.map(x => x.toFixed(2))}`;
     if (c.front !== k) {
      marks.push((s / 60).toFixed(2));
      // the tool is at the bolt that got tight, in the last picture before it was (after the fourth one it is put away)
      if (k > 0) far = Math.max(far, tool);
      k = c.front;
     }
     if (k > 0) {
      const q = b[k - 1].getWorldPosition(new V.Vector3());
      tool = 9;
      points(A, (a, h) => A.dh.includes(h) || (tool = Math.min(tool, a.distanceTo(q))), 2);
     }
    }
    did.push(
     `${name}: ${(s / 60).toFixed(2)} s, a step done at ${marks.join(' ')}, it moves at most ${(jump * 100).toFixed(1)} cm in a picture, a hand at most ${(alone * 100).toFixed(1)} cm from it, the tool ${(far * 100).toFixed(1)} cm from its bolt`
    );
    if (c.front !== undefined || away(c) > 1e-3) bad.push(`${name}: not on after ${(s / 60).toFixed(2)} s, ${away(c).toFixed(2)} from its place`);
    if (marks.length !== 5) bad.push(`${name}: ${marks.length} steps, not one lift and four bolts`);
    if (ring > 0) bad.push(`${name}: a ring fills up, one waits`);
    if (jump > 0.12) bad.push(`${name}: it jumps ${(jump * 100).toFixed(0)} cm in one picture`);
    if (alone > 0.12) bad.push(`${name}: it moves with a hand ${(alone * 100).toFixed(0)} cm away`);
    if (far > 0.04) bad.push(`${name}: the tool is ${(far * 100).toFixed(1)} cm from the bolt it tightens`);
    if (cross) bad.push(`${name}: the hands cross in ${cross} pictures, first at ${when}`);

    // let go before it hangs: it lies there again. After the first bolt: that one stays, and a friend goes on
    [c, A, B, f] = choose();
    A.menu = null;
    const at = away(c);
    for (let i = 0; i < 35; i++) tick([{use: true}]);
    const up = Math.abs(away(c) - at);
    for (let i = 0; i < 50; i++) tick();
    if (up < 0.05 || Math.abs(away(c) - at) > 0.02 || c.front !== 0)
     bad.push(`${name}: let go while lifting: moved ${up.toFixed(2)}, then ${(away(c) - at).toFixed(2)}, count ${c.front}`);
    for (let i = 0; i < 300 && c.front !== 2; i++) tick([{use: true}]);
    for (let i = 0; i < 40; i++) tick();
    if (c.front !== 2 || away(c) > 1e-3) bad.push(`${name}: let go after one bolt: count ${c.front}`);
    put(A, f, 1.5);
    put(B, f);
    s = 0;
    while (s++ < 300 && c.front !== undefined) tick([{}, {use: true}]);
    did.push(`${name}: a friend goes on after the first bolt and needs ${(s / 60).toFixed(2)} s`);
    if (c.front !== undefined || s > 160) bad.push(`${name}: a friend cannot go on with it: count ${c.front} after ${(s / 60).toFixed(2)} s`);
   }
   // chosen, and driven off with nobody lifting it on: it stays behind. With one bolt it goes along
   for (const k of [0, 2]) {
    rig.start(0);
    const z = 600,
     x = rig.roadX(z),
     c = rig.addCar('pickup', x, -z, 0, {fuel: 20}),
     p = P[0];
    c.fit('ram', 1);
    c.front = k;
    for (let i = 0; i < 20; i++) tick();
    Object.assign(p, {x: c.p.x, z: c.p.z});
    p.enterCar(c, 0);
    for (let i = 0; i < 90; i++) tick([{gas: 0.8}]);
    const on = shown(c).length;
    did.push(`driven off with the front ${k ? 'on one bolt' : 'on the ground'}: ${on ? 'it goes along' : 'it stays there'} (${c.spd.toFixed(1)} m/s)`);
    if (Math.abs(c.spd) < 1) bad.push(`driven off with a front: it does not drive, ${c.spd.toFixed(1)} m/s`);
    if (on !== (k ? 1 : 0)) bad.push(`driven off with the front ${k ? 'on one bolt, it is gone' : 'on the ground, it slides along'}`);
   }
  });
  // ---- a car that has spat fire burns out like every other one (the timer of its flames had the name of what blows it up: the game stopped, 30 Dec)
  // ---- found by the breaker (30 Dec): petrol in and out in turns, a wheel that flies after its car, a friend who holds the driver up
  is('one press one way', () => {
   yard(['km']);
   const p = P[0];
   for (const t of ['pickup', 'jeep']) {
    const c = car(t),
     can = rig.addItem('can', p.x, p.z);
    can.L = 0;
    p.lock = false;
    p.carry = can;
    can.by = p;
    const a = place(c, -(c.K.x + 0.75), 1.3);
    Object.assign(p, {x: a.x, z: a.z, y: undefined, yaw: Math.atan2(a.x - c.p.x, a.z - c.p.z)});
    for (let i = 0; i < 10; i++) tick();
    const f = c.fuel;
    let turns = 0,
     was = 0,
     last = c.fuel;
    for (let i = 0; i < 200; i++) {
     tick([{use: true}]);
     const k = Math.sign(+(c.fuel - last).toFixed(4));
     if (k && was && k !== was) turns++;
     if (k) was = k;
     last = c.fuel;
    }
    const got = can.L;
    if (turns) bad.push(`${t}: with the button held down the petrol goes in and out in turns, ${turns} times`);
    if (got < Math.min(f, 8) * 0.9) bad.push(`${t}: after 3 seconds only ${got.toFixed(2)} L are in the can`);
    if (Math.abs(f - c.fuel - got) > 0.02) bad.push(`${t}: ${(f - c.fuel - got).toFixed(2)} L are lost`);
    // the button up and down again: now it goes back in
    for (let i = 0; i < 8; i++) tick();
    for (let i = 0; i < 260; i++) tick([{use: true}]);
    if (c.fuel < f - 0.3) bad.push(`${t}: what was siphoned cannot be poured back: ${c.fuel.toFixed(1)} of ${f.toFixed(1)} L`);
    did.push(`${t}: ${got.toFixed(1)} L out, tank ${c.fuel.toFixed(1)} L after pouring them back`);
    p.carry = can.by = null;
    can.gone = true;
   }
   // out on the road: into a car of ours, or when nothing more goes into the can. Out of a car somebody left there
   rig.join(['km']);
   rig.start(0);
   const at = (c, dz = 0) => {
    const n = TR.tanksOf?.(c)[0].m.n || [-c.K.x, 1, 1.3],
     a = place(c, n[0] - 0.75, n[2] + dz);
    Object.assign(p, {mode: 'foot', seat: -1, car: null, x: a.x, z: a.z, y: undefined, vx: 0, vz: 0, lock: false, yaw: Math.atan2(a.x - c.p.x, a.z - c.p.z)});
   };
   for (const [what, ours, L, dz, re] of [
    ['a full can at a car with 8 L in it', false, 20, 0, /pour/],
    ['a can half full at a car somebody left there', false, 9, 0, /siphon/],
    ['a can half full at our own car', true, 9, 0, /pour/],
    ['an empty can at our own car', true, 0, 0, /siphon/],
    ['a can half full at our own car, too far to the front', true, 9, -2.2, /further back/]
   ]) {
    const c = rig.addCar('pickup', rig.roadX(70) + 3, -70, 0, {fuel: 8, gang: 'scrap'}),
     can = rig.addItem('can', c.p.x, c.p.z + 9);
    can.L = L;
    for (let i = 0; i < 12; i++) tick();
    if (ours) {
     p.enterCar(c, 0);
     for (let i = 0; i < 4; i++) tick();
     c.who[0] = null;
    }
    at(c, dz);
    p.carry = can;
    can.by = p;
    for (let i = 0; i < 6; i++) tick();
    if (!re.test(p.ms || '')) bad.push(`${what} reads "${p.ms}"`);
    did.push(`${what}: "${p.ms}"`);
    p.carry = can.by = null;
    can.gone = true;
    c.p.x += 300;
   }
   // on its side nobody pours anything
   yard(['km']);
   const c = car('pickup'),
    can = rig.addItem('can', p.x, p.z);
   can.L = 15;
   p.carry = can;
   can.by = p;
   c.fuel = 5;
   const a = place(c, -(c.K.x + 0.75), 1.3);
   Object.assign(p, {x: a.x, z: a.z, y: undefined, yaw: Math.atan2(a.x - c.p.x, a.z - c.p.z)});
   for (let i = 0; i < 10; i++) tick();
   for (let i = 0; i < 100; i++) tick([{use: true}]);
   if (!(c.fuel > 5.5)) bad.push('nothing runs into the pickup');
   c.q.setFromAxisAngle(new V.Vector3(0, 0, 1).applyAxisAngle(new V.Vector3(0, 1, 0), c.yaw), 1.5);
   c.p.y += 0.9;
   for (let i = 0; i < 3; i++) tick([{use: true}]);
   const g = c.fuel,
    l = can.L;
   for (let i = 0; i < 60; i++) tick([{use: true}]);
   if (v.set(0, 1, 0).applyQuaternion(c.q).y < 0.6 && (Math.abs(c.fuel - g) > 0.01 || Math.abs(can.L - l) > 0.01))
    bad.push('petrol runs into a car that lies on its side, or out of it');
  });
  is('the wheel goes along', () => {
   rig.join(['km', 'p1']);
   rig.start(0);
   const [d, q] = P,
    s = 62,
    c = rig.addCar('pickup', rig.roadX(s), -s, 0, {fuel: 30, gang: 'scrap'});
   for (let i = 0; i < 20; i++) tick();
   c.loseWheel(c.wh[2], 1);
   for (let i = 0; i < 60; i++) tick();
   d.enterCar(c, 0);
   rig.gain(q, 'part', 1);
   const n = () => rig.have(q, 'part'),
    had = n(),
    [a, f] = atWheel(c, 2),
    w = c.wh[2];
   for (let i = 0; i < 60 && q.mode === 'move'; i++) tick();
   Object.assign(q, {mode: 'foot', seat: -1, car: null, x: a.x, z: a.z, y: undefined, vx: 0, vz: 0, yaw: Math.atan2(a.x - f.x, a.z - f.z)});
   for (let i = 0; i < 10; i++) tick();
   for (let i = 0; i < 40; i++) tick([{}, {use: true}]);
   if (!w.off || !w.lean || n() !== had - 1)
    return void bad.push(
     `begun and let go: off ${w.off}, leans ${!!w.lean}, parts ${had} to ${n()}, ${q.ms}, ${q.mode}, ${H(q.x - c.p.x, q.z - c.p.z).toFixed(1)} m from the car, it does ${c.spd.toFixed(2)} m/s`
    );
   // the friend only stands there. The driver wants to go
   const z = c.p.z;
   for (let i = 0; i < 150; i++) tick([{gas: 1}]);
   const far = Math.abs(c.p.z - z);
   if (far < 3) bad.push(`a friend who only stands at the wheel holds the car up: it drove ${far.toFixed(1)} m in 2.5 s`);
   for (let i = 0; i < 260 && Math.abs(c.p.z - z) < 40; i++) tick([{gas: 1}]);
   for (let i = 0; i < 300 && Math.abs(c.spd) > 0.05; i++) tick([{gas: c.spd > 0.1 ? -1 : 0}]);
   for (let i = 0; i < 40; i++) tick();
   const h = c.toWorld(v.set(w.x, 0, w.z), new V.Vector3()),
    o = w.o.position,
    e = H(o.x - h.x, o.z - h.z);
   if (Math.abs(c.p.z - z) < 25) bad.push(`it only got ${Math.abs(c.p.z - z).toFixed(0)} m away`);
   if (e > 1.8 || !w.o.visible) bad.push(`the wheel that was begun is ${e.toFixed(1)} m from its hub after the drive`);
   did.push(`driven ${Math.abs(c.p.z - z).toFixed(0)} m, the wheel leans ${e.toFixed(2)} m from its hub`);
   const [a2, f2] = atWheel(c, 2);
   Object.assign(q, {x: a2.x, z: a2.z, y: undefined, vx: 0, vz: 0, yaw: Math.atan2(a2.x - f2.x, a2.z - f2.z)});
   for (let i = 0; i < 10; i++) tick();
   let jump = 0,
    was = null;
   for (let i = 0; i < 260 && (w.off || w.nuts < 5); i++) {
    tick([{}, {use: true}]);
    const g = w.o.getWorldPosition(new V.Vector3());
    if (was) jump = Math.max(jump, g.distanceTo(was));
    was = g;
   }
   if (w.off || w.nuts < 5) bad.push(`it does not go on again: ${/wheel|part/i.test(q.ms || '') ? q.ms : 'nothing is offered'}`);
   if (jump > 0.3) bad.push(`the wheel jumps ${jump.toFixed(1)} m in one picture`);
   if (n() !== had - 1) bad.push(`it took ${had - n()} parts, not one`);
  });
  is('spits fire and burns out', () => {
   rig.join(['km']);
   rig.start(0);
   const p = P[0],
    X = rig.roadX(70),
    c = rig.addCar('pickup', X, -70, 0, {fuel: 30, gang: 'scrap'});
   for (let i = 0; i < 20; i++) tick();
   c.fit('pipes');
   Object.assign(p, {x: X - 3, z: -70});
   p.enterCar(c, 0);
   const f = c.fuel;
   for (let i = 0; i < 20; i++) tick([{horn: true}]);
   if (!(c.fuel < f)) bad.push('the flame pipes do not burn anything');
   Object.assign(p, {x: X - 20, z: -50, y: undefined});
   c.bt = 0.1;
   for (let i = 0; i < 30; i++) tick();
   if (!c.dead) bad.push('a car that has spat fire does not burn out');
   did.push('a car that has spat fire burns out');
  });

  // ---- what each does, against no front
  is('fronts one feels', () => {
   rig.join(['km']);
   const ram = (n, what, speed) => {
     rig.start(0);
     const s = 70,
      X = rig.roadX(s),
      c = rig.addCar('pickup', X, -s, 0, {fuel: 30, gang: 'scrap'});
     for (let i = 0; i < 30; i++) tick();
     if (n) c.fit('ram', n);
     Object.assign(P[0], {x: X + 9, z: -s + 6});
     const z = c.p.z - 6;
     let o, m;
     if (what === 'car') o = rig.addCar('sedan', c.p.x + 0.35, z - 1.5, 0, {fuel: 20});
     else if (what === 'man') m = rig.spawn('runner', c.p.x + 0.2, z, 0, 'stand');
     for (let i = 0; i < 3; i++) tick([], m);
     const x0 = o?.p.x,
      hp = m?.hp;
     for (let i = 0; i < (m ? 120 : 75); i++) {
      if (i < 40 || what === 'man') {
       // (as if somebody kept the foot down)
       if (what === 'man' || c.p.z > z + 2.9) c.v.set(-Math.sin(c.yaw) * speed, c.v.y, -Math.cos(c.yaw) * speed);
       c.asleep = false;
      }
      tick([], m);
     }
     return {
      own: c.hp0 - c.hp,
      his: o ? o.hp0 - o.hp : 0,
      side: o ? Math.abs(o.p.x - x0) : 0,
      off: o ? o.wh.filter(w => w.off).length : 0,
      man: m ? hp - m.hp : 0,
      down: m ? /dead|rag/.test(m.s) : 0
     };
    },
    R = FRONTS.map((_, n) => ram(n, 'car', 11)),
    Q = FRONTS.map((_, n) => ram(n, 'man', 2.7));
   FRONTS.forEach((f, n) =>
    did.push(
     `${f}: ramming at 40 km/h costs ${R[n].own.toFixed(1)} of its own, ${R[n].his.toFixed(1)} of the other's, throws it ${R[n].side.toFixed(1)} m aside, ${R[n].off} wheels off it. At 10 km/h somebody in the way loses ${Q[n].man.toFixed(0)}${Q[n].down ? ', down' : ''}`
    )
   );
   const [no, plough, spears, saws, cage] = R;
   if (!(no.own > 2)) bad.push(`the measure is wrong: ramming with nothing in front costs only ${no.own.toFixed(1)}`);
   if (!(plough.own < no.own * 0.6 && plough.side > no.side + 0.4))
    bad.push(
     `the plough does not throw them aside: ${plough.own.toFixed(1)} own harm (${no.own.toFixed(1)} without), ${plough.side.toFixed(1)} m (${no.side.toFixed(1)})`
    );
   if (!(Q[2].man > Q[0].man + 15)) bad.push(`the spears do no more to people than the bumper: ${Q[2].man.toFixed(0)}, without ${Q[0].man.toFixed(0)}`);
   if (!(saws.off > no.off)) bad.push(`the saws take no wheel: ${saws.off}, without ${no.off}`);
   if (!(cage.own < no.own * 0.35)) bad.push(`the cage does not protect: ${cage.own.toFixed(1)} own harm, ${no.own.toFixed(1)} without`);
  });
  return {bad, did};
 }, process.argv[2] || '');
 for (const t of r.did) console.log(t);
 for (const t of r.bad) L.fail(t);
});
