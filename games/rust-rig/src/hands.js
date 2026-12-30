// What hands do: reach out open, close round a thing and take it along, and a movement of its own for every repair, with the tool in
// the hand and at the spot. All of it is only looks: the rules (what is taken, how long a repair takes) are in players.js and gear.js.
import {V, G, sin, cos, min, max, abs, hypot, PI, clamp, lerp, smooth, ease, wrap, vn, rnd, atan2} from './core.js';
import {Kit, ground, near, segHit, collide} from './world.js';
import {M, scene, burst} from './look.js';
import {TR, ORDER} from './truck.js';
import {NUT} from './truckbody.js';
import {gunCopy, tossHand} from './gear.js';
import {track} from './blow.js';
import {JOBS} from './steps.js';

const v3 = () => new V.Vector3(),
 UP = new V.Vector3(0, 1, 0),
 S = v3(),
 N = v3(),
 F = v3(),
 R = v3(),
 E = v3(),
 T = v3(),
 A = v3(),
 B = v3(),
 h0 = v3(),
 h1 = v3(),
 one = new V.Vector3(1, 1, 1),
 q0 = new V.Quaternion(),
 q1 = new V.Quaternion(),
 m0 = new V.Matrix4(),
 m1 = new V.Matrix4(),
 m2 = new V.Matrix4(),
 RX = new V.Matrix4().makeRotationX(PI / 2);
let K = null;
/** players.js lends what it draws hands with: handAt, hL, hR */
export const lendHands = k => (K = k);

/** which movement belongs to which job */
const HOW = {
 ti: 'nuts',
 wk: 'ratchet',
 fw: 'fit',
 fe: 'sink',
 fb: 'sink',
 po: 'pour',
 ex: 'spray',
 fu: 'twist',
 gen: 'cord',
 log: 'saw',
 pu: 'push',
 pw: 'push',
 pc: 'push',
 wr: 'lever',
 cw: 'ratchet',
 cf: 'ratchet',
 cp: 'pour',
 fu2: 'lever',
 bd: 'none',
 dg: 'stroke',
 rev: 'lift'
};
const howOf = (k, p) => {
 if (HOW[k]) return p.carry && k !== 'fw' && HOW[k] !== 'sink' ? (HOW[k] === 'pour' ? 'pour' : 'none') : HOW[k];
 if (p.carry) return 'none';
 if (k.startsWith('sc')) return /door|bonnet/.test(k) ? 'knock' : /lamp|glass/.test(k) ? 'twist' : 'ratchet';
 return 'rummage';
};
// ---- the tools ----
/** the wheel brace: how far the middle of the fist is from the nut, and how far the bar is out in front of it. The nuts lie 9 cm behind the bulge of
 * the tyre, and a pipe wrench would hide half of them: a long thin socket does not */
const LEVER = 0.28,
 REACH = 0.2;
/** (fitting.js adds its own) */
export const TOOL = {
 brace(g) {
  const k = new Kit();
  // the fist is at the origin, y runs to the bend, the socket looks away from whoever holds it
  k.cyl(M.steel, 0, LEVER / 2 + 0.01, 0, 0.0115, 0.0115, LEVER + 0.02, 0, 0, 0, 12);
  k.cyl(M.leather, 0, 0.045, 0, 0.0165, 0.0165, 0.24, 0, 0, 0, 14);
  for (const y of [-0.076, 0.166]) k.cyl(M.red, 0, y, 0, 0.0172, 0.0172, 0.012, 0, 0, 0, 14);
  k.sph(M.steel, 0, LEVER, 0, 0.0155);
  k.cyl(M.steel, 0, LEVER, -REACH / 2, 0.0115, 0.0115, REACH - 0.02, PI / 2, 0, 0, 12);
  // six sides outside as well: one sees it turn. It leaves the lower half of the nut free
  k.cyl(M.zinc, 0, LEVER, -REACH + 0.027, 0.0265, 0.0265, 0.034, PI / 2, 0, 0, 6);
  k.cyl(M.steel, 0, LEVER, -REACH + 0.052, 0.013, 0.0245, 0.016, PI / 2, 0, 0, 12);
  k.done(g);
 },
 saw(g) {
  const k = new Kit();
  k.rb(M.wood, 0, 0, 0, 0.03, 0.045, 0.13, 0.012);
  k.box(M.steel, 0, -0.012, -0.33, 0.003, 0.055, 0.54);
  for (let i = 0; i < 26; i++) k.box(M.steel, 0, -0.043, -0.08 - i * 0.02, 0.004, 0.011, 0.011, PI / 4);
  k.done(g);
 },
 ext(g) {
  const k = new Kit();
  k.cyl(M.red, 0, -0.27, 0, 0.062, 0.062, 0.36, 0, 0, 0, 18);
  k.sph(M.red, 0, -0.09, 0, 0.062, 0.55);
  k.cyl(M.steel, 0, -0.035, 0, 0.017, 0.017, 0.05);
  k.rb(M.rubber, 0, 0, -0.01, 0.024, 0.02, 0.13, 0.007);
  k.done(g);
 },
 wrench(g) {
  g.add(gunCopy('wrench'));
 },
 // for healing. The long axis of each lies along the grip (y), except the box
 roll(g) {
  const k = new Kit();
  k.cyl(M.gauze, 0, 0, 0, 0.026, 0.026, 0.055, 0, 0, 0, 16);
  k.cyl(M.wood, 0, 0, 0, 0.008, 0.008, 0.057, 0, 0, 0, 8);
  k.done(g);
 },
 wrap(g) {
  const k = new Kit();
  // turns that lie over each other at a slant, each with an edge
  for (let i = 0; i < 6; i++) {
   k.cyl(M.gauze, 0, (i - 2.5) * 0.022, 0, 0.0475, 0.0425, 0.028, 0.16, 0, 0.1, 18);
   k.cyl(M.canvas, 0, (i - 2.5) * 0.022 + 0.0135, 0, 0.0478, 0.0478, 0.0022, 0.16, 0, 0.1, 18);
  }
  k.done(g);
 },
 box(g) {
  const k = new Kit();
  k.rb(M.steel, 0, 0, 0, 0.2, 0.075, 0.14, 0.012);
  k.rb(M.gauze, 0, 0.002, 0, 0.203, 0.02, 0.143, 0.004);
  k.rb(M.steel, 0, 0.075, 0.1, 0.2, 0.02, 0.14, 0.008, -1.9);
  for (let i = 0; i < 3; i++) k.cyl(M.gauze, -0.06 + i * 0.055, 0.04, 0.01, 0.022, 0.022, 0.05, PI / 2, 0, 0, 12);
  k.done(g);
 },
 tin(g) {
  const k = new Kit();
  k.cyl(M.steel, 0, 0, 0, 0.037, 0.037, 0.105, 0, 0, 0, 20);
  k.cyl(M.red, 0, 0, 0, 0.0378, 0.0378, 0.078, 0, 0, 0, 20);
  k.cyl(M.rubber, 0, 0.0505, 0, 0.033, 0.033, 0.004, 0, 0, 0, 18);
  k.cyl(M.steel, 0, 0.075, -0.045, 0.034, 0.034, 0.002, PI / 2 - 0.35, 0, 0, 18);
  k.done(g);
 },
 spoon(g) {
  const k = new Kit();
  k.box(M.steel, 0, 0.045, 0, 0.007, 0.11, 0.0025);
  k.cyl(M.steel, 0, 0.112, 0.002, 0.019, 0.013, 0.007, PI / 2, 0, 0, 16);
  k.done(g);
 },
 needle(g) {
  const k = new Kit();
  // a thick one from an army box: you can see it in the fist, from across the road too
  k.cyl(M.gauze, 0, 0.075, 0, 0.0165, 0.0165, 0.1, 0, 0, 0, 14);
  k.cyl(M.red, 0, 0.082, 0, 0.0172, 0.0172, 0.05, 0, 0, 0, 14);
  k.cyl(M.steel, 0, 0.13, 0, 0.009, 0.015, 0.014, 0, 0, 0, 12);
  k.cyl(M.steel, 0, 0.162, 0, 0.0022, 0.0022, 0.06, 0, 0, 0, 6);
  k.cyl(M.steel, 0, 0.022, 0, 0.027, 0.027, 0.005, 0, 0, 0, 14);
  k.cyl(M.steel, 0, -0.012, 0, 0.006, 0.006, 0.07, 0, 0, 0, 8);
  k.cyl(M.steel, 0, -0.048, 0, 0.018, 0.018, 0.006, 0, 0, 0, 14);
  k.done(g);
 }
};
const layer = g =>
 g.traverse(o => {
  o.layers.set(0);
  o.castShadow = true;
 });
export function tool(p, id) {
 const H = p.H;
 let g = (H.tools[id] ??= null);
 if (!g) {
  g = H.tools[id] = new V.Group();
  TOOL[id](g);
  layer(g);
  g.matrixAutoUpdate = false;
  scene.add(g);
 }
 g.visible = true;
 return g;
}
const LINE = new V.CylinderGeometry(0.004, 0.004, 1, 6).rotateX(PI / 2);
/** a cord or a hose from a to b. wide: a strip of cloth instead, this is the way its width goes */
function line(p, a, b, thick = 1, wide) {
 const H = p.H;
 if (!H.line) {
  H.line = new V.Mesh(LINE, M.rubber);
  H.line.frustumCulled = false;
  scene.add(H.line);
 }
 H.line.visible = true;
 H.line.material = wide ? M.gauze : M.rubber;
 if (wide) H.line.up.subVectors(b, a).cross(wide);
 else H.line.up.copy(UP);
 H.line.position.copy(a).add(b).multiplyScalar(0.5);
 H.line.lookAt(b);
 H.line.scale.set(thick, wide ? 0.25 : thick, max(0.01, a.distanceTo(b)));
}
export const state = p =>
 (p.H ??= {
  work: null,
  clip: null,
  pick: null,
  busy: 0,
  key: '',
  off: v3(),
  // the bow a hand makes on its way to the next thing
  arc: v3(),
  // the eye goes down and round to what the hand is at
  nod: 0,
  turn: 0,
  // the body leans over to it with one shoulder
  over: 0,
  dip: 0,
  lean: 0,
  // stands up on something for it, 0 to 1, and where the feet are then
  perch: 0,
  at: v3(),
  tools: {},
  held: {o: null, p: v3(), q: new V.Quaternion()},
  line: null,
  h: [0, 1].map(() => ({key: '', t: 9, vis: false, p: v3(), q: new V.Quaternion(), op: v3(), oq: new V.Quaternion(), arc: v3(), o: 0}))
 });

