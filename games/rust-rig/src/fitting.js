// Putting the truck together: each part as a job in steps (steps.js). For every job here: the things one handles that are no part of the truck's own
// meshes (tray, cables, clamps), what each step changes on them, where the eye goes, and what the hands do.
// All places are in the axes of the truck: x to its right, y up from the ground, z to its back.
import {V, G, sin, cos, min, max, abs, hypot, PI, clamp, lerp, smooth, ease, rnd} from './core.js';
import {TR} from './truck.js';
import {M, burst} from './look.js';
import {Kit} from './world.js';
import {S} from './sound.js';
import {rumble} from './input.js';
import {job, offer, usedUp} from './steps.js';
import {TOOL, tool, hand, grab, lay} from './hands.js';
import {P, battMesh} from './players.js';
import {note, save} from './gear.js';

// (panels.js, the lamps and doors, is built with the same things)
export const v3 = () => new V.Vector3();
const t0 = v3(),
 a = v3(),
 b = v3(),
 c = v3(),
 e = v3(),
 f = v3(),
 m0 = new V.Matrix4(),
 Y = new V.Vector3(0, 1, 0),
 UP = [0, 1, 0];
export const mix = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)],
 add = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z],
 /** a place, or a direction, of the truck in the world */
 at = (p, o) => TR.toWorld(t0.set(p[0], p[1], p[2]), o),
 way = (p, o) => o.set(p[0], p[1], p[2]).applyQuaternion(TR.q);

// ---- things ----
/** a cable that goes along when one of its ends is moved: a tube along a curve from a (leaving it along da) to b (arriving from b + db) */
export class Cable {
 constructor(mat, r, n = 14, k = 7) {
  const g = new V.BufferGeometry(),
   I = [];
  this.r = r;
  this.n = n;
  this.k = k;
  for (const w of ['position', 'normal']) g.setAttribute(w, new V.BufferAttribute(new Float32Array((n + 1) * k * 3), 3));
  g.setAttribute(
   'uv',
   new V.BufferAttribute(
    Float32Array.from({length: (n + 1) * k * 2}, (_, i) => (i % 2 ? (i >> 1) % k : Math.floor((i >> 1) / k)) / 7),
    2
   )
  );
  for (let i = 0; i < n; i++)
   for (let j = 0; j < k; j++) {
    const p = i * k + j,
     q = i * k + ((j + 1) % k);
    I.push(p, q, p + k, q, q + k, p + k);
   }
  g.setIndex(I);
  this.m = new V.Mesh(g, mat);
  this.m.frustumCulled = false;
  this.m.receiveShadow = true;
 }
 set(p, dp, q, dq) {
  const s = [...p, ...dp, ...q, ...dq].reduce((x, y) => x * 1.7 + y, 0);
  if (s === this.s) return;
  this.s = s;
  const {n, k, r} = this,
   A = this.m.geometry.attributes,
   P = A.position.array,
   N = A.normal.array;
  b.set(0, 0, 0);
  for (let i = 0, o = 0; i <= n; i++) {
   const u = i / n,
    w = 1 - u;
   for (let j = 0; j < 3; j++) {
    const x = [p[j], p[j] + dp[j], q[j] + dq[j], q[j]],
     ax = 'xyz'[j];
    a[ax] = w * w * w * x[0] + 3 * w * w * u * x[1] + 3 * w * u * u * x[2] + u * u * u * x[3];
    c[ax] = w * w * (x[1] - x[0]) + 2 * w * u * (x[2] - x[1]) + u * u * (x[3] - x[2]);
   }
   c.normalize();
   if (!i) b.set(abs(c.x) < 0.7 ? 1 : 0, 0, abs(c.x) < 0.7 ? 0 : 1);
   b.addScaledVector(c, -b.dot(c)).normalize();
   e.crossVectors(c, b);
   for (let j = 0; j < k; j++, o += 3) {
    const h = (j / k) * PI * 2;
    f.copy(b).multiplyScalar(cos(h)).addScaledVector(e, sin(h));
    N[o] = f.x;
    N[o + 1] = f.y;
    N[o + 2] = f.z;
    P[o] = a.x + f.x * r;
    P[o + 1] = a.y + f.y * r;
    P[o + 2] = a.z + f.z * r;
   }
  }
  A.position.needsUpdate = A.normal.needsUpdate = true;
 }
}
export const group = (par, make) => {
 const g = new V.Group(),
  k = new Kit();
 make(k, g);
 k.done(g);
 par.add(g);
 return g;
};
/** a small ratchet: the fist at the origin, y runs to its head, the socket looks along -z */
const ARM = 0.15,
 DEEP = 0.034;
