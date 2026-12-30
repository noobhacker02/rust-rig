// Closes the real hand (tools/fit.cjs) on every gun and on everything else hands hold, and writes src/grips.js.
//   node tools/grips.cjs [ids]     only these, the others stay as they are. ids: guns (GUNS below) and things (tools/things.cjs). Shapes that were read once lie in test/out/things: NEW=1 reads them again
// Right hand: the web of the hand high behind the handle, three fingers round the front, the first one along the frame (nobody walks about with
// it on the trigger), the thumb forward along the left side. Left hand: on a pistol over the right one, its thumb forward below the other thumb.
// On a long gun under the fore-end, or round the handle in front.
const L = require('../test/lib.cjs'),
 fs = require('fs'),
 path = require('path'),
 {execFileSync} = require('child_process'),
 {fit, look, mirror, handTris, turned, posed, HD, V} = require('./fit.cjs'),
 {solid, field, triangles} = require('./solid.cjs'),
 {THINGS, open} = require('./things.cjs');
const OUT = path.join(__dirname, '../src/grips.js'),
 KEEP = path.join(__dirname, '../test/out/things/');
/** how the left hand holds it: over the right one, under the fore-end, round a post, on a spade handle */
const GUNS = {
 pistol: 'over',
 revolver: 'over',
 flaregun: 'over',
 sawn: 'under',
 shotgun: 'under',
 smg: 'post',
 nailer: 'over',
 turner: 'under',
 rifle: 'under',
 sniper: 'under',
 crossbow: 'under',
 lmg: 'under',
 flamer: 'post',
 mounted: 'spade',
 cannon: 'spade',
 launcher: 'spade'
};
const {min, max, abs, hypot, sin, cos} = Math;
const box = (c, h, r) => (x, y, z) => {
 const a = abs(x - c[0]) - h[0] + r,
  b = abs(y - c[1]) - h[1] + r,
  d = abs(z - c[2]) - h[2] + r;
 return hypot(max(a, 0), max(b, 0), max(d, 0)) + min(max(a, b, d), 0) - r;
};
/** the place round the trigger belongs to nobody */
const TRIGGER = box([0, -0.0155, -0.036], [0.0165, 0.0185, 0.028], 0.004);
const both =
 (...f) =>
 (x, y, z) => {
  let m = 9;
  for (const q of f) m = min(m, q(x, y, z));
  return m;
 };
