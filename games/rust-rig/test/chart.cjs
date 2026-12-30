// The map that opens where somebody has been: how much one sees of the land by night, by day and in a storm, nothing behind a rock,
// from high up only where one looks, names only where somebody has stood, kept with the trip, blank paper for the rest, and what it costs.
//   node test/chart.cjs        about half a minute;  PIC=1: pictures of the page in test/out/chart-*.png
const L = require('./lib.cjs');
L.run(async b => {
 if (!process.env.NB) L.build();
 const p = await L.page(b, 960, 540, 5);
 const ok = (good, what, v) => (good ? console.log('ok   ' + what, v === undefined ? '' : JSON.stringify(v)) : L.fail(what + ' ' + JSON.stringify(v)));
 if (!(await p.evaluate(() => !!rig.chart?.stepChart))) return L.fail('there is no map that opens');
 await p.evaluate(() => {
  const {G, P, TR} = rig;
  rig.OPT.intro = rig.OPT.build = 0;
  rig.GPU.soft = false;
  // the world itself is not drawn here, only the words and the paper
  rig.ren.render = () => {};
  let T = 1000;
  window.go = (k, f) => {
   for (let i = 0; i < k; i++) {
    G.spawnT = G.raidT = 9999;
    f?.(i);
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
    if (i % 30 === 0) rig.clearM();
   }
  };
  window.draw = k => {
   for (let i = 0; i < k; i++) rig.render((T += 16.7), 1 / 60);
  };
  window.put = (q, x, s, yaw = 0) =>
   Object.assign(q, {mode: 'foot', seat: -1, car: null, menu: null, x, z: -s, y: undefined, yaw, gr: null, hp: 100, rd: null, mv: null, vx: 0, vz: 0});
  /** a new trip in the desert at this minute of the clock, n people beside the truck, nothing seen yet */
  window.trip = (n, t, s = -300, k = 0) => {
   rig.join(Array.from({length: n}, (_, i) => 'p' + i));
   rig.start(k, false);
   rig.setWeather('clear');
   rig.resetTruck(s, {keep: true});
   G.clock.t = t;
   P.forEach((q, i) => q.on && put(q, TR.p.x + 4 + i, s + 2));
   rig.chart.newChart();
  };
  window.n = (z = 0) => rig.chart.opened(z);
  /** 100 m on foot, at the pace of somebody who runs */
  window.walk = (x, s) => {
   const y = rig.P[0];
   put(y, x, s);
   rig.chart.newChart();
   go(1070, i => ((y.x = x), (y.z = -s - (i / 1070) * 100), (y.y = undefined), (y.vx = y.vz = 0)));
   return n();
  };
 });
 // ---- how much one sees ----
 const W = await p.evaluate(() => {
  trip(1, 6);
  const night = walk(-60, -330),
   far = walk(120, -20);
  G = rig.G;
  G.clock.t = 24;
  const day = walk(-60, -330),
   far2 = walk(120, -20);
  G.clock.t = 6;
  rig.setWeather('sandstorm');
  draw(3);
  const st = G.storm,
   storm = walk(-60, -330);
  rig.setWeather('clear');
  draw(3);
  return {night, far, day, far2, storm, st: +st.toFixed(2)};
 });
 ok(W.night >= 150 && W.night <= 240, '100 m on foot at night open 150 to 240 squares of 10 m', W.night);
 ok(W.far >= 150 && W.far <= 240, 'and at another place', W.far);
 ok(W.day > W.night * 1.3 && W.far2 > W.far * 1.3, 'by day much more', [W.day, W.far2]);
 ok(W.st > 0.6 && W.storm < W.night * 0.6, 'in a sandstorm much less', [W.storm, W.st]);
 // ---- nothing behind a rock ----
 const K = await p.evaluate(() => {
  trip(1, 24);
  const {isOpen, SHEETS, Q} = rig.chart,
   q = rig.P[0],
   out = [];
  // the table mountain west of the road, somebody stands east of it, south of it, and on the road
  for (const [x, s] of [
   [-58, 66],
   [-104, 18],
   [2, 40]
  ]) {
   put(q, x, s);
   rig.chart.newChart();
   go(600, () => ((q.x = x), (q.z = -s), (q.y = undefined)));
   const ey = rig.ground(x, -s) + 1.65,
    a = SHEETS[0];
   let seen = 0,
    hid = 0,
    worst = 0;
   // every square that is open: can any part of it, or what stands on it two metres high, be seen from there?
   for (let j = 0; j < a.h; j++)
    for (let i = 0; i < a.w; i++) {
     const X = a.x + i * Q,
      S = a.s + j * Q;
     if (!isOpen(X + 5, S + 5, 0)) continue;
     seen++;
     let ok = false,
      by = 1e9;
     for (const u of [0.5, 2.5, 5, 7.5, 9.5])
      for (const v of [0.5, 2.5, 5, 7.5, 9.5]) {
       const tx = X + u,
        ts = S + v,
        d = Math.hypot(tx - x, ts - s) || 1,
        ty = rig.ground(tx, -ts) + 2;
       let up = -1e9;
       for (let r = 2; r < d - 1; r += 1) up = Math.max(up, rig.ground(x + ((tx - x) * r) / d, -(s + ((ts - s) * r) / d)) - (ey + ((ty - ey) * r) / d));
       by = Math.min(by, up);
       if (up < 0) ok = true;
      }
     if (!ok) (hid++, (worst = Math.max(worst, by)));
    }
   out.push({x, s, seen, hid, worst: +worst.toFixed(1), rock: isOpen(-104, 66, 0)});
  }
  put(q, -58, 66);
  rig.chart.newChart();
  go(600, () => ((q.x = -58), (q.z = -66), (q.y = undefined)));
  let behind = 0,
   front = 0;
  for (let x = -166; x <= -138; x += 10) for (let s = 58; s <= 78; s += 10) behind += isOpen(x, s, 0);
  for (let x = -76; x <= -30; x += 10) for (let s = 46; s <= 86; s += 10) front += isOpen(x, s, 0);
  return {out, behind, front};
 });
 for (const o of K.out) ok(o.seen > 60 && o.hid <= o.seen * 0.03, 'what is open could be seen from there', o);
 ok(K.behind === 0 && K.front > 18, 'behind the table mountain the paper stays blank, in front of it not', {behind: K.behind, front: K.front});
 // ---- from high up ----
 const H = await p.evaluate(() => {
  trip(1, 24);
  const q = rig.P[0],
   {isOpen} = rig.chart,
   far = () => {
    const o = {north: 0, south: 0};
    for (let x = -200; x <= 280; x += 10)
     for (let s = -400; s <= 330; s += 10) if (isOpen(x, s, 0) && Math.hypot(x - 128, s - 62) > 150) o[s > 62 ? 'north' : 'south']++;
    return o;
   },
   up = t => {
    rig.G.clock.t = t;
    put(q, 128, 62);
    rig.chart.newChart();
    go(900, () => ((q.x = 128), (q.z = -62), (q.y = rig.ground(128, -62)), (q.yaw = 0)));
    return far();
   };
  return {day: up(24), night: up(6)};
 });
 ok(H.day.north > 40 && H.day.south === 0, 'from a table mountain one sees far, but only where one looks', H.day);
 ok(H.night.north + H.night.south === 0, 'at night one sees nothing from up there', H.night);
 // ---- four people, each for themselves ----
 const F = await p.evaluate(() => {
  trip(4, 6);
  const at = [
    [-60, -330],
    [120, -150],
    [-120, 120],
    [60, 250]
   ],
   {isOpen} = rig.chart;
  go(200, () => rig.P.forEach((q, i) => ((q.x = at[i][0]), (q.z = -at[i][1]), (q.y = undefined))));
  return {all: n(), each: at.map(([x, s]) => [isOpen(x, s, 0), isOpen(x + 20, s, 0)]), between: isOpen(0, -60, 0)};
 });
 ok(F.each.every(e => e[0]) && F.all > 200 && !F.between, 'four people far apart draw on the same sheet', F);
 // ---- names ----
 const N = await p.evaluate(() => {
  trip(1, 6, -340);
  const q = rig.P[0],
   k = () => Object.keys(rig.G.chart.n).length,
   o = {first: k()};
  go(60, () => ((q.x = rig.roadX(-262)), (q.z = 262)));
  o.near = k();
  go(60, () => ((q.x = 14), (q.z = 296)));
  o.there = k();
  return o;
 });
 ok(N.first === 0 && N.near === 0 && N.there === 1, 'a place has a name once somebody has stood there', N);
 // ---- the buttons, as somebody with a controller presses them, alone and with four ----
 const BT = await p.evaluate(() => {
  const {P} = rig,
   o = [];
  let T = 9000;
  // down for five pictures, up for five
  window.press = (who, keys, k = 5) => {
   for (let i = 0; i < k * 2; i++) {
    const q = P.map(() => rig.none());
    if (i < k) Object.assign(q[who], keys);
    rig.G.spawnT = rig.G.raidT = 9999;
    rig.tick(1 / 60, q);
    rig.render((T += 16.7), 1 / 60);
   }
   const m = P[who].menu;
   return m ? [m.k, m.z, m.f].filter(v => v !== undefined).join(' ') : 'shut';
  };
  for (const n of [1, 4]) {
   trip(n, 6);
   const me = n - 1;
   press(me, {});
   o.push(
    [{bag: true}, {toss: true}, {toss: true}, {mx: 1}, {mx: 1}, {mx: -1}, {mx: -1}, {my: 1}, {my: -1}, {next: true}, {toss: true}, {light: true}]
     .map(k => press(me, k))
     .join(', ')
   );
  }
  return o;
 });
 const WANT = 'bag, craft, map 0 0, map 1 0, map 2 0, map 1 0, map 0 0, map 0 1, map 0 0, craft, map 0 0, shut';
 ok(
  BT.every(k => k === WANT),
  'bag, next page, other sheets, other half, back, folded up: every button does it',
  BT.every(k => k === WANT) ? undefined : BT
 );
 // ---- whoever reads it beside the driver leaves the driver the road ----
 const BD = await p.evaluate(() =>
  [2, 4].map(n => {
   rig.join(Array.from({length: n}, (_, i) => 'p' + i));
   rig.start(0, true);
   press(1, {}, 30);
   for (const k of [{bag: true}, {toss: true}, {toss: true}]) press(1, k);
   const s = document.querySelector('.sheet').getBoundingClientRect(),
    v = document.querySelector('.sheet').closest('#hud > div').getBoundingClientRect(),
    r = [(s.left - v.left) / v.width, (s.right - v.left) / v.width, s.height / v.height].map(x => +x.toFixed(2));
   press(1, {light: true});
   return r;
  })
 );
 ok(
  BD.every(r => r[0] > 0.49 && r[1] < 1.01 && r[2] < 1),
  'beside the driver the sheet keeps to the right half of their picture, with two and with four',
  BD
 );
 // ---- kept with the trip ----
 const S = await p.evaluate(() => {
  const {G, chart} = rig,
   o = {a: n(), n: Object.keys(G.chart.n).length};
  rig.saveKit();
  o.size = JSON.stringify(JSON.parse(localStorage.getItem('rust-rig-kit')).chart).length;
  chart.newChart();
  o.gone = n();
  rig.loadKit();
  o.back = n();
  o.nb = Object.keys(G.chart.n).length;
  // once more from the last place: the same trip, the same map
  rig.start(0, true);
  o.again = n();
  // a new trip: a new sheet, and the old one does not come back with the next "once more"
  rig.start(0, false);
  o.fresh = n();
  rig.start(0, true);
  o.fresh2 = n();
  return o;
 });
 ok(S.a > 60 && S.gone === 0 && S.back === S.a && S.nb === S.n && S.n > 0, 'saved and loaded: the same squares and names', S);
 ok(S.again === S.a && S.fresh < 12 && S.fresh2 < 12, '"Try again" keeps it, a new trip starts with blank paper', S);
 ok(S.size < 2600, 'it is small', S.size + ' letters');
 // an old save, from before there was a map, and a map that is broken
 {
  const q = await b.newPage({viewport: {width: 640, height: 360}});
  L.watch(q);
  // a busy machine needs its time to load it
  q.setDefaultTimeout(120000);
  await q.addInitScript(() => localStorage.setItem('rust-rig-kit', JSON.stringify({bag: {}, eng: 'old', rig: 'hauler', rigs: [], up: {}, look: {}})));
  await q.goto('file://' + L.OUT + (process.env.GAME || 'game.html') + '#debug-still');
  await q.waitForFunction(() => window.rig);
  const v = await q.evaluate(() => {
   rig.OPT.intro = 0;
   rig.join(['p0']);
   rig.start(0, true);
   for (let i = 0; i < 40; i++) rig.tick(1 / 60, [rig.none()]);
   const old = rig.chart.opened(0);
   rig.chart.addChart({b: ['%%%', 'abc', null, 'AAAA'], n: ['x']});
   return [old, rig.chart.opened(0)];
  });
  ok(v[0] > 5 && v[1] === v[0], 'an old save without a map loads, and a broken map does no harm', v);
  await q.close();
 }
 // ---- the page, and what it costs ----
 const C = await p.evaluate(() => {
  const {G, P, TR, chart} = rig,
   mid = a => a.sort((x, y) => x - y)[a.length >> 1],
   o = {};
  trip(4, 24, 40);
  go(200);
  // the sheet is made ready while they play
  draw(700);
  const time = (n, f) => {
   const t = performance.now();
   for (let i = 0; i < n; i++) f(i);
   return (performance.now() - t) / n;
  };
  o.step = mid(
   [0, 1, 2, 3, 4].map(k =>
    time(600, i => (P.forEach((q, j) => ((q.x = rig.roadX(40 + i * 0.3) + j * 30 - 45), (q.z = -40 - i * 0.3 - k * 9))), chart.stepChart(1 / 60)))
   )
  );
  draw(300);
  const T = [];
  for (let i = 0; i < 9; i++) {
   P[0].menu = null;
   draw(2);
   const e = document.getElementById('hud').children[0].children[5];
   P[0].menu = {k: 'map', i: 0, rp: 0};
   TR.p.x += 1;
   const t = performance.now();
   e.innerHTML = chart.chartHtml(P[0], 480, 270, 0.75, '', () => '');
   chart.drawChart(e, P[0], 0, 480, 270, 0.75);
   // the browser draws when somebody looks: now
   e.querySelector('canvas').getContext('2d').getImageData(0, 0, 1, 1);
   T.push(performance.now() - t);
   e.mh = '';
   draw(1);
  }
  o.open = mid(T);
  o.worst = Math.max(...T);
  // the same for one player on the whole of a big screen
  const D = document.createElement('div'),
   big = [];
  for (let i = 0; i < 9; i++) {
   P[0].menu = {k: 'map', i: 0, rp: 0};
   for (let k = 0; !i && k < 900; k++) ((D.innerHTML = chart.chartHtml(P[0], 1920, 1080, 1.5, '', () => '')), chart.drawChart(D, P[0], 7, 1920, 1080, 1.5));
   D.innerHTML = '';
   TR.p.x += 1;
   const t = performance.now();
   D.innerHTML = chart.chartHtml(P[0], 1920, 1080, 1.5, '', () => '');
   chart.drawChart(D, P[0], 7, 1920, 1080, 1.5);
   D.querySelector('canvas').getContext('2d').getImageData(0, 0, 1, 1);
   big.push(performance.now() - t);
  }
  o.big = mid(big);
  o.bigw = Math.max(...big);
  const c = document.querySelector('#hud .sheet canvas');
  o.words = document.getElementById('hud').children[0].children[5].textContent;
  o.box = c && [c.width, c.height];
  P[0].menu = null;
  // and how long the longest piece of work on a new sheet holds up the game
  const all = [0, 1, 2, 3].map(z => chart.pieces(z, 1920, 1080, 1.5));
  o.sheet = Math.max(...all.map(T => T.reduce((a, b) => a + b, 0)));
  o.piece = mid(all.map(T => Math.max(...T)));
  return o;
 });
 ok(C.box?.[0] > 100 && /Fold it up/.test(C.words) && !/bridge/i.test(C.words), 'the page shows a sheet, and says nothing about a goal', [C.box, C.words]);
 ok(C.step < 0.1, 'a step with four people by day costs less than 0.1 ms', +C.step.toFixed(4));
 ok(
  C.open < 2 && C.big < 2,
  'opening the page costs less than 2 ms, in a quarter and on a whole screen (middle, worst of nine)',
  [C.open, C.worst, C.big, C.bigw].map(v => +v.toFixed(2))
 );
 ok(C.piece < 14, 'a new sheet is drawn in small pieces: the longest one, and all of it, in ms', [+C.piece.toFixed(1), Math.round(C.sheet)]);
 // ---- the paper: blank where nobody was, ink where somebody was, a red star only when somebody knows of it ----
 const I = await p.evaluate(() => {
  const {G, P, TR, chart} = rig,
   o = {};
  trip(1, 6, -300);
  go(300);
  P[0].menu = {k: 'map', i: 0, rp: 0};
  draw(700);
  const c = document.querySelector('#hud .sheet canvas'),
   read = () => c.getContext('2d').getImageData(0, 0, c.width, c.height),
   red = d => {
    let n = 0;
    for (let i = 0; i < d.data.length; i += 4) if (d.data[i] > 140 && d.data[i + 1] < 70 && d.data[i + 2] < 70) n++;
    return n;
   },
   dark = (d, f) => {
    let a = 0,
     n = 0;
    for (let y = 0; y < d.height; y++)
     for (let x = 0; x < d.width; x++)
      if (f(x / d.width, y / d.height)) {
       n++;
       const i = (y * d.width + x) * 4;
       a += d.data[i] + d.data[i + 1] + d.data[i + 2] < 270;
      }
    return +((a / n) * 100).toFixed(2);
   },
   half = f => ((P[0].menu.f = f), draw(3), read());
  // in half a picture one half of the sheet: the south where they stand, and the north where nobody was
  o.known = dark(half(0), (x, y) => Math.abs(x - 0.5) < 0.1 && Math.abs(y - 0.51) < 0.1);
  const B = half(1);
  o.blank = dark(B, (x, y) => x > 0.03 && x < 0.97 && y > 0.25 && y < 0.97);
  o.red0 = red(B);
  G.redStar = true;
  draw(2);
  o.red1 = red(read());
  G.redStar = false;
  draw(2);
  o.size = [c.width, c.height];
  return o;
 });
 ok(I.known > 2 && I.blank < 0.4, 'ink where they were, blank paper where nobody was', I);
 ok(I.red0 === 0 && I.red1 > 20, 'the red star is there only when somebody knows of it', [I.red0, I.red1]);
});
