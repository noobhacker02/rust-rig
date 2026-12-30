// A wheel of a car, put on by hand like the one of the truck: lifted from where it leans, pushed on its studs, five nuts crosswise. The car keeps count of it
// (w.nuts in cars.js), hands.js moves the hands. Here is what one sees of it, the hub, the wheel with its holes, the nuts and the stand under the
// axle, and the job for steps.js. The same in the yard and out on the road: there a new wheel costs a part.
import {V, G, sin, cos, min, max, abs, hypot, PI, clamp, ease, sign, wrap} from './core.js';
import {Kit, ground} from './world.js';
import {M, scene} from './look.js';
import {S} from './sound.js';
import {TR} from './truck.js';
import {CARS, NUTS} from './cars.js';
import {carWheel} from './carbody.js';
import {NUT} from './truckbody.js';
import {have, use} from './bag.js';
import {rumble} from './input.js';
import {job, offer} from './steps.js';
import {note} from './gear.js';
import {P} from './players.js';

const v3 = () => new V.Vector3(),
 a = v3(),
 b = v3(),
 e = new V.Euler(),
 q = new V.Quaternion(),
 m = new V.Matrix4(),
 one = v3(),
 OUT = new V.Vector3(1, 0, 0),
 /** crosswise */
 STAR = [0, 2, 4, 1, 3];

// ---- what one sees ----
/** all that belongs to a wheel somebody works at, made when it is needed for the first time */
function rigOf(w) {
 if (w.rig) return w.rig;
 const c = w.c,
  K = carWheel(c.type, w.f ? 0 : 1),
  s = sign(w.x),
  turned = s < 0 ? PI : 0,
  mesh = (geo, par) => {
   const o = new V.Mesh(geo, c.mt);
   o.castShadow = o.receiveShadow = true;
   o.rotation.y = turned;
   par.add(o);
   return o;
  },
  // h: the end of the axle. on: goes with the wheel that hangs on it, s in it turns, the nuts are in there
  h = new V.Group(),
  on = new V.Group(),
  sp = new V.Group(),
  hub = mesh(K.hub, h),
  bare = mesh(K.wheel, w.o),
  n = new V.InstancedMesh(TR.wheels[0].n.geometry, M.zinc, NUTS),
  o = {h, s: sp, n, out: new Float32Array(NUTS).fill(-1), turn: new Float32Array(NUTS), rk: 0, rv: 0, ry: 0, yv: 0, busy: 0},
  x = NUT.x + K.dx,
  /** nut j, out metres from its seat, turned by t */
  nut = (j, out, t) => {
   const i = ((j + 0.5) / NUTS) * PI * 2;
   return m.compose(a.set(x + out, cos(i) * NUT.r, sin(i) * NUT.r), q.setFromAxisAngle(OUT, t), one.setScalar(out < 0 ? 0 : 1));
  };
 hub.position.x = s * K.dx;
 sp.rotation.y = turned;
 n.frustumCulled = false;
 n.receiveShadow = true;
 sp.add(n);
 on.add(sp);
 c.g.add(h, on);
 const r = {
  o,
  h,
  on,
  hub,
  bare,
  old: null,
  Q: {
   o,
   side: s,
   n: NUTS,
   x,
   ord: STAR,
   R: K.R + 0.037,
   w: K.h * 0.9,
   at(j, out, turn, at) {
    nut(j, out, turn);
    o.out[j] = at ? -1 : out;
    o.turn[j] = turn;
    if (at) {
     sp.worldToLocal(a.copy(at));
     m.setPosition(a);
    }
    n.setMatrixAt(j, m);
    n.instanceMatrix.needsUpdate = true;
   }
  },
  /** the wheel is there, in the world: the place of the thing itself, however far round it is in its group */
  put(p, k) {
   w.o.position.copy(p);
   w.o.quaternion.copy(k).multiply(q.copy(bare.quaternion).invert());
   w.held = G.t;
  },
  /** where the hands take it from */
  pose(p, k) {
   const f = w.from || w.lean;
   p.copy(f.p);
   k.copy(f.q).multiply(bare.quaternion);
  },
  nuts() {
   for (let j = 0; j < NUTS; j++) n.setMatrixAt(j, nut(j, o.out[j], o.turn[j]));
   n.instanceMatrix.needsUpdate = true;
  },
  /** a new trip, or the car goes back on the pile: nothing of it is left */
  reset() {
   h.visible = on.visible = bare.visible = false;
   w.m3.visible = true;
   o.out.fill(-1);
   o.rk = o.rv = o.ry = o.yv = o.busy = 0;
   if (r.old) scene.remove(r.old);
   r.old = null;
  }
 };
 w.rig = r;
 r.reset();
 return r;
}
/** the stands: three legs, a screw and a saddle, one under each axle end that has no wheel yet */
const STANDS = [];
function stand(i) {
 return (STANDS[i] ??= (() => {
  const k = new Kit(),
   g = new V.Group();
  for (let i = 0; i < 3; i++) {
   const a = (i * PI * 2) / 3 + 0.5;
   k.cyl(M.yellow, cos(a) * 0.09, 0.16, sin(a) * 0.09, 0.02, 0.014, 0.34, sin(a) * -0.5, 0, cos(a) * 0.5, 8);
  }
  k.cyl(M.steel, 0, 0.3, 0, 0.026, 0.026, 0.26, 0, 0, 0, 12);
  k.rb(M.steel, 0, 0.43, 0, 0.1, 0.03, 0.11, 0.006);
  for (const s of [-1, 1]) k.rb(M.steel, 0, 0.455, s * 0.0585, 0.1, 0.05, 0.014, 0.004);
  k.done(g);
  scene.add(g);
  return g;
 })());
}
/** how many there are to be seen (for the tests) */
export const stands = () => STANDS.filter(g => g.visible).length;
/** as high as the saddle is, and so far in from the wheel it stands: past the tyre */
const SADDLE = 0.445,
 INBOARD = 0.36;