const flip = f => (x, y, z) => f(-x, y, z);
const best = (list, how) => {
 let b = null;
 for (const o of list) {
  const r = how(o);
  if (r && (!b || r.s < b.s)) b = r;
 }
 return b;
};
const grid = (...a) => a.reduce((s, l) => s.flatMap(x => l.map(y => [...x, y])), [[]]);
// ---- the right hand on the handle of a gun
const RIGHT = [0.2, 0.05, 0.3, 0.18, 0, 0.35, 1.1, 0.68, -0.02, 0.35, 1.1, 0.68, -0.05, 0.35, 1.05, 0.65, 0.75, -0.2, 0.25, 0.1];
function right(d, o = {}) {
 const f = both(d, TRIGGER);
 return best(grid([-0.005, 0.007, 0.019, 0.031], [-0.064, -0.055, -0.046], [-0.1, 0.05], [0.02, 0.14]), ([z, y, yaw, down]) => {
  const r = fit(
   f,
   {p: [0.004, y, z], q: turned([sin(yaw), -down, cos(yaw)], [0, 1, down]), pose: RIGHT},
   {
    touch: {1: 2, 3: 0.4, 4: 0.6, 6: 1, 7: 1, 9: 1, 10: 1, 12: 0.7, 13: 0.7, 15: 0.5, 16: 0.7},
    stiff: 5,
    alike: 14,
    first: 1,
    wrap: [
     [1, 1.5],
     [2, 1.5],
     [3, 1.4]
    ],
    move: [0.01, 0.03, 0.01],
    turn: 60,
    steps: 60,
    tip: [[16, 0.017, [null, o.thumb ?? 0.004, null], 0.5]],
    way: [
     [15, [null, 0.1, -1], 0.25],
     [16, [0.05, 0.05, -1], 0.5],
     [4, [null, 0.12, -1], 0.4]
    ],
    ...o.want
   }
  );
  // as high as it goes, but with the other three fingers round the handle
  r.s -= r.p[1] * 800;
  for (const j of [7, 10, 13]) r.s += 25 * max(0, r.pads[j] - 3);
  return r;
 });
}
// ---- the left one over it
const OVER = [0.02, 0.05, 0.9, 0.5, -0.02, 0.1, 0.95, 0.55, -0.05, 0.15, 1.0, 0.6, -0.1, 0.2, 1.0, 0.6, -0.55, 0.45, 0.05, 0.05];
const handOf = R => solid(handTris(R), [-0.13, -0.24, -0.14], [0.13, 0.12, 0.2], 0.0025, 0.03);
function over(d, R, o = {}) {
 const f = flip(both(d, TRIGGER, handOf(R))),
  [, y, z] = R.p;
 return best(grid([0.03, 0.05], [-0.042, -0.028], [-0.018, 0.002], [0.05, 0.25], [0.25, 0.5]), ([x, dy, dz, pi, yw]) =>
  fit(
   f,
   {p: [x, y + dy, z + dz], q: turned([yw, pi, 0.9], [0, 1, -pi]), pose: OVER},
   {
    touch: {1: 2, 3: 0.6, 4: 1, 6: 0.8, 7: 1, 9: 0.8, 10: 1, 12: 0.6, 13: 0.7, 15: 0.4, 16: 0.6},
    stiff: 7,
    alike: 14,
    wrap: [
     [0, 1.05],
     [1, 1.15],
     [2, 1.2],
     [3, 1.2]
    ],
    move: [0.006, 0.01, 0.02],
    turn: 60,
    steps: 60,
    tip: [[16, 0.017, [null, y + (o.thumb ?? 0.039), null], 0.5]],
    way: [
     [15, [null, 0.1, -1], 0.8],
     [16, [null, 0.05, -1], 0.8]
    ],
    ...o.want
   }
  )
 );
}
// ---- under the fore-end: it lies in the open hand, the fingers come up on the far side, the thumb points forward on the near one
const UNDER = [0.05, 0.25, 0.75, 0.45, 0, 0.3, 0.8, 0.48, -0.03, 0.3, 0.8, 0.48, -0.08, 0.3, 0.8, 0.48, 0.1, -0.2, 0.3, 0.2];
function under(d, h2, o = {}) {
 const f = flip(d);
 return best(grid([0.25, 0.55], [0.3, 0.55], [-0.02, 0.0, 0.02], [0.03, 0.045], [-0.01, 0.012]), ([ph, k, al, dn, x]) => {
  // z: the way the sleeve goes, to the left, down and back. The thumb side looks forward
  const r = fit(
   f,
   {p: [x, h2[1] - dn, h2[2] + al], q: turned([cos(ph), -sin(ph) - 0.2, k], [0, 0.25, -1]), pose: UNDER},
   {
    touch: {1: 2, 2: 0.8, 3: 1, 4: 1.2, 5: 0.8, 6: 1, 7: 1.3, 8: 0.8, 9: 1, 10: 1.3, 11: 0.5, 12: 0.7, 13: 0.9, 15: 0.8, 16: 1.2},
    stiff: 5,
    alike: 20,
    move: [0.004, 0.004, 0.03],
    turn: 420,
    steps: 70,
    way: [
     [15, [null, 0.45, -1], 0.35],
     [16, [null, 0.35, -1], 0.35]
    ],
    ...o.want
   }
  );
  // the tips come up on the far side, and the thumb lies on the near one
  let up = 0;
  for (const j of [4, 7, 10, 16]) up += min(0, 3 - r.pads[j]);
  r.s -= up * 12;
  return r;
 });
}
// ---- round an upright handle: a fist, the thumb over the first finger or forward
const POST = [0.03, 0.75, 1.15, 0.7, 0, 0.8, 1.15, 0.7, -0.02, 0.8, 1.15, 0.7, -0.05, 0.8, 1.1, 0.68, 0.5, -0.1, 0.35, 0.25];
/** at: a point on the handle where the middle of the fist goes. side -1 left */
function post(d, at, side = 1, o = {}) {
 const f = side < 0 ? flip(d) : d;
 return best(grid(...(o.from || [[-0.006, 0.006], [-0.012, 0.0, 0.012], [-0.3, 0, 0.3], o.pitch || [-0.1, 0.15]])), ([x, z, yaw, down]) =>
  fit(
   f,
   {p: [at[0] * side + x, at[1], at[2] + z], q: turned([sin(yaw), -down, cos(yaw)], [0, 1, down]), pose: o.pose || POST},
   {
    touch: {1: 2.4, 2: 0.6, 3: 0.8, 4: 1, 5: 0.6, 6: 0.8, 7: 1, 8: 0.6, 9: 0.8, 10: 1, 11: 0.4, 12: 0.6, 13: 0.8, 15: 0.6, 16: 0.9},
    stiff: 5,
    alike: 14,
    move: [0.006, 0.03, 0.006],
    turn: [60, 20, 60],
    steps: 60,
    ...o.want
   }
  )
 );
}
// ---- a small round thing between two finger tips and the thumb, the palm down, the other fingers out of the way
const PINCH = [0.03, 0.55, 0.75, 0.42, 0, 0.6, 0.8, 0.45, -0.02, 0.95, 1.3, 0.7, -0.05, 1.05, 1.3, 0.7, 0.35, -0.05, 0.35, 0.3];
function pinch(d, at, side = 1) {
 const f = side < 0 ? flip(d) : d;
 return best(grid([0.9, 1.1, 1.3, 1.6], [1.6, 1.8, 2]), ([lift, roll]) => {
  // the sleeve rises away from the wheel, or the knuckles are in the tyre
  const q = turned([0, lift, 1], [cos(roll) * hypot(lift, 1), sin(roll), -sin(roll) * lift]),
   // where the tips meet, in the hand
   c = new V.Vector3(-0.037, 0.046, -0.012).applyQuaternion(new V.Quaternion(...q));
  return fit(
   f,
   {p: [at[0] - c.x, at[1] + 0.012 - c.y, at[2] - c.z], q, pose: PINCH},
   {touch: {4: 2, 7: 1, 16: 2}, stiff: 4, alike: 4, first: 2, move: 0.02, turn: 20, steps: 60}
  );
 });
}
// ---- everything that is no gun: the handle runs along y through the middle of the hand (tools/things.cjs)
/** the lever of a house door (places.js `door`), in the frame of the left hand: along it y (to the right), n from the door to whoever opens it, a up. The
 * elbow is behind and a little below. The plate and the neck are at one end or the other, wherever one stands: at both here */
