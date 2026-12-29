// The beat of the night (beat.js, spooks.js, visit.js): quiet pieces, waves, and the one who follows you.
// What counts is measured from outside, by looking who is near, not by asking the beat. node test/beat.cjs [part ...]
const L = require('./lib.cjs');
const setup = () => {
 const {G, P, TR, M, RA} = rig;
 rig.OPT.intro = 0;
 document.getElementById('menu').hidden = true;
 window.T = 1000;
 window.go = (n, f, q) => {
  for (let i = 0; i < n; i++) {
   if (f?.(i) === 'stop') return i;
   rig.pose((T += 1000 / 60), 1 / 60);
   rig.tick(
    1 / 60,
    P.map((_, k) => (k ? rig.none() : q || rig.none()))
   );
  }
  return n;
 };
 window.clear = () => {
  for (const m of M)
   if (m.s !== 'off') {
    m.b?.show?.(false);
    if (m.b) m.b.by = null;
    m.b = null;
    m.s = 'off';
   }
  rig.clearRaiders();
 };
 window.sit = (st = 1, n = 1) => {
  rig.join(['km', 'p1', 'p2', 'p3'].slice(0, n));
  rig.start(st);
  P.filter(p => p.on).forEach((p, i) => Object.assign(p, {mode: 'seat', seat: i, hp: 100}));
  TR.on = TR.lights = true;
 };
 // on rails: along the middle of the road, v metres in a second
 window.rails = v => () => {
  const s = -TR.p.z,
   a = Math.atan2(-(rig.roadX(s + 3) - rig.roadX(s - 3)), 6);
  TR.p.x = rig.roadX(s);
  TR.yaw = a;
  TR.v.set(-Math.sin(a) * v, 0, -Math.cos(a) * v);
 };
 window.gas = Object.assign(rig.none(), {gas: 1});
 window.dist = m => Math.min(...P.filter(p => p.on).map(p => Math.hypot(p.x - m.x, p.z - m.z)));
 /** is anybody near who wants something? */
 window.foe = () =>
  M.some(m => m.b && ['hunt', 'grab', 'drag', 'ride'].includes(m.s) && !(m.dg?.under > 0.5) && dist(m) < 25) ||
  RA.some(r => r.b && r.hp > 0 && !['surrender', 'flee', 'idle', 'dead', 'off'].includes(r.s) && (!r.cs || r.cs.st === 'fight') && dist(r) < 45);
};
const PARTS = {
 // the headlights do what the scares ask of them (they never did: MISTAKES.md nr 13)
 lamps: () => {
  sit(1);
  const top = () => {
   let k = 0;
   rig.scene.traverse(o => {
    if (o.isSpotLight && o.visible) for (let q = o; q; q = q.parent) if (q === rig.TR.g) return void (k = Math.max(k, o.intensity));
   });
   return Math.round(k);
  };
  go(30);
  const on = top();
  rig.TR.flick = 2;
  go(20);
  const off = top();
  rig.TR.flick = 0;
  go(40);
  return {
   on,
   off,
   again: top(),
   bad: on < 100 ? 'no light at all' : off > on * 0.1 ? 'TR.flick does nothing' : top() < on * 0.8 && 'the light does not come back'
  };
 },
 // three metres a second through the forest with somebody who fights back: there are waves, and there is quiet between them
 quiet: () => {
  sit(1);
  // behind the camp of the loggers, which is a fight of its own
  rig.TR.p.z = -565;
  const line = [];
  let t = 0;
  for (let i = 0; i < 60 * 130; i++) {
   if (i % 6 === 0) line.push(foe() ? 'F' : '.');
   rails(3)();
   for (const p of rig.P) if (p.on) p.hp = 100;
   // one shot in a second and a half, at the nearest one
   if (i % 90 === 0) {
    const m = rig.M.filter(m => m.b && m.s === 'hunt' && dist(m) < 22).sort((a, b) => dist(a) - dist(b))[0];
    if (m) rig.hurtM(m, 60, 0, 1, false);
   }
   go(1);
   if (-rig.TR.p.z > 870) break;
   t = i / 60;
  }
  const s = line.join(''),
   q = [...s.matchAll(/\.{180,}/g)].map(m => m[0].length / 10),
   f = [...s.matchAll(/F(?:[^F]{0,49}F)*/g)].map(m => m[0].length / 10);
  return {
   t,
   quiet: q,
   fights: f,
   near: s.replace(/[^F]/g, '').length / s.length,
   bad: Math.max(0, ...q) < 25 ? 'no quiet of 25 s' : !f.length ? 'nobody ever came' : Math.max(...q) > 100 && 'far too quiet'
  };
 },
 // whoever stands about: in the quiet a passing truck gets a look, in a fight it gets company
 hush: () => {
  sit(1);
  clear();
  const {G, TR} = rig,
   out = {};
  for (const ph of ['rest', 'wave']) {
   let woke = 0,
    head = 0;
   for (let k = 0; k < 4; k++) {
    const s = -TR.p.z + 14,
     m = rig.spawn('runner', rig.roadX(s) + 7, -s, 0, 'idle');
    go(150, () => {
     Object.assign(G.beat, {ph, t: 30, len: 30, w: 'own', sp: -1, hot: 0});
     rails(5)();
     head = Math.max(head, m.stare || 0);
    });
    if (m.s === 'hunt' || m.s === 'grab') woke++;
    clear();
   }
   out[ph] = {woke, head};
  }
  return {...out, bad: out.rest.woke ? 'woken in the quiet' : out.rest.head < 0.5 ? 'does not look' : out.wave.woke < 2 && 'sleeps through a fight'};
 },
 // he can be shot. Twice he gets up again when nobody looks, the third time he stays down
 again: () => {
  sit(1);
  clear();
  const {G, TR, M} = rig,
   F = G.fol,
   out = [];
  G.beat.on = false;
  for (let k = 0; k < 4; k++) {
   F.next = 0;
   go(30, rails(8), gas);
   const got = rig.spook(rig.live(), 'watch'),
    m = F.m;
   if (k === 3) {
    out.push(!m && got ? 'somebody else' : 'he again');
    break;
   }
   if (!m) return {out, bad: `time ${k + 1}: he is not there (${got})`};
   go(20);
   const hp = m.hp;
   rig.hurtM(m, 30, 0, 1, false);
   const s1 = m.s;
   go(20);
   rig.hurtM(m, 400, 0, 1, true);
   go(30);
   const dead = m.s;
   // far away, and nobody looks
   TR.p.z -= 60;
   for (const p of rig.live()) p.yaw = p.wyaw = Math.PI;
   go(60 * 5);
   out.push([Math.round(hp), s1, dead, m.s, F.n]);
   if (s1 !== 'hunt') return {out, bad: 'a shot does not wake him'};
   if (dead !== 'dead' && dead !== 'rag') return {out, bad: 'he cannot be killed'};
   if (k < 2 && m.s !== 'off') return {out, bad: 'he still lies there'};
   if (F.n !== k + 1) return {out, bad: 'nobody counts'};
   clear();
   go(5);
  }
  return {out, bad: out[3] !== 'somebody else' && 'he does not stay down'};
 },
 // both hands on the glass, and off with him when you drive
 glass: () => {
  sit(1);
  clear();
  const {G, TR, P} = rig;
  G.beat.on = false;
  const got = rig.spook(rig.live(), 'glass');
  let on = -1,
   sc = 0;
  go(60 * 9, i => {
   if (G.fol.m?.onto && on < 0) on = i / 60;
   sc = Math.max(sc, P[0].sc || 0);
   if (on >= 0 && i / 60 > on + 1) return 'stop';
  });
  const m = G.fol.m,
   up = m && {onto: !!m.onto, s: m.s, at: TR.toLocal(new rig.V.Vector3(m.x, 0, m.z), new rig.V.Vector3()).z};
  go(90, rails(8), gas);
  const after = m && {onto: !!m.onto, s: m.s};
  // and with the scares switched off: neither this one nor the dead lights
  clear();
  go(60);
  rig.G.opt.scare = 0;
  G.fol.next = 0;
  const no = [rig.spook(rig.live(), 'glass'), rig.spook(rig.live(), 'lights')];
  rig.G.opt.scare = 1;
  return {
   got,
   on,
   sc,
   up,
   after,
   no,
   bad:
    !got || on < 0
     ? 'he never gets up there'
     : sc < 0.9
       ? 'nobody is frightened'
       : after.onto
         ? 'he stays on'
         : (no[0] || no[1]) && 'comes although it is switched off'
  };
 },
 // the yard: bangs at the gate within 40 seconds, nobody gets in, and he stands outside when it opens
 yard: () => {
  rig.OPT.build = 0;
  rig.join(['km']);
  rig.trip(0);
  const {G, P, TR, M} = rig,
   V = G.visit;
  if (!G.yard || !V) return {bad: 'no yard, or nobody at the gate'};
  let bang = 0,
   push = 0,
   inn = 0,
   t = 0;
  go(60 * 44, () => {
   t += 1 / 60;
   push = Math.max(push, Math.abs(V.z));
   if (!bang && push > 0.02) bang = t;
   inn = Math.max(inn, M.filter(m => m.b && m.s !== 'off' && m.z > rig.World.YZ + 0.5).length);
  });
  Object.assign(P[0], {mode: 'seat', seat: 0, lock: false});
  TR.on = TR.lights = true;
  const gas = Object.assign(rig.none(), {gas: 1});
  let open = 0,
   him = null,
   first = 0;
  go(
   60 * 26,
   i => {
    P[0].hp = 100;
    if (!open && G.yard?.open) open = i / 60;
    if (open && !him && G.fol.m?.b) him = {after: i / 60 - open, e: Math.round(dist(G.fol.m)), s: G.fol.m.s};
    if (open && !first && foe()) ((first = i / 60 - open), 1);
    if (first && him) return 'stop';
   },
   gas
  );
  return {
   bang,
   push,
   inn,
   open,
   him,
   first,
   bad:
    !bang || bang > 40
     ? 'no bang at the gate'
     : inn
       ? 'somebody got in'
       : !open
         ? 'the gate stays shut'
         : !him
           ? 'nobody in the headlights'
           : (!first || first > 15) && 'the first one comes too late'
  };
 },
 // other tests hold the clocks by hand: then the beat keeps out of it
 held: () => {
  sit(1);
  clear();
  const {G} = rig,
   out = {};
  for (const k of ['spawnT', 'raidT', 'hunt', 'chase']) {
   k === 'hunt' || k === 'chase' ? (G[k].t = 9999) : (G[k] = 9999);
   out[k] = [G.beat.held(), G.beat.may('road'), G.beat.may('hunt')];
   k === 'hunt' || k === 'chase' ? (G[k].t = 20) : (G[k] = 20);
  }
  out.free = G.beat.held();
  return {out, bad: out.free ? 'always held' : Object.values(out).some(q => q !== false && q.includes(false)) && 'not held'};
 }
};
L.run(async b => {
 L.build();
 const want = process.argv.slice(2),
  todo = Object.keys(PARTS).filter(k => !want.length || want.includes(k));
 await Promise.all(
  [0, 1].map(async () => {
   while (todo.length) {
    const k = todo.shift(),
     p = await L.page(b, 160, 100, 5),
     t = Date.now();
    await p.evaluate(setup);
    const r = await p.evaluate(PARTS[k]).catch(e => ({bad: String(e.message).slice(0, 300)}));
    console.log(
     `${r.bad ? 'BAD ' : 'ok  '} ${k} (${((Date.now() - t) / 1000).toFixed(0)} s)`,
     JSON.stringify(r, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))
    );
    if (r.bad) L.fail(`${k}: ${r.bad}`);
    await p.close();
   }
  })
 );
});
