// Headlights and doors as jobs in steps (steps.js). What fitting.js does for the battery: the things one handles, what each step changes on them,
// where the eye goes, and what the hands do. All places are in the axes of the truck: x to its right, y up from the ground, z to its back.
import {V, G, sin, cos, min, max, abs, hypot, PI, clamp, lerp, smooth, ease} from './core.js';
import {TR} from './truck.js';
import {M, burst} from './look.js';
import {S} from './sound.js';
import {rumble} from './input.js';
import {job, usedUp} from './steps.js';
import {tool, hand, headAt, inFist} from './hands.js';
import {lampMesh} from './players.js';
import {note, save} from './gear.js';
import {have, use} from './bag.js';
import {v3, mix, add, at, way, Cable, group, elbow, pinch, spark, click, HERE, DRAW} from './fitting.js';

const nr = part => (part.at(-1) === 'L' ? 0 : 1),
 left = part => (nr(part) ? 'right' : 'left'),
 /** the elbows of somebody whose eye is at e and looks at l: beside and below, left and right */
 beside = (e, l, out = 0.44, down = 0.58, back = 0.02) => {
  const x = l[0] - e[0],
   z = l[2] - e[2],
   n = hypot(x, z) || 1;
  return [-1, 1].map(s => [e[0] - (z * s * out + x * back) / n, e[1] - down, e[2] + (x * s * out - z * back) / n]);
 };
/** the flat hand pushes at q, along dir. The arm comes from where it comes from: the wrist bends until the hand lies nearly flat on it */
const LIFT = 0.42,
 toHand = new V.Matrix4();
function press(p, i, q, dir, open = 1) {
 const E = elbow(p, i, v3()),
  h = at(q, v3()),
  D = way(dir, v3()).normalize(),
  n = v3().copy(E).sub(h),
  l = n.length(),
  up = -n.normalize().dot(D);
 if (up > sin(LIFT)) n.addScaledVector(D, up).normalize().multiplyScalar(cos(LIFT)).addScaledVector(D, -sin(LIFT));
 hand(
  p,
  i,
  h,
  v3().copy(h).addScaledVector(n, l),
  v3()
   .copy(n)
   .cross(D.multiplyScalar(i ? -1 : 1)),
  open
 );
 p.dh[i].elbow(E.applyMatrix4(toHand.copy(p.dh[i].matrix).invert()));
}

// ---- a headlight: the plug of the truck into its back, up into the bowl, a turn, and a slap: then it burns ----
const LAMP = ['lampL', 'lampR'],
 /** so much bigger than on the shelf, then its rim fits the chrome ring */
 BIG = 1.1,
 LX = 0.72,
 BOWL = [1.36, -3.095],
 /** pushed in but not turned yet it stands out so far, and so far it has to be turned */
 LOOSE = 0.014,
 TWIST = 0.55,
 RIM = 0.196,
 /** which way its glass looks, turned about the x of the truck: 0 up, a quarter back is out in front. In the bowl, while the plug goes in, on its cable */
 IN = -PI / 2,
 OVER = -2.45,
 LIES = -2.12,
 /** where it is held for the plug, and where it lies when somebody lets go of it: on the end of the bumper, against the mudguard */
 HELD = [1.17, -3.45],
 DOWN = [1.03, -3.47],
 HOLE = [1.36, -2.91],
 lamps = [null, null],
 axis = th => [0, cos(th), sin(th)],
 along = (q, th, l) => [q[0], q[1] + cos(th) * l, q[2] + sin(th) * l];
