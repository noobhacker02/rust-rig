// The two gates on the motorway: the truck gets through both sides, only the side you drive into is awake, the infected sleep on when
// you roll slowly and wake when you use the horn, the loot is there, the road number decides the sides, no weather hides the boards.
// node test/gates.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 const r = await p.evaluate(() => {
  const {G, P, TR, GT, M, RA} = rig,
   W = rig.World,
   X = W.roadX,
   out = {slowTicks: []},
   none = () => P.map(() => rig.none());
  rig.OPT.intro = 0;
  const trip = (no, n = 1) => {
   rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
   rig.deal(no);
   rig.start(0);
  };
  // drive with the wheel and the pedal along the free lane of a side. stop: until when
  const drive = (side, want, to, max, each, o = {}) => {
   let worst = 0,
    bk = 0,
    still = 0;
   for (let i = 0; i < max * 60; i++) {
    const s = -TR.p.z;
    if (s > to) return {s, t: i / 60, worst};
    P[0].hp = 100;
    P[0].safe = 3;
    if (P[0].mode !== 'seat') return {s, t: i / 60, worst, out: P[0].mode};
    TR.fuel = 60;
    if (o.calm !== false) G.spawnT = G.raidT = 9999;
    const g = s + 7 + TR.spd * 0.45,
     x = W.laneX(g, side, 0),
     q = none(),
     f = TR.fwd?.() || null,
     yaw = TR.yaw ?? Math.atan2(-TR.v.x, -TR.v.z);
    let e = Math.atan2(-(x - TR.p.x), g - s) - yaw;
    e = Math.atan2(Math.sin(e), Math.cos(e));
    still = Math.abs(TR.spd) < 0.4 && i > 90 ? still + 1 : 0;
    const back = still > 40;
    if (back) still = 200;
    q[0].mx = Math.max(-1, Math.min(1, -e * 2.6)) * (back ? -1 : 1);
    q[0].gas = back ? -1 : Math.max(-1, Math.min(1, (want - TR.spd) * 0.6));
    if (back && (bk = (bk + 1) % 80) === 0) still = 0;
    if (o.horn && s > o.horn) q[0].horn = true;
    each?.(s, q);
    const t0 = performance.now();
    rig.tick(1 / 60, q);
    const w = performance.now() - t0;
    if (i > 30 && w > 25) out.slowTicks.push(Math.round(w) + ' ms at ' + Math.round(s));
    if (i > 30) worst = Math.max(worst, w);
   }
   return {s: -TR.p.z, t: max, worst, late: true};
  };
  const at = (s, n = 1) => {
   rig.resetTruck(s, {keep: true});
   P.forEach((q, i) => q.on && Object.assign(q, {mode: 'seat', seat: i, hp: 100}));
   TR.on = TR.lights = true;
   G.t = Math.max(G.t, 20);
  };
  window.T = {trip, drive, at};
  // which road has which side
  out.sides = [];
  for (const no of [0, 1, 2, 3, 4, 5, 6, 7, 8, 1, 0]) {
   trip(no);
   out.sides.push(GT.left[0]);
  }
  // through both sides, on two roads
  out.runs = [];
  const live = () => GT.crew.map(L => L.filter(q => q.s !== 'dead' && q.s !== 'off').length);
  for (const no of [0, +out.sides.slice(1, 9).findIndex(k => k === 'i') + 1])
   for (const e of [-1, 1]) {
    trip(no);
    at(-60);
    let early = null,
     inside = null;
    const r = drive(e, 9, 122, 60, s => {
     if (s > -20 && !early) early = live();
     if (s > 24 && !inside) inside = live();
    });
    out.runs.push({
     no,
     e,
     kind: e < 0 === (GT.left === 'raiders') ? 'raiders' : 'infected',
     s: Math.round(r.s),
     t: +r.t.toFixed(1),
     worst: +r.worst.toFixed(1),
     how: r.out || (r.late ? 'stuck' : 'ok'),
     early,
     inside,
     hp: Math.round(TR.hp ?? -1)
    });
   }
  // the sleepers: slowly, and with the horn
  const nap = o => {
   trip(0);
   at(-30);
   const r = drive(1, 4, 90, 60, null, o),
    L = GT.crew[1];
   return {s: Math.round(r.s), how: r.out || (r.late ? 'stuck' : 'ok'), n: L.length, awake: L.filter(m => m.s !== 'idle').length};
  };
  out.slow = nap({});
  out.horn = nap({horn: 40});
  // turning round: the side one leaves goes to sleep, the other one is there
  trip(0);
  at(30);
  TR.p.x = X(30) - 3.3;
  for (let i = 0; i < 5; i++) rig.tick(1 / 60, none());
  const a = GT.here.join();
  at(5);
  for (let i = 0; i < 5; i++) rig.tick(1 / 60, none());
  const c = GT.here.join();
  at(30);
  TR.p.x = X(30) + 3.3;
  for (let i = 0; i < 5; i++) rig.tick(1 / 60, none());
  out.turn = [a, c, GT.here.join()];
  // loot: enough of it, and on foot one gets to it
  trip(0, 4);
  out.loot = rig.items
   .filter(i => i.temp && !i.gone && i.s > 85 && i.s < 105)
   .map(i => {
    const q = {x: i.x, z: i.z};
    let ok = false;
    for (let k = 0; k < 12; k++) {
     const o = {x: i.x + Math.sin(k * 0.52) * 1.1, z: i.z + Math.cos(k * 0.52) * 1.1},
      h = {...o};
     W.collide(o, 0.33);
     if (Math.hypot(o.x - h.x, o.z - h.z) < 0.05) ok = true;
    }
    return i.k + (ok ? '' : '!');
   });
  // the storm keeps away from the boards
  out.storm = [];
  for (const no of [0, 3, 9, 17, 30, 44, 71]) {
   trip(no);
   at(-410);
   let m = 0;
   for (let s = -410; s < 24; s += 0.25) {
    TR.p.z = -s;
    TR.p.x = X(s);
    rig.mood(s, s * 66, 1 / 60);
    if (s > -75) m = Math.max(m, G.storm);
   }
   out.storm.push(+m.toFixed(2));
  }
  // the nights with a storm of their own: the boards can be read there too
  for (const no of [0, 3]) {
   trip(no);
   G.mod.storm = 1;
   at(-410);
   let m = 0,
    b4 = 0;
   for (let s = -410; s < 24; s += 0.25) {
    TR.p.z = -s;
    TR.p.x = X(s);
    G.t += 1 / 60;
    rig.mood(s, s * 66, 1 / 60);
    if (s > -75) m = Math.max(m, G.storm);
    else b4 = Math.max(b4, G.storm);
   }
   out.storm.push(+m.toFixed(2));
   (out.stormBefore ||= []).push(+b4.toFixed(2));
   G.mod.storm = 0;
  }
  // the crates in the way of the raiders' side break
  trip(0);
  at(30);
  const boxes = () => rig.gateWalls[0].filter(b => !b.c.off).length;
  out.crates = [boxes()];
  drive(-1, 9, 60, 20);
  out.crates.push(boxes());
  // nobody gets over the wall on foot, walking or jumping
  out.over = [];
  trip(0, 2);
  at(-20);
  for (let s = 17; s < 110; s += 4)
   for (const e of [-1, 1])
    for (const jump of [0, 1]) {
     const x = X(s) + e * 2.2;
     Object.assign(P[1], {
      mode: 'foot',
      seat: -1,
      car: null,
      x,
      z: -s,
      y: W.ground(x, -s),
      yaw: (e * Math.PI) / 2,
      wyaw: (e * Math.PI) / 2,
      pitch: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      mv: null,
      gnd: true,
      co: 0,
      carry: null,
      hp: 100
     });
     for (let k = 0; k < 150; k++) {
      const q = none();
      q[1].my = 1;
      if (jump) q[1].jump = k % 40 < 6;
      P[1].hp = 100;
      P[1].safe = 9;
      G.spawnT = G.raidT = 9999;
      rig.tick(1 / 60, q);
      if ((P[1].x - X(-P[1].z)) * e < -0.3 && -P[1].z > 16 && -P[1].z < 110) {
       out.over.push(s + (e < 0 ? 'l' : 'r') + (jump ? 'j' : ''));
       break;
      }
     }
    }
  // whoever is after you does not vanish when you leave
  trip(0);
  at(60);
  TR.p.x = W.laneX(60, 1, 0);
  for (let i = 0; i < 5; i++) rig.tick(1 / 60, none());
  for (const m of GT.crew[1]) Object.assign(m, {nap: 0, s: 'hunt'});
  const hunt = [...GT.crew[1]];
  at(116);
  for (let i = 0; i < 5; i++) rig.tick(1 / 60, none());
  out.after = hunt.filter(m => m.s === 'off').length + ' of ' + hunt.length;
  at(330);
  for (let i = 0; i < 5; i++) rig.tick(1 / 60, none());
  out.far = hunt.filter(m => m.s !== 'off' && m.s !== 'dead').length;
  // a friend on foot in there while the truck is far away
  trip(0, 2);
  at(-300);
  Object.assign(P[1], {mode: 'foot', seat: -1, car: null, x: X(30) + 3, z: -30, y: W.ground(X(30) + 3, -30), hp: 100});
  for (let i = 0; i < 5; i++) rig.tick(1 / 60, none());
  out.friend = live();
  return out;
 });
 for (const k in r) console.log(k, JSON.stringify(r[k]));
 if (new Set(r.sides.slice(1, 9)).size < 2 || r.sides[0] !== 'r' || r.sides[1] !== r.sides[9]) L.fail('the road number does not decide the sides');
 for (const q of r.runs) {
  const name = `road ${q.no}, ${q.e < 0 ? 'left' : 'right'} (${q.kind})`;
  if (q.how !== 'ok') L.fail(name + ': ' + q.how + ' at ' + q.s);
  if (!q.early?.every(n => n > 1)) L.fail(name + ': somebody is missing in front of the gates');
  if (!q.inside || q.inside[q.e < 0 ? 1 : 0]) L.fail(name + ': the other side is awake too');
 }
 if (r.slow.awake) L.fail('rolling past slowly wakes them');
 if (r.horn.awake < 4) L.fail('the horn does not wake them');
 if (r.turn.join(' ') !== 'true,false true,true false,true') L.fail('turning round: ' + r.turn.join(' '));
 if (r.loot.filter(k => k === 'can').length !== 3 || r.loot.filter(k => k === 'gun').length !== 3 || r.loot.some(k => /!/.test(k)))
  L.fail('the loot is not there or out of reach');
 if (r.stormBefore.some(k => k < 0.5)) L.fail('a night with a storm has none before the gates');
 if (r.crates[0] < 10 || r.crates[1] > r.crates[0] - 2) L.fail('the crates do not break: ' + r.crates);
 if (r.over.length) L.fail('over the wall on foot at ' + r.over);
 if (!/^0 of [2-9]/.test(r.after)) L.fail('hunters vanish in sight: ' + r.after);
 if (r.far) L.fail('they never go away');
 if (!r.friend[1]) L.fail('a friend on foot meets nobody');
 if (r.storm.some(k => k > 0.05)) L.fail('a storm hides the boards');
});