// ---- from the rules ----
/** every step while the button is held at a job */
export function working(p, c, d) {
 const H = state(p);
 // (a job in steps is one job to its end: the head stays down)
 if (!H.work || (c.go ? H.work.job !== c.job : H.work.k !== c.k)) H.work = {k: c.k, how: howOf(c.k, p), s: v3(), t: 0, on: 0, w: 0, has: false, job: c.job};
 H.work.at = c.at || null;
 H.work.part = c.part;
 H.work.who = c.who;
 if (c.go) steps(p, H.work);
 // the bonnet stands open while somebody works under it
 if (c.k === 'fe' || c.k === 'fb' || c.part === 'engine') TR.hoodT = 0.7;
 if (c.part && !H.work.tr && !c.go) onTruck(p, H.work);
 H.work.done = c.h && c.h < 90 ? p.hold / c.h : 0;
 H.work.on = H.work.fin ? 0.55 : 0.13;
}
/** a job in steps: which one they are at and how far, 0 to 1 */
function steps(p, W) {
 const J = p.wj;
 // the last nut is tight: the hands stay on it for a moment
 if (!J) return void (W.u = W.fin = 1);
 // the next wheel, while the hands still come back from the last one: nothing is left of that
 if (W.J !== J) {
  W.J = J;
  W.fin = 0;
  W.was = undefined;
 }
 W.first = J.first;
 W.last = J.last;
 W.u = min(1, J.t / J.T);
 if (J.job !== 'wheel' && J.job !== 'cwheel') {
  W.how = 'steps';
  // a new step: where the hands and the things were at its start is asked anew
  if (W.step !== J.k) ((W.step = J.k), (W.t = 0), (W.was = undefined));
  W.n = J.n;
  W.part = J.part;
  return;
 }
 // (a wheel of a car is the thing itself)
 W.cw = J.job === 'cwheel' ? J.part : null;
 W.wi = W.cw ? (W.cw.x > 0 ? 1 : 0) : ['fl', 'fr', 'rl', 'rr'].indexOf(J.part);
 if (W.how !== (J.k === 'hang' ? 'fit' : 'nuts')) {
  W.how = J.k === 'hang' ? 'fit' : 'nuts';
  W.t = 0;
 }
 W.n = J.n;
 W.unit = J.unit;
}
/** just before something is done with one press or at the end of a job. Gives back what to call afterwards */
export function reaching(p, c) {
 const H = state(p),
  had = p.carry,
  o = c.it;
 let at = null,
  q = null;
 if (o?.K && o.p) {
  // loose things share one mesh, they know their own place
  at = v3().copy(o.p);
  q = o.q ? new V.Quaternion().copy(o.q) : null;
 } else if (o?.g?.parent) {
  o.g.updateWorldMatrix(true, false);
  at = v3().setFromMatrixPosition(o.g.matrixWorld);
  q = new V.Quaternion().setFromRotationMatrix(o.g.matrixWorld);
 } else if (o?.p) at = v3().copy(o.p);
 else if (c.at) at = v3().set(c.at.x, c.at.y ?? NaN, c.at.z);
 return () => {
  if (p.mode !== 'foot' || p.menu) return;
  if (c.leaf) {
   if (p.carry) return;
   endClip(H);
   const w = c.leaf.wait || 0.15;
   H.clip = {t: 0, T: 0.7 + w, w, leaf: c.leaf, s: v3(), dir: v3(), off: 0};
   onDoor(p, H.clip);
   return;
  }
  if (p.carry && p.carry !== had) {
   if (!at) spot(p, null, (at = v3()));
   H.pick = {t: 0, p: at, q};
   pin(p, H.pick, 'p');
   H.clip = null;
  } else if (!p.carry && !had && c.k !== 'in') {
   const s = v3();
   spot(p, at, s);
   const small = o?.g && o.gone;
   H.clip = {t: 0, T: small ? 0.5 : 0.4, s, ob: small ? o : null, home: small ? o.g.position.clone() : null};
   pin(p, H.clip, 's');
   if (small) o.g.visible = true;
  }
 };
}
/** the hand goes with the door: at the handle, or flat on the leaf where the handle is out of reach. True: it can hold on */
function onDoor(p, c) {
 const e = p.cam.position,
  far = () => hypot(c.s.x - e.x, c.s.y - e.y, c.s.z - e.z);
 G.leaf.on(c.leaf, p.x, p.z, undefined, c.s, c.dir);
 // while they still step to it nobody knows how close they get
 if (c.flat === undefined && !(c.leaf.wait > 0)) c.flat = hypot(c.s.x - p.x, c.s.z - p.z) > 1.35;
 if (c.flat) for (let u = c.leaf.w - 0.12; u > 0.3 && far() > 0.8; u -= 0.05) G.leaf.on(c.leaf, p.x, p.z, u, c.s, c.dir);
 return far() < 1.02 && hypot(c.s.x - p.x, c.s.z - p.z) < (c.flat ? 9 : 0.86);
}
/** seconds from the button until a thrown thing leaves the hands */
export const SWING = 0.15;
/** a thing flies out of the hands: they go after it. two: it was held with both */
export function threw(p, two) {
 const H = state(p);
 endClip(H);
 H.clip = {t: 0, T: 0.42, both: true, thr: two ? 2 : 1, s: v3()};
}
const ray = new V.Raycaster(),
 hits = [];
/** the very sheet metal, nut or lamp the hand works on, found once per job and kept in the truck's own axes */
function onTruck(p, W) {
 W.tr = null;
 const n = W.at,
  wi = ['fl', 'fr', 'rl', 'rr'].indexOf(W.part),
  e = A.copy(p.cam.position);
 // the head is down there soon
 e.y -= clamp(e.y - n.y - (wi < 0 ? 0.78 : 0.42), 0, 0.7);
 if (wi >= 0) TR.wheels[wi].g.getWorldPosition(B);
 else {
  B.copy(n);
  // over the bull bar, not on it
  if (W.part === 'engine' || W.part === 'bonnet') B.y += 0.24;
  // the rim of the headlight, not the mudguard under it
  if (W.part === 'lampL' || W.part === 'lampR') TR.toWorld(B.set(W.part === 'lampL' ? -0.79 : 0.79, 1.42, -2.75), B);
 }
 W.wheel = wi >= 0;
 // from the outside: what is seen from here, with the eye on the thing
 F.copy(B).sub(e);
 const l = F.length();
 ray.set(e, F.divideScalar(l));
 ray.far = l + 0.45;
 hits.length = 0;
 TR.shape.updateMatrixWorld(true);
 ray.intersectObject(TR.shape, true, hits);
 const h = hits.find(q => q.object.visible && q.distance > 0.2 && !q.object.material?.transparent);
 // no wheel there: the hub it goes on
 W.tr = TR.toLocal(h ? A.copy(h.point) : A.copy(B), v3());
}
/** where the hand goes: the surface in front of `at`, or what one looks at */
function spot(p, at, out) {
 const e = p.cam.position,
  g = ground(p.x, p.z);
 F.set(-sin(p.yaw) * cos(p.pitch), sin(p.pitch), -cos(p.yaw) * cos(p.pitch));
 let far = 0.95;
 if (at && isFinite(at.x)) {
  const y = isFinite(at.y) ? at.y : clamp(e.y + (F.y / max(0.3, hypot(F.x, F.z))) * 0.8, g + 0.35, g + 1.35);
  F.set(at.x - e.x, y - e.y, at.z - e.z);
  far = min(1.25, F.length());
  F.normalize();
 }
 // the first thing the arm meets on the way there
 let l = far;
 for (let t = 0.3; t < far; t += 0.05) {
  A.copy(e).addScaledVector(F, t);
  if (TR.pushPoint(A, 0.02) || A.y < ground(A.x, A.z) + 0.03) {
   l = t;
   break;
  }
 }
 const fl = hypot(F.x, F.z);
 if (!at && fl > 0.2)
  near(p.z - 2, p.z + 2, q => {
   if (!q.tall) return;
   const t = segHit(e.x, e.z, e.x + F.x * l, e.z + F.z * l, q);
   if (t) l = min(l, max(0.3, t * l));
  });
 return out.copy(e).addScaledVector(F, l);
}

/** a place on something that drives goes with it */
const pin = (p, c, k) => {
 c.o = p.rd?.o || null;
 if (c.o) c.l = c.o.toLocal(c[k], v3());
};
/** what is let go starts where the rules hold it, not where it is drawn on its way up */
export function atHand(p, ob) {
 const h = p.H?.held;
 if (h?.o !== ob) return;
 ob.p.copy(h.p);
 ob.q.copy(h.q);
 h.o = null;
}
/** before everything else: nothing stays in the air when somebody is grabbed, falls, sits down or leaves */
export function restHands(p) {
 const H = p.H;
 if (!H || (p.on && !p.gr && (p.mode === 'foot' || (H.work?.cab && p.mode === 'seat' && p.seat === 1)))) return;
 endClip(H);
 p.thr = 0;
 H.work = H.pick = null;
 for (const k in H.tools) if (H.tools[k]) H.tools[k].visible = false;
 if (H.line) H.line.visible = false;
 // in a grab the camera still finds its way back from the bend
 if (!p.gr || p.seat >= 0) {
  H.dip = H.lean = H.perch = 0;
  H.nod = H.turn = H.over = 0;
  H.off.set(0, 0, 0);
 }
}

// ---- the picture ----