function makeLamp(i) {
 const o = {i, x: i ? LX : -LX, p: [0, 0, 0], th: IN, sp: 0, fly: null, was: -9},
  one = glass => {
   const g = new V.Group(),
    m = lampMesh({held: 1});
   m.scale.setScalar(BIG);
   g.add(m);
   if (!glass)
    m.traverse(q => {
     if (q.material?.transparent) q.visible = false;
    });
   TR.shape.add(g);
   return g;
  };
 o.g = one(true);
 o.old = one(false);
 // its front at the origin, y goes into the lamp
 o.plug = group(TR.shape, k => {
  k.cyl(M.rubber, 0, -0.026, 0, 0.0195, 0.0165, 0.052, 0, 0, 0, 14);
  k.cyl(M.yellow, 0, -0.007, 0, 0.0208, 0.0208, 0.011, 0, 0, 0, 14);
  k.cyl(M.rubber, 0, -0.06, 0, 0.0105, 0.0085, 0.024, 0, 0, 0, 10);
  for (const s of [-1, 1]) k.cyl(M.brass, s * 0.008, 0.008, 0, 0.0035, 0.0035, 0.018, 0, 0, 0, 8);
 });
 o.free = {p: hangs(o), th: PI};
 o.w = new Cable(M.rubber, 0.0085, 18);
 TR.shape.add(o.w.m);
 return (lamps[i] = o);
}
/** the plug before anybody has touched it: out over the edge of the bowl */
const hangs = o => [o.x + 0.05, 1.05, -3.235],
 /** the socket in the back of the lamp */
 back = o => along(o.p, o.th, -0.21 * BIG),
 set = (g, q, th, sp) => {
  g.position.set(...q);
  g.rotation.set(th, sp, 0);
 };
