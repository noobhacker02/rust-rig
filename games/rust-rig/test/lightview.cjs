// The light, measured: always the same pictures (same luck, place, time, pose) and numbers for each of them.
//   node test/lightview.cjs                    all of them (about two minutes), pictures in test/out/light-*.jpg
//   node test/lightview.cjs 1/3                the first third, when one command must stay short
//   node test/lightview.cjs forest-torch menu  only these; walk = out of a lit house into the night, the eyes second by second,
//                                              fright = the lamps of the truck go out in the wood
//   GAME=old.html TAG=old node ...             another build that lies in test/out, pictures light-old-*.jpg
//   Q=0 (Low) Q=1 (Medium) Q=2 (High, the usual)
// What is lit is not guessed: every picture is drawn a second time with all lamps off, the difference is the lit part.
const L = require('./lib.cjs'),
 fs = require('fs');
const TAG = process.env.TAG ? process.env.TAG + '-' : '',
 QL = +(process.env.Q ?? 2),
 W = 640,
 H = 360;
/** everything below runs in the page */
const inPage = ([W, H, QL]) => {
 const {G, P, M, TR, V, RA} = rig,
  $ = i => document.getElementById(i),
  gl = $('gl'),
  cv = document.createElement('canvas'),
  cx = cv.getContext('2d', {willReadFrequently: true});
 cv.width = W;
 cv.height = H;
 let T = 1000,
  keep = new Set();
 rig.GPU.soft = false;
 rig.OPT.intro = 0;
 const none = () => P.map(() => rig.none());
 const quiet = () => {
  G.spawnT = G.raidT = 9999;
  if (G.hunt) G.hunt.t = 9999;
  if (G.chase) G.chase.t = 9999;
  for (const m of M)
   if (!keep.has(m) && m.s !== 'off') {
    m.b?.show?.(false);
    if (m.b) m.b.by = null;
    m.b = null;
    m.s = 'off';
   }
  G.msgT = 0;
 };
 const step = (n, f) => {
  for (let i = 0; i < n; i++) {
   quiet();
   f?.(i);
   rig.tick(1 / 60, none());
   f?.(i);
   rig.pose((T += 1000 / 60), 1 / 60);
  }
 };
 const draw = n => {
  for (let i = 0; i < n; i++) rig.render((T += 1000 / 60), 1 / 60);
 };
 /** a fresh trip: n players, area st, the truck at s, weather w that has already come */
 const at = (n, st, s, w, lights = false) => {
  keep = new Set();
  rig.join(Array.from({length: n}, (_, i) => 'p' + i));
  rig.start(st);
  rig.setWeather(w);
  rig.clearRaiders();
  rig.resetTruck(s, {keep: true});
  for (const c of [...rig.CARS]) c.p && Math.hypot(c.p.x - TR.p.x, c.p.z - TR.p.z) < 14 && ((c.p.x += 60), (c.x = c.p.x));
  G.t = 60;
  TR.fuel = 60;
  TR.batt = 100;
  TR.lights = lights;
  TR.on = lights;
  for (let k = 0; k < 40; k++) rig.mood(s, (T += 100), 0.5);
  $('menu').hidden = $('hud').hidden = $('obj').hidden = true;
 };
 /** everybody sits in the truck: two in front, two on the back */
 const ride = () =>
  P.forEach((q, i) => q.on && Object.assign(q, {mode: 'seat', seat: i, hp: 100, car: null, menu: null, carry: null, dr: null, gr: null, look: 0, pitch: 0}));
 /** player i on foot at x, z looking at a point */
 const stand = (i, x, z, to, o = {}) => {
  const p = P[i],
   y = o.y ?? rig.ground(x, z),
   dx = to[0] - x,
   dz = to[2] - z;
  Object.assign(p, {
   mode: 'foot',
   seat: -1,
   car: null,
   x,
   z,
   y,
   vx: 0,
   vz: 0,
   vy: 0,
   mv: null,
   gnd: true,
   menu: null,
   carry: null,
   dr: null,
   gr: null,
   hp: 100,
   safe: 99,
   rel: 0,
   cd: 0,
   sw: 0,
   aim: 0,
   lamp: false,
   ...o
  });
  p.yaw = p.wyaw = Math.atan2(-dx, -dz);
  p.pitch = Math.atan2(to[1] - (y + 1.64), Math.hypot(dx, dz));
 };
 const X = s => rig.roadX(s);
 // ---- the places ----
 // on the forest road: cars left behind, the ranger's house on the right, trees and sky
 const FOOT = [X(412) + 1, -412, [X(430) + 6, rig.ground(X(430), -430) + 2.4, -430]];
 // area: the part of the picture that shows the world (left, top, right, bottom, 0 to 1), so that the cab does not count as light
 const CAB = [0.33, 0.1, 0.72, 0.6];
 const S = {
  'forest-dark': {
   go() {
    at(1, 1, 380, 'rain');
    step(30, () => stand(0, ...FOOT));
   }
  },
  'forest-torch': {
   go() {
    at(1, 1, 380, 'rain');
    step(30, () => stand(0, ...FOOT, {lamp: true}));
   }
  },
  'forest-cab': {
   area: CAB,
   go() {
    at(1, 1, 426, 'rain', true);
    ride();
    step(40);
   }
  },
  'infected-torch': {go: () => infected(1, 440, 466, 'rain')},
  'infected-desert': {go: () => infected(0, -200, -180, 'clear')},
  'infected-snow': {go: () => infected(2, 700, 724, 'flurry')},
  'infected-city': {go: () => infected(3, 1092, 1112, 'fog')},
  'city-4': {
   go() {
    at(4, 3, 1092, 'fog', true);
    ride();
    step(40);
    rig.settle();
   }
  },
  'city-cab': {
   area: CAB,
   go() {
    at(1, 3, 1092, 'fog', true);
    ride();
    step(40);
   }
  },
  'desert-cab': {
   area: CAB,
   go() {
    at(1, 0, -200, 'clear', true);
    ride();
    step(40);
   }
  },
  'snow-cab': {
   area: CAB,
   go() {
    at(1, 2, 724, 'flurry', true);
    ride();
    step(40);
   }
  },
  'raider-25m': {
   area: CAB,
   go() {
    at(1, 0, -96, 'clear', true);
    ride();
    step(30);
    const at_ = TR.toWorld(new V.Vector3(-0.6, 0, -4.75 - 25), new V.Vector3()),
     z = at_.z,
     x = at_.x,
     r = rig.spawnRaider(x, z, {gun: 'rifle', s: 'stand'});
    const f = () => {
     if (!r) return;
     r.x = x;
     r.z = z;
     r.yaw = Math.PI;
     r.cd = 99;
     r.hp = 100;
     P[0].hp = 100;
    };
    step(30, f);
    return () => r?.b;
   }
  },
  'house-out': {
   go() {
    house(0);
   }
  },
  'house-in': {
   go() {
    house(1);
   }
  },
  // on foot in front of the truck, looking into its headlights
  'truck-lamps': {
   go() {
    at(1, 1, 440, 'rain', true);
    step(30, () => {
     const a = TR.toWorld(new V.Vector3(3.2, 0, -13), new V.Vector3()),
      b = TR.toWorld(new V.Vector3(0, 1.3, -3.3), new V.Vector3());
     stand(0, a.x, a.z, [b.x, b.y + 0.2, b.z]);
    });
   }
  },
  // the scanner in the hand, in the dark wood
  scanner: {
   go() {
    at(1, 1, 380, 'rain');
    step(40, () => stand(0, ...FOOT, {scan: true}));
   }
  },
  // the own hands round a wrench, torch on, the ground close in front
  'hands-torch': {
   go() {
    at(1, 1, 380, 'rain');
    P[0].guns = [{id: 'wrench', n: 6, lv: 0}];
    P[0].gi = 0;
    step(70, () => stand(0, ...FOOT.slice(0, 2), [FOOT[0] + 1, rig.ground(FOOT[0], -418) + 0.9, -418], {lamp: true}));
   }
  },
  // a car with its lamps on 14 m behind the truck, seen in the mirrors
  mirrors: {
   go() {
    at(1, 1, 426, 'rain', true);
    ride();
    P[0].look = 0.5;
    const c = rig.CARS.find(c => c.p),
     w = TR.toWorld(new V.Vector3(0.6, 0, 14), new V.Vector3());
    step(40, () => {
     P[0].look = 0.5;
     P[0].pitch = 0.05;
     if (c) {
      c.p.x = c.x = w.x;
      c.p.z = c.z = w.z;
      c.lights = c.on = true;
      c.dead = false;
     }
    });
   }
  },
  menu: {
   area: [0.36, 0.3, 1, 0.9],
   go() {
    $('back').onclick();
    rig.setWeather('clear');
    for (let k = 0; k < 40; k++) rig.mood(-TR.p.z, (T += 100), 0.5);
    T = 9000 * 3;
   }
  }
 };
 // for looking around: LV.at = {n, st, s, w, lights, foot: [x beside the road, s, look x, look up, look s], o}
 S.free = {
  go() {
   const q = LV.at;
   at(q.n || 1, q.st, q.s, q.w, !!q.lights);
   if (!q.foot) ride();
   const [x, s, lx, ly, ls] = q.foot || [];
   step(30, () => q.foot && stand(0, X(s) + x, -s, [X(ls) + lx, rig.ground(X(ls), -ls) + ly, -ls], q.o));
  }
 };
 /** area st, the truck at t: a runner stands 8 m in front of somebody with a torch, a step to the left */
 const infected = (st, t, s, w) => {
  at(1, st, t, w);
  const x = X(s) + 1.2,
   m = rig.spawn('runner', x - 0.6, -s - 8, 0, 'stand', {hp: 400});
  keep.add(m);
  step(30, () => {
   stand(0, x, -s, [x - 0.4, rig.ground(x, -s) + 1.45, -s - 8], {lamp: true});
   m.x = x - 0.6;
   m.z = -s - 8;
   m.s = 'stand';
   m.yaw = Math.PI;
  });
  return () => m.b;
 };
 /** a house with a lamp in it. way 0: from the lamp out through the door, 1: from outside in */
 const lit = () => {
  let b = null,
   l = null;
  for (const q of rig.LAMPS) {
   const h = rig.World.BLD.find(b => q.x > b.x0 && q.x < b.x1 && q.z > b.z0 && q.z < b.z1 && b.out && b.in);
   if (h && -q.z > 380 && -q.z < 440 && q.on !== false && !q.flick) ((b = h), (l = q));
  }
  return [b, l];
 };
 const house = way => {
  at(1, 1, 420, 'rain');
  const [b, l] = lit();
  if (!b) throw Error('no house with a lamp');
  const s = -l.z;
  rig.resetTruck(s - 30, {keep: true});
  for (let k = 0; k < 40; k++) rig.mood(s, (T += 100), 0.5);
  const a = b.in,
   o = b.out,
   d = Math.hypot(o.x - a.x, o.z - a.z),
   u = [(o.x - a.x) / d, (o.z - a.z) / d];
  const f = way
   ? () => stand(0, o.x + u[0] * 5, o.z + u[1] * 5, [a.x, rig.ground(a.x, a.z) + 1.7, a.z])
   : () => stand(0, a.x - u[0] * 2.4, a.z - u[1] * 2.4, [o.x + u[0] * 10, rig.ground(o.x, o.z) + 1.7, o.z + u[1] * 10]);
  step(40, f);
 };
 /** the eyes have had time to get used to the place */
 const settle = () => {
  const k = rig.LK,
   v = k && [k.fast, k.slow];
  if (k) k.fast = k.slow = 1e-4;
  draw(1);
  if (k) [k.fast, k.slow] = v;
 };
 // ---- the numbers ----
 const grab = () => {
  cx.imageSmoothingQuality = 'high';
  cx.drawImage(gl, 0, 0, W, H);
  return cx.getImageData(0, 0, W, H).data;
 };
 const bright = d => {
  const o = new Float32Array(W * H);
  for (let i = 0; i < o.length; i++) o[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  return o;
 };
 const mid = (a, q = 0.5) => (a.length ? ((a = Float32Array.from(a).sort()), a[Math.min(a.length - 1, Math.floor(a.length * q))]) : 0);
 /** how many times more light, as the eye sees it on a screen in a dark room (the screen itself is never quite black) */
 const times = (a, b) => ((a / 255) ** 2.2 + 0.0015) / ((b / 255) ** 2.2 + 0.0015);
 const r1 = v => Math.round(v * 10) / 10;
 const lamps = [];
 const off = on => {
  if (!on) {
   rig.scene.onBeforeRender = () => {};
   return;
  }
  lamps.length = 0;
  rig.scene.traverse(o => {
   if (o.isSpotLight || o.isPointLight) lamps.push(o);
  });
  rig.scene.onBeforeRender = () => {
   for (const l of lamps) l.intensity = 0;
  };
 };
 window.LV = {
  names: Object.keys(S).filter(n => n !== 'free'),
  shot(name, warm = 5) {
   const q = S[name];
   window.luck?.();
   if (rig.quality() !== QL) rig.level(QL, 1);
   const body = q.go();
   draw(warm - 1);
   settle();
   const jpg = () => cv.toDataURL('image/jpeg', 0.92);
   const D = grab(),
    A = bright(D),
    pic = jpg(),
    open_ = rig
     .eyesOf?.()
     .map(v => v.join('/'))
     .join(' ');
   off(true);
   draw(1);
   const B = bright(grab());
   off(false);
   const [x0, y0, x1, y1] = q.area || [0, 0, 1, 1],
    lit = [],
    dark = [],
    all = [];
   let lo = 0,
    hi = 0,
    red = 0,
    blue = 0;
   for (let i = 0; i < A.length; i++) {
    if (A[i] < 16) lo++;
    if (A[i] > 200) hi++;
    const x = (i % W) / W,
     y = Math.floor(i / W) / H;
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    all.push(A[i]);
    const e = A[i] - B[i];
    if (e > 12 && A[i] > B[i] * 1.2) lit.push(A[i]);
    else if (e < 4) {
     dark.push(A[i]);
     red += D[i * 4];
     blue += D[i * 4 + 2];
    }
   }
   const o = {
    under16: r1((lo / A.length) * 100),
    over200: r1((hi / A.length) * 100),
    litShare: r1((lit.length / all.length) * 100),
    lit: r1(mid(lit)),
    dark: r1(mid(dark)),
    times: r1(times(mid(lit), mid(dark))),
    // shapes in the dark part: its bright end (sky, snow) against its dark end (trees, walls)
    shapes: r1(times(mid(dark, 0.9), mid(dark, 0.1))),
    // warm or cold: red against blue where no lamp shines. Over 1 = brown
    tone: Math.round((red / blue) * 100) / 100
   };
   // somebody stands there: how does he stand out from what is right behind him? Drawn once more without him
   const b = body?.();
   if (body && !b) o.figure = 'nobody there';
   if (b) {
    const p = b.p.map(v => new V.Vector3(v.x, v.y, v.z)),
     cam = P[0].cam;
    rig.scene.onBeforeRender = () => {
     b.mesh.visible = false;
    };
    draw(1);
    const C = bright(grab());
    rig.scene.onBeforeRender = () => {};
    b.mesh.visible = true;
    const v = p.map(q => q.project(cam)),
     bx = v.map(q => (q.x * 0.5 + 0.5) * W),
     by = v.map(q => (0.5 - q.y * 0.5) * H),
     a0 = Math.min(...bx) - 5,
     a1 = Math.max(...bx) + 5,
     c0 = Math.min(...by) - 8,
     c1 = Math.max(...by) + 3,
     w = (a1 - a0) * 0.7,
     him = [],
     round = [];
    for (let y = Math.max(0, Math.floor(c0 - 6)); y < Math.min(H, c1 + 2); y++)
     for (let x = Math.max(0, Math.floor(a0 - w)); x < Math.min(W, a1 + w); x++) {
      const i = y * W + x,
       inn = x >= a0 && x <= a1 && y >= c0 && y <= c1;
      if (inn && Math.abs(A[i] - C[i]) > 7) him.push(A[i]);
      else if (!inn || Math.abs(A[i] - C[i]) < 3) round.push(A[i]);
     }
    o.figure = {
     points: him.length,
     him: r1(mid(him)),
     behind: r1(mid(round)),
     times: r1(times(Math.max(mid(him), mid(round)), Math.min(mid(him), mid(round)))),
     box: [a0, a1, c0, c1].map(Math.round)
    };
   }
   // how far the eye of each view is open / how bright what it sees is, both as powers of two
   if (open_) o.eyes = open_;
   return {o, pic};
  },
  /** the halo of a headlight in the picture of `truck-lamps`: how bright the glass is, close round it, and further out */
  halo() {
   const A = bright(grab()),
    ring = (a, b, c) => {
     const o = [];
     for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
       const d = Math.hypot(x - c[0], y - c[1]);
       if (d >= a && d < b) o.push(A[y * W + x]);
      }
     return r1(o.reduce((s, v) => s + v, 0) / (o.length || 1));
    };
   P[0].cam.updateMatrixWorld();
   const c = [-1, 1].map(e => {
    const v = TR.toWorld(new V.Vector3(e * 0.68, 1.3, -3.35), new V.Vector3()).project(P[0].cam);
    return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H];
   });
   return c.map(c => ({at: c.map(Math.round), glass: ring(0, 5, c), near: ring(12, 18, c), far: ring(60, 80, c)}));
  },
  /** pictures out of the opening film at these seconds */
  film(times) {
   at(1, 0, 0, 'clear');
   rig.OPT.intro = 2;
   rig.startFilm();
   rig.OPT.intro = 0;
   const out = [],
    pics = [];
   let t = 0;
   for (const q of times) {
    for (; t < q; t += 1 / 30) rig.filmTick(1 / 30);
    for (let i = 0; i < 2; i++) rig.render((T += 33), 1 / 30);
    const A = bright(grab());
    out.push({s: q, middle: r1(mid(A)), bright: r1(mid(A, 0.95)), top: r1(mid(A, 0.995)), eye: rig.eyesOf?.()[0][0]});
    pics.push(cv.toDataURL('image/jpeg', 0.9));
   }
   $('back').onclick();
   return {out, pics};
  },
  /** how far everybody sees (G.vis) in every area: a rule of the game, the picture must not change it */
  sight() {
   const o = {};
   for (const [s, w] of [
    [-100, 'clear'],
    [-100, 'haze'],
    [420, 'rain'],
    [420, 'mist'],
    [800, 'snow'],
    [800, 'blizzard'],
    [1092, 'fog'],
    [1092, 'ash']
   ]) {
    rig.setWeather(w);
    for (let k = 0; k < 30; k++) rig.mood(s, 3.14e6, 0.5);
    o[s + ' ' + w] = r1(G.vis);
   }
   rig.setWeather('clear');
   return o;
  },
  /** two people: one looks at the lamp in the ranger's house, the other from outside into the wood. Everybody has eyes of their own */
  two() {
   at(2, 1, 420, 'rain');
   const [b, l] = lit(),
    u = Math.sign(b.out.x - b.in.x) || 1;
   step(20, () => {
    stand(0, b.in.x - u * 2, b.in.z, [l.x, rig.ground(l.x, l.z) + 1.6, l.z]);
    stand(1, b.out.x + u * 4, b.out.z, [b.out.x + u * 30, P[1].y + 2, b.out.z - 9]);
   });
   draw(2);
   settle();
   return rig
    .eyesOf?.()
    .slice(0, 2)
    .map(v => v[0]);
  },
  /** out of a lit house into the night: the unlit part (middle brightness of the picture) at once and after some seconds */
  walk(times) {
   rig.OPT.res = 40;
   rig.level(QL, 1);
   house(0);
   draw(3);
   settle();
   const inn = rig.eyesOf?.()[0][0],
    p = P[0],
    [b] = lit(),
    u = Math.sign(b.out.x - b.in.x) || 1,
    pics = [],
    out = [];
   // two steps out of the door, the back to the light, eyes on the wood
   const go = () => stand(0, b.out.x + u * 3, b.out.z, [b.out.x + u * 30, p.y + 2.2, b.out.z - 9]);
   // on foot, not carried there: a jump of more than 3 m would be a new pair of eyes. In no time, so that the first look is really the first one
   for (let k = 1, x = p.x, z = p.z; k < 7; k++) {
    stand(0, x + ((b.out.x + u * 3 - x) * k) / 6, z + ((b.out.z - z) * k) / 6, [b.out.x + u * 30, p.y + 2.2, b.out.z - 9]);
    rig.pose((T += 1), 1e-3);
    rig.render(T, 1e-3);
   }
   let t = 0;
   for (const q of times) {
    // in steps of up to half a second: how the eye follows does not depend on the length of the steps
    while (t < q - 0.01) {
     const d = Math.min(0.5, q - t);
     go();
     rig.render((T += d * 1000), d);
     t += d;
    }
    const A = bright(grab());
    out.push({s: q, middle: r1(mid(A)), bright: r1(mid(A, 0.95)), eye: rig.eyesOf?.()[0][0]});
    pics.push(cv.toDataURL('image/jpeg', 0.9));
   }
   rig.OPT.res = 100;
   rig.level(QL, 1);
   return {inn, out, pics};
  },
  /** the first fright: driving through the wood, all lamps of the truck go out. The view through the window before, at once, and after some seconds */
  fright(times) {
   S['forest-cab'].go();
   draw(3);
   settle();
   const pics = [],
    out = [];
   const look = s => {
    const A = bright(grab()),
     all = [];
    for (let y = Math.ceil(CAB[1] * H); y < CAB[3] * H; y++) for (let x = Math.ceil(CAB[0] * W); x < CAB[2] * W; x++) all.push(A[y * W + x]);
    out.push({s, middle: r1(mid(all)), bright: r1(mid(all, 0.95)), eye: rig.eyesOf?.()[0][0]});
    pics.push(cv.toDataURL('image/jpeg', 0.9));
   };
   look('lamps on');
   const dead = () => (TR.flick = 2);
   step(30, dead);
   let t = 0;
   for (const q of times) {
    do {
     const d = Math.min(0.5, Math.max(0.02, q - t));
     step(1, dead);
     rig.render((T += d * 1000), d);
     t += d;
    } while (t < q - 0.01);
    look(q);
   }
   TR.flick = false;
   return {out, pics};
  }
 };
};
exports.inPage = inPage;
if (require.main === module)
 L.run(async b => {
  if (!process.env.GAME) L.build();
  const p = await L.page(b, W, H, 5);
  await p.evaluate(inPage, [W, H, QL]);
  let names = await p.evaluate(() => LV.names);
  const want = process.argv.slice(2),
   part = want.find(a => /^\d\/\d$/.test(a));
  if (part) {
   const [i, n] = part.split('/').map(Number);
   names = names.filter((_, k) => k % n === i - 1);
  } else if (want.length) names = names.filter(n => want.includes(n));
  const f = L.OUT + `light-${TAG}numbers.json`,
   all = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {};
  if (want.includes('walk')) {
   const {inn, out, pics} = await p.evaluate(() => LV.walk([0.02, 0.5, 1, 2, 4]));
   pics.forEach((q, i) => fs.writeFileSync(L.OUT + `light-${TAG}walk${i}.jpg`, Buffer.from(q.split(',')[1], 'base64')));
   console.log('walk             inside', inn, JSON.stringify(out));
  }
  if (want.includes('fright')) {
   const {out, pics} = await p.evaluate(() => LV.fright([0.02, 1, 3]));
   pics.forEach((q, i) => fs.writeFileSync(L.OUT + `light-${TAG}fright${i}.jpg`, Buffer.from(q.split(',')[1], 'base64')));
   console.log('fright           ', JSON.stringify(out));
  }
  for (const n of names) {
   const t = Date.now(),
    {o, pic} = await p.evaluate(n => LV.shot(n), n);
   fs.writeFileSync(L.OUT + `light-${TAG}${n}.jpg`, Buffer.from(pic.split(',')[1], 'base64'));
   all[n] = o;
   fs.writeFileSync(f, JSON.stringify(all, null, 1));
   console.log(n.padEnd(16), JSON.stringify(o), ((Date.now() - t) / 1000).toFixed(1) + ' s');
  }
 });