/** how far the head goes down and forward to get to it. Before the camera is placed */
export function bendFor(p, d) {
 const H = state(p);
 let s = null,
  w = 0;
 const W = H.work;
 if (W) {
  W.t += d;
  W.on -= d;
  // done: a look at it, but nobody has to
  if (W.fin && (p.q?.mx || p.q?.my)) W.on = min(W.on, 0);
  if (W.on < 0 || p.mode !== 'foot' || p.gr || p.mv) W.w -= d * 7;
  else W.w += d * 7;
  W.w = clamp(W.w, 0, 1);
  if (W.on < 0 && W.w <= 0) H.work = null;
  else if (W.has && W.how !== 'none') ((s = W.s), (w = W.w));
 }
 for (const k of ['clip', 'pick']) {
  const c = H[k];
  if (!c) continue;
  c.t += d;
  if (c.o) c.o.toWorld(c.l, k === 'pick' ? c.p : c.s);
  if (c.leaf) {
   // as far as the arm goes along, then the door has to do the rest by itself
   const on = onDoor(p, c);
   if (!on && !(c.leaf.wait > 0) && c.t > c.w + 0.05 && !c.off) c.off = c.t;
   // pulling it shut the hand stays on it to the end
   if (on && !c.off && c.t > c.w && c.leaf.pull === p && abs(c.leaf.a) > 0.15) ((c.w = c.t), (c.T = c.t + 0.7));
   if (c.off || c.t > c.T - 0.2) {
    c.off ||= c.t;
    if (c.t > c.off + 0.1) c.t = c.T + 1;
   }
  }
  if (k === 'pick') {
   if (c.t > 0.55 || !p.carry) H.pick = null;
   else ((s = c.p), (w = smooth(0, 0.14, c.t) * (1 - smooth(0.2, 0.52, c.t))));
  } else if (c.t > c.T || p.gr || p.mv || p.carry) endClip(H);
  else if (!c.both) ((s = c.s), (w = smooth(0, 0.14, c.t) * (1 - (c.leaf ? smooth(c.w + 0.15, c.w + 0.4, c.t) : smooth(0.2, c.T, c.t)))));
 }
 let dip = 0,
  lean = 0,
  nod = 0,
  turn = 0,
  perch = 0;
 if (W?.wi >= 0 && s === W.s) {
  // at a wheel: the head goes to one place in front of the hub, from where one sees all eight nuts past the own hands
  facing(W);
  W.p0 ??= p.pitch;
  const fit = W.how === 'fit',
   u = fit ? inHand(W) : 1,
   // one looks at the wheel of a car where it leans, then goes over to the hub with it
   q = fit && W.cw && !W.cw.from ? smooth(0.2, 0.62, W.u) : 1,
   out = fit ? lerp(1.02, 0.84, smooth(0.45, 1, u)) : 0.68,
   up = fit ? 0.42 : 0.33,
   k = w * (fit && !W.cw ? smooth(-0.05, 0.42, u) : 1);
  if (q < 1 && W.cw.lean) {
   S.lerp(W.cw.lean.p, 1 - q);
   turn = clamp(wrap(atan2(p.x - S.x, p.z - S.z) - p.yaw), -0.7, 0.7) * w;
  }
  B.copy(S).addScaledVector(X, out).addScaledVector(U, up);
  const e = (p.y ?? 0) + (p.eh || 1.64);
  dip = clamp(e - B.y, 0, (p.eh || 1.64) - 0.8) * k;
  nod = clamp(W.p0 + atan2(B.y - S.y, out), -0.5, 1.3) * k;
  A.set(B.x - p.x, 0, B.z - p.z).multiplyScalar(k);
  const l = A.length();
  if (l > 0.62) A.multiplyScalar(0.62 / l);
  lean = min(0.62, l) * 0.6;
  B.set(p.x + A.x, e - dip, p.z + A.z);
  TR.pushPoint(B, 0.12);
  A.set(B.x - p.x, 0, B.z - p.z);
 } else if (W?.how === 'steps' && s === W.s) {
  // the job says where the eye goes, so that one sees past the own hands what changes, and what it looks at
  const Q = JOBS[W.job].body?.(W.part) || TR,
   [a, b] = JOBS[W.job].eye(W.part, W),
   e = (p.y ?? 0) + (p.eh || 1.64);
  W.p0 ??= p.pitch;
  Q.toWorld(A.set(...a), B);
  Q.toWorld(A.set(...b), T);
  (W.look ??= v3()).copy(T);
  const l = hypot(T.x - B.x, T.z - B.z);
  nod = clamp(W.p0 + atan2(B.y - T.y, l), -0.5, 1.3) * w;
  turn = clamp(wrap(atan2(B.x - T.x, B.z - T.z) - p.yaw), -0.7, 0.7) * w;
  dip = clamp(e - B.y, -0.6, (p.eh || 1.64) - 0.7) * w;
  A.set(B.x - p.x, 0, B.z - p.z).multiplyScalar(w);
  // up on the bumper, where the ground is too low or too far away: only the picture goes there
  const up = JOBS[W.job].perch?.(W.part, W),
   f = A.length();
  if (up) {
   perch = w;
   TR.toWorld(T.set(up[0], up[1], up[2]), H.at);
   lean = up[3];
  } else {
   if (f > 0.66) A.multiplyScalar(0.66 / f);
   lean = min(0.62, f) * 0.6;
  }
 } else if (s) {
  const e = (p.y ?? 0) + (p.eh || 1.64),
   x = s.x - p.x,
   z = s.z - p.z,
   l = hypot(x, z) || 1;
  // a wheel sits under its mudguard: down on a knee for it
  dip =
   clamp(
    e - s.y - (W && s === W.s && (W.wheel || W.how === 'stroke' || W.how === 'lift') ? 0.42 : 0.78),
    0,
    max(0, (p.eh || 1.64) - (W && s === W.s && W.how === 'lift' ? 0.84 : 0.92))
   ) * (W && s === W.s && W.how === 'sink' ? 0 : w);
  // a wheel in the hands needs room in front of the face, over somebody on the ground one bends right down
  lean =
   clamp(l - (W && s === W.s && W.how === 'fit' ? 1 : W && s === W.s && W.how === 'lift' ? 0.22 : s === H.clip?.s && H.clip.leaf ? 1.05 : 0.58), 0, 0.62) * w;
  // over somebody on the ground one looks down at them, or the own hands are below the picture
  if (W && s === W.s && W.how === 'lift') nod = clamp(p.pitch + atan2(e - dip - s.y, max(0.05, l - lean)) - 0.2, 0, 0.9) * w;
  if (H.clip?.leaf && s === H.clip.s) {
   nod = clamp(p.pitch + atan2(e - s.y, l - lean) - 0.36, 0, 0.3) * w;
   turn = clamp(wrap(atan2(-x, -z) - p.yaw), -0.22, 0.22) * 0.7 * w;
  }
  A.set(x / l, 0, z / l);
  B.set(p.x + A.x * lean, 0, p.z + A.z * lean);
  // not with the head into a wall or the truck
  B.y = e - dip;
  TR.pushPoint(B, 0.2);
  collide(B, 0.16);
  A.set(B.x - p.x, 0, B.z - p.z);
 } else A.set(0, 0, 0);
 const k = ease(s ? ((W?.wi >= 0 || W?.how === 'steps') && s === W.s ? 9 : 15) : 9, d),
  calm = G.calm ? 0.6 : 1;
 // from the ground one gets up slower than from a crouch
 H.dip = lerp(H.dip, dip * calm, s ? k : ease(9 - 5 * smooth(0.5, 0.9, H.dip), d));
 H.lean = lerp(H.lean, lean, k);
 H.perch = perch > H.perch ? min(perch, H.perch + d * 3.6) : max(perch, H.perch - d * 3.6);
 H.nod = lerp(H.nod, nod, k);
 H.turn = lerp(H.turn, turn, k);
 const lf = H.clip?.leaf ? H.clip : null;
 H.over = lerp(
  H.over,
  lf && !lf.off ? (lf.leaf.pull === p ? 0.16 : 0.4) * smooth(lf.w * 0.4, lf.w, lf.t) : 0,
  ease(lf && !lf.off && lf.leaf.pull !== p ? 30 : 8, d)
 );
 H.off.lerp(A.setY(0), k);
}
function endClip(H) {
 const c = H.clip;
 if (c?.ob) {
  if (c.ob.gone) {
   c.ob.g.position.copy(c.home);
   c.ob.g.visible = false;
  } else c.ob.g.position.set(c.ob.x, c.ob.y, c.ob.z);
 }
 H.clip = null;
}
export const hand = (p, i, h, el, grip, open = 0) => {
 K.handAt(p, i, h, el, grip);
 p.dh[i].open(open);
 (i ? K.hR : K.hL).copy(h);
};
/** the same for others who move hands */
export function put(p, i, h, el, grip, open) {
 hand(p, i, h, el, grip, open);
}
/** a hand closed round a thing that tools/grips.cjs knows: o the middle of its handle, `along` exactly the way that runs, towards the thumb */
export const grab = (p, i, o, el, along, id) => {
 K.holdAt(p, i, o, el, along, id);
 (i ? K.hR : K.hL).copy(o);
};
/** the tool lies in the fist, its head towards the thumb */
export const inFist = (p, i, g) => {
 p.dh[i].hold('wrench');
 g.matrix.multiplyMatrices(p.dh[i].matrix, RX);
 g.matrixWorldNeedsUpdate = true;
};
/** a fist whose tool head, r away along the grip, is exactly at s */
export function headAt(p, i, s, el, t, r) {
 N.copy(el).normalize();
 T.copy(t).addScaledVector(N, -t.dot(N)).normalize();
 h1.copy(s).addScaledVector(T, -(r - 0.045));
 E.copy(h1).add(el);
 hand(p, i, h1, E, T);
}
// a bomb in the swing: upright, tipped back behind the shoulder, then over
const TOSSTIP = [
 [0, 0.2],
 [0.13, 0.1],
 [0.3, -0.9],
 [0.38, 0.3],
 [0.5, 1.2],
 [0.74, 0.6]
];
const elbow = (o, side, f, u) => o.set(0, 0, 0).addScaledVector(R, side).addScaledVector(F, f).addScaledVector(UP, u);
/** the flat hand forwards, fingers up */
function palm(p, i, h, open) {
 const s = i ? 1 : -1;
 elbow(E, s * 0.12, -0.5, -0.62);
 N.copy(E).normalize();
 A.copy(F).multiplyScalar(-s);
 A.crossVectors(N, B.copy(A));
 hand(p, i, h, E.add(h), A, open);
}
/** held by something: both hands keep its mouth away, one under the jaw, one on the shoulder. Against a crawler the boots do it */
export function grabHands(p) {
 const H = state(p),
  g = p.gr,
  b = g.m.b;
 for (const k in H.tools) if (H.tools[k]) H.tools[k].visible = false;
 if (H.line) H.line.visible = false;
 H.busy = 0;
 H.key = '';
 if (!b || g.k === 'wiggle' || g.k === 'still') return;
 F.set(b.p[1].x - p.x, 0, b.p[1].z - p.z).normalize();
 R.set(-F.z, 0, F.x);
 h0.copy(b.p[1]).lerp(b.p[2], 0.56).addScaledVector(F, -0.075).addScaledVector(R, 0.03);
 palm(p, 1, h0, 0.5);
 // a brute's arms are as thick as a trunk: between them, on its chest
 h0
  .copy(b.p[6])
  .lerp(b.p[1], g.m.t === 'brute' ? 0.72 : 0.3)
  .addScaledVector(F, -0.11)
  .addScaledVector(UP, -0.05);
 palm(p, 0, h0, 1);
 H.key = 'grab';
}
/** up from the ground, from an eye height of `h` */
export const upFrom = (p, h) => {
 const H = state(p);
 H.dip = max(H.dip, (p.eh || 1.64) - h);
};
/** it is off: both arms shoot out after it */
export function thrust(p) {
 const H = state(p);
 endClip(H);
 H.clip = {t: 0, T: 0.44, both: true};
 H.pick = null;
}
// ---- a wheel of the truck. Seen from in front of it: S the middle of the hub, X out towards whoever works there, U up, Z to the right ----
const X = v3(),
 U = v3(),
 Z = v3(),
 D = v3(),
 C0 = v3(),
 C1 = v3(),
 C2 = v3(),
 C3 = v3(),
 TAU = PI * 2,
 /** so far above and below level the lever goes with every nut, on the right hand side: down, so that the body can lean on it. A shorter way when it goes fast */
 WIDE = [0.34, 0.6],
 /** a nut that is only set on stands this far from its seat, and this far out it comes over the end of the stud */
 SET = 0.007,
 TIP = 0.036;