/** everything of this lamp is drawn where it is now */
function putLamp(o) {
 set(o.g, o.p, o.th, o.sp);
 const f = o.free || {p: back(o), th: o.th},
  end = along(f.p, f.th, -0.07),
  a = [o.x, ...HOLE],
  l = hypot(end[0] - a[0], end[1] - a[1], end[2] - a[2]);
 set(o.plug, f.p, f.th, 0);
 o.w.set(
  a,
  [0, 0, -min(0.32, 0.6 * l)],
  end,
  axis(f.th).map(n => -n * min(0.18, 0.5 * l))
 );
}
DRAW.push((d, near_) => {
 LAMP.forEach((part, i) => {
  const gone = TR.gone[part],
   n = TR.fit[part] || 0;
  let o = lamps[i];
  if (!(near_ && (gone || n || TR.parts[part] <= 0 || o?.fly))) {
   if (o) o.g.visible = o.old.visible = o.plug.visible = o.w.m.visible = false;
   return;
  }
  o ||= makeLamp(i);
  // how many steps of the new one are done. Below 0: the old one is still in there
  const k = gone ? n : TR.parts[part] <= 0 || n ? n - 1 : 9;
  o.g.visible = k > 0 && k < 9;
  o.plug.visible = o.w.m.visible = k >= 0 && k < 9;
  if (k <= 0) o.free ||= {p: hangs(o), th: PI};
  else o.free = null;
  // let go of, it falls back there
  const e = o.was === k ? ease(k === 1 ? 9 : 14, d) : o.was < 0 || o.was > 8 ? 1 : 0;
  o.was = k;
  if (k === 0) {
   o.free.p = mix(o.free.p, hangs(o), e);
   o.free.th = lerp(o.free.th, PI, e);
  } else if (k > 0 && k < 9) {
   const [q, th, sp] = k === 1 ? [[o.x, ...DOWN], LIES, 0.2] : [[o.x, BOWL[0], BOWL[1] - (k === 2 ? LOOSE : 0)], IN, k === 2 ? TWIST : 0];
   o.p = mix(o.p, q, e);
   o.th = lerp(o.th, th, e);
   o.sp = lerp(o.sp, sp, e);
  }
  if (k < 9) putLamp(o);
  // the old one, thrown away
  const f = o.fly;
  o.old.visible = k < 0 || !!f;
  if (!f) set(o.old, [o.x, ...BOWL], IN, 0);
  else {
   f.t += d;
   if (f.p[1] > 0.14 || f.v[1] > 0) {
    f.v[1] -= 9.8 * d;
    f.p = f.p.map((x, j) => x + f.v[j] * d);
    f.th -= 5 * d;
    if (f.p[1] <= 0.14) {
     S.metal(o.old.matrixWorld.elements[12], o.old.matrixWorld.elements[14], 0.3);
     f.p[1] = 0.14;
    }
   }
   set(o.old, f.p, f.th, 0);
   if (f.t > 6) o.fly = null;
  }
 });
});
/** hand i on the rim, w round it: 0 on the left of whoever stands in front of it, a quarter on top */
function rimHand(p, i, o, w, open = 0.2) {
 const [, c, s] = axis(o.th),
  q = [o.p[0] + cos(w) * RIM, o.p[1] - s * sin(w) * RIM, o.p[2] + c * sin(w) * RIM];
 hand(p, i, at(q, v3()), elbow(p, i, v3()), way([-cos(w), s * sin(w), -c * sin(w)], v3()), open);
}
/** the palm on the front of the rim */
const palmOn = (p, i, o, w, off = 0) => press(p, i, [o.p[0] + cos(w) * RIM, o.p[1] + sin(w) * RIM, o.p[2] - 0.045 - off], [0, 0, 1]);
/** the right hand takes the plug that hangs there and brings it to the back of the lamp, u 0 to 1 */
function plugIn(p, o, u) {
 const k = smooth(0.4, 0.8, u),
  q = mix(hangs(o), along(back(o), o.th, -0.075 * (1 - smooth(0.8, 1, u))), k);
 q[1] += 0.05 * sin(PI * k);
 o.free = {p: q, th: lerp(PI, o.th + PI * 2, k)};
 pinch(
  p,
  1,
  along(q, o.free.th, -0.026),
  axis(o.free.th).map(n => -n),
  u < 0.3 ? 0.5 : 0
 );
}
const lampEye = part => {
  const x = nr(part) ? LX : -LX;
  return [
   [x + 0.03, 1.74, -3.86],
   [x, 1.27, -3.2]
  ];
 },
 lampArms = part => beside(...lampEye(part), 0.4, 0.6, -0.06),
 fitted = (p, part) => {
  const i = nr(part),
   live = !TR.noB && TR.batt > 5;
  TR.fix(part, 100, 1);
  TR.lit[i] = live ? 0 : 9;
  S.slap(p.x, p.z);
  if (live) S.tone(96, 100, 0.8, 0.1, 0, 'triangle', 500, 0.04);
  rumble(p, live ? 110 : 60, 0.6);
  p.dv += G.calm ? 0.1 : 0.35;
  note(p, live ? 'The headlight burns' : 'The headlight is in');
  save();
 },
 NEWLAMP = [
  {
   k: 'plug',
   T: 0.6,
   did(p) {
    usedUp(p);
    S.plug(p.x, p.z);
    rumble(p, 40, 0.35);
   }
  },
  {
   k: 'push',
   T: 0.55,
   did(p) {
    S.lampin(p.x, p.z);
    rumble(p, 80, 0.5);
    p.dv += G.calm ? 0.1 : 0.3;
   }
  },
  {
   k: 'turn',
   T: 0.5,
   mid: [[0.2, p => S.scrub(p.x, p.z)]],
   did(p) {
    click(0.8);
    S.metal(p.x, p.z, 0.1);
    rumble(p, 50, 0.4);
   }
  },
  {k: 'burn', T: 0.35, did: (p, J) => fitted(p, J.part)}
 ],
 OLDLAMP = [
  {
   k: 'out',
   T: 0.4,
   mid: [
    [
     0.34,
     (p, J) => {
      // what was left of its glass falls out
      const o = lamps[nr(J.part)],
       q = at([nr(J.part) ? LX : -LX, 1.3, -3.16], v3());
      TR.parts[J.part] = 0;
      if (o) o.was = -1;
      burst(9, q.x, q.y, q.z, 1.1, {r: 0.7, gn: 0.78, b: 0.8, s: 0.014, g: -9, l: 0.6, a: 0.9, gr: 0});
      S.glass(p.x, p.z);
     }
    ]
   ],
   did(p, J) {
    use(p, 'scrap');
    const o = lamps[nr(J.part)];
    if (o) o.fly = {t: 0, p: o.old.position.toArray(), v: [o.i ? 1.5 : -1.5, 1.1, -1.3], th: o.old.rotation.x};
    S.metal(p.x, p.z, 0.15);
    rumble(p, 60, 0.4);
   }
  },
  ...NEWLAMP
 ];
