// Fits the hand (src/fingers.js) to the real shape of every gun and writes src/grips.js.
//   node tools/grips.cjs [ids]     only these guns, the others stay as they are
// Right hand: the palm behind the grip, as high as it goes, three fingers round it, the first one along the frame.
// Left hand: the palm under the fore-end. On a pistol: round the right hand.
const L = require('../test/lib.cjs'), fs = require('fs'), path = require('path'), es = require('esbuild'), {solid, triangles} = require('./solid.cjs');
const IDS = ['pistol', 'revolver', 'flaregun', 'sawn', 'shotgun', 'smg', 'nailer', 'turner', 'rifle', 'sniper', 'crossbow', 'lmg', 'flamer', 'mounted', 'cannon', 'launcher'];
const OUT = path.join(__dirname, '../src/grips.js');
const tmp = path.join(__dirname, '../test/out/fingers.cjs');
es.buildSync({entryPoints: [path.join(__dirname, '../src/fingers.js')], bundle: true, platform: 'node', format: 'cjs', outfile: tmp});
const F = require(tmp), V = require('three');
const {KNUCKLE, BONE, THICK, THUMB, WRIST, FN} = F;
const FR = Array.from({length: FN}, () => new V.Matrix4()), v = new V.Vector3();
// the parts of the palm that do not move, as balls
const PALM = [];
const cap = (a, b, r, n) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; PALM.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r]); } };
for (const k of KNUCKLE) cap([0.0275, k[1] * 0.45, 0.068], k, 0.0135, 7);
for (const y of [-0.021, -0.007, 0.007, 0.021]) cap([0.031, y, 0.002], [0.029, y, 0.06], 0.0163, 6);
cap([0.024, -0.021, 0.03], [0.024, -0.016, 0.064], 0.0148, 4);
cap([0.028, -0.003, 0.06], WRIST, 0.0235, 3);
cap(WRIST, [0.0275, -0.017, 0.13], 0.026, 2);
const SOFT = 0.0008; // flesh gives a little
/** a solid seen from the hand: distance at a point of the (right) hand's frame */
const seen = (f, q, p, s) => {
 const R = new V.Matrix4().makeRotationFromQuaternion(q).elements, [px, py, pz] = p;
 return (x, y, z) => { x *= s; return f(R[0] * x + R[4] * y + R[8] * z + px, R[1] * x + R[5] * y + R[9] * z + py, R[2] * x + R[6] * y + R[10] * z + pz); };
};
const palmGap = (d, stop = -SOFT) => { let m = 9; for (const b of PALM) { const g = d(b[0], b[1], b[2]) - b[3]; if (g < m) { m = g; if (m < stop) return m; } } return m; };
const palmTouch = d => { let s = 0; for (const b of PALM) if (b[2] < 0.075) s += Math.exp(-Math.max(0, d(b[0], b[1], b[2]) - b[3]) / 0.004); return s / PALM.length; };
/** the closest one finger comes, per bone. i 4 = the thumb */
function gaps(d, pose, i) {
 F.frames(pose, FR);
 const o = [];
 for (let j = 0; j < 3; j++) {
  const M = FR[2 + i * 3 + j].elements, len = i < 4 ? BONE[i][j] : THUMB.len[j], r0 = i < 4 ? THICK[i][j] : THUMB.r[j], r1 = i < 4 ? THICK[i][j + 1] : THUMB.r[j + 1], L_ = j === 2 ? len - r1 : len;
  let m = 9;
  for (let n = 0; n < 6; n++) {
   const t = (n + 0.5) / 6 * L_; // along -z
   m = Math.min(m, d(M[12] - M[8] * t, M[13] - M[9] * t, M[14] - M[10] * t) - r0 - (r1 - r0) * (t / len));
  }
  o.push(m);
 }
 return o;
}
/** every joint closes until its bone, or one further out, lies on the solid */
function close(d, pose, i, from, to, rate, extra) {
 const o = i * 4 + 1, stuck = [false, false, false];
 for (let j = 0; j < 3; j++) pose[o + j] = from[j];
 const ok = () => { const g = gaps(d, pose, i); if (extra) { const e = extra(i); for (let j = 0; j < 3; j++) g[j] = Math.min(g[j], e[j]); } return g; };
 let g = ok();
 if (Math.min(...g) < -SOFT) return null;
 for (let n = 0; n < 160 && !stuck.every(Boolean); n++)
  for (let j = 0; j < 3; j++) {
   if (stuck[j]) continue;
   const was = pose[o + j];
   pose[o + j] = Math.min(to[j], was + rate[j] * 0.02);
   if (pose[o + j] >= to[j]) stuck[j] = true;
   g = ok();
   if (Math.min(...g) < -SOFT) { pose[o + j] = was; for (let k = 0; k <= j; k++) stuck[k] = true; }
  }
 return gaps(d, pose, i);
}
const touch = g => g.reduce((s, x) => s + Math.exp(-Math.max(0, x) / 0.0035), 0) / 3;
const OPEN = [-0.35, 0.05, 0.02], SHUT = [1.35, 1.75, 1.05], RATE = [0.75, 1.15, 0.65];
function fingersOn(d, front, trigger) {
 const pose = new Float32Array(F.FIST);
 let s = 0;
 for (let i = 0; i < 4; i++) {
  pose[i * 4] = [0.03, 0.0, -0.02, -0.05][i];
  let g;
  if (trigger && !i) {
   // along the frame, over the trigger
   let best = -1, bp = null;
   for (const sp of [0.05, 0.12, 0.2, 0.28]) { pose[0] = sp; const q = close(d, pose, 0, [-0.35, 0.04, 0.02], [0.7, 0.4, 0.3], [1, 0.45, 0.3]); if (q && touch(q) > best) { best = touch(q); bp = pose.slice(0, 4); } }
   if (!bp) return null;
   pose.set(bp, 0);
   s += best * 0.8;
   continue;
  }
  g = close(d, pose, i, OPEN, SHUT, RATE);
  if (!g) return null;
  s += touch(g) * (i === 3 ? 0.6 : 1);
  // round the front of the grip, not flat along the side of the gun
  if (front) {
   const M = FR[4 + i * 3].elements, l = BONE[i][2];
   s += front(M[12] - M[8] * l, M[13] - M[9] * l, M[14] - M[10] * l) < 0.006 ? 0.7 : -1;
  }
 }
 return {pose, s};
}
function thumbOn(d, pose, want) {
 let best = -9, bp = null;
 for (let a = -0.8; a <= 1.15; a += 0.15) for (const b0 of [-0.55, -0.95]) {
  pose[16] = a;
  const g = close(d, pose, 4, [b0, -0.05, -0.05], [0.7, 0.8, 0.8], [1, 0.6, 0.6]);
  if (!g) continue;
  const s = touch(g) - Math.abs(a - want) * 0.25;
  if (s > best) { best = s; bp = pose.slice(16, 20); }
 }
 if (!bp) return -9;
 pose.set(bp, 16);
 return best;
}
const deg = (q, d) => q.setFromEuler(d);
function finish(d, c, front, trigger, want) {
 const r = fingersOn(d, front, trigger);
 if (!r) return null;
 const t = thumbOn(d, r.pose, want);
 return t < -5 ? null : {...c, pose: r.pose, s: c.s * 3 + r.s + t * 0.8, parts: [c.s, r.s, t]};
}
// a hand round an upright handle. s 1 right, -1 left; O: where the handle is
function right(f, s = 1, O = [0, 0, 0]) {
 const C = [], q = new V.Quaternion(), e = new V.Euler(0, 0, 0, 'YXZ');
 for (const rx of [-0.45, -0.3, -0.15, 0, 0.15, 0.3])
  for (const ry of [-0.2, -0.1, 0, 0.1, 0.2]) {
   q.setFromEuler(e.set(rx, ry, 0));
   for (let y = s > 0 ? -0.075 : -0.03; y <= 0.03; y += 0.005)
    for (let x = -0.014; x <= 0.034; x += 0.004) {
     // every place where it cannot go further forwards. Something behind the grip (a stock, a bar) may be in the way of coming from there
     let was = false;
     for (let z = -0.045; z <= 0.05; z += 0.003) {
      const p = [O[0] + x * s, O[1] + y, O[2] + z], d = seen(f, q, p, s), free = palmGap(d) >= -SOFT;
      if (free && !was && z > -0.045) C.push({q: q.clone(), p, s: palmTouch(d) - Math.abs(ry) * 0.12 - Math.abs(rx + 0.15) * 0.1});
      was = free;
     }
    }
  }
 C.sort((a, b) => b.s - a.s);
 if (process.env.SEE) console.log('right', C.length, 'places, best', C[0]?.s, C[0]?.p);
 let best = null;
 for (const c of C.filter((c, i) => i < 400 || i % 5 === 0).slice(0, 900)) { const R = new V.Matrix4().makeRotationFromQuaternion(c.q).elements, r = finish(seen(f, c.q, c.p, s), c, (x, y, z) => s * (R[0] * x * s + R[4] * y + R[8] * z + c.p[0] - O[0]), s > 0, 0.35); if (r) r.s += c.p[1] * 6; if (r && (!best || r.s > best.s)) best = r; }
 return best;
}
const basis = (z, y) => { y.addScaledVector(z, -y.dot(z)).normalize(); return new V.Quaternion().setFromRotationMatrix(new V.Matrix4().makeBasis(new V.Vector3().crossVectors(y, z), y, z)); };
function under(f, h2) {
 const C = [];
 for (const ph of [0.1, 0.3, 0.5, 0.7])
  for (const k of [0.15, 0.4, 0.65]) {
   const z = new V.Vector3(-Math.cos(ph), -Math.sin(ph), k).normalize(), q = basis(z, new V.Vector3(0, 0, -1)), up = new V.Vector3(1, 0, 0).applyQuaternion(q), side = new V.Vector3(0, 0, 1).applyQuaternion(q);
   for (let al = -0.05; al <= 0.05; al += 0.01)
    for (let sd = -0.045; sd <= 0.03; sd += 0.005) {
     let last = null;
     const at = t => [h2[0] + side.x * sd + up.x * t, h2[1] + side.y * sd + up.y * t, h2[2] + al + side.z * sd + up.z * t];
     for (let t = -0.075; t <= 0.03; t += 0.003) { if (palmGap(seen(f, q, at(t), -1)) < -SOFT) break; last = t; }
     if (last === null || last > 0.027) continue;
     C.push({q, p: at(last), s: palmTouch(seen(f, q, at(last), -1)) - Math.abs(al) * 1.5 - Math.abs(ph - 0.4) * 0.06});
    }
  }
 C.sort((a, b) => b.s - a.s);
 let best = null;
 for (const c of C.slice(0, 700)) { const r = finish(seen(f, c.q, c.p, -1), c, null, false, 0.1); if (r && (!best || r.s > best.s)) best = r; }
 return best;
}
/** the right hand as it lies on the gun, as a solid too */
function handSolid(h) {
 F.frames(h.pose, FR);
 const S = [], R = new V.Matrix4().compose(new V.Vector3(...h.p), h.q, new V.Vector3(1, 1, 1)), add = (x, y, z, r) => { v.set(x, y, z).applyMatrix4(R); S.push([v.x, v.y, v.z, r]); };
 for (const b of PALM) add(...b);
 for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
  const M = FR[2 + i * 3 + j].elements, len = i < 4 ? BONE[i][j] : THUMB.len[j], r0 = i < 4 ? THICK[i][j] : THUMB.r[j], r1 = i < 4 ? THICK[i][j + 1] : THUMB.r[j + 1];
  for (let n = 0; n < 5; n++) { const t = n / 4 * (j === 2 ? len - r1 : len); add(M[12] - M[8] * t, M[13] - M[9] * t, M[14] - M[10] * t, r0 + (r1 - r0) * (t / len)); }
 }
 return (x, y, z) => { let m = 9; for (const b of S) m = Math.min(m, Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]); return m; };
}
function round(f, R) {
 const hs = handSolid(R), both = (x, y, z) => Math.min(f(x, y, z), hs(x, y, z)), C = [];
 for (const yaw of [0.35, 0.6, 0.85])
  for (const rx of [-0.3, -0.1, 0.1]) {
   const q = new V.Quaternion().setFromEuler(new V.Euler(rx, -yaw, 0, 'YXZ')), in_ = new V.Vector3(1, 0, 0).applyQuaternion(q), fw = new V.Vector3(0, 0, -1).applyQuaternion(q);
   for (let y = -0.03; y <= 0.005; y += 0.006)
    for (let z = -0.02; z <= 0.05; z += 0.007) {
     let last = null;
     const at = t => [R.p[0] + in_.x * t - fw.x * z, R.p[1] + y + in_.y * t, R.p[2] + in_.z * t - fw.z * z];
     for (let t = -0.09; t <= 0.02; t += 0.003) { if (palmGap(seen(both, q, at(t), -1)) < -SOFT) break; last = t; }
     if (last === null) continue;
     C.push({q, p: at(last), s: palmTouch(seen(both, q, at(last), -1)) + y});
    }
  }
 C.sort((a, b) => b.s - a.s);
 let best = null;
 for (const c of C.slice(0, 160)) { const r = finish(seen(both, c.q, c.p, -1), c, null, false, 0.1); if (r && (!best || r.s > best.s)) best = r; }
 return best;
}
const row = h => h && [...h.p, h.q.x, h.q.y, h.q.z, h.q.w, ...h.pose].map((x, i) => +x.toFixed(i < 7 ? 4 : 3));
module.exports = {IDS};
if (require.main === module)
 L.run(async b => {
  if (!process.env.NB) L.build();
  const read = () => eval('(' + fs.readFileSync(OUT, 'utf8').replace(/^[\s\S]*?GRIPS = /, '').replace(/;\s*$/, '') + ')');
  const mine = {}, p = await L.page(b, 200, 120), ids = process.argv[2] ? process.argv[2].split(',') : IDS;
  for (const id of ids) {
   const t0 = Date.now(), {T, h2} = await p.evaluate(`(${triangles})('${id}', 0)`);
   const z0 = Math.min(-0.16, h2 ? h2[2] - 0.17 : 0),
    f = solid(T, [-0.11, -0.2, z0], [0.11, 0.17, 0.17]);
   if (process.env.SEE) {
    // a picture in letters: the gun cut through the middle, and across at the grip
    for (let y = 0.12; y > -0.16; y -= 0.008) { let q = ''; for (let z = z0; z < 0.16; z += 0.005) q += f(0.0011, y, z) < 0 ? '#' : f(0.0011, y, z) < 0.004 ? '.' : ' '; console.log(q); }
    for (let x = -0.04; x < 0.04; x += 0.004) { let q = ''; for (let z = z0; z < 0.16; z += 0.005) q += f(x, -0.03, z) < 0 ? '#' : ' '; console.log(q); }
    fs.writeFileSync(path.join(__dirname, '../test/out/' + id + '.json'), JSON.stringify({T, h2}));
   }
   const R = right(f), l = /smg|flamer/.test(id) ? right(f, -1, h2) : h2 ? under(f, h2) : R && round(f, R);
   mine[id] = [row(l), row(R)];
   console.log(id, T.length / 9, 'right', R && R.parts.map(x => x.toFixed(2)).join(' '), 'left', l && l.parts.map(x => x.toFixed(2)).join(' '), Date.now() - t0, 'ms');
  }
  const old = {...read(), ...mine};
  fs.writeFileSync(OUT, '// Written by tools/grips.cjs. Do not edit by hand: run  node tools/grips.cjs  after changing the shape of a gun or of the hand.\n// For every gun the left hand, then the right: where it is, how it is turned, and its 20 joints\nexport const GRIPS = {\n' + IDS.filter(i => old[i]).map(i => ` ${i}: ${JSON.stringify(old[i])}`).join(',\n') + '\n};\n');
 });