/** the wheel one is at. o: its hub (h), what turns with it (s) and its nuts (out: how far from their seat, rv, yv: how it is knocked). side: 1 on the right.
 * n nuts, x: how far out they sit, ord: in which order, at(j, out, turn, place): move one. R: from its middle to a hand under it, w: how far out that hand is.
 * A car's wheel has the same (carwheel.js) */
let Q = null;
const TRW = [];
/** how far a wheel is on its way from the hands to the hub. That of a car is lifted from where it leans first */
const inHand = W => (W.cw ? clamp((W.u - 0.2) / 0.8, 0, 1) : W.u);
function facing(W) {
 const i = W.wi;
 Q = W.cw
  ? W.cw.rig.Q
  : (TRW[i] ??= {
     o: TR.wheels[i],
     side: i % 2 ? 1 : -1,
     n: NUT.n,
     x: NUT.x,
     ord: ORDER,
     R: 0.597,
     w: 0.2,
     at: (j, out, turn, at) => TR.nutAt(i, j, out, turn, at)
    });
 const o = Q.o;
 o.h.updateWorldMatrix(true, false);
 o.s.updateWorldMatrix(true, false);
 S.setFromMatrixPosition(o.h.matrixWorld);
 X.setFromMatrixColumn(o.h.matrixWorld, 0).multiplyScalar(Q.side);
 U.copy(UP).addScaledVector(X, -X.y).normalize();
 Z.crossVectors(U, X);
}
/** how a nut has to be turned for the lever to stand at angle a (0 to the right, a quarter up): its corners fit the socket */
function turnFor(i, a) {
 C2.copy(Z).multiplyScalar(cos(a)).addScaledVector(U, sin(a)).transformDirection(m0.copy(Q.o.s.matrixWorld).invert());
 return atan2(-C2.y, C2.z);
}
/** the wheel in the hands: down in front of the studs, up with the whole back, turned until the holes fit, and on */
function hang(p, W) {
 const o = Q.o,
  u = inHand(W),
  up = smooth(0.34, 0.54, u),
  // it is heavy: it sinks a little before it comes up, and trembles as long as only the arms hold it
  shake = 0.006 * (1 - smooth(0.62, 0.8, u)) * smooth(0.2, 0.36, u);
 A.copy(S)
  .addScaledVector(X, 0.3 - 0.08 * up - 0.16 * smooth(0.5, 0.74, u) - 0.06 * smooth(0.82, 1, u) ** 2)
  .addScaledVector(U, -0.05 * (1 - up) + 0.012 * up * (1 - smooth(0.66, 0.78, u)) + shake * sin(W.t * 47))
  .addScaledVector(Z, shake * 0.7 * sin(W.t * 31));
 // the same wheel turned by an eighth looks the same: it takes the nearest eighth, and the truck's wheel takes that over from it
 q0.setFromRotationMatrix(m0.extractRotation(o.s.matrixWorld));
 if (W.eighth === undefined) {
  C0.set(0, 1, 0).applyQuaternion(box.q).applyQuaternion(q1.copy(q0).invert());
  W.eighth = Math.round(atan2(C0.z, C0.y) / (TAU / Q.n)) * (TAU / Q.n);
 }
 const seek = 0.17 * (1 - smooth(0.5, 0.8, u)) * cos(u * 21);
 q0.multiply(q1.setFromAxisAngle(C0.set(1, 0, 0), W.eighth + seek));
 const k = W.cw ? smooth(0, 0.5, u) : smooth(-0.05, 0.36, u) * smooth(0, 1, W.w);
 P1.lerp(A, k);
 Q1.slerp(q0, k);
 // (over there it goes in a bow, a hand's breadth off the ground)
 if (W.cw) ((P1.y += 0.09 * sin(PI * k)), W.cw.rig.put(P1, Q1));
 else moved(p, box, P1, Q1, true);
 // from the top of the tyre round to its sides and under it, where one can lift
 for (let i = 0; i < 2; i++) {
  if (u > (i ? 0.7 : 0.78)) continue;
  const s = i ? 1 : -1,
   a = lerp(1.0, -0.3, k);
  C1.copy(Z)
   .multiplyScalar(s * cos(a))
   .addScaledVector(U, sin(a));
  // (a little away from it while they go round)
  C0.copy(P1)
   .addScaledVector(C1, Q.R + 0.03 * sin(PI * k))
   .addScaledVector(X, Q.w);
  E.copy(C0).addScaledVector(X, 0.34).addScaledVector(C1, 0.06).addScaledVector(U, -0.05);
  hand(p, i, C0, E, C2.crossVectors(X, C1).multiplyScalar(s), 0.75);
 }
 // it hangs on its studs: the right hand pushes it home, the left one gets the first nut
 p.H.arc
  .copy(X)
  .multiplyScalar(0.09)
  .addScaledVector(Z, u > 0.78 ? -0.07 : 0.05);
 if (u > 0.7) {
  palm(
   p,
   1,
   h0
    .copy(P1)
    .addScaledVector(Z, Q.R - 0.167)
    .addScaledVector(U, -0.05)
    .addScaledVector(X, Q.w + 0.08),
   1
  );
  p.H.key = 'push';
 }
 if (u > 0.78) {
  fingers(p, firstNut(W.wi, Q.ord[0]), 0.7);
  p.H.keyL = 'nutL';
 }
}
/** this is where the hand with the first nut comes from */
const firstNut = (i, j) => nutPos(i, j, 0.14, C3).addScaledVector(Z, -0.1).addScaledVector(U, -0.08);
/** nut j: where it is with its seat `out` metres away */
const nutPos = (i, j, out, v) => {
 const b = ((j + 0.5) / Q.n) * TAU;
 return Q.o.s.localToWorld(v.set(Q.x + out, cos(b) * NUT.r, sin(b) * NUT.r));
};
const far2 = (p, a, b) => {
 // from a point to a stretch
 const x = b.x - a.x,
  y = b.y - a.y,
  z = b.z - a.z,
  t = clamp(((p.x - a.x) * x + (p.y - a.y) * y + (p.z - a.z) * z) / (x * x + y * y + z * z || 1), 0, 1);
 return hypot(p.x - a.x - x * t, p.y - a.y - y * t, p.z - a.z - z * t);
};
/** which way the left forearm lies at nut j while the brace stands on nut o and its lever goes from `up` above level to as far below: from below left if it can,
 * but never through the bar or the lever */
function armFor(i, j, o, up) {
 nutPos(i, j, 0.02, C0);
 nutPos(i, o, 0, C1);
 C3.copy(C1).addScaledVector(X, REACH);
 let best = 0.7,
  most = -9;
 for (let a = -0.4; a < 1.5; a += 0.1) {
  // more than this is no better
  let near_ = 0.068;
  C2.copy(Z).multiplyScalar(-cos(a)).addScaledVector(U, -sin(a));
  for (let s = 0.02; s < 0.3; s += 0.025) {
   // the hand stands steeply on the nut, then the sleeve goes on to the elbow
   D.copy(C0)
    .addScaledVector(C2, s)
    .addScaledVector(X, min(s * 1.9, 0.08 + s * 0.65));
   near_ = min(near_, far2(D, C1, C3));
   for (const l of [up, 0, -up]) {
    E.copy(C3)
     .addScaledVector(Z, cos(l) * (LEVER + 0.06))
     .addScaledVector(U, sin(l) * (LEVER + 0.06));
    near_ = min(near_, far2(D, C3, E));
   }
  }
  // from above it would hide the wheel
  const v = near_ - 0.01 * abs(a - 0.7) - 0.03 * max(0, -a);
  if (v > most) ((most = v), (best = a));
 }
 return best;
}
/** the left hand brings nut j and spins it on, until the brace fits at angle `up`. q 0 to 1, from: where the hand comes from, a0 and a1: how the arm lies there
 * and at the nut */
