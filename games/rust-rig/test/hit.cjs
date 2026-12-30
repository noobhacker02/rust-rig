// Being hit: heads swing away from the blow and come back, a runner hit in the leg stumbles on instead of freezing.
const L = require('./lib.cjs');
L.run(async b => {
 const p = await L.page(b, 640, 360, 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR} = rig,
   out = [];
  rig.join(['p0', 'p1']);
  rig.start(0);
  const q = P[0],
   w = P[1];
  let t = 1000,
   m = null;
  const step = () => {
   G.spawnT = G.raidT = G.hunt.t = 9999;
   for (const o of M) if (o !== m) o.s = 'off';
   rig.clearRaiders();
   q.hp = w.hp = 100;
   rig.pose((t += 16.7), 1 / 60);
   rig.tick(
    1 / 60,
    P.map(() => rig.none())
   );
  };
  const say = (n, ok, v) => out.push([n, !!ok, v]);
  const v = TR.toWorld(q.cam.position.clone().set(0, 0, -9), q.cam.position.clone());
  for (const z of [q, w]) {
   z.mode = 'foot';
   z.seat = -1;
  }
  const f = [-Math.sin(TR.yaw), -Math.cos(TR.yaw)];
  q.x = v.x;
  q.z = v.z;
  q.yaw = TR.yaw;
  w.x = q.x - f[1] * 3;
  w.z = q.z + f[0] * 3;
  // blows from four sides
  for (let k = 0; k < 4; k++) {
   for (let i = 0; i < 70; i++) step();
   const a = (k * Math.PI) / 2,
    dx = Math.sin(a),
    dz = Math.cos(a),
    B = q.body.p,
    at = () => (B[2].x - (B[11].x + B[14].x) / 2) * dx + (B[2].z - (B[11].z + B[14].z) / 2) * dz,
    h0 = at(),
    c0 = q.cam.position.clone();
   q.safe = 0;
   rig.hurt(q, 14, 0, {x: q.x - dx, z: q.z - dz});
   let far = 0,
    eye = 0;
   for (let i = 0; i < 20; i++) {
    step();
    far = Math.max(far, at() - h0);
    eye = Math.max(eye, (q.cam.position.x - c0.x) * dx + (q.cam.position.z - c0.z) * dz);
   }
   for (let i = 0; i < 60; i++) step();
   const back = Math.abs(at() - h0);
   say(
    'blow ' + k + ': the head goes away from it and comes back',
    far > 0.1 && far < 0.7 && eye > 0.02 && eye < 0.2 && back < 0.08,
    [far, eye, back].map(x => +x.toFixed(2)).join(' ')
   );
  }
  // the leg goes from under a runner
  for (const [at, n] of [
   [13, 'leg'],
   [1, 'chest']
  ]) {
   m = rig.spawn('runner', q.x + f[0] * 14, q.z + f[1] * 14, 0, 'hunt');
   rig.bindM(m);
   let i = 0;
   while (m.spd < 2.4 && i++ < 200) step();
   const hp = m.hp,
    x = m.x,
    z = m.z;
   rig.hurtM(m, 3, f[0] * 0.5, f[1] * 0.5, false, 1, at);
   let low = 9;
   const h0 = m.b.p[2].y - rig.ground(m.x, m.z);
   for (let k = 0; k < 24; k++) {
    step();
    low = Math.min(low, m.b.p[2].y - rig.ground(m.x, m.z));
   }
   const went = Math.hypot(m.x - x, m.z - z);
   if (n === 'leg')
    say(
     'hit in the leg: stumbles, head down, keeps going',
     m.s === 'hunt' && m.trip > 0 && h0 - low > 0.15 && went > 0.25,
     [h0 - low, went].map(k => k.toFixed(2)).join(' ')
    );
   // until 29 Dec every hit stopped it for 0.45 s, so a submachine gun froze it on the spot. Now: small ones slow it down, hard ones stop it
   else {
    say('a scratch in the chest: no stumble, it keeps coming', !(m.trip > 0) && went > 1, went.toFixed(2));
    /** how far it comes in 0.8 s when it is hit every `every` steps with n */
    const hp0 = m.hp,
     comes = (n, every, heavy) => {
      // from the same place every time, so that it never gets as far as the player
      m.x = q.x + f[0] * 14;
      m.z = q.z + f[1] * 14;
      m.s = 'hunt';
      m.wait = m.trip = 0;
      m.hp = 1e5;
      for (let k = 0; k < 40; k++) step();
      const x0 = m.x,
       z0 = m.z;
      for (let k = 0; k < 48; k++) {
       if (n && k % every === 0) rig.hurtM(m, n, f[0] * 0.5, f[1] * 0.5, !!heavy, 1, 1);
       step();
      }
      return Math.hypot(m.x - x0, m.z - z0);
     };
    const free = comes(0, 1),
     smg = comes(22, 5),
     hard = comes(72, 48, true);
    say(
     'bullets from a submachine gun slow it down, they do not freeze it',
     smg > free * 0.35 && smg < free * 0.8,
     [free, smg].map(k => k.toFixed(2)).join(' ')
    );
    say('one hard hit stops it for a moment', hard < free * 0.65, [free, hard].map(k => k.toFixed(2)).join(' '));
    m.hp = hp0;
   }
   say('damage is what it was', Math.abs(hp - m.hp - 3) < 0.01, hp - m.hp);
   m.s = 'off';
  }
  // a real shot at somebody who stands still
  for (const id of ['shotgun', 'pistol']) {
   m = rig.spawn('runner', q.x + f[0] * 4, q.z + f[1] * 4, 0, 'hunt');
   rig.bindM(m);
   m.wait = 99;
   q.guns = [{id, n: 5, lv: 0}];
   q.gi = 0;
   q.cd = 0;
   q.pitch = -0.08;
   for (let i = 0; i < 40; i++) step();
   if (q.mode !== 'foot' || q.gr) say('the player stands free before the shot', false, q.mode + ' ' + !!q.gr);
   const hp = m.hp;
   for (let i = 0; i < 40; i++) {
    const a = rig.none();
    a.fire = i > 5 && i % 12 < 5;
    rig.pose((t += 16.7), 1 / 60);
    rig.tick(
     1 / 60,
     P.map((_, k) => (k ? rig.none() : a))
    );
   }
   say('a shot with the ' + id + ' hits', m.hp < hp, hp + ' > ' + m.hp.toFixed(0));
   m.s = 'off';
  }
  // up and down counts: into the sky and into the ground in front of the feet hits nobody
  const shoot = (id, pitch) => {
   q.guns = [{id, n: 5, lv: 0}];
   q.gi = q.cd = 0;
   q.pitch = pitch;
   for (let i = 0; i < 12; i++) {
    const a = rig.none();
    a.fire = i > 5;
    q.pitch = pitch;
    rig.pose((t += 16.7), 1 / 60);
    rig.tick(
     1 / 60,
     P.map((_, k) => (k ? rig.none() : a))
    );
   }
  };
  for (const [n, pitch] of [
   ['the sky', 1.1],
   ['the ground', -1.1]
  ]) {
   m = rig.spawn('runner', q.x + f[0] * 8, q.z + f[1] * 8, 0, 'hunt');
   rig.bindM(m);
   m.wait = 99;
   for (let i = 0; i < 20; i++) step();
   const hp = m.hp;
   shoot('pistol', pitch);
   say('a shot into ' + n + ' hits nobody 8 m away', m.hp === hp, hp + ' > ' + m.hp.toFixed(0));
   m.s = 'off';
  }
  // nobody is hit out of nothing: it shows and is heard first
  m = rig.spawn('runner', q.x + f[0] * 9, q.z + f[1] * 9, 0, 'hunt');
  rig.bindM(m);
  let tell = -1,
   blow = -1;
  const growl = rig.S.growl;
  let heard = -1;
  for (let i = 0; i < 400 && blow < 0; i++) {
   rig.S.growl = (...a) => ((heard = heard < 0 && Math.hypot(m.x - q.x, m.z - q.z) < 3 ? i : heard), growl(...a));
   q.safe = 0;
   q.hp = 100;
   q.gcd = 0;
   rig.pose((t += 16.7), 1 / 60);
   rig.tick(
    1 / 60,
    P.map(() => rig.none())
   );
   if (tell < 0 && m.wu > 0) tell = i;
   if (q.hp < 99.5 || q.gr) blow = i;
  }
  rig.S.growl = growl;
  say(
   'a runner shows it for at least 0.35 s before it strikes, and is heard',
   blow > 0 && tell >= 0 && blow - tell >= 21 && heard >= 0 && heard < blow,
   [tell, heard, blow].join(' ')
  );
  // who gets away from it and who does not. drive(i, m) gives the keys of the player
  const meet = (secs, drive, kind = 'runner', first) => {
   rig.clearM();
   q.x = home.x;
   q.z = home.z;
   q.y = rig.ground(q.x, q.z);
   // who ran away from the last one may stand on the roof of the truck by now: they are not up there any more
   q.mv = q.rd = null;
   q.vy = 0;
   // the others are far away, or it goes for one of them
   P.slice(1).forEach((o, k) => ((o.x = home.x - f[0] * (150 + k)), (o.z = home.z - f[1] * (150 + k))));
   q.vx = q.vz = 0;
   m = rig.spawn(kind, q.x + f[0] * 9, q.z + f[1] * 9, 0, 'hunt');
   rig.bindM(m);
   first?.(m);
   const seen = {blow: -1, tell: -1, up: 0, m};
   let base = 0;
   const head = [];
   for (let i = 0; i < secs * 60; i++) {
    rig.G.spawnT = rig.G.raidT = rig.G.hunt.t = 9999;
    q.safe = 0;
    q.hp = 100;
    // no hold, only blows: a hold would end the walk
    q.gcd = 1;
    q.yaw = Math.atan2(q.x - m.x, q.z - m.z);
    if (m.s === 'hunt') Object.assign(m, {goal: {x: q.x, z: q.z}, gt: 9});
    const a = Object.assign(rig.none(), drive(i, m, seen) || {});
    rig.pose((t += 16.7), 1 / 60);
    rig.tick(
     1 / 60,
     P.map((_, k) => (k ? rig.none() : a))
    );
    const h = m.b?.p[2].y - rig.ground(m.x, m.z);
    if (m.wu > 0) {
     if (seen.tell < 0) seen.tell = i;
     seen.up = Math.max(seen.up, h - base);
    } else if (seen.tell < 0) (head.push(h), (base = Math.max(...head.slice(-40))));
    if (q.hp < 99.5 && seen.blow < 0) seen.blow = i;
   }
   return seen;
  };
  const home = {x: q.x, z: q.z};
  let run0 = false;
  // it is only 0.6 m a second faster than somebody who walks backwards: from 9 m that takes 12 s, so it starts close by.
  // (From 9 m this was only ever red or green by what stood in the way behind the player: 1 of 3 red on a build that was fine)
  const back = meet(
    4.5,
    () => ({my: -1}),
    'runner',
    m => {
     m.x = q.x + f[0] * 4;
     m.z = q.z + f[1] * 4;
    }
   ),
   run = meet(4.5, (i, m) => {
    // turns round and runs when it is 5 m away
    if (Math.hypot(m.x - q.x, m.z - q.z) < 5) run0 = true;
    if (!run0) return {};
    q.yaw = Math.atan2(m.x - q.x, m.z - q.z);
    return {my: 1, run: true};
   });
  say('walking backwards does not save anybody', back.blow > 0, [back.tell, back.blow].join(' '));
  say('running in time does', run.blow < 0 || run.blow > 200, [run.tell, run.blow].join(' '));
  const cr = meet(5, () => ({}), 'crawler');
  say('a crawler rears up before it strikes', cr.tell > 0 && cr.up > 0.08, [cr.tell, cr.blow, cr.up.toFixed(2)].join(' '));
  // knocked down in the middle of it: the strike is off
  let left = -1;
  meet(3, (i, m) => {
   if (m.wu > 0.2 && m.s === 'hunt' && left < 0) {
    rig.knockM(m, 2, 2, 0);
    left = 0;
   } else if (left === 0 && m.s !== 'hunt') left = m.wu > 0 ? 9 : 1;
  });
  say('who is knocked down does not go on with the strike', left === 1, left);
  // the head of the one behind is aimed at, over a crawler: the crawler does not catch it
  rig.clearM();
  q.x = home.x;
  q.z = home.z;
  q.mv = q.rd = null;
  const c1 = rig.spawn('crawler', q.x + f[0] * 3, q.z + f[1] * 3, 0, 'hunt'),
   c2 = rig.spawn('runner', q.x + f[0] * 7, q.z + f[1] * 7, 0, 'hunt');
  for (const o of [c1, c2]) ((o.wait = 99), (o.hp = 400), rig.bindM(o));
  for (let i = 0; i < 30; i++) step();
  q.yaw = Math.atan2(-f[0], -f[1]);
  // (somebody who only stands there for long is taken away by the game)
  c1.s = c2.s = 'hunt';
  shoot('pistol', Math.atan2(c2.b.p[2].y - q.cam.position.y, 7));
  say('a bullet at a head goes over the crawler in front', c1.hp === 400 && c2.hp < 400, [c1.hp, c2.hp].map(Math.round).join(' '));
  return out;
 });
 for (const [n, ok, v] of r) {
  console.log((ok ? 'ok   ' : 'BAD  ') + n + '  ' + (v ?? ''));
  if (!ok) L.fail(n + ' ' + v);
 }
});
