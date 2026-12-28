// Picking up and repairing, seen from the eye: for every job the hands move without a jump, no arm is longer than an arm, no forearm comes
// from the front, and the body the friends see goes along.   node test/hands.cjs [job]
const L = require('./lib.cjs');
const JOBS = ['wheel', 'engine', 'door', 'lamp', 'fire', 'fuel', 'push', 'can', 'ammo', 'scrap', 'battery', 'crate', 'gen', 'grab', 'lost', 'crawler'];
L.run(async b => {
 if (!process.env.NB) L.build();
 const p = await L.page(b, 240, 140, 5);
 for (const job of process.argv[2] ? [process.argv[2]] : JOBS) {
  const r = await p.evaluate(job => {
   const {P, G, M, TR} = rig;
   rig.join(['p0', 'p1']);
   rig.start(job === 'gen' ? 2 : 0);
   const q = P[0],
    V3 = q.cam.position.constructor,
    v = new V3(),
    x = new V3(),
    fw = new V3();
   let t = 1000,
    sab = false;
   for (const z of [q, P[1]]) Object.assign(z, {mode: 'foot', seat: -1, vx: 0, vz: 0, carry: null});
   const near = (l, yaw) => {
    TR.toWorld(v.set(l[0], 0, l[1]), v);
    Object.assign(q, {x: v.x, z: v.z, yaw: TR.yaw + yaw});
   };
   const mid = Math.PI / 2;
   q.pitch = -0.35;
   rig.give(null, 'scrap', 9);
   P[1].x = q.x + 9;
   const T = TR.parts;
   if (job === 'wheel') ((T.fl = 40), near([-2.05, -2.3], -mid), (q.pitch = -0.5));
   if (job === 'engine') ((T.engine = 30), near([0, -4.6], Math.PI));
   if (job === 'door') ((T.doorL = 5), near([-2.05, -0.2], -mid));
   if (job === 'lamp') ((T.lampL = 5), near([-0.75, -4.6], Math.PI));
   if (job === 'fire') ((TR.fire = 1), near([0, -4.8], Math.PI));
   if (job === 'push') near([0, 6.1], 0);
   if (job === 'fuel') {
    TR.fuel = 20;
    near([-2.1, 1.75], -mid);
    const c = rig.items.find(o => o.k === 'can' && !o.gone);
    c.L = 15;
    c.by = q;
    q.carry = c;
   }
   if (job === 'crate' || job === 'gen') {
    const o = job === 'gen' ? rig.gate.gen : rig.INTER.find(o => o.k === 'crate' && !o.off && !o.used);
    for (let i = 0; i < 16; i++) {
     const a = (i * Math.PI) / 8,
      s = {x: o.x + Math.sin(a) * 1.05, z: o.z + Math.cos(a) * 1.05, y: 0};
     if (!rig.World.collide(s, 0.3)) {
      Object.assign(q, {x: s.x, z: s.z, yaw: a});
      break;
     }
    }
   }
   if (['can', 'ammo', 'scrap', 'battery'].includes(job)) {
    const i = rig.items.find(o => o.k === job && !o.gone);
    if (!i) return {none: true};
    near([-5, 2], 0.4);
    i.x = q.x - Math.sin(q.yaw) * 0.85;
    i.z = q.z - Math.cos(q.yaw) * 0.85;
    i.y = rig.ground(i.x, i.z) + 0.02;
    i.g.position.set(i.x, i.y, i.z);
    q.pitch = -0.75;
   }
   let m = null,
    f = 0;
   const kind = {grab: 'mash', lost: 'mash', crawler: 'wiggle'}[job];
   if (kind) {
    near([-6, 2], 0.4);
    m = rig.spawn(job === 'crawler' ? 'crawler' : 'runner', q.x - Math.sin(q.yaw) * 2, q.z - Math.cos(q.yaw) * 2, q.yaw + Math.PI, 'idle');
   }
   const out = {jump: 0, far: 0, front: 0, seen: 0, dip: 0, how: '', eye: 0},
    was = [null, null];
   let e0 = null;
   const step = use => {
    G.spawnT = G.raidT = G.hunt.t = 9999;
    for (const o of M) if (o !== m) o.s = 'off';
    rig.clearRaiders();
    q.hp = 100;
    q.y = undefined;
    const a = rig.none();
    a.use = use;
    if (m && !use && !f) m.s = 'idle';
    if (m && use) {
     if (!f++) {
      if (!m.b) rig.bindM(m);
      q.gcd = q.safe = G.gcd = 0;
      out.got = rig.grab(q, m, kind);
     }
     a.use = job === 'grab' && f % 8 < 4;
     if (kind === 'wiggle') a.mx = f % 16 < 8 ? 1 : -1;
     if (q.gr) out.how = 'grab';
     // thrown to the ground afterwards is another matter
     if (q.mode === 'rag' || q.up > 0) e0 = null;
    }
    t += 1000 / 60;
    rig.pose(t, 1 / 60);
    // the wheel must stay loose for as long as somebody turns it
    rig.tick(1 / 60, [a, rig.none()]);
    q.cam.getWorldDirection(fw);
    out.how ||= q.H?.work?.how || (q.H?.pick && 'pick') || (q.H?.clip && 'clip') || '';
    out.dip = Math.max(out.dip, q.H?.dip || 0);
    const e = q.cam.position;
    if (e0 && !(m && (q.mode === 'rag' || q.up > 0))) out.eye = Math.max(out.eye, e0.distanceTo(e));
    e0 = e.clone();
    q.dh.forEach((h, i) => {
     if (!h.visible) return (was[i] = null);
     out.seen++;
     v.setFromMatrixPosition(h.matrix);
     out.far = Math.max(out.far, v.distanceTo(e));
     x.setFromMatrixColumn(h.matrix, 2);
     x.y = 0;
     out.front = Math.max(out.front, x.x * -Math.sin(q.yaw) + x.z * -Math.cos(q.yaw));
     v.sub(e);
     if (was[i]) out.jump = Math.max(out.jump, was[i].distanceTo(v));
     was[i] = v.clone();
    });
   };
   for (let i = 0; i < 30; i++) step(false);
   Object.assign(out, {jump: 0, far: 0, front: -1, seen: 0});
   for (let i = 0; i < 90; i++) step(true);
   for (let i = 0; i < 25; i++) step(false);
   return out;
  }, job);
  if (r.none) continue;
  const c = n => Math.round(n * 100);
  console.log(
   job.padEnd(8),
   (r.how || 'nothing').padEnd(8),
   `biggest step of a hand ${c(r.jump)} cm, furthest ${c(r.far)} cm, bends ${c(r.dip)} cm, eye ${c(r.eye)} cm, arm from the front ${r.front.toFixed(2)}`
  );
  if (!r.how || (!r.seen && job !== 'crawler')) L.fail(job + ': the hands do nothing');
  if (r.jump > 0.2) L.fail(job + ': a hand jumps ' + c(r.jump) + ' cm');
  // from the eye to the far end of a wrench hand, leaning in
  if (r.far > 1.15) L.fail(job + ': an arm of ' + c(r.far) + ' cm');
  if (r.front > 0.35) L.fail(job + ': a forearm comes from the front');
  if (r.eye > 0.09) L.fail(job + ': the view jumps ' + c(r.eye) + ' cm');
 }
});
