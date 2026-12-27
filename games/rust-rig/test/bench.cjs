// "Test this computer": picks the best level that stays fast, from a made up computer (milliseconds per level), and really draws the city once.
// Pictures: test/out/bench_now.png (while it runs), test/out/bench.png (the result), test/out/bench_set.png (the button)
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 960, 540);
 p.setDefaultTimeout(60000);
 const line = () =>
  p.evaluate(() => ({
   q: rig.OPT.q,
   res: rig.OPT.res,
   tested: rig.OPT.tested,
   mode: rig.G.mode,
   joined: rig.joined(),
   text: document.getElementById('test').innerText.replace(/\s+/g, ' ')
  }));
 await p.evaluate(() => {
  rig.GPU.soft = false;
  rig.settle();
 });
 const before = await p.evaluate(() => rig.joined().join());
 await p.click('#menu [data-p=set]');
 await p.screenshot({path: L.OUT + 'bench_set.png'});
 // milliseconds for Low, Medium, High -> level and sharpness that have to come out
 for (const [ms, q, res] of [
  [[2, 4, 7], 2, 100],
  [[4, 9, 19], 1, 100],
  [[8, 21, 40], 0, 100],
  [[30, 60, 90], 0, 65]
 ]) {
  await p.evaluate(ms => {
   rig.tests.fake = ms;
   rig.testPC();
   for (let i = 0; i < 400 && rig.G.mode === 'test'; i++) rig.render(1000 + i * 16, 1 / 60);
  }, ms);
  const r = await line();
  console.log(ms.join('/') + ' ms ->', r.q, r.res, r.text.slice(0, 200));
  if (r.q !== q || Math.abs(r.res - res) > 5) L.fail(`a computer with ${ms.join('/')} ms got level ${r.q} and sharpness ${r.res}, not ${q} and ${res}`);
  if (r.mode !== 'menu' || !r.tested) L.fail('not back in the menu, or not remembered');
  if (r.joined.join() !== before) L.fail('the players changed: ' + r.joined);
 }
 await p.screenshot({path: L.OUT + 'bench.png'});
 // the real thing: does it draw the city, and does it start and end by itself
 const drawn = await p.evaluate(() => {
  rig.tests.fake = null;
  rig.testPC();
  rig.settle();
  rig.render(1000, 1 / 60);
  return {mode: rig.G.mode, s: Math.round(-rig.TR.p.z), tris: rig.info?.().render?.triangles};
 });
 await p.screenshot({path: L.OUT + 'bench_now.png'});
 console.log(JSON.stringify(drawn));
 if (drawn.mode !== 'test' || Math.abs(drawn.s - 1200) > 30) L.fail('it does not test in the city');
 // leaving in the middle: the level from before. In the middle of a trip it does not start at all
 const left = await p.evaluate(() => {
  rig.testPC();
  dispatchEvent(new KeyboardEvent('keydown', {code: 'Escape'}));
  const out = {mode: rig.G.mode, set: rig.OPT.q, now: rig.quality?.()};
  rig.start(1);
  rig.G.t = 77;
  rig.pause();
  rig.testPC();
  return {...out, trip: [rig.G.mode, rig.G.stage, rig.G.t]};
 });
 console.log(JSON.stringify(left));
 if (left.mode !== 'menu' || left.now !== left.set) L.fail('the level from before does not come back');
 if (left.trip.join() !== 'pause,1,77') L.fail('the test ended a trip that was running');
});