job('lamp', {
 name: 'this headlight',
 k: part => (TR.gone[part] ? 'fl' + nr(part) : 'sc' + part),
 t: part => (TR.gone[part] ? (TR.fit[part] ? 'finish' : 'fit') : 'repair') + ' the ' + left(part) + ' headlight',
 steps: part => (TR.gone[part] ? NEWLAMP : OLDLAMP),
 can: (p, part) =>
  TR.gone[part] ? (TR.fit[part] ? !p.carry : p.carry?.k === 'lamp') : !p.carry && TR.parts[part] <= 10 && (TR.fit[part] > 0 || have(p, 'scrap') > 0),
 near(l, part, run) {
  const s = nr(part) ? 1 : -1;
  return l.z < -1.9 && l.z > -5.2 && abs(l.x) < 2.2 && (run || (abs(l.x - s * 0.8) < 1.3 && (l.x * s >= 0 || !TR.gone[LAMP[1 - nr(part)]])));
 },
 at: part => [nr(part) ? LX : -LX, 1.36, -3.05],
 stand: part => [nr(part) ? 0.76 : -0.76, -4.12],
 eye: lampEye,
 carry(p, W, A, Q) {
  const o = lamps[nr(W.part)] || makeLamp(nr(W.part)),
   u = W.u,
   k = smooth(0, 0.42, u),
   w = smooth(0, 1, W.w),
   l = TR.toLocal(A, v3());
  W.el = lampArms(W.part);
  if (!W.was?.q || !u) W.was = {p: [l.x, l.y, l.z], q: Q.clone().premultiply(TR.qi)};
  // down in front of the bowl, turned over: one sees its back
  o.p = mix(W.was.p, [o.x, ...HELD], k);
  o.th = lerp(-0.62, OVER, k);
  A.lerp(at(o.p, l), w);
  Q.slerp(
   W.was.q
    .clone()
    .slerp(new V.Quaternion().setFromEuler(new V.Euler(OVER, 0, 0)), k)
    .premultiply(TR.q),
   w
  );
  p.hm.lamp?.scale.setScalar(lerp(1, BIG, k));
 },
 hold(p, W) {
  const o = lamps[nr(W.part)];
  rimHand(p, 0, o, 0);
  if (W.u > 0) plugIn(p, o, W.u);
  else {
   rimHand(p, 1, o, PI);
   p.H.key = 'jobhold';
  }
  putLamp(o);
 },
 pose(p, W) {
  const o = lamps[nr(W.part)] || makeLamp(nr(W.part)),
   u = W.u,
   R0 = PI - 0.25,
   L0 = -0.25;
  W.el = lampArms(W.part);
  W.was ||= {p: o.p, th: o.th, sp: o.sp};
  if (W.fin) {
   // still there with the palm for a moment
   palmOn(p, 1, {p: [o.x, ...BOWL]}, PI - 0.8, 0.03);
   palmOn(p, 0, {p: [o.x, ...BOWL]}, L0 + TWIST, 0.02);
   return;
  }
  if (W.step === 'out') {
   // a turn, it gives way, out with it, and away
   const q = [o.x, ...BOWL],
    k = smooth(0.5, 1, u),
    sp = TWIST * smooth(0.2, 0.5, u);
   q[2] -= 0.27 * k;
   q[1] -= 0.06 * k;
   q[0] += (o.i ? 0.05 : -0.05) * k;
   if (TR.parts[W.part] <= 0) set(o.old, q, IN + 0.3 * k, sp);
   for (const i of [0, 1]) rimHand(p, i, {p: add(q, 0, 0, -0.012), th: IN + 0.3 * k}, (i ? PI : 0) - sp * 0.6);
  } else if (W.step === 'plug') {
   // (nobody carries it: it was mended with scrap and comes up out of the bag)
   const k = smooth(0, 0.42, u);
   o.g.visible = true;
   o.p = mix([o.x + 0.2, 0.82, -3.9], [o.x, ...HELD], k);
   o.th = lerp(-1, OVER, k);
   rimHand(p, 0, o, 0);
   plugIn(p, o, u);
  } else if (W.step === 'push') {
   const k = smooth(0.13, 0.6, u),
    q = smooth(0.64, 1, u) ** 1.6;
   o.p = mix(W.was.p, [o.x, BOWL[0], BOWL[1] - 0.13], k);
   o.p[2] += (0.13 - LOOSE) * q;
   o.th = lerp(W.was.th, IN, k);
   o.sp = lerp(W.was.sp, TWIST, k);
   if (u < 0.62) for (const i of [0, 1]) rimHand(p, i, o, i ? PI : 0);
   else {
    palmOn(p, 0, o, L0);
    palmOn(p, 1, o, R0);
    p.H.key = 'jobpush2';
   }
  } else if (W.step === 'turn') {
   const k = smooth(0.16, 0.94, u);
   o.p = [o.x, BOWL[0], BOWL[1] - LOOSE * (1 - k)];
   o.th = IN;
   o.sp = TWIST * (1 - k);
   palmOn(p, 0, o, L0 + TWIST * k);
   palmOn(p, 1, o, R0 + TWIST * k);
   p.H.key = 'jobpush2';
  } else {
   // the left one stays on it, the right one comes with a slap
   const k = u < 0.55 ? smooth(0, 0.55, u) : 1 - ((u - 0.55) / 0.45) ** 2;
   o.p = [o.x, ...BOWL];
   o.th = IN;
   o.sp = 0;
   palmOn(p, 0, o, L0 + TWIST);
   p.H.keyL = 'jobpush2';
   palmOn(p, 1, o, PI - 0.8, 0.17 * k);
  }
  putLamp(o);
 }
});