function setNut(p, i, j, q, from, up, a0 = 0.7, a1 = 0.7) {
 // away from the last one at once: the brace is on its way there
 const a = 1 - (1 - clamp(q / 0.5, 0, 1)) ** 2,
  s = smooth(0.5, 1, q),
  out = lerp(TIP, SET, s),
  turn = turnFor(i, up) + 2.7 * (1 - s);
 nutPos(i, j, out, C0);
 if (a < 1) {
  C1.copy(C0).sub(from);
  C0.copy(from)
   .addScaledVector(C1, a)
   .addScaledVector(X, 0.05 * sin(PI * a));
 }
 // (the job begins with it: not before the fingers are there)
 if (p.hold > 0.13) Q.at(j, out, turn, a < 1 ? C0 : null);
 fingers(p, C0, lerp(a0, a1, a) + 0.3 * (1 - s) - 0.15);
}
/** finger tips round a nut at c, the forearm from the left, a below level. In the plane of the wheel: it rises out of it by itself */
function fingers(p, c, a) {
 C2.copy(Z).multiplyScalar(-cos(a)).addScaledVector(U, -sin(a));
 E.copy(c).addScaledVector(C2, 0.3).addScaledVector(X, 0.27);
 C1.copy(c).add(C2);
 grab(p, 0, c, C1, X, 'nut');
 p.dh[0].elbow(C1.copy(E).applyMatrix4(m1.copy(p.dh[0].matrix).invert()));
}
/** the brace on a nut at c, the lever at angle a */
function brace(p, c, a, both) {
 D.copy(Z).multiplyScalar(cos(a)).addScaledVector(U, sin(a));
 const g = tool(p, 'brace');
 C1.copy(c).addScaledVector(X, REACH).addScaledVector(D, LEVER);
 C2.copy(D).negate();
 E.copy(C1).addScaledVector(X, 0.33).addScaledVector(Z, 0.14).addScaledVector(U, -0.2);
 grab(p, 1, C1, E, C2, 'brace');
 lay(g, C1, C2, X);
 p.H.ride = g;
 if (both) {
  h0.copy(C1).addScaledVector(D, -0.105);
  E.copy(h0).addScaledVector(X, 0.36).addScaledVector(Z, -0.22).addScaledVector(U, -0.16);
  grab(p, 0, h0, E, C2, 'brace');
 }
}
const WORK = {
 /** eight nuts, crosswise: the left hand brings the next one and spins it on while the right one tightens this one */
 nuts(p) {
  const W = p.H.work,
   i = W.wi,
   u = W.u,
   o = Q.o,
   j = Q.ord[W.n],
   next = Q.ord[W.n + 1],
   up = lerp(...WIDE, clamp(((W.unit || 0.36) - 0.2) / 0.16, 0, 1));
  if (!(W.n >= 0)) return;
  o.busy = 1;
  if (W.was !== W.n) {
   // the one before is tight: the wheel knocks against the hub on that side
   if (W.was !== undefined) {
    nutPos(i, Q.ord[W.was], 0, C0).sub(S);
    o.rv += (C0.dot(U) / NUT.r) * 2;
    o.yv += (C0.dot(Z) / NUT.r) * 2;
   }
   W.was = W.n;
   W.arm0 = W.arm;
   W.arm = W.last ? 0.7 : armFor(i, next, j, up);
   // somebody has been here before and it hangs on its stud already: from there on
   W.there = o.out[j] > 0;
   W.out0 = W.there ? o.out[j] : SET;
  }
  const fetch = W.first && !W.there,
   // so long the brace is on its way
   t0 = W.first ? 0.64 : W.last ? 0.3 : 0.5,
   // (it rests on the last one for a moment: that is where it clicks)
   k = clamp(W.first ? u / t0 : (u - 0.1) / (t0 - 0.1), 0, 1),
   pull = clamp((u - t0) / (1 - t0), 0, 1),
   // it runs down easily, then it bites. The last one takes everything
   bite = W.last ? 0.6 * smooth(0, 0.35, pull) + 0.4 * smooth(0.35, 1, pull) : 1 - (1 - pull) ** 1.9,
   a = pull > 0 ? lerp(up, W.last ? -0.8 : -up, bite) : lerp(W.first ? up + 0.25 : -up, up, smooth(0, 1, k));
  // the left hand first: the brace goes where it has been
  if (fetch && u < 0.42) setNut(p, i, j, u / 0.42, firstNut(i, j), up);
  else {
   Q.at(j, W.fin ? 0 : max(1e-4, W.out0 * (1 - bite)), turnFor(i, pull > 0 ? a : up));
   if (!W.last) setNut(p, i, next, clamp(fetch ? (u - 0.42) / 0.56 : u / 0.9, 0, 1), nutPos(i, j, 0.06, C3), up, W.arm0, W.arm);
  }
  // the brace: off the one before, across, and on this one
  nutPos(i, j, 0, C3);
  if (W.first) {
   // out of the belt, and on to the nut from the front
   const far = 1 - smooth(0.2, 0.85, k);
   C3.addScaledVector(X, 0.2 * (1 - smooth(0.5, 1, k)))
    .addScaledVector(Z, 0.15 * far)
    .addScaledVector(U, -0.2 * far);
  } else if (k < 1) {
   nutPos(i, Q.ord[W.n - 1], 0, C0);
   C3.lerp(C0, 1 - smooth(0.25, 1, k)).addScaledVector(X, 0.055 * min(1, 1.7 * sin(PI * k)));
  }
  // with the last bit of it the arms tremble
  if (W.last && pull > 0.45) C3.addScaledVector(X, 0.0012 * sin(W.t * 90));
  // both hands for the last one, but when it is the only one that is missing it has to be set first
  const both = W.last && !(fetch && u < 0.42);
  brace(p, C3, a, both);
  if (W.first && W.t < 0.07) p.H.ride.visible = false;
  p.H.keyL = both ? 'nut8' : 'nutL';
  if (both) p.H.arc.copy(U).add(X).multiplyScalar(0.09);
  else p.H.arc.copy(X).multiplyScalar(0.09);
  return 'nuts';
 },
 /** a nut: slow power stroke, quick back */
 ratchet(p, t) {
  const u = (t / 0.56) % 1,
   k = u < 0.66 ? smooth(0, 0.66, u) : 1 - smooth(0.66, 1, u),
   a = 0.1 + 0.85 * k;
  A.set(0, 0, 0).addScaledVector(R, -cos(a)).addScaledVector(UP, sin(a));
  headAt(p, 1, B.copy(S).addScaledVector(F, -0.02), elbow(h0, 0.2, -0.75, -0.35), A, 0.31);
  inFist(p, 1, tool(p, 'wrench'));
  h0.copy(S).addScaledVector(R, -0.17).addScaledVector(UP, -0.05).addScaledVector(F, -0.06);
  hand(p, 0, h0, elbow(E, -0.3, -0.6, -0.4).add(h0), A.copy(UP).addScaledVector(R, 0.4), 0.5);
 },
 /** sheet metal: back into shape with the wrench */
 knock(p, t) {
  const u = (t / 0.56) % 1,
   k = u < 0.62 ? smooth(0, 0.62, u) : 1 - smooth(0.62, 0.8, u),
   a = -0.05 - 1.15 * k;
  // drawn back over the shoulder, and at the blow the handle stands upright
  A.set(0, 0, 0).addScaledVector(UP, cos(a)).addScaledVector(F, sin(a));
  // the wrist does the blow: the fist stays nearly where it is, the head flies
  B.copy(S)
   .addScaledVector(R, 0.05 + 0.04 * sin(t * 1.3))
   .addScaledVector(UP, -0.24 + 0.05 * k)
   .addScaledVector(F, -0.03 - 0.1 * k)
   .addScaledVector(A, 0.285);
  headAt(p, 1, B, elbow(h0, 0.25, -0.75, -0.6), A, 0.33);
  inFist(p, 1, tool(p, 'wrench'));
  h0.copy(S).addScaledVector(R, -0.22).addScaledVector(UP, -0.12).addScaledVector(F, -0.05);
  hand(p, 0, h0, elbow(E, -0.3, -0.6, -0.5).add(h0), A.copy(UP).addScaledVector(R, 0.3), 1);
 },
 /** tape over a crack: the left holds the end, the right pulls the strip across and presses it down */
 tape(p, t) {
  const u = (t / 1.05) % 1,
   n = Math.floor(t / 1.05) % 3,
   k = u < 0.62 ? smooth(0.04, 0.62, u) : 1 - smooth(0.7, 1, u),
   off = u > 0.62 ? sin(((u - 0.62) / 0.38) * PI) * 0.07 : 0,
   y = [0.05, -0.05, 0][n],
   sl = [0.05, -0.07, 0.1][n];
  h1.copy(S).addScaledVector(R, -0.16).addScaledVector(UP, y).addScaledVector(F, -0.05);
  hand(p, 0, h1, elbow(E, -0.3, -0.62, -0.5).add(h1), A.copy(UP).addScaledVector(R, 0.4), 1);
  h0
   .copy(S)
   .addScaledVector(R, lerp(-0.08, 0.2, k))
   .addScaledVector(UP, y + sl * k)
   .addScaledVector(F, -0.05 - off);
  hand(p, 1, h0, elbow(E, 0.3, -0.62, -0.5).add(h0), A.copy(UP).addScaledVector(R, -0.3), off > 0.02 ? 0.4 : 1);
  if (u < 0.66) line(p, A.copy(h1).addScaledVector(F, 0.035), B.copy(h0).addScaledVector(F, 0.035), 5);
 },
 /** a lamp, a pane, a fuse: fingers turn it in */
 twist(p, t) {
  const u = (t / 0.7) % 1,
   k = u < 0.6 ? smooth(0, 0.6, u) : 1 - smooth(0.6, 1, u),
   a = -0.6 + 1.2 * k;
  h0
   .copy(S)
   .addScaledVector(R, 0.06)
   .addScaledVector(F, -0.07 - 0.03 * (u > 0.6 ? sin(((u - 0.6) / 0.4) * PI) : 0));
  A.copy(UP).multiplyScalar(cos(a)).addScaledVector(R, sin(a));
  hand(p, 1, h0, elbow(E, 0.3, -0.7, -0.45).add(h0), A, u > 0.6 ? 1 : 0.5);
  h0.copy(S).addScaledVector(R, -0.1).addScaledVector(UP, -0.03).addScaledVector(F, -0.07);
  hand(p, 0, h0, elbow(E, -0.35, -0.65, -0.45).add(h0), A.copy(UP).addScaledVector(R, 0.5), 0.5);
 },
 /** the extinguisher: one hand carries it, the other sweeps the hose */
 spray(p, t, d) {
  const e = p.cam.position;
  h0.copy(e).addScaledVector(R, 0.24).addScaledVector(F, 0.42).addScaledVector(UP, -0.36);
  hand(p, 1, h0, elbow(E, 0.35, -0.6, -0.2).add(h0), F);
  const g = tool(p, 'ext');
  g.matrix.makeBasis(R, UP, N.copy(F).negate());
  g.matrix.setPosition(h0.x, h0.y, h0.z);
  g.matrixWorldNeedsUpdate = true;
  h1
   .copy(e)
   .addScaledVector(R, -0.2 + 0.07 * sin(t * 3.4))
   .addScaledVector(F, 0.5)
   .addScaledVector(UP, -0.33);
  hand(p, 0, h1, elbow(E, -0.4, -0.6, -0.35).add(h1), A.copy(S).sub(h1).normalize());
  B.copy(h1).addScaledVector(A, 0.1);
  line(p, h0.addScaledVector(F, -0.03), B, 3);
  if ((p.H.fz = (p.H.fz || 0) - d) < 0) {
   p.H.fz = 0.035;
   // a white jet that gets wider on its way
   for (let i = 0; i < 4; i++) {
    const u = (i + rnd()) / 4;
    burst(1, lerp(B.x, S.x, u * 1.3), lerp(B.y, S.y + 0.1, u * 1.3), lerp(B.z, S.z, u * 1.3), 0.25 + u, {
     s: 0.07 + 0.3 * u,
     g: 0.4,
     l: 0.35 + 0.3 * u,
     a: 0.55,
     r: 0.86,
     gn: 0.86,
     b: 0.84
    });
   }
  }
 },
 /** a dog's head: the right hand strokes back over the ears, the left scratches under the chin */
 stroke(p, t) {
  const u = (t / 1.15) % 1,
   k = u < 0.62 ? smooth(0, 0.62, u) : 1 - smooth(0.62, 1, u),
   off = u > 0.62 ? sin(((u - 0.62) / 0.38) * PI) * 0.06 : 0;
  h0
   .copy(S)
   .addScaledVector(F, -0.05 + 0.2 * k)
   .addScaledVector(UP, 0.045 + off - 0.03 * k * k)
   .addScaledVector(R, 0.02);
  hand(p, 1, h0, elbow(E, 0.34, -0.7, 0.1).add(h0), A.copy(R).multiplyScalar(-1).addScaledVector(F, 0.3), 0.9);
  h1
   .copy(S)
   .addScaledVector(R, -0.1)
   .addScaledVector(F, -0.02 + 0.015 * sin(t * 15))
   .addScaledVector(UP, -0.09 + 0.012 * sin(t * 15));
  hand(p, 0, h1, elbow(E, -0.3, -0.7, -0.2).add(h1), A.copy(UP).addScaledVector(R, -0.5), 0.6);
 },
 /** somebody on the ground: a hand on each shoulder, and pull. There one sees the own hands, the rucksack lies between them */
 lift(p, t) {
  const W = p.H.work,
   q = W.who?.body?.p,
   sh = 0.014 * sin(t * 7) * (1 - 0.6 * smooth(0.4, 0.6, W.done || 0));
  // which shoulder is for the left hand stays like that until they stand
  if (q) W.l ??= q[3].dot(R) < q[6].dot(R) ? 3 : 6;
  for (let i = 0; i < 2; i++) {
   const s = i ? 1 : -1;
   if (q) h0.copy(q[i ? 9 - W.l : W.l]).lerp(q[(i ? 9 - W.l : W.l) + 1], 0.2);
   else h0.copy(S).addScaledVector(R, s * 0.15);
   h0.addScaledVector(UP, 0.06).addScaledVector(F, s * sh);
   hand(p, i, h0, elbow(E, s * 0.28, -0.62, 0.32).add(h0), A.copy(F).addScaledVector(R, -s * 0.55), 0.6);
  }
 },
 /** a pull cord: a quick pull, and let it run back */
 cord(p, t) {
  const u = (t / 0.68) % 1,
   k = u < 0.36 ? smooth(0, 0.36, u) : 1 - smooth(0.4, 1, u);
  h1.copy(p.cam.position).addScaledVector(R, 0.3).addScaledVector(F, 0.24).addScaledVector(UP, -0.3);
  h0.copy(S).addScaledVector(R, 0.08).addScaledVector(F, -0.1).lerp(h1, k);
  hand(p, 1, h0, elbow(E, 0.35, -0.75, -0.25).add(h0), UP);
  line(p, B.copy(S).addScaledVector(R, 0.06), h0);
  h1.copy(S).addScaledVector(R, -0.24).addScaledVector(UP, 0.02).addScaledVector(F, -0.05);
  hand(p, 0, h1, elbow(E, -0.3, -0.6, -0.45).add(h1), A.copy(UP).addScaledVector(R, 0.3), 1);
 },
 /** forwards and back, the whole arm */
 saw(p, t) {
  const k = 0.5 - 0.5 * cos((t / 0.84) * PI * 2);
  h0
   .copy(S)
   .addScaledVector(F, -0.38 + 0.24 * k)
   .addScaledVector(R, 0.05)
   .addScaledVector(UP, 0.07);
  hand(p, 1, h0, elbow(E, 0.16, -0.35, 0.62).add(h0), A.copy(F).addScaledVector(UP, -0.12));
  // the handle in the fist, the blade straight on
  const g = tool(p, 'saw');
  g.matrix.makeBasis(R, UP, N.copy(F).negate());
  g.matrix.setPosition(h0.x, h0.y, h0.z);
  g.matrixWorldNeedsUpdate = true;
  h1.copy(S).addScaledVector(R, -0.28).addScaledVector(UP, 0.05).addScaledVector(F, -0.04);
  hand(p, 0, h1, elbow(E, -0.3, -0.6, -0.1).add(h1), A.copy(UP).addScaledVector(R, 0.6), 1);
 },
 /** both palms flat, arms nearly straight */
 push(p) {
  S.y -= 0.16;

  for (let i = 0; i < 2; i++) {
   const s = i ? 1 : -1;
   h0
    .copy(S)
    .addScaledVector(R, s * 0.23)
    .addScaledVector(F, -0.04)
    .addScaledVector(UP, 0.02 + 0.012 * sin(p.bob + i * PI));
   palm(p, i, h0, 1);
  }
 },
 lever(p, t) {
  h0
   .copy(S)
   .addScaledVector(R, 0.06)
   .addScaledVector(F, -0.08)
   .addScaledVector(UP, 0.02 * sin(t * 5));
  hand(p, 1, h0, elbow(E, 0.3, -0.7, -0.4).add(h0), A.copy(UP).addScaledVector(F, 0.3));
  h1.copy(S).addScaledVector(R, -0.2).addScaledVector(F, -0.06).addScaledVector(UP, -0.06);
  hand(p, 0, h1, elbow(E, -0.3, -0.6, -0.4).add(h1), A.copy(UP).addScaledVector(R, 0.3), 0.5);
 },
 /** going through things: the hands dig in turn */
 rummage(p, t) {
  for (let i = 0; i < 2; i++) {
   const s = i ? 1 : -1,
    f = t * 6.2 + i * PI,
    k = 0.5 + 0.5 * sin(f);
   h0
    .copy(S)
    .addScaledVector(R, s * (0.1 + 0.05 * sin(f * 0.5 + 1)))
    .addScaledVector(F, -0.13 + 0.09 * k)
    .addScaledVector(UP, 0.05 + 0.07 * (1 - k) + 0.02 * vn(t * 3, i * 7));
   hand(p, i, h0, elbow(E, s * 0.35, -0.7, 0.25).add(h0), A.copy(UP).addScaledVector(R, -s * 0.7), k > 0.6 ? 0.5 : cos(f) > 0 ? 1 : 0);
  }
 }
};
// ---- healing: everybody sees what somebody does to get well ----
/** a thing at a place, its y along `y`, its z as near to `z` as it can be */
export const lay = (g, at, y, z) => {
 const Y = N.copy(y).normalize();
 T.copy(z).addScaledVector(Y, -z.dot(Y)).normalize();
 g.matrix.makeBasis(B.crossVectors(Y, T), Y, T);
 g.matrix.setPosition(at.x, at.y, at.z);
 g.matrixWorldNeedsUpdate = true;
};
const arm0 = v3(),
 arm1 = v3(),
 armD = v3(),
 mid = v3();
