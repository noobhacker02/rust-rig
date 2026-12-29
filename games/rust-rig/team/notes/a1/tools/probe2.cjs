// How deep are the hands in the wheel, the nuts and the brace, all through the job?   GAME=<file> node probe2.cjs [part] [fw|tiNN] [every] [yard|road]
const D = '/tmp/claude-0/s/931595994763/scratchpad/a1/games/rust-rig/';
const L = require(D + 'test/lib.cjs'), {solid, triangles} = require(D + 'tools/solid.cjs');
const PART = process.argv[2] || 'fl', JOB = process.argv[3] || 'fw', EVERY = +(process.argv[4] || 2), WHERE = process.argv[5] || 'yard', QUIET = process.env.QUIET;
L.run(async b => {
 const with_ = {newPage: async o => { const q = await b.newPage(o), go = q.goto.bind(q); q.goto = (u, ...a) => go(process.env.GAME ? 'file://' + process.env.GAME + '#debug-still' : u, ...a); return q; }};
 const p = await L.page(with_, 200, 112, 5);
 await p.evaluate(a => (window.ANG = a), process.env.ANG || 0);
 await p.evaluate(([src, PART, JOB, WHERE]) => {
  const {P, G, M, TR, V} = rig, v = new V.Vector3();
  window.tris = eval('(' + src + ')');
  rig.OPT.intro = 0;
  rig.join(['km', 'p1']);
  rig.trip(0);
  if (WHERE === 'road') { rig.start(0); rig.resetTruck(150, {keep: false}); }
  let T = 1000;
  const q = P[0];
  for (const k of [0, 1]) P[k].guns = [{id: 'wrench', n: 1, lv: 0}];
  const w = {fl: [-1, -2.3], fr: [1, -2.3], rl: [-1, 3.3], rr: [1, 3.3]}[PART], s = w[0], i = ['fl', 'fr', 'rl', 'rr'].indexOf(PART);
  const foot = (q, x, z, yaw, pitch) => Object.assign(q, {mode: 'foot', seat: -1, car: null, x, z, y: undefined, gnd: undefined, yaw, wyaw: yaw, pitch, vx: 0, vz: 0, vy: 0, mv: null, carry: null, hl: null, scan: false, safe: 99, lamp: true, cr: false, hold: 0, lock: false});
  TR.toWorld(v.set(s * 2.05, 0, w[1]), v);
  foot(q, v.x, v.z, TR.yaw + ((s < 0 ? -1 : 1) * Math.PI) / 2, -0.35);
  TR.toWorld(v.set(s * 9, 0, w[1]), v);
  foot(P[1], v.x, v.z, TR.yaw, 0);
  if (JOB === 'fw') {
   if (TR.parts[PART] > 0) TR.hurt(PART, 999);
   const l = TR.loose[0];
   l.by = q; q.carry = l; l.g.visible = false;
  } else { if (TR.parts[PART] > 0) TR.hurt(PART, 999); TR.fix(PART, +JOB.slice(2), 1, +(window.ANG || 0)); TR.parts[PART] = +JOB.slice(2); }
  window.step = f => {
   G.spawnT = G.raidT = 9999; if (G.hunt) G.hunt.t = 9999;
   for (const m of M) if (m.s !== 'dead') m.s = 'off';
   for (const a of P) if (a.on) a.hp = 100;
   rig.tick(1 / 60, [{...rig.none(), ...f}, rig.none(), rig.none(), rig.none()]);
   rig.pose((T += 1000 / 60), 1 / 60);
  };
  for (let n = 0; n < 30; n++) step({});
  const inv = new V.Matrix4(), see = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const wl = TR.wheels[i];
  window.pts = (o, F, far) => {
   const out = [];
   inv.copy(F).invert();
   o.updateWorldMatrix(true, true);
   o.traverse(m => {
    if (!m.isMesh || !see(m)) return;
    const pos = m.geometry.attributes.position;
    for (let k = 0; k < pos.count; k++) {
     v.fromBufferAttribute(pos, k);
     if (m.isSkinnedMesh) m.applyBoneTransform(k, v);
     v.applyMatrix4(m.matrixWorld).applyMatrix4(inv);
     if (v.length() < far) out.push(Math.round(v.x * 1e4), Math.round(v.y * 1e4), Math.round(v.z * 1e4));
    }
   });
   return out;
  };
  window.shapes = () => {
   const g = new V.Group();
   const keep = wl.s.parent, bare = new V.Mesh(rig.looseGeo ? rig.looseGeo() : null);
   return 0;
  };
  // the wheel in its own axes: the shape without nuts, and the hub
  window.geo = which => {
   const t = [], add = g => { const P = g.attributes.position, I = g.index, n = I ? I.count : P.count; for (let k = 0; k < n; k++) { const j = I ? I.getX(k) : k; t.push(+P.getX(j).toFixed(5), +P.getY(j).toFixed(5), +P.getZ(j).toFixed(5)); } };
   if (which === 'wheel') add(wl.s.geometry);
   if (which === 'hub') add(wl.u.geometry);
   if (which === 'brace') return tris(q.H.tools.brace).T;
   return t;
  };
  window.frame = () => {
   step({use: true});
   const J = q.wj, W = q.H.work;
   wl.s.updateWorldMatrix(true, true);
   const hang = J?.k === 'hang', hm = q.hm?.[q.hk]; hm?.updateWorldMatrix(true, true);
   const F = hang ? hm.children.find(o => o.isMesh)?.matrixWorld || hm.matrixWorld : wl.s.matrixWorld;
   const br = q.H.tools.brace;
   if (br) br.updateWorldMatrix(true, true);
   const v0 = new V.Vector3().setFromMatrixPosition(q.dh[0].matrix), v1 = new V.Vector3().setFromMatrixPosition(q.dh[1].matrix);
   return {hp: TR.parts[PART], k: J?.k, n: J?.n, u: W?.u, lock: q.lock, L: q.dh[0].visible ? pts(q.dh[0], F, 0.75) : [], R: q.dh[1].visible ? pts(q.dh[1], F, 0.75) : [], LB: br?.visible ? pts(q.dh[0], br.matrixWorld, 0.45) : [], RB: br?.visible ? pts(q.dh[1], br.matrixWorld, 0.45) : [], out: Array.from(wl.out), near: wl.s.geometry.attributes.position.count,
    BW: br?.visible ? pts(br, F, 0.75) : []};
  };
 }, [String(triangles), PART, JOB, WHERE]);
 const S = {}, rows = [];
 // the front of the wheel as a map: how far out it is at every place. And its tread: how far from the axle at every angle
 const H = 0.003, NN = 400, map = T => {
  const F = new Float32Array(NN * NN).fill(-9), at = (y, z) => (y / H + NN / 2) | 0;
  for (let t = 0; t < T.length; t += 9) {
   const [ax, ay, az, bx, by, bz, cx, cy, cz] = T.slice(t, t + 9), ar = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
   if (Math.abs(ar) < 1e-12) continue;
   const y0 = Math.floor(Math.min(ay, by, cy) / H), y1 = Math.ceil(Math.max(ay, by, cy) / H), z0 = Math.floor(Math.min(az, bz, cz) / H), z1 = Math.ceil(Math.max(az, bz, cz) / H);
   for (let i = y0; i <= y1; i++) for (let j = z0; j <= z1; j++) {
    const y = i * H, z = j * H, u = ((y - ay) * (cz - az) - (z - az) * (cy - ay)) / ar, v = ((by - ay) * (z - az) - (bz - az) * (y - ay)) / ar;
    if (u < -0.01 || v < -0.01 || u + v > 1.01) continue;
    const k = (i + NN / 2) * NN + j + NN / 2, x = ax + u * (bx - ax) + v * (cx - ax);
    if (k >= 0 && k < F.length && x > F[k]) F[k] = x;
   }
  }
  return F;
 };
 const tread = T => {
  const A = 720, B = 120, F = new Float32Array(A * B).fill(0);
  // points close enough on every triangle
  for (let t = 0; t < T.length; t += 9) {
   const a = T.slice(t, t + 3), b = T.slice(t + 3, t + 6), c = T.slice(t + 6, t + 9);
   if (Math.max(Math.hypot(a[1], a[2]), Math.hypot(b[1], b[2]), Math.hypot(c[1], c[2])) < 0.45) continue;
   const l = Math.max(Math.hypot(...a.map((n, i) => n - b[i])), Math.hypot(...a.map((n, i) => n - c[i])), Math.hypot(...b.map((n, i) => n - c[i]))), m = Math.min(60, Math.ceil(l / 0.002));
   for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) {
    const u = i / m, v = j / m, x = a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]), y = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]), z = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]);
    const k = (((Math.atan2(z, y) / (2 * Math.PI) + 1) * A) % A | 0) * B + Math.floor((x + 0.3) / 0.005);
    const r = Math.hypot(y, z);
    if (r > F[k]) F[k] = r;
   }
  }
  return F;
 };
 const inWheel = (a, F, G) => {
  let m = 0, at = null, gap = 9;
  for (let i = 0; i < a.length; i += 3) {
   const x = a[i] / 1e4, y = a[i + 1] / 1e4, z = a[i + 2] / 1e4, r = Math.hypot(y, z);
   if (r > 0.6 || x < -0.24 || x > 0.29) continue;
   let d = F[(Math.round(y / H) + NN / 2) * NN + Math.round(z / H) + NN / 2] - x;
   if (r > 0.42) d = Math.min(d < -1 ? 9 : d, (G[(((Math.atan2(z, y) / (2 * Math.PI) + 1) * 720) % 720 | 0) * 120 + Math.floor((x + 0.3) / 0.005)] || 0) - r);
   if (d > m && d < 1) { m = d; at = [x, y, z]; }
   if (d > -1 && d < 0 && -d < gap) gap = -d;
  }
  if (m <= 0.002) return gap > 1 ? 'far' : 'gap' + (gap * 1000).toFixed(0);
  return m > 0.002 ? (m * 1000).toFixed(0) + (QUIET ? '' : ' @' + at.map(n => n.toFixed(2)).join(' ')) : '0';
 };
 let last;
 for (let f = 0; f < +(process.env.MAX || 240); f++) {
  const r = await p.evaluate(() => frame());
  if (f % EVERY && !r.lock) continue;
  if (!S.F) { const w = await p.evaluate(() => geo('wheel')), h = await p.evaluate(() => geo('hub')); S.F = map(w); S.G = tread(w); S.FH = map(h.concat(w)); }
  if (r.LB.length) S.brace ||= solid(await p.evaluate(() => geo('brace')), [-0.06, -0.12, -0.22], [0.06, 0.34, 0.06], 0.0025, 0.02);
  const deep = (a, s) => { let m = 0, at = null; if (!s) return ''; for (let i = 0; i < a.length; i += 3) { const d = -s(a[i] / 1e4, a[i + 1] / 1e4, a[i + 2] / 1e4); if (d > m) { m = d; at = [a[i] / 1e4, a[i + 1] / 1e4, a[i + 2] / 1e4]; } } return m > 0.002 ? (m * 1000).toFixed(0) + (QUIET ? '' : ' @' + at.map(n => n.toFixed(2)).join(' ')) : '0'; };
  const nut = (a, skip) => { let m = 0, w = -1; for (let j = 0; j < 8; j++) { if (r.out[j] < 0 || skip.includes(j)) continue; const b = ((j + 0.5) / 8) * Math.PI * 2, y = Math.cos(b) * 0.084, z = Math.sin(b) * 0.084; for (let i = 0; i < a.length; i += 3) { const x = a[i] / 1e4 - 0.151 - r.out[j], d = Math.min(0.0172 - Math.hypot(a[i + 1] / 1e4 - y, a[i + 2] / 1e4 - z), 0.02 - x, x + 0.01); if (d > m) { m = d; w = j; } } } return m > 0.002 ? (m * 1000).toFixed(0) + ' #' + w : '0'; };
  const O = [0, 4, 2, 6, 1, 5, 3, 7];
  console.log(String(f).padStart(3), (r.k || '-').padEnd(4), r.n ?? '-', (r.u ?? 0).toFixed(2), 'hp', r.hp, '| L wheel', inWheel(r.L, r.k === 'hang' ? S.F : S.FH, S.G), r.k === 'hang' ? '' : 'nuts ' + nut(r.L, [O[r.n], O[r.n + 1]]) + ' brace ' + deep(r.LB, S.brace), '| R wheel', inWheel(r.R, r.k === 'hang' ? S.F : S.FH, S.G), r.k === 'hang' ? '' : 'nuts ' + nut(r.R, []) + ' brace ' + deep(r.RB, S.brace), r.BW.length ? '| tool in wheel ' + inWheel(r.BW, S.F, S.G) : '');
  if (r.lock) break;
 }
 if (process.env.SUM) console.log(['L wheel', 'R wheel', 'nuts', 'brace', 'tool in wheel'].join(' '));
});
