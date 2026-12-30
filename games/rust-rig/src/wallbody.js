// The wall across the end of the desert and its one gate: how it looks and what it stands in the way of. When it opens is in wall.js.
// People built it in fear out of what stood around: containers, buses, sheet metal, poles with a point. It goes from rock to rock.
import {V, sin, cos, min, max, abs, PI, floor, rng, lerp} from './core.js';
import {At, X, XC, apart, container, bus, sandbags, fireBarrel, barrel, tyre, jersey, glowBox, meshes, bake} from './places.js';
import {ground, roadX, roadYaw, rect, circ, root} from './world.js';
/** s: where it stands. w: half as wide as the gate. up: how far the gate goes up. The rest is filled in by buildWall() */
export const wall = {s: 338, w: 4.3, up: 5.1, x: 0, y: 0, z: -338, gz: -339.7, six: [], lights: [], posts: [], guns: [], walk: [], man: null};
const COL = ['#6e3a26', '#3d5661', '#59613f', '#7d5a2e', '#5b5450', '#7a3524', '#46605a', '#8a6a3c'],
 STEEL = '#3a3e40',
 PI2 = PI / 2,
 T = 2.6;
/** the plants and stones that would stand in it, or right in front of the gate, are not planted */
export const inWall = (x, s) => abs(s - wall.s) < 5 || (abs(s - wall.s) < 16 && abs(x - roadX(s)) < 13);
// what is painted by hand: the words on the road and the red star on the gate
let ink = null;
function inkMat() {
 if (ink) return ink;
 const c = document.createElement('canvas');
 c.width = 512;
 c.height = 1536;
 const x = c.getContext('2d'),
  r = rng(77);
 x.clearRect(0, 0, 512, 1536);
 x.fillStyle = '#8f1a14';
 x.textAlign = 'center';
 x.font = '900 300px Impact,"Arial Narrow",sans-serif';
 [
  ['RED', 300],
  ['OR', 620],
  ['DEAD', 960]
 ].forEach(([t, y]) => {
  x.save();
  x.translate(256, y);
  x.rotate((r() - 0.5) * 0.05);
  x.scale(1, 1.05);
  x.fillText(t, 0, 0, 480);
  x.restore();
  // it ran before it was dry
  for (let i = 0; i < 7; i++) x.fillRect(60 + r() * 390, y - 20, 3 + r() * 7, 20 + r() * 60);
 });
 // the star: eight rays, painted with a broad brush
 x.save();
 x.translate(256, 1280);
 x.lineCap = 'round';
 x.strokeStyle = '#c4231b';
 for (let i = 0; i < 8; i++) {
  const a = (i * PI) / 4 + 0.12,
   l = i % 2 ? 150 : 205;
  x.lineWidth = i % 2 ? 26 : 38;
  x.beginPath();
  x.moveTo(sin(a) * 46, cos(a) * 46);
  x.lineTo(sin(a) * l, cos(a) * l);
  x.stroke();
 }
 x.beginPath();
 x.arc(0, 0, 66, 0, 7);
 x.fill();
 x.restore();
 // worn: small holes everywhere, and tyres went over it
 x.globalCompositeOperation = 'destination-out';
 for (let i = 0; i < 7600; i++) {
  x.globalAlpha = 0.3 + r() * 0.7;
  // most where the tyres go
  const a = r() < 0.45 ? 120 + r() * 60 + (r() < 0.5 ? 0 : 230) : r() * 512;
  x.fillRect(a, r() * 1100, 1 + r() * 6, 1 + r() * 11);
 }
 for (let i = 0; i < 900; i++) x.fillRect(r() * 512, 1040 + r() * 496, 1 + r() * 4, 1 + r() * 4);
 const t = new V.CanvasTexture(c);
 t.colorSpace = V.SRGBColorSpace;
 t.anisotropy = 8;
 return (ink = new V.MeshStandardMaterial({map: t, alphaTest: 0.4, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
}
/** the words lie on the road and follow it */
function words(s0, w, l) {
 const n = 24,
  m = 6,
  g = new V.PlaneGeometry(1, 1, m, n),
  p = g.attributes.position,
  uv = g.attributes.uv;
 for (let i = 0; i < p.count; i++) {
  const s = s0 + (p.getY(i) + 0.5) * l,
   q = p.getX(i) * w,
   a = roadYaw(s),
   x = roadX(s) + q * cos(a),
   z = -s - q * sin(a);
  p.setXYZ(i, x, ground(x, z) + 0.03, z);
  uv.setY(i, 1 / 3 + (uv.getY(i) * 2) / 3);
 }
 g.computeVertexNormals();
 const o = new V.Mesh(g, inkMat());
 o.receiveShadow = true;
 o.matrixAutoUpdate = false;
 root.add(o);
 XC.push({g: o, s0, s1: s0 + l});
}
let CG = null;
/** somebody who lies there for good. a: how the limbs lie, a few ways */
export function corpse(k, x, z, yaw, o = {}) {
 CG ??= {head: new V.SphereGeometry(0.105, 12, 9), limb: new V.CapsuleGeometry(1, 2, 4, 9), chest: new V.CapsuleGeometry(0.17, 0.3, 4, 12)};
 // hardly any dust on them, else they look like dolls of sand
 const q = k.at(x, 0, z, yaw, {ex: 0.22}),
  r = rng(floor(abs(x * 131 + z * 77)) + 3),
  coat = o.coat || ['#2c3a4c', '#36442f', '#6a2a20', '#4a3a2a', '#20262c', '#5a5236'][floor(r() * 6)],
  legs = ['#2b2c30', '#3d382e', '#30363e'][floor(r() * 3)],
  skin = o.skin || '#8d7a68';
 q.y = o.y ?? ground(q.x, q.z);
 q.gy = q.y - 0.3;
 const up = o.sit ? 1 : 0,
  // hip, chest, head
  H = [0, 0.13, 0],
  C = up ? [0, 0.52, -0.2] : [r() * 0.06 - 0.03, 0.15, -0.48],
  N = up ? [0.05, 0.86, -0.16] : [0.06 + (r() - 0.5) * 0.1, 0.12, -0.84],
  limb = (mt, c, a, b, w, v = w) => {
   const d = new V.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    l = d.length(),
    e = new V.Euler().setFromQuaternion(new V.Quaternion().setFromUnitVectors(new V.Vector3(0, 1, 0), d.normalize()));
   q.cyl(mt, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, v, l, e.x, e.y, e.z, 9);
   q.geo(mt, c, CG.head, b[0], b[1], b[2], 0, 0, 0, v / 0.105);
  };
 q.geo(X.cloth, coat, CG.chest, (H[0] + C[0]) / 2, (H[1] + C[1]) / 2 + 0.02, (H[2] + C[2]) / 2, up ? -0.4 : PI2, 0, 0, 1.02);
 q.cb(X.cloth, coat, C[0], C[1], C[2], 0.44, up ? 0.3 : 0.23, up ? 0.24 : 0.32, 0.09, up ? -0.35 : 0, 0.1 * (r() - 0.5));
 q.cb(X.cloth, legs, H[0], H[1], H[2] + 0.03, 0.36, 0.22, 0.26, 0.09);
 q.geo(X.cloth, skin, CG.head, ...N, 0.2, 0.4, 0, 1.02);
 q.geo(X.cloth, o.hair || '#1f1812', CG.head, N[0], N[1] + 0.025, N[2] - 0.022, 0, 0, 0, 1.04);
 for (const e of [-1, 1]) {
  const b = r(),
   kn = [e * (0.13 + b * 0.2), 0.1 + (up ? 0.3 * b : 0.05 * b), 0.42],
   ft = [e * (0.12 + (1 - b) * 0.24), 0.08, 0.82],
   el = [e * (0.36 + r() * 0.14), 0.08 + (up ? 0.2 : 0), C[2] + 0.12 + r() * 0.2],
   ha = o.arm === e ? [e * 0.62, 0.06, C[2] - 0.3] : [e * (0.36 + r() * 0.3), 0.05, el[2] + (r() < 0.5 ? -0.24 : 0.24)];
  limb(X.cloth, legs, [e * 0.1, 0.13, 0.05], kn, 0.09, 0.07);
  limb(X.cloth, legs, kn, ft, 0.065, 0.05);
  q.cb(X.rubber, '#191715', ft[0] + e * 0.03, 0.09, ft[2] + 0.06, 0.1, 0.12, 0.27, 0.04, 0, e * 0.5);
  limb(X.cloth, coat, [C[0] + e * 0.2, C[1], C[2] - 0.05], el, 0.062, 0.052);
  limb(X.cloth, coat, el, ha, 0.05, 0.036);
  q.geo(X.cloth, skin, CG.head, ha[0], ha[1], ha[2], 0, 0, 0, 0.46);
 }
 // what ran out of them, dry for a long time: it lies on the ground, whatever that does
 const n = 12,
  R_ = 0.55 + r() * 0.5,
  P = i => {
   const a = ((i % n) / n) * PI * 2,
    e = R_ * (0.6 + 0.4 * sin(a * 3 + x)),
    X_ = q.x + cos(a) * e,
    Z = q.z + sin(a) * e;
   return [X_ - k.x, ground(X_, Z) - k.y + 0.02, Z - k.z];
  };
 if (!o.clean && !k.yaw) for (let i = 0; i < n; i += 2) k.quad(X.plain, '#1b0705', [[q.x - k.x, q.y - k.y + 0.025, q.z - k.z], P(i + 2), P(i + 1), P(i)]);
 return q;
}
/** three beams crossed: a car stops at it */
function cross(k, x, z, a) {
 const q = k.at(x, 0, z, a);
 q.y = ground(q.x, q.z) - 0.08;
 q.gy = q.y;
 for (const [b, c] of [
  [0.95, 0],
  [0.95, 2.1],
  [0.95, 4.2]
 ])
  q.cb(X.metal, '#4b3526', 0, 0.62, 0, 0.16, 2.1, 0.16, 0.02, b * cos(c), c, b * sin(c));
 circ(q.x, q.z, 0.72, {tall: false});
}
/** a coil of barbed wire, cheap enough for a long wall */
function coil(k, x0, y0, z0, x1, y1, z1, r = 0.36) {
 const L = Math.hypot(x1 - x0, z1 - z0),
  n = Math.ceil(L / 0.42) * 6;
 let p = null;
 for (let i = 0; i <= n; i++) {
  const t = i / n,
   a = (i / 6) * PI * 2,
   w = [lerp(x0, x1, t) + sin(a * 0.5) * 0.12, lerp(y0, y1, t) + r + sin(a) * r, lerp(z0, z1, t) + cos(a) * r];
  if (p) k.bar(X.chrome, '#6a6360', ...p, ...w, 0.011, 3);
  p = w;
 }
}
export function buildWall() {
 apart(5400, build);
}
function build() {
 const r = rng(338),
  pk = a => a[floor(r() * a.length)],
  jit = v => (r() - 0.5) * v,
  G_ = wall.w;
 wall.x = roadX(wall.s);
 wall.y = ground(wall.x, wall.z);
 const k = new At(wall.x, wall.y, wall.z),
  gy = (x, z = 0) => ground(wall.x + x, wall.z + z) - wall.y,
  low = (x, w) => min(gy(x - w / 2, 1.2), gy(x, 1.2), gy(x + w / 2, 1.2), gy(x - w / 2, -1.2), gy(x, -1.2), gy(x + w / 2, -1.2)) - 0.12,
  box = (x, y, z, yaw, c) => container(k, x, z, yaw, c, {y, nocol: 1}),
  /** sheets of metal side by side, none like the next */
  sheets = (x, y, z, w, h, d = 0.05) => {
   let u = -w / 2;
   while (u < w / 2 - 0.05) {
    const g = min(w / 2 - u, 0.8 + r() * 0.8),
     hh = h * (0.82 + r() * 0.3);
    k.box(r() < 0.75 ? X.corr : X.metal, pk(COL), x + u + g / 2, y + hh / 2, z + jit(0.1), g + 0.1, hh, d, jit(0.07), 0, jit(0.05));
    u += g;
   }
  };
 // ---- the two towers beside the gate: three containers each, end on ----
 for (const e of [-1, 1]) {
  const x = e * (G_ + 1.26);
  for (let j = 0; j < 3; j++) box(x + e * j * 0.04, -0.1 + j * T, jit(0.2), jit(0.03) + (j % 2 ? PI : 0), COL[(j * 3 + (e > 0 ? 1 : 0)) % 8]);
  for (const z of [-2.9, 2.9]) {
   k.cb(X.metal, STEEL, e * (G_ - 0.02), 3.9, z, 0.32, 8.2, 0.32, 0.03);
   for (let i = 0; i < 8; i++) k.box(X.plain, i % 2 ? '#b08a28' : '#141210', e * (G_ - 0.02), 0.5 + i * 0.4, z, 0.345, 0.4, 0.345);
  }
  // plates welded over the seams, and steps up on the inside
  for (let i = 0; i < 4; i++)
   k.cb(X.metal, pk(['#4a4642', '#5f4636', '#3d4649']), x + jit(1), 1.4 + i * 1.9, 3.06, 1 + r(), 0.7 + r() * 0.6, 0.05, 0.02, 0, 0, jit(0.25));
  for (let i = 0; i < 19; i++) k.bar(X.metal, '#5d6265', e * (G_ + 2.62), 0.4 + i * 0.4, -2.2, e * (G_ + 2.62), 0.4 + i * 0.4, -1.7, 0.02, 5);
  // on top: a breastwork with a hole to shoot through
  sheets(x, 7.7, 2.95, 2.5, 1.05);
  sheets(x + e * 1.2, 7.7, 1.2, 0.3, 1.2);
  k.sign('keep', x, 4.0, 3.12, 1.7, null, {rz: jit(0.12)});
  sandbags(k.at(0, 0, 0), x + e * 0.3, 4.1, jit(0.2), 5, 4);
  // spikes at the corner, so that no car comes near it
  for (let i = 0; i < 4; i++)
   k.bar(X.wood, '#5a4634', x - e * 0.9 + e * i * 0.62, -0.1, 3.3, x - e * 0.9 + e * i * 0.7, 1.5 + jit(0.3), 5.1 + jit(0.3), 0.055, 6);
 }
 // a city bus lies across both: the guard room
 bus(k, 0, 0.1, PI2 + 0.012, {dy: 7.35, nocol: 1, col: '#7c5a26'});
 k.cb(X.metal, STEEL, 0, 7.55, -1.35, 9.8, 0.42, 0.3, 0.03);
 k.cb(X.metal, STEEL, 0, 7.55, 1.5, 9.8, 0.42, 0.3, 0.03);
 for (let i = 0; i < 12; i++) k.box(X.plain, i % 2 ? '#b08a28' : '#141210', -4.4 + i * 0.8, 7.55, 1.66, 0.8, 0.34, 0.03, 0, 0, 0.5);
 // somebody burns a lamp in there: its windows are the only warm ones for a hundred kilometres. Plates over some of them
 for (let i = 0; i < 8; i++) {
  const x = 4.5 - i * 1.28;
  if (i !== 2 && i !== 5) glowBox(k, x, 9.37, 1.4, 1.1, 0.98, 0.03, i % 3 ? '#8a5626' : '#a56a30');
  if (i % 3 === 1 || i === 2 || i === 5)
   k.cb(
    X.metal,
    pk(['#4a4642', '#5f4636', '#3d4649', '#6a5a3a']),
    x + jit(0.2),
    9.3 + jit(0.12),
    1.46,
    1.24 + r() * 0.3,
    0.72 + r() * 0.3,
    0.05,
    0.02,
    0,
    0,
    jit(0.14)
   );
  for (const q of [-0.18, 0.2]) k.bar(X.metal, '#2c2f31', x - 0.56, 9.37 + q * 1.4, 1.45, x + 0.56, 9.37 + q * 1.4, 1.45, 0.016, 5);
 }
 // the frame the gate hangs in, with two winches
 for (const e of [-1, 1]) {
  k.cb(X.metal, STEEL, e * (G_ - 0.1), 6.2, -1.7, 0.22, 12.6, 0.42, 0.03);
  k.cyl(X.metal, '#2c2f31', e * 2.5, 11.9, -1.7, 0.46, 0.46, 0.3, 0, 0, PI2, 16);
  k.bar(X.metal, STEEL, e * (G_ - 0.1), 12.3, -1.7, e * (G_ - 0.1), 7.7, -3.1, 0.07, 6);
 }
 k.cb(X.metal, STEEL, 0, 12.35, -1.7, 9, 0.4, 0.5, 0.04);
 // six lamps on a rail over it: they count the time once it runs
 k.bar(X.metal, STEEL, -4.6, 10.72, 1.1, 4.6, 10.72, 1.1, 0.05, 6);
 for (let i = 0; i < 6; i++) {
  const x = -3.9 + i * 1.56;
  k.bar(X.metal, STEEL, x, 10.2, 1.05, x, 10.8, 1.1, 0.04, 5);
  k.cyl(X.metal, '#23262a', x, 11.06, 1.0, 0.36, 0.3, 0.34, PI2, 0, 0, 14);
  const m = glowBox(k, x, 11.06, 1.19, 0.5, 0.5, 0.05, '#ffffff');
  wall.six.push(m);
 }
 // the horn: two funnels
 for (const e of [-1, 1]) k.cyl(X.metal, '#8a7a5a', 5.4 + e * 0.32, 10.9, 1.3, 0.09, 0.3, 0.8, PI2, 0, 0, 14, false);
 k.bar(X.metal, STEEL, 5.4, 10.1, 0.7, 5.4, 10.9, 0.9, 0.05, 6);
 // the mast with the lamp that is seen from the ship
 for (const [a, b] of [
  [-1, -1],
  [1, -1],
  [0, 1]
 ])
  k.bar(X.metal, STEEL, a * 0.5, 10.3, b * 0.45 - 0.2, a * 0.1, 15.2, b * 0.1 - 0.2, 0.045, 5);
 for (let i = 0; i < 5; i++) {
  const y = 10.9 + i * 0.95,
   q = 0.44 - i * 0.075;
  k.bar(X.metal, STEEL, -q, y, -q - 0.2, q, y + 0.7, -q - 0.2, 0.025, 4);
  k.bar(X.metal, STEEL, q, y, -q - 0.2, 0, y + 0.7, q - 0.2, 0.025, 4);
  k.bar(X.metal, STEEL, 0, y, q - 0.2, -q, y + 0.7, -q - 0.2, 0.025, 4);
 }
 k.cyl(X.metal, '#23262a', 0, 15.5, -0.05, 0.62, 0.46, 0.5, PI2, 0, 0, 18);
 wall.bulb = glowBox(k, 0, 15.5, 0.24, 0.8, 0.8, 0.06, '#ffe6b8');
 wall.eye = new V.Vector3(wall.x, wall.y + 15.5, wall.z + 0.4);
 wall.lights.push(k.lamp(0, 9.2, 9, '#ffd9a0', 92, 34, {mesh: wall.bulb}));
 // ---- to both sides: from the towers to the rock ----
 const LAY = ['CBCSCCBCSCCCCCC', 'CSCBCCSCCCCCCCCC'];
 LAY.forEach((row, side) => {
  const e = side ? 1 : -1;
  let u = G_ + 2.56;
  [...row].forEach((t, i) => {
   const w = {C: 6.1, B: 10.5, S: 7}[t],
    x = e * (u + w / 2),
    y = low(x, w);
   let top = y + 2 * T;
   if (u > 93) return;
   if (t === 'C') {
    const n = i ? 2 : 3 - (side ? 1 : 0);
    for (let j = 0; j < n; j++) box(x + jit(0.3), y + j * T, jit(0.3), PI2 + jit(0.05) + (r() < 0.5 ? PI : 0), pk(COL));
    top = y + n * T;
   } else if (t === 'B') {
    bus(k, x, 0, (r() < 0.5 ? PI2 : -PI2) + jit(0.05), {dy: y - gy(x), nocol: 1, col: pk(['#8a6420', '#5a6a5a', '#7a3a28'])});
    // plates over the wheels and the windows
    for (let j = 0; j < 7; j++)
     k.cb(X.metal, pk(COL), x - w / 2 + 0.8 + j * 1.5, y + (j % 2 ? 0.62 : 1.9) + jit(0.2), 1.36, 1.5, 1.1 + r() * 0.4, 0.05, 0.02, 0, 0, jit(0.2));
    sheets(x, y + 2.9, 0.9, w, 2.3, 0.06);
    k.box(X.wood, '#6a5640', x, y + 3.98, -0.2, w, 0.08, 1.9);
    for (let j = 0; j <= 5; j++) k.bar(X.wood, '#5c4a38', x - w / 2 + 0.3 + j * 1.98, y + 2.9, -0.9, x - w / 2 + 0.3 + j * 1.98, y + 5.1, 0.8, 0.07, 6);
    top = y + 4.05;
   } else {
    // sheet metal on steel posts, propped up from behind
    for (let j = 0; j <= 4; j++) {
     const p = x - w / 2 + 0.2 + j * 1.65;
     k.cb(X.metal, '#4a3a30', p, y + 2.6, 0.25, 0.2, 5.6, 0.2, 0.02);
     k.bar(X.metal, '#4a3a30', p, y + 4.4, 0.2, p, gy(p, -2.6) - 0.1, -2.7, 0.07, 6);
    }
    sheets(x, y - 0.1, 0.45, w, 2.8, 0.06);
    sheets(x, y + 2.4, 0.5, w, 2.6, 0.06);
    k.box(X.wood, '#6a5640', x, y + 3.98, -0.5, w, 0.08, 1.5);
    k.sign(pk(['turn', 'stop', 'keep']), x + jit(2), y + 2.7, 0.62, 2, null, {rz: jit(0.14)});
    top = y + 4.05;
   }
   // on top: sheets and sandbags to hide behind, and wire
   if (t === 'C' && u < 74) {
    if (r() < 0.62) sheets(x - e * jit(1), top, 1.12, 2.2 + r() * 2.6, 1.05);
    else
     for (let j = 0; j < 3; j++)
      for (let i2 = 0; i2 < 9 - (j % 2); i2++)
       k.cb(
        X.cloth,
        pk(['#8b7d5e', '#7d7054', '#978867']),
        x + (i2 - (8 - (j % 2)) / 2) * 0.52,
        top + 0.1 + j * 0.19,
        0.95 + jit(0.06),
        0.54,
        0.21,
        0.34,
        0.09,
        0,
        jit(0.2)
       );
   }
   if (u < 78) coil(k, x - w / 2, t === 'C' ? top : top + 1.1, 1.05, x + w / 2, t === 'C' ? top : top + 1.1, 1.05, 0.34);
   // poles with a point lean out at the foot
   for (let j = 0; j < w / 0.85; j++) {
    const p = x - w / 2 + 0.3 + j * 0.85 + jit(0.3),
     g = gy(p, 1.7),
     h = 1.5 + r() * 0.8,
     q = p + jit(0.5),
     d = 2.9 + r() * 0.7;
    if (u < 70) k.bar(X.wood, pk(['#5a4634', '#6a543c', '#4a3a2c']), p, g - 0.2, 1.6, q, g + h, d, 0.06, 6);
    if (u < 70) k.cyl(X.wood, '#8a7252', q + (q - p) * 0.08, g + h + 0.12, d + 0.12, 0.06, 0.005, 0.34, 0.85, 0, 0, 6);
   }
   if (i % 2 === 0 && u < 60) {
    // a floodlight that leans out over the wall
    const lx = x + e * 1.6;
    k.bar(X.metal, STEEL, lx, top, 0.4, lx, top + 2.6, 1.5, 0.05, 6);
    k.cyl(X.metal, '#23262a', lx, top + 2.6, 1.6, 0.34, 0.2, 0.34, 1.2, 0, 0, 12);
    const m = glowBox(k, lx, top + 2.5, 1.74, 0.42, 0.42, 0.05, '#ffe0b0');
    m.rotation.x = 0.6;
    m.updateMatrix();
    wall.lights.push(k.lamp(lx, top + 1.2, 6, '#ffd2a0', 58, 25, {mesh: m}));
   }
   wall.posts.push([wall.x + x - w / 2, wall.x + x + w / 2, wall.y + top]);
   u += w;
  });
 });
 // ---- the gate itself: hangs behind the bus, goes up on two chains ----
 const g = new V.Group(),
  m = new Map(),
  a = new At(0, 0, 0, 0, {m, ex: 0.5, gy: -1}),
  W = G_ - 0.24,
  H = 5.5;
 for (const y of [0.14, 1.9, 3.7, H - 0.1]) a.cb(X.metal, '#3f3a34', 0, y, 0, W * 2, 0.24, 0.26, 0.03);
 for (let i = 0; i <= 6; i++) a.cb(X.metal, '#3f3a34', -W + 0.1 + (i * (W * 2 - 0.2)) / 6, H / 2, -0.06, 0.18, H, 0.18, 0.02);
 for (let i = 0; i < 6; i++)
  for (const j of [0, 1])
   a.box(X.corr, COL[(i * 3 + j * 5) % 8], -W + W / 6 + (i * W) / 3, 1.45 + j * 2.65, 0.1 + ((i + j) % 2) * 0.05, W / 3 + 0.08, 2.72, 0.05, 0, 0, jit(0.03));
 for (let i = 0; i < 9; i++)
  a.cb(
   X.metal,
   pk(['#4a4642', '#5f4636', '#3d4649', '#6a5a3a']),
   jit(W * 1.7),
   0.7 + r() * 4,
   0.19,
   0.7 + r() * 0.9,
   0.5 + r() * 0.8,
   0.04,
   0.02,
   0,
   0,
   jit(0.4)
  );
 // points against whoever rams it
 for (let i = 0; i < 9; i++)
  for (const y of [0.75, 1.5]) a.cyl(X.metal, '#6a6e70', -W + 0.45 + i * ((W * 2 - 0.9) / 8), y, 0.48, 0.055, 0.004, 0.62, PI2, 0, 0, 7);
 for (const e of [-1, 1])
  for (let i = 0; i < 14; i++) a.cyl(X.metal, '#2c2f31', e * 2.5, H + 0.2 + i * 0.44, 0, 0.05, 0.05, 0.34, 0, 0, i % 2 ? 0.12 : -0.12, 6);
 meshes(m, g).forEach(q => q.updateMatrix());
 {
  const s = new V.PlaneGeometry(2.7, 2.7),
   uv = s.attributes.uv;
  for (let i = 0; i < 4; i++) uv.setY(i, uv.getY(i) / 3);
  const o = new V.Mesh(s, inkMat());
  o.position.set(0, 3.25, 0.26);
  g.add(o);
 }
 g.position.set(wall.x, wall.y, wall.gz);
 root.add(g);
 XC.push({g, s0: wall.s - 3, s1: wall.s + 4});
 wall.g = g;
 // ---- what lies in front of it. The road comes in at an angle: solid things keep 5.6 m from its middle ----
 const rx = z => roadX(wall.s - z) - wall.x;
 for (const [x, z, y] of [
  [-6.6, 13, 0.4],
  [6.4, 15.5, 1.3],
  [-9.6, 19, 2.2],
  [8.8, 9.4, 0.9],
  [-13, 8.6, 2.8],
  [13.5, 17, 0.2]
 ])
  cross(k, rx(z) + x, z, y);
 for (const [x, z, y, o] of [
  [-3.4, 5.6, 0.5],
  [1.7, 4.2, 2.7],
  [3.1, 8.8, 4.1],
  [-7.7, 6.9, 1.3],
  [7.4, 6.4, 5.4],
  [-1.2, 12.6, 3.4],
  [10.9, 5.1, 0.2],
  [-11.8, 5.6, 2.1],
  [5.3, 12.2, 1.7],
  [-16.6, 6.8, 4.6],
  [17.2, 5.7, 0.9],
  [-5.2, 17.8, 5.1]
 ])
  corpse(k, x, z, y, {skin: r() < 0.6 ? '#7d8468' : '#8d7a68', ...o});
 // the one who came with the wrong colour
 {
  const z = 20,
   x = rx(z) - 2.7;
  corpse(k, x, z, 2.5, {coat: '#7a4a22', arm: 1, clean: 1});
  const q = k.at(x, 0, z, 2.5);
  q.y = ground(q.x, q.z);
  q.gy = q.y;
  wall.man = {x: q.x, z: q.z, hand: [q.wx(0.7, -0.86), q.wz(0.7, -0.86)]};
  for (const [a_, b, c] of [
   [0.95, -0.5, 0.4],
   [1.15, -0.72, 1.9],
   [0.85, -1.15, 2.7],
   [1.3, -1.02, 0.9]
  ])
   q.cyl(X.plain, '#d9d5c6', a_, 0.03, b, 0.024, 0.024, 0.11, PI2, 0, c, 8);
 }
 fireBarrel(k, rx(10.4) - 8.2, 10.4);
 fireBarrel(k, rx(11.6) + 7.2, 11.6);
 fireBarrel(k, 7.6, -7);
 barrel(k, 9.3, 4.6, '#6a3626', {nocol: 1});
 for (const [x, z, y] of [
  [-6.6, 24, 0.5],
  [6.6, 27, -0.3],
  [-7, 32, 0.2]
 ])
  jersey(k, rx(z) + x, z, y, {chev: 1});
 tyre(k, -9.4, gy(-9.4, 4.9) + 0.1, 4.9);
 tyre(k, -9.7, gy(-9.4, 4.9) + 0.34, 5.1);
 // behind it somebody lived: a table, sandbags, a stove
 sandbags(k, -7.4, -6.2, 0.4, 5);
 k.lamp(-5.4, 5, -7, '#ffcf98', 60, 22, {mesh: glowBox(k, -4.7, 5.6, -3.35, 0.4, 0.3, 0.1, '#ffe0b0')});
 words(wall.s - 42, 4, 13);
 // where the guards stand and walk, and what they shoot from
 for (const [x, y, z] of [
  [-3.2, 9.2, 1.7],
  [0.6, 9.2, 1.7],
  [3.9, 9.2, 1.7],
  [-5.6, 9, 3.1],
  [5.6, 9, 3.1]
 ])
  wall.guns.push([wall.x + x, wall.y + y, wall.z + z]);
 const on = (a, b, y) => ({a: wall.x + a, b: wall.x + b, z: wall.z - 0.1, y: () => y});
 for (const e of [-1, 1]) {
  const p = wall.posts.find(q => (q[0] + q[1] - wall.x * 2) * e > 0);
  wall.walk.push(on(e * 7.4, e * 12.4, p[2] + 0.8));
 }
 wall.walk.push(on(-3.4, -3.4, wall.y + 10.32));
 bake();
 // ---- nobody gets through ----
 // high: nobody climbs over it. Without a number of its own the world measures one, and the gate, which hangs in no baked mesh, was 2.6 m high
 const high = 1e9;
 wall.c = rect(wall.x - G_, wall.gz - 0.42, wall.x + G_, wall.gz + 0.42, {high});
 wall.ride = rect(wall.x - G_, wall.gz - 0.42, wall.x + G_, wall.gz + 0.42, {high, ride: true, off: true});
 for (const e of [-1, 1]) {
  rect(wall.x + e * G_, wall.z - 3.12, wall.x + e * (G_ + 2.6), wall.z + 3.12, {high});
  rect(wall.x + e * (G_ + 2.4), wall.z - 1.4, wall.x + e * 98, wall.z + 1.4, {high});
 }
}
