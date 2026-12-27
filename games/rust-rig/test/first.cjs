// Plays like somebody who has never seen the game: menu, film, yard, gate, road, petrol station. Only controller buttons, only what the screen says.
// Red when somebody gets stuck or it takes too long. node test/first.cjs [players,players]
const L = require('./lib.cjs'),
 fs = require('fs');
const LIM = {gate: 240, station: 420, end: 430, fight: 360};
L.run(async b => {
 L.build();
 await Promise.all(
  (process.argv[2] || '1,4').split(',').map(async n => {
   const p = await L.page(b, 200, 120);
   for (const f of ['bot.js', 'first.js']) await p.evaluate(fs.readFileSync(__dirname + '/' + f, 'utf8'));
   const t = Date.now(),
    r = await p.evaluate(([n, l]) => first(n, l), [+n, LIM]);
   console.log(`== ${n} players, ${((Date.now() - t) / 1000).toFixed(0)}s to play`, JSON.stringify(r.at), '\n  ' + r.ev.join('\n  '));
   if (r.why) L.fail(`${n} players: ${r.why}. ` + JSON.stringify({T: r.T, s: r.s, mode: r.mode, goal: r.goal, people: r.people}));
   if (!r.why && !(r.at.fight <= LIM.fight)) console.log(`  note: ${n} players met no enemy before the station`);
   await p.close();
  })
 );
});
