// Does everybody move fluidly? Measures jumps of hands, feet, heads and hips from one picture to the next, also when somebody
// changes what they do. node test/jumps.cjs 4 3 32 = players, stage, seconds. Before 27 Dec the worst was 153 cm.
const L = require('./lib.cjs'),
 fs = require('fs'),
 A = process.argv.slice(2).map(Number);
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120, 3);
 for (const f of ['bot.js', 'jumps.js']) await p.evaluate(fs.readFileSync(__dirname + '/' + f, 'utf8'));
 const r = await p.evaluate(
  a => {
   const o = rig.pose;
   rig.pose = (ms, d) => {
    o(ms, d);
    jumps.look(d);
   };
   bot(...a);
   return jumps.worst();
  },
  A.length ? A : [4, 1, 32]
 );
 const g = {};
 for (const o of r) {
  const [w, s, k] = o.k.split(' | '),
   e = (g[w + ' | ' + s] ??= {n: 0, bad: 0});
  e[k] = o.cm;
  e.n = Math.max(e.n, o.n);
  e.bad += o.bad;
 }
 const top = e => Math.max(e.hand || 0, e.foot || 0, e.head || 0),
  l = Object.entries(g).sort((x, y) => top(y[1]) - top(x[1]));
 if (!l.length) L.fail('nobody was measured');
 console.log('biggest jump in cm: hand foot head hip elbow knee');
 for (const [k, e] of l.slice(0, 12))
  console.log(k.padEnd(40), ['hand', 'foot', 'head', 'hip', 'elbow', 'knee'].map(q => String(Math.round(e[q] || 0)).padStart(4)).join(' '));
 // a stray is its own small body and still jerks more, a foot swings faster than a hand
 for (const [k, e] of l)
  // whoever plays dead is let go and taken again, that is another body
  if (!/rag > idle/.test(k)) if (e.hand > 45 || e.head > 45 || e.foot > 55) L.fail(k + ': ' + Math.round(top(e)) + ' cm in one picture');
});
