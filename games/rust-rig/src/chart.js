// The paper map: one sheet for each zone, the same one for everybody. It is blank until somebody has seen the land from where they stood.
// G.chart is all that is kept of it: which squares of 10 m are open, and at which places somebody has stood.
// stepChart() looks round (rules, no picture). drawChart() draws: the land of a sheet is drawn in ink once, a few milliseconds in each picture,
// and whatever opens is copied from that onto the paper. Nothing here says what waits somewhere or where to go.
import {G, sin, cos, hypot, min, max, abs, PI, floor, clamp, lerp, smooth, vn, fbm, rng} from './core.js';
import {ground, near, segHit, inRing, roadX, roadHW, edge, inside, BLD, TRACK, TRAIL, SHIP, CAB, STN, CROSS, BRIDGE, ICE, CITY, HWY} from './world.js';
import {riverD, MESA} from './open.js';
import {NOTES} from './notes.js';
import {TR} from './truck.js';
import {P} from './players.js';
/** the side of a square in metres */
export const Q = 10;
/** x and s: the corner in the south-west; w and h: how many squares; name: what is written on it */
export const SHEETS = [
 {name: 'The desert', x: -320, s: -510, w: 64, h: 86},
 {name: 'The forest', x: -130, s: 340, w: 26, h: 34},
 {name: 'The pass', x: -130, s: 660, w: 26, h: 39},
 {name: 'The city', x: -130, s: 1030, w: 26, h: 65}
];
export const sheetOf = s => (s < 345 ? 0 : s < 668 ? 1 : s < 1040 ? 2 : 3);
// ---- what is known ----
const blank = () => ({b: SHEETS.map(a => new Uint8Array(Math.ceil((a.w * a.h) / 8))), n: {}}),
 /** the sheets that are drawn, newest last: one for each zone and size of picture, six at most */
 sheets = [];
let rev = 0;
G.chart = blank();
/** a new trip has a new sheet */
export function newChart() {
 G.chart = blank();
 // whoever reads the note in the caravan sets it (the gate). It is kept with the map
 G.redStar = false;
 redo();
}
/** for the save: two letters for eight squares, about 2,300 in all */
export const packChart = () => ({
 b: G.chart.b.map(u => [...u].map(v => v.toString(16).padStart(2, '0')).join('')),
 n: Object.keys(G.chart.n),
 r: G.redStar ? 1 : 0
});
/** o: from a save. What is known already stays, an old save without it changes nothing */
export function addChart(o) {
 if (!Array.isArray(o?.b)) return;
 o.b.forEach((t, z) => {
  const b = G.chart.b[z];
  // anything that is not such a list is left alone
  if (b && t?.length === b.length * 2 && /^[0-9a-f]*$/.test(t)) for (let i = 0; i < b.length; i++) b[i] |= parseInt(t.slice(i * 2, i * 2 + 2), 16);
 });
 if (Array.isArray(o.n)) for (const n of o.n) G.chart.n[n] = 1;
 if (o.r) G.redStar = true;
 redo();
}
export const isOpen = (x, s, z = sheetOf(s)) => {
 const a = SHEETS[z],
  i = floor((x - a.x) / Q),
  j = floor((s - a.s) / Q);
 if (i < 0 || j < 0 || i >= a.w || j >= a.h) return false;
 const k = j * a.w + i;
 return !!(G.chart.b[z][k >> 3] & (1 << (k & 7)));
};
/** how many squares of a sheet are open */
export const opened = z => {
 let n = 0;
 for (let v of G.chart.b[z]) for (; v; v &= v - 1) n++;
 return n;
};
function open(x, s) {
 for (let z = 0; z < SHEETS.length; z++) {
  const a = SHEETS[z],
   i = floor((x - a.x) / Q),
   j = floor((s - a.s) / Q);
  if (i < 0 || j < 0 || i >= a.w || j >= a.h) continue;
  const k = j * a.w + i,
   b = G.chart.b[z];
  if (b[k >> 3] & (1 << (k & 7))) continue;
  b[k >> 3] |= 1 << (k & 7);
  for (const A of sheets) if (A.z === z) A.fresh.push(k);
 }
}
// ---- looking ----
const NIGHT = 60,
 DAY = 110,
 STORM = 25,
 /** from high up by day */
 HIGH = 350,
 /** rays in a second for each player, all round */
 RAYS = 90,
 E = {x: 0, y: 0, z: 0, a: 0},
 FARL = [];
/** the eye of p, and where it looks */
function eyeOf(p) {
 const c = p.mode === 'car' ? p.car : null;
 if (c) ((E.x = c.p.x), (E.z = c.p.z), (E.y = ground(E.x, E.z) + 1.5), (E.a = c.yaw + (p.look || 0)));
 else if (p.mode === 'foot' || p.mode === 'rag' || p.mode === 'down')
  ((E.x = p.x), (E.z = p.z), (E.y = (p.y ?? ground(p.x, p.z)) + (p.mode === 'foot' ? 1.65 : 0.5)), (E.a = p.yaw));
 else ((E.x = TR.p.x), (E.z = TR.p.z), (E.y = ground(E.x, E.z) + 2.6), (E.a = TR.yaw + (p.look || 0)));
 return E;
}
/** everything round the eye that one cannot see through, R metres far */
function walls(R, L = []) {
 const {x, y, z} = E;
 L.length = 0;
 near(z - R, z + R, w => {
  if (!w.tall || w.top < y || inRing(w, x, z)) return;
  if (w.box ? w.x0 < x + R && w.x1 > x - R : abs(w.x - x) < R + w.r) L.push(w);
 });
 return L;
}
/** along the ground from the eye, a: 0 north, to the left like every yaw. What lies behind a hill or one of the walls L stays blank */
function ray(a, R, L) {
 const dx = -sin(a),
  dz = -cos(a),
  {x: ex, y: ey, z: ez} = E,
  bx = ex + dx * R,
  bz = ez + dz * R;
 let stop = R,
  m = -9;
 for (const w of L) {
  // beside the line or behind the eye: most of them
  if (!w.box) {
   const u = w.x - ex,
    v = w.z - ez;
   if (abs(u * dz - v * dx) > w.r || u * dx + v * dz < 0) continue;
  }
  const h = segHit(ex, ez, bx, bz, w);
  // up to the middle of a stone, up to the face of a wall
  if (h && h * R < stop) stop = h * R;
 }
 for (let r = 5; r <= R && r <= stop + 1.5; r += 5) {
  const x = ex + dx * r,
   z = ez + dz * r,
   y = ground(x, z) - ey;
  // half a metre of what stands on the ground there is seen first
  if ((y + 0.5) / r >= m) open(x, -z);
  m = max(m, y / r);
 }
}
/** where a name belongs: [sheet, name, x, metres of road, how near one has stood, on which side it is written (see SIDE), else where there is room] */
let spots = null;
const SPOTS = () =>
 (spots ??= [
  [0, "Dusty's garage", 24, -300, 30],
  [0, 'Caravan', -17, -214, 22],
  [0, 'Road block', roadX(-120), -120, 24],
  [0, 'Dry river', roadX(-46), -46, 13, 3],
  [0, 'The ship', SHIP.x, SHIP.s, 34, 6],
  [0, 'Dead motorway', roadX(62), 62, 46],
  [0, 'Petrol station', STN.x, STN.s, 26],
  [0, 'Redfield', roadX(258), 258, 40],
  [1, "Ranger's cabin", CAB.x, CAB.s, 22, 7],
  [1, 'Logging camp', roadX(530), 530, 24],
  [1, 'Sawmill', roadX(612), 612, 34],
  [2, 'Ice hill', roadX(760), 760, 24],
  [2, 'Mountain rescue', roadX(836), 836, 30],
  [2, 'Border gate', roadX(905), 905, 22],
  [2, 'Mountain inn', roadX(962), 962, 30],
  [3, 'Road block', 0, 1130, 22],
  [3, 'Market street', 0, 1178, 28],
  [3, 'Car park', 0, 1232, 24],
  [3, 'Police square', 0, 1294, 30],
  [3, 'Broken flyover', 0, 1345, 20],
  [3, 'Old town', 0, 1424, 36],
  [3, 'River bank', 0, 1500, 22],
  [3, 'The bridge', 0, 1590, 50]
 ]);
