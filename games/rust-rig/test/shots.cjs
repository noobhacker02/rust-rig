// Shooting is felt: the gun throws the head back and climbs, a hit shows a mark, the head and a kill sound different, and no gun is useless.
// node test/shots.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 240, 140, 5);
 const r = await p.evaluate(() => {
  const {G, P, M, TR} = rig;
  rig.OPT.intro = 0;
  document.getElementById('menu').hidden = true;
  rig.join(['km']);
  rig.start(1);
  const q = P[0];
  let T = 1000;
  // fire: the next step pulls the trigger
  let fire = false;
  const pull = () => ((q.cd = q.sw = q.rel = 0), (fire = true));
  const go = (n, f) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = G.hunt.t = G.chase.t = 9999;
    f?.(i);
    rig.pose((T += 1000 / 60), 1 / 60);
    rig.tick(1 / 60, [Object.assign(rig.none(), {fire})]);
    fire = false;
   }
  };
  const clear = () => {
   for (const m of M)
    if (m.s !== 'off') {
     m.b?.show?.(false);
     if (m.b) m.b.by = null;
     m.b = null;
     m.s = 'off';
    }
   rig.clearRaiders();
  };
  // free ground beside the road, the truck behind him
  clear();
  const s = 366,
   X = rig.roadX(s) + 1,
   place = () => Object.assign(q, {mode: 'foot', x: X, z: -s, yaw: 0, wyaw: 0, pitch: 0, hp: 100, safe: 99, cd: 0, rel: 0, sw: 0, aim: 0});
  const hold = id => {
   q.guns = [{id, n: 24, up: {}, lv: 0}];
   q.gi = 0;
   q.cd = q.rel = q.sw = 0;
  };
  const out = {guns: {}, marks: {}};
  // the kick, without a target
  for (const [id, n, gap] of [
   ['pistol', 1, 1],
   ['shotgun', 1, 1],
   ['smg', 20, 6]
  ]) {
   place();
   go(20);
   hold(id);
   go(30);
   q.pitch = 0;
   go(2);
   const z0 = q.cam.position.z;
   let back = 0,
    side = 0,
    left = n;
   go(n * gap + 40, i => {
    if (left && i % gap === 0) {
     pull();
     left--;
    }
    back = Math.max(back, q.cam.position.z - z0);
    side = Math.max(side, Math.abs(q.rc?.y || 0));
   });
   out.guns[id] = {back: back * 100, side: (side * 180) / Math.PI, stays: (q.pitch * 180) / Math.PI};
  }
  // the marks
  const mark = () => {
   const e = [...document.querySelectorAll('.hm')][0];
   return e ? e.className : 'none';
  };
  const target = (e, hp) => {
   clear();
   place();
   const m = rig.spawn('runner', X, -s - e, 0, 'stand', {hp: hp ?? 110});
   m.hp = hp ?? 110;
   go(20);
   return m;
  };
  const aim = (m, i) => {
   const c = m.b.p[i];
   q.cam.updateMatrixWorld();
   const w = new rig.V.Vector3().setFromMatrixPosition(q.cam.matrixWorld);
   q.yaw = q.wyaw = Math.atan2(-(c.x - w.x), -(c.z - w.z));
   q.pitch = Math.atan2(c.y - w.y, Math.hypot(c.x - w.x, c.z - w.z));
   go(1);
  };
  for (const [name, part, hp] of [
   ['body', 0, 400],
   ['head', 2, 400],
   ['kill', 1, 20]
  ]) {
   const m = target(6, hp);
   hold('pistol');
   go(25);
   aim(m, part);
   const h0 = m.hp;
   pull();
   go(2);
   rig.render(T, 1 / 60);
   out.marks[name] = [q.htK || 0, mark(), Math.round(h0 - m.hp)];
  }
  // how many nails for a runner, how long does a flare need
  {
   const m = target(5);
   hold('nailer');
   go(25);
   let n = 0;
   for (; n < 40 && m.hp > 0; n++) {
    aim(m, 1);
    q.guns[0].n = 24;
    pull();
    go(7);
   }
   out.nails = n;
  }
  {
   const m = target(7);
   hold('flaregun');
   go(25);
   aim(m, 1);
   pull();
   let t = 0;
   go(60 * 12, () => {
    if (m.s !== 'dead' && m.s !== 'off') t += 1 / 60;
   });
   out.flare = {t, s: m.s, hp: Math.round(m.hp)};
  }
  // somebody who has just hit something picks up a can: the models in the hands and the mark must not share a name.
  // (They did, for an hour: every picture with a can in the hands threw an error)
  {
   const can = rig.items.find(o => o.k === 'can' && !o.gone);
   if (!can) out.can = 'no can to be found';
   else
    try {
     const m = target(6, 400);
     hold('pistol');
     go(25);
     aim(m, 1);
     pull();
     go(2);
     q.carry = can;
     can.by = q;
     go(30);
     rig.render(T, 1 / 60);
     out.can = q.htT >= 0 ? 'fine' : 'no mark';
    } catch (e) {
     out.can = String(e.message).slice(0, 90);
    }
  }
  return out;
 });
 console.log(JSON.stringify(r, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)));
 const g = r.guns;
 if (!(g.shotgun.back > 1.5)) L.fail(`the shotgun does not push the head back: ${g.shotgun.back.toFixed(1)} cm`);
 if (!(g.pistol.back < g.shotgun.back)) L.fail('the pistol kicks as hard as the shotgun');
 if (!(g.smg.stays > 2 && g.smg.stays < 14)) L.fail(`twenty rounds climb ${g.smg.stays.toFixed(1)} degrees`);
 if (r.marks.body[0] !== 1 || r.marks.head[0] !== 2 || r.marks.kill[0] !== 3) L.fail('wrong marks: ' + JSON.stringify(r.marks));
 if (!/k3/.test(r.marks.kill[1])) L.fail('the mark of a kill does not reach the screen');
 if (!(r.nails <= 14)) L.fail(`${r.nails} nails for one runner`);
 if (r.can !== 'fine') L.fail('a hit and then a can in the hands: ' + r.can);
 if (r.flare.s !== 'dead' || r.flare.t > 8) L.fail('a flare that sticks in it does not kill it: ' + JSON.stringify(r.flare));
});