/** the left forearm across the chest. arm0 the hand, arm1 the elbow */
function foreArm(p, turn = 0) {
 const e = p.cam.position;
 arm0.copy(e).addScaledVector(F, 0.45).addScaledVector(R, 0.09).addScaledVector(UP, -0.2);
 arm1.copy(e).addScaledVector(F, 0.31).addScaledVector(R, -0.24).addScaledVector(UP, -0.33);
 hand(p, 0, arm0, E.copy(arm1), A.copy(UP).addScaledVector(F, 0.5 + turn), 0);
 armD.copy(arm1).sub(arm0).normalize();
}
const HEALS = {
 bandage(p, t, u) {
  foreArm(p);
  // round and round, from the wrist to the elbow
  const a = t * 6.5,
   w = smooth(0.08, 0.86, u);
  mid.copy(arm0).addScaledVector(armD, 0.1 + 0.11 * w);
  T.copy(UP).addScaledVector(armD, -UP.dot(armD)).normalize();
  B.crossVectors(armD, T);
  // with room between it and the arm for the fingers that hold it
  h0
   .copy(mid)
   .addScaledVector(T, 0.1 * cos(a))
   .addScaledVector(B, -0.1 * sin(a));
  h1.copy(h0);
  const g = tool(p, 'wrap'),
   n = max(0.05, w);
  lay(g, h0.copy(arm0).addScaledVector(armD, 0.1 + 0.055 * n), armD, UP);
  g.matrix.scale(A.set(1, n, 1));
  lay(tool(p, 'roll'), h1, armD, UP);
  // the strip comes off the roll where that is round and lies down on the arm a quarter turn behind it
  A.copy(T)
   .multiplyScalar(cos(a - 1.39))
   .addScaledVector(B, -sin(a - 1.39));
  B.copy(A).multiplyScalar(0.025).add(h1);
  line(p, A.multiplyScalar(0.046).add(mid), B, 6, armD);
  grab(p, 1, h1, elbow(E, 0.36, -0.42, -0.42).add(h1), A.copy(armD).negate(), 'roll');
 },
 medkit(p, t, u) {
  const e = p.cam.position;
  h1.copy(e).addScaledVector(F, 0.42).addScaledVector(R, -0.1).addScaledVector(UP, -0.36);
  lay(tool(p, 'box'), A.copy(h1).addScaledVector(R, 0.03).addScaledVector(UP, 0.05), UP, F);
  // it stands on the open left hand
  h0.copy(h1).addScaledVector(R, -0.01).addScaledVector(UP, 0.0275);
  grab(p, 0, h0, elbow(E, -0.4, -0.45, -0.3).add(h0), A.copy(F).addScaledVector(R, -0.6), 'box');
  // out of the box, onto the ribs, and again
  const k = 0.5 - 0.5 * cos(t * 5.2),
   s = smooth(0.1, 0.9, k);
  h0
   .copy(h1)
   .addScaledVector(R, 0.06)
   .addScaledVector(UP, 0.12 + 0.07 * sin(PI * s));
  A.copy(e).addScaledVector(F, 0.24).addScaledVector(R, 0.17).addScaledVector(UP, -0.42);
  h0.lerp(A, s);
  elbow(E, 0.4, -0.45, -0.32).add(h0);
  if (s > 0.12 && s < 0.85) {
   lay(tool(p, 'roll'), h0, R, UP);
   grab(p, 1, h0, E, A.copy(R).negate(), 'roll');
  } else hand(p, 1, h0, E, A.copy(R).negate().addScaledVector(UP, 0.4), s > 0.8 ? 1 : 0.35);
 },
 food(p, t, u) {
  const e = p.cam.position;
  h1.copy(e).addScaledVector(F, 0.36).addScaledVector(R, -0.07).addScaledVector(UP, -0.3);
  const tilt = A.copy(UP).addScaledVector(F, -0.25).normalize();
  lay(tool(p, 'tin'), h1, tilt, F);
  grab(p, 0, h1, elbow(E, -0.3, -0.5, -0.42).add(h1), tilt, 'tin');
  // three spoons
  const k = 0.5 - 0.5 * cos(u * PI * 6),
   s = smooth(0.1, 0.95, k);
  h0.copy(h1).addScaledVector(R, 0.1).addScaledVector(UP, 0.12).addScaledVector(F, -0.02);
  A.copy(e).addScaledVector(F, 0.2).addScaledVector(R, 0.13).addScaledVector(UP, -0.15);
  h0.lerp(A, s);
  A.copy(R)
   .multiplyScalar(-0.7)
   .addScaledVector(UP, lerp(-0.75, 0.1, s))
   .addScaledVector(F, -0.25 * s);
  mid.copy(A);
  grab(p, 1, h0, elbow(E, 0.4, -0.4, -0.45).add(h0), A, 'spoon');
  lay(tool(p, 'spoon'), h1.copy(h0), mid, UP);
 },
 antidote(p, t, u) {
  foreArm(p, 0.6);
  // held up against the light, into the arm, pressed
  const s = smooth(0.18, 0.42, u) * (1 - smooth(0.86, 1, u));
  mid.copy(arm0).addScaledVector(armD, 0.15).addScaledVector(UP, 0.035);
  h0.copy(p.cam.position).addScaledVector(F, 0.38).addScaledVector(R, 0.2).addScaledVector(UP, -0.12);
  A.copy(UP).multiplyScalar(0.9).addScaledVector(R, -0.35).normalize();
  h1.copy(armD).multiplyScalar(0.55).addScaledVector(UP, -0.8).normalize();
  B.copy(mid).addScaledVector(h1, -0.15);
  h0.lerp(B, s);
  A.lerp(h1, s).normalize();
  mid.copy(A);
  lay(tool(p, 'needle'), h1.copy(h0), mid, F);
  // the fist round the glass, not round the thin rod behind it
  h0.addScaledVector(mid, 0.072);
  grab(p, 1, h0, elbow(E, 0.4, -0.35, -0.35).add(h0), A.copy(mid), 'needle');
 }
};
/** the held thing goes from where it was to where it is held, and the hands stay on it */
function moved(p, g, P, Q, arm) {
 m0.compose(g.p, g.q, one);
 m1.compose(P, Q, one).multiply(m0.invert());
 for (let i = 0; i < 2; i++) {
  if (!p.dh[i].visible) continue;
  if (arm) {
   // the hand goes with the thing, the arm still comes from the shoulder
   const e = p.dh[i].matrix.elements;
   A.set(e[12], e[13], e[14]).applyMatrix4(m1);
   p.dh[i].matrix.setPosition(A.x, A.y, A.z);
  } else p.dh[i].matrix.premultiply(m1);
  p.dh[i].matrixWorldNeedsUpdate = true;
  (i ? K.hR : K.hL).applyMatrix4(m1);
 }
 g.p.copy(P);
 g.q.copy(Q);
}
const box = {p: null, q: null},
 P2 = v3(),
 Q2 = new V.Quaternion(),
 P1 = v3(),
 Q1 = new V.Quaternion();
