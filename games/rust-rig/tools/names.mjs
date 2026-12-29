// Is a name that new code uses already taken? Twice on 29 Dec one field had two owners that pulled it against each other
// (p.sv: scanner and wide picture. m.lk: timer for detail and where an infected looks). Nothing breaks loudly then, it just feels wrong.
//   node tools/names.mjs            new lines since origin/main        node tools/names.mjs <commit>   since that commit
//   node tools/names.mjs m.gaze     who uses this name already?
// It lists every field (m.x, p.x, G.x ...) that a NEW line writes and that OLD code in the same file or another one already wrote.
// A name on the list is not always a fault: often the new line belongs to the old owner. Somebody has to look, that is all it asks.
import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
const git = (...a) => execFileSync('git', a, {encoding: 'utf8', maxBuffer: 1 << 28}),
 arg = process.argv[2] || 'origin/main',
 WRITES = /\b(m|p|q|r|G|TR|HU|T)\.([A-Za-z_$][\w$]*)\s*(?:=(?!=)|\+=|-=|\*=|\?\?=|\|\|=)/g,
 same = o => (o === 'q' || o === 'r' ? 'p' : o);
if (/^\w+\.\w+$/.test(arg) && !arg.startsWith('origin')) {
 const [o, n] = arg.split('.'),
  re = new RegExp(`\\b${o}\\.${n.replace('$', '\\$')}\\b`);
 for (const f of readdirSync('src'))
  readFileSync('src/' + f, 'utf8')
   .split('\n')
   .forEach((l, i) => re.test(l) && console.log(`src/${f}:${i + 1}: ${l.trim().slice(0, 130)}`));
} else {
 const now = {};
 let file = '',
  line = 0;
 for (const l of git('diff', '-U0', '--relative', arg, '--', 'src').split('\n')) {
  if (l.startsWith('+++ ')) file = l.slice(6);
  else if (l.startsWith('@@')) line = +l.match(/\+(\d+)/)[1] - 1;
  else if (l.startsWith('+')) {
   line++;
   for (const [, o, n] of l.matchAll(WRITES)) (now[same(o) + '.' + n] ??= []).push(`${file}:${line}`);
  }
 }
 const old = {};
 for (const f of git('ls-tree', '-r', '--name-only', arg, 'src')
  .split('\n')
  .filter(f => f.endsWith('.js'))) {
  git('show', `${arg}:./${f}`)
   .split('\n')
   .forEach((l, i) => {
    for (const [, o, n] of l.matchAll(WRITES)) (old[same(o) + '.' + n] ??= []).push(`${f}:${i + 1}`);
   });
 }
 let k = 0;
 for (const [n, at] of Object.entries(now))
  if (old[n])
   (k++,
    console.log(
     `${n.padEnd(12)} new in ${at.slice(0, 3).join(', ')}   already written in ${old[n].slice(0, 5).join(', ')}${old[n].length > 5 ? ' and ' + (old[n].length - 5) + ' more' : ''}`
    ));
 console.log(k ? `${k} names have been there before: is it really the same thing?` : 'no name is used twice');
}