// ---- a door: on its upper hinge, on the lower one, a blow on each pin, and shut ----
const DOORS = ['doorL', 'doorR'],
 /** so far it stands open while it is hung, and so far it hangs down at the back on the upper hinge alone */
 AJAR = 0.62,
 SAG = 0.1,
 /** the top of its two eyes, and how far they are from the hinge line to the outside */
 EYES = [
  [0.023, 1.55],
  [0.0145, 1.16]
 ],
 /** a pin stands out so far before the blow */
 PROUD = 0.05,
 pins = [null, null],
 hung = n => (n > 1 ? [AJAR, 0, 0] : [AJAR, SAG, 0.022]),
 dq = new V.Quaternion(),
 dv = v3();
function makePins(i) {
 const g = new V.Group(),
  s = i ? 1 : -1,
  o = {g, in: [0, 0], y: [PROUD, PROUD], pin: []};
 for (const [x, y] of EYES) {
  const q = group(g, k => {
   k.cyl(M.steel, 0, -0.085, 0, 0.009, 0.009, 0.17, 0, 0, 0, 10);
   k.cyl(M.zinc, 0, 0.005, 0, 0.0165, 0.0165, 0.012, 0, 0, 0, 14);
   k.cyl(M.zinc, 0, 0.0125, 0, 0.0125, 0.0165, 0.004, 0, 0, 0, 14);
  });
  q.position.set(s * x, y, 0);
  o.pin.push(q);
 }
 TR.shape.add(g);
 return (pins[i] = o);
}
/** a place on the door in the axes of the truck: x outwards from the hinge, y up, z to its back edge */
const onDoor = (i, h, x, y, z) => {
 const p = TR.doorPlace(i, h, dv, dq),
  q = v3()
   .set((i ? 1 : -1) * x, y, z)
   .applyQuaternion(dq)
   .add(p);
 return [q.x, q.y, q.z];
};
/** the pins go with it */
function putPins(i, h) {
 const o = pins[i] || makePins(i);
 o.g.visible = true;
 TR.doorPlace(i, h, o.g.position, o.g.quaternion);
 o.pin.forEach((q, j) => (q.position.y = EYES[j][1] + o.y[j]));
}
DRAW.push((d, near_) => {
 DOORS.forEach((part, i) => {
  const n = TR.fit[part] || 0,
   o = pins[i];
  if (!n || !near_) {
   if (o) o.g.visible = false;
   if (o && !n) o.y[0] = o.y[1] = PROUD;
   return;
  }
  const h = TR.hung[i] || hung(n),
   to = hung(n),
   e = ease(14, d);
  TR.hangDoor(
   i,
   to.map((x, j) => lerp(h[j] || 0, x, e))
  );
  const q = o || makePins(i);
  for (const j of [0, 1]) q.y[j] = n > j + 2 ? 0 : PROUD;
  putPins(i, TR.hung[i]);
 });
});
/** the two hands that hold it: one on the sill of its window, the one on the side of the hinges on the post, and as soon as the door is up there flat on it
 * between the two hinges, or its arm is in front of them. on: a place of the door in the axes of the truck */
