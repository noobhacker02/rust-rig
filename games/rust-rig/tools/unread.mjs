// Which switches are written and never read? TR.flick was set in five places and read nowhere: the headlights that should die at every hunt
// never did, since the first version (MISTAKES.md nr 13). Nothing breaks when that happens, there is just something missing.
//   node tools/unread.mjs      lists every G.x, TR.x, m.x, p.x ... in src that is only ever written
// Not every name on the list is a fault (three.js reads some of them itself, tests read others). Somebody has to look, that is all it asks.
import {readdirSync, readFileSync} from 'node:fs';
const W = {},
 read = new Set(),
 // three.js reads these by itself
 THREE = new Set(
  'visible receiveShadow castShadow frustumCulled needsUpdate matrixWorldNeedsUpdate vertexColors intensity distance emissiveIntensity envMapIntensity bindMode renderOrder matrixAutoUpdate'.split(
   ' '
  )
 );
for (const f of readdirSync('src').filter(f => f.endsWith('.js')))
 readFileSync('src/' + f, 'utf8')
  .split('\n')
  .forEach((l, i) => {
   const c = l.replace(/\/\/.*$/, '');
   for (const [, o, n, w] of c.matchAll(/\b(G|TR|HU|CH|HAUL|DROP|YARD|DOG|B|VI|FOL|m|p|r|c)\.(\w+)\b(\s*(?:=(?!=|>)|\|\|=|\?\?=))?/g))
    w ? (W[o + '.' + n] ??= []).push(`${f}:${i + 1}`) : read.add(n);
   for (const [, a] of c.matchAll(/\{([^{}]*)\}\s*=\s*\w+/g)) for (const n of a.match(/\w+/g) || []) read.add(n);
  });
const bad = Object.keys(W).filter(k => !read.has(k.split('.')[1]) && !THREE.has(k.split('.')[1]));
for (const k of bad.sort()) console.log(`${k.padEnd(14)} written in ${W[k].slice(0, 5).join(', ')}, read nowhere`);
console.log(bad.length ? `${bad.length} names are written and never read` : 'every name that is written is read somewhere');
