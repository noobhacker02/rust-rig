# c3: actions, step 4 (engine, petrol, fuse) - started 12:06 UTC 30 Dec, hand-in 12:46
- 12:09 read: plan, notes, steps.js, fitting.js, panels.js. Decided: new file src/filling.js. The engine in the bay becomes the very one that was carried (a child of engG), petrol gets a finite number of seconds (no h: 99), cars get caps from a table
- 12:24 first pictures: engine and petrol run. Trap: the eye over the engine bay has to stand at z -2.86, or the horns of the ram fill the picture. Look up at the engine while it swings over (OVER, path).
- 12:28 test rows red: the can stood with a corner 8 cm in the car while the cap came off. It waits beside the tank now (waitAt), the right hand always holds its handle.
- 12:31 trap: `offer` gives {k:'nn'} without `at` when a friend is at it: ask for `o.at` before using it (gear.js, players.js stopped the game there).
- 12:33 trap: a hand needs 0.2 s to get from one step to the next. Whatever moves at the start of a step has to wait for it (first third of the step), and a thing has to be at rest one frame before the step ends.
- 12:34 trap: cars come from a pool (cars.js dropCar) and keep every field init does not set. The caps are cleared in tanksOf when the car has a new `look`.
- 12:35 fuse taken out again, not whole in time. Draft with three steps at the end of this file, never looked at. For its picture the truck needs an engine first, or the hint "No engine in here" comes before it.
- 12:39 `node test/work.cjs fill` green on the final build: engine 4.3 s, petrol 3.9 s for 20 L, truck and three cars. Pictures looked at: elbows below, no open sleeve, petrol to be seen in the hose.
- Open: one engine swapped for another on the road is still the old timed lift. Siphoning, the petrol pump and the fuse are still waits. The goal line in the yard says "needs engine" until the plug is in (yard.js). No sound was heard by anybody.
- 12:41 trap: `test/first.js` got stuck at the half-fitted engine: every new job that ends with free hands needs `hung` in its list and its word in the pattern of the prompt (line 285).
- 12:44 final build: fill, work, hands, acts, first 1, arms, list, names green. base.html with the new rows: red, 39 wrong.

## Draft of the fuse (built once, never seen, not in the game)

