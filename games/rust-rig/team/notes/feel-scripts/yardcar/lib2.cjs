const path = require('path'), fs = require('fs');
const L = require('/tmp/claude-0/s/931595994763/scratchpad/b3/games/rust-rig/test/lib.cjs');
exports.L = L;
exports.go = (f, w = 320, h = 180, seed = 5, arg) => L.run(async b => {
 const p = await L.page(b, w, h, seed);
 await p.evaluate(fs.readFileSync(__dirname + '/h.js', 'utf8'));
 await f(p);
});
exports.print = r => { for (const t of r.did) console.log(t); for (const t of r.bad) console.log('BAD ' + t); };
