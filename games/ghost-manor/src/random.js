// Houses made by chance. One number is one house: the same number always gives the same one, here and in Roblox.
// How: cut the ground into rooms, join them with doors, put levers and lamps on the walls, then furnish each room by its kind.
import {BLOCKS, ROOMS, PAPER, LEVERS, LIGHTS, GLOWS, DOORS, HANGING, SPAWN, HOUSE, H, W, D, G, DW, add, empty, shells, wall, pane, rug, shelf, table, picture, sconce, put, row} from './mapdata.js';
import {KINDS} from './props.js';
export const LAMPS = 11; // lamps with shadows. Not one more: weak graphics cards take no more
const PI = Math.PI;
const dice = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const NAME = [['Wobble', 'Creak', 'Grumble', 'Pickle', 'Mumble', 'Cobweb', 'Crooked', 'Moth', 'Thunder', 'Whisker', 'Goose', 'Turnip'], ['bottom', 'wick', 'stone', 'shire', 'ford', 'thorpe', 'worth', 'mere'], ['Manor', 'Hall', 'House', 'Lodge', 'Court']];
/** how far a thing reaches to each side */
const reach = k => { let x = 0, z = 0; for (const p of KINDS[k].parts) { x = Math.max(x, Math.abs(p[1]) + p[4] / 2); z = Math.max(z, Math.abs(p[3]) + p[6] / 2); } return [Math.min(x, 4), Math.min(z, 4)]; };
export const chance = seed => {
 empty(); const R = dice(seed), rnd = (a, b) => a + R() * (b - a), int = (a, b) => Math.floor(rnd(a, b + 1)), pick = l => l[Math.floor(R() * l.length)], mix = l => { l = [...l]; for (let i = l.length; i-- > 1; ) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, step = (v, s = 0.5) => Math.round(v / s) * s;
 HOUSE.seed = seed; HOUSE.name = pick(NAME[0]) + pick(NAME[1]) + ' ' + pick(NAME[2]);
 // ---- rooms: cut the biggest piece until there are enough
 let cells = [[-W, -D, W, D]]; const count = int(5, 7), area = c => (c[2] - c[0]) * (c[3] - c[1]);
 while (cells.length < count) {
  cells.sort((a, b) => area(b) - area(a)); const i = cells.findIndex(c => Math.max(c[2] - c[0], c[3] - c[1]) >= 52); if (i < 0) break;
  const c = cells.splice(i, 1)[0], w = c[2] - c[0], d = c[3] - c[1], along = w > d * 1.15 || (w > d * 0.87 && R() < 0.5) ? 0 : 1, l = along ? d : w, at = c[along] + 2 * Math.round(rnd(26, l - 26) / 2);
  const a = [...c], b = [...c]; a[along + 2] = at; b[along] = at; cells.push(a, b);
 }
 cells.sort((a, b) => area(b) - area(a));
 const kinds = ['hall', ...mix(['library', 'dining', 'study', 'lounge', 'kitchen', 'bedroom', 'music'])], papers = mix(['paperRed', 'paperGreen', 'paperGold', 'paperCream', 'paperRed', 'paperGold', 'paperGreen']);
 cells.forEach((c, i) => { ROOMS[kinds[i]] = c; PAPER[kinds[i]] = papers[i]; }); shells();
 const names = Object.keys(ROOMS);
 // ---- walls. Every side of every room keeps a list of what is taken on it and what stands on the floor
 const floor = []; // [x0, z0, x1, z1, kind]
 const sides = names.flatMap(n => { const [x0, z0, x1, z1] = ROOMS[n]; return [
  {n, k: 'N', ax: 'z', s: 1, at: z0 + (z0 > -D ? 0.5 : 0), a: x0 + 0.6, b: x1 - 0.6, out: z0 === -D}, {n, k: 'S', ax: 'z', s: -1, at: z1 - (z1 < D ? 0.5 : 0), a: x0 + 0.6, b: x1 - 0.6, out: z1 === D},
  {n, k: 'W', ax: 'x', s: 1, at: x0 + (x0 > -W ? 0.5 : 0), a: z0 + 0.6, b: z1 - 0.6, out: x0 === -W}, {n, k: 'E', ax: 'x', s: -1, at: x1 - (x1 < W ? 0.5 : 0), a: z0 + 0.6, b: z1 - 0.6, out: x1 === W}].map(q => ({...q, used: []})); });
 const shut = (a, b, l, pad = 0) => l.some(([c, d]) => a < d + pad && b > c - pad);
 const box = (q, u, w, t0, t1) => (q.ax === 'z' ? [u - w / 2, Math.min(q.at + q.s * t0, q.at + q.s * t1), u + w / 2, Math.max(q.at + q.s * t0, q.at + q.s * t1)] : [Math.min(q.at + q.s * t0, q.at + q.s * t1), u - w / 2, Math.max(q.at + q.s * t0, q.at + q.s * t1), u + w / 2]);
 const free = (r, pad, skip) => !floor.some(f => f[4] !== skip && r[0] < f[2] + pad && r[2] > f[0] - pad && r[1] < f[3] + pad && r[3] > f[1] - pad);
 const inside = (r, n, m = 0.8) => { const c = ROOMS[n]; return r[0] >= c[0] + m && r[1] >= c[1] + m && r[2] <= c[2] - m && r[3] <= c[3] - m; };
 // ---- doors: first so many that every room can be reached, then more, so that nobody is trapped
 const edges = [];
 for (let i = 0; i < names.length; i++) for (let j = 0; j < names.length; j++) { if (i === j) continue; const a = ROOMS[names[i]], b = ROOMS[names[j]];
  if (a[2] === b[0]) { const lo = Math.max(a[1], b[1]), hi = Math.min(a[3], b[3]); if (hi > lo) edges.push({ax: 'z', at: a[2], lo, hi, neg: names[i], pos: names[j]}); }
  if (a[3] === b[1]) { const lo = Math.max(a[0], b[0]), hi = Math.min(a[2], b[2]); if (hi > lo) edges.push({ax: 'x', at: a[3], lo, hi, neg: names[i], pos: names[j]}); } }
 const group = Object.fromEntries(names.map(n => [n, n])), exits = Object.fromEntries(names.map(n => [n, 0])), find = n => (group[n] === n ? n : find(group[n]));
 const able = mix(edges.filter(e => e.hi - e.lo >= 15)), give = e => { e.door = step(rnd(e.lo + 6.5, e.hi - 6.5), 1); exits[e.neg]++; exits[e.pos]++; };
 for (const e of able) if (find(e.neg) !== find(e.pos)) { group[find(e.neg)] = find(e.pos); give(e); }
 for (const e of able) if (!e.door && e.door !== 0 && (Math.min(exits[e.neg], exits[e.pos]) < 2 || R() < 0.45)) give(e);
 for (const n of names) { const [x0, z0, x1, z1] = ROOMS[n]; if (z0 === -D) wall('x', -D - 0.5, x0, x1, [], n); if (z1 === D) wall('x', D + 0.5, x0, x1, [], null, n); if (x0 === -W) wall('z', -W - 0.5, z0, z1, [], n); if (x1 === W) wall('z', W + 0.5, z0, z1, [], null, n); }
 let swing = 0;
 for (const e of edges) {
  const has = e.door !== undefined; wall(e.ax, e.at, e.lo, e.hi, has ? [e.door] : [], e.pos, e.neg);
  if (!has) continue;
  floor.push(e.ax === 'x' ? [e.door - 4, e.at - 7, e.door + 4, e.at + 7, 'door'] : [e.at - 7, e.door - 4, e.at + 7, e.door + 4, 'door']);
  for (const [n, k] of [[e.pos, e.ax === 'x' ? 'N' : 'W'], [e.neg, e.ax === 'x' ? 'S' : 'E']]) sides.find(q => q.n === n && q.k === k).used.push([e.door - 5, e.door + 5]);
  if (swing < 4 && R() < 0.5) { swing++; DOORS.push(e.ax === 'x' ? {p: [e.door - 3.3, 0, e.at], len: 6.6, ax: 'x'} : {p: [e.at, 0, e.door - 3.3], len: 6.6, ax: 'z'}); }
 }
 /** a place on a wall of this room: len along the wall, deep into the room (0: hangs on the wall), gap: how much air to other things on the floor */
 const spot = (n, len, deep, {tall = true, gap = 4.4, out, room = 0, tries = 60} = {}) => {
  const l = sides.filter(q => q.n === n && (out === undefined || q.out === out) && q.b - q.a > len + 1); if (!l.length) return null;
  for (let i = 0; i < tries; i++) {
   const q = pick(l), u = step(rnd(q.a + len / 2 + 0.4, q.b - len / 2 - 0.4)); if (tall && shut(u - len / 2, u + len / 2, q.used, 0.3)) continue;
   const r = box(q, u, len, 0, deep + room); if (deep) { if (!inside(r, n, 0)) continue; if (floor.some(f => { const p = f[4] === q.k + n ? 0.5 : f[4] === 'door' ? 0.2 : gap; return r[0] < f[2] + p && r[2] > f[0] - p && r[1] < f[3] + p && r[3] > f[1] - p; })) continue; floor.push([...box(q, u, len, 0, deep + room), q.k + n]); }
   if (tall) q.used.push([u - len / 2, u + len / 2]);
   const at = (t, du = 0) => (q.ax === 'z' ? [u + du, q.at + q.s * t] : [q.at + q.s * t, u + du]), nx = q.ax === 'x' ? q.s : 0, nz = q.ax === 'z' ? q.s : 0;
   /** a block: along the wall, bottom, how far from the wall, length, height, depth */
   const f = (m, du, y, t, w, h, d, o) => { const [x, z] = at(t + d / 2, du); return q.ax === 'z' ? add(m, x, y, z, w, h, d, o) : add(m, x, y, z, d, h, w, o); };
   return {q, u, at, f, nx, nz, ax: q.ax, s: q.s, lever: Math.atan2(nx, nz), face: Math.atan2(-nx, -nz)};
  }
  return null;
 };
 // ---- levers: each in a room of its own, as far as there are rooms, with space to stand
 const TITLE = {hall: 'Hall', library: 'Library', dining: 'Dining room', study: 'Study', lounge: 'Lounge', kitchen: 'Kitchen', bedroom: 'Bedroom', music: 'Music room'}, seen = {};
 for (const n of [...mix(names.filter(n => n !== 'hall')), 'hall', ...names]) {
  if (LEVERS.length === 5) break; const p = spot(n, 4, 5.5); if (!p) continue; const [x, z] = p.at(0.8); seen[n] = (seen[n] || 0) + 1;
  LEVERS.push({n: TITLE[n] + (seen[n] > 1 ? ' ' + seen[n] : ''), p: [x, 4.6, z], r: p.lever});
 }
 // ---- fire and lamps
 const lamp = (n, name, x, y, z, i, c = 0xffb45e, o = {}) => { const [x0, z0, x1, z1] = ROOMS[n], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, far = Math.hypot(Math.max(x1 - x, x - x0), Math.max(z1 - z, z - z0)); LIGHTS.push({n: name, p: [x, y, z], aim: [cx + (cx - x) * 0.45, o.y || 4.5, cz + (cz - z) * 0.45], c, i: i * Math.max(0.55, (far / 46) ** 1.3) * ({paperCream: 0.85, paperRed: 1, paperGreen: 1.1, paperGold: 1.1}[PAPER[n]] || 1), a: o.a || 1.3, far: Math.min(62, far + 8), ...o}); };
 const hang = (n, y, i) => { const [x0, z0, x1, z1] = ROOMS[n], x = (x0 + x1) / 2, z = (z0 + z1) / 2; HANGING.push({n, p: [x, 0, z], y}); LIGHTS.push({n, p: [x, y + 0.2, z], aim: [x, 0, z + 0.3], c: 0xffc27a, i, a: 1.33, far: 48, on: n}); };
 hang('hall', 13, 900);
 if (ROOMS.dining) hang('dining', 11.2, 480);
 if (ROOMS.lounge) {
  const p = spot('lounge', 15, 4, {room: 4});
  if (p) {
   const {f} = p; for (const s of [-1, 1]) f('stone', s * 6, 0, 0, 2.6, 8, 3.2); f('stone', 0, 6, 0, 14.6, 2, 3.4); f('stone', 0, 8, 0, 16, 0.7, 4.4); f('stone', 0, 8.7, 0, 11, H - 8.7, 2.2); f('black', 0, 0, 0, 10, 6, 0.6); f('stone', 0, 0, 2.8, 13, 0.3, 3.6);
   for (let i = 0; i < 4; i++) { const [x, z] = p.at(2 - (i % 2) * 0.5, i % 2 ? 0.8 : -0.8), t = i % 2 ? 0.25 : -0.25; p.ax === 'x' ? add('log', x, 0.4 + (i > 1 ? 0.7 : 0), z, 0.7, 0.7, 5.5, {r: t, ...G}) : add('log', x, 0.4 + (i > 1 ? 0.7 : 0), z, 5.5, 0.7, 0.7, {r: t, ...G}); }
   const [gx, gz] = p.at(2), [lx, lz] = p.at(3.5); GLOWS.push({p: [gx, 1.9, gz], s: 7, c: 0xff7a2a, fire: 1, ax: p.ax}); lamp('lounge', 'fire', lx, 2.6, lz, 2600, 0xff6a24, {a: 1.22, y: 5.5, flick: 0.16}); LIGHTS.at(-1).fire = p;
  }
 }
 // two lamps on the walls of each room, on walls that look at each other if it can be, until there are eleven
 for (let turn = 0; turn < 4 && LIGHTS.length < LAMPS; turn++) for (const n of names) {
  if (LIGHTS.length >= LAMPS || LIGHTS.filter(l => l.of === n || l.n === n || (l.n === 'fire' && n === 'lounge')).length > turn) continue;
  let best = null, far = -1; const old = LIGHTS.filter(l => l.of === n || (l.n === 'fire' && n === 'lounge'));
  for (let i = 0; i < 10; i++) { const p = spot(n, 1.6, 0, {tries: 20}); if (!p) continue; p.q.used.pop(); const [x, z] = p.at(1.6), c = ROOMS[n], e = Math.min(...old.map(l => Math.hypot(l.p[0] - x, l.p[2] - z)), 60) + Math.max(Math.abs(x - (c[0] + c[2]) / 2) / (c[2] - c[0]), Math.abs(z - (c[1] + c[3]) / 2) / (c[3] - c[1])) * 8; if (e > far) { far = e; best = p; } }
  if (!best) continue; best.q.used.push([best.u - 0.8, best.u + 0.8]); const [x, z] = best.at(1.6), [sx, sz] = best.at(1); sconce(sx, 7.6, sz, best.nx, best.nz); lamp(n, n + (turn + 1), x, 8.4, z, 1500, pick([0xffb45e, 0xffa552, 0xffc27a])); LIGHTS.at(-1).of = n;
 }
 while (LIGHTS.length < LAMPS) { const l = LIGHTS.at(-1); LIGHTS.push({...l, n: 'dark' + LIGHTS.length, i: 0, of: ''}); }
 // ---- windows on the outer walls
 for (const n of names) for (let i = 0, m = int(2, 3); i < m; i++) { const p = spot(n, 11.6, 0, {out: true, tries: 25}); if (p) { const [x, z] = p.at(0); pane(x, z, p.ax, p.s, 3); } }
 // ---- people first, so that no furniture stands on them
 { const [x0, z0, x1, z1] = ROOMS.hall, x = (x0 + x1) / 2, z = (z0 + z1) / 2; for (const [a, b] of [[0, 3], [-5, 3], [5, 3], [0, -3], [-5, -3], [5, -3], [-9, 0], [9, 0]]) SPAWN.Hunter.push([x + a, 0, z + b]); floor.push([x - 10.5, z - 5, x + 10.5, z + 5, 'start']); // and the way to the camera of the show
  if (z1 - z > 8) floor.push([x - 7.5, z + 5, x + 7.5, Math.min(z1 - 1, z + 17), 'start']); if (z - z0 > 8 && z - z0 > z1 - z - 0.1) floor.push([x - 7.5, Math.max(z0 + 1, z - 17), x + 7.5, z - 5, 'start']);
  rug(x, z, Math.min(30, x1 - x0 - 10), Math.min(30, z1 - z0 - 10)); }
 // ---- furniture
 const stand = (k, x, z, r = 0, y = 0) => put(k, x, y, z, r), used = [];
 /** a thing somewhere free in the room. gap: air round it */
 const thing = (n, k, gap = 0.5, on) => { const [w, d] = reach(k), m = Math.max(w, d), c = ROOMS[n]; for (let t = 0; t < 40; t++) { const x = step(rnd(c[0] + m + 1, c[2] - m - 1), 0.25), z = step(rnd(c[1] + m + 1, c[3] - m - 1), 0.25), r = [x - m, z - m, x + m, z + m]; if (!free(r, gap)) continue; floor.push([...r, 'thing']); stand(k, x, z, rnd(-PI, PI)); if (on) put(on, x, on === 'helmet' ? 4.53 : 3.05, z, 0); return [x, z]; } return null; };
 /** a thing with its back to a wall */
 const back = (n, k, deep, on, y = 3.05) => { const [w, d] = reach(k), p = spot(n, w * 2 + 0.6, d * 2 + 0.6, {tall: false, gap: 2.4}); if (!p) return null; const [x, z] = p.at(d + 0.7); stand(k, x, z, p.face); if (on) put(on, x, y, z, p.face); return p; };
 /** something big in the middle: tries places, says where. w along x, d along z */
 const middle = (n, w, d, gap = 4.4) => { const c = ROOMS[n]; for (let t = 0; t < 80; t++) { const e = t < 30 ? 0.12 : 0.4, x = step((c[0] + c[2]) / 2 + rnd(-e, e) * (c[2] - c[0] - w)), z = step((c[1] + c[3]) / 2 + rnd(-e, e) * (c[3] - c[1] - d)), r = [x - w / 2, z - d / 2, x + w / 2, z + d / 2]; if (!inside(r, n, 2.5) || !free(r, gap, 'start') || !free(r, 0.4)) continue; floor.push([...r, 'big']); return [x, z]; } return null; };
 const shelves = (n, m) => { for (let i = 0; i < m; i++) { const l = pick([8, 9, 10]), p = spot(n, l + 1, 2.6); if (p) { const [x, z] = p.at(0); shelf(x, z, p.ax, p.s, l); } } };
 const clockAt = n => { const p = spot(n, 3.4, 2.6); if (!p) return; const {f} = p; f('wood', 0, 0, 0.1, 3, 2.6, 2); f('wood', 0, 2.6, 0.3, 2.2, 5, 1.5); f('wood', 0, 7.6, 0.1, 2.8, 2.6, 2); f('trim', 0, 10.2, 0, 3.2, 0.5, 2.3, G); f('clock', 0, 7.95, 2.1, 2, 2, 0.06, {...G, fit: 1}); f('gold', 0, 3.6, 1.82, 0.18, 2.6, 0.12, G); f('gold', 0, 3.3, 1.8, 0.9, 0.9, 0.15, {shape: 'ball', ...G}); };
 const small = ['cup', 'goblet', 'bottle', 'candle', 'photo', 'books', 'plate', 'vase2'];
 /** little things on a top: w by d, at height y */
 const deck = (x, z, w, d, y, list) => { const nx = Math.max(1, Math.floor(w / 1.9)), nz = Math.max(1, Math.floor(d / 1.9)), l = mix(Array.from({length: nx * nz}, (_, i) => i)); list.slice(0, l.length).forEach((k, i) => put(k, x + ((l[i] % nx) - (nx - 1) / 2) * (w / nx), y, z + (Math.floor(l[i] / nx) - (nz - 1) / 2) * (d / nz), k === 'pan' ? 0.4 : step(rnd(-0.5, 0.5), 0.1))); };
 const seat = (k, x, z, dx, dz) => { const [w, d] = reach(k), m = Math.max(w, d) - 0.2, r = [x - m, z - m, x + m, z + m]; if (!free(r, 0.1, 'big')) return; floor.push([...r, 'thing']); stand(k, x, z, Math.atan2(-dx, -dz)); };
 const FURNISH = {
  hall: n => { clockAt(n); for (let i = 0; i < 4; i++) back(n, 'armour', 0, 'helmet', 4.53); back(n, 'side', 0, 'vase'); back(n, 'side', 0, 'plant'); back(n, 'velvet'); back(n, 'plantbig'); back(n, 'plantbig'); thing(n, 'stick', 1.5); thing(n, 'stick', 1.5); thing(n, 'box', 3); back(n, 'stand'); thing(n, 'ball'); shelves(n, 1); },
  library: n => { shelves(n, 5); const m = middle(n, 12, 11); if (m) { const [x, z] = m; rug(x, z, 20, 15, 'rugBlue'); table(x, z, 9, 5); deck(x, z, 7.6, 3.8, 3.2, ['books', 'candle', 'book', 'book2', 'bottle', 'photo', 'books']); seat('chair', x - 1.6, z + 4.3, 0, -1); seat('chair', x + 2, z - 4.3, 0, 1); } back(n, 'velvet'); back(n, 'globe'); thing(n, 'velvet', 2); thing(n, 'stool', 1.5); back(n, 'gramophone'); thing(n, 'stick', 1.5); thing(n, 'stick', 1.5); thing(n, 'ball'); back(n, 'vase2'); },
  dining: n => {
   const c = ROOMS[n], long = c[2] - c[0] >= c[3] - c[1], L = Math.min(20, Math.max(c[2] - c[0], c[3] - c[1]) - 17), m = middle(n, long ? L + 4 : 12, long ? 12 : L + 4);
   if (m) { const [x, z] = m; rug(x, z, long ? L + 8 : 15, long ? 15 : L + 8); table(x, z, long ? L : 6.4, long ? 6.4 : L, 3.7); const k = Math.floor((L - 2) / 4.4); for (let i = 0; i < k; i++) { const u = (i - (k - 1) / 2) * 4.5; for (const s of [-1, 1]) { long ? seat('chair', x + u, z + s * 4.5, 0, -s) : seat('chair', x + s * 4.5, z + u, -s, 0); put('plate', x + (long ? u : s * 2.1), 3.7, z + (long ? s * 2.1 : u)); put(pick(['goblet', 'cup', 'goblet']), x + (long ? u + 1.3 : s * 1.6), 3.7, z + (long ? s * 1.6 : u + 1.3)); } } put('candle', x, 3.7, z); }
   const p = spot(n, 9.6, 4.2, {tall: false}); if (p) { const [x, z] = p.at(2.2), w = p.ax === 'z'; table(x, z, w ? 9 : 4, w ? 4 : 9, 3.4); deck(x, z, w ? 8 : 2.6, w ? 2.6 : 8, 3.4, ['pot', 'pan', 'bottle', 'teapot', 'vase']); }
   clockAt(n); thing(n, 'stick', 1.5); thing(n, 'stick', 1.5); back(n, 'bucket'); back(n, 'plantbig'); shelves(n, 1);
  },
  study: n => {
   const m = middle(n, 13, 12); if (m) { const [x, z] = m, s = pick([-1, 1]); rug(x, z, 18, 14, 'rugBlue'); add('polish', x, 3, z, 11, 0.4, 5); for (const k of [-1, 1]) { add('wood', x + k * 3.9, 0, z, 3, 3, 4.4); for (let i = 0; i < 3; i++) { add('trim', x + k * 3.9, 0.35 + i * 0.88, z + s * 2.25, 2.5, 0.72, 0.2, G); add('gold', x + k * 3.9, 0.62 + i * 0.88, z + s * 2.42, 0.25, 0.2, 0.2, G); } } add('wood', x, 0, z - s * 1.8, 5, 3, 0.4); deck(x, z, 9.6, 3.8, 3.4, ['book', 'book2', 'books', 'photo', 'bottle', 'cup', 'candle', 'goblet']); seat('velvet', x, z + s * 4.6, 0, -s); }
   shelves(n, 3); back(n, 'armour', 0, 'helmet', 4.53); back(n, 'globe'); back(n, 'side', 0, 'plant'); thing(n, 'velvet', 2); back(n, 'box'); thing(n, 'box', 3); back(n, 'bucket'); thing(n, 'stick', 1.5); back(n, 'stand'); thing(n, 'ball');
  },
  lounge: n => {
   const m = middle(n, 17, 15, 3.4); if (m) { const [x, z] = m; rug(x, z, 20, 20); stand('low', x, z); deck(x, z, 4, 2.4, 2.05, ['teapot', 'cup', 'books']); seat('sofa', x, z + 5.6, 0, -1); if (R() < 0.6) seat('sofa', x, z - 5.6, 0, 1); else { seat('velvet', x - 2.6, z - 5, 0.2, 1); seat('velvet', x + 2.6, z - 5, -0.2, 1); } seat('velvet', x + 6.4, z, -1, 0); }
   clockAt(n); back(n, 'side', 0, 'gramophone'); back(n, 'side', 0, 'vase'); back(n, 'plantbig'); back(n, 'armour', 0, 'helmet', 4.53); back(n, 'photo'); thing(n, 'stick', 1.5); thing(n, 'stick', 1.5); thing(n, 'velvet', 2); thing(n, 'ball'); back(n, 'vase');
  },
  kitchen: n => {
   for (let i = 0; i < 3; i++) { const l = pick([10, 12, 14]), p = spot(n, l, 3.6, {tall: i < 1}); if (!p) continue; const {f} = p; f('wood', 0, 0, 0, l, 3, 3); f('polish', 0, 3, 0, l + 0.2, 0.35, 3.4); for (let u = -l / 2 + 1; u < l / 2; u += 2) { f('trim', u, 0.4, 3, 1.7, 2.3, 0.12, G); f('gold', u + 0.6, 1.7, 3.12, 0.2, 0.5, 0.12, G); }
    if (!i) { f('black', 0, 0.2, 2.9, 3.6, 2.6, 0.3, G); f('black', 0, 3.35, 0.4, 3.4, 0.12, 2.6, G); f('stone', 0, 9, 0, 4.4, 1.6, 3.4); f('stone', 0, 10.6, 0, 2.4, H - 10.6, 2, G); } const [x, z] = p.at(1.7), w = p.ax === 'z'; deck(x, z, w ? l - 1.6 : 2, w ? 2 : l - 1.6, 3.5, i ? mix(['pot', 'bottle', 'cup', 'cup', 'teapot', 'plate', 'plate', 'pan', 'bottle']).slice(0, 5) : ['pot', 'pan', 'pot', 'bottle']); }
   const m = middle(n, 13, 10); if (m) { const [x, z] = m; table(x, z, 10, 5, 3.2, 'wood'); deck(x, z, 8.6, 3.8, 3.2, ['pan', 'pot', 'plate', 'plate', 'cup', 'teapot', 'bottle', 'goblet', 'plate']); for (const [a, b] of [[-3, 4], [0.5, 4], [3, -4], [-1, -4]]) seat('stool', x + a, z + b, 0, -Math.sign(b)); }
   for (const k of ['bucket', 'bucket', 'box', 'box', 'plantbig']) back(n, k); thing(n, 'bucket', 1.5); thing(n, 'stool', 1.5); thing(n, 'pan', 1); thing(n, 'ball');
  },
  bedroom: n => {
   const p = spot(n, 10, 12.5, {tall: true}); if (p) { const {f} = p; f('trim', 0, 0, 0.1, 9.4, 6.4, 0.5); f('wood', 0, 0, 0.6, 8.8, 1.6, 11); f('paperCream', 0, 1.6, 0.8, 8.4, 0.9, 10.6); f('curtain', 0, 1.7, 4.4, 8.9, 1.05, 7.2); for (const s of [-1, 1]) { f('paperCream', s * 2.1, 2.5, 1, 3.4, 0.7, 2.2); f('trim', s * 4.4, 0, 11.2, 0.6, 9.6, 0.6); f('trim', s * 4.4, 6.4, 0.2, 0.6, 3.2, 0.6); f('wood', s * 4.4, 9.4, 0.2, 0.7, 0.5, 11.6, G); } f('curtain', 0, 9.6, 0.2, 9.6, 0.3, 11.8, G); f('wood', 0, 0, 11.6, 9.4, 3.2, 0.5); const [x, z] = p.at(9); rug(x, z, p.ax === 'z' ? 17 : 15, p.ax === 'z' ? 15 : 17); }
   for (let i = 0; i < 2; i++) { const q = spot(n, 7, 3.4); if (q) { const {f} = q; f('wood', 0, 0, 0, 6.6, 10, 3); f('trim', 0, 10, 0, 7, 0.7, 3.4, G); for (const s of [-1, 1]) { f('panel', s * 1.6, 0.8, 3, 2.9, 8.6, 0.14, G); f('gold', s * 0.35, 4.8, 3.1, 0.22, 0.9, 0.2, G); } } }
   back(n, 'side', 0, 'candle'); back(n, 'side', 0, 'photo'); back(n, 'velvet'); back(n, 'globe'); back(n, 'plantbig'); thing(n, 'velvet', 2); thing(n, 'ball'); thing(n, 'stool', 1.5); thing(n, 'stick', 1.5); back(n, 'vase'); back(n, 'box'); shelves(n, 1); clockAt(n);
  },
  music: n => {
   const m = middle(n, 14, 14); if (m) { const [x, z] = m; rug(x, z, 20, 18); add('black', x, 2.7, z - 1, 8, 1.4, 8.6); add('polish', x, 4.1, z - 1, 8.2, 0.2, 8.8, G); add('black', x, 2.4, z + 4, 8, 0.8, 1.6); add('lamp', x, 3.2, z + 4.1, 7.2, 0.1, 1.1, G); for (let i = 0; i < 10; i++) if (i % 7 !== 2 && i % 7 !== 6) add('black', x - 3.1 + i * 0.7, 3.3, z + 3.9, 0.28, 0.12, 0.7, G); for (const [a, b] of [[-3.4, 3], [3.4, 3], [0, -4.4]]) add('black', x + a, 0, z + b, 0.7, 2.8, 0.7); deck(x, z - 1.5, 6, 6, 4.3, ['candle', 'vase2', 'photo', 'goblet']); seat('stool', x, z + 6.2, 0, -1); }
   back(n, 'side', 0, 'gramophone'); back(n, 'gramophone'); for (let i = 0; i < 4; i++) back(n, 'chair'); thing(n, 'chair', 1.5); thing(n, 'chair', 1.5); thing(n, 'stand', 1.5); thing(n, 'stick', 1.5); thing(n, 'stick', 1.5); back(n, 'vase'); back(n, 'plantbig'); back(n, 'armour', 0, 'helmet', 4.53); shelves(n, 1); clockAt(n); thing(n, 'ball');
  }
 };
 /** something in the empty part of a room, to hide behind or to fall over */
 const nook = n => {
  const what = pick(['screen', 'screen', 'boxes', 'seats', 'seats', 'pillar']), m = middle(n, what === 'seats' ? 9 : 7, what === 'seats' ? 9 : 6, 3.6); if (!m) return; const [x, z] = m;
  if (what === 'screen') { const t = R() < 0.5; for (let i = 0; i < 3; i++) { const u = (i - 1) * 2.3, v = i % 2 ? 0.55 : -0.55, r = (i % 2 ? 1 : -1) * 0; t ? (add('panel', x + u, 0.3, z + v, 2.4, 7.6, 0.25, {r}), add('trim', x + u, 7.9, z + v, 2.6, 0.4, 0.45, G)) : (add('panel', x + v, 0.3, z + u, 0.25, 7.6, 2.4, {r}), add('trim', x + v, 7.9, z + u, 0.45, 0.4, 2.6, G)); } for (let i = 0; i < 2; i++) { const u = (i - 0.5) * 2.3; t ? add('trim', x + u, 0, z, 0.3, 8.1, 1.4) : add('trim', x, 0, z + u, 1.4, 8.1, 0.3); } }
  else if (what === 'boxes') { stand('box', x - 1.4, z); stand('box', x + 1.4, z + 0.3); if (R() < 0.7) stand('box', x, z + 0.1, 0.1, 2.4); stand('bucket', x + 0.2, z - 2.3); }
  else if (what === 'pillar') { add('stone', x, 0, z, 3.4, 1.2, 3.4); add('stone', x, 1.2, z, 2.4, H - 2.4, 2.4); add('stone', x, H - 1.2, z, 3.4, 1.2, 3.4); }
  else { rug(x, z, 10, 10, 'rugBlue'); stand('side', x, z); put(pick(['teapot', 'candle', 'gramophone', 'vase']), x, 3.05, z); seat('velvet', x - 3.6, z, 1, 0); seat('velvet', x + 3.6, z, -1, 0); if (R() < 0.5) seat('chair', x, z + 3.4, 0, -1); }
 };
 for (const n of names) { FURNISH[n](n); const [x0, z0, x1, z1] = ROOMS[n], a = (x1 - x0) * (z1 - z0); for (let i = 0; i < a / 650; i++) nook(n); }
 const others = mix(names.filter(n => n !== 'hall'));
 for (let i = 0, t = 0; SPAWN.Hider.length < 8 && t < 400; t++) { const n = others[i % others.length], c = ROOMS[n], x = step(rnd(c[0] + 3, c[2] - 3)), z = step(rnd(c[1] + 3, c[3] - 3)), r = [x - 1.3, z - 1.3, x + 1.3, z + 1.3]; if (!free(r, 0.8, 'door') || (t < 300 && !free(r, 0.8))) continue; SPAWN.Hider.push([x, 0, z]); floor.push([...r, 'start']); i++; }
 let art = 0; for (const n of names) for (let i = 0; i < 2; i++) { const p = spot(n, 8, 0, {tries: 20}); if (p) { const [x, z] = p.at(-0.5); picture(x, 9, z, p.ax, p.s, 6.5, 4.5, art++); } }
 for (const l of LIGHTS) { delete l.fire; delete l.of; }
 return HOUSE;
};