/** in every step: everybody who can see draws a little of the map */
export function stepChart(d) {
 const c = G.clock,
  R = lerp(lerp(NIGHT, DAY, c.light), STORM, min(1, (G.storm || 0) * 1.4));
 for (const p of P) {
  if (!p.on || p.mode === 'dead') continue;
  const e = eyeOf(p);
  // twice a second: what stands round about, does somebody stand high up, and has somebody stood at a place?
  if ((p.chS = (p.chS || 0) - d) < 0) {
   p.chS = 0.5;
   p.chL = walls(R + 12, p.chL);
   let h = 0;
   for (let i = 0; i < 8; i++) h += ground(e.x + sin(i * 0.785) * 45, e.z + cos(i * 0.785) * 45) / 8;
   p.chH = e.y - h > 7;
   const v = p.mode === 'foot' ? 0 : abs(p.mode === 'car' ? p.car.spd || 0 : TR.spd);
   if (v < 1)
    SPOTS().forEach((q, i) => {
     if (!G.chart.n[i] && hypot(e.x - q[2], e.z + q[3]) < q[4]) ((G.chart.n[i] = 1), rev++);
    });
  }
  p.chT = (p.chT || 0) + d * RAYS;
  while (p.chT >= 1) {
   p.chT--;
   // the golden angle: after half a second there is no gap anywhere
   p.chA = (p.chA || 0) + 2.39996;
   ray(p.chA, R, p.chL);
  }
  open(e.x, -e.z);
  // from high up as far as one sees, but only where one looks. At night there is nothing to be seen
  if (p.chH && c.light > 0.25 && R > DAY * 0.5 && (p.chF = !p.chF)) ray(e.a + (((p.chA * 0.618) % 1) - 0.5) * 1.1, HIGH * c.light, walls(HIGH * c.light, FARL));
 }
}
// ---- handwriting: every letter a few strokes of the pen, two signs for each point, x 0 to 9 and y 0 to e. ~: a round stroke ----
const GLYPH = {
 a: '0e408e 1979',
 b: '000e ~0050735607 ~07678a6e0e',
 c: '~825013082d5e8c',
 d: '000e ~0040857b4e0e',
 e: '70000e8e 0767',
 f: '70000e 0767',
 g: '~825013082d5e8b 8b8757',
 h: '000e 808e 0787',
 i: '000e',
 j: '~606b4e1e0b',
 k: '000e 7008 268e',
 l: '000e7e',
 m: '0e0048808e',
 n: '0e008e80',
 o: '~4013082d5e8a856140',
 p: '0e00 ~0050836708',
 q: '~4013082d5e8a856140 5a9e',
 r: '0e00 ~0050836708 388e',
 s: '~82501226688b5e0c',
 t: '0080 404e',
 u: '~000a2e6e8a80',
 v: '004e80',
 w: '002e457e90',
 x: '008e 800e',
 y: '004780 474e',
 z: '00800e8e',
 "'": '1003',
 0: '~4013082d5e8a856140',
 1: '03202e'
};
const glyph = {};
for (const k in GLYPH)
 glyph[k] = GLYPH[k].split(' ').map(t => {
  const r = t[0] === '~',
   q = (r ? t.slice(1) : t).match(/../g).map(c => [+c[0], parseInt(c[1], 15)]);
  return {r, q, w: max(...q.map(c => c[0]))};
 });
const wide = c => (glyph[c] ? max(...glyph[c].map(s => s.w)) : 3) + 3.4;
/** how wide a word is when its letters are h high */
const long = (t, h) => (([...t.toLowerCase()].reduce((a, c) => a + wide(c), 0) - 3.4) * h * 0.9) / 14;
/** pictures of words and of the rose: written once, afterwards only laid on the sheet */
const done = new Map(),
 once = (key, w, h, f) => {
  let c = done.get(key);
  if (!c) {
   if (done.size > 150) done.clear();
   done.set(key, (c = canvas(w, h)));
   f(c.g);
   c.g.getImageData(0, 0, 1, 1);
  }
  return c;
 };
/** a line of handwriting, its upper left corner at x, y; h: how high a letter is; bare: nothing of the map shows between the letters */
function write(g, t, x, y, h, col, w = h / 8.5, bare = false) {
 const p = Math.ceil(h * 0.6);
 g.drawImage(
  once([t, h, col, w, bare].join('|'), long(t, h) + p * 2.4, h + p * 2, q => pen(q, t, p, p, h, col, w, bare)),
  Math.round(x - p),
  Math.round(y - p)
 );
}
function pen(g, t, x, y, h, col, w, bare) {
 const k = h / 14,
  path = halo => {
   let X = x;
   g.beginPath();
   [...t.toLowerCase()].forEach((c, n) => {
    const L = glyph[c],
     up = (vn(n * 1.7 + t.length * 3, y) - 0.5) * h * 0.13;
    if (L)
     for (const {r, q} of L) {
      const at = q.map(([a, b], i) => [
       X + (a * 0.9 + (14 - b) * 0.11 + (vn(n * 3.1 + i * 1.3, x + b) - 0.5) * 0.9) * k,
       y + up + (b + (vn(n * 2.3 + i, y + a) - 0.5) * 0.9) * k
      ]);
      g.moveTo(...at[0]);
      if (!r) for (let i = 1; i < at.length; i++) g.lineTo(...at[i]);
      else {
       for (let i = 1; i < at.length - 1; i++) {
        const e = i === at.length - 2 ? at[i + 1] : [(at[i][0] + at[i + 1][0]) / 2, (at[i][1] + at[i + 1][1]) / 2];
        g.quadraticCurveTo(...at[i], ...e);
       }
      }
     }
    X += wide(c) * 0.9 * k;
   });
   g.lineWidth = halo ? w + h * (bare ? 0.62 : 0.36) : w;
   g.strokeStyle = halo || col;
   g.stroke();
  };
 g.lineCap = g.lineJoin = 'round';
 path(bare ? '#d2be92' : '#dccb9fcc');
 path();
}
// ---- the sheets: paper, ink, what is open, and the three together ----
const INK = '#33251a',
 THIN = '#5a4530',
 canvas = (w, h) => {
  const c = Object.assign(document.createElement('canvas'), {width: Math.ceil(w), height: Math.ceil(h)});
  // kept in the memory of the processor: hundreds of small pieces are copied, and it costs the same everywhere
  c.g = c.getContext('2d', {willReadFrequently: true});
  return c;
 };
