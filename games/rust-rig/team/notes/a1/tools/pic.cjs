// Pictures of a job at the wheels, own view and from outside. No test, not in the repository.
//   GAME=<file> node pic.cjs <name> job:secs:view[:pitch[:where]] ...    view: own, out, out2, near   where: yard, road
const L = require('/tmp/claude-0/s/931595994763/scratchpad/a1/games/rust-rig/test/lib.cjs'),
 fs = require('fs'),
 {execFileSync} = require('child_process');
const NAME = process.argv[2],
 SHOTS = process.argv.slice(3).map(s => {
  const [job, t, view = 'own', pitch = '-0.35', where = 'yard', part = 'fl'] = s.split(':');
  return {job, t: +t, view, pitch: +pitch, where, part};
 }),
 D = __dirname + '/p/' + NAME + '/',
 W = +(process.env.W || 1280),
 H = +(process.env.H || 720);
L.run(async b => {
 fs.mkdirSync(D, {recursive: true});
 const with_ = {
  newPage: async o => {
   const q = await b.newPage(o),
    go = q.goto.bind(q);
   q.goto = (u, ...a) => go(process.env.GAME ? 'file://' + process.env.GAME + '#debug-still' : u, ...a);
   await q.addInitScript(() => {
    window.SEED = 5;
    Math.random = () => {
     const s = (window.SEED = (window.SEED + 0x6d2b79f5) | 0);
     let t = Math.imul(s ^ (s >>> 15), 1 | s);
     t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
   });
   return q;
  }
 };
 const p = await L.page(with_, W, H);
 await p.evaluate(() => {
  rig.OPT.intro = 0;
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  rig.join(['km', 'p1']);
  rig.trip(0);
  rig.level(2, 1);
  let T = 1000;
  const {P, G, M, TR, V} = rig,
   v = new V.Vector3();
  // the whole picture belongs to one of them. SPLIT=1: as it is with two players
  window.look = i => {
   if (window.SPLIT) return;
   for (let j = 0; j < 2; j++) {
    const r = {};
    for (const k of ['x', 'y', 'w', 'h']) Object.defineProperty(r, k, {get: () => (k < 'i' || k === 'w' ? (i === j ? 1 : 0) : 0), set() {}});
    P[j].rect = r;
   }
  };
  window.step = (n, f = {}, f1 = {}) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const m of M) if (m.s !== 'dead') m.s = 'off';
    for (const q of P) if (q.on) q.hp = 100;
    const a = [{...rig.none(), ...f}, {...rig.none(), ...f1}, rig.none(), rig.none()];
    rig.tick(1 / 60, a);
    rig.pose((T += 1000 / 60), 1 / 60);
    window.each?.();
   }
  };
  const foot = (q, x, z, yaw, pitch) =>
   Object.assign(q, {mode: 'foot', seat: -1, car: null, x, z, y: undefined, gnd: undefined, yaw, wyaw: yaw, pitch, vx: 0, vz: 0, vy: 0, mv: null, carry: null, hl: null, scan: false, safe: 99, lamp: true, cr: false, hold: 0, lock: false, sw: 0, rel: 0});
  window.scene_ = ({job, t, view, pitch, where, part}) => {
   SEED = 5;
   // everything as at the start of the yard
   if (where === 'yard') rig.trip(0);
   else {
    rig.start(0);
    rig.resetTruck(150, {keep: false});
   }
   for (const q of [0, 1]) P[q].guns = [{id: 'wrench', n: 1, lv: 0}];
   const w = {fl: [-1, -2.3], fr: [1, -2.3], rl: [-1, 3.3], rr: [1, 3.3]}[part],
    s = w[0];
   TR.toWorld(v.set(s * 2.05, 0, w[1]), v);
   foot(P[0], v.x, v.z, TR.yaw + (s < 0 ? -1 : 1) * Math.PI / 2, pitch);
   P[0].lamp = window.LAMP ?? true;
   TR.toWorld(v.set(s * 9, 0, w[1]), v);
   foot(P[1], v.x, v.z, TR.yaw, 0);
   if (job === 'bare') {
    if (!TR.loose.length) rig.TR.hurt?.(part, 999);
    TR.loose.forEach(l => ((l.p.x += 30), (l.g.visible = false)));
   } else if (job === 'fw') {
    if (!TR.loose.length) rig.TR.hurt?.(part, 999);
    const l = TR.loose[0];
    l.by = P[0];
    P[0].carry = l;
    l.g.visible = false;
   } else if (job.startsWith('ti')) {
    rig.TR.fix(part, 100);
    TR.parts[part] = +(job.slice(2) || 40);
   }
   step(30);
   const n = Math.round(t * 60);
   step(n, t > 0 ? {use: true} : {});
   // somebody who looks at it
   if (view !== 'own') {
    const e = {out: [2.75, -1.75, 1.6], out2: [2.6, 1.7, 1.55], near: [1.75, -0.95, 1.25], side: [2.3, -1.55, 1.35], hub: [1.95, 0, 0.75]}[view];
    TR.toWorld(v.set(s * e[0], 0, w[1] + e[1]), v);
    const x = v.x,
     z = v.z,
     c = TR.toWorld(new V.Vector3(s * (view === 'near' || view === 'hub' ? 1.15 : view === 'side' ? 1.4 : 1.45), 0.8, w[1]), new V.Vector3());
    if (view === 'near' || view === 'hub') c.y = 0.62 + rig.ground(c.x, c.z);
    const yaw = Math.atan2(-(c.x - x), -(c.z - z)),
     g = rig.ground(x, z);
    foot(P[1], x, z, yaw, Math.atan2(c.y - (g + e[2]), Math.hypot(c.x - x, c.z - z)));
    P[1].eh = e[2];
    // the pose only: nothing in the game moves on
    P[1].y = g;
    P[1].gnd = true;
    window.EYE = [e[2] + g];
    rig.pose((T += 1), 1e-4);
    P[1].body.show(false);
    P[1].vm.visible = false;
    P[1].cam.position.set(x, g + e[2], z);
    P[1].cam.updateMatrixWorld(true);
   }
   look(view === 'own' ? 0 : 1);
   for (const id of ['hud', 'obj']) document.getElementById(id).hidden = true;
   rig.settle();
   for (let i = 0; i < 2; i++) rig.render((T += 16.7), window.STILL ? 1e-5 : 1 / 60);
   const q = P[0];
   return {hp: +TR.parts[part].toFixed(1), hold: +q.hold.toFixed(2), ms: q.ms, how: q.H?.work?.how, eye: q.cam.position.toArray().map(n => +n.toFixed(2)), dip: +q.H.dip.toFixed(2), nod: +q.H.nod.toFixed(2), lean: +q.H.lean.toFixed(2), at: TR.toLocal(new V.Vector3(q.x, 0, q.z), new V.Vector3()).toArray().map(n => +n.toFixed(2))};
  };
 });
 if (process.env.PRE) await p.evaluate(process.env.PRE);
 const files = [];
 let i = 0;
 for (const s of SHOTS) {
  const t0 = Date.now(),
   r = await p.evaluate(s => scene_(s), s),
   f = D + String(i++).padStart(2, '0') + '-' + [s.job, s.t, s.view].join('_') + '.png';
  await p.screenshot({path: f, timeout: 90000});
  files.push(f);
  console.log([s.job, s.t, s.view].join(' '), Date.now() - t0 + ' ms', JSON.stringify(r));
 }
 const cols = +(process.env.COLS || Math.min(4, files.length)),
  w = Math.floor(1600 / cols),
  h = Math.round((w * H) / W);
 execFileSync('ffmpeg', [
  '-v', 'error', '-y',
  ...files.flatMap(f => ['-i', f]),
  '-filter_complex',
  files.map((_, i) => `[${i}]scale=${w}:${h}${process.env.LIGHT ? ',eq=gamma=' + process.env.LIGHT : ''}[a${i}]`).join(';') + ';' + files.map((_, i) => `[a${i}]`).join('') +
   (files.length > 1 ? `xstack=inputs=${files.length}:fill=black:layout=${files.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|')}` : 'null'),
  '-frames:v', '1', '-q:v', '3', __dirname + '/' + NAME + '.jpg'
 ]);
 console.log('sheet: ' + __dirname + '/' + NAME + '.jpg');
});