TOOL.ratch = g => {
 const k = new Kit();
 k.cyl(M.steel, 0, ARM / 2, 0, 0.0085, 0.0075, ARM, 0, 0, 0, 12);
 k.cyl(M.rubber, 0, -0.005, 0, 0.0165, 0.0165, 0.14, 0, 0, 0, 14);
 for (const y of [-0.075, 0.066]) k.cyl(M.red, 0, y, 0, 0.0172, 0.0172, 0.008, 0, 0, 0, 14);
 k.cyl(M.steel, 0, ARM, 0, 0.019, 0.019, 0.02, PI / 2, 0, 0, 20);
 k.cyl(M.dark, 0, ARM, 0.0105, 0.012, 0.012, 0.003, PI / 2, 0, 0, 16);
 k.cyl(M.zinc, 0, ARM, -DEEP / 2 - 0.004, 0.0115, 0.0115, DEEP - 0.006, PI / 2, 0, 0, 12);
 k.done(g);
};

// ---- hands ----
/** the elbows of somebody who leans over it, left and right: each job says where they are, so that the arms go round what is in the way */
export const elbow = (p, i, o) => {
 const J = p.H.work,
  k = smooth(0, 1, J.w),
  E = J.el[i];
 a.set(i ? -0.3 : 0.3, 0, 0).applyQuaternion(TR.q);
 o.copy(p.cam.position).add(a);
 o.y -= 0.5;
 return o.lerp(at(E, b), k);
};
/** finger tips and thumb round something small: q its middle, up the way it points */
export function pinch(p, i, q, up = UP, open = 0) {
 const E = elbow(p, i, v3());
 at(q, a);
 way(up, c).normalize();
 b.copy(E).sub(a);
 b.addScaledVector(c, -b.dot(c)).normalize();
 grab(p, i, a, e.copy(a).add(b), c, 'nut');
 p.dh[i].elbow(E.applyMatrix4(m0.copy(p.dh[i].matrix).invert()));
 if (open) p.dh[i].open(open);
}
/** the ratchet with hand i on a bolt whose head is at q, the handle at angle h: 0 to the right of the truck, a quarter to its back */
function ratchet(p, i, q, h, lift = 0) {
 const g = tool(p, 'ratch'),
  D = [cos(h), 0, sin(h)],
  E = elbow(p, i, v3()),
  F = at(add(q, D[0] * ARM, DEEP + lift, D[2] * ARM), v3()),
  L = way(D, v3()).negate();
 grab(p, i, F, E, L, 'brace');
 lay(g, F, L, Y);
 if (i) p.H.ride = g;
}

// ---- the battery: into its tray, red clamp, black clamp, both tight ----
const BAT = [-0.455, 1.16, -2.64],
 /** the posts, the middle of the clamp on them: red (the far one), black. On the inner side, or the arm would be in the headlight */
 POST = [
  [-0.405, 1.31, -2.515],
  [-0.405, 1.31, -2.765]
 ],
 /** where the clamps wait: thick cable stands by itself */
 REST = [
  [-0.6, 1.24, -2.43],
  [-0.41, 1.25, -2.92]
 ],
 /** where the cables come from, and which way they leave there. Then which way they leave the clamp */
 FROM = [
  [-0.59, 1.06, -2.33],
  [-0.5, 1.0, -2.98]
 ],
 OUT = [
  [0, 0.14, -0.02],
  [0, 0.16, 0]
 ],
 LUG = [
  [-1, 0, 0],
  [0, 0, -1]
 ],
 BOLT = 0.03,
 /** the left one between horn and radiator, the right one out over the headlight: higher and it is in front of the eyes, lower and it goes through the lamp */
 ARMS = [
  [-0.17, 1.68, -2.93],
  [-0.86, 1.52, -2.92]
 ],
 LOW = [ARMS[0], [-0.9, 1.7, -2.94]],
 /** the eye that belongs to these elbows */
 ABOVE = [-0.43, 1.97, -3.03],
 /** one hand turns, the other one holds on to the grille */
 LEAN = [ARMS[0], [-0.8, 1.75, -3.35]];
