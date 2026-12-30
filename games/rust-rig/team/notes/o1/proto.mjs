// makes the trial copy: proto/src = src of o1 plus the changes below. node proto.mjs && (cd proto && node build.mjs test/out/proto.html)
import {readFileSync, writeFileSync, cpSync, rmSync, copyFileSync} from 'node:fs';
const A = '/tmp/claude-0/s/931595994763/scratchpad/o1/games/rust-rig/', B = '/tmp/claude-0/s/931595994763/scratchpad/o1-work/proto/';
rmSync(B + 'src', {recursive: true, force: true});
cpSync(A + 'src', B + 'src', {recursive: true});
copyFileSync('/tmp/claude-0/s/931595994763/scratchpad/o1-work/open_proto.js', B + 'src/open.js');
let n = 0;
const ed = (f, ...L) => { let t = readFileSync(B + 'src/' + f, 'utf8'); for (const [a, b, all] of L) { if (!t.includes(a)) throw Error(f + ': not found: ' + a.slice(0, 80)); t = all ? t.replaceAll(a, b) : t.replace(a, () => b); n++; } writeFileSync(B + 'src/' + f, t); };
ed('world.js',
 ["import {desert} from './desert.js';", "import {desert} from './desert.js';\nimport * as OP from './open.js';\nimport {edge} from './open.js';\nexport {edge};\nimport {scene as SCN} from './look.js';"],
 ['const X0 = -116,', 'const X0 = -340,'], [' NX = 117,', ' NX = 341,'],
 ['let y = ry + k * n + smooth(58, 100, d) * 28 -', 'const E = edge(s);\n let y = ry + k * n + OP.wide(x, s, d, E) + smooth(E - 16, E + 26, d) * 28 -'],
 // the ways are level: a few rounds of smoothing near them
 ['const kerb = (x, s) =>', `{
 const j0 = floor((Z0 - 440) / C), j1 = floor((Z0 + 345) / C), W = new Float32Array(NX * (j1 - j0)).fill(99);
 for (let j = j0; j < j1; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * C, s = -(Z0 - j * C); if (abs(x - roadX(s)) > 12) W[(j - j0) * NX + i] = OP.wayD(x, s); }
 for (let n = 0; n < 36; n++) { const G = H.slice(j0 * NX, j1 * NX); for (let j = 1; j < j1 - j0 - 1; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i; if (W[o] > 12) continue; const m = 1 - smooth(1, 12, W[o]); H[j0 * NX + o] = lerp(G[o], (G[o - 1] + G[o + 1] + G[o - NX] + G[o + NX]) / 4, m); } }
}
const kerb = (x, s) =>`],
 ['o.x = clamp(o.x, rx - 74, rx + 74);', 'const E_ = edge(-o.z);\n o.x = clamp(o.x, rx - E_, rx + E_);'],
 // the ground in tiles
 [`for (let j0 = 0; j0 < NZ - 1; j0 += 20) {
  const n = min(20, NZ - 1 - j0),`, `OP.farLand(root, ground, SCN);
 OP.lights(root, ground, SCN);
 for (let j0 = 0; j0 < NZ - 1; j0 += 20) for (let i0 = 0; i0 < NX - 1; i0 += 20) {
  const xa = X0 + i0 * C, sa = -Z0 + j0 * C, e0 = min(abs(xa - roadX(sa)), abs(xa + 40 - roadX(sa)));
  if (e0 > max(edge(sa), edge(sa + 40)) + 46) continue;
  const n = min(20, NZ - 1 - j0),`],
 ['for (let i = 0; i < NX; i++) {\n    const x = X0 + i * C,\n     z = Z0 - (j0 + j) * C;', 'for (let i = i0; i <= i0 + 20; i++) {\n    const x = X0 + i * C,\n     z = Z0 - (j0 + j) * C;'],
 ['Tr.push(1 - smooth(0.6, 3, trailD(x, -z)));', 'Tr.push(max(1 - smooth(0.6, 3, trailD(x, -z)), -z < 345 ? 1 - smooth(-1.2, 1.4, OP.wayD(x, -z)) : 0));'],
 [`for (let i = 0; i < NX - 1; i++) {
    const a = j * NX + i;
    I.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX);`, `for (let i = 0; i < 20; i++) {
    const a = j * 21 + i;
    I.push(a, a + 1, a + 21, a + 1, a + 22, a + 21);`],
 ['XC.push({g: m, s0: -Z0 + j0 * C, s1: -Z0 + (j0 + n) * C});', 'XC.push({g: m, s0: -Z0 + j0 * C, s1: -Z0 + (j0 + n) * C, x0: xa, x1: xa + 40});'],
 // plants in squares
 ['const k = floor(o.s / len);', 'const k = o.wide ? floor(o.s / 44) * 1000 + floor(o.x / 44) : floor(o.s / len);'],
 ['XC.push({g: m, s0: s0 - 3, s1: s1 + 3, d: far, w: near && abs(near), far_: near < 0, o: len < 50 ? -1 : 9});', 'let x0, x1;\n  if (a[0].wide) { x0 = 1e9; x1 = -1e9; for (const o of a) ((x0 = min(x0, o.x)), (x1 = max(x1, o.x))); }\n  XC.push({g: m, s0: s0 - 3, s1: s1 + 3, x0, x1, d: far, w: near && abs(near), far_: near < 0, o: len < 50 ? -1 : 9});'],
 [' for (const L of [D, K, GR, GD, GS, BU, FE, DR, CA, ...hd.map(h => h.L)]) mow(L);', ` OP.sow(roadX, clear, (k, x, s, R, u) => {
  const o = {x, s, r: R() * 6.28, wide: 1};
  if (k === 'grass') GD.push({...o, k: u(0.55, 1.4)});
  else if (k === 'rock') { const q = 0.3 + R() * R() * 2.2; K.push({...o, k: q, d: q * 0.25, rx: R()}); if (q > 0.7) circ(x, -s, q * 0.75, {tall: q > 1.7}); }
  else if (k === 'hoodoo') { const q = u(0.8, 3); hd[(R() * 3) | 0].L.push({...o, k: q, ky: u(0.8, 1.4), d: 0.4}); circ(x, -s, 2.1 * q); }
  else if (k === 'saguaro') { const q = u(0.7, 1.5); CA.push({...o, k: q}); circ(x, -s, 0.36 * q, {tall: false}); }
  else if (k === 'dead') D.push({...o, k: u(0.7, 1.4)});
  else (OP.WIDE_ ??= []).push?.([k, x, s, R(), R()]);
 });
 for (const L of [D, K, GR, GD, GS, BU, FE, DR, CA, ...hd.map(h => h.L)]) mow(L);`]
);
ed('open.js', ['export const edge =', 'export const WIDE_ = [];\nexport const edge =']);
ed('world.js', ['else (OP.WIDE_ ??= []).push?.([k, x, s, R(), R()]);', 'else OP.WIDE_.push([k, x, s, R(), R()]);']);
ed('desert.js', ["import {ground, roadX, collide} from './world.js';", "import {ground, roadX, collide} from './world.js';\nimport {WIDE_} from './open.js';"],
 [' for (const k in K) mow(K[k]);\n Object.assign(DESERT', ` for (const [k, x, s, a, b] of WIDE_) {
  if (collide({x, z: -s}, 0.8)) continue;
  const o = {x, s, r: a * 6.283, wide: 1};
  if (k === 'pear') K.pear.push({...o, k: 0.75 + b * 0.6, w: 0.6});
  else if (k === 'joshua') { const q = 0.8 + b * 0.6; K[a < 0.5 ? 'ja' : 'jb'].push({...o, k: q, w: 0.8}); circ(x, -s, 0.24 * q); }
  else { const q = 0.45 + b * 1.1; K[a < 0.5 ? 'sa' : 'sb'].push({...o, k: q, w: 1.3 * q, d: 0.12 * q, lie: 1}); circ(x, -s, 1.05 * q, {tall: false}); }
 }
 for (const k in K) mow(K[k]);
 Object.assign(DESERT`]);
