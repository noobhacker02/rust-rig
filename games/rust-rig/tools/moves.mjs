// Recorded movements for our own bodies. Reads glTF files and writes them the way src/moves.js wants them: assets/moves.bin
//   git clone --depth 1 https://github.com/scottpetrovic/mesh2motion-app      (made with 342da14 of 29 Nov 2026; movements: CC0, see LICENSE-CC0.MD there)
//   node tools/moves.mjs <that folder>/static/assets/human/animations [--show]
// Only the movements are taken, nothing of the figures. The files are data: nothing in that folder is ever run.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import * as V from 'three';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
await MeshoptDecoder.ready;
const HERE = fileURLToPath(new URL('..', import.meta.url)),
 DIR = process.argv[2];
if (!DIR || !existsSync(DIR)) throw Error('Where are the movements? node tools/moves.mjs <folder with the .glb files>');
/** name here: [file, loop, pictures a second]. A loop starts with the left foot as far in front as it gets */
const LIST = {
 zstand1: ['zombie-idle', 1, 15],
 zstand2: ['zombie-idle-2', 1, 15],
 zhurt: ['idle-hurt', 1, 15],
 ztired: ['tired-hunched', 1, 15],
 zwalk1: ['zombie-walk', 2, 24],
 zwalk2: ['zombie-walk-2', 2, 20],
 zwalk3: ['zombie-walk-3', 2, 20],
 zdrunk: ['drunk-walk', 2, 20],
 zlimp: ['walk-injured', 2, 20],
 zrun: ['zombie-run', 2, 30],
 zsprint: ['sprint', 2, 30],
 zclaw: ['zombie-scratch', 0, 24],
 zyell: ['zombie-yell', 0, 15],
 zrise: ['zombie-rise', 0, 20]
};
// ---------------------------------------------------------------- reading a glTF file
const CT = {
  5120: ['getInt8', 1, 127],
  5121: ['getUint8', 1, 255],
  5122: ['getInt16', 2, 32767],
  5123: ['getUint16', 2, 65535],
  5125: ['getUint32', 4, 1],
  5126: ['getFloat32', 4, 1]
 },
 NC = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16};
function load(f) {
 const b = readFileSync(f),
  n = b.readUInt32LE(12),
  j = JSON.parse(b.subarray(20, 20 + n).toString('utf8')),
  bin = b.subarray(20 + n + 8);
 const view = j.bufferViews.map(v => {
  const e = v.extensions?.EXT_meshopt_compression;
  if (!e) return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
  const out = new Uint8Array(e.count * e.byteStride);
  MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, bin.subarray(e.byteOffset || 0, (e.byteOffset || 0) + e.byteLength), e.mode, e.filter);
  return out;
 });
 const acc = i => {
  const a = j.accessors[i],
   [get, k, top] = CT[a.componentType],
   c = NC[a.type],
   v = view[a.bufferView],
   st = j.bufferViews[a.bufferView].byteStride || k * c,
   dv = new DataView(v.buffer, v.byteOffset, v.byteLength),
   o = new Float32Array(a.count * c);
  for (let r = 0; r < a.count; r++) for (let q = 0; q < c; q++) o[r * c + q] = dv[get]((a.byteOffset || 0) + r * st + q * k, true) / (a.normalized ? top : 1);
  return o;
 };
 return {j, acc};
}
function open(f) {
 const {j, acc} = load(f),
  nodes = j.nodes.map(n => {
   const o = new V.Object3D();
   o.name = n.name;
   if (n.translation) o.position.fromArray(n.translation);
   if (n.rotation) o.quaternion.fromArray(n.rotation);
   if (n.scale) o.scale.fromArray(n.scale);
   return o;
  });
 j.nodes.forEach((n, i) => (n.children || []).forEach(c => nodes[i].add(nodes[c])));
 const root = new V.Object3D();
 // our people look along -z, theirs along +z
 root.rotation.y = Math.PI;
 j.scenes[j.scene || 0].nodes.forEach(i => root.add(nodes[i]));
 const tr = (j.animations?.[0]?.channels || []).map(c => {
  const s = j.animations[0].samplers[c.sampler];
  return {n: nodes[c.target.node], p: c.target.path, t: acc(s.input), v: acc(s.output), st: s.interpolation === 'STEP'};
 });
 const q0 = new V.Quaternion(),
  q1 = new V.Quaternion(),
  by = Object.fromEntries(nodes.map(n => [n.name, n]));
 return {
  dur: Math.max(0, ...tr.map(t => t.t[t.t.length - 1])),
  at(t) {
   for (const c of tr) {
    const n = c.t.length;
    let i = 0;
    while (i < n - 2 && c.t[i + 1] <= t) i++;
    const h = Math.min(n - 1, i + 1),
     k = n < 2 || c.st ? 0 : Math.min(1, Math.max(0, (t - c.t[i]) / (c.t[h] - c.t[i] || 1)));
    if (c.p === 'rotation') c.n.quaternion.copy(q0.fromArray(c.v, i * 4).slerp(q1.fromArray(c.v, h * 4), k));
    else {
     const o = c.p === 'scale' ? c.n.scale : c.n.position;
     o.set(...[0, 1, 2].map(x => c.v[i * 3 + x] * (1 - k) + c.v[h * 3 + x] * k));
    }
   }
   root.updateMatrixWorld(true);
  },
  p: b => new V.Vector3().setFromMatrixPosition(by[b].matrixWorld),
  q: b => new V.Quaternion().setFromRotationMatrix(new V.Matrix4().extractRotation(by[b].matrixWorld))
 };
}
// ---------------------------------------------------------------- what our bodies need to know
const SD = ['l', 'r'],
 frame = (up, right) => {
  const y = up.clone().normalize(),
   z = new V.Vector3().crossVectors(right, y).normalize();
  return new V.Quaternion().setFromRotationMatrix(new V.Matrix4().makeBasis(new V.Vector3().crossVectors(y, z), y, z));
 },
 mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
