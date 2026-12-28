// "Try again" with the real button, before and after a checkpoint, and with a save that has rubbish in it. Nobody may be stuck on the end screen.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 for (const [name, s, junk] of [
  ['first stretch', 60],
  ['after the first checkpoint', 352],
  ['in the snow', 700],
  ['with a broken save', 352, true]
 ]) {
  const p = await L.page(b, 640, 360, 5);
  await p.evaluate(
   ([s]) => {
    const {P, G, M} = rig;
    rig.join(['p0', 'p1']);
    rig.start(0);
    rig.TR.setLook({paint: 2, front: 1, back: 0});
    const step = n => {
     for (let i = 0; i < n; i++) {
      G.spawnT = G.raidT = 9999;
      for (const m of M) m.s = 'off';
      rig.clearRaiders();
      rig.pose(1000 + i * 17, 1 / 60);
      rig.tick(
       1 / 60,
       P.map(() => rig.none())
      );
     }
    };
    step(5);
    // a full can and an engine in the back, over the line with real driving steps
    rig.TR.cargo.fill(null);
    rig.TR.cargo[2] = {k: 'can', L: 17};
    rig.TR.cargo[5] = {k: 'engine', e: 'v8'};
    rig.resetTruck(s, {keep: true});
    step(20);
    G.over = 1;
    G.overT = 0.1;
    step(30);
   },
   [s]
  );
  const end = await p.evaluate(() => [rig.G.mode, document.querySelector('#end').hidden, localStorage.length, Object.values(localStorage).join('').length]);
  if (end[0] !== 'end' || end[1]) throw Error(name + ': no end screen ' + JSON.stringify(end));
  if (end[3] > 20000) throw Error(name + ': the save is ' + end[3] + ' letters long');
  if (junk) {
   // what the version of 27 Dec could leave behind
   const got = await p.evaluate(() => {
    const k = Object.keys(localStorage).find(k => /"look"/.test(localStorage[k]));
    if (!k) return false;
    const o = JSON.parse(localStorage[k]);
    o.look = {paint: 1, uuid: 'x', position: {x: 1}, children: [], matrix: [1], up: {x: 0}};
    localStorage[k] = JSON.stringify(o);
    return true;
   });
   if (!got) throw Error('no save to break');
   await p.reload();
   await p.waitForFunction(() => window.rig, null, {timeout: 60000});
   const r = await p.evaluate(() => {
    rig.join(['p0']);
    rig.start(1);
    return [rig.G.mode, rig.TR.look, rig.P[0].mode];
   });
   if (Object.keys(r[1]).length !== 3) throw Error('rubbish in the look: ' + JSON.stringify(r));
  } else {
   await p.click('#again');
   await p
    .waitForFunction(() => document.querySelector('#end').hidden, null, {timeout: 20000})
    .catch(() => {
     throw Error(name + ': "Try again" does nothing');
    });
   // paint from before the checkpoint is kept, paint from after it is not
   const r = await p.evaluate(() => [rig.G.mode, rig.P.filter(p => p.on && p.mode !== 'dead').length, rig.TR.look.paint, Math.round(-rig.TR.p.z)]);
   const back = await p.evaluate(() => [rig.TR.cargo[2]?.k === 'can' && Math.round(rig.TR.cargo[2].L), rig.TR.cargo[5]?.e]);
   if (s > 345 && back.join() !== '17,v8') throw Error(name + ': what lay in the truck is gone after "Try again": ' + back);
   if (r[0] === 'end' || r[1] !== 2 || r[2] !== (s < 345 ? 0 : 2)) throw Error(name + ': ' + JSON.stringify(r));
   console.log(name, JSON.stringify(r));
  }
  await p.context().close();
 }
});
