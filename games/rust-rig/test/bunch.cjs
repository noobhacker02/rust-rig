// Enemies are not unlimited (src/bunch.js): every place has its own number. Clear it and it stays clear while somebody is near.
// Nobody is made out of nothing, nobody gets lost, and it is still not empty. node test/bunch.cjs [ship back crate again stay drive men list]
const L = require('./lib.cjs'),
 fs = require('fs'),
 path = require('path'),
 // how long the bot drives in each area, and only in this one: AREA=3 SEC=300 node test/bunch.cjs drive
 SEC = +process.env.SEC || 80;
const setup = () => {
 const {G, P, M, TR, RA} = rig;
 rig.OPT.intro = 0;
 window.D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
 window.on = () => P.filter(p => p.on);
 window.near = m => Math.min(...on().map(p => D(p, m)));
 window.none4 = () => P.map(() => rig.none());
 /** everybody stands at x, s and nothing hurts them */
 window.stand = (x, s) => {
  if (D(TR.p, {x: x + 6, z: -s}) > 4) rig.resetTruck(s, {keep: true, at: {x: x + 6, z: -s, yaw: 0}});
  on().forEach((p, i) =>
   Object.assign(p, {
    mode: 'foot',
    seat: -1,
    car: null,
    x: x + i,
    z: -s - i,
    y: undefined,
    vx: 0,
    vz: 0,
    hp: 100,
    safe: 3,
    bite: 0,
    gr: null,
    dr: null,
    mv: null
   })
  );
  TR.fuel = 40;
 };
 /** every infected who is not only a trick of the light or the one who follows you */
 window.real = m => m.s !== 'spook' && m.s !== 'dash' && !m.fol && !m.blk && m.play !== 2;
 window.kill = m => {
  if (m.b && m.s !== 'dead') rig.hurtM(m, 9999, 0, 1, true);
  // (in its sleep, far from everybody, it has no body that could fall over)
  if (m.s !== 'dead' && m.s !== 'off') ((m.hp = 0), (m.s = 'dead'));
 };
 window.SHIP = rig.World.SHIP;
 window.shipB = () => G.bunch?.all.find(b => /ship/.test(b.name));
};
const PARTS = {
 // everybody at the ship and around it is dead, somebody stays there for five minutes: nobody new. Before, they came for ever
 ship: ([n, sec]) => {
  const {G, M} = rig;
  rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
  rig.start(0);
  const x = SHIP.x + 22,
   said = [];
  let tick = 0;
  const go = (sec, f) => {
   for (let i = 0; i < sec * 60; i++, tick++) {
    stand(x, SHIP.s - 22);
    f?.();
    rig.tick(1 / 60, none4());
    if (G.msgT > 0 && /Nobody left/.test(G.msg) && said.at(-1) !== G.msg) said.push(G.msg);
   }
  };
  go(1);
  const slept = M.filter(m => real(m) && D(m, {x: SHIP.x, z: -SHIP.s}) < 50).length;
  // those who stand there, and those who would have come (as if they had come and fallen too)
  const B = G.bunch;
  for (const m of [...M]) if (real(m) && near(m) < 230) kill(m);
  if (B) {
   for (const b of B.all) if (b !== shipB() && b.home && Math.hypot(b.x - x, b.z + SHIP.s) < 230) ((b.dead += b.home), (b.home = 0));
   // the last ones of the ship really come
   const b = shipB();
   for (const q of B.take(b.home, {x, z: -SHIP.s + 22})) rig.spawn('runner', q.x, q.z, 0, 'hunt', {bunch: q.bunch, gt: 20});
   if (b.home) ((b.dead += b.home), (b.home = 0));
  }
  go(5, () => {
   for (const m of M) if (real(m) && m.s === 'hunt') kill(m);
  });
  const known = new Set(M),
   fresh = [];
  G.beat.on = true;
  go(sec, () => {
   if (tick % 15) return;
   // they are asked for again and again: a hunt, one more, the one under the truck
   if (tick % 600 === 0) ((G.spawnT = Math.min(G.spawnT, 0)), G.hunt.ph === 'calm' && (G.hunt.t = 0));
   for (const m of M)
    if (!known.has(m)) {
     known.add(m);
     if (real(m) && m.s !== 'off') fresh.push([Math.round(tick / 60), m.t, Math.round(near(m)), m.s]);
    }
  });
  const sum = B?.sum();
  return {
   slept,
   new: fresh.length,
   said,
   sum,
   list: fresh.slice(0, 8).join(' | '),
   bad:
    (fresh.length && `${fresh.length} new ones in ${sec / 60} minutes`) ||
    (slept < 9 && 'only ' + slept + ' at the ship') ||
    (slept > 12 && 'more at the ship than there are bodies for') ||
    (said.length !== 1 && 'said: ' + JSON.stringify(said)) ||
    (sum.full + sum.back !== sum.dead + sum.home + sum.out && 'the account is wrong')
  };
 },
 // ---- the next three were found by the breaker (30 Dec)
 // a supply crate is broken open. In the wood and in the snow only infected hear it, and never more raiders come than the area still has
 crate: () => {
  const {G, M, P, TR, RA, DROP} = rig,
   out = {};
  let bad = '';
  for (const [k, dead, what] of [
   [1, 0, 'wood'],
   [2, 0, 'snow'],
   [0, 1, 'desert without raiders']
  ]) {
   rig.join(['p0', 'p1', 'p2', 'p3']);
   rig.start(k);
   rig.tick(1 / 60, none4());
   const s = -TR.p.z + 40,
    x = rig.roadX(s) + 9,
    p = P[0];
   if (dead && G.bunch) {
    const g = G.bunch.band(-s);
    g.dead += g.home;
    g.home = 0;
   }
   on().forEach((p, i) => Object.assign(p, {mode: 'foot', seat: -1, car: null, x: x + 1.2 + i, z: -s, y: undefined, carry: null, safe: 9}));
   Object.assign(DROP, {s: 'down', x, z: -s, y: rig.ground(x, -s), h: 0, t: 9, heard: 1, a: k, cl: 1});
   p.yaw = p.wyaw = Math.atan2(p.x - x, p.z + s);
   const a = new Set(M),
    b = new Set(RA),
    job = G.dropHere(p);
   job?.do();
   const inf = M.filter(m => !a.has(m)).length,
    men = RA.filter(r => !b.has(r)).length;
   out[what] = `${inf} infected, ${men} raiders`;
   if (!job) bad ||= what + ': the crate cannot be opened';
   else if (men) bad ||= `${what}: ${men} raiders come out of nothing`;
   else if (k && !inf) bad ||= what + ': nobody hears it';
  }
  return {...out, bad};
 },
 // a place is cleared, its neighbours live. They come, lose you there, and it is empty all the same: they go home
 again: ([sec]) => {
  const {G, M} = rig;
  rig.join(['p0', 'p1']);
  rig.start(0);
  const b = G.bunch.all.find(b => /petrol/.test(b.name)),
   seen = new Map();
  let most = 0,
   came = 0,
   when = 0;
  const go = (sec, at) => {
   for (let i = 0; i < sec * 60; i++) {
    const s = at(i / 60);
    stand(rig.roadX(s) + (b.x - rig.roadX(-b.z)), s);
    on().forEach(p => (p.yaw += 0.012));
    // whoever gets near is shot after two seconds, some are only lost
    for (const m of M)
     if (m.s === 'hunt' && near(m) < 26) {
      if (!seen.has(m)) (seen.set(m, 0), came++);
      seen.set(m, seen.get(m) + 1 / 60);
      if (seen.get(m) > 2) kill(m);
     }
    rig.tick(1 / 60, none4());
    const n = G.bunch.left(b);
    if (when && n > most) most = n;
   }
  };
  go(0.1, () => -b.z);
  for (const m of [...M]) if (m.bunch === b) kill(m);
  ((b.dead += b.home), (b.home = 0));
  go(6, () => -b.z);
  when = 1;
  const told = b.told;
  go(sec, () => -b.z);
  go(35, t => -b.z + Math.min(175, t * 10));
  return {
   told,
   came,
   'there again at most': most,
   bad: (!told && 'it does not become clear') || (most && most + ' stand in a place that was cleared, somebody was near all the time')
  };
 },
 // everybody around is dead, one player stays: nobody can come, and it is still not over. Signs, far cries, somebody who walks round you
 stay: ([sec]) => {
  const {G, M, P, S} = rig;
  rig.join(['p0']);
  rig.start(0);
  const x = SHIP.x + 22,
   s = SHIP.s - 22;
  stand(x, s);
  rig.tick(1 / 60, none4());
  for (const m of [...M]) if (near(m) < 230) kill(m);
  for (const b of G.bunch?.all || []) if (Math.hypot(b.x - x, b.z + s) < 230) ((b.dead += b.home), (b.home = 0));
  let t = 0;
  const L = [],
   old = {};
  // (steps of the others and of oneself are no fright)
  for (const k of ['omen', 'scream', 'stray', 'radio', 'growl', 'jump'])
   if (S[k]) {
    old[k] = S[k];
    S[k] = (...a) => (L.push([Math.round(t), k]), old[k].apply(S, a));
   }
  for (let i = 0; i < sec * 60; i++) {
   t = i / 60;
   stand(x, s);
   P[0].yaw += 0.004;
   P[0].wyaw = P[0].yaw;
   rig.tick(1 / 60, none4());
  }
  Object.assign(S, old);
  const at = [...new Set(L.map(l => l[0]))].filter((a, i, A) => !i || a - A[i - 1] > 8),
   gap = Math.max(...[0, ...at, sec].map((a, i, A) => (i ? a - A[i - 1] : 0)));
  return {
   frights: at.length,
   'longest without': gap,
   list: at.map(a => a + ' ' + L.find(l => l[0] === a)[1]).join(', '),
   bad: (gap > 110 && `${gap} s without anything at all`) || (at.length < sec / 75 && `only ${at.length} frights in ${sec} s`)
  };
 },
 // away for more than four minutes: some are back, six of ten at most, nobody near or in sight. And all of them when night falls again
 back: () => {
  const {G, M} = rig,
   B = G.bunch;
  if (!B) return {bad: 'there are no bunches'};
  rig.join(['p0', 'p1']);
  rig.start(0);
  const b = shipB(),
   at = {x: SHIP.x, z: -SHIP.s},
   out = {};
  let close = 1e9,
   seen = 0;
  const known = new Set(M);
  /** quick: only the places live on, half a second at a time. The rest of the game stands still */
  const go = (sec, x, s, quick) => {
   for (let i = 0; i < sec * (quick ? 2 : 60); i++) {
    stand(x, s);
    if (quick) (B.step(0.5), rig.setClock(G.clock.t + 0.5 / 60));
    else rig.tick(1 / 60, none4());
    for (const m of M)
     if (!known.has(m)) {
      known.add(m);
      if (m.bunch === b && m.s === 'idle') {
       close = Math.min(close, near(m));
       if (
        on().some(
         p =>
          near(m) < 200 &&
          Math.abs(Math.atan2(Math.sin(Math.atan2(p.x - m.x, p.z - m.z) - p.wyaw), Math.cos(Math.atan2(p.x - m.x, p.z - m.z) - p.wyaw))) < 0.9 &&
          rig.G.clock.light > 0.2 &&
          rig.los(p.x, p.z, m.x, m.z)
        )
       )
        seen++;
      }
     }
   }
  };
  go(0.1, SHIP.x + 30, SHIP.s);
  for (const m of M) if (m.bunch === b) kill(m);
  ((b.dead += b.home), (b.home = 0));
  go(0.5, SHIP.x + 30, SHIP.s);
  out.empty = B.left(b);
  // 250 m away for five minutes is not far enough
  go(300, 40, SHIP.s, 1);
  out.near = B.left(b);
  // three and a half minutes further away is not long enough
  go(210, 0, -390, 1);
  out.short = B.left(b);
  go(110, 0, -390, 1);
  out.some = B.left(b);
  go(700, 0, -390, 1);
  out.most = B.left(b);
  out.full = b.full;
  // on the way back they lie there before anybody is near
  go(3, SHIP.x + 175, SHIP.s);
  go(9, SHIP.x + 175, SHIP.s);
  out.stand = M.filter(m => m.bunch === b && m.s !== 'dead' && m.s !== 'off').length;
  go(3, SHIP.x + 100, SHIP.s);
  const n0 = M.filter(m => m.bunch === b).length;
  go(10, SHIP.x + 100, SHIP.s);
  out.later = M.filter(m => m.bunch === b && m.s === 'idle').length - n0;
  // the next nightfall, far away from everybody
  go(245, 0, -390, 1);
  rig.setClock(35.9);
  go(12, 0, -390);
  out.night = B.left(b);
  out.close = Math.round(close);
  out.seen = seen;
  const s = B.sum();
  out.sum = s;
  out.bad =
   (out.empty && 'not empty') ||
   (out.near && 'they come back while somebody is near') ||
   (out.short && 'they come back too soon') ||
   (!out.some && 'nobody comes back') ||
   (out.most > 0.6 * b.full && 'more than six of ten') ||
   (out.most < 0.5 * b.full && 'too few come back') ||
   (!out.stand && 'nobody stands there again') ||
   (close < 119 && 'one stood up ' + out.close + ' m from somebody') ||
   (seen && 'one stood up in plain sight') ||
   (out.later > 0 && 'one more with somebody near') ||
   (out.night < b.full && 'not all of them after nightfall') ||
   (s.full + s.back !== s.dead + s.home + s.out && 'the account is wrong');
  return out;
 },
 // raiders do not grow back: an area that has lost all of them sends nobody, the whole night. New ones come with the morning, in cars and from far away
 men: () => {
  const {G, RA} = rig,
   B = G.bunch;
  if (!B) return {bad: 'there are no bunches'};
  rig.join(['p0', 'p1']);
  rig.start(0);
  const s = 60,
   x = rig.roadX(s),
   g = B.band(-s),
   out = {number: g.fresh};
  const until = t => {
   while (G.clock.t < t) (stand(x, s), B.step(0.5), rig.setClock(G.clock.t + 0.5 / 60));
  };
  rig.setClock(9);
  until(9.1);
  ((g.dead += g.home), (g.home = 0));
  out.none = rig.raidCars(2);
  out.told = G.raidFits();
  until(17.9);
  out.night = g.home;
  until(18.1);
  out.morning = g.home;
  out.next = Math.round(G.raidT);
  const known = new Set(RA);
  out.cars = rig.raidCars(2);
  const L = RA.filter(r => !known.has(r));
  out.come = L.length;
  out.from = Math.round(Math.min(...L.map(near)));
  out.left = g.home;
  const m = (out.sum = B.sum().men);
  out.bad =
   (out.none && 'a raid came and nobody was left') ||
   (out.told && 'a raid is announced and nobody is left') ||
   (out.night && 'they grow back at night') ||
   (out.morning < g.fresh && 'no new ones in the morning') ||
   (out.next > 25 && 'the first of them come late') ||
   (!(out.cars && L.length && L.every(r => r.car)) && 'they do not come in cars') ||
   (out.from < 55 && 'they start ' + out.from + ' m away') ||
   (out.left !== out.morning - out.come && 'whoever comes is not off the number') ||
   (m.full + m.back !== m.dead + m.home + m.out && 'the account is wrong');
  return out;
 },
 // the bot drives for minutes through each area. The account is looked at in every step, and everybody who is sent has to move
 drive: ([n, st, sec]) => {
  const {G, M, TR, RA} = rig,
   tk = rig.tick,
   met = new Set(),
   sent = new Map(),
   known = new Set();
  const stood = [];
  let wrong = '',
   f = 0,
   moved = 0,
   first = true,
   spread = 0;
  rig.tick = (...q) => {
   const r = tk(...q);
   if (first) {
    first = false;
    for (const m of M) known.add(m);
    for (const o of RA) known.add(o);
   }
   const B = G.bunch;
   if (B && !wrong) {
    const s = B.sum(),
     m = s.men;
    if (s.full + s.back !== s.dead + s.home + s.out) wrong = `after ${(f / 60).toFixed(1)} s: ` + JSON.stringify(s);
    else if (s.wild) wrong = `after ${(f / 60).toFixed(1)} s one came without a number`;
    else if (m.full + m.back !== m.dead + m.home + m.out) wrong = `raiders after ${(f / 60).toFixed(1)} s: ` + JSON.stringify(m);
   }
   if (f++ % 6) return r;
   const L = on().filter(p => p.mode !== 'dead');
   if (!L.length) return r;
   for (const m of M) {
    const e = near(m);
    if (!known.has(m)) {
     known.add(m);
     if (real(m) && (m.s === 'hunt' || m.s === 'hold')) (sent.set(m, {t: G.t, t0: G.t, x: m.x, z: m.z}), (spread = Math.max(spread, e)));
    }
    if (m.b && e < 25 && ['hunt', 'grab', 'drag'].includes(m.s) && !(m.dg?.under > 0.5)) met.add(m);
   }
   for (const o of RA) if (o.b && o.hp > 0 && near(o) < 45 && !['surrender', 'flee', 'idle', 'dead', 'off'].includes(o.s)) met.add(o);
   for (const [m, o] of sent)
    // (from the first sign to the attack it takes them eleven seconds, they are meant to stand until then. Not longer)
    if (m.s === 'hold' && G.t - o.t0 < 14) Object.assign(o, {t: G.t, x: m.x, z: m.z});
    else if (G.t - o.t > 3) {
     sent.delete(m);
     // whoever was left behind by the truck does not count
     if (!M.includes(m) || near(m) > 60 || m.s === 'off') continue;
     if (Math.hypot(m.x - o.x, m.z - o.z) < 0.5 && !(m.wait > 0) && m.s !== 'grab')
      stood.push(`${m.t} ${m.s}, ${near(m).toFixed(0)} m away, ${m.b ? '' : 'no '}body`);
     else moved++;
    }
   return r;
  };
  const o = bot(n, st, sec);
  rig.tick = tk;
  const T = f / 60,
   s = G.bunch?.sum();
  return {
   sec: Math.round(T),
   to: o.s,
   met: met.size,
   'met in a minute': +((met.size / T) * 60).toFixed(1),
   'sent and moved': moved,
   'sent and stood': stood.length,
   stood: stood.join(' | '),
   'began at most': Math.round(spread),
   sum: s,
   bad:
    (!G.bunch && 'there are no bunches') ||
    wrong ||
    // (one can stand behind a wall or a wreck)
    (stood.length > 1 && stood.length > (stood.length + moved) * 0.1 && stood.length + ' of those who were sent never moved') ||
    ((met.size / T) * 60 < 0.8 && 'hardly anybody is there')
  };
 }
};
// ---- every line that makes an enemy says whose number that is, or why he has none
const WHY = {
 'monsters.js s.t, s.x, s.z': 'the road is filled at the start: each belongs to the place he stands in (B.fill)',
 'places.js': 'only a list for the start (SPAWN)',
 'raiders.js p.x, p.z': 'the people of a camp, there from the start',
 'raiders.js x, z, {\n    car: c': 'a raid: as many as the area still has (band)',
 "raiders.js x, z, {s: 'sneak'": 'a thief: one of the area (band)',
 'raiders.js x, z, {s: ': 'a raid on foot: only without cars',
 "chase.js x, z, {s: 'hunt'": 'runs beside the truck: one of the area (band)',
 "drop.js q.x, q.z, {s: 'hunt'": 'at the crate: one of the area (band)'
};
function list() {
 const dir = path.join(__dirname, '..', 'src'),
  bad = [],
  all = [];
 for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
  const t = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const m of t.matchAll(/(?<![\w])(\w+\.)?(spawn|spawnRaider)\(/g)) {
   const line = t.lastIndexOf('\n', m.index) + 1,
    head = t.slice(line, m.index);
   if (/function\s*$|\/\/|\*/.test(head)) continue;
   let i = m.index + m[0].length,
    k = 1;
   for (; k && i < t.length; i++) k += t[i] === '(' ? 1 : t[i] === ')' ? -1 : 0;
   const arg = t.slice(m.index + m[0].length, i - 1),
    // (places.js has a method of that name, `spawn(t, x, z, yaw = 0) {`)
    def = /yaw = 0/.test(arg),
    own = /\bbunch: ([\w.]+)/.exec(arg)?.[1],
    out = [...arg.matchAll(/\bout: '([^']+)'/g)].map(q => q[1]).join(' / '),
    why = Object.entries(WHY).find(([w]) => (w.includes(' ') ? w.startsWith(f + ' ') && arg.startsWith(w.slice(f.length + 1)) : w === f))?.[1];
   if (def) continue;
   const no = t.slice(0, m.index).split('\n').length,
    say = [own && 'from ' + own, out && 'outside: ' + out].filter(Boolean).join(', or ') || why;
   if (f !== 'places.js') all.push(`${f}:${no} ${say || '???'}`);
   if (!say) bad.push(`${f}:${no} sends somebody and does not say whose number that is: ${m[0]}${arg.slice(0, 60)}`);
  }
 }
 return {all, bad};
}
L.run(async b => {
 L.build();
 const want = process.argv.slice(2),
  does = k => !want.length || want.includes(k);
 if (does('list')) {
  const r = list();
  console.log('who sends whom:\n  ' + r.all.join('\n  '));
  for (const t of r.bad) L.fail(t);
  if (r.all.length < 15) L.fail('the list is too short: does it still find them?');
 }
 // one page for all parts: every one of them starts a new trip anyway, and loading takes longer than most of them
 let p = null;
 const one = async (k, a, name = k) => {
  if (!does(k)) return;
  if (!p) {
   p = await L.page(b, 120, 80, 5);
   await p.evaluate(fs.readFileSync(__dirname + '/bot.js', 'utf8'));
   await p.evaluate(setup);
  }
  const t = Date.now(),
   {bad, ...r} = await p.evaluate(PARTS[k], a);
  console.log(`${bad ? 'x' : 'ok'} ${name} (${((Date.now() - t) / 1000).toFixed(0)} s) ${JSON.stringify(r)}`);
  if (bad) L.fail(name + ': ' + bad);
 };
 await one('ship', [1, 300], 'ship, one player');
 await one('ship', [4, 120], 'ship, four players');
 await one('back');
 await one('crate');
 await one('again', [120]);
 await one('stay', [300]);
 for (const a of [
  [1, 0, SEC],
  [4, 1, SEC],
  [1, 2, SEC],
  [4, 3, SEC]
 ])
  if (!process.env.AREA || +process.env.AREA === a[1]) await one('drive', a, `drive, ${a[0]} player${a[0] > 1 ? 's' : ''}, area ${a[1]}`);
 await one('men', null, 'raiders');
});