/** the figure at this moment: points, and turns against the pose at rest */
const look = (c, R) => {
 const P = {
  hip: mid(c.p('thigh_l'), c.p('thigh_r')),
  sh: SD.map(s => c.p('upperarm_' + s)),
  el: SD.map(s => c.p('lowerarm_' + s)),
  wr: SD.map(s => c.p('hand_' + s))
 };
 Object.assign(P, {
  th: SD.map(s => c.p('thigh_' + s)),
  kn: SD.map(s => c.p('calf_' + s)),
  an: SD.map(s => c.p('foot_' + s)),
  toe: SD.map(s => c.p('ball_' + s))
 });
 P.chest = frame(mid(...P.sh).sub(P.hip), P.sh[1].clone().sub(P.sh[0]));
 for (const [k, b] of Object.entries({pel: 'pelvis', head: 'head', fl: 'foot_l', fr: 'foot_r', cl: 'calf_l', cr: 'calf_r'})) P[k] = c.q(b);
 if (R) for (const k of ['chest', 'pel', 'head', 'fl', 'fr', 'cl', 'cr']) P[k].multiply(R[k].clone().invert());
 return P;
};
const r0 = open(DIR + '/rest-pose.glb');
r0.at(0);
const REST = look(r0),
 LEG = REST.th[0].distanceTo(REST.kn[0]) + REST.kn[0].distanceTo(REST.an[0]),
 AN = REST.an[0].y;