const LATCH = (x, y, z) => {
  const n = -0.447 * x + 0.894 * z,
   a = -0.894 * x - 0.447 * z,
   Y = abs(y);
  return min(
   box([0, 0, 0], [0.011, 0.06, 0.011], 0.007)(a, y, n),
   box([0, 0.045, -0.021], [0.01, 0.01, 0.021], 0.005)(a, Y, n),
   box([0, 0.03, -0.04], [0.08, 0.025, 0.0075], 0.004)(a, Y, n),
   n + 0.04
  );
 },
 /** a wheel nut on its stud (truckbody.js NUT), y from the wheel to whoever fits it, the forearm comes along z. The wheel itself is there too, and all
  * round what sticks out of it: the cap in the middle and the other nuts, wherever they are */
 NUTS = (x, y, z) => {
  const o = hypot(x, z),
   both = (p, q) => min(max(p, q), 0) + hypot(max(p, 0), max(q, 0)),
   pin = (r, a, b) => both(o - r, max(a - y, y - b));
  return min(pin(0.0185, 0, 0.02), pin(0.0105, 0, 0.033), y + 0.001, both(0.041 - o, y - 0.033));
 },
 /** the wheel brace (hands.js TOOL.brace): a wrapped grip, then the bare bar up to where it bends */
 BRACE = (x, y, z) => {
  const pin = (r, a, b) => {
   const p = hypot(x, z) - r,
    q = max(a - y, y - b);
   return min(max(p, q), 0) + hypot(max(p, 0), max(q, 0));
  };
  return min(pin(0.0165, -0.075, 0.165), pin(0.0115, -0.08, 0.28));
 },
 SHAPES = {latch: {L: LATCH}, nut: {L: NUTS, R: NUTS, how: pinch}, brace: {R: BRACE, L: BRACE}};