```js
// draft of the fuse in three steps (c3, 30 Dec): never looked at. Goes at the end of src/filling.js (imports: W as WINCH from truck.js, spark from fitting.js)
// ---- the fuse of the winch: the black one out, a look at it, the new one in, and it hums ----
const LIES = [0.86, 0.914, -3.46],
 POCKET = [0.6, 0.78, -3.93],
 /** held up in front of the eyes */
 LOOK = [0.75, 1.1, -3.64];
let fuse = null;
function makeFuse() {
 const one = (m, burnt) =>
  group(TR.shape, k => {
   k.cyl(m, 0, 0, 0, 0.033, 0.033, 0.13, 0, 0, PI / 2, 18);
   for (const s of [-1, 1]) k.cyl(burnt ? M.rust : M.brass, s * 0.082, 0, 0, 0.036, 0.036, 0.044, 0, 0, PI / 2, 18);
   if (burnt)
    for (const [x, r] of [
     [-0.02, 0.4],
     [0.03, -0.5]
    ])
     k.rb(M.dark, x, 0.0325, 0, 0.012, 0.004, 0.04, 0.001, 0, r);
  });
 fuse = {old: one(M.rubber, true), neu: one(M.yellow, false), fly: null};
 fuse.lamp = new V.Mesh(
  new V.SphereGeometry(0.0125, 12, 8),
  new V.MeshStandardMaterial({color: '#2c4a30', roughness: 0.25, emissive: '#3dff6e', emissiveIntensity: 0})
 );
 fuse.lamp.position.set(0.985, 0.876, -3.5);
 TR.shape.add(fuse.lamp);
 for (const g of [fuse.old, fuse.neu, fuse.lamp]) g.traverse(o => (o.layers.set(0), (o.castShadow = false)));
 fuse.t = 9;
}
const putFuse = (g, q, rx = 0, ry = 0, rz = 0) => (g.position.set(...q), g.rotation.set(rx, ry, rz));
DRAW.push((d, near_) => {
 if (!fuse) makeFuse();
 const f = fuse,
  n = WINCH.fuse ? 3 : TR.fit.winch || 0;
 f.t += d;
 f.lamp.visible = near_;
 // it flickers once, then it burns
 f.lamp.material.emissiveIntensity = n < 3 ? 0 : f.t < 0.35 ? (sin(f.t * 60) > 0 ? 2.2 : 0.2) : 1.7;
 if (f.busy) f.busy = false;
 else {
  f.neu.visible = near_ && n > 1;
  putFuse(f.neu, LIES);
  if (!f.fly) {
   f.old.visible = near_ && !n;
   putFuse(f.old, LIES);
  }
 }
 const w = f.fly;
 if (!w) return;
 w.t += d;
 if (w.p[1] > 0.04 || w.v[1] > 0) {
  w.v[1] -= 9.8 * d;
  w.p = w.p.map((x, j) => x + w.v[j] * d);
  w.r += 9 * d;
  if (w.p[1] <= 0.04) {
   at(w.p, a);
   S.metal(a.x, a.z, 0.15);
   w.p[1] = 0.04;
  }
 }
 f.old.visible = true;
 putFuse(f.old, w.p, w.r, 0.6);
 if (w.t > 6) f.fly = null;
});
const FUSE = [
 {
  k: 'out',
  T: 0.52,
  mid: [[0.36, p => (click(0.8), S.scrub(p.x, p.z))]],
  did(p) {
   if (fuse) fuse.fly = {t: 0, p: fuse.old.position.toArray(), v: [0.9, 0.9, -1.1], r: 0};
   S.noise(0.12, 900, 0.12, 0, 'bandpass', 500);
  }
 },
 {
  k: 'new',
  T: 0.4,
  did(p) {
   S.plug(p.x, p.z);
   click(1.2);
   rumble(p, 50, 0.5);
  }
 },
 {
  k: 'hum',
  T: 0.28,
  mid: [
   [
    0.1,
    p => {
     spark([LIES[0] - 0.09, LIES[1] + 0.03, LIES[2]], 5);
     S.noise(0.05, 5200, 0.3, 0, 'bandpass', 1500);
     if (fuse) fuse.t = 0;
    }
   ]
  ],
  did(p) {
   WINCH.fuse = true;
   delete TR.fit.winch;
   S.tone(98, 100, 0.9, 0.16, 0, 'triangle', 500);
   S.tone(196, 200, 0.7, 0.05, 0, 'sawtooth', 700, 0.05);
   S.metal(p.x, p.z, 0.3);
   rumble(p, 120, 0.4);
  }
 }
];
job('fuse', {
 name: 'the winch fuse',
 k: 'fu',
 t: () => 'fit the winch fuse',
 steps: () => FUSE,
 can: p => G.fuse && !WINCH.fuse && !p.carry,
 near: (l, part, run) => l.z < -3.4 && l.z > -5.4 && abs(l.x) < (run ? 2.4 : 2.2),
 at: () => LIES,
 stand: () => [0.72, -4.18],
 eye: () => [
  [0.72, 1.44, -3.96],
  [0.84, 0.93, -3.5]
 ],
 pose(p, W) {
  if (!fuse) makeFuse();
  const u = W.u,
   f = fuse;
  W.el = sides(p);
  f.busy = true;
  f.old.visible = !!f.fly;
  f.neu.visible = true;
  const hold = (i, q, open = 0) => pinch(p, i, add(q, 0, 0.012, 0), UP, open);
  if (W.fin || W.step === 'hum') {
   putFuse(f.neu, LIES);
   hold(0, add(LIES, 0, 0.02 + 0.05 * (W.fin ? 1 : u), 0), 0.5);
   hand(p, 1, at([0.5, 0.93, -3.62], v3()), elbow(p, 1, v3()), way([0.3, 0, 1], v3()), 0.8);
   return;
  }
  if (W.step === 'out') {
   // it sticks, then it gives way. A look at it
   const k = smooth(0.42, 0.78, u),
    j = 0.004 * sin(u * 70) * (u > 0.2 && u < 0.42 ? 1 : 0),
    q = add(mix(LIES, LOOK, k), j, 0.03 * sin(PI * k), 0);
   f.old.visible = true;
   putFuse(f.old, q, -0.5 * k, 0.35 * k, 0.12 * k);
   hold(1, q, u < 0.16 ? 0.6 : 0);
   // the other one already has the new one
   const m = mix(POCKET, [0.95, 1.0, -3.66], smooth(0.5, 1, u));
   putFuse(f.neu, m, 0, -0.2);
   hold(0, m);
  } else {
   const k = smooth(0, 0.66, u),
    q = add(mix([0.95, 1.0, -3.66], add(LIES, 0, 0.05, 0), k), 0, 0.03 * sin(PI * k) - 0.05 * smooth(0.74, 1, u) ** 2, 0);
   putFuse(f.neu, q, 0, -0.2 * (1 - k));
   hold(0, q);
   hand(p, 1, at(mix(LOOK, [0.5, 0.93, -3.62], smooth(0, 0.7, u)), v3()), elbow(p, 1, v3()), way([0.3, 0, 1], v3()), 0.8);
  }
 }
});

// truckbody.js, after the winch plate (b.bx(0, 0.665, -3.56 ...)):
 // the fuse holder of the winch, open, on the end of the bumper. What lies in it: filling.js
 b.use(ST.black);
 b.bx(0.86, 0.854, -3.46, 0.3, 0.03, 0.12, 0.006);
 b.bx(0.86, 0.874, -3.408, 0.3, 0.05, 0.014, 0.004);
 b.use(ST.brass);
 for (const x of [0.775, 0.945]) {
  b.bx(x, 0.873, -3.46, 0.03, 0.008, 0.07, 0.002);
  for (const s of [-1, 1]) b.bx(x, 0.893, -3.46 + s * 0.038, 0.03, 0.045, 0.005, 0.002, s * 0.16);
 }
// players.js, jobs(), instead of the timed 'fu':
  if (n.need === 'fuse' && G.fuse && !W.fuse && !c) {
   const w = offer(p, 'fuse', 'winch');
   if (w) return w;
  }
```