ed('places.js',
 // seen from the side too
 [`  for (let i = 0; i < eyes.length && !v; i++) {
   const s = -eyes[i].z;
   v = s > c.s0 - d && s < c.s1 + d;
  }`, `  for (let i = 0; i < eyes.length && !v; i++) {
   const s = -eyes[i].z;
   v = s > c.s0 - d && s < c.s1 + d && (c.x0 === undefined || (eyes[i].x > c.x0 - d && eyes[i].x < c.x1 + d));
  }`],
 ['if (s > c.s0 - c.w && s < c.s1 + c.w && Math.abs(e.x - roadX(s)) > c.o) v = true;', 'if (s > c.s0 - c.w && s < c.s1 + c.w && Math.abs(e.x - roadX(s)) > c.o && (c.x0 === undefined || (e.x > c.x0 - c.w && e.x < c.x1 + c.w))) v = true;'],
 ['const k = siteAt(24, 42, -1).at(0, -1.2, 0, 0.55),', 'const k = siteAt(34, roadX(34) + 196, -1).at(0, -1.2, 0, 0.55),']
);
ed('truck.js', ['if (abs(TR.p.x - rx) > 68) {', 'if (abs(TR.p.x - rx) > WD.edge(-TR.p.z) - 6) {'], ['TR.p.x = rx + sign(TR.p.x - rx) * 68;', 'TR.p.x = rx + sign(TR.p.x - rx) * (WD.edge(-TR.p.z) - 6);']);
ed('objects.js', ['p.x = clamp(p.x, rx - 74, rx + 74);', 'p.x = clamp(p.x, rx - WD.edge(-p.z), rx + WD.edge(-p.z));']);
ed('players.js', ['new V.PerspectiveCamera(72, 1, 0.045, 260)', 'new V.PerspectiveCamera(72, 1, 0.045, 1000)']);
ed('main.js', ['const cab = new V.PerspectiveCamera(66, 1, 0.05, 260);', 'const cab = new V.PerspectiveCamera(66, 1, 0.05, 1000);']);
console.log('changed', n, 'places');
