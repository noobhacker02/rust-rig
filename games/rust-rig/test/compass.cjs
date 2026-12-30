// The compass over your head: it tells the truth (north, the truck, the others), every picture has its own,
// and it never lies over the words, the health or a menu.
//   node test/compass.cjs        about a minute;  PIC=1: pictures in test/out/compass-*.png
const L = require('./lib.cjs');
L.run(async b => {
 if (!process.env.NB) L.build();
 const p = await L.page(b, 640, 360, 5);
 const ok = (good, what, v) => (good ? console.log('ok   ' + what, v === undefined ? '' : JSON.stringify(v)) : L.fail(what + ' ' + JSON.stringify(v)));
 await p.evaluate(() => {
  const {G, P, TR} = rig;
  let T = 1000;
  rig.OPT.intro = 0;
  rig.GPU.soft = false;
  window.go = k => {
   for (let i = 0; i < k; i++) {
    G.spawnT = G.raidT = 9999;
    G.msgT = 0;
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
    rig.pose((T += 16.7), 1 / 60);
   }
   rig.render((T += 16.7), 1 / 60);
  };
  /** n on foot round the truck on the open road */
  window.trip = n => {
   rig.join(Array.from({length: n}, (_, i) => 'p' + i));
   rig.start(0);
   rig.setWeather('clear');
   rig.resetTruck(-200, {keep: true});
   P.forEach(
    (q, i) =>
     q.on &&
     Object.assign(q, {
      mode: 'foot',
      seat: -1,
      car: null,
      menu: null,
      x: TR.p.x + [0, 14, -9, 5][i],
      z: TR.p.z + [30, -22, 18, 40][i],
      yaw: 0,
      pitch: 0,
      look: 0
     })
   );
   go(8);
  };
  window.look = (i, x, z) => (P[i].yaw = Math.atan2(-(x - P[i].x), -(z - P[i].z)));
  const box = e => {
   const r = e.getBoundingClientRect();
   return [r.left, r.top, r.right, r.bottom].map(Math.round);
  };
  window.read = () => {
   const v = [...document.getElementById('hud').children].map(e => {
    const c = e.children[9];
    if (e.hidden || !c || c.hidden) return null;
    return {
     deg: ((((165 - c.at) / 2.3) % 360) + 360) % 360,
     box: box(c),
     hp: box(e.children[7]),
     marks: [...c.children]
      .filter(m => m.tagName === 'B' && !m.hidden)
      .map(m => ({k: m.className.split(' ')[0], x: m.x, far: m.classList.contains('far'), c: m.style.getPropertyValue('--pc')}))
    };
   });
   const o = document.getElementById('obj');
   return {v, obj: +o.style.opacity > 0 && o.textContent ? box(o) : null, words: o.textContent};
  };
 });
 const has = await p.evaluate(() => !!document.querySelector('#hud .cmp'));
 if (!has) return L.fail('there is no compass');
 // the needle
 const N = await p.evaluate(() => {
  trip(1);
  const {P, TR} = rig,
   q = P[0],
   o = [];
  for (const [n, dx, dz] of [
   ['north', 0, -50],
   ['east', 50, 0],
   ['south', 0, 50],
   ['west', -50, 0],
   ['south-west', -50, 50]
  ]) {
   look(0, q.x + dx, q.z + dz);
   go(2);
   o.push([n, +read().v[0].deg.toFixed(1)]);
  }
  look(0, TR.p.x, TR.p.z);
  go(2);
  const at = read().v[0].marks;
  q.yaw += 0.35;
  go(2);
  const right = read().v[0].marks;
  q.yaw += 2;
  go(2);
  const behind = read().v[0].marks;
  look(0, TR.p.x, TR.p.z);
  return {o, at, right, behind};
 });
 const want = {north: 0, east: 90, south: 180, west: 270, 'south-west': 225};
 for (const [n, d] of N.o) ok(Math.abs(((d - want[n] + 540) % 360) - 180) < 1.5, `looking ${n} it says ${want[n]} degrees`, d);
 ok(N.at.length === 1 && N.at[0].k === 'truck' && Math.abs(N.at[0].x) < 8, 'looking at the truck its mark stands in the middle', N.at);
 ok(N.right[0].x > 30 && !N.right[0].far, 'turned to the left of it the mark goes to the right', N.right);
 ok(N.behind[0].far && Math.abs(N.behind[0].x) > 140, 'behind you it waits at the edge', N.behind);
 // it goes away when it would be in the way
 const H = await p.evaluate(() => {
  const {P, TR, OPT} = rig,
   see = () => !!read().v[0];
  const o = {plain: see()};
  P[0].menu = {k: 'bag', i: 0};
  try {
   go(2);
   o.menu = see();
  } catch (e) {
   o.menu = 'error: ' + e.message.slice(0, 80);
  }
  P[0].menu = null;
  OPT.comp = 0;
  go(2);
  o.off = see();
  OPT.comp = 1;
  Object.assign(P[0], {mode: 'seat', seat: 0});
  go(4);
  o.seat = read().v[0]?.marks.length;
  return o;
 });
 ok(H.plain === true && H.menu === false && H.off === false, 'not over a menu, and not when it is switched off', H);
 ok(H.seat === 0, 'in the truck it does not point at the truck', H.seat);
 // several players: each picture its own, nothing lies over anything
 const over = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
 for (const [n, w, h, split] of [
  [1, 1280, 720, 0],
  [2, 1280, 720, 0],
  [2, 960, 540, 1],
  [4, 960, 540, 0]
 ]) {
  await p.setViewportSize({width: w, height: h});
  const r = await p.evaluate(
   ([n, split]) => {
    const {P} = rig;
    rig.OPT.split = split;
    dispatchEvent(new Event('resize'));
    trip(n);
    if (n > 1) {
     look(0, P[1].x, P[1].z);
     look(1, P[0].x, P[0].z);
    }
    go(6);
    if (n > 1) {
     look(0, P[1].x, P[1].z);
     look(1, P[0].x, P[0].z);
     go(3);
    }
    return read();
   },
   [n, split]
  );
  if (process.env.PIC) await p.screenshot({path: L.OUT + `compass-${n}${split ? 'b' : ''}.png`});
  const v = r.v.filter(Boolean),
   bad = v.flatMap((a, i) => [over(a.box, r.obj) && `words over compass ${i}`, over(a.box, a.hp) && `health over compass ${i}`]).filter(Boolean);
  ok(v.length === n, `${n} on foot: ${n} compasses`, v.length);
  ok(
   !bad.length,
   `${n} at ${w} x ${h}${split ? ', one above the other' : ''}: nothing lies over it`,
   bad.length ? {bad, obj: r.obj, v: v.map(a => [a.box, a.hp])} : r.words
  );
  if (n > 1) {
   const a = v[0].marks.filter(m => m.k === 'one'),
    c = v[1].marks.filter(m => m.k === 'one');
   ok(a.length === n - 1 && a.some(m => m.c === '#5b9fd4' && Math.abs(m.x) < 8), 'the first sees the second where they look, in their colour', a);
   ok(
    c.some(m => m.c === '#d8503f' && Math.abs(m.x) < 8),
    'and the second the first',
    c
   );
  }
 }
});
