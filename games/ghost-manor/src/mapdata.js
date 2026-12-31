// The mansion as plain lists, in studs. No drawing and no physics in here: the same lists can be turned into Roblox Parts.
// Block: {m: surface, p: middle, s: size, r: turn round y, c: tint, ghost: true = nobody bumps into it, fit: picture fills the face}
export const BLOCKS = [], RUGS = [], LEVERS = [], LIGHTS = [], PROPS = [], GLOWS = [], DOORS = [], HANGING = [], SPAWN = {Hunter: [], Hider: []};
/** which house stands now: 0 is the old mansion built by hand, every other number is a house made by chance */
export const HOUSE = {seed: 0, name: ''};
export const H = 17, W = 60, D = 42, LAND = 6;
/** y is the bottom of the block here */
export const add = (m, x, y, z, w, h, d, o = {}) => (BLOCKS.push({m, p: [x, y + h / 2, z], s: [w, h, d], ...o}), BLOCKS.at(-1));
export const G = {ghost: true};
/** which room is it? also used for the light and for the hunters who search. [least x, least z, most x, most z] */
export const ROOMS = {};
export const roomAt = (x, z) => Object.keys(ROOMS).find(k => x >= ROOMS[k][0] && x <= ROOMS[k][2] && z >= ROOMS[k][1] && z <= ROOMS[k][3]);
/** takes everything away */
export const empty = () => { for (const l of [BLOCKS, RUGS, LEVERS, LIGHTS, PROPS, GLOWS, DOORS, HANGING, SPAWN.Hunter, SPAWN.Hider]) l.length = 0; for (const o of [ROOMS, PAPER]) for (const k in o) delete o[k]; };
export const PAPER = {};
/** floor, ceiling and beams of every room */
export const shells = () => { for (const [x0, z0, x1, z1] of Object.values(ROOMS)) {
 const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
 add('floor', x, -1, z, w, 1, d);
 add('ceiling', x, H, z, w, 1, d);
 // beams
 for (let i = 1; i < 4; i++) add('wood', x, H - 0.9, z0 + (d * i) / 4, w, 0.9, 1, G);
 for (let i = 1; i < 3; i++) add('wood', x0 + (w * i) / 3, H - 0.6, z, 0.8, 0.6, d, G);
} };
/** one side of a wall: panels below, paper above, rails between */
const face = (ax, at, side, a, b, y0, room) => {
 const m = (a + b) / 2, l = b - a,
  put = (mat, y, h, t, o) => h > 0 && (ax === 'x' ? add(mat, m, y, at + side * (0.5 + t / 2), l, h, t, {...G, ...o}) : add(mat, at + side * (0.5 + t / 2), y, m, t, h, l, {...G, ...o}));
 if (y0 < 7) {
  put('panel', y0, 7 - y0, 0.12);
  put('wood', y0, 0.7, 0.25);
  put('wood', 6.9, 0.35, 0.35);
 }
 put(PAPER[room], Math.max(7.2, y0), H - Math.max(7.2, y0), 0.06);
 put('wood', H - 0.8, 0.8, 0.4);
};
export const DW = 7, DH = 10;
/** a wall along x or z, with openings, `pos` is the room on the + side and `neg` on the - side */
export const wall = (ax, at, from, to, doors, pos, neg) => {
 const piece = (a, b, y0, h) => {
  ax === 'x' ? add('wood', (a + b) / 2, y0, at, b - a, h, 1) : add('wood', at, y0, (a + b) / 2, 1, h, b - a);
  if (pos) face(ax, at, 1, a, b, y0, pos);
  if (neg) face(ax, at, -1, a, b, y0, neg);
 };
 let a = from;
 for (const d of doors) {
  piece(a, d - DW / 2, 0, H);
  piece(d - DW / 2, d + DW / 2, DH, H - DH);
  for (const s of [-1, 1]) {
   const e = d + s * (DW / 2 + 0.35);
   ax === 'x' ? add('trim', e, 0, at, 0.9, DH + 0.5, 1.9, G) : add('trim', at, 0, e, 1.9, DH + 0.5, 0.9, G);
  }
  ax === 'x' ? add('trim', d, DH, at, DW + 2.2, 1, 2, G) : add('trim', at, DH, d, 2, 1, DW + 2.2, G);
  a = d + DW / 2;
 }
 piece(a, to, 0, H);
};
/** a window with curtains. ax, s: which way it looks into the room */
export const pane = (x, z, ax, s, y) => {
 const h = Math.min(9.5, H - y - 1.6),
  put = (m, u, yy, w, hh, t, off, o) => (ax === 'z' ? add(m, x + u, y + yy, z + s * (off + t / 2), w, hh, t, {...G, ...o}) : add(m, x + s * (off + t / 2), y + yy, z + u, t, hh, w, {...G, ...o}));
 put('night', 0, 0, 6, h, 0.1, 0.2, {fit: 1});
 for (const u of [-3, 0, 3]) put('trim', u, -0.2, 0.35, h + 0.4, 0.35, 0.2);
 for (const v of [0, h / 2, h]) put('trim', 0, v - 0.15, 6.4, 0.35, 0.35, 0.2);
 put('gold', 0, h + 0.9, 11, 0.25, 0.25, 0.75);
 for (const u of [-4.1, 4.1]) for (let i = 0; i < 6; i++) put('curtain', u + (i - 2.5) * 0.5, -y + (y > 5 ? LAND : 0) + 0.15, 0.42, h + 0.9 + y - (y > 5 ? LAND : 0), 0.45, 0.45 + (i % 2) * 0.22, {shape: ax === 'z' ? 'cyl' : 'cyl'});
};
// ---- rugs: also decide how loud a step is
export const rug = (x, z, w, d, m = 'rug') => { RUGS.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); add(m, x, 0, z, w, 0.07, d, {...G, fit: 1}); };
export const shelf = (x, z, ax, s, len = 9) => {
 const f = (m, u, y, w, h, t, off, o) => (ax === 'z' ? add(m, x + u, y, z + s * (off + t / 2), w, h, t, o) : add(m, x + s * (off + t / 2), y, z + u, t, h, w, o));
 f('none', 0, 0, len, 12, 2, 0);
 f('wood', 0, 0, len, 12, 0.3, 0, G);
 for (let y = 0; y <= 12; y += 2.4) f('wood', 0, y - (y ? 0.3 : 0), len, y ? 0.3 : 0.9, 2, 0, G);
 for (const u of [-len / 2, len / 2]) f('trim', u, 0, 0.5, 12.3, 2.2, 0, G);
 f('trim', 0, 12, len + 1, 0.7, 2.5, 0, G);
 for (let i = 0; i < 5; i++) f('books', 0, i * 2.4 + (i ? 0 : 0.6), len - 0.6, i ? 1.75 : 1.3, 1.3, 0.3, {...G, fit: 1, face: ax + s, row: i});
};
export const table = (x, z, w, d, h = 3.2, m = 'polish') => {
 add(m, x, h - 0.3, z, w, 0.3, d);
 add('wood', x, h - 0.5, z, w - 0.8, 0.2, d - 0.8);
 for (const a of [-1, 1]) for (const b of [-1, 1]) add('wood', x + a * (w / 2 - 0.7), 0, z + b * (d / 2 - 0.7), 0.55, h - 0.8, 0.55);
};
export const clock = (x, z, r) => { add('wood', x, 0, z, 2, 2.6, 3); add('wood', x, 2.6, z, 1.5, 5, 2.2); add('wood', x, 7.6, z, 2, 2.6, 2.8); add('trim', x, 10.2, z, 2.3, 0.5, 3.2, G); add('clock', x + r * 1.03, 7.95, z, 0.06, 2, 2, {...G, fit: 1}); add('gold', x + r * 0.8, 3.6, z, 0.12, 2.6, 0.18, G); add('gold', x + r * 0.83, 3.3, z, 0.15, 0.9, 0.9, {shape: 'ball', ...G}); };
/** a painting: ax, s: which way it looks */
export const picture = (x, y, z, ax, s, w, h, i) => {
 const f = (m, o1, ww, hh, o) => (ax === 'x' ? add(m, x + s * o1, y - (hh - h) / 2, z, 0.25, hh, ww, {...G, ...o}) : add(m, x, y - (hh - h) / 2, z + s * o1, ww, hh, 0.25, {...G, ...o}));
 f('gold', 0.7, w + 0.9, h + 0.9); f('art' + (i % 3), 0.78, w, h, {fit: 1});
};
export const sconce = (x, y, z, dx, dz) => { add('gold', x, y - 0.8, z, 0.5, 1.4, 0.5, G); add('lamp', x + dx * 0.5, y + 0.3, z + dz * 0.5, 0.7, 1, 0.7, {shape: 'ball', ...G}); GLOWS.push({p: [x + dx * 0.8, y + 0.8, z + dz * 0.8], s: 4.2, c: 0xffb45e}); };
export const put = (k, x, y, z, r = 0) => PROPS.push([k, x, y, z, r]);
export const row = (k, x, y, z, n, dx, dz, r) => { for (let i = 0; i < n; i++) put(k[i % k.length], x + i * dx, y, z + i * dz, r); };
// ======== the old mansion, built by hand
export const mansion = () => {
empty(); HOUSE.seed = 0; HOUSE.name = 'The old mansion';
Object.assign(ROOMS, {hall: [-22, -42, 22, 42], library: [-60, -42, -22, 0], dining: [-60, 0, -22, 42], study: [22, -42, 60, -4], lounge: [22, -4, 60, 42]});
Object.assign(PAPER, {hall: 'paperRed', library: 'paperGreen', dining: 'paperGold', study: 'paperCream', lounge: 'paperRed'}); shells();
wall('x', -D - 0.5, -W, -22, [], 'library'); wall('x', -D - 0.5, -22, 22, [], 'hall'); wall('x', -D - 0.5, 22, W, [], 'study');
wall('x', D + 0.5, -W, -22, [], null, 'dining'); wall('x', D + 0.5, -22, 22, [], null, 'hall'); wall('x', D + 0.5, 22, W, [], null, 'lounge');
wall('z', -W - 0.5, -D, 0, [], 'library'); wall('z', -W - 0.5, 0, D, [], 'dining');
wall('z', W + 0.5, -D, -4, [], null, 'study'); wall('z', W + 0.5, -4, D, [], null, 'lounge');
wall('z', -22, -D, 0, [-10], 'hall', 'library'); wall('z', -22, 0, D, [22], 'hall', 'dining');
wall('z', 22, -D, -4, [-10], 'study', 'hall'); wall('z', 22, -4, D, [26], 'lounge', 'hall');
wall('x', 0, -W, -22, [-46], 'dining', 'library'); wall('x', -4, 22, W, [46], 'lounge', 'study');
/** doors that swing: hinge, which way the leaf goes from it */
DOORS.push(
 {p: [-49.3, 0, 0], len: 6.6, ax: 'x'}, {p: [42.7, 0, -4], len: 6.6, ax: 'x'}, {p: [22, 0, -13.3], len: 6.6, ax: 'z'}
);
// ---- hall: stairs up to the landing
add('panel', 0, 0, -36, 44, LAND - 0.4, 12);
add('wood', 0, LAND - 0.4, -36, 44, 0.4, 12.3);
for (let i = 0; i < 12; i++) {
 const h = LAND - (i + 1) * 0.5 + 0.5 - 0.5, z = -29.4 + i * 1.2;
 if (h > 0) { add('wood', 0, 0, z, 14, h, 1.2); add('runner', 0, h, z + 0.02, 7, 0.06, 1.24, G); }
}
const rail = (x, z, y) => { add('trim', x, y, z, 0.28, 2.7, 0.28, G); };
for (const s of [-1, 1]) {
 for (let i = 0; i < 11; i++) rail(s * 7.1, -29.4 + i * 1.2, LAND - (i + 1) * 0.5);
 // the hand rail of the stairs and what stops you from falling through it
 for (let i = 0; i < 11; i++) add('wood', s * 7.1, LAND - (i + 1) * 0.5 + 2.6, -29.4 + i * 1.2, 0.6, 0.5, 1.3, G);
 for (let i = 0; i < 11; i++) add('none', s * 7.1, 0, -29.4 + i * 1.2, 0.5, LAND - (i + 1) * 0.5 + 2.8, 1.2);
 for (let x = 8.2; x < 22; x += 1.35) rail(s * x, -30.3, LAND);
 add('wood', s * 14.7, LAND + 2.6, -30.3, 14.6, 0.5, 0.7, G);
 add('none', s * 14.7, LAND, -30.3, 14.6, 3.1, 0.5);
 for (const [z, y] of [[-30.2, LAND], [-16.3, 0]]) { add('trim', s * 7.2, y, z, 1.1, 3.8, 1.1); add('gold', s * 7.2, y + 3.8, z, 0.8, 0.8, 0.8, {shape: 'ball', ...G}); }
}
add('runner', 0, LAND, -34, 7, 0.06, 7.2, G);
rug(0, 12, 26, 34); rug(-41, -21, 24, 18, 'rugBlue'); rug(-41, 22, 28, 15, 'rug'); rug(40, -22, 18, 14, 'rugBlue'); rug(38, 20, 20, 22, 'rug');
for (const w of [[-10, -D, 'z', 1, LAND + 0.6], [10, -D, 'z', 1, LAND + 0.6], [-41, -D, 'z', 1, 3], [34, -D, 'z', 1, 3], [50, -D, 'z', 1, 3], [-W, 12, 'x', 1, 3], [-W, 30, 'x', 1, 3], [30, D, 'z', -1, 3], [48, D, 'z', -1, 3], [-12, D, 'z', -1, 3], [12, D, 'z', -1, 3], [W, -14, 'x', -1, 3]]) pane(...w);
RUGS.push([-3.5, -38, 3.5, -15]);
// ---- library
shelf(-52, -D, 'z', 1); shelf(-30, -D, 'z', 1, 8); shelf(-W, -33, 'x', 1); shelf(-W, -10, 'x', 1); shelf(-33, -0.6, 'z', -1, 10);
table(-41, -21, 9, 5);
// ---- dining: a table long enough to crawl under
table(-41, 22, 20, 6.4, 3.7);
table(-57, 21, 4, 9, 3.4);
// ---- study: desk
add('polish', 46, 3, -26, 11, 0.4, 5);
for (const s of [-1, 1]) { add('wood', 46 + s * 3.9, 0, -26, 3, 3, 4.4); for (let i = 0; i < 3; i++) { add('trim', 46 + s * 3.9, 0.35 + i * 0.88, -28.25, 2.5, 0.72, 0.2, G); add('gold', 46 + s * 3.9, 0.62 + i * 0.88, -28.42, 0.25, 0.2, 0.2, G); } }
add('wood', 46, 0, -24.2, 5, 3, 0.4);
shelf(W, -31, 'x', -1, 10); shelf(30, -4.6, 'z', -1, 9);
// ---- lounge: fireplace and the clock its light falls on
add('stone', 58.4, 0, 14, 3.2, 8, 2.6); add('stone', 58.4, 0, 26, 3.2, 8, 2.6); add('stone', 58.4, 6, 20, 3.4, 2, 14.6);
add('stone', 57.9, 8, 20, 4.4, 0.7, 16); add('stone', 58.9, 8.7, 20, 2.2, H - 8.7, 11); add('black', 59.7, 0, 20, 0.6, 6, 10); add('stone', 55.6, 0, 20, 3.4, 0.3, 13);
for (let i = 0; i < 4; i++) add('log', 58 + (i % 2) * 0.5, 0.4 + (i > 1 ? 0.7 : 0), 20 + (i % 2 ? 0.8 : -0.8), 0.7, 0.7, 5.5, {r: i % 2 ? 0.25 : -0.25, ...G});
GLOWS.push({p: [58, 1.9, 20], s: 7, c: 0xff7a2a, fire: 1, ax: 'x'});
clock(24, 8.5, 1);
clock(-20.4, 6, 1);
// ---- paintings: [x, y, z, ax, s, w, h]
[[-22, 9, -26, 'x', -1, 7, 4.5], [22, 9, 8, 'x', -1, 7, 5], [-22, 9, 9.5, 'x', -1, 7, 4.5], [-54, 9, 0, 'z', 1, 6, 4.5], [30, 9, -4, 'z', 1, 7, 4.5], [57, 9, -4, 'z', -1, 5, 4], [-22, 9, 34, 'x', 1, 6, 4.5], [22, 9, -26, 'x', 1, 6, 4.5]].forEach((l, i) => picture(...l, i));
// ---- light. `aim`: where a lamp with shadows looks. Few of them, low and to the side, so that shadows get large
LIGHTS.push(
 {n: 'fire', p: [56.6, 2.6, 20], aim: [22, 5.5, 16], c: 0xff6a24, i: 3000, a: 1.22, far: 60, flick: 0.16},
 {n: 'hall', p: [0, 13.2, 14], aim: [0, 0, 13.4], c: 0xffc27a, i: 1000, a: 1.32, far: 48, on: 'hall'},
 {n: 'landing', p: [16.5, LAND + 6.2, -40.4], aim: [-6, 0, -12], c: 0xffb869, i: 1400, a: 1.2, far: 62},
 {n: 'library', p: [-57.6, 7.2, -21.5], aim: [-24, 2.6, -21], c: 0xffb35c, i: 1700, a: 1.24, far: 52},
 {n: 'dining', p: [-41, 11.4, 22], aim: [-41, 0, 22.4], c: 0xffc27a, i: 480, a: 1.34, far: 44, on: 'dining'},
 {n: 'study', p: [49, 5.6, -26.6], aim: [30, 3.4, -13], c: 0xffd08a, i: 1000, a: 1.26, far: 50},
 // a second lamp on a wall in each room, across from the first: whoever stands where one does not reach is caught by the other
 {n: 'hall2', p: [19.4, 8.4, 34], aim: [-14, 4.5, 14], c: 0xffb45e, i: 1400, a: 1.3, far: 52},
 {n: 'library2', p: [-24, 8.4, -4], aim: [-46, 4.5, -30], c: 0xffb45e, i: 1700, a: 1.3, far: 46},
 {n: 'dining2', p: [-58.4, 8.4, 38], aim: [-34, 4.5, 12], c: 0xffb45e, i: 1300, a: 1.3, far: 48},
 {n: 'study2', p: [57.6, 8.4, -7], aim: [34, 4.5, -34], c: 0xffc27a, i: 2000, a: 1.3, far: 48},
 {n: 'lounge2', p: [24.2, 8.4, 3], aim: [44, 4.5, 32], c: 0xffa552, i: 1800, a: 1.3, far: 48}
);
sconce(-23, 7.6, -4, -1, 0); sconce(-59, 7.6, 38, 1, 0); sconce(59, 7.6, -7, -1, 0);
sconce(16.5, LAND + 5.6, -41.2, 0, 1); sconce(-59, 6.6, -21.5, 1, 0); sconce(-16.5, LAND + 5.6, -41.2, 0, 1); sconce(23, 7.6, 3, 1, 0); sconce(-20.6, 9, 32, 1, 0); sconce(21, 7.6, 34, -1, 0);
// the desk lamp
add('gold', 49, 3.4, -27, 1, 0.2, 1, G); add('gold', 49, 3.6, -27, 0.2, 1.6, 0.2, G); add('lamp', 49, 5.1, -27, 1.3, 0.8, 1.3, {shape: 'ball', ...G}); GLOWS.push({p: [49, 5.6, -27], s: 4, c: 0xffd08a});
/** lamps that hang and swing when you shoot them */
HANGING.push({n: 'hall', p: [0, 0, 14], y: 13}, {n: 'dining', p: [-41, 0, 22], y: 11.2});
// ---- levers: [x, y, z, turn], the way out of the room behind you
LEVERS.push(
 {n: 'Library', p: [-59.2, 4.6, -21.5], r: Math.PI / 2}, {n: 'Dining room', p: [-41, 4.6, 41.2], r: Math.PI}, {n: 'Study', p: [59.2, 4.6, -22.7], r: -Math.PI / 2},
 {n: 'Lounge', p: [40, 4.6, 41.2], r: Math.PI}, {n: 'Landing', p: [0, LAND + 4.6, -41.2], r: 0}
);
// ---- things that move: [kind, x, y, z, turn]
for (const x of [-48, -43.5, -38.5, -34]) { put('chair', x, 0, 17.4, Math.PI); put('chair', x, 0, 26.6, 0); }
put('chair', -52.6, 0, 22, -Math.PI / 2); put('chair', -29.4, 0, 22, Math.PI / 2);
for (const x of [-48, -43.5, -38.5, -34]) for (const s of [-1, 1]) { put('plate', x, 3.7, 22 + s * 2.1); put('goblet', x + 1.2, 3.7, 22 + s * 1.5); }
put('candle', -41, 3.7, 22); put('vase', -57, 3.4, 18.5); put('vase2', -57, 3.4, 24); put('books', -57, 3.4, 21.5, 0.4);
put('velvet', -29, 0, -30, 0.7); put('velvet', -53, 0, -17, 1.9); put('chair', -41, 0, -16.6, 0.1); put('chair', -38.6, 0, -25.4, Math.PI); put('books', -43, 3.2, -21, 0.3); put('books', -38.6, 3.2, -20, 1.2); put('candle', -41, 3.2, -21.6);
put('globe', -26.5, 0, -20.5); put('stool', -48, 0, -34, 0.3); put('vase2', -25, 0, -3.5);
put('velvet', 46, 0, -21.6, 0); put('velvet', 32, 0, -34, 0.6); put('box', 26, 0, -37); put('box', 28.8, 0, -38.4, 0.4); put('box', 26.6, 2.4, -37.4, 0.2); put('books', 43, 3.4, -26, 0.8); put('goblet', 45.4, 3.4, -25.4); put('globe', 56, 0, -9.5); put('bucket', 53, 0, -38);
put('side', 33, 0, -13, 0); put('plant', 33, 3.05, -13); put('chair', 38, 0, -36, 2.5);
put('sofa', 40, 0, 32, Math.PI); put('sofa', 30, 0, 20, -Math.PI / 2 + Math.PI); put('velvet', 47, 0, 11, 0.5); put('velvet', 41, 0, 9, -0.3); put('side', 34.5, 0, 32.4); put('vase', 34.5, 3.05, 32.4); put('low', 40, 0, 21); put('books', 38.6, 2.05, 21, 0.4); put('goblet', 41.4, 2.05, 21.6); put('plate', 40.4, 2.05, 20);
put('vase', 27, 0, 2); put('plantbig', 57, 0, 1.6); put('side', 51, 0, 38.5); put('candle', 51, 3.05, 38.5);
put('plantbig', -18, 0, 38); put('plantbig', 18, 0, 38); put('side', -17, 0, -8, 0); put('vase', -17, 3.05, -8); put('side', 17, 0, 14); put('plant', 17, 3.05, 14); put('velvet', -17.5, 0, 14, -Math.PI / 2); put('stool', 12, 0, -12, 0.2); put('bucket', 10, 0, -22); put('box', 16, 0, -26, 0.3); put('box', -14, 0, -26, 0.1); put('box', -13.6, 2.4, -26, 0.4);
put('side', -14, LAND, -38); put('vase2', -14, LAND + 3.05, -38); put('velvet', 13, LAND, -38, Math.PI); put('chair', -19, LAND, -34, -1.2);
// more to knock over: in every room something small on the furniture, something tall in the way
// hall and landing
for (const [x, z, r] of [[-18, 21, -Math.PI / 2], [18, 22, Math.PI / 2], [18, -2, Math.PI / 2]]) { put('armour', x, 0, z, r); put('helmet', x, 4.53, z, r); }
put('stand', 15, 0, 38.6); put('ball', -9, 0, -18); put('stick', -6.5, 0, -12); put('stick', 6.5, 0, -12); put('stick', 5.6, LAND, -38.6);
// library: books that stand, books that fell
row(['book', 'book2'], -45, 3.2, -22.4, 4, 0.5, 0, 0); put('gramophone', -38.4, 3.2, -22.2, -0.6); put('bottle', -44.6, 3.2, -19.6); put('stick', -55.5, 0, -28); put('stick', -28, 0, -14); put('stool', -35, 0, -31, 0.8); put('book', -35, 1.95, -31, 0.4); put('photo', -40.4, 3.2, -19.4, Math.PI); put('ball', -50, 0, -7); put('stand', -26, 0, -38);
// dining room: the kitchen things on the sideboard
put('pot', -57, 3.4, 20); put('pan', -56, 3.4, 22.75, -1.57); row(['bottle'], -58.3, 3.4, 22.6, 3, 0, 0.75, 0); put('teapot', -36, 3.7, 22); row(['cup'], -46, 3.7, 21.2, 4, 0.1, 0.5, 0.3); row(['bottle'], -33.6, 3.7, 21.4, 2, 0, 1, 0); put('stick', -26, 0, 9); put('stick', -55.5, 0, 34); put('stool', -26.5, 0, 28); put('pan', -26.5, 1.95, 28, 0.4); put('bucket', -47, 0, 38);
// study
row(['book2', 'book'], 48.6, 3.4, -24.4, 4, 0.5, 0, 0); put('photo', 41.6, 3.4, -24.6, 2.8); put('bottle', 50.6, 3.4, -25.2); put('cup', 44.4, 3.4, -27.2); put('armour', 26, 0, -10, -Math.PI / 2); put('helmet', 26, 4.53, -10, -Math.PI / 2); put('stick', 56, 0, -36); put('stand', 36, 0, -7.4); put('ball', 40, 0, -30);
// lounge
put('teapot', 40.1, 2.05, 22.05, 0.6); put('cup', 41.6, 2.05, 20.4); put('cup', 42, 2.05, 21); put('photo', 27.2, 0, 31.6, 0.6); put('bottle', 51.75, 3.05, 38.1); put('side', 27, 0, 34); put('gramophone', 27, 3.05, 34, 2.4); put('stick', 56, 0, 33); put('stick', 27, 0, 12); put('ball', 48, 0, 27); put('armour', 33, 0, 1.6, Math.PI); put('helmet', 33, 4.53, 1.6, Math.PI);
// where people start
SPAWN.Hunter.push([0, 0, 36], [-5, 0, 37], [5, 0, 37], [-9, 0, 34], [9, 0, 34], [0, 0, 30], [-5, 0, 31], [5, 0, 31]); SPAWN.Hider.push([-50, 0, -28], [52, 0, -14], [-30, 0, 36], [52, 0, 34], [10, LAND, -35], [-52, 0, 36], [28, 0, -28], [-28, 0, -8]);
};
mansion();
// ---- light switches: one in every room that has a lamp, on a free bit of wall near a door. Found by looking at the lists, so every house gets them
const FREE = /^(fire)$/; // what burns cannot be switched
export const lampRoom = l => (FREE.test(l.n) || !(l.i > 1) ? '' : roomAt(l.p[0], l.p[2]) || '');
export const switches = () => {
 const out = [], box = b => { const c = Math.abs(Math.cos(b.r || 0)), s = Math.abs(Math.sin(b.r || 0)), w = (b.s[0] * c + b.s[2] * s) / 2, d = (b.s[0] * s + b.s[2] * c) / 2; return {b, x0: b.p[0] - w, x1: b.p[0] + w, z0: b.p[2] - d, z1: b.p[2] + d, y0: b.p[1] - b.s[1] / 2, y1: b.p[1] + b.s[1] / 2}; }, all = BLOCKS.map(box);
 for (const n of new Set(LIGHTS.map(lampRoom))) if (n) {
  const [x0, z0, x1, z1] = ROOMS[n], here = all.filter(o => o.x1 > x0 - 2 && o.x0 < x1 + 2 && o.z1 > z0 - 2 && o.z0 < z1 + 2); let best = null, m = 1e9;
  for (const [ax, w, nx, nz] of [['x', z0, 0, 1], ['x', z1, 0, -1], ['z', x0, 1, 0], ['z', x1, -1, 0]]) for (let u = (ax === 'x' ? x0 : z0) + 2.5; u < (ax === 'x' ? x1 : z1) - 2.5; u += 0.75) {
   // the first thing on the way from the room to the wall
   const px = o => (ax === 'x' ? u : w + nx * o), pz = o => (ax === 'x' ? w + nz * o : u), at = (x, y, z, solid) => here.some(o => (!solid || !o.b.ghost) && x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1 && z > o.z0 && z < o.z1);
   let floor = -1; for (const o of here) if (!o.b.ghost && o.y1 < 6.6 && px(2.5) > o.x0 && px(2.5) < o.x1 && pz(2.5) > o.z0 && pz(2.5) < o.z1) floor = Math.max(floor, o.y1); if (Math.abs(floor) > 0.1 && Math.abs(floor - LAND) > 0.1) continue;
   const face = (du, y) => { for (let o = 2.4; o > -1.2; o -= 0.05) if (at(px(o) + (ax === 'x' ? du : 0), floor + y, pz(o) + (ax === 'z' ? du : 0))) return o; return -9; };
   const f = face(0, 4.7); if (f < -1.1 || f > 1.9 || ![[-0.6, 4], [0.6, 4], [-0.6, 5.5], [0.6, 5.5]].every(q => Math.abs(face(...q) - f) < 0.08)) continue;
   let ok = true; for (let o = f + 0.6; ok && o < f + 3.4; o += 0.5) for (const du of [-1, 0, 1]) for (const y of [0.7, 2, 3.4, 5]) if (at(px(o) + (ax === 'x' ? du : 0), floor + y, pz(o) + (ax === 'z' ? du : 0), true)) ok = false; if (!ok) continue;
   const p = [px(f), floor + 4.7, pz(f)], q = [px(f + 2.2), floor, pz(f + 2.2)], from = (a, x, z) => Math.hypot(a[0] - x, a[2] - z);
   if (roomAt(q[0], q[2]) !== n || LEVERS.some(l => from(p, l.p[0], l.p[2]) < 7) || PROPS.some(([, x, , z]) => from(q, x, z) < 2.6)) continue;
   // as near to a door as can be, but not behind its open leaf
   const d = Math.min(99, ...DOORS.map(d => from(p, d.p[0] + (d.ax === 'x' ? 3.3 : 0), d.p[2] + (d.ax === 'x' ? 0 : 3.3)))), k = d < 5 ? 40 + d : d; if (k < m) { m = k; best = {n, p, r: Math.atan2(nx, nz), stand: q}; }
  }
  if (best) out.push(best);
 }
 return out;
};
