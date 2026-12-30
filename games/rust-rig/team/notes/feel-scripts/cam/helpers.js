window.H = {
 T: performance.now(),
 none(n) {
  return Array.from({length: n ?? rig.P.length}, () => rig.none());
 },
 q(k) {
  rig.OPT.q = k;
  rig.level ? rig.level(k, 1) : 0;
  return [rig.quality(), rig.G.inner];
 },
 /** n players, area st, no film */
 go(n = 1, st = 0, road = true) {
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  rig.OPT.intro = 0;
  rig.join(Array.from({length: n}, (_, i) => 'p' + i));
  rig.start(st, road);
  H.tick(5);
 },
 tick(n = 1, f) {
  for (let i = 0; i < n; i++) {
   const q = H.none();
   f?.(q, i);
   rig.tick(1 / 60, q);
  }
 },
 /** steps the game and draws the bodies along, so that animation is where it should be */
 live(n = 30, f) {
  for (let i = 0; i < n; i++) {
   const q = H.none();
   f?.(q, i);
   rig.tick(1 / 60, q);
   rig.pose((H.T += 16.7), 1 / 60);
  }
 },
 draw(k = 3) {
  rig.settle();
  for (let i = 0; i < k; i++) rig.render((H.T += 16.7), 1 / 60);
  return rig.G.inner;
 },
 quiet() {
  rig.G.spawnT = rig.G.raidT = 9999;
  for (const m of rig.M) if (m.s !== 'dead' && !H.keep?.has(m)) m.s = 'off';
 },
 /** a player on foot */
 put(i, x, z, yaw = 0, pitch = 0, o = {}) {
  const p = rig.P[i];
  Object.assign(p, {
   mode: 'foot',
   seat: -1,
   car: null,
   x,
   z,
   y: rig.ground(x, z),
   yaw,
   wyaw: yaw,
   pitch,
   vx: 0,
   vz: 0,
   vy: 0,
   mv: null,
   gnd: true,
   menu: null,
   carry: null,
   hp: 100,
   rel: 0,
   cd: 0,
   sw: 0,
   scan: false,
   safe: 9,
   ...o
  });
  return p;
 },
 look(i, x, y, z) {
  const p = rig.P[i],
   e = p.cam.position;
  const dx = x - p.x,
   dz = z - p.z,
   d = Math.hypot(dx, dz);
  p.yaw = p.wyaw = Math.atan2(-dx, -dz);
  p.pitch = Math.atan2(y - (p.y + 1.62), d);
 },
 /** a free camera, drawn through the film camera */
 cam(pos, at, fov = 50, k = 3) {
  const c = rig.filmCam,
   m = rig.G.mode;
  rig.G.mode = 'intro';
  document.getElementById('hud').hidden = true;
  document.getElementById('obj').hidden = true;
  c.fov = fov;
  c.position.set(...pos);
  c.lookAt(...at);
  c.updateMatrixWorld();
  for (let i = 0; i < k; i++) rig.render((H.T += 16.7), 1 / 60);
  rig.G.mode = m;
  return rig.G.inner;
 },
 hud(on) {
  document.getElementById('hud').hidden = !on;
  document.getElementById('obj').hidden = !on;
 },
 /** the truck at s on the road with the players in it, engine and lamps on */
 drive(s, v = 0, n = rig.P.filter(p => p.on).length) {
  rig.resetTruck(s, {keep: true});
  rig.P.forEach((q, i) => q.on && Object.assign(q, {mode: 'seat', seat: i, hp: 100, car: null, menu: null, carry: null}));
  rig.TR.on = rig.TR.lights = true;
  rig.TR.fuel = 60;
  rig.G.t = Math.max(rig.G.t, 20);
 }
};
/** drives along the free lane for some seconds at a speed */
H.auto = (secs, want = 12, side = 0) => {
 const {TR, P, G} = rig,
  W = rig.World;
 for (let i = 0; i < secs * 60; i++) {
  const s = -TR.p.z,
   g = s + 7 + Math.abs(TR.spd) * 0.45,
   o = window.lane(s, P[0], P.filter(p => p.on).length, i),
   x = rig.roadX(g) + o,
   q = H.none();
  let e = Math.atan2(-(x - TR.p.x), g - s) - TR.yaw;
  e = Math.atan2(Math.sin(e), Math.cos(e));
  q[0].mx = Math.max(-1, Math.min(1, -e * 2.6));
  q[0].gas = Math.max(-1, Math.min(1, (want - TR.spd) * 0.6));
  TR.fuel = Math.max(TR.fuel, 40);
  rig.tick(1 / 60, q);
  if (i > secs * 60 - 60) rig.pose((H.T += 16.7), 1 / 60);
 }
 return {
  s: +(-TR.p.z).toFixed(1),
  v: +TR.spd.toFixed(1),
  mode: P.filter(p => p.on).map(p => p.mode),
  hp: P[0].hp,
  w: G.weather,
  vis: +G.vis.toFixed(0),
  fog: +rig.scene.fog.density.toFixed(4)
 };
};
/** a fresh trip at an area, then to s on the road */
H.at = (n, st, s, o = {}) => {
 document.getElementById('film').hidden = true;
 H.go(n, st);
 rig.setWeather(o.w || null);
 H.drive(s);
 rig.G.t = 30;
 H.hud(true);
 for (let i = 0; i < 4; i++) {
  rig.tick(1 / 60, H.none());
 }
};
/** as H.auto, with the weather and light of the area coming in as in a real trip */
H.ride = (secs, want = 12) => {
 const s0 = -rig.TR.p.z;
 for (let k = 0; k < 40; k++) rig.mood(s0, (H.T += 100), 0.5);
 return H.auto(secs, want);
};
/** one player on foot in area st at x, z (world), looking at a point; enemies away; gun in the hand */
H.area = (st, s, o = {}) => {
 document.getElementById('film').hidden = true;
 H.go(o.n || 1, st);
 rig.setWeather(o.w || null);
 rig.resetTruck(s, {keep: true});
 if (o.tx !== undefined) rig.TR.p.x = o.tx;
 rig.TR.lights = !!o.lights;
 rig.TR.on = !!o.lights;
 rig.G.t = 60;
 rig.G.msgT = 0;
 H.hud(true);
 rig.clearRaiders();
 for (const p of rig.P) p.dr = p.gr = null;
 H.quiet();
};
H.arm = (i, id, n = 9) => {
 const p = rig.P[i];
 p.guns = [{id, n, lv: 0}];
 p.gi = 0;
 p.rel = p.cd = p.sw = 0;
};
H.stand = (i, x, z, at, o = {}) => {
 H.put(i, x, z, 0, 0, o);
 const aim = () => {
  const p = rig.P[i];
  if (!at) return;
  const dx = at[0] - p.x,
   dz = at[2] - p.z,
   y = (p.y ?? rig.ground(p.x, p.z)) + 1.64;
  p.yaw = p.wyaw = Math.atan2(-dx, -dz);
  p.pitch = Math.atan2(at[1] - y, Math.hypot(dx, dz));
 };
 aim();
 for (let k = 0; k < (o.wait || 25); k++) {
  if (!o.wild) {
   H.quiet();
   rig.clearRaiders();
  }
  rig.tick(1 / 60, H.none());
  rig.mood(-rig.TR.p.z, (H.T += 16.7), 0.4);
  rig.pose(H.T, 1 / 60);
  aim();
 }
 rig.G.msgT = o.msg ? rig.G.msgT : 0;
 H.draw(o.k || 3);
 const p = rig.P[i];
 return {x: +p.x.toFixed(1), y: +(p.y ?? 0).toFixed(2), z: +p.z.toFixed(1), ms: p.ms, w: rig.G.weather, fog: +rig.scene.fog.density.toFixed(3)};
};
H.g = (x, z) => rig.ground(x, z);
/** brings enemies near a player: make() makes them, then the game runs until near() is true (or secs is over), nobody gets hurt */
H.meet = (make, near, secs = 4, inp) => {
 const p = rig.P[0],
  list = make();
 H.keep = new Set(list);
 let i = 0;
 for (; i < secs * 60; i++) {
  rig.G.spawnT = rig.G.raidT = 9999;
  for (const m of rig.M) if (!H.keep.has(m)) m.s = 'off';
  p.hp = 100;
  p.safe = 9;
  const q = H.none();
  const e = list[0],
   dx = e.x - p.x,
   dz = e.z - p.z,
   D = Math.hypot(dx, dz);
  p.yaw = p.wyaw = Math.atan2(-dx, -dz);
  p.pitch = Math.atan2((e.y ?? rig.ground(e.x, e.z)) + 1.25 - (p.y + 1.64), D);
  inp?.(q[0], i);
  rig.tick(1 / 60, q);
  rig.pose((H.T += 16.7), 1 / 60);
  if (near(list[0], Math.hypot(list[0].x - p.x, list[0].z - p.z), i)) break;
 }
 rig.G.msgT = 0;
 H.draw(3);
 const e = list[0];
 return {n: i, d: +Math.hypot(e.x - p.x, e.z - p.z).toFixed(2), s: e.s, gun: e.gun, body: !!e.b, mode: p.mode, w: rig.G.weather};
};