const FLAT = [0.12, 0.12, 0.2, 0.12, 0.03, 0.1, 0.2, 0.12, -0.04, 0.12, 0.22, 0.13, -0.12, 0.15, 0.25, 0.15, -0.1, -0.1, 0.1, 0.05],
 HOLD = {
  // a real fist, the tool a little slanting through it as in any workshop
  wrench: {pitch: [-0.05, 0.2]},
  brace: {pitch: [-0.05, 0.2]},
  bat: {pitch: [-0.05, 0.2]},
  machete: {pitch: [-0.05, 0.2]},
  // the forearm comes from below: the wrist stays lower than the knuckles, and the sleeve does not hide the hand
  smg: {pitch: [0.2, 0.35, 0.5], want: {turn: [260, 20, 60], move: [0.006, 0.02, 0.006]}},
  // it hangs from the fingers: they go right round below the bar
  can: {
   from: [
    [0, 0.008],
    [0, 0.012],
    [-0.1, 0.1],
    [-0.1, 0.1]
   ],
   pose: [0.03, 0.5, 1.45, 0.8, 0, 0.55, 1.45, 0.8, -0.02, 0.55, 1.45, 0.8, -0.05, 0.55, 1.4, 0.78, 0.4, -0.1, 0.35, 0.25],
   want: {
    touch: {1: 1, 2: 0.8, 3: 1.2, 4: 1, 5: 0.8, 6: 1.2, 7: 1, 8: 0.8, 9: 1.2, 10: 1, 11: 0.5, 12: 0.8, 13: 0.8, 15: 0.4, 16: 0.6},
    move: [0.05, 0.05, 0.02],
    turn: 90,
    stiff: 8
   }
  },
  // thin: the fingers close all the way and the thumb lies on the first one
  spoon: {
   from: [
    [-0.004, 0.006],
    [-0.004, 0.006],
    [-0.15, 0.15],
    [0, 0.15]
   ],
   pose: [0.03, 1.0, 1.65, 1.0, 0, 1.05, 1.65, 1.0, -0.02, 1.05, 1.65, 1.0, -0.05, 1.05, 1.6, 0.98, 0.75, -0.15, 0.45, 0.35],
   want: {touch: {1: 1, 2: 0.6, 3: 1, 4: 1, 6: 1, 7: 1, 9: 1, 10: 1, 12: 0.6, 13: 0.6, 16: 0.4}, stiff: 14, turn: 90}
  },
  // thumbs lie along the rim
  rim: {want: {turn: [40, 40, 40]}},
  carrim: {want: {turn: [40, 40, 40]}},
  box: {pose: FLAT, want: {touch: {1: 2, 2: 0.6, 3: 0.8, 4: 1, 5: 0.6, 6: 0.8, 7: 1, 8: 0.6, 9: 0.8, 10: 1, 12: 0.6, 13: 0.8}, turn: 30}}
 };
const row = h => h && [...h.p, ...h.q, ...h.pose].map((x, i) => +x.toFixed(i < 7 ? 4 : 3)),
 unrow = g => g && {p: g.slice(0, 3), q: g.slice(3, 7), pose: g.slice(7)};
