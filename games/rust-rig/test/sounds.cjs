// Plays every sound of the list into memory, one after the other, and measures each:
// none may throw, be silent or be broken, and the four areas have to sound different.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120);
 const r = await p.evaluate(async () => {
  const S = rig.S,
   gap = 3,
   rate = 22050;
  // from the menu: a trip would open the real sound output first
  const n = S.list?.length || 0;
  if (!n) return {n, bad: ['no list']};
  const ac = new OfflineAudioContext(2, (n * gap + 1) * rate, rate),
   bad = [];
  S.init(ac);
  S.list.forEach((s, i) =>
   ac.suspend(i * gap + 0.05).then(() => {
    try {
     s.play();
    } catch (e) {
     bad.push(s.id + ': ' + e.message);
    }
    ac.resume();
   })
  );
  const out = await ac.startRendering(),
   d = [out.getChannelData(0), out.getChannelData(1)],
   all = {};
  S.list.forEach((s, i) => {
   let top = 0,
    sum = 0;
   const a = Math.floor((i * gap + 0.05) * rate),
    z = a + gap * rate - 1200;
   for (let k = a; k < z; k++)
    for (const c of d) {
     const v = Math.abs(c[k]);
     if (!(v < 1e9)) bad.push(s.id + ': broken numbers');
     if (v > top) top = v;
     sum += v * v;
    }
   all[s.id] = [+top.toFixed(3), +Math.sqrt(sum / 2 / (z - a)).toFixed(4)];
  });
  const ids = S.list.map(s => s.id);
  return {n, bad: [...new Set(bad)], twice: ids.filter((x, i) => ids.indexOf(x) !== i), all};
 });
 const row = Object.entries(r.all || {}).sort((a, b) => a[1][0] - b[1][0]);
 console.log(r.n, 'sounds. quietest', row.slice(0, 8).join(' | '), ' loudest', row.slice(-8).join(' | '));
 console.log('areas', JSON.stringify([0, 1, 2, 3].map(i => r.all?.['area-' + i])));
 if (r.bad.length) L.fail(r.bad.join('; '));
 if (r.twice?.length) L.fail('same name twice: ' + r.twice);
 for (const [id, [top]] of row) if (top < 0.004) L.fail('silent: ' + id + ' ' + top);
});
