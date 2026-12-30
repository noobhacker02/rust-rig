// Day and night (src/clock.js): one round of 36 minutes, one light that is moon and sun, who is out when, lamps off by day,
// the start zone and the hour one chooses in the menu. NB=1 takes the build that is there.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 320, 180, 5);
 const T = t => t.toFixed(2),
  check = (ok, t) => (ok ? console.log('ok   ' + t) : L.fail(t));
 // ---- the clock alone
 const c = await p.evaluate(() => {
  const o = {both: 0, jump: 0, turn: 0, under: 0, day: 0, night: 0, first: 0};
  let l = null;
  for (let t = 0; t <= 36.02; t += 1 / 60) {
   rig.setClock(t);
   const k = {...rig.CLOCK, dir: [...rig.CLOCK.dir]};
   if (k.sun > 0 && k.moon > 0) o.both++;
   if (k.dir[1] <= 0) o.under++;
   if (k.sun > 0 && !o.first) o.first = t;
   if (k.light > 0.9) o.day += 1 / 60;
   if (k.light === 0) o.night += 1 / 60;
   if (l) {
    o.jump = Math.max(o.jump, Math.abs(k.light - l.light), Math.abs(k.sun - l.sun), Math.abs(k.moon - l.moon));
    // the light may only change its place while it is out
    const a = Math.acos(Math.min(1, k.dir.reduce((s, v, i) => s + v * l.dir[i], 0) / Math.hypot(...k.dir) / Math.hypot(...l.dir))) * 57.3;
    if (Math.max(k.sun, k.moon) > 0.01 && Math.max(l.sun, l.moon) > 0.01) o.turn = Math.max(o.turn, a);
   }
   l = k;
  }
  rig.setClock(9);
  const n = rig.CLOCK;
  o.nine = [n.light, n.sun, n.moon, n.dir.join()];
  return o;
 });
 console.log('clock', JSON.stringify(c));
 check(c.both === 0 && c.under === 0, 'moon and sun are never there at once, and the light never comes from below');
 check(c.jump < 0.03 && c.turn < 1, `no jump in the light from one second to the next (${T(c.jump)}, ${T(c.turn)} degrees)`);
 check(c.day > 10 && c.night > 17 && c.night < 19, `half of the round is night (${T(c.night)} min), the day is ${T(c.day)} min`);
 check(c.nine.join() === '0,0,1,35,42,-52', 'nine minutes before the morning everything is as it was when there was only night');
 // ---- on the road
 const r = await p.evaluate(() => {
  const {P, G, TR, World: W} = rig,
   q = () => P[0],
   none = () => P.map(() => rig.none()),
   quiet = () => {
    G.spawnT = G.raidT = 9999;
    G.hunt.t = 9999;
    q().hp = 100;
   },
   foot = s =>
    Object.assign(q(), {
     mode: 'foot',
     seat: -1,
     car: null,
     x: W.roadX(s) + 4,
     z: -s,
     y: undefined,
     yaw: W.roadYaw(s),
     wyaw: W.roadYaw(s),
     pitch: 0,
     vx: 0,
     vz: 0
    }),
   k = document.createElement('canvas'),
   bright = () => {
    for (let i = 0; i < 5; i++) rig.render(5000 + i * 400, 0.4);
    k.width = 64;
    k.height = 36;
    const g = k.getContext('2d', {willReadFrequently: true});
    g.drawImage(document.querySelector('canvas'), 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return s / (d.length / 4);
   },
   o = {pic: {}, see: {}, lamps: {}, raid: {}};
  rig.OPT.intro = 0;
  rig.OPT.build = 1;
  rig.join(['p0']);
  rig.trip(0);
  // the clock stands still in the yard
  const t0 = rig.CLOCK.t;
  for (let i = 0; i < 120; i++) rig.tick(1 / 60, none());
  o.yard = [!!G.yard, rig.CLOCK.t - t0];
  rig.start(0);
  const t1 = rig.CLOCK.t;
  for (let i = 0; i < 300; i++) (quiet(), rig.tick(1 / 60, none()));
  o.road = [!!G.yard, (rig.CLOCK.t - t1) * 60, t1];
  foot(-60);
  for (const m of [9, 18.9, 19.8, 21, 26, 33.5, 35.4]) {
   rig.setClock(m);
   for (let i = 0; i < 20; i++) (quiet(), rig.tick(1 / 60, none()));
   o.pic[m] = +bright().toFixed(1);
   o.lamps[m] = rig.LAMPS.filter(l => l.mesh && l.on !== false).length;
  }
  // a raider 26 m away, nobody carries a lamp
  for (const m of [9, 26]) {
   rig.setClock(m);
   rig.clearRaiders();
   foot(-60);
   q().lamp = false;
   const x = q().x,
    ra = rig.spawnRaider(x, 60 - 26, {s: 'idle', gun: 'rifle', yaw: Math.PI});
   let t = 0;
   for (; t < 240 && ra.s === 'idle'; t++) (quiet(), rig.setClock(m), rig.tick(1 / 60, none()));
   o.see[m] = [ra.s, t];
  }
  rig.clearRaiders();
  // how fast the next raid comes nearer
  for (const m of [9, 21, 28]) {
   rig.setClock(m);
   G.raidT = 500;
   for (let i = 0; i < 60; i++) (rig.setClock(m), (G.spawnT = G.hunt.t = 9999), rig.tick(1 / 60, none()));
   o.raid[m] = [+(500 - G.raidT).toFixed(3), +rig.CLOCK.dead.toFixed(2)];
  }
  return o;
 });
 console.log('road', JSON.stringify(r));
 check(r.yard[0] && r.yard[1] === 0, 'in the safe yard the clock stands still');
 check(!r.road[0] && Math.abs(r.road[1] - 5) < 0.1 && Math.abs(r.road[2] - 9) < 0.01, `out on the road it runs (${T(r.road[1])} s in 5 s)`);
 check(
  r.pic[9] < 50 && r.pic[26] > 90 && r.pic[19.8] > r.pic[18.9] && r.pic[21] > r.pic[19.8] && r.pic[35.4] < 60,
  'dark at night, bright by day, in between in between'
 );
 check(r.lamps[9] > 5 && r.lamps[26] === 0 && r.lamps[35.4] > 5, 'the lamps of the places burn at night only');
 check(r.see[9][0] === 'idle' && r.see[26][0] !== 'idle', 'by day a raider sees you 26 m away without a lamp, at night he does not');
 check(r.raid[21][0] > r.raid[9][0] * 2 && r.raid[28][0] > r.raid[9][0], 'the next raid comes soonest in the morning');
 check(r.raid[9][1] > 1 && r.raid[28][1] < 0.5, 'more infected at night, less than half of them by day');
 // ---- the menu
 const m = await p.evaluate(() => {
  const $ = i => document.getElementById(i),
   o = {off: [...$('stage').children].filter(b => b.disabled).length, zones: {}};
  rig.menu?.();
  $('time').children[2].click();
  o.sum = $('sum').textContent;
  rig.start(0);
  o.t = rig.CLOCK.t;
  o.light = rig.CLOCK.light;
  for (let i = 0; i < 14; i++) {
   rig.start(4);
   o.zones[rig.G.stage] = 1;
  }
  $('time').children[0].click();
  return o;
 });
 console.log('menu', JSON.stringify(m));
 check(m.off === 0, 'every zone can be the start');
 check(m.t === 22 && m.light === 1 && /day/.test(m.sum), 'who chooses the day starts by day');
 check(Object.keys(m.zones).length > 1 && Object.keys(m.zones).every(k => k < 4), 'Random takes one of the four: ' + Object.keys(m.zones));
 await p.close();
});