function holdDoor(p, i, on, high, only) {
 for (const j of only || [0, 1]) {
  if (i === j && !high) {
   const q = on(0.052, 1.335, 0.2),
    r = on(0, 1.335, 0.2);
   press(p, j, q, [r[0] - q[0], r[1] - q[1], r[2] - q[2]]);
   continue;
  }
  const q = i === j ? on(-0.004, 1.84, 0.225) : on(0.012, 1.632, FAR),
   r = i === j ? on(-0.004, 1.94, 0.262) : on(0.012, 1.632, FAR - 0.1);
  hand(p, j, at(q, v3()), elbow(p, j, v3()), way([r[0] - q[0], r[1] - q[1], r[2] - q[2]], v3()), i === j ? 0.3 : 0);
 }
 const k = high ? 'jobpost' : 'jobflat';
 p.H.keyL = i ? 'jobsill' : k;
 if (!only) p.H.key = i ? k : 'jobsill';
}
/** how far from the hinges the second hand is, and the palms that push it shut */
const FAR = 0.78,
 PALM = [0.5, 0.98],
 doorEye = (part, W) => {
  const s = nr(part) ? 1 : -1,
   k = W.step === 'shut' ? smooth(0, 0.4, W.u) : 0,
   c = W.step === 'up' ? 1 - smooth(0.45, 0.95, W.u) : 0;
  return [
   [s * (1.8 + 0.16 * c + 0.12 * k), 1.78 - 0.04 * k, -1.54 + 0.62 * k],
   [s * 1.12, 1.4 - 0.02 * k, -0.94 + 0.42 * k]
  ];
 },
 doorArms = (part, W, flat) => {
  const E = doorEye(part, W),
   a = beside(...E, 0.46, 0.56, 0),
   i = nr(part);
  // that one comes in from the side, at the height of the gap between the hinges
  if (flat) a[i] = beside(...E, 0.46, 0.47, -0.1)[i];
  return a;
 };
