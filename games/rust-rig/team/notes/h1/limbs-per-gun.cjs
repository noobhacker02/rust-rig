// Do hands, arms, legs and heads stay out of walls, the ground and each other? Measures it, pictures only show one moment.
// node test/limbs.cjs           every gun and every carried thing, on foot, crouched, running, in every seat
// node test/limbs.cjs infected  every kind of infected: standing, dragging along, running, in bends (`infected old` = the movement by formula)
// node test/limbs.cjs 4 3 40    a bot with 4 players plays stage 3 for 40 seconds, everybody within 40 m is measured
const L = require('../../../test/lib.cjs'),
 fs = require('fs'),
 SICK = process.argv[2] === 'infected' && (process.argv[3] || 'new'),
 A = SICK ? [] : process.argv.slice(2).map(Number);
// how deep in centimetres is still fine (clothes, soft ground), and how often it may be more, in percent of the time
const LIM = [
 [/in a wall/, 14, 1.5],
 [/in the ground/, 17, 1.5], // the kerb of a pavement is 15 high, a foot on its way up goes that far,
 [/body in body/, 14, 2],
 [/ in (belly|head)/, 9, 1.5],
 [/./, 8, 2]
];
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 5);
 for (const f of ['bot.js', 'limbs.js']) await p.evaluate(fs.readFileSync(__dirname + '/../../../test/' + f, 'utf8'));
 const r = await p.evaluate(
  ([a, sick]) => {
   const pose = rig.pose,
    {P, G, TR} = rig;
   if (sick) {
    rig.OPT.intro = 0;
    rig.join(['p0']);
    rig.start(1);
    for (const m of rig.M) if (m.s !== 'dead') m.s = 'off';
    rig.MOVES.on = sick !== 'old';
    const x0 = rig.roadX(300) + 8,
     all = ['runner', 'runner', 'runner', 'runner', 'brute', 'hauler', 'lantern', 'caller'].map((k, i) =>
      rig.spawn(k, x0 + (i % 4) * 7, -300 - (i >> 2) * 9, i, 'stand')
     );
    Object.assign(P[0], {mode: 'foot', seat: -1, x: x0 - 3, z: -300});
    let did = 0;
    for (let n = 0; n < 30; n++) {
     G.spawnT = G.raidT = G.hunt.t = 9999;
     P[0].hp = 100;
     rig.tick(1 / 60, [rig.none()]);
    }
    const none = all.filter(m => !m.b).map(m => m.t);
    if (none.length) return {w: [], did, none};
    for (const v of [0, 0.5, 0.85, 1.6, 2.6, 4.4]) {
     for (let n = 0; n < 300; n++) {
      G.t += 1 / 60;
      for (const [i, m] of all.entries()) {
       m.spd += Math.max(-0.1, Math.min(0.1, v - m.spd));
       m.yaw += ((v ? 0.5 + v * 0.3 : 0) * (i % 2 ? 1 : -1) * (n % 200 < 100 ? 1 : 0.2)) / 60;
       m.x -= (Math.sin(m.yaw) * m.spd) / 60;
       m.z -= (Math.cos(m.yaw) * m.spd) / 60;
       rig.World.collide(m, {brute: 0.55, hauler: 0.8}[m.t] || 0.32);
       m.ph += (m.spd / 60) * 2.4;
       // as the game does it: no room in front, so they straighten up
       m.up_ = (m.up_ || 0) + ((rig.World.collide({x: m.x - Math.sin(m.yaw) * 0.5, z: m.z - Math.cos(m.yaw) * 0.5}, 0.2) ? 1 : 0) - (m.up_ || 0)) * 0.21;
       m.b.anim({
        upr: m.up_,
        x: m.x,
        y: rig.ground(m.x, m.z),
        z: m.z,
        yaw: m.yaw,
        ph: m.ph,
        spd: m.spd,
        mo: true,
        look: v ? 0.85 : 0,
        lean: (m.t === 'runner' ? 0.32 : 0.2) * (1 - m.up_),
        headRoll: 0.18 * Math.sin(m.ph * 1.3),
        twist: 0.14 * Math.sin(m.ph),
        d: 1 / 60,
        jaw: 0.2,
        reach: n > 240 ? 0.9 : 0
       });
      }
      if (n > 40 && n % 4 === 0) limbs.look();
     }
     did++;
    }
    return {w: limbs.worst(), did};
   }
   if (a.length) {
    let k = 0;
    rig.pose = (ms, d) => {
     pose(ms, d);
     if (++k % 5 === 0) limbs.look();
    };
    bot(...a);
    return {w: limbs.worst(), did: k};
   }
   rig.join(['p0', 'p1', 'p2', 'p3']);
   rig.start(1);
   let T = 1000,
    did = 0;
   const go = (n, f) => {
    for (let i = 0; i < n; i++) {
     G.spawnT = G.raidT = 9999;
     G.hunt.t = 9999;
     for (const m of rig.M) if (m.s !== 'dead') m.s = 'off';
     if (rig.RA.length) rig.clearRaiders();
     P.forEach(q => (q.hp = 100));
     T += 1000 / 60;
     rig.pose(T, 1 / 60);
     rig.tick(
      1 / 60,
      P.map(() => ({...rig.none(), ...f}))
     );
     if (i > n * 0.4 && i % 4 === 0) limbs.look();
    }
    did++;
   };
   const foot = () =>
    P.forEach((q, i) => {
     q.mode = 'foot';
     q.seat = -1;
     q.cr = false;
     q.x = rig.roadX(300) + 9 + (i % 2) * 3;
     q.z = -300 - (i >> 1) * 3;
     q.pitch = [0, -0.6, 0.5, 0][i];
    });
   const all = [...Object.keys(rig.WPN)];
   const per = [];
   for (let i = 0; i < all.length; i++) {
    const before = new Map(limbs.worst().map(o => [o.k, o.cm]));
    P.forEach((q, j) => {
     const id = all[i];
     q.guns = [{id, n: 9, r: 9, lv: 0}];
     q.gi = 0;
     q.scan = false;
    });
    const name = P.map(q => q.guns[0].id).join();
    foot();
    go(24, {});
    go(24, {my: -1, run: 1});
    go(24, {aim: 1});
    go(24, {crouch: 1});
    for (let t = 0; t < 1; t++) {
     P.forEach((q, j) => {
      q.mode = 'seat';
      q.seat = j;
     });
     go(24, {});
     go(24, {aim: 1});
    }
    limbs.name = name;
    per.push(
     all[i] +
      ' ' +
      limbs
       .worst()
       .filter(o => /forearm in belly|forearm in chest/.test(o.k) && !(before.get(o.k) >= o.cm))
       .map(o => o.k + ' ' + o.cm + ' cm t' + o.at.t)
       .join('; ')
    );
   }
   // everything that is carried in both hands
   const things = rig.items.filter(o => ['can', 'engine', 'battery', 'door', 'lamp'].includes(o.k) && !o.gone),
    kinds = [...new Set(things.map(o => o.k))];
   for (const k of kinds) {
    const o = things.find(o => o.k === k);
    foot();
    o.by = P[0];
    P[0].carry = o;
    go(30, {});
    go(30, {my: -1});
    P[0].carry = null;
    o.by = null;
   }
   // the proof that it sees something: a wrist put into a belly on purpose, not counted
   const list = limbs.worst(),
    w = P[1].body.p[8],
    old = w.clone();
   w.copy(P[1].body.p[0]);
   limbs.look();
   w.copy(old);
   const sees = limbs.worst().some(o => /forearm in belly/.test(o.k) && o.cm > 9);
   return {w: list, sees, did, kinds, all: per.join('\n')};
  },
  [A, SICK]
 );
 if (r.none) L.fail('no body for ' + r.none);
 if (r.sees === false) L.fail('does not notice a hand in a belly, the measuring is broken');
 console.log(r.did, 'pieces', r.kinds || '', r.all || '');
 for (const o of r.w.slice(0, 14)) console.log(String(o.cm).padStart(3) + ' cm', String(o.often).padStart(5) + '%', 'mean', o.mean, o.k, JSON.stringify(o.at));
 for (const o of r.w) {
  // lying about as a ragdoll, dead or getting up from that is loose, there half as strict
  const [, cm, pc] = LIM.find(l => l[0].test(o.k)),
   f = / rag| getting up| dead/.test(o.k) ? 2 : 1;
  if (o.cm > cm * f && o.often > pc) L.fail(o.cm + ' cm ' + o.k + ', ' + o.often + '% of the time');
 }
});