/** once per picture, after the cars and before the hands */
export function drawWheels(d) {
 let n = 0;
 for (const c of CARS)
  for (const w of c.wh) {
   const work = w.off || w.nuts < NUTS;
   if (!work && !w.rig) continue;
   // nobody near: a hub is not to be seen from there
   if (!w.rig && !P.some(p => p.on && hypot(p.x - c.p.x, p.z - c.p.z) < 45)) continue;
   const r = rigOf(w),
    {o, h, on} = r,
    s = sign(w.x),
    st = w.f ? -c.st : 0,
    lo = 1 - w.nuts / NUTS;
   o.busy = max(0, o.busy - d);
   // what was in the hands and is on now, or leaned in the yard: with its nuts, not with the spikes of the others
   r.bare.visible = w.bare;
   w.m3.visible = !w.bare;
   h.visible = work || w.bare;
   on.visible = !w.off && w.bare;
   r.hub.rotation.x = r.bare.rotation.x = o.s.rotation.x = w.a;
   h.position.set(w.x, w.y - w.L, w.z);
   h.rotation.set(0, st, 0);
   if (w.off) {
    o.rk = o.rv = o.ry = o.yv = 0;
    on.position.copy(h.position);
    on.rotation.copy(h.rotation);
    o.out.fill(-1);
    // let go on the way: it leans there again. A new one, out on the road, leans there now as well
    if (w.lean && !(abs(G.t - w.held) < 0.05)) {
     w.from = null;
     // the car has gone on since: whoever drives takes the wheel along. Where the car stops it leans beside the hub again
     const gone = hypot(c.p.x - w.lean.x, c.p.z - w.lean.z) + 1.5 * abs(wrap(c.yaw - w.lean.yaw)) > 0.3;
     if (gone && c.who[0] && abs(c.spd) > 0.5) w.o.visible = false;
     else if (gone && abs(c.spd) < 0.15) {
      c.leanAt(w);
      if (!w.o.visible) (w.o.position.copy(w.lean.p), w.o.quaternion.copy(w.lean.q));
      w.o.visible = true;
     }
     w.o.position.lerp(w.lean.p, ease(9, d));
     w.o.quaternion.slerp(w.lean.q, ease(9, d));
    }
   } else {
    for (let t = d; t > 0; t -= 0.01) {
     const h = min(t, 0.01);
     o.rv += (-260 * o.rk - 9 * o.rv) * h;
     o.yv += (-260 * o.ry - 9 * o.yv) * h;
     o.rk = clamp(o.rk + o.rv * h, -0.05, 0.05);
     o.ry = clamp(o.ry + o.yv * h, -0.05, 0.05);
    }
    // what is missing in nuts it leans and hangs low, as on the truck
    if (lo > 0) {
     w.o.rotation.z += s * (0.06 * lo ** 1.4 + o.rk * lo);
     w.o.rotation.y += o.ry * lo;
     w.o.position.y -= lo * (0.004 - 0.07 * o.rk);
     w.o.position.z -= lo * s * 0.07 * o.ry;
    }
    on.position.copy(w.o.position);
    on.rotation.copy(w.o.rotation);
    for (let k = 0; k < NUTS; k++) {
     const j = STAR[k];
     if (k < w.nuts) o.out[j] = 0;
     else if (o.out[j] === 0) o.out[j] = -1;
    }
   }
   r.nuts();
   if (w.jack > 0) {
    const g = stand(n++);
    // under the axle, whatever the ground does there
    c.toWorld(a.set(w.x - s * INBOARD, w.y - w.L - 0.05, w.z), a);
    const y = ground(a.x, a.z);
    g.visible = true;
    g.position.set(a.x, y, a.z);
    g.rotation.y = c.yaw;
    g.scale.set(1, clamp((a.y - y) / SADDLE, 0.4, 1.6), 1);
   }
  }
 for (; n < STANDS.length; n++) STANDS[n].visible = false;
}