/** all of it once more on fresh paper, as soon as somebody looks */
function redo() {
 for (const A of sheets) if (!A.gen || A.lays) ((A.gen = lay(A)), (A.done = false));
 rev++;
}
/** how a sheet lies in a picture of w x h: k dots for each metre, folds: 2 when only one half of it is shown */
export function fit(z, w, h) {
 const a = SHEETS[z],
  m = MARGIN(z),
  one = min((w - m[0] - m[1]) / (a.w * Q), (h - m[2] - m[3]) / (a.h * Q)),
  two = one < (z ? 1.3 : 0.82) ? 2 : 1,
  k = clamp(two > 1 ? min((w - m[0] - m[1]) / (a.w * Q), (2 * h - m[2] - m[3]) / (a.h * Q)) : one, 0.2, 3.4),
  W = Math.round(a.w * Q * k + m[0] + m[1]),
  H = Math.round(a.h * Q * k + m[2] + m[3]);
 return {k, two, W, H, h: two > 1 ? min(Math.round(h), Math.ceil(H / 2)) : H, m};
}
const MARGIN = z => (z ? [12, 12, 14, 46] : [14, 14, 16, 18]);
function sheet(z, f) {
 const i = sheets.findIndex(A => A.z === z && A.W === f.W && A.H === f.H);
 if (i >= 0) {
  // the one that is used goes to the end, the first one is thrown away when there are too many
  if (i < sheets.length - 1) sheets.push(...sheets.splice(i, 1));
  return sheets.at(-1);
 }
 if (sheets.length > 5) sheets.shift();
 const a = SHEETS[z],
  N = {
   z,
   ...f,
   X: x => f.m[0] + (x - a.x) * f.k,
   Y: s => f.m[2] + (a.s + a.h * Q - s) * f.k,
   // thickness of a line
   u: clamp(f.k / 1.1, 0.85, 1.7),
   paper: canvas(f.W, f.H),
   ink: canvas(f.W, f.H),
   mask: canvas(f.W, f.H),
   out: canvas(f.W, f.H),
   rev: 0,
   done: false,
   fresh: []
  };
 N.gen = draw(N);
 sheets.push(N);
 return N;
}
/** the browser puts lines aside and draws them all when somebody needs the picture: that would be one long stop. So it draws them now */
const flush = A => {
 for (const c of ['paper', 'ink', 'mask', 'out']) A[c].g.getImageData(0, 0, 1, 1);
};
/** goes on with a sheet for ms milliseconds */
function work(A, ms) {
 if (!A.gen) return;
 const t = performance.now();
 do {
  const end = A.gen.next().done;
  flush(A);
  if (end) {
   A.gen = null;
   A.done = true;
   break;
  }
 } while (performance.now() - t < ms);
 A.rev++;
}
function* draw(A) {
 yield* paper(A);
 A.out.g.drawImage(A.paper, 0, 0);
 yield;
 yield* land(A);
 yield* lay(A);
}
/** everything that is open already, onto the clean paper */
function* lay(A) {
 const a = SHEETS[A.z],
  b = G.chart.b[A.z];
 A.fresh.length = 0;
 A.lays = true;
 A.brush ||= brushes(A);
 A.mask.g.clearRect(0, 0, A.W, A.H);
 yield;
 A.out.g.globalCompositeOperation = 'copy';
 A.out.g.drawImage(A.paper, 0, 0);
 A.out.g.globalCompositeOperation = 'source-over';
 yield;
 let n = 0;
 for (let k = 0; k < a.w * a.h; k++)
  if (b[k >> 3] & (1 << (k & 7))) {
   stamp(A, k);
   if (++n % 40 === 0) yield;
  }
 yield;
 // now ink through the mask, in strips
 const t = canvas(A.W, 96);
 for (let y = 0; y < A.H; y += 96) {
  const n = min(96, A.H - y);
  t.g.globalCompositeOperation = 'copy';
  t.g.drawImage(A.mask, 0, y, A.W, n, 0, 0, A.W, n);
  t.g.globalCompositeOperation = 'source-in';
  t.g.drawImage(A.ink, 0, y, A.W, n, 0, 0, A.W, n);
  A.out.g.drawImage(t, 0, 0, A.W, n, 0, y, A.W, n);
  yield;
 }
}
/** the edge of what is known is not a row of squares: four blots with a ragged edge */
function brushes(A) {
 const r = Q * A.k,
  n = Math.ceil(r * 2.3);
 return [0, 1, 2, 3].map(q => {
  const c = canvas(n, n),
   im = c.g.createImageData(n, n);
  for (let j = 0; j < n; j++)
   for (let i = 0; i < n; i++) {
    const d = hypot(i - n / 2, j - n / 2) / r + (fbm((i / r) * 2.6 + q * 9, (j / r) * 2.6, 2) - 0.5) * 0.55;
    im.data[(j * n + i) * 4 + 3] = 255 * (1 - smooth(0.66, 0.98, d));
   }
  c.g.putImageData(im, 0, 0);
  return c;
 });
}
const cell = (A, k) => {
 const a = SHEETS[A.z],
  n = A.brush[0].width;
 return [Math.round(A.X(a.x + ((k % a.w) + 0.5) * Q) - n / 2), Math.round(A.Y(a.s + (floor(k / a.w) + 0.5) * Q) - n / 2), n];
};
const stamp = (A, k) => {
 const [x, y] = cell(A, k);
 A.mask.g.drawImage(A.brush[(k * 7) % 4], x, y);
};
let bit = null;
/** one square that has just opened */
function ink(A, k) {
 stamp(A, k);
 const [x, y, n] = cell(A, k);
 if (!bit || bit.width < n) bit = canvas(n, n);
 const g = bit.g;
 g.globalCompositeOperation = 'copy';
 g.drawImage(A.mask, x, y, n, n, 0, 0, n, n);
 g.globalCompositeOperation = 'source-in';
 g.drawImage(A.ink, x, y, n, n, 0, 0, n, n);
 A.out.g.drawImage(A.paper, x, y, n, n, x, y, n, n);
 A.out.g.drawImage(bit, 0, 0, n, n, x, y, n, n);
}
// ---- the paper ----
function* paper(A) {
 const {W, H, z} = A,
  g = A.paper.g,
  R = rng(77 + z * 13),
  // the outline: small tears, and the corners are worn round
  P = [],
  side = (x0, y0, x1, y1) => {
   const n = Math.ceil(hypot(x1 - x0, y1 - y0) / 9);
   for (let i = 0; i < n; i++) {
    const t = i / n,
     c = min(t, 1 - t) * n,
     tear = R() < 0.035 ? 3 + R() * 6 : 0,
     q = 3 + R() * 1.8 + tear + (c < 1 ? 5 : 0);
    P.push([lerp(x0, x1, t) + (y1 !== y0 ? (y1 > y0 ? -q : q) : 0), lerp(y0, y1, t) + (x1 !== x0 ? (x1 > x0 ? q : -q) : 0)]);
   }
  };
 side(0, 0, W, 0);
 side(W, 0, W, H);
 side(W, H, 0, H);
 side(0, H, 0, 0);
 const outline = () => {
  g.beginPath();
  P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
 };
 g.fillStyle = '#d6c496';
 g.fillRect(0, 0, W, H);
 yield;
 // clouds of age
 const w = Math.ceil(W / 6),
  h = Math.ceil(H / 6),
  c = canvas(w, h),
  im = c.g.createImageData(w, h);
 for (let j = 0; j < h; j++) {
  for (let i = 0; i < w; i++) {
   const v = fbm(i * 0.05 + z * 31, j * 0.05 + 7, 3),
    e = min(i, w - 1 - i, j, h - 1 - j) * 6,
    // brown to the edges, where hands have been
    b = clamp((v - 0.4) * 0.62 + 0.42 * Math.exp(-e / 26) * (0.5 + v), 0, 0.6),
    o = (j * w + i) * 4;
   im.data[o] = 122;
   im.data[o + 1] = 82;
   im.data[o + 2] = 36;
   im.data[o + 3] = b * 255;
  }
  if (j % 24 === 23) yield;
 }
 c.g.putImageData(im, 0, 0);
 g.drawImage(c, 0, 0, w * 6, h * 6);
 yield;
 // grain and fibres
 const t = canvas(128, 128),
  tm = t.g.createImageData(128, 128);
 for (let i = 0; i < 128 * 128; i++) {
  const v = R();
  tm.data[i * 4] = tm.data[i * 4 + 1] = tm.data[i * 4 + 2] = v < 0.5 ? 60 : 255;
  tm.data[i * 4 + 3] = abs(v - 0.5) * 50;
 }
 t.g.putImageData(tm, 0, 0);
 yield;
 g.fillStyle = g.createPattern(t, 'repeat');
 for (let y = 0; y < H; y += 128) {
  g.fillRect(0, y, W, 128);
  yield;
 }
 g.lineWidth = 0.7;
 for (let i = 0; i < (W * H) / 5200; i++) {
  const x = R() * W,
   y = R() * H,
   a = R() * 6.28;
  g.strokeStyle = R() < 0.5 ? '#6b4a2433' : '#fff4d455';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + cos(a) * 5, y + sin(a) * 5, x + cos(a + 0.8) * 10, y + sin(a + 0.8) * 10);
  g.stroke();
 }
 yield;
 // a cup stood here, with something in it that was not coffee; and somebody spilled water
 const cup = (x, y, r, a) => {
   for (let i = 0; i < 70; i++) {
    const q = (i / 70) * PI * 2 + z,
     v = vn(i * 0.22, z + r);
    g.beginPath();
    g.arc(x, y, r + (v - 0.5) * 2.4, q, q + 0.12);
    g.lineWidth = 1 + v * 3.4;
    g.strokeStyle = `rgba(92,52,18,${(a * smooth(0.25, 0.75, v)).toFixed(3)})`;
    g.stroke();
   }
  },
  blot = (x, y, r, a) => {
   g.beginPath();
   for (let i = 0; i <= 40; i++) {
    const q = (i / 40) * PI * 2,
     e = r * (0.72 + 0.5 * vn(cos(q) * 1.6 + x, sin(q) * 1.6 + y));
    g.lineTo(x + cos(q) * e, y + sin(q) * e);
   }
   g.fillStyle = `rgba(112,70,28,${a})`;
   g.fill();
   g.strokeStyle = `rgba(92,54,20,${a * 1.7})`;
   g.lineWidth = 1.6;
   g.stroke();
  };
 const S = min(W, H);
 cup(W * [0.76, 0.3, 0.68, 0.3][z], H * [0.16, 0.8, 0.3, 0.2][z], S * 0.085, 0.42);
 blot(W * [0.14, 0.8, 0.2, 0.75][z], H * [0.6, 0.3, 0.72, 0.62][z], S * 0.13, 0.085);
 blot(W * [0.62, 0.2, 0.8, 0.2][z], H * [0.93, 0.12, 0.9, 0.86][z], S * 0.07, 0.1);
 for (let i = 0; i < 26; i++) {
  g.beginPath();
  g.arc(R() * W, R() * H, 0.6 + R() * R() * 2.6, 0, 7);
  g.fillStyle = `rgba(70,40,16,${0.18 + R() * 0.3})`;
  g.fill();
 }
 yield;
 // folded many times: each field catches the light its own way, and the folds are worn
 const nx = z ? 2 : 4,
  ny = A.z ? 4 : 4;
 for (let i = 0; i < nx; i++)
  for (let j = 0; j < ny; j++) {
   const x = (i * W) / nx,
    y = (j * H) / ny,
    q = g.createLinearGradient(x, y, x + W / nx, y + (H / ny) * 0.3),
    d = (i + j) % 2;
   q.addColorStop(0, d ? '#fff6d422' : '#4a2c1026');
   q.addColorStop(1, d ? '#4a2c1014' : '#fff6d41c');
   g.fillStyle = q;
   g.fillRect(x, y, W / nx, H / ny);
   yield;
  }
 const crease = (x0, y0, x1, y1) => {
  const v = x0 === x1,
   n = Math.ceil((v ? y1 - y0 : x1 - x0) / 7);
  for (const [o, col, lw] of [
   [1.3, '#4e301466', 1.4],
   [0, '#fff3cfa6', 1.5],
   [-1.5, '#4e30142e', 1.6]
  ]) {
   g.beginPath();
   for (let i = 0; i <= n; i++) {
    const t = i / n,
     q = (vn(i * 0.3 + x0, y0 + 5) - 0.5) * 1.8 + o;
    g.lineTo(lerp(x0, x1, t) + (v ? q : 0), lerp(y0, y1, t) + (v ? 0 : q));
   }
   g.strokeStyle = col;
   g.lineWidth = lw;
   g.stroke();
  }
 };
 for (let i = 1; i < nx; i++) crease((i * W) / nx, 0, (i * W) / nx, H);
 yield;
 for (let j = 1; j < ny; j++) crease(0, (j * H) / ny, W, (j * H) / ny);
 for (let i = 1; i < nx; i++)
  for (let j = 1; j < ny; j++) {
   const x = (i * W) / nx,
    y = (j * H) / ny,
    q = g.createRadialGradient(x, y, 0, x, y, 9 + R() * 7);
   q.addColorStop(0, '#fff7deee');
   q.addColorStop(0.3, '#f4e6bf99');
   q.addColorStop(1, '#f4e6bf00');
   g.fillStyle = q;
   g.fillRect(x - 18, y - 18, 36, 36);
   if (R() < 0.4) {
    g.fillStyle = '#2a1a0e';
    g.beginPath();
    g.ellipse(x + 1, y, 1.5 + R() * 2, 1 + R(), R() * 3, 0, 7);
    g.fill();
   }
  }
 yield;
 // cut out, and a dark edge below it
 g.globalCompositeOperation = 'destination-in';
 outline();
 g.fillStyle = '#000';
 g.fill();
 yield;
 g.globalCompositeOperation = 'destination-over';
 outline();
 g.lineJoin = 'round';
 for (const [w, c] of [
  [3, '#0009'],
  [7, '#0005'],
  [12, '#0003']
 ]) {
  g.lineWidth = w;
  g.strokeStyle = c;
  g.stroke();
 }
 g.globalCompositeOperation = 'source-over';
}
// ---- the land in ink ----
/** a line drawn by hand: it wanders a little */
function stroke(A, L, w, col, dash, closed) {
 const g = A.ink.g;
 g.beginPath();
 L.forEach(([x, s], i) => {
  const X = A.X(x) + (vn(x * 0.11 + 3, s * 0.11) - 0.5) * 2.2,
   Y = A.Y(s) + (vn(x * 0.11 + 50, s * 0.11 + 9) - 0.5) * 2.2;
  i ? g.lineTo(X, Y) : g.moveTo(X, Y);
 });
 if (closed) g.closePath();
 g.setLineDash(dash || []);
 g.lineWidth = w * A.u;
 g.strokeStyle = col;
 g.stroke();
 g.setLineDash([]);
}
function* land(A) {
 const a = SHEETS[A.z],
  g = A.ink.g,
  {k, u, z} = A,
  R = rng(500 + z),
  S0 = a.s,
  S1 = a.s + a.h * Q,
  half = s => max(roadHW(s) + (s > CITY ? 1.6 : 0), 3.1 / k),
  land_ = (x, s) => abs(x - roadX(s)) < edge(s) + 20,
  mesa = z ? [] : MESA;
 g.lineCap = g.lineJoin = 'round';
 // a thin wash of colour, so that what is known is not as empty as what is not
 g.beginPath();
 for (let s = S0; s <= S1; s += 6) g.lineTo(A.X(roadX(s) - edge(s) - 12 - 7 * vn(s * 0.05, 2)), A.Y(s));
 for (let s = S1; s >= S0; s -= 6) g.lineTo(A.X(roadX(s) + edge(s) + 12 + 7 * vn(s * 0.05, 8)), A.Y(s));
 g.closePath();
 g.fillStyle = ['#b98a4a2e', '#5f6b3a33', '#7f94a02e', '#7a6a5a26'][z];
 g.fill();
 yield;
 if (z === 0) {
  // the dry river
  const M = [];
  for (let x = a.x; x <= a.x + a.w * Q; x += 7) {
   let b = 1e9,
    e = 0;
   for (let s = -62; s <= 24; s += 1.5) {
    const d = riverD(x, s);
    if (d < b) ((b = d), (e = s));
   }
   if (abs(x - roadX(e)) < edge(e) + 16) M.push([x, e]);
  }
  yield;
  const bank = q => M.map(([x, s], i) => [x, s + q * (6.2 + 2.6 * vn(i * 0.45 + q * 9, 4))]);
  g.beginPath();
  for (const [x, s] of bank(1)) g.lineTo(A.X(x), A.Y(s));
  for (const [x, s] of bank(-1).reverse()) g.lineTo(A.X(x), A.Y(s));
  g.fillStyle = '#7d8a7a38';
  g.fill();
  for (const q of [1, -1]) {
   stroke(A, bank(q), 1.25, INK);
   // short ticks down into the bed
   bank(q).forEach(
    ([x, s], i) =>
     i % 1 === 0 &&
     stroke(
      A,
      [
       [x + 2, s],
       [x + 1, s - q * (2.2 + 2 * R())]
      ],
      0.8,
      THIN
     )
   );
  }
  for (const [x, s] of M)
   if (R() < 0.7)
    stroke(
     A,
     [
      [x, s + R() * 3 - 1.5],
      [x + 5 + R() * 4, s + R() * 3 - 1.5]
     ],
     0.8,
     THIN
    );
  yield;
 }
 // rock and slopes: strokes that run down the hill, close together where it is steep and dark where the light does not come. Sand: dots
 const st = (4.7 / k) * (z ? 1.12 : 1),
  e = 2.2,
  thin = [],
  fat = [],
  dots = [];
 let row = 0;
 for (let s = S0; s < S1; s += st) {
  for (let x0 = a.x; x0 < a.x + a.w * Q; x0 += st) {
   const x = x0 + (R() - 0.5) * st * 0.9,
    S = s + (R() - 0.5) * st * 0.9;
   if (!land_(x, S) || abs(x - roadX(S)) < half(S) + 1.2 || z === 3) continue;
   if (S < -440 && abs(x) < 29) continue;
   if (mesa.some(m => hypot(x - m[0], S - m[1]) < m[2] + 9)) continue;
   const gx = (ground(x + e, -S) - ground(x - e, -S)) / (2 * e),
    gs = (ground(x, -S - e) - ground(x, -S + e)) / (2 * e),
    n = hypot(gx, gs) || 1e-6,
    // the light comes from the upper left, as on every map
    dark = 0.5 + (0.5 * (0.7 * -gx + 0.7 * gs)) / n;
   if (n > 0.46) {
    if (R() < 0.25 + 0.75 * smooth(0.42, 0.9, n) * lerp(0.55, 1, dark)) {
     const l = lerp(1.9, 4.6, smooth(0.45, 1.5, n)) * u * (0.8 + R() * 0.5);
     (dark > 0.55 ? fat : thin).push(A.X(x) - (-gx / n) * l, A.Y(S) - (gs / n) * l, A.X(x) + (-gx / n) * l, A.Y(S) + (gs / n) * l);
    }
   } else if (R() < 0.035 + 0.62 * smooth(0.1, 0.44, n) * lerp(0.3, 1, dark)) dots.push(A.X(x), A.Y(S), (0.42 + R() * 0.42) * u);
  }
  if (++row % 4 === 0) yield;
 }
 for (const [L, w, c] of [
  [thin, z ? 0.62 : 0.75, THIN],
  [fat, z ? 0.82 : 1.1, INK]
 ]) {
  for (let i = 0; i < L.length;) {
   g.beginPath();
   for (const n = min(L.length, i + 1600); i < n; i += 4) (g.moveTo(L[i], L[i + 1]), g.lineTo(L[i + 2], L[i + 3]));
   g.lineWidth = w * u;
   g.strokeStyle = c;
   g.stroke();
   yield;
  }
 }
 g.fillStyle = THIN;
 for (let i = 0; i < dots.length;) {
  g.beginPath();
  for (const n = min(dots.length, i + 2400); i < n; i += 3) (g.moveTo(dots[i], dots[i + 1]), g.arc(dots[i], dots[i + 1], dots[i + 2], 0, 7));
  g.fill();
  yield;
 }
 // waves of sand: thin soft lines along the slope, where it is too gentle for a wall
 if (z === 0) {
  const c = 8.6 / k;
  let row = 0;
  for (const dark of [0, 1]) {
   g.beginPath();
   for (let s0 = S0; s0 < S1; s0 += c) {
    for (let x0 = a.x; x0 < a.x + a.w * Q; x0 += c) {
     let x = x0 + (R() - 0.5) * c,
      s = s0 + (R() - 0.5) * c;
     const q = R();
     if (!land_(x, s) || s < -440 || abs(x - roadX(s)) < 15 || riverD(x, s) < 12 || mesa.some(m => hypot(x - m[0], s - m[1]) < m[2] + 15)) continue;
     const L = [];
     for (let i = 0; i < 5; i++) {
      const gx = ground(x + 3, -s) - ground(x - 3, -s),
       gs = ground(x, -s - 3) - ground(x, -s + 3),
       n = hypot(gx, gs) || 1e-6;
      if (!i && (n / 6 > 0.5 || q > 0.85 * smooth(0.13, 0.33, n / 6) || +(gs - gx > 0) !== dark)) break;
      L.push([x, s]);
      x += (gs / n) * 3.4;
      s -= (gx / n) * 3.4;
     }
     if (L.length < 5 || abs(L[4][0] - roadX(L[4][1])) < 8) continue;
     g.moveTo(A.X(L[0][0]), A.Y(L[0][1]));
     g.bezierCurveTo(A.X(L[1][0]), A.Y(L[1][1]), A.X(L[3][0]), A.Y(L[3][1]), A.X(L[4][0]), A.Y(L[4][1]));
    }
    if (++row % 5 === 0) yield;
   }
   g.lineWidth = (dark ? 0.95 : 0.6) * u;
   g.strokeStyle = dark ? '#5e4529' : '#7a5f3c';
   g.stroke();
   yield;
  }
 }
 // the table mountains: their upper edge, and the wall below it
 for (const [mx, ms, r, h] of mesa) {
  const top = ground(mx, -ms),
   T = [],
   F = [],
   n = Math.ceil((r * 6.28 * k) / 5.5);
  for (let i = 0; i < n; i++) {
   const q = (i / n) * PI * 2,
    dx = cos(q),
    ds = sin(q);
   let t = r * 0.4,
    f;
   while (t < r + 16 && ground(mx + dx * t, -ms - ds * t) > top - h * 0.3) t += 0.8;
   f = t;
   while (f < r + 20 && ground(mx + dx * f, -ms - ds * f) > top - h * 0.86) f += 1;
   T.push([mx + dx * t, ms + ds * t]);
   F.push(f - t);
  }
  g.beginPath();
  T.forEach(([x, s]) => g.lineTo(A.X(x), A.Y(s)));
  g.closePath();
  g.fillStyle = '#e8d9b0aa';
  g.fill();
  T.forEach(([x, s], i) => {
   const q = (i / n) * PI * 2 + (R() - 0.5) * 0.12,
    dark = 0.5 + 0.5 * (0.7 * cos(q) - 0.7 * sin(q)),
    l = max(3.6 / k, F[i] * (0.55 + R() * 0.75) * lerp(0.62, 1.12, dark));
   stroke(
    A,
    [
     [x, s],
     [x + cos(q) * l * 0.5, s + sin(q) * l * 0.5],
     [x + cos(q) * l, s + sin(q) * l]
    ],
    lerp(0.8, 1.75, dark),
    INK
   );
   // a second, shorter row where it is dark
   if (dark > 0.6 && i % 2)
    stroke(
     A,
     [
      [x + cos(q + 0.05), s + sin(q + 0.05)],
      [x + cos(q + 0.05) * l * 0.6, s + sin(q + 0.05) * l * 0.6]
     ],
     1,
     INK
    );
  });
  stroke(A, T, 1.7, INK, null, true);
  // cracks on top
  for (let i = 0; i < 3; i++) {
   const q = R() * 6.28,
    d = r * (0.15 + R() * 0.35),
    x = mx + cos(q) * d,
    s = ms + sin(q) * d;
   stroke(
    A,
    [
     [x, s],
     [x + 3 + R() * 3, s - 1 + R() * 2],
     [x + 6 + R() * 5, s - 2 + R() * 4]
    ],
    0.8,
    THIN
   );
  }
  yield;
 }
 // stones, trees, and in the city the houses
 const big = [],
  tree = [],
  box = [];
 near(-S1, -S0, c => {
  if (c.box) {
   if (c.tall && min(c.x1 - c.x0, c.z1 - c.z0) > 3.2) box.push([c.x0, c.x1, -c.z1, -c.z0]);
   return;
  }
  const s = -c.z;
  if (c.brk?.kind === 'tree' || (z && c.tall && c.r < 0.9)) tree.push([c.x, s]);
  else if (c.r > 1.15 && !c.ring && c.tall) big.push([c.x, s, c.r]);
 });
 yield;
 for (const [x, s, r] of big) {
  const n = 7,
   q = max(r, 2.6 / k),
   L = [];
  for (let i = 0; i < n; i++) L.push([x + cos((i / n) * 6.28) * q * (0.8 + R() * 0.45), s + sin((i / n) * 6.28) * q * (0.8 + R() * 0.45)]);
  g.beginPath();
  L.forEach(([x, s]) => g.lineTo(A.X(x), A.Y(s)));
  g.fillStyle = '#e2d2a8';
  g.fill();
  stroke(A, L, 1.05, INK, null, true);
  stroke(
   A,
   [
    [x + q * 0.1, s - q * 0.5],
    [x + q * 0.75, s + q * 0.05]
   ],
   0.9,
   INK
  );
 }
 yield;
 if (z === 1 || z === 2) {
  // a wood: small firs, never one in the other
  const seen = new Set(),
   gap = 13.5 * u ** 0.4;
  let n = 0;
  for (const [x, s] of tree) {
   if (abs(x - roadX(s)) < half(s) + 3 || abs(x - roadX(s)) > edge(s) + 16) continue;
   const X = A.X(x),
    Y = A.Y(s),
    i = floor(X / gap),
    j = floor(Y / gap),
    key = i * 4096 + j;
   if (seen.has(key)) continue;
   seen.add(key);
   const h = (6.2 + R() * 3.4) * u ** 0.6,
    w = h * 0.42;
   g.beginPath();
   g.moveTo(X, Y - h);
   g.lineTo(X - w * 0.62, Y - h * 0.42);
   g.lineTo(X - w * 0.3, Y - h * 0.45);
   g.lineTo(X - w, Y);
   g.lineTo(X + w, Y);
   g.lineTo(X + w * 0.3, Y - h * 0.45);
   g.lineTo(X + w * 0.62, Y - h * 0.42);
   g.closePath();
   g.fillStyle = z === 1 ? '#8a8a55bb' : '#d9d3bccc';
   g.fill();
   g.lineWidth = 0.95 * u ** 0.6;
   g.strokeStyle = INK;
   g.stroke();
   g.beginPath();
   g.moveTo(X + w * 0.25, Y - h * 0.55);
   g.lineTo(X + w * 0.6, Y - 1);
   g.moveTo(X, Y);
   g.lineTo(X, Y + h * 0.22);
   g.stroke();
   if (++n % 160 === 0) yield;
  }
  yield;
 }
 if (z === 3) {
  // houses from above: an outline, and lines across. Streets are what is left between them
  for (const [x0, x1, s0, s1] of box) {
   if (abs((x0 + x1) / 2) > 90 || s1 < S0) continue;
   const X0 = A.X(x0),
    X1 = A.X(x1),
    Y0 = A.Y(s1),
    Y1 = A.Y(s0);
   g.fillStyle = '#c9b58a';
   g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
   g.save();
   g.beginPath();
   g.rect(X0, Y0, X1 - X0, Y1 - Y0);
   g.clip();
   g.beginPath();
   for (let q = -(Y1 - Y0); q < X1 - X0; q += 5.2 * u) (g.moveTo(X0 + q, Y1), g.lineTo(X0 + q + (Y1 - Y0) + R() * 2, Y0));
   g.lineWidth = 0.75 * u;
   g.strokeStyle = THIN;
   g.stroke();
   g.restore();
   stroke(
    A,
    [
     [x0, s0],
     [x1, s0],
     [x1, s1],
     [x0, s1]
    ],
    1.35,
    INK,
    null,
    true
   );
   if (R() < 0.3) yield;
  }
  yield;
 }
 // the ways: two lines, and the paper between them
 const way = (L, w, col = INK, lw = 1.35, dash) => {
  const N = L.map(([x, s], i) => {
    const p = L[max(0, i - 1)],
     q = L[min(L.length - 1, i + 1)],
     l = hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
   }),
   e = q => L.map(([x, s], i) => [x + N[i][0] * q * w(s), s + N[i][1] * q * w(s)]);
  g.beginPath();
  for (const [x, s] of e(1)) g.lineTo(A.X(x), A.Y(s));
  for (const [x, s] of e(-1).reverse()) g.lineTo(A.X(x), A.Y(s));
  g.closePath();
  g.fillStyle = '#eadcb4';
  g.fill();
  stroke(A, e(1), lw, col, dash);
  stroke(A, e(-1), lw, col, dash);
 };
 if (z === 0) way(TRACK, () => max(1.6, 2 / k), THIN, 1, [5 * u, 3 * u]);
 if (z === 1) way(TRAIL, () => max(0.9, 1.6 / k), THIN, 0.9, [4 * u, 3 * u]);
 if (z === 3)
  for (const c of CROSS)
   way(
    [
     [-96, c],
     [-50, c],
     [0, c],
     [50, c],
     [96, c]
    ],
    () => 6.4
   );
 const M = [];
 for (let s = max(S0, -444); s <= S1; s += 4) M.push([roadX(s), s]);
 // the river of the city lies under the bridge
 if (z === 3) {
  for (let s = BRIDGE[0] + 6; s < min(S1, BRIDGE[1]); s += 6.5) {
   const L = [];
   for (let x = -96; x <= 96; x += 5) L.push([x, s + 1.5 * sin(x * 0.16 + s)]);
   stroke(A, L, 0.8, '#56615c', [9 * u, 5 * u]);
  }
  stroke(
   A,
   [
    [-96, BRIDGE[0]],
    [-40, BRIDGE[0] + 2],
    [-9, BRIDGE[0]],
    [9, BRIDGE[0]],
    [50, BRIDGE[0] + 2],
    [96, BRIDGE[0]]
   ],
   1.5,
   INK
  );
 }
 way(M, half, INK, 1.7);
 yield;
 if (z === 0) {
  // the barrier in the middle of the motorway, and the walls of the yard
  const B = [];
  for (let s = HWY[1]; s <= HWY[2]; s += 5) B.push([roadX(s), s]);
  stroke(A, B, 1, INK, [6 * u, 3 * u]);
  stroke(
   A,
   [
    [-6, -444],
    [-26.5, -444],
    [-26.5, -502],
    [26.5, -502],
    [26.5, -444],
    [6, -444]
   ],
   1.8,
   INK
  );
  stroke(
   A,
   [
    [-24.4, -446],
    [-24.4, -500],
    [24.4, -500],
    [24.4, -446]
   ],
   0.8,
   THIN
  );
 }
 if (z === 2) {
  // ice across the road
  for (let s = ICE[0]; s < ICE[1]; s += 3.4)
   stroke(
    A,
    [
     [roadX(s) - 3.6, s],
     [roadX(s) + 3.6, s + 3]
    ],
    0.9,
    '#5b6f7a'
   );
 }
}
// ---- the page ----
const views = [];
let was = 0;
/** which sheet p looks at, and which half of it */
const choice = p => {
 const m = p.menu,
  s = p.mode === 'seat' ? -TR.p.z : -p.z;
 m.z ??= sheetOf(s);
 m.f ??= s > SHEETS[m.z].s + (SHEETS[m.z].h * Q) / 2 ? 1 : 0;
 return m;
};
/** the page as text: the names of the pages, room for the sheet, the buttons. w, h: the picture of p in dots, z: how big letters are there */
export function chartHtml(p, w, h, z, tabs, kc) {
 const m = choice(p),
  f = fit(m.z, w * 0.97, h - 62 * z);
 return `${tabs}<div class="sheet" style="width:${f.W}px;height:${f.h}px"></div><div class="keys">${kc(p, 'move')}${f.two > 1 ? 'Other half, other sheet ' : 'Other sheet '}${kc(p, 'light')}Fold it up</div>`;
}
/** the buttons on this page. Returns true when it is folded up */
export function chartKeys(p, q, hit) {
 const m = choice(p),
  x = abs(q.mx) > 0.5 ? Math.sign(q.mx) : 0,
  y = abs(q.my) > 0.5 ? Math.sign(q.my) : 0;
 if (y && y !== m.y) m.f = y > 0 ? 1 : 0;
 if (x && x !== m.x) {
  m.z = (m.z + x + 4) % 4;
  m.f = undefined;
 }
 m.y = y;
 m.x = x;
 return !p.lock && (hit('light') || hit('bag') || hit('use') || hit('fire'));
}
function rose(g, rx, ry, r, dpr) {
 g.strokeStyle = g.fillStyle = INK;
 g.lineWidth = 1.5 * dpr;
 g.beginPath();
 g.moveTo(rx, ry - r);
 g.lineTo(rx + 5 * dpr, ry - 4 * dpr);
 g.lineTo(rx + r * 0.62, ry + 1);
 g.lineTo(rx + 4 * dpr, ry + 5 * dpr);
 g.lineTo(rx, ry + r * 0.85);
 g.lineTo(rx - 5 * dpr, ry + 4 * dpr);
 g.lineTo(rx - r * 0.6, ry);
 g.lineTo(rx - 4 * dpr, ry - 4 * dpr);
 g.closePath();
 g.stroke();
 // half of each point is dark
 g.beginPath();
 g.moveTo(rx, ry - r);
 g.lineTo(rx + 5 * dpr, ry - 4 * dpr);
 g.lineTo(rx, ry);
 g.moveTo(rx, ry + r * 0.85);
 g.lineTo(rx - 5 * dpr, ry + 4 * dpr);
 g.lineTo(rx, ry);
 g.moveTo(rx + r * 0.62, ry + 1);
 g.lineTo(rx + 4 * dpr, ry + 5 * dpr);
 g.lineTo(rx, ry);
 g.moveTo(rx - r * 0.6, ry);
 g.lineTo(rx - 4 * dpr, ry - 4 * dpr);
 g.lineTo(rx, ry);
 g.fill();
}
const BLOCK = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
/** what lies on top of the ink: names, the truck, the rose, the bar. oy: what of the sheet is above the picture */
function top(A, g, oy, h, dpr) {
 const {z, k} = A,
  a = SHEETS[z],
  // no letter is smaller than 14 dots
  L = Math.round(clamp(12 + 2.2 * k, 14.5, 19)) * dpr,
  full = [],
  X = A.X,
  Y = s => A.Y(s) - oy,
  low = !oy && h < A.H;
 g.lineCap = g.lineJoin = 'round';
 // the rose and the bar lie where there is no land
 {
  const [rx, ry] = z ? [A.W - 34 * dpr, 60 * dpr] : low ? [A.W - 62 * dpr, 62 * dpr] : [A.W - 58 * dpr, h - 66 * dpr],
   r = 27 * dpr;
  g.drawImage(
   once('rose' + dpr, 60 * dpr, 64 * dpr, g => rose(g, 30 * dpr, 34 * dpr, r, dpr)),
   Math.round(rx - 30 * dpr),
   Math.round(ry - 34 * dpr)
  );
  write(g, 'N', rx - 5 * dpr, ry - r - 19 * dpr, 15 * dpr, INK, 2 * dpr);
  full.push([rx - 20 * dpr, ry - 50 * dpr, rx + 20 * dpr, ry + 28 * dpr]);
  // a hundred metres
  const l = 100 * k,
   up = z > 0,
   bx = up ? 24 * dpr : low ? 26 * dpr : 28 * dpr,
   by = up ? h - (low ? 24 : 60) * dpr : low ? 40 * dpr : h - 34 * dpr;
  g.strokeStyle = INK;
  g.lineWidth = 1.7 * dpr;
  g.beginPath();
  if (up)
   (g.moveTo(bx - 5 * dpr, by),
    g.lineTo(bx + 5 * dpr, by),
    g.moveTo(bx, by),
    g.lineTo(bx + 0.8, by - l),
    g.moveTo(bx - 5 * dpr, by - l),
    g.lineTo(bx + 5 * dpr, by - l + 1));
  else
   (g.moveTo(bx, by - 5 * dpr),
    g.lineTo(bx, by + 5 * dpr),
    g.moveTo(bx, by),
    g.lineTo(bx + l, by + 0.8),
    g.moveTo(bx + l, by - 5 * dpr),
    g.lineTo(bx + l + 1, by + 5 * dpr));
  g.stroke();
  write(g, '100 m', up ? bx + 9 * dpr : bx + l + 9 * dpr, up ? by - l / 2 - 7 * dpr : by - 8 * dpr, 14.5 * dpr, INK);
  full.push(up ? [bx - 8 * dpr, by - l, bx + 70 * dpr, by] : [bx, by - 12 * dpr, bx + l + 70 * dpr, by + 12 * dpr]);
 }
 // the truck
 const s = -TR.p.z,
  on = s > a.s && s < a.s + a.h * Q && sheetOf(s) === z,
  tx = X(TR.p.x),
  ty = Y(s);
 if (!low) {
  const t = a.name,
   H = 21 * dpr,
   w = long(t, H),
   x = z ? (A.W - w) / 2 : 28 * dpr,
   y0 = z ? h - 36 * dpr : h - 80 * dpr,
   // on a small sheet the truck may stand on its name: then the name goes to the top
   y = on && BLOCK([x, y0, x + w, y0 + H], [tx - 18 * dpr, ty - 18 * dpr, tx + 18 * dpr, ty + 18 * dpr]) ? 20 * dpr : y0;
  write(g, t, x, y, H, INK, 2.5 * dpr);
  g.beginPath();
  g.moveTo(x - 3 * dpr, y + H + 5 * dpr);
  g.quadraticCurveTo(x + w / 2, y + H + 2 * dpr, x + w + 6 * dpr, y + H + 5 * dpr);
  g.lineWidth = 1.4 * dpr;
  g.strokeStyle = INK;
  g.stroke();
  full.push([x, y - 4, x + w, y + H + 8]);
 }
 if (on) full.push([tx - 13 * dpr, ty - 13 * dpr, tx + 13 * dpr, ty + 13 * dpr]);
 // the names. Each one looks for the free side of its place
 const names = [];
 SPOTS().forEach((q, i) => q[0] === z && G.chart.n[i] && names.push([q[1], q[2], q[3], INK, 0, q[5]]));
 // and what somebody has read about in a note, in pencil
 for (const n of NOTES) if (n.m && G.read?.[n.i] && sheetOf(n.m[0]) === z) names.push([n.m[1], roadX(n.m[0]), n.m[0], '#3c4a63', 1]);
 // the houses that stand there, so that no name lies on one
 g.strokeStyle = INK;
 for (const b of z < 3 ? BLD : []) {
  const cx = (b.x0 + b.x1) / 2,
   cs = -(b.z0 + b.z1) / 2;
  if (cs < a.s || cs > a.s + a.h * Q || !names.some(q => !q[4] && hypot(cx - q[1], cs - q[2]) < 40)) continue;
  const w = max(5 * dpr, (b.x1 - b.x0) * k),
   e = max(5 * dpr, (b.z1 - b.z0) * k),
   u = X(cx) - w / 2,
   v = Y(cs) - e / 2;
  g.fillStyle = '#d3bf90';
  g.fillRect(u, v, w, e);
  g.lineWidth = 1.4 * dpr;
  g.strokeRect(u, v, w, e);
  g.beginPath();
  for (let i = 4; i < w + e; i += 4.4 * dpr) (g.moveTo(u + min(i, w), v + max(0, i - w)), g.lineTo(u + max(0, i - e), v + min(i, e)));
  g.lineWidth = 0.8 * dpr;
  g.stroke();
  full.push([u - 2, v - 2, u + w + 2, v + e + 2]);
 }
 if (!z) for (const [x, s, r] of MESA) full.push([X(x - r), Y(s + r), X(x + r), Y(s - r)]);
 for (const [t, x, s, col, cross, side] of names) {
  // a name stands at its house, when there is one, and else at the spot itself
  let hs = null,
   hd = 40;
  for (const b of z < 3 && !cross && side === undefined ? BLD : []) {
   const d = hypot((b.x0 + b.x1) / 2 - x, (b.z0 + b.z1) / 2 + s) - (b.x1 - b.x0) / 2;
   if (d < hd) ((hd = d), (hs = b));
  }
  const px = X(hs ? (hs.x0 + hs.x1) / 2 : x),
   py = hs ? Y(-(hs.z0 + hs.z1) / 2) : Y(s);
  if (py < -20 || py > h + 20) continue;
  const W = t.length > 9 && t.includes(' ') ? [t.slice(0, t.lastIndexOf(' ')), t.slice(t.lastIndexOf(' ') + 1)] : [t],
   w = max(...W.map(q => long(q, L))),
   H = W.length * L * 1.42 - L * 0.42,
   o = ((hs ? (hs.x1 - hs.x0) / 2 : half2(s, x)) * k + 9) * dpr;
  let best = null,
   bc = 1e9;
  // SIDE: right, left, right above and below, left above and below, below, above, and further out
  for (const [n, [dx, dy, c]] of [
   [o, -H / 2, 0],
   [-o - w, -H / 2, 0.1],
   [o, -H - 8, 0.5],
   [o, 8, 0.5],
   [-o - w, -H - 8, 0.6],
   [-o - w, 8, 0.6],
   [-w / 2, 14 * dpr, 1.5],
   [-w / 2, -H - 14 * dpr, 1.5],
   [o * 1.9, -H / 2, 1.8],
   [-o * 1.9 - w, -H / 2, 1.9]
  ].entries()) {
   const b = [px + dx - 3, py + dy - 4, px + dx + w + 4, py + dy + H + 5];
   let v = (n === side ? -3 : c) + full.reduce((n, f) => n + (BLOCK(b, f) ? 6 : 0), 0);
   if (b[0] < 10 || b[2] > A.W - 10 || b[1] < 8 || b[3] > h - 8) v += 9;
   // not across the road
   for (let i = 0; i <= 4; i++) {
    const S = A.a_ - 0 + (0 - (py + dy + (H * i) / 4 + oy)) / k,
     r = X(roadX(S));
    if (r > b[0] - 5 && r < b[2] + 5) v += 2;
   }
   if (v < bc) ((bc = v), (best = b));
  }
  if (cross) {
   g.lineWidth = 2 * dpr;
   g.strokeStyle = col;
   g.beginPath();
   (g.moveTo(px - 5, py - 5), g.lineTo(px + 6, py + 5), g.moveTo(px + 5, py - 6), g.lineTo(px - 5, py + 5));
   g.stroke();
  }
  W.forEach((q, i) => write(g, q, best[0] + 3, best[1] + 4 + i * L * 1.42, L, col, undefined, z > 2));
  full.push([best[0], best[1] - L * 0.5, best[2], best[3] + L * 0.5]);
 }
 if (z === 0 && G.redStar) {
  // one line of a red pencil, drawn twice
  const x = X(roadX(338)),
   y = Y(338) + 4 * dpr;
  g.strokeStyle = '#b3241a';
  for (const q of [0, 0.9]) {
   g.beginPath();
   for (let i = 0; i <= 5; i++) {
    const e = -PI / 2 + (i * 4 * PI) / 5 + q * 0.05,
     r = (13 + 1.4 * vn(i + q * 7, 3)) * dpr;
    g.lineTo(x + cos(e) * r + q, y + sin(e) * r);
   }
   g.lineWidth = 2.1 * dpr;
   g.stroke();
  }
 }
 if (on) {
  g.save();
  g.translate(clamp(tx, 16 * dpr, A.W - 16 * dpr), ty);
  g.rotate(-TR.yaw);
  const q = 1.12 * dpr;
  g.scale(q, q);
  g.lineWidth = 6;
  g.strokeStyle = g.fillStyle = '#e6d7adcc';
  g.beginPath();
  g.rect(-6, -14, 12, 28);
  g.stroke();
  g.fillStyle = '#f3e7c4';
  g.fill();
  g.strokeStyle = g.fillStyle = '#1d130b';
  // wheels, load, cab, windscreen
  g.lineWidth = 2.6;
  g.beginPath();
  for (const [x, y] of [
   [-6.6, -9.5],
   [6.6, -9.5],
   [-6.6, 8],
   [6.6, 8]
  ])
   (g.moveTo(x, y - 2.4), g.lineTo(x, y + 2.4));
  g.stroke();
  g.lineWidth = 1.6;
  g.strokeRect(-5.4, -2.6, 10.8, 16);
  g.strokeRect(-5, -13.6, 10, 9.4);
  g.fillRect(-4, -10.6, 8, 3);
  g.lineWidth = 1;
  g.beginPath();
  for (const y of [1, 4.6, 8.2, 11.6]) (g.moveTo(-5.4, y), g.lineTo(5.4, y));
  g.stroke();
  g.restore();
 }
}
const half2 = (s, x) => (abs(x - roadX(s)) < 14 ? roadHW(s) : 6);
/** in every picture, after the words: draws on with the sheets, and puts one into el when p has the map open. w, h: the picture of p in dots */
export function drawChart(el, p, i, w, h, z) {
 const box = el?.querySelector('.sheet');
 if (!box) return;
 const m = choice(p),
  f = fit(m.z, w * 0.97, h - 62 * z),
  A = sheet(m.z, f);
 step(A);
 const V = show(p, i, A, f, m);
 if (V.parentNode !== box) box.append(V);
 // the paper lies there at once, also when its ink is still being drawn
 box.classList.toggle('raw', !A.done);
}
/** the picture of a sheet for one player, drawn again only when something on it has changed */
function show(p, i, A, f, m) {
 A.a_ = SHEETS[m.z].s + SHEETS[m.z].h * Q + f.m[2] / f.k;
 const V = (views[i] ??= document.createElement('canvas')),
  key = [
   A.rev,
   A.done,
   rev,
   m.z,
   m.f,
   f.W,
   f.h,
   Math.round(TR.p.x),
   Math.round(TR.p.z),
   TR.yaw.toFixed(1),
   !!G.redStar,
   Object.keys(G.read || {}).length
  ].join();
 if (V.key !== key) {
  V.key = key;
  if (V.width !== f.W || V.height !== f.h) ((V.width = f.W), (V.height = f.h), (V.g = null));
  const g = (V.g ||= V.getContext('2d', {willReadFrequently: true})),
   oy = f.two > 1 && !m.f ? f.H - f.h : 0;
  g.globalCompositeOperation = 'copy';
  g.drawImage(A.out, 0, -oy);
  g.globalCompositeOperation = 'source-over';
  if (A.done) top(A, g, oy, f.h, 1);
 }
 return V;
}
let last = 0;
/** a little of the work on a sheet, once in each picture however many people look at it */
function step(A) {
 if ((!A.gen && !A.fresh.length) || performance.now() - last < 2.5) return;
 if (A.gen) work(A, 1.5);
 else {
  const f = A.fresh;
  if (f.length) {
   for (let n = 0; n < 6 && f.length; n++) ink(A, f.shift());
   A.rev++;
  }
 }
 last = performance.now();
}
/** once in each picture, also while nobody has it open: the sheet of the zone they are in lies ready. w, h: the smallest picture, z as above */
export function readyChart(p, i, w, h, z) {
 const k = sheetOf(-TR.p.z),
  f = fit(k, w * 0.97, h - 62 * z),
  A = sheet(k, f);
 step(A);
 if (A.done && (views[i]?.warm !== rev || views[i].A !== A)) {
  const V = show(p, i, A, f, {z: k, f: 0});
  V.warm = rev;
  V.A = A;
 }
}
/** for the test: a new sheet from the first line to the last. How long each piece of the work takes, in milliseconds */
export function pieces(z, w, h, big) {
 sheets.length = 0;
 const T = [];
 let t = performance.now();
 const A = sheet(z, fit(z, w * 0.97, h - 62 * big));
 T.push(performance.now() - t);
 for (let e = false; !e;) {
  t = performance.now();
  e = A.gen.next().done;
  flush(A);
  T.push(performance.now() - t);
 }
 A.gen = null;
 A.done = true;
 A.rev++;
 return T;
}