/** the front passenger at work in the cab, every step while the button is held. at = place in the truck's own axes */
export function seatWork(p, j, done) {
 const H = state(p);
 if (!H.work || H.work.k !== j.k) H.work = {k: j.k, how: j.how, s: v3(), t: 0, on: 0, w: 0, has: false, cab: v3().set(...j.at)};
 H.work.done = done;
 H.work.on = 0.13;
}
/** the hands of whoever does that. Gives back how far they are up, 0 = nothing to do */
export function seatHands(p, d) {
 const H = state(p),
  W = H.work;
 for (const k in H.tools) if (H.tools[k]) H.tools[k].visible = false;
 if (H.line) H.line.visible = false;
 if (p.hl?.t0) {
  F.set(0, 0, -1).applyQuaternion(p.cam.quaternion).setY(0).normalize();
  R.set(-F.z, 0, F.x);
  HEALS[p.hl.k]?.(p, p.hl.t0 - p.hl.t, 1 - p.hl.t / p.hl.t0);
  return smooth(0, 0.2, p.hl.t0 - p.hl.t) * smooth(0, 0.15, p.hl.t);
 }
 if (!W?.cab) return 0;
 W.t += d;
 W.on -= d;
 W.w = clamp(W.w + (W.on > 0 ? d : -d) * 5, 0, 1);
 if (W.on <= 0 && W.w <= 0) {
  H.work = null;
  return 0;
 }
 TR.toWorld(W.cab, S);
 F.copy(S).sub(p.cam.position).setY(0).normalize();
 R.set(-F.z, 0, F.x);
 // they come up from the lap and go back there
 const w = smooth(0, 1, W.w);
 S.addScaledVector(UP, -0.5 * (1 - w)).addScaledVector(F, -0.25 * (1 - w));
 WORK[W.how](p, W.t, d);
 return w;
}
/** after the hands have their usual place. Gives back 2 both hands are busy, 1 only the left, 0 nothing */
export function poseHands(p, d) {
 const H = state(p),
  W = H.work;
 for (const k in H.tools) if (H.tools[k]) H.tools[k].visible = false;
 if (H.line) H.line.visible = false;
 H.busy = 0;
 H.bar = H.ride = H.keyL = null;
 H.arc.set(0, 0, 0);
 H.key = p.mv ? 'm' + p.mv.k : p.carry ? 'c' : '';
 if (p.gr || p.mv) return 0;
 const ahead = () => {
  F.set(-sin(p.yaw), 0, -cos(p.yaw));
  R.set(cos(p.yaw), 0, -sin(p.yaw));
 };
 ahead();
 if (W?.wi >= 0) {
  // a wheel: everything is measured from its hub
  facing(W);
  W.s.copy(S);
  W.has = true;
  F.copy(X).negate();
  R.copy(Z);
 } else if (W?.how === 'steps') {
  // a job in steps: everything is measured in the axes of the truck
  (JOBS[W.job].body?.(W.part) || TR).toWorld(A.set(...JOBS[W.job].at(W.part, W)), S);
  W.s.copy(S);
  W.has = true;
  F.set(S.x - p.x, 0, S.z - p.z).normalize();
  R.set(-F.z, 0, F.x);
 } else if (W && W.w > 0 && W.on > -0.2) {
  if (W.tr) TR.toWorld(W.tr, S);
  else spot(p, W.at, S);
  if (W.has) W.s.lerp(S, ease(18, d));
  else W.s.copy(S);
  W.has = true;
  ahead();
  S.copy(W.s);
  // no arm is longer than an arm
  A.copy(S).sub(p.cam.position);
  if (A.length() > 0.88) S.copy(p.cam.position).addScaledVector(A.normalize(), 0.88);
  // and none can work in the own belly
  A.set(S.x - p.x, 0, S.z - p.z);
  const near_ = A.length();
  if (near_ < 0.42) S.addScaledVector(near_ > 0.05 ? A.divideScalar(near_) : A.copy(F).setY(0).normalize(), 0.42 - near_);
  // the arms go to the thing, whichever way one looks

  A.set(S.x - p.cam.position.x, 0, S.z - p.cam.position.z);
  if (W.at && A.lengthSq() > 0.04) {
   F.copy(A.normalize());
   R.set(-F.z, 0, F.x);
  }
 }
 if (p.carry) {
  // the thing in the hands: what is it drawn with
  const g = p.carry.ob ? {p: p.carry.ob.p, q: p.carry.ob.q} : p.carry.hook ? null : p.hm?.[p.hk];
  if (!g) return 0;
  box.p = g.p || g.position;
  box.q = g.q || g.quaternion;
  P1.copy(box.p);
  Q1.copy(box.q);
  if (p.carry.ob) {
   H.held.o = p.carry.ob;
   // bending down is only for the picture as well
   H.held.p.copy(P1).sub(H.off);
   H.held.p.y += H.dip;
   H.held.q.copy(Q1);
  }
  const c = H.pick;
  if (p.thr > 0) {
   // back a little, then out in front, where it leaves the hand
   H.pick = null;
   const u = 1 - p.thr / SWING,
    k = smooth(0.25, 1, u);
   if (p.carry.ob) A.copy(P1).addScaledVector(F, 0.16);
   else A.copy(p.cam.position).addScaledVector(F, 0.62).addScaledVector(R, 0.12).addScaledVector(UP, -0.36);
   P1.addScaledVector(F, -0.1 * sin(PI * min(1, u * 1.6)));
   P1.lerp(A, k);
   q0.setFromAxisAngle(R, 0.5 * k);
   Q1.premultiply(q0);
   moved(p, box, P1, Q1, true);
  } else if (c) {
   // out of reach it slides the last bit towards the hands
   A.copy(c.p).sub(p.cam.position);
   const l = A.length();
   if (l > 0.98) c.p.addScaledVector(A.divideScalar(l), -(l - 0.98) * ease(14, d));
   if (c.o) c.o.toLocal(c.p, c.l);
   const u = smooth(0.13, 0.55, c.t);
   P1.lerpVectors(c.p, box.p, u);
   P1.y += 0.07 * sin(PI * u);
   // a thing looks the same from behind: it is turned the short way, while the hands get to it
   if (c.q) {
    if (!c.on) {
     c.on = true;
     if (p.carry.k === 'can' && abs(c.q.dot(box.q)) < 0.7071) c.q.multiply(q0.setFromAxisAngle(UP, PI));
    }
    Q1.copy(c.q).slerp(box.q, smooth(0.05, 0.4, c.t));
   }
   moved(p, box, P1, Q1, true);
  } else if (W?.how === 'steps' && W.w > 0 && !W.fin) {
   // (once it is finished, what is in the hands now is something else)
   const D = JOBS[W.job];
   D.carry(p, W, P1, Q1);
   moved(p, box, P1, Q1, true);
   H.key = 'job' + W.step;
   D.hold?.(p, W, P1, Q1);
   return (H.busy = 0);
  } else if (W && W.w > 0 && (W.how === 'pour' || W.how === 'fit' || W.how === 'sink')) {
   if (W.how === 'sink') {
    // up over the grille first, then down into the bay
    const bat = p.carry.k === 'battery',
     u = W.done;
    TR.toWorld(A.set(bat ? 0.35 : 0, 0, -2.35), A);
    const dx = A.x - p.cam.position.x,
     dz = A.z - p.cam.position.z,
     l = hypot(dx, dz) || 1,
     f = min(l, bat ? 0.72 : 0.8) / l,
     y = A.y;
    A.set(p.cam.position.x + dx * f, y + (bat ? 1.66 : 1.56) - 0.42 * smooth(0.45, 1, u), p.cam.position.z + dz * f);
    A.lerpVectors(P1, A, smooth(0, 0.35, u));
    q0.setFromAxisAngle(F, 0.05 * sin(W.t * 3));
   } else if (W.how === 'pour') {
    // the spout to the filler, the can tips over it
    A.copy(S)
     .addScaledVector(F, -0.27)
     .addScaledVector(UP, 0.1 + 0.012 * sin(W.t * 3));
    q0.setFromAxisAngle(R, -1.12 * W.w);
   } else if (W.wi >= 0) {
    hang(p, W);
    return (H.busy = 0);
   }
   P1.lerp(A, W.w);
   Q1.premultiply(q0);
   moved(p, box, P1, Q1, true);
   if (W.how === 'pour' && W.w > 0.4) {
    // the other hand lifts it by the bottom
    h0.set(0, -0.17, 0.02).applyQuaternion(Q1).add(P1).addScaledVector(UP, -0.09);
    hand(p, 0, h0, elbow(E, -0.35, -0.6, -0.3).add(h0), A.copy(F).addScaledVector(R, 0.5), 0.5);
   }
  }
  return (H.busy = 0);
 }
 if (p.hl && p.hl.t0) {
  HEALS[p.hl.k]?.(p, p.hl.t0 - p.hl.t, 1 - p.hl.t / p.hl.t0);
  H.key = 'heal';
  return (H.busy = 2);
 }
 if (W?.how === 'steps' && W.w > 0 && W.on > (W.fin ? 0.38 : 0)) {
  H.key = 'job' + W.step;
  JOBS[W.job].pose(p, W, d);
  return (H.busy = 2);
 }
 if (W?.cw && W.how === 'fit') {
  // nobody carries it: it is lifted from where it leans
  if (W.w > 0 && W.on > 0 && W.cw.off && (W.cw.from || W.cw.lean)) {
   W.cw.rig.pose(P1, Q1);
   box.p = P2.copy(P1);
   box.q = Q2.copy(Q1);
   H.key = 'lift';
   hang(p, W);
   return (H.busy = 2);
  }
  return 0;
 }
 if (W && WORK[W.how] && W.w > 0 && W.on > (W.fin ? 0.38 : 0)) {
  H.key = WORK[W.how](p, W.t, d) || W.how;
  return (H.busy = 2);
 }
 if (p.up > 0.12) {
  // off the ground with one hand, the gun stays low
  h0.set(p.x, 0, p.z).addScaledVector(F, 0.42).addScaledVector(R, -0.26);
  h0.y = max(ground(h0.x, h0.z) + 0.03, p.cam.position.y - 0.95);
  E.copy(p.cam.position).addScaledVector(R, -0.3).addScaledVector(UP, -0.3).addScaledVector(F, -0.1);
  A.copy(F).addScaledVector(R, 0.3);
  hand(p, 0, h0, E, A, 1);
  H.key = 'up';
  return (H.busy = 1);
 }
 const to = p.toss;
 if (to) {
  // a petrol bomb or a pipe bomb: the left hand has it, swings and lets go at the top (gear.js says when)
  const q = p.cam.quaternion;
  tossHand(to.t, h0).applyQuaternion(q).add(p.cam.position);
  E.set(-0.33, -0.4, 0.06).applyQuaternion(q).add(p.cam.position);
  const tip = track(TOSSTIP, to.t);
  A.set(0, cos(tip), -sin(tip)).applyQuaternion(q);
  hand(p, 0, h0, E, A, to.gone ? 1 : 0.42);
  if (!to.gone) {
   to.g.visible = true;
   q1.setFromUnitVectors(UP, A);
   m1.compose(h0, q1, one);
   (to.m ||= new V.Matrix4()).copy(p.dh[0].matrix).invert().multiply(m1);
  }
  H.key = 'toss';
  return (H.busy = 1);
 }
 const c = H.clip;
 if (c?.thr) {
  // out and up with it, open, then down
  const k = 1 - smooth(0.12, c.T, c.t),
   u = clamp(p.pitch, -0.6, 0.6);
  for (let i = c.thr === 2 ? 0 : 1; i < 2; i++) {
   const m = i ? 1 : -1;
   h0
    .copy(p.cam.position)
    .addScaledVector(R, m * (0.3 - 0.16 * k))
    .addScaledVector(F, 0.22 + 0.42 * k)
    .addScaledVector(UP, -0.62 + (0.44 + 0.3 * u) * k);
   E.copy(p.cam.position)
    .addScaledVector(R, m * 0.34)
    .addScaledVector(UP, -0.52);
   // the way it was held, only open
   if (c.thr === 2)
    A.copy(R)
     .multiplyScalar(-m * 0.4)
     .add(UP);
   else A.copy(F).addScaledVector(UP, 0.35);
   hand(p, i, h0, E, A, 1);
  }
  H.key = 'throw';
  return (H.busy = 2);
 }
 if (c?.leaf) {
  const k = smooth(0, c.w * 0.78, c.t) * (c.off ? 1 - 0.35 * smooth(0, 0.1, c.t - c.off) : 1);
  A.copy(p.cam.position).addScaledVector(R, -0.2).addScaledVector(F, 0.2).addScaledVector(UP, -0.52);
  B.copy(c.s);
  if (!c.flat) B.addScaledVector(c.dir, 0.045);
  h0.lerpVectors(A, B, k);
  B.copy(h0).sub(p.cam.position);
  if (B.length() > 1.02) h0.copy(p.cam.position).addScaledVector(B.normalize(), 1.02);
  elbow(E, -0.3, -0.6, -0.3).add(h0);
  if (c.flat) palm(p, 0, h0, 1);
  else {
   // open on its way there and when it lets go, closed round the lever in between. The fingers follow about 60 ms late (settle in body.js)
   const o = c.off ? 1 : 1 - smooth(c.w * 0.3, c.w * 0.7, c.t);
   // the thumb of a left hand lies to the right, from whichever side one opens it
   h0.addScaledVector(c.dir, -0.045);
   grab(p, 0, h0, E, A.copy(c.dir).multiplyScalar(c.dir.dot(R) < 0 ? -1 : 1), 'latch');
   if (o > 0.3) p.dh[0].open(o);
   H.bar = c.dir;
  }
  H.key = 'leaf';
  return (H.busy = 1);
 }
 if (c?.both) {
  const k = smooth(0, 0.09, c.t) * (1 - smooth(0.17, c.T, c.t));
  for (let i = 0; i < 2; i++) {
   h0
    .copy(p.cam.position)
    .addScaledVector(R, (i ? 1 : -1) * 0.17)
    .addScaledVector(F, 0.3 + 0.36 * k)
    .addScaledVector(UP, -0.42 + 0.22 * k);
   palm(p, i, h0, 1);
  }
  H.key = 'thrust';
  return (H.busy = 2);
 }
 if (c) {
  const k = smooth(0, 0.15, c.t) * (1 - smooth(0.22, c.T, c.t));
  A.copy(p.cam.position).addScaledVector(R, -0.2).addScaledVector(F, 0.2).addScaledVector(UP, -0.52);
  h0.copy(c.s).addScaledVector(F, c.ob ? -0.02 : -0.05);
  h0.lerpVectors(A, B.copy(h0), k);
  B.copy(h0).sub(p.cam.position);
  if (B.length() > 0.9) h0.copy(p.cam.position).addScaledVector(B.normalize(), 0.9);
  hand(
   p,
   0,
   h0,
   elbow(E, -0.3, -0.62, c.s.y < p.cam.position.y - 0.8 ? 0.2 : -0.35).add(h0),
   A.copy(UP).addScaledVector(R, 0.5),
   c.ob ? (c.t < 0.1 ? 1 : c.t < 0.17 ? 0.5 : 0) : c.t < 0.26 ? 1 : 0.5
  );
  if (c.ob && c.t > 0.15) c.ob.g.position.copy(h0);
  H.key = 'clip';
  return (H.busy = 1);
 }
 return 0;
}
// ---- one place of the hand flows into the next, seen from the eye ----
const REST = [-1, 1].map(s => {
  const z = new V.Vector3(s * 0.25, -0.8, 0.55).normalize(),
   y = new V.Vector3(0, 0.6, -0.8);
  y.addScaledVector(z, -y.dot(z)).normalize();
  const m = new V.Matrix4().makeBasis(new V.Vector3().crossVectors(y, z), y, z);
  return {p: new V.Vector3(s * 0.25, -0.6, -0.24), q: new V.Quaternion().setFromRotationMatrix(m)};
 }),
 ci = new V.Matrix4(),
 cw = new V.Matrix4(),
 tp = v3(),
 tq = new V.Quaternion(),
 ts = v3(),
 LONG = 0.2;