// ---- the job ----
/** seconds: lifted and pushed on, then for all five nuts. It takes as long as the ring did that filled up here before */
const HANG = 1,
 ALL = 2;
const next = J => {
 const n = J.part.nuts;
 if (J.part.off) return Object.assign(J, {k: 'hang', T: HANG});
 // the first one has to be fetched, the last one gets the whole weight
 J.unit ??= ALL / (NUTS + 2.4);
 return Object.assign(J, {k: 'nut', n, last: n === NUTS - 1, T: J.unit * (1 + (J.first ? 0.8 : 0) + (n === NUTS - 1 ? 1.6 : 0))});
};
job('cwheel', {
 name: 'this wheel',
 body: w => w.c,
 key: w => CARS.indexOf(w.c) + '.' + w.i,
 k: 'cw',
 t: w => (w.off ? (w.lean ? 'put the wheel on' : 'fit a new wheel. Uses 1 part') : 'tighten the wheel nuts'),
 h: w => (w.off ? HANG + ALL : ALL),
 next,
 fits: J => (J.k === 'hang') === !!J.part.off,
 can: (p, w) => !p.carry && (w.off ? w.lean || have(p, 'part') > 0 : w.nuts < NUTS),
 // in front of the hub, or of the wheel that leans beside it
 near: (l, w, run) =>
  l.x * w.x > 0 && (hypot(l.x - w.x * 1.6, l.z - w.z) < (run ? 1.9 : 1.15) || (w.lean && hypot(l.x - w.x * 1.9, l.z - w.z - w.R0 - 0.3) < (run ? 1.9 : 0.9))),
 at: w => [w.x, 0.5, w.z],
 // square in front of it. For lifting a step to the side, where one gets at both
 stand: (w, J) => [w.x + sign(w.x) * 0.98, w.z + (J.k === 'hang' && !w.from ? 0.26 : 0)],
 reach: 9,
 // whoever only stands there does not keep somebody who wants to drive off
 ready: (w, p) => (p.wj?.part === w || !(w.c.who[0] && abs(w.c.gas) > 0.05)) && w.c.prop(w),
 begin(p, J) {
  const w = J.part,
   c = w.c,
   r = rigOf(w);
  c.prop(w, true);
  if (!w.off) return;
  w.held = G.t;
  if (w.lean) return;
  // out on the road: a new one. It comes from behind the back of whoever fits it, the old one stays where it rolled to
  use(p, 'part');
  if (w.o.visible && hypot(w.o.position.x - p.x, w.o.position.z - p.z) < 60) {
   r.old = w.o.clone();
   r.old.children.forEach(o => (o.visible = o.isLOD));
   scene.add(r.old);
  }
  w.bare = true;
  w.o.visible = true;
  w.fl = null;
  const f = {p: v3(), q: new V.Quaternion()},
   s = sin(p.yaw),
   k = cos(p.yaw);
  f.p.set(p.x + s * 0.5 + k * 0.4, 0, p.z + k * 0.5 - s * 0.4);
  f.p.y = ground(f.p.x, f.p.z) + w.R0 + 0.1;
  f.q.setFromEuler(e.set(0, c.yaw, 0));
  c.leanAt(w);
  w.from = f;
  r.pose(a, q);
  r.put(b.copy(a), new V.Quaternion().copy(q));
 },
 did(p, J) {
  const w = J.part,
   c = w.c;
  if (J.k === 'hang') {
   w.bare = true;
   c.hangWheel(w, p.H?.work?.eighth);
   S.thud(p.x, p.z, 1);
   S.metal(p.x, p.z, 0.5);
   rumble(p, 150, 0.75);
   p.dv += G.calm ? 0.2 : 0.55;
   return false;
  }
  J.first = false;
  if (++w.nuts >= NUTS) {
   // it stands on its own wheel again. (Not 0: the car sleeps on its stand, and stepCars wakes it when the time of the stand is up)
   w.jack = 1e-3;
   S.metal(p.x, p.z, 0.8);
   S.ratchet();
   S.thud(p.x, p.z, 0.7);
   rumble(p, 200, 1);
   p.dv -= G.calm ? 0.4 : 1.4;
   note(p, 'The wheel is on');
   return true;
  }
  S.ratchet();
  S.tone(440 + 50 * w.nuts, 320, 0.07, 0.13, 0, 'triangle', 3000);
  S.noise(0.05, 1900, 0.16, 0, 'bandpass', 700);
  rumble(p, 55, 0.55);
  p.dv -= G.calm ? 0.2 : 0.7;
  return false;
 }
});
/** what there is to do at the wheels of this car for somebody with free hands */
export function wheelAt(p, c) {
 for (const w of c.wh) {
  if (!w.off && w.nuts >= NUTS) continue;
  const o = offer(p, 'cwheel', w);
  if (o) return o;
 }
 return null;
}
