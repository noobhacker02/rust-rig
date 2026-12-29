// Shared by all measuring scripts: opens the game page of the copy and puts small helpers in the page as window.H.
// GAME=/path/to/games/rust-rig node drive.cjs   measures another copy (default: the audit copy).
const path = require('path');
const GAME = process.env.GAME || path.join(__dirname, '..', '..', 'feel');
const L = require(path.join(GAME, 'test', 'lib.cjs'));
exports.L = L;
exports.GAME = GAME;
/** page with helpers. Small, no pictures */
exports.page = async (b, w = 160, h = 100, seed = 5) => {
 const p = await L.page(b, w, h, seed);
 await p.evaluate(() => {
  const {P, G, M, TR} = rig;
  const H = (window.H = {});
  H.dt = 1 / 60;
  H.ms = 1000;
  H.wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  H.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  H.deg = a => (a * 180) / Math.PI;
  H.r = (x, n = 2) => +(+x).toFixed(n);
  /** no enemies, no hunts, nobody gets hurt */
  H.quiet = keep => {
   G.spawnT = G.raidT = 9999;
   if (G.hunt) G.hunt.t = 9999;
   if (G.chase) ((G.chase.on = false), (G.chase.t = 99));
   for (const m of M) if (m !== keep && !(keep instanceof Set && keep.has(m))) m.s = 'off';
   if (rig.RA?.length && !(keep && keep.ra)) rig.clearRaiders();
  };
  H.start = (n = 1, st = 0) => {
   rig.OPT.intro = 0;
   rig.join(['p0', 'p1', 'p2', 'p3'].slice(0, n));
   rig.start(st);
   for (const p of P) if (p.on) ((p.safe = 3), (p.hp = 100));
  };
  H.none = () => rig.none();
  /** one step of rules and, if wanted, the bodies and cameras */
  H.step = (Q, pose = true) => {
   H.ms += 1000 / 60;
   if (pose) rig.pose(H.ms, 1 / 60);
   rig.tick(
    1 / 60,
    P.map((_, i) => Q[i] || rig.none())
   );
  };
  H.foot = (p, x, z, yaw = 0) => {
   Object.assign(p, {mode: 'foot', seat: -1, car: null, x, z, y: rig.ground(x, z), vx: 0, vz: 0, yaw, pitch: 0});
  };
 });
 return p;
};
exports.run = f =>
 L.run(async b => {
  L.build();
  await f(b);
 });