let bat = null;
function makeBattery() {
 const g = new V.Group();
 bat = {g, clamp: [], t: 9};
 group(g, k => {
  const [x, y, z] = [BAT[0], BAT[1] - 0.107, BAT[2]];
  k.rb(M.dark, x, y, z, 0.215, 0.012, 0.36, 0.004);
  for (const s of [-1, 1]) {
   k.rb(M.dark, x + s * 0.105, y + 0.014, z, 0.006, 0.034, 0.36, 0.002);
   k.rb(M.dark, x, y + 0.012, z + s * 0.1785, 0.215, 0.03, 0.006, 0.002);
   k.rb(M.steel, x - 0.11, y - 0.05, z + s * 0.12, 0.09, 0.1, 0.01, 0.002);
  }
 });
 bat.box = battMesh();
 bat.box.position.set(...BAT);
 g.add(bat.box);
 for (let i = 0; i < 2; i++) {
  const o = {p: REST[i].slice(), in: 0, turn: 0, w: new Cable(i ? M.rubber : M.red, 0.0085)};
  o.g = group(g, k => {
   k.put(M.zinc, new V.TorusGeometry(0.0145, 0.0046, 8, 20).rotateX(PI / 2).scale(1, 2, 1), 0, 0, 0);
   for (const s of [-1, 1]) k.rb(M.zinc, s * 0.0058, 0, 0.024, 0.0055, 0.014, 0.022, 0.001);
   k.rb(M.zinc, 0, -0.001, BOLT + 0.003, 0.019, 0.013, 0.016, 0.002);
   const [x, , z] = LUG[i],
    r = x ? [0, 0, PI / 2] : [PI / 2, 0, 0];
   k.cyl(M.zinc, x * 0.028, 0, z * 0.028, 0.0078, 0.0078, 0.026, ...r, 12);
   k.cyl(i ? M.rubber : M.red, x * 0.05, 0, z * 0.05, 0.0108, 0.0108, 0.034, ...r, 12);
  });
  o.bolt = new V.Group();
  group(o.bolt, k => {
   k.cyl(M.steel, 0, 0.004, 0, 0.0092, 0.0092, 0.009, 0, 0, 0, 6);
   k.cyl(M.steel, 0, -0.012, 0, 0.0045, 0.0045, 0.03, 0, 0, 0, 8);
  });
  o.g.add(o.bolt);
  g.add(o.w.m);
  bat.clamp.push(o);
 }
 g.traverse(o => o.layers.set(0));
 TR.shape.add(g);
}
/** clamp i is there now. tight: 0 its bolt stands up, 1 it is down */
function clampAt(i, q, tight, turn = tight * 7) {
 const o = bat.clamp[i];
 o.p = q;
 o.in = tight;
 o.g.position.set(...q);
 o.bolt.position.set(0, 0.0085 + 0.008 * (1 - tight), BOLT + 0.003);
 o.bolt.rotation.y = -turn;
 const l = LUG[i];
 o.w.set(FROM[i], OUT[i], add(q, l[0] * 0.062, 0, l[2] * 0.062), [l[0] * 0.09, -0.03, l[2] * 0.09]);
}
const batSteps = () => (TR.noB ? TR.fit.battery || 0 : 5);
function drawBattery(d) {
 if (!bat) makeBattery();
 const n = batSteps();
 bat.box.visible = n > 0;
 for (let i = 0; i < 2; i++) {
  const on = n > i + 1,
   o = bat.clamp[i];
  // let go on the way, it springs back
  clampAt(i, mix(o.p, on ? POST[i] : REST[i], on ? 1 : ease(12, d)), on && n > i + 3 ? 1 : 0);
 }
}
export const spark = (q, n = 9) => {
 at(q, a);
 burst(n, a.x, a.y, a.z, 1.5, {glow: 7, r: 0.75, gn: 0.85, b: 1, s: 0.011, g: 0, l: 0.22, gr: 6});
 burst(2, a.x, a.y, a.z, 0.1, {glow: 9, r: 0.8, gn: 0.9, b: 1, s: 0.05, g: 0, l: 0.06, gr: 0});
};
export const click = (n = 1) => {
 S.tone(900 * n, 500 * n, 0.025, 0.2, 0, 'square', 4000);
 S.noise(0.03, 2600, 0.2, 0, 'bandpass', 900);
};
const BATTERY = [
 {
  k: 'set',
  T: 0.9,
  did(p) {
   usedUp(p);
   S.thud(p.x, p.z, 0.8);
   S.metal(p.x, p.z, 0.35);
   rumble(p, 130, 0.7);
   p.dv += G.calm ? 0.15 : 0.5;
  }
 },
 {
  k: 'plus',
  T: 0.5,
  did(p) {
   click();
   S.metal(p.x, p.z, 0.12);
   rumble(p, 40, 0.35);
  }
 },
 {
  k: 'minus',
  T: 0.45,
  did(p) {
   spark(add(POST[1], 0, 0.01, 0));
   S.noise(0.07, 5200, 0.5, 0, 'bandpass', 1500);
   S.noise(0.12, 3400, 0.2, 0, 'highpass', 0, 0.03);
   S.tone(110, 60, 0.09, 0.3, 0, 'sawtooth', 1800);
   rumble(p, 70, 0.6);
   p.dv += G.calm ? 0.1 : 0.45;
  }
 },
 {
  k: 'tight1',
  T: 0.35,
  mid: [[0.25, () => S.ratchet()]],
  did(p) {
   click(0.7);
   rumble(p, 50, 0.5);
   p.dv -= G.calm ? 0.1 : 0.3;
  }
 },
 {
  k: 'tight2',
  T: 0.45,
  mid: [[0.45, () => S.ratchet()]],
  did(p) {
   TR.noB = false;
   TR.batt = 100;
   // the whole truck wakes up: needles jump, the lamps catch (drawTruck)
   TR.woke = 0;
   click(0.7);
   S.metal(p.x, p.z, 0.4);
   S.tone(1500, 1400, 0.02, 0.2, 0, 'square', 5000, 0.05);
   S.tone(96, 100, 0.9, 0.12, 0, 'triangle', 500, 0.06);
   rumble(p, 120, 0.7);
   p.dv -= G.calm ? 0.2 : 0.6;
   note(p, 'The battery is in');
   save();
  }
 }
];
const nose = l => l.z < -1.9 && l.z > -5.2 && abs(l.x) < 2.2;
job('battery', {
 name: 'the battery',
 k: 'fb',
 t: () => (TR.fit.battery ? 'connect' : 'fit') + ' the battery',
 steps: () => BATTERY,
 can: p => TR.noB && (TR.fit.battery ? !p.carry : p.carry?.k === 'battery'),
 near: nose,
 at: () => BAT,
 stand: () => [-0.36, -3.98],
 // one foot up on the end of the bumper: from there one looks down into the tray, between the horns on the grille and the headlight
 perch: () => [-0.72, 0.84, -3.46, 0.5],
 eye(part, W) {
  // who carries it stays back with the head until it is over the edge, then the eye goes after it
  const k = W.step === 'set' ? smooth(0.36, 0.8, W.u) : 1;
  return [
   [-0.43, lerp(1.8, 1.97, k), lerp(-3.86, -3.03, k)],
   [-0.485, lerp(1.45, 1.25, k), lerp(-3.2, -2.66, k)]
  ];
 },
 carry(p, W, A, Q) {
  // back from the grille and up over its edge first, then across, and down into the tray: the last bit it falls
  const u = W.u;
  TR.toLocal(A, a);
  if (!W.was || !u) W.was = [a.x, a.y, a.z];
  const [x, y, z] = W.was,
   back = min(z, -3.47),
   k = smooth(0, 1, W.w);
  // the elbows go with the head, left and right of it and below the picture, or one looks into the open end of a sleeve
  TR.toLocal(p.cam.position, c);
  W.el = [0, 1].map(i => {
   e.set(i ? 0.42 : -0.42, -0.47, 0.05)
    .applyQuaternion(p.cam.quaternion)
    .applyQuaternion(TR.qi);
   return add(mix([e.x, e.y, e.z], add(ARMS[i], -ABOVE[0], -ABOVE[1], -ABOVE[2]), smooth(0.55, 0.9, u)), c.x, c.y, c.z);
  });
  a.x = lerp(x, BAT[0], smooth(0.05, 0.4, u));
  a.z = lerp(lerp(z, back, smooth(0, 0.16, u)), BAT[2], smooth(0.32, 0.68, u));
  a.y = lerp(lerp(y, 1.74, smooth(0, 0.36, u)), BAT[1] + 0.025 * (1 - clamp((u - 0.94) / 0.06, 0, 1) ** 2), smooth(0.62, 0.94, u));
  A.lerp(TR.toWorld(a, b), k);
  Q.slerp(TR.q, smooth(0.1, 0.6, u) * k);
 },
 hold(p, W, A, Q) {
  // both fists on the rope, one behind the other in the end
  const k = smooth(0.1, 0.6, W.u) * W.w;
  for (let i = 0; i < 2; i++) {
   const s = i ? 1 : -1,
    h = v3()
     .set(0, 0.245 - 0.03 * k, s * (0.062 + 0.05 * k))
     .applyQuaternion(Q)
     .add(A),
    E = elbow(p, i, v3());
   hand(p, i, h, E, v3().set(0, 0, -s).applyQuaternion(Q));
  }
 },
 pose(p, W) {
  const u = W.u;
  W.el = W.step === 'plus' ? ARMS : W.step === 'minus' ? LOW : LEAN;
  if (W.step === 'plus') {
   grasp(p);
   // open to it, round it, over the post, and down on it
   const q = over(REST[0], POST[0], smooth(0.34, 0.84, u), smooth(0.84, 1, u));
   clampAt(0, q, 0);
   pinch(p, 1, u < 0.3 ? add(q, 0, 0.03 * (1 - u / 0.3), 0) : q, UP, u < 0.22 ? 0.5 : 0);
   p.H.arc.set(0, 0.06, 0);
  } else if (W.step === 'minus') {
   const q = over(REST[1], POST[1], smooth(0.34, 0.84, u), smooth(0.84, 1, u));
   clampAt(1, q, 0);
   pinch(p, 1, u < 0.3 ? add(q, 0, 0.03 * (1 - u / 0.3), 0) : q, UP, u < 0.22 ? 0.5 : 0);
   p.H.arc.set(0, 0.09, 0);
   // the other one gets the ratchet meanwhile
   if (u < 0.35) grasp(p);
   else ratchet(p, 0, add(POST[0], 0.1 * (1 - u), 0.02 + 0.09 * (1 - smooth(0.4, 1, u)), BOLT), -0.35, 0.02);
   if (u >= 0.35) p.H.keyL = 'ratch';
  } else {
   const two = W.step === 'tight2' || W.step === undefined,
    // the first one gives way, back, and once more: then it is tight
    x = two ? clamp((u - 0.3) / 0.7, 0, 1) : u,
    s = x < 0.4 ? smooth(0, 0.4, x) : x < 0.55 ? 1 - smooth(0.4, 0.55, x) : smooth(0.55, 1, x),
    turn = (x < 0.4 ? s : x < 0.55 ? 1 : 1 + s) / 2,
    i = two ? 1 : 0,
    go = two ? smooth(0, 0.3, u) : 1,
    head = q => add(q, 0, 0.017 + 0.008, BOLT + 0.003);
   clampAt(i, POST[i], turn);
   if (two) clampAt(0, POST[0], 1);
   const B = mix(head(POST[0]), head(POST[i]), go);
   ratchet(p, 0, add(B, 0, 0.045 * sin(PI * go) * (two ? 1 : 0) - 0.008 * turn, 0), -0.4 + 0.8 * s);
   p.H.keyL = 'ratch';
   hand(p, 1, at([-0.47, 1.46, -3.13], v3()), elbow(p, 1, v3()), way([0.9, 0, 0.3], v3()), 0.9);
  }
 }
});
/** from where a clamp waits to 2 cm over its post in a bow, then down on it */
const over = (p, q, k, down) => {
 const o = mix(p, add(q, 0, 0.024, 0), k);
 o[1] += 0.05 * sin(PI * k) - 0.024 * down * k;
 return o;
};
/** the left hand steadies the battery by its rope */
const grasp = p => hand(p, 0, at([BAT[0], BAT[1] + 0.235, BAT[2] - 0.06], v3()), elbow(p, 0, v3()), way([-0.15, 0.2, 1], v3()));

/** where is something half fitted, or a place for what is in the hands? The nearest one */
export function fitHere(p) {
 for (const [n, part] of HERE) {
  const o = offer(p, n, part);
  if (o) return o;
 }
 return null;
}
/** every job there is at the truck, and how its things are drawn (panels.js adds the lamps and the doors) */
export const HERE = [['battery', 'battery']],
 DRAW = [];
/** the things that are no part of the truck's meshes: only for somebody who is near and can see them */
export function drawFit(d) {
 if (TR.ghost) return;
 const near_ = P.some(p => p.on && p.mode === 'foot' && abs(p.x - TR.p.x) + abs(p.z - TR.p.z) < 12);
 for (const f of DRAW) f(d, near_);
 if (near_ && (TR.hoodT > 0 || TR.hood > 0.02 || TR.parts.bonnet <= 0)) drawBattery(d);
 if (bat) bat.g.visible = near_ && (TR.hoodT > 0 || TR.hood > 0.02 || TR.parts.bonnet <= 0);
}
// (truck.js cannot ask for this file: it comes long before the hands)
TR.drawFit = drawFit;