if (Math.abs(REST.hip.x) > 0.02 || REST.sh[1].x < 0.05) throw Error('This figure stands the wrong way round');
const NCH = 42;
/** one moment as 42 numbers, all lengths in legs. Written down in src/moves.js */
function moment(c, t) {
 c.at(t);
 const P = look(c, REST),
  o = [],
  v = a => o.push(a.x, a.y, a.z),
  q = a => (a.w < 0 ? o.push(-a.x, -a.y, -a.z) : o.push(a.x, a.y, a.z)),
  inC = P.chest.clone().invert();
 v(
  P.hip
   .clone()
   .sub(new V.Vector3(0, AN + LEG, 0))
   .divideScalar(LEG)
 );
 q(P.pel);
 q(P.chest);
 q(P.head);
 for (const i of [0, 1])
  v(
   P.an[i]
    .clone()
    .sub(new V.Vector3(0, AN, 0))
    .divideScalar(LEG)
  );
 for (const i of [0, 1]) v(new V.Vector3(0, 0, -1).applyQuaternion(i ? P.fr : P.fl));
 // which way the knee bends: seen from the line between hip and ankle, and for a straight leg from the shin itself
 for (const i of [0, 1]) {
  const l = P.an[i].clone().sub(P.th[i]).normalize(),
   k = P.kn[i].clone().sub(P.th[i]),
   b = new V.Vector3(0, 0, -1).applyQuaternion(i ? P.cr : P.cl);
  k.addScaledVector(l, -k.dot(l));
  b.addScaledVector(l, -b.dot(l)).normalize();
  v(k.addScaledVector(b, 0.02).normalize());
 }
 for (const i of [0, 1]) v(P.el[i].clone().sub(P.sh[i]).normalize().applyQuaternion(inC));
 for (const i of [0, 1]) v(P.wr[i].clone().sub(P.el[i]).normalize().applyQuaternion(inC));
 // the balls of the feet: only needed here, they are not written down
 for (const i of [0, 1])
  v(
   P.toe[i]
    .clone()
    .sub(new V.Vector3(0, REST.toe[i].y, 0))
    .divideScalar(LEG)
  );
 // nothing lies deeper than the ground: hips 9 cm, knees 5, hands and elbows 4 above it
 const up =
  Math.max(
   0,
   ...P.an.map(p => AN - p.y),
   ...P.toe.map((p, i) => REST.toe[i].y - p.y),
   0.09 - P.hip.y,
   ...P.kn.map(p => 0.05 - p.y),
   ...P.wr.map(p => 0.04 - p.y),
   ...P.el.map(p => 0.04 - p.y)
  ) / LEG;
 return {o, up};
}
const ARE_POS = i => i < 3 || (i >= 12 && i < 18) || i >= NCH;
// ---------------------------------------------------------------- all of them
const head = [],
 data = [];
