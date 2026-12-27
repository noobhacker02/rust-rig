// Friends join while a trip is running, with pretend controllers: in the yard, on the road, on foot, in a car, from the pause screen,
// and with a new controller for somebody who lost theirs. Pictures: test/out/join_yard.png, join_road.png, join_pause.png
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 960, 540);
 await p.evaluate(() => {
  rig.GPU.soft = false;
  const pad = i => ({
   index: i,
   id: 'pretend',
   mapping: 'standard',
   connected: true,
   axes: [0, 0, 0, 0],
   buttons: Array.from({length: 17}, () => ({pressed: false, value: 0}))
  });
  window.PADS = [pad(0), pad(1), pad(2), pad(3), pad(4)];
  navigator.getGamepads = () => PADS;
  // one press, and the promises behind it get their turn
  window.press = async (i, k = 0) => {
   PADS[i].buttons[k].pressed = true;
   rig.poll(performance.now());
   PADS[i].buttons[k].pressed = false;
   rig.poll(performance.now());
   await new Promise(r => setTimeout(r, 20));
  };
  window.step = n => {
   for (let i = 0; i < n; i++) {
    rig.pose(rig.G.t * 1000, 1 / 60);
    rig.tick(
     1 / 60,
     rig.P.map(() => rig.none())
    );
   }
   rig.settle();
  };
  window.draw = () => {
   for (let i = 0; i < 2; i++) rig.render(rig.G.t * 1000 + i * 17, 1 / 60);
  };
  window.look = () =>
   rig.P.filter(q => q.on).map(q => ({
    i: q.i,
    src: q.src,
    mode: q.mode,
    seat: q.seat,
    cs: q.cs,
    x: +q.x.toFixed(1),
    z: +q.z.toFixed(1),
    y: +(q.y ?? 0).toFixed(1),
    hp: q.hp,
    guns: q.guns.length
   }));
  document.getElementById('menu').hidden = true;
 });
 const ok = (c, t, r) => c || L.fail(t + ': ' + JSON.stringify(r));
 // the yard
 let r = await p.evaluate(async () => {
  rig.join(['p0']);
  rig.start(0, false);
  if (rig.G.mode === 'intro') rig.endIntro?.();
  rig.G.mode = 'play';
  step(10);
  await press(1);
  await press(1);
  step(30);
  draw();
  return {P: look(), views: rig.vis.length, yard: !!rig.G.yard};
 });
 console.log('yard', JSON.stringify(r));
 ok(r.yard && r.P.length === 2 && r.P[1].src === 'p1' && r.P[1].mode === 'foot' && r.P[1].guns > 0 && r.views === 2, 'nobody came into the yard', r);
 await p.screenshot({path: L.OUT + 'join_yard.png'});
 // the road: one drives, the second gets the seat beside, the third a place at the back, the fourth too. A fifth has to wait
 r = await p.evaluate(async () => {
  rig.join(['p0']);
  rig.start(0);
  rig.G.spawnT = rig.G.raidT = 9999;
  step(10);
  for (const i of [1, 2, 3, 4]) {
   await press(i);
   step(5);
  }
  const out = {P: look(), joined: rig.joined().join()};
  draw();
  out.views = rig.vis.length;
  return out;
 });
 console.log('road', JSON.stringify(r));
 ok(r.P.length === 4 && r.P.every((q, i) => q.mode === 'seat' && q.seat === i) && r.joined === 'p0,p1,p2,p3', 'four friends do not sit in the four seats', r);
 await p.screenshot({path: L.OUT + 'join_road.png'});
 // on foot, far from the truck: beside the friend
 r = await p.evaluate(async () => {
  rig.join(['p0']);
  rig.start(1);
  rig.G.spawnT = rig.G.raidT = 9999;
  const q = rig.P[0];
  Object.assign(q, {mode: 'foot', seat: -1, x: rig.roadX(430), z: -430, y: undefined});
  step(20);
  await press(2);
  step(20);
  const a = look();
  return {a, far: Math.hypot(a[0].x - a[1].x, a[0].z - a[1].z)};
 });
 console.log('foot', JSON.stringify(r));
 ok(r.a.length === 2 && r.a[1].mode === 'foot' && r.far > 0.4 && r.far < 3, 'not beside the friend', r);
 // in a car
 r = await p.evaluate(async () => {
  rig.join(['p0']);
  rig.start(1);
  rig.G.spawnT = rig.G.raidT = 9999;
  const c = rig.addCar('jeep', rig.roadX(420), -420, 0, {fuel: 30});
  Object.assign(rig.P[0], {mode: 'foot', seat: -1, x: c.p.x + 2, z: c.p.z});
  rig.enterCar(rig.P[0], c, 0);
  step(10);
  await press(1);
  step(10);
  return {P: look(), same: rig.P[1].car === c};
 });
 console.log('car', JSON.stringify(r));
 ok(r.same && r.P[1].mode === 'car' && r.P[1].cs > 0, 'not in the car of the friend', r);
 // the pause screen, then a lost controller
 r = await p.evaluate(async () => {
  rig.join(['p0']);
  rig.start(0);
  step(5);
  await press(0, 9);
  const paused = rig.G.mode;
  await press(1);
  const two = look().length,
   text = document.getElementById('lost').textContent;
  draw();
  return {paused, two, text, still: rig.G.mode};
 });
 console.log('pause', JSON.stringify(r));
 await p.screenshot({path: L.OUT + 'join_pause.png'});
 ok(r.paused === 'pause' && r.two === 2 && r.still === 'pause' && /joins/.test(r.text), 'joining from the pause screen', r);
 r = await p.evaluate(async () => {
  const e = new Event('gamepaddisconnected');
  e.gamepad = {index: 1};
  PADS[1] = null;
  dispatchEvent(e);
  await press(3);
  await press(0, 1);
  step(5);
  return {mode: rig.G.mode, P: look(), joined: rig.joined().join()};
 });
 console.log('lost', JSON.stringify(r));
 ok(r.P.length === 2 && r.joined === 'p0,p3' && r.P[1].src === 'p3' && r.mode === 'play', 'another controller does not take over', r);

 // ---- what a helper broke on 27 Dec ----
 r = await p.evaluate(async () => {
  PADS[1] = {...PADS[4], index: 1, buttons: PADS[4].buttons.map(() => ({pressed: false, value: 0}))};
  const out = {};
  // the driver is changing seat or in somebody's grip
  for (const m of ['move', 'grab']) {
   rig.join(['p0']);
   rig.start(1);
   rig.G.spawnT = rig.G.raidT = 9999;
   step(5);
   rig.P[0].mode = m;
   await press(1);
   out[m] = [rig.P[1].mode, rig.P[1].seat];
  }
  // a full car that drives: nobody is put on the road
  rig.join(['p0', 'p1']);
  rig.start(1);
  rig.G.spawnT = rig.G.raidT = 9999;
  const c = rig.addCar('muscle', rig.roadX(420), -420, 0, {fuel: 30});
  rig.P.slice(0, 2).forEach((q, i) => {
   Object.assign(q, {mode: 'foot', seat: -1, x: c.p.x + 2, z: c.p.z});
   rig.enterCar(q, c, i);
  });
  c.v.set(0, 0, -20);
  await press(2);
  out.full = rig.joined().length;
  c.v.set(0, 0, 0);
  await press(2);
  out.stopped = rig.joined().length;
  // two at the same moment
  rig.join(['p0']);
  rig.start(0);
  step(5);
  for (const i of [1, 2]) PADS[i].buttons[0].pressed = true;
  rig.poll(performance.now());
  for (const i of [1, 2]) PADS[i].buttons[0].pressed = false;
  rig.poll(performance.now());
  await new Promise(r => setTimeout(r, 60));
  out.both = rig.joined().join();
  // the end screen: in the next trip, and the trip does not start by itself
  rig.join(['p0']);
  rig.start(0);
  rig.G.finish(false);
  rig.poll(performance.now() + 9000);
  await press(1);
  out.end = [rig.G.mode, rig.joined().join(), document.getElementById('ep').textContent.slice(-34)];
  // the film: a new friend does not stop it and is there afterwards. A lost controller stops the trip after it
  rig.join(['p0', 'p3']);
  rig.startFilm();
  await press(1);
  out.film = rig.G.mode;
  const e = new Event('gamepaddisconnected');
  e.gamepad = {index: 3};
  dispatchEvent(e);
  await press(0);
  await new Promise(r => setTimeout(r, 60));
  out.after = [rig.G.mode, rig.joined().join(), document.getElementById('lost').textContent.slice(0, 40)];
  return out;
 });
 console.log('broken before', JSON.stringify(r));
 ok(r.move[0] === 'seat' && r.grab[0] === 'seat', 'the friend is not in the truck while the driver moves or is grabbed', r);
 ok(r.full === 2 && r.stopped === 3, 'a full car that drives', r);
 ok(r.both === 'p0,p1,p2', 'two at the same moment', r);
 ok(r.end[0] === 'end' && r.end[1] === 'p0,p1' && /next trip/.test(r.end[2]), 'joining on the end screen', r);
 ok(r.film === 'intro' && r.after[1] === 'p0,p1', 'joining and leaving in the film', r);
});
