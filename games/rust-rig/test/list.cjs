// Is every test on the list of tests that GitHub runs? On 28 Dec one was red for a day and nobody saw it, because it was not on the list.
// And is every name in the code there? A forgotten import is no error for the bundler, only for whoever plays (30 Dec).
// And is there nothing in the repository that a virus scanner would not like (tools/safe.mjs, 30 Dec)?
//   node test/list.cjs
const fs = require('fs'),
 path = require('path'),
 tool = f => require('child_process').spawnSync('node', [path.join(__dirname, '../tools', f)], {encoding: 'utf8'}),
 names = tool('unknown.mjs'),
 safe = tool('safe.mjs');
const yml = fs.readFileSync(path.join(__dirname, '../../../.github/workflows/rust-rig.yml'), 'utf8'),
 // not tests: the tool box, four cameras, this file
 NOT = ['lib.cjs', 'shot.cjs', 'strip.cjs', 'handview.cjs', 'lightview.cjs', 'list.cjs'];
const all = fs.readdirSync(__dirname).filter(f => f.endsWith('.cjs') && !NOT.includes(f)),
 gone = all.filter(f => !yml.includes('test/' + f)),
 dead = [...yml.matchAll(/test\/([\w-]+\.cjs)/g)].map(m => m[1]).filter(f => !fs.existsSync(path.join(__dirname, f)));
for (const f of gone) console.log('FAIL GitHub never runs ' + f);
for (const f of dead) console.log('FAIL GitHub wants to run ' + f + ', which is not there');
console.log(names.stdout.trim().replace(/^(RED|GREEN): /m, 'names: ') + names.stderr.slice(0, 400));
console.log(safe.stdout.trim().replace(/^(RED|GREEN): /m, 'safe: ') + safe.stderr.slice(0, 400));
console.log(gone.length + dead.length || names.status || safe.status ? 'RED' : 'GREEN: ' + all.length + ' tests, all on the list');
process.exit(gone.length + dead.length || names.status || safe.status ? 1 : 0);