for (const [name, [file, loop, fps]] of Object.entries(LIST)) {
 const c = open(`${DIR}/${file}.glb`),
  N = Math.max(2, Math.round(c.dur * fps)),
  shots = Array.from({length: N + 1}, (_, i) => moment(c, (c.dur * i) / N)),
  rows = shots.map(m => m.o);
 // what lies in the ground is lifted, softly: the most that is needed within four pictures
 const sunk = Math.max(...shots.map(m => m.up));
 if (sunk > 0.02)
  rows.forEach((r, i) => {
   let up = 0,
    w = 0;
   for (let k = -6; k <= 6; k++) {
    let m = 0;
    for (let q = -4; q <= 4; q++) m = Math.max(m, shots[Math.max(0, Math.min(N, i + k + q))].up);
    const g = Math.exp((-k * k) / 8);
    up += m * g;
    w += g;
   }
   for (const k of [1, 13, 16, NCH + 1, NCH + 4]) r[k] += up / w;
  });
 // quaternions with the same sign as their neighbour, so that nothing flips on the way
 const h = {n: name, f: loop ? N : N + 1, s: +c.dur.toFixed(3), loop: loop ? 1 : 0};
 const gap = Math.max(...rows[0].map((x, k) => (ARE_POS(k) ? Math.abs(x - rows[N][k]) : 0)));
 if (loop) {
  // the end meets the beginning: what is missing is spread over the last third
  const d = rows[0].map((x, k) => x - rows[N][k]);
  for (let i = 0; i <= N; i++) {
   const k = Math.max(0, (i / N - 0.66) / 0.34),
    e = k * k * (3 - 2 * k);
   for (let x = 0; x < rows[i].length; x++) rows[i][x] += d[x] * e;
  }
  rows.pop();
 }
 if (loop === 2) {
  // The planted foot has to go back at the speed of the body, always the same. Where a recording limps, its feet slide and its body
  // does not lurch. So: how far the planted foot really goes from picture to picture, and the whole figure moves by what is missing.
  const low = [0, 1].map(f => [12 + f * 3, NCH + f * 3].map(k => ({k, lo: Math.min(...rows.map(r => r[k + 1]))}))).flat(),
   // the speed of feet that are surely down: what counts while both are in the air
   sure = low
    .flatMap(({k, lo}) =>
     rows
      .map((p, i) => [p, rows[(i + 1) % N]])
      .filter(([p, q]) => p[k + 1] < lo + 0.02 && q[k + 1] < lo + 0.02)
      .map(([p, q]) => q[k + 2] - p[k + 2])
    )
    .sort((a, b) => a - b),
   usual = sure[sure.length >> 1],
   go = (i, ax) => {
    const p = rows[i],
     q = rows[(i + 1) % N];
    let w = 0.12,
     s = ax ? usual * 0.12 : 0;
    for (const {k, lo} of low) {
     // a foot that is dragged along is on the ground too, but it carries nothing: it goes the other way
     const off = (q[k + 2] - p[k + 2]) / usual - 1,
      g = Math.exp(-(p[k + 1] + q[k + 1] - 2 * lo) / 0.03 - off * off * 1.2);
     w += g;
     s += g * (q[k + ax] - p[k + ax]);
    }
    return s / w;
   },
   gz = rows.map((_, i) => go(i, 2)),
   gx = rows.map((_, i) => go(i, 0));
  h.way = +gz.reduce((a, b) => a + b, 0).toFixed(3);
  const drift = gx.reduce((a, b) => a + b, 0);
  let oz = 0,
   ox = 0;
  const off = rows.map((_, i) => {
   const r = [ox, oz];
   ox += drift / N - gx[i];
   oz += h.way / N - gz[i];
   return r;
  });
  for (const x of [0, 1]) {
   const m = off.reduce((a, r) => a + r[x], 0) / N;
   for (const r of off) r[x] -= m;
  }
  h.lurch = +(Math.max(...off.map(r => r[1])) - Math.min(...off.map(r => r[1]))).toFixed(3);
  rows.forEach((r, i) => {
   for (const k of [0, 12, 15, NCH, NCH + 3]) {
    r[k] += off[i][0];
    r[k + 2] += off[i][1];
   }
  });
  // starts with the left foot in front
  let k = 0;
  for (let i = 1; i < N; i++) if (rows[i][14] - rows[i][2] < rows[k][14] - rows[k][2]) k = i;
  rows.push(...rows.splice(0, k));
 }
 head.push(h);
 for (let x = 0; x < NCH; x++) for (const r of rows) data.push(Math.max(-32767, Math.min(32767, Math.round(r[x] * (ARE_POS(x) ? 8192 : 32000)))));
 if (process.argv.includes('--show'))
  console.log(
   name.padEnd(8),
   file.padEnd(16),
   c.dur.toFixed(2) + ' s',
   'gap',
   gap.toFixed(3),
   'was sunk',
   sunk.toFixed(2),
   loop === 2 ? `way ${h.way} legs = ${((h.way * LEG) / c.dur).toFixed(2)} m/s, lurches ${(h.lurch * LEG * 100).toFixed(0)} cm` : '',
   'lowest',
   Math.min(...rows.map(r => Math.min(r[13], r[16]))).toFixed(3)
  );
}
const txt = Buffer.from(JSON.stringify({wide: +(REST.an[1].x / LEG).toFixed(4), list: head}));
const pad = Buffer.alloc((4 - (txt.length % 4)) % 4, 32),
 len = Buffer.alloc(4);
len.writeUInt32LE(txt.length + pad.length);
const out = Buffer.concat([len, txt, pad, Buffer.from(Int16Array.from(data).buffer)]);
writeFileSync(HERE + 'assets/moves.bin', out);
console.log(
 head.length,
 'movements,',
 head.reduce((a, h) => a + h.s, 0).toFixed(0),
 's,',
 Math.round(out.length / 1024),
 'KB. Leg',
 LEG.toFixed(3),
 'ankle',
 AN.toFixed(3)
);