/** where a hand comes from and goes back to: the gun, the bat, or down at the side */
const home = (p, i, P, Q) => {
 if (!i && p.glOn) p.gunL.decompose(P, Q, ts);
 else if (!i && p.toolOn) p.toolL.decompose(P, Q, ts);
 else {
  P.copy(REST[i].p);
  Q.copy(REST[i].q);
 }
};
export function flowHands(p, d) {
 const H = state(p);
 cw.compose(p.cam.position, p.cam.quaternion, one);
 ci.copy(cw).invert();
 for (let i = 0; i < 2; i++) {
  const s = H.h[i],
   h = p.dh[i],
   on = h.visible,
   key = on ? (!i && H.keyL) || H.key : '';
  if (on) m2.multiplyMatrices(ci, h.matrix).decompose(tp, tq, ts);
  else home(p, i, tp, tq);
  // what this hand holds goes with it
  const ride = i && on && H.ride;
  if (ride) m1.copy(h.matrix).invert().multiply(ride.matrix);
  if (key !== s.key) {
   s.key = key;
   if (!s.vis) {
    home(p, i, s.p, s.q);
   }
   s.t = 0;
   s.op.copy(s.p).sub(tp);
   // round what is in the way, not through it
   s.arc.copy(H.arc).applyQuaternion(q1.copy(p.cam.quaternion).invert());
   s.oq.copy(s.q).multiply(q1.copy(tq).invert());
  }
  // from the tyre to the first nut there is no time to lose
  s.t += key.startsWith('nut') ? d * 1.7 : d;
  if (!on && (s.t >= LONG - 1e-3 || !s.vis)) {
   s.vis = false;
   h.open(0);
   continue;
  }
  const k = 1 - smooth(0, LONG, s.t);
  if (k > 0) {
   tp.addScaledVector(s.op, k).addScaledVector(s.arc, sin(PI * k));
   tq.premultiply(q0.identity().slerp(s.oq, k));
   h.matrix.compose(tp, tq, one).premultiply(cw);
   h.matrixWorldNeedsUpdate = true;
   h.visible = true;
   if (ride) {
    ride.matrix.multiplyMatrices(h.matrix, m1);
    ride.matrixWorldNeedsUpdate = true;
   }
   if (!on && !i && p.glOn && k < 0.6) h.pose(p.glPose);
   // open until it lies on the handle
   if (key === 'nut8' && k > 0.25) h.open(0.7);
  }
  // what it holds goes with it
  if (!i && p.toss?.m && !p.toss.gone) m1.multiplyMatrices(h.matrix, p.toss.m).decompose(p.toss.g.position, p.toss.g.quaternion, ts);
  // where the sleeve would end in the picture the arm goes on to the shoulder
  A.copy(K.sleeveEnd(p, i)).applyMatrix4(ci);
  if (A.z < -0.26 && abs(A.y) < -A.z * 0.82 && abs(A.x) < -A.z * 1.7) {
   A.set(i ? 0.2 : -0.2, -0.36, 0.06).applyMatrix4(cw);
   K.upperArm(p, i, A, K.sleeveEnd(p, i));
  }
  s.vis = true;
  s.p.copy(tp);
  s.q.copy(tq);
 }
}
/** a new start: nothing in motion */
export function handsReset(p) {
 const H = p.H;
 if (!H) return;
 endClip(H);
 H.work = H.pick = null;
 H.dip = H.lean = H.nod = H.turn = H.over = H.perch = 0;
 H.off.set(0, 0, 0);
 for (const s of H.h) ((s.key = ''), (s.vis = false));
 for (const k in H.tools) if (H.tools[k]) H.tools[k].visible = false;
 if (H.line) H.line.visible = false;
}