/** src/grips.js as it is */
const read = (exports.read = () => {
 const s = fs.readFileSync(OUT, 'utf8');
 return eval('(' + s.replace(/^[\s\S]*?GRIPS = /, '').replace(/;\s*$/, '') + ')');
});
/** a solid that was made once is read again */
function kept(name, T, lo, hi) {
 const f = KEEP + name + '.grid';
 if (!T) {
  const b = fs.readFileSync(f),
   k = b.readUInt32LE(0),
   g = JSON.parse(b.subarray(4, 4 + k).toString());
  g.D = new Float32Array(b.buffer.slice(b.byteOffset + 4 + k, b.byteOffset + b.length));
  return field(g);
 }
 const s = solid(T, lo, hi, 0.0025, 0.03),
  {D, ...g} = s.grid,
  k = Buffer.alloc(4);
 let j = JSON.stringify(g);
 while (j.length % 4) j += ' ';
 k.writeUInt32LE(j.length);
 fs.mkdirSync(KEEP, {recursive: true});
 fs.writeFileSync(f, Buffer.concat([k, Buffer.from(j), Buffer.from(D.buffer)]));
 return s;
}
Object.assign(exports, {
 GUNS,
 right,
 over,
 under,
 post,
 HOLD,
 both,
 flip,
 best,
 grid,
 box,
 kept,
 handOf,
 row,
 unrow,
 KEEP,
 look,
 mirror,
 fit,
 turned,
 posed,
 HD
});
if (require.main === module) {
 const all = process.argv[2] ? process.argv[2].split(',') : [...new Set([...Object.keys(GUNS), ...Object.keys(THINGS), ...Object.keys(SHAPES)])],
  ids = all.filter(i => GUNS[i]),
  things = all.filter(i => THINGS[i] || SHAPES[i]),
  mine = {},
  miss = ids.filter(i => process.env.NEW || !fs.existsSync(KEEP + i + '-3.grid')),
  missT = things.filter(i => THINGS[i] && !SHAPES[i] && (process.env.NEW || !fs.existsSync(KEEP + i + '-0.json')));
 const go = async b => {
  if (missT.length) {
   L.build();
   const p = await L.page(b, 200, 120, 5);
   await open(p);
   fs.mkdirSync(KEEP, {recursive: true});
   for (const id of missT)
    for (let k = 0; k < THINGS[id][1]; k++) {
     const r = await p.evaluate(([id, k]) => thing(id, k), [id, k]);
     if (!r) throw Error('no scene for ' + id);
     fs.writeFileSync(KEEP + id + '-' + k + '.json', JSON.stringify(Object.fromEntries(Object.entries(r).map(([h, o]) => [h, o.T]))));
     console.log(
      'read',
      id,
      k,
      Object.entries(r)
       .map(([h, o]) => h + ' ' + o.T.length / 9)
       .join(' ')
     );
    }
   await p.close();
  }
  if (miss.length) {
   L.build();
   const p = await L.page(b, 200, 120, 5);
   await p.evaluate(() => {
    rig.OPT.intro = 0;
    rig.join(['p0', 'p1']);
    rig.start(0);
    rig.resetTruck(-190, {keep: true});
    window.take = (id, lv) => {
     const q = rig.P[0];
     Object.assign(q, {mode: 'foot', seat: -1, x: rig.roadX(-150), z: 150, yaw: 0, pitch: 0, scan: false, carry: null});
     q.guns.length = 1;
     Object.assign(q.guns[0], {id, n: 5, lv});
     q.gi = 0;
     for (let i = 0; i < 40; i++) {
      rig.G.spawnT = rig.G.raidT = 9999;
      rig.tick(
       1 / 60,
       rig.P.map(() => rig.none())
      );
      rig.pose(1000 + i * 16, 1 / 60);
     }
    };
   });
   for (const id of miss) {
    // as it is in the own view and as the others see it, bare and with everything built on
    let n = 0;
    for (const lv of [0, 3]) {
     await p.evaluate(([id, lv]) => take(id, lv), [id, lv]);
     for (const g of ['vg', 'wg']) {
      const {T, h2} = await p.evaluate(`(${triangles})(rig.P[0].${g}['${id}'])`);
      kept(id + '-' + n++, T, [-0.13, -0.2, -0.46], [0.13, 0.16, 0.18]).h2 = h2;
      if (n === 1) fs.writeFileSync(KEEP + id + '.json', JSON.stringify({h2: h2 || null}));
     }
    }
   }
  }
  if (process.env.READ) return;
  const old = read();
  for (const id of ids) {
   const t0 = Date.now(),
    d = both(...[0, 1, 2, 3].map(i => kept(id + '-' + i))),
    {h2} = JSON.parse(fs.readFileSync(KEEP + id + '.json', 'utf8')),
    how = GUNS[id];
   let R, l;
   if (how === 'spade') {
    // two upright handles side by side, a fist round each
    R = post(d, [0, h2[1], h2[2]]);
    l = post(d, h2, -1);
   } else {
    R = right(d, id === 'shotgun' || id === 'sniper' ? {thumb: -0.02} : {});
    l = how === 'over' ? over(d, R) : how === 'post' ? post(d, h2, -1, HOLD[id]) : under(d, h2);
   }
   mine[id] = [row(mirror(l)), row(R)];
   const say = (n, h) => `${n} ${h.deep.toFixed(1)} mm in, touches with ${(h.near * 100).toFixed(0)} %, ${h.s.toFixed(0)}`;
   console.log(id.padEnd(9), say('right', R), '|', say('left', l), '|', Date.now() - t0, 'ms');
  }
  for (const id of things) {
   const t0 = Date.now(),
    T = [0, 1, 2].slice(0, SHAPES[id] ? 0 : THINGS[id][1]).map(k => JSON.parse(fs.readFileSync(KEEP + id + '-' + k + '.json', 'utf8'))),
    got = {};
   for (const [h, side] of [
    ['L', -1],
    ['R', 1]
   ]) {
    // the other hand on a bat holds the same handle, only further down
    if (SHAPES[id]) {
     if (SHAPES[id][h]) got[h] = (SHAPES[id].how || post)(SHAPES[id][h], [0, 0, 0], side, HOLD[id] || {});
     continue;
    }
    const from = T[0][h] ? h : id === 'bat' ? 'R' : null;
    if (!from || !THINGS[id][0].includes(h)) continue;
    // a tool turns in the hand when the arm swings: every moment has to be all right
    const f = both(...T.filter(t => t[from]).map(t => solid(t[from], [-0.13, id === 'bat' ? -0.25 : -0.14, -0.16], [0.13, 0.14, 0.14], 0.0025, 0.03)));
    got[h] = post(h === 'L' && from === 'R' ? (x, y, z) => f(x, y - 0.1, z) : f, [0, 0, 0], side, HOLD[id] || {});
   }
   mine[id] = [got.L ? row(mirror(got.L)) : null, got.R ? row(got.R) : null];
   console.log(
    id.padEnd(9),
    Object.entries(got)
     .map(([h, o]) => `${h} ${o.deep.toFixed(1)} mm in, touches with ${(o.near * 100).toFixed(0)} %, moved ${o.p.map(x => (x * 1000).toFixed(0))} mm`)
     .join(' | '),
    '|',
    Date.now() - t0,
    'ms'
   );
  }
  const every = {...old, ...mine};
  const to = process.env.TO || OUT;
  fs.writeFileSync(
   to,
   '// Written by tools/grips.cjs. Do not edit by hand: run  node tools/grips.cjs  after changing the shape of a gun or of the hand.\n// For every gun and for everything else that is held, the left hand, then the right: where it is, how it is turned, and its 20 joints\nexport const GRIPS = {\n' +
    Object.keys(every)
     .map(i => ` ${i}: ${JSON.stringify(every[i])}`)
     .join(',\n') +
    '\n};\n'
  );
  execFileSync('npx', ['prettier', '--write', to], {cwd: path.join(__dirname, '..'), stdio: 'ignore'});
 };
 // the game is only opened for shapes nobody has read yet. READ=1: only that
 miss.length || missT.length ? L.run(go) : go();
}
