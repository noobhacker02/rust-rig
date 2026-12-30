// Is there a name in src that nobody has made? The bundler says nothing about a forgotten import: the game stops in the middle of a picture.
//   node tools/unknown.mjs
import {readFileSync, readdirSync} from 'fs';
import {fileURLToPath} from 'url';
import acorn from 'prettier/plugins/acorn';
const SRC = fileURLToPath(new URL('../src/', import.meta.url));
// what the browser and the language bring along
const HERE = new Set(
 `undefined NaN Infinity globalThis window document navigator location screen performance console localStorage requestAnimationFrame cancelAnimationFrame
 setTimeout clearTimeout setInterval clearInterval queueMicrotask matchMedia addEventListener removeEventListener dispatchEvent getComputedStyle devicePixelRatio innerWidth innerHeight
 Object Array String Number Boolean Symbol Math JSON Date RegExp Map Set WeakMap WeakSet Promise Proxy Reflect Error TypeError RangeError BigInt
 Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array Float32Array Float64Array ArrayBuffer DataView
 parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent atob btoa structuredClone
 AudioContext webkitAudioContext OfflineAudioContext AudioBuffer Audio Image ImageData OffscreenCanvas Blob File FileReader URL Response fetch crypto Event KeyboardEvent PointerEvent
 HTMLElement DecompressionStream TextDecoder TextEncoder WebGL2RenderingContext AbortController history alert confirm self name`.split(/\s+/)
);
const FN = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']),
 BLOCK = new Set(['Program', 'BlockStatement', 'ForStatement', 'ForInStatement', 'ForOfStatement', 'SwitchStatement', 'CatchClause', 'StaticBlock']);
const kids = n =>
 Object.entries(n)
  .filter(([k]) => k !== 'range' && k !== 'loc' && k !== 'comments' && k !== 'tokens')
  .flatMap(([, v]) => (Array.isArray(v) ? v : [v]))
  .filter(v => v && typeof v.type === 'string');
/** the names a pattern makes */
const made = (p, out = []) => {
 if (!p) return out;
 if (p.type === 'Identifier') out.push(p.name);
 else if (p.type === 'ObjectPattern') p.properties.forEach(q => made(q.type === 'RestElement' ? q.argument : q.value, out));
 else if (p.type === 'ArrayPattern') p.elements.forEach(q => made(q, out));
 else if (p.type === 'AssignmentPattern') made(p.left, out);
 else if (p.type === 'RestElement') made(p.argument, out);
 return out;
};
let bad = 0;
/** what the cars, the bodies and all other classes can do. A field with such a name on one of them takes it away: `c.fit = {}` for the cap of a tank, and
 *  `c.fit('ram')` stopped the game for whoever filled a car up first (30 Dec) */
const CAN = {},
 OWNER = {c: 'Car', car: 'Car', b: 'Body', body: 'Body'};
for (const f of readdirSync(SRC).filter(f => f.endsWith('.js')))
 for (const c of acorn.parsers.acorn.parse(readFileSync(SRC + f, 'utf8'), {filepath: f}).body) {
  const d = c.declaration || c;
  if (d.type === 'ClassDeclaration')
   CAN[d.id.name] = new Set(d.body.body.filter(m => m.type === 'MethodDefinition' && m.kind === 'method').map(m => m.key.name));
 }
for (const f of readdirSync(SRC).filter(f => f.endsWith('.js'))) {
 const text = readFileSync(SRC + f, 'utf8'),
  tree = acorn.parsers.acorn.parse(text, {filepath: f}),
  lineOf = i => text.slice(0, i).split('\n').length,
  told = new Set();
 // what is made in a block, without going into the blocks inside. var belongs to the whole function
 const put = (n, S, F) => {
  for (const k of kids(n)) {
   if (k.type === 'VariableDeclaration') k.declarations.forEach(d => made(d.id).forEach(x => (k.kind === 'var' ? F : S).add(x)));
   if (k.type === 'FunctionDeclaration' || k.type === 'ClassDeclaration') S.add(k.id?.name);
   if (k.type === 'ImportDeclaration') k.specifiers.forEach(s => S.add(s.local.name));
   if (k.type === 'ExportNamedDeclaration' || k.type === 'ExportDefaultDeclaration') put(k, S, F);
   if (!FN.has(k.type) && !BLOCK.has(k.type) && k.type !== 'VariableDeclaration') put(k, S, F);
   else if (BLOCK.has(k.type)) vars(k, F);
  }
 };
 const vars = (n, F) => {
  for (const k of kids(n)) {
   if (k.type === 'VariableDeclaration' && k.kind === 'var') k.declarations.forEach(d => made(d.id).forEach(x => F.add(x)));
   if (!FN.has(k.type)) vars(k, F);
  }
 };
 const walk = (n, C, up, key) => {
  if (FN.has(n.type)) {
   const S = new Set(n.type === 'ArrowFunctionExpression' ? [] : ['arguments', n.id?.name]);
   n.params.forEach(p => made(p).forEach(x => S.add(x)));
   C = [S, ...C];
  } else if (n.type === 'ClassExpression' && n.id) C = [new Set([n.id.name]), ...C];
  if (BLOCK.has(n.type)) {
   const S = new Set(n.type === 'CatchClause' ? made(n.param) : []);
   put(n, S, C.find(c => c.has('arguments')) || S);
   C = [S, ...C];
  }
  if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed) {
   const o = n.left.object,
    who = o.type === 'Identifier' ? o.name : o.type === 'MemberExpression' && !o.computed ? o.property.name : '';
   if (CAN[OWNER[who]]?.has(n.left.property.name)) {
    bad++;
    console.log(
     `FAIL ${f}:${lineOf(n.range?.[0] ?? n.start)} ${who}.${n.left.property.name} is something every ${OWNER[who]} can do, and here it is written over`
    );
   }
  }
  if (n.type === 'Identifier') {
   if (C.some(c => c.has(n.name)) || HERE.has(n.name) || told.has(n.name)) return;
   told.add(n.name);
   bad++;
   console.log(`FAIL ${f}:${lineOf(n.range?.[0] ?? n.start)} nobody has made ${n.name}`);
   return;
  }
  for (const [k, v] of Object.entries(n)) {
   if (k === 'range' || k === 'loc' || k === 'comments' || k === 'tokens') continue;
   // names that are only labels, keys or what another file calls it
   if ((k === 'property' && n.type === 'MemberExpression' && !n.computed) || (k === 'key' && !n.computed) || k === 'label' || k === 'meta') continue;
   if (
    n.type === 'ImportDeclaration' ||
    (n.type === 'ExportNamedDeclaration' && n.source) ||
    n.type === 'ExportAllDeclaration' ||
    (n.type === 'ExportSpecifier' && k === 'exported')
   )
    continue;
   for (const q of Array.isArray(v) ? v : [v]) if (q && typeof q.type === 'string') walk(q, C, n, k);
  }
 };
 walk(tree, [], null, '');
}
console.log(bad ? `RED: ${bad} names nobody has made, or that are taken` : 'GREEN: every name in src is there');
process.exit(bad ? 1 : 0);