/** the wrench comes down on pin j. u 0 to 1: at HIT it is on it, and drives it in from there */
const HIT = 0.86;
function blow(p, i, h, j, u, from, away = 0) {
 const s = i ? 1 : -1,
  top = n => onDoor(i, h, EYES[n][0], EYES[n][1] + (n === j ? pins[i].y[j] : PROUD) + 0.014, 0),
  P0 = mix(top(from), top(j), smooth(0, 0.5, u)),
  k = u < 0.5 ? smooth(0, 0.5, u) : 1 - min(1, (u - 0.5) / (HIT - 0.5)) ** 2,
  // from the pin towards whoever stands there, and to their right. The wrench lies across the picture, the arm comes from below
  n = [s * 0.74, 0, -0.67],
  r = [-0.67, 0, -s * 0.74],
  m = [n[0] * 0.55 + r[0] * 0.83, 0, n[2] * 0.55 + r[2] * 0.83],
  a = 0.82 * k,
  F = add(P0, m[0] * 0.285 + n[0] * 0.03 * k, 0.04 + 0.04 * k, m[2] * 0.285 + n[2] * 0.03 * k),
  H = add(F, -m[0] * cos(a) * 0.285, sin(a) * 0.285, -m[2] * cos(a) * 0.285),
  el = way([n[0] * 0.13 + r[0] * 0.04, -0.4, n[2] * 0.13 + r[2] * 0.04], v3());
 H[1] -= 0.5 * away;
 headAt(p, 1, at(H, v3()), el, way([-m[0] * cos(a), sin(a), -m[2] * cos(a)], v3()), 0.33);
 inFist(p, 1, tool(p, 'wrench'));
}
const HANG = [
 {
  k: 'up',
  T: 1.1,
  did(p, J) {
   usedUp(p);
   TR.hung[nr(J.part)] = hung(1);
   S.hinge(p.x, p.z, 1);
   rumble(p, 140, 0.8);
   p.dv += G.calm ? 0.15 : 0.5;
  }
 },
 {
  k: 'low',
  T: 0.4,
  did(p, J) {
   TR.hung[nr(J.part)] = hung(2);
   S.hinge(p.x, p.z, 0.75);
   rumble(p, 90, 0.6);
   p.dv += G.calm ? 0.1 : 0.3;
  }
 },
 ...[0, 1].map(j => ({
  k: 'pin' + j,
  T: 0.4,
  did(p, J) {
   const i = nr(J.part);
   S.pin(p.x, p.z, 1 - 0.12 * j);
   spark(onDoor(i, hung(2), EYES[j][0] + 0.01, EYES[j][1] + 0.02, 0), 4);
   rumble(p, 60, 0.7);
   p.dv += G.calm ? 0.1 : 0.35;
  }
 })),
 {
  k: 'shut',
  T: 0.7,
  mid: [[0.36, p => S.creak(p.x, p.z)]],
  did(p, J) {
   const i = nr(J.part);
   TR.fix(J.part, 100, 1);
   // it is shut, and stays shut
   TR.doorA[i] = TR.door[i] = 0;
   if (TR.hinges?.[i]) Object.assign(TR.hinges[i], {v: 0, latch: true});
   S.slam(p.x, p.z);
   G.shake = max(G.shake, 0.08);
   rumble(p, 120, 0.8);
   note(p, 'The door is on');
   save();
  }
 }
];
job('door', {
 name: 'this door',
 k: part => 'fd' + nr(part),
 t: part => (TR.fit[part] ? 'finish hanging the ' + left(part) + ' door' : 'hang the ' + left(part) + ' door on its hinges'),
 steps: () => HANG,
 can: (p, part) => TR.gone[part] && (TR.fit[part] ? !p.carry : p.carry?.k === 'door'),
 near(l, part) {
  const x = l.x * (nr(part) ? 1 : -1);
  return x > 0.9 && x < 3 && l.z > -1.9 && l.z < 1.6;
 },
 at: part => [nr(part) ? 1.12 : -1.12, 1.4, -0.94],
 stand: part => [nr(part) ? 2.04 : -2.04, -1.6],
 eye: doorEye,
 carry(p, W, A, Q) {
  const i = nr(W.part),
   u = W.u,
   w = smooth(0, 1, W.w),
   l = TR.toLocal(A, v3()),
   mid = p.hm[p.hk].mid;
  W.el = doorArms(W.part, W, u > 0.45);
  if (!W.was?.q || !u) {
   W.was = {p: l.clone(), q: Q.clone().premultiply(TR.qi)};
   // (with three or four players there are two doors about, and either will do: it becomes one of this side)
   p.carry.sd = i;
  }
  // up with the whole back, over the hinges, a little search, and down on the upper one
  const far = 1 - smooth(0.46, 0.72, u),
   dn = smooth(0.78, 1, u) ** 2,
   seek = smooth(0.5, 0.62, u) * (1 - smooth(0.7, 0.8, u)),
   h = [AJAR + 0.08 * far, SAG * (0.4 + 0.6 * dn), lerp(0.095, 0.022, dn) + 0.008 * seek * sin(W.t * 23), 0.13 * far + 0.01 * seek * sin(W.t * 17), 0.05 * far],
   P1 = TR.doorPlace(i, h, v3(), dq),
   k = smooth(0, 0.5, u);
  P1.add(v3().copy(mid).applyQuaternion(dq));
  l.copy(W.was.p).lerp(P1, k);
  l.y -= 0.03 * sin(PI * clamp(u / 0.2, 0, 1));
  A.lerp(TR.toWorld(l, v3()), w);
  Q.slerp(W.was.q.clone().slerp(dq, k).premultiply(TR.q), w);
 },
 hold(p, W, A, Q) {
  const i = nr(W.part),
   s = i ? 1 : -1,
   mid = p.hm[p.hk].mid;
  holdDoor(
   p,
   i,
   (x, y, z) => {
    const q = TR.toLocal(
     v3()
      .set(s * x - mid.x, y - mid.y, z - mid.z)
      .applyQuaternion(Q)
      .add(A),
     dv
    );
    return [q.x, q.y, q.z];
   },
   W.u < 0.45
  );
  const o = pins[i] || makePins(i);
  o.y[0] = o.y[1] = PROUD;
  o.g.visible = true;
  o.g.quaternion.copy(Q).premultiply(TR.qi);
  o.g.position.copy(TR.toLocal(v3().copy(mid).negate().applyQuaternion(Q).add(A), v3()));
  o.pin.forEach((q, j) => (q.position.y = EYES[j][1] + PROUD));
 },
 pose(p, W) {
  const i = nr(W.part),
   u = W.u,
   step = W.step;
  W.el = doorArms(W.part, W, step !== 'shut');
  if (W.fin) {
   for (const j of [0, 1]) press(p, j, [(i ? 1 : -1) * 1.15, 1.38, -1.08 + PALM[i === j ? 0 : 1]], [i ? -1 : 1, 0, 0]);
   return;
  }
  if (step === 'low') {
   // the back of it up again, and the lower eye finds its place
   const k = smooth(0.2, 0.68, u),
    dn = smooth(0.7, 1, u) ** 2,
    h = [AJAR, SAG * (1 - k) - 0.012 * k * (1 - dn), lerp(0.022, 0.034, k) * (1 - dn)];
   TR.hangDoor(i, h);
   putPins(i, h);
   holdDoor(p, i, (x, y, z) => onDoor(i, h, x, y, z), 0);
  } else if (step === 'pin0' || step === 'pin1') {
   const j = step === 'pin1' ? 1 : 0,
    // it trembles with the blow before
    h = [AJAR + (j ? 0.012 * sin(u * 30) * (1 - smooth(0, 0.5, u)) : 0), 0, 0];
   TR.hangDoor(i, h);
   (pins[i] || makePins(i)).y[j] = PROUD * (1 - clamp((u - HIT) / (1 - HIT), 0, 1));
   putPins(i, h);
   holdDoor(p, i, (x, y, z) => onDoor(i, h, x, y, z), 0, [0]);
   blow(p, i, h, j, u, 0);
  } else if (step === 'shut') {
   const k = smooth(0.34, 1, u) ** 1.5,
    h = [AJAR * (1 - k), 0, 0];
   TR.hangDoor(i, h);
   putPins(i, h);
   // the wrench goes away, then both palms on it, and after it
   const w = smooth(0, 0.16, u);
   p.H.keyL = 'jobpalm';
   p.H.key = u < 0.16 ? 'jobpin1' : 'jobpalm';
   if (u < 0.16) blow(p, i, h, 1, 1, 0, w * w);
   for (const j of u < 0.16 ? [0] : [0, 1]) {
    if (i && u < 0.16) {
     // off the sill, up and out, not through it
     const q = onDoor(i, h, 0.012 + 0.09 * w, 1.632 + 0.07 * w, FAR),
      r = onDoor(i, h, 0.012 + 0.09 * w, 1.632 + 0.07 * w, FAR - 0.1);
     hand(p, 0, at(q, v3()), elbow(p, 0, v3()), way([r[0] - q[0], r[1] - q[1], r[2] - q[2]], v3()), w);
     p.H.keyL = 'jobsill';
     continue;
    }
    const z = PALM[i === j ? 0 : 1],
     q = onDoor(i, h, 0.062, 1.38, z),
     r = onDoor(i, h, 0, 1.38, z);
    press(p, j, q, [r[0] - q[0], 0, r[2] - q[2]]);
   }
  }
 }
});
HERE.push(...LAMP.map(k => ['lamp', k]), ...DOORS.map(k => ['door', k]));
