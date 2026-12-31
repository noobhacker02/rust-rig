// What the guns look like, shots, tracers, holes, sparks, empty shells and confetti.
import {T, scene, now, cast, rayWall, Q, smash} from './world.js';
import {glowTex} from './textures.js';
import {HOUSE} from './mapdata.js';
import {form, coat, PAINT, RUBBER, WOODY, METAL} from './forms.js';
import {GUNS, CFG, PAINTS} from './config.js';
import {push as pushLimp} from './limp.js';
import {play} from './sound.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), S = Math.PI / 2;
const STEEL = 0x55606e, DARK = 0x2a2e35, NUT = 0x6b3416, RED = 0x7d2f1c, BR = 0xd9a24a, HOLE = 0x050505, W = Math.PI;
/** a line from behind to the front: rods, rings and holes of a barrel at height y */
const bar = (x, y, z0, z1, r, c = STEEL, n = 18, r2 = r) => ['rod', METAL, c, [x, y, (z0 + z1) / 2], [-S, 0, 0], z0 - z1, r, r2, n];
const mouth = (x, y, z, r, c = STEEL) => [['ring', METAL, c, [x, y, z], [0, 0, 0], r, r * 0.3], ['rod', RUBBER, HOLE, [x, y, z - 0.012], [S, 0, 0], 0.03, r * 0.8]];
const screw = (y, z, w, r = 0.035) => [-1, 1].map(s => ['dome', METAL, BR, [s * w, y, z], [0, 0, -s * S], r * 2, r * 0.7]);
const guard = (y, z, r) => [['ring', METAL, BR, [0, y, z], [0, S, 0], r, 0.026], ['side', METAL, DARK, [0, 0, 0], [0, 0, 0], [[-z - 0.02, y + r * 0.9], [-z + 0.05, y + r * 0.9], [-z + 0.09, y - r * 0.3], [-z + 0.05, y - r * 0.45], [-z + 0.03, y]], 0.05, 0.012]];
/** origin: the right hand. -z: where it shoots. Outlines are [forward, up] */
export const LOOKS = {
 shotgun: {muzzle: V(0, 0.32, -3.4), grip: V(0, -0.08, 0.12), fore: V(0, 0.05, -1.5), parts: [
  ...[-0.095, 0.095].flatMap(x => [bar(x, 0.32, -0.5, -3.36, 0.105, STEEL, 20, 0.088), bar(x, 0.32, -0.5, -0.86, 0.118, DARK), bar(x, 0.32, -3.22, -3.37, 0.104), ...mouth(x, 0.32, -3.37, 0.082), ['side', METAL, DARK, [x * 0.95, 0, 0], [0, 0, 0], [[-0.16, 0.38], [-0.02, 0.4], [-0.09, 0.62], [-0.22, 0.66], [-0.27, 0.6], [-0.18, 0.56]], 0.07, 0.016]]),
  ['box', METAL, DARK, [0, 0.415, -2], [0, 0, 0], 0.05, 0.03, 2.7, 0.01], ['ball', METAL, BR, [0, 0.46, -3.28], [0, 0, 0], 0.075],
  ['side', METAL, STEEL, [0, 0, 0], [0, 0, 0], [[0.98, 0.44], [0.98, 0.14], [0.7, 0.07], [0.2, 0.05], [-0.1, 0.1], [-0.22, 0.26], [-0.16, 0.39], [0.1, 0.45]], 0.33, 0.04], ...screw(0.2, -0.75, 0.165), ...screw(0.26, -0.15, 0.165, 0.045), ['rod', METAL, BR, [0, 0.16, -0.5], [0, 0, S], 0.35, 0.05],
  ['side', WOODY, NUT, [0, 0, 0], [0, 0, 0], [[0.98, 0.22], [2.15, 0.24], [2.28, 0.18], [2.1, 0.08], [1.5, 0.02], [0.98, 0.05]], 0.36, 0.09], ['box', METAL, BR, [0, 0.2, -2.2], [0, 0, 0], 0.3, 0.12, 0.07, 0.02],
  ['side', WOODY, NUT, [0, 0, 0], [0, 0, 0], [[0.02, 0.34], [-0.25, 0.27], [-0.62, 0.12], [-1.55, 0.02], [-1.6, -0.3], [-1.55, -0.62], [-1.1, -0.44], [-0.55, -0.2], [-0.3, -0.22], [-0.12, -0.1], [0.05, 0.06]], 0.26, 0.1, true], ['side', RUBBER, 0x5a2018, [0, 0, 0], [0, 0, 0], [[-1.52, 0.03], [-1.66, 0], [-1.68, -0.3], [-1.64, -0.64], [-1.5, -0.6], [-1.54, -0.3]], 0.27, 0.05],
  ...guard(-0.06, -0.3, 0.15), ['ring', METAL, BR, [0, -0.42, 1.05], [0, S, 0], 0.07, 0.02]]},
 revolver: {muzzle: V(0, 0.36, -1.5), grip: V(0, -0.12, 0.08), fore: V(-0.05, -0.16, 0.1), parts: [
  bar(0, 0.37, -0.42, -1.5, 0.1, STEEL, 8), bar(0, 0.23, -0.5, -1.3, 0.055, DARK), ['box', METAL, STEEL, [0, 0.29, -0.98], [0, 0, 0], 0.07, 0.1, 1, 0.02], ...mouth(0, 0.37, -1.5, 0.066), ['side', METAL, BR, [0, 0, 0], [0, 0, 0], [[1.32, 0.45], [1.46, 0.45], [1.44, 0.56], [1.36, 0.53]], 0.04, 0.01],
  bar(0, 0.27, 0, -0.42, 0.225, STEEL, 24), bar(0, 0.27, -0.4, -0.45, 0.2, DARK, 24), ...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i * W / 3 + W / 6, x = Math.cos(a), y = Math.sin(a); return [['pill', METAL, HOLE, [x * 0.225, 0.27 + y * 0.225, -0.27], [S, 0, 0], 0.18, 0.045], ['rod', METAL, BR, [x * 0.13, 0.27 + y * 0.13, -0.455], [S, 0, 0], 0.02, 0.05]]; }),
  ['side', METAL, DARK, [0, 0, 0], [0, 0, 0], [[0.5, 0.56], [0.5, 0.47], [0.02, 0.5], [-0.02, 0.06], [0.5, 0.05], [0.52, -0.04], [0.02, -0.06], [-0.2, 0.02], [-0.26, 0.24], [-0.2, 0.46], [-0.06, 0.57]], 0.15, 0.03],
  ['side', METAL, STEEL, [0, 0, 0], [0, 0, 0], [[-0.08, 0.44], [-0.02, 0.6], [-0.12, 0.7], [-0.3, 0.72], [-0.32, 0.66], [-0.2, 0.6], [-0.22, 0.44]], 0.09, 0.02], ['side', WOODY, RED, [0, 0, 0], [0, 0, 0], [[0.02, 0.05], [-0.2, 0.14], [-0.3, 0.02], [-0.33, -0.22], [-0.46, -0.52], [-0.4, -0.66], [-0.18, -0.64], [-0.1, -0.4], [-0.04, -0.14]], 0.26, 0.09, true], ...screw(-0.2, 0.2, 0.13, 0.05), ...guard(-0.13, -0.16, 0.14)]},
 tommy: {muzzle: V(0, 0.3, -2.75), grip: V(0, -0.1, 0.1), fore: V(0, 0, -1.55), parts: [
  bar(0, 0.3, -0.9, -2.4, 0.075, DARK, 14), ...[0, 1, 2, 3, 4, 5].map(i => ['ring', METAL, STEEL, [0, 0.3, -1.1 - i * 0.16], [0, 0, 0], 0.1, 0.022]), bar(0, 0.3, -2.35, -2.75, 0.11, STEEL, 14), ...mouth(0, 0.3, -2.75, 0.07),
  ['box', METAL, STEEL, [0, 0.27, -0.42], [0, 0, 0], 0.27, 0.34, 1.15, 0.05], ['box', METAL, DARK, [0, 0.47, -0.4], [0, 0, 0], 0.08, 0.07, 0.6, 0.02], ['ball', METAL, BR, [0, 0.55, -0.5], [0, 0, 0], 0.07], ['box', METAL, DARK, [0.14, 0.33, -0.4], [0, 0, 0], 0.02, 0.1, 0.4, 0.01],
  ['rod', METAL, DARK, [0, -0.17, -0.66], [S, 0, 0], 0.27, 0.4, 0.4, 28], ['rod', METAL, BR, [0, -0.17, -0.66], [S, 0, 0], 0.3, 0.12, 0.12, 18], ['ring', METAL, STEEL, [0, -0.17, -0.8], [0, 0, 0], 0.33, 0.035], ['ring', METAL, STEEL, [0, -0.17, -0.52], [0, 0, 0], 0.33, 0.035],
  ['side', WOODY, RED, [0, 0, 0], [0, 0, 0], [[1.3, 0.2], [1.95, 0.2], [2, 0.1], [1.72, -0.02], [1.66, -0.3], [1.5, -0.32], [1.48, -0.02], [1.3, 0.05]], 0.2, 0.06], ['side', WOODY, RED, [0, 0, 0], [0, 0, 0], [[0.02, 0.12], [-0.2, 0.14], [-0.3, -0.1], [-0.38, -0.5], [-0.16, -0.54], [-0.06, -0.2]], 0.2, 0.07, true],
  ['side', WOODY, RED, [0, 0, 0], [0, 0, 0], [[-0.12, 0.38], [-0.5, 0.3], [-1.35, 0.14], [-1.4, -0.16], [-1.36, -0.5], [-0.9, -0.22], [-0.4, 0.06], [-0.12, 0.12]], 0.2, 0.08, true], ...guard(-0.02, -0.2, 0.12), ...screw(0.2, -0.1, 0.135), ...screw(0.2, -0.8, 0.135)]},
 blunder: {muzzle: V(0, 0.34, -2.75), grip: V(0, -0.08, 0.12), fore: V(0, 0.05, -1.35), parts: [
  ['lathe', METAL, BR, [0, 0.34, -0.5], [-S, 0, 0], [[0.02, 0], [0.2, 0], [0.2, 0.18], [0.16, 0.24], [0.14, 1.3], [0.17, 1.65], [0.28, 2], [0.42, 2.24], [0.46, 2.26], [0.43, 2.3], [0.36, 2.22], [0.2, 1.8], [0.02, 1.7]].reverse()], ['rod', RUBBER, HOLE, [0, 0.34, -2.35], [S, 0, 0], 0.03, 0.2],
  ...[-1.05, -1.75].map(z => ['ring', METAL, DARK, [0, 0.34, z], [0, 0, 0], 0.155, 0.035]), ['side', METAL, STEEL, [0, 0, 0], [0, 0, 0], [[0.6, 0.42], [0.6, 0.1], [0.1, 0.05], [-0.14, 0.12], [-0.12, 0.36], [0.05, 0.44]], 0.31, 0.04], ['side', METAL, DARK, [0.17, 0, 0], [0, 0, 0], [[0.02, 0.3], [0.1, 0.55], [0.02, 0.72], [-0.12, 0.66], [-0.02, 0.56], [-0.08, 0.32]], 0.06, 0.015],
  ['side', WOODY, NUT, [0, 0, 0], [0, 0, 0], [[0.55, 0.22], [1.9, 0.24], [2, 0.18], [1.85, 0.08], [1.2, 0.02], [0.55, 0.05]], 0.34, 0.09], ['side', WOODY, NUT, [0, 0, 0], [0, 0, 0], [[0.02, 0.34], [-0.25, 0.27], [-0.62, 0.12], [-1.4, 0.04], [-1.46, -0.3], [-1.4, -0.66], [-1, -0.46], [-0.5, -0.2], [-0.2, -0.12], [0.05, 0.05]], 0.28, 0.1, true],
  ['side', METAL, BR, [0, 0, 0], [0, 0, 0], [[-1.36, 0.05], [-1.5, 0.02], [-1.52, -0.32], [-1.48, -0.68], [-1.34, -0.62], [-1.4, -0.3]], 0.29, 0.04], ...guard(-0.06, -0.26, 0.14), ...screw(0.24, -0.3, 0.155, 0.045)]},
 rifle: {muzzle: V(0, 0.34, -3.9), grip: V(0, -0.1, 0.12), fore: V(0, 0.05, -1.55), parts: [
  bar(0, 0.36, -0.7, -3.88, 0.092, DARK, 8, 0.082), bar(0, 0.2, -0.7, -3.3, 0.068, STEEL), bar(0, 0.2, -3.28, -3.36, 0.08, BR), ...mouth(0, 0.36, -3.88, 0.055, DARK), ['box', METAL, BR, [0, 0.28, -3.1], [0, 0, 0], 0.22, 0.3, 0.09, 0.03], ['side', METAL, BR, [0, 0, 0], [0, 0, 0], [[3.6, 0.44], [3.8, 0.44], [3.76, 0.56], [3.66, 0.53]], 0.035, 0.01], ['side', METAL, STEEL, [0, 0, 0], [0, 0, 0], [[1.05, 0.44], [1.35, 0.44], [1.1, 0.54], [1.04, 0.54]], 0.12, 0.015],
  ['side', METAL, BR, [0, 0, 0], [0, 0, 0], [[0.95, 0.46], [0.95, 0.09], [0.3, 0.03], [-0.05, 0.06], [-0.15, 0.2], [-0.12, 0.4], [0.1, 0.47]], 0.28, 0.045], ['box', METAL, DARK, [0.135, 0.3, -0.5], [0, 0, 0], 0.03, 0.12, 0.34, 0.012], ...screw(0.13, -0.3, 0.14), ...screw(0.15, -0.78, 0.14), ['side', METAL, STEEL, [0, 0, 0], [0, 0, 0], [[-0.02, 0.42], [-0.04, 0.58], [-0.2, 0.63], [-0.22, 0.57], [-0.13, 0.52], [-0.14, 0.4]], 0.08, 0.018],
  ['side', WOODY, RED, [0, 0, 0], [0, 0, 0], [[0.95, 0.28], [2.1, 0.27], [2.16, 0.2], [2.1, 0.1], [1.5, 0.05], [0.95, 0.07]], 0.31, 0.08], ['box', METAL, BR, [0, 0.19, -2.12], [0, 0, 0], 0.28, 0.2, 0.08, 0.03],
  ['side', WOODY, RED, [0, 0, 0], [0, 0, 0], [[0.02, 0.36], [-0.25, 0.27], [-0.6, 0.1], [-1.5, 0.04], [-1.58, -0.28], [-1.5, -0.58], [-1.05, -0.4], [-0.5, -0.17], [-0.2, -0.08], [0.02, 0.05]], 0.24, 0.09, true], ['side', METAL, BR, [0, 0, 0], [0, 0, 0], [[-1.46, 0.05], [-1.6, 0.03], [-1.62, -0.28], [-1.58, -0.6], [-1.44, -0.56], [-1.5, -0.28]], 0.25, 0.04],
  ...guard(-0.05, -0.36, 0.13), ['ring', METAL, DARK, [0, -0.15, 0.08], [0, S, 0], 0.2, 0.034]]}
};
/** the robot's own arms in front of its eyes, for each gun: the right one and the left one. White is painted in its own colour */
const arm = (from, to, right) => {
 const a = V(...from), d = to.clone().sub(a), l = d.length(), q = new T.Quaternion().setFromUnitVectors(V(0, 0, -1), d.clone().normalize()), s = right ? 1 : -1;
 const g = form([['lathe', PAINT, 0xffffff, [0, 0, -0.3], [S, 0, 0], [[0, l * 0.5], [0.24, l * 0.5], [0.25, 0.1], [0.215, 0.06], [0.215, 0], [0.24, -0.04], [0.2, -l * 0.24], [0.17, -l * 0.3], [0, -l * 0.3]].map(p => [p[0], p[1]]).reverse()], ['ring', METAL, BR, [0, 0, -l + 0.52], [0, 0, 0], 0.185, 0.045], ['rod', RUBBER, 0xe8e2d4, [0, 0, -l + 0.4], [S, 0, 0], 0.14, 0.2, 0.2], ['rod', RUBBER, 0x1c1d20, [0, 0, -l + 0.25], [S, 0, 0], 0.3, 0.1],
  ['box', RUBBER, 0x26282c, [s * 0.07, 0, -l + 0.06], [0, 0, 0], 0.2, 0.3, 0.34, 0.09], ...[0, 1, 2].flatMap(i => [['pill', METAL, 0x8d949c, [s * 0.1 - s * 0.02 * i, 0.13 - i * 0.1, -l - 0.08], [S, 0, s * 0.35], 0.16, 0.052], ['pill', RUBBER, 0x26282c, [-s * 0.06, 0.13 - i * 0.1, -l - 0.17], [0, 0, S], 0.16, 0.048]]), ['pill', RUBBER, 0x26282c, [-s * 0.08, 0.2, -l + 0.02], [S, s * 0.4, 0], 0.14, 0.055]].map(p => (p[0] === 'lathe' ? ['lathe', p[1], p[2], [0, 0, -l * 0.42], [-S, 0, 0], p[5]] : p)));
 return g.applyQuaternion(q).translate(a.x, a.y, a.z);
};
const std = coat(0xffffff, 0.8);
const own = coat(PAINTS[0], 0.45);
export const wear = i => own.userData.u.value.set(PAINTS[i]).multiplyScalar(0.75);
const geo = {};
export const gunMesh = k => { const m = new T.Mesh((geo[k] ||= form(LOOKS[k].parts)), std); m.castShadow = true; return m; };
export const viewModel = k => { const g = new T.Group(), L = LOOKS[k]; g.add(new T.Mesh((geo[k] ||= form(L.parts)), std), new T.Mesh((geo[k + 'R'] ||= arm([0.8, -0.95, 1.7], L.grip.clone().add(V(0.05, 0, 0.1)), true)), own), new T.Mesh((geo[k + 'L'] ||= arm([k === 'revolver' ? -1.1 : -1.25, -1.2, k === 'revolver' ? 1.5 : 0.5], L.fore.clone().add(V(-0.06, -0.12, 0.12)), false)), own)); return g; };
// ---- small things that fly: sparks, dust, shells, confetti. One mesh for all
const MAX = 700, bits = [], d = new T.Object3D(), col = new T.Color();
let bitM, holeM, holeI = 0, tracers = [], flash;
export const init = () => {
 initPuffs();
 bitM = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({roughness: 0.6}), MAX); bitM.setColorAt(0, col); bitM.count = 0; bitM.frustumCulled = false; scene.add(bitM);
 const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#000'); r.addColorStop(0.3, 'rgba(8,4,2,1)'); r.addColorStop(0.42, 'rgba(190,140,95,.8)'); r.addColorStop(0.6, 'rgba(20,10,5,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
 holeM = new T.InstancedMesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshStandardMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}), 200); holeM.count = 0; holeM.frustumCulled = false; holeM.receiveShadow = true; scene.add(holeM);
 const tg = new T.CylinderGeometry(0.035, 0.035, 1, 5).rotateX(S), tm = new T.MeshBasicMaterial({color: new T.Color(9, 7, 4), transparent: true, blending: T.AdditiveBlending, depthWrite: false});
 for (let i = 0; i < 40; i++) { const m = new T.Mesh(tg, tm.clone()); m.visible = false; scene.add(m); tracers.push({m, t: 9}); }
 // one light and two bright stars for every shot. The light is always there, only dark: a new light would make the game stutter
 flash = {l: new T.PointLight(0xffb464, 0, 46, 1.6), s: new T.Sprite(new T.SpriteMaterial({map: glowTex, color: 0xffc070, blending: T.AdditiveBlending, depthWrite: false})), t: 9}; flash.s.visible = false; scene.add(flash.l, flash.s);
};
const bit = (p, v, c, size, life, o = {}) => { if (bits.length >= MAX) bits.shift(); bits.push({p: p.clone(), v, c, s: size, t: life, life, r: V(Math.random() * 6, Math.random() * 6, 0), w: Math.random() * 16 - 8, g: 1, drag: 0, ...o}); };
// ---- dust and smoke: soft balls that grow and fade
const PUFFS = 160, puffs = []; let puffM;
const initPuffs = () => {
 const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(PUFFS * 3), 3)); g.setAttribute('look', new T.BufferAttribute(new Float32Array(PUFFS * 4), 4)); g.setAttribute('size', new T.BufferAttribute(new Float32Array(PUFFS), 1)); g.setDrawRange(0, 0);
 puffM = new T.Points(g, new T.ShaderMaterial({uniforms: {h: {value: 700}}, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 look; attribute float size; uniform float h; varying vec4 c; void main() { c = look; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(400., size * projectionMatrix[1][1] * h * .5 / max(.3, -p.z)); }', fragmentShader: 'varying vec4 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c.rgb, c.a * smoothstep(1., .1, d)); }'}));
 puffM.frustumCulled = false; const z = new T.Vector2(); puffM.onBeforeRender = r => { puffM.material.uniforms.h.value = r.getDrawingBufferSize(z).y; }; scene.add(puffM);
};
/** p: where, n: how many, f: how fast they spread, s: how big, a: how thick */
export const puff = (p, n = 6, f = 5, s = 1.6, a = 0.16, c = 0x5a4334, up = 1.5) => { for (let i = 0; i < n; i++) { if (puffs.length >= PUFFS) puffs.shift(); const w = Math.random() * 6.3, k = f * (0.4 + Math.random() * 0.6); puffs.push({p: p.clone(), v: V(Math.cos(w) * k, up * Math.random() * 2, Math.sin(w) * k), t: 0, l: 0.5 + Math.random() * 0.6, s: s * (0.6 + Math.random() * 0.7), a, c: new T.Color(c)}); } };
const drawPuffs = dt => {
 const g = puffM.geometry, P = g.attributes.position, L = g.attributes.look, Z = g.attributes.size;
 for (let i = puffs.length; i--; ) if ((puffs[i].t += dt / puffs[i].l) >= 1) puffs.splice(i, 1);
 puffs.forEach((q, i) => { q.v.multiplyScalar(Math.exp(-dt * 3.5)); q.p.addScaledVector(q.v, dt); P.setXYZ(i, q.p.x, q.p.y, q.p.z); L.setXYZW(i, q.c.r, q.c.g, q.c.b, q.a * (1 - q.t) * Math.min(1, q.t * 8)); Z.setX(i, q.s * (0.5 + q.t * 1.3)); });
 g.setDrawRange(0, puffs.length); P.needsUpdate = L.needsUpdate = Z.needsUpdate = true;
};
const R = a => (Math.random() - 0.5) * 2 * a;
export const sparks = (p, n, c, count = 6, f = 14) => { for (let i = 0; i < count; i++) bit(p, V(n.x * f + R(f * 0.7), n.y * f + R(f * 0.7) + 4, n.z * f + R(f * 0.7)), c, 0.1 + Math.random() * 0.1, 0.35 + Math.random() * 0.35); };
const PARTY = [0xff3b6b, 0x22c7ff, 0xffd23b, 0x7bff4a, 0xb45bff, 0xff8b2b];
export const confetti = (p, n = 90) => { for (let i = 0; i < n; i++) bit(p, V(R(20), 8 + Math.random() * 26, R(20)), PARTY[i % 6], 0.24, 1.6 + Math.random() * 1.6, {flat: 1, drag: 2.6, g: 0.16}); play('pop', p, 0.8, 90); };
const hole = (p, n) => { const i = holeI++ % 200; d.position.copy(p).addScaledVector(n, 0.02); d.lookAt(d.position.x + n.x, d.position.y + n.y, d.position.z + n.z); d.rotateZ(Math.random() * 6); d.scale.setScalar(0.6 + Math.random() * 0.5); d.updateMatrix(); holeM.setMatrixAt(i, d.matrix); holeM.count = Math.min(200, holeI); holeM.instanceMatrix.needsUpdate = true; };
const tracer = (a, b) => { const t = tracers.reduce((x, y) => (y.t > x.t ? y : x)); t.t = 0; t.a = a.clone(); t.b = b.clone(); t.l = a.distanceTo(b); t.m.lookAt(0, 0, 1); t.m.position.copy(a); t.m.lookAt(b); t.m.visible = true; };
// where a hider steps the floor answers like water: rings that grow and fade, a few drops
const RINGS = 72, rings = []; let ringM = null;
const makeRings = () => {
 const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
 for (const [r, w, a] of [[56, 5, 1], [40, 3, 0.45], [25, 2, 0.25]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.shadowColor = '#fff'; g.shadowBlur = 5; g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); }
 ringM = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: new T.CanvasTexture(c), blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false}), RINGS); ringM.frustumCulled = false; ringM.count = 0; scene.add(ringM);
};
/** k: how hard the foot comes down, 0 to 1 */
export const splash = (p, k) => {
 for (let i = 0; i < (k > 0.3 ? 2 : 1); i++) { if (rings.length >= RINGS) rings.shift(); rings.push({p: p.clone(), t: -i * 0.13, l: 0.8 + k * 0.7, s: 1.6 + k * 3.4, a: (0.3 + k * 1.5) * (i ? 0.6 : 1)}); }
 for (let i = 0; i < k * 7; i++) bit(p, V(R(4 + k * 5), 7 + k * 9 + R(3), R(4 + k * 5)), 0x9fd0ff, 0.07 + k * 0.05, 0.5);
};
const drawRings = dt => {
 if (!ringM) makeRings(); for (let i = rings.length; i--; ) if ((rings[i].t += dt) > rings[i].l) rings.splice(i, 1);
 let n = 0; for (const q of rings) { if (q.t < 0) continue; const f = q.t / q.l, s = q.s * (0.15 + 0.85 * (1 - (1 - f) ** 2)), a = q.a * (1 - f) ** 1.4; d.position.copy(q.p); d.rotation.set(0, 0, 0); d.scale.set(s, 1, s); d.updateMatrix(); ringM.setMatrixAt(n, d.matrix); ringM.setColorAt(n++, rc.setRGB(0.5 * a, 0.8 * a, a)); }
 ringM.count = n; ringM.instanceMatrix.needsUpdate = true; if (ringM.instanceColor) ringM.instanceColor.needsUpdate = true;
};
const rc = new T.Color();
/** the front of a shot: light and star */
export const muzzle = p => { flash.t = 0; flash.l.position.copy(p); flash.s.position.copy(p); flash.s.scale.setScalar(2.2 + Math.random()); flash.s.material.rotation = Math.random() * 6; puff(p, 4, 2, 1.1, 0.12, 0x8a7a6c, 1.2); };
export const shell = (p, right, c = 0xb01c14) => bit(p, V(right.x * 9 + R(2), 12 + R(3), right.z * 9 + R(2)), c, 0.16, 5, {shell: 1});
/**
 * One shot. from: eye, dir: where, tip: front of the gun, not: the collider of whoever shoots.
 * Gives back who was hit: Map(actor -> {n: pellets, p: place, part})
 */
export const fire = (k, from, dir, tip, not, crowd = []) => {
 const g = GUNS[k], hits = new Map(), up = Math.abs(dir.y) > 0.95 ? V(1, 0, 0) : V(0, 1, 0), r = V().crossVectors(dir, up).normalize(), u = V().crossVectors(r, dir);
 let nWood = 0;
 for (let i = 0; i < g.pellets; i++) {
  const a = Math.random() * Math.PI * 2, s = Math.sqrt(Math.random()) * g.spread, w = dir.clone().addScaledVector(r, Math.cos(a) * s).addScaledVector(u, Math.sin(a) * s).normalize(), h = cast(from, w, g.range, Q.shot, not), t = h ? h.timeOfImpact : g.range, p = from.clone().addScaledVector(w, t);
  // near is hit too: the body is a pillar, a little thicker than it looks
  { let near = null, nt = t; for (const c of crowd) {
   const x = c.p1.x - from.x, z = c.p1.z - from.z, f = w.x * w.x + w.z * w.z; let s = f > 1e-4 ? (x * w.x + z * w.z) / f : 0; s = Math.max(0, Math.min(t, s)); const y = Math.max(c.p1.y + c.rad, Math.min(c.p1.y + c.h - c.rad, from.y + w.y * s));
   s = Math.max(0, Math.min(t, x * w.x + (y - from.y) * w.y + z * w.z)); const q = from.clone().addScaledVector(w, s), m = V(c.p1.x, y, c.p1.z); if (s < nt && q.distanceTo(m) < c.rad + CFG.HitBigger && !rayWall(q, m)) { nt = s; near = c; }
  } if (near) { const q = from.clone().addScaledVector(w, nt), e = hits.get(near) || {n: 0, p: q}; tracer(tip, q); e.n++; hits.set(near, e); continue; } }
  tracer(tip, p);
  if (!h) continue;
  const n = V(h.normal.x, h.normal.y, h.normal.z), body = h.collider.parent(), o = body?.userData, f = CFG.ShotPush * (g.push || 1);
  if (o?.actor) { const e = hits.get(o.actor) || {n: 0, p}; e.n++; hits.set(o.actor, e); continue; }
  if (o?.prop) {
   body.applyImpulseAtPoint({x: w.x * f, y: w.y * f + f * 0.25, z: w.z * f}, p, true); { const v = body.linvel(), sp = Math.hypot(v.x, v.y, v.z); if (sp > 85) body.setLinvel({x: v.x * 85 / sp, y: v.y * 85 / sp, z: v.z * 85 / sp}, true); } o.prop.by = not?.parent()?.userData?.actor || null; o.prop.byT = now;
   sparks(p, n, o.prop.kind.brk || 0x7c5227, 4, 12); (o.prop.shot = (o.prop.shot || 0) + 1);
   if (o.prop.kind.brk && !o.prop.gone) { o.prop.gone = true; play('crash', p, 0.9, 110); puff(p, 6, 7, 1.6, 0.14, 0x9a8c7c); smash(o.prop, w); } else if (!o.prop.gone) play(o.prop.kind.snd, p, 0.4, 70);
   continue;
  }
  if (body?.isDynamic()) { body.applyImpulseAtPoint({x: w.x * f, y: f * 0.3, z: w.z * f}, p, true); continue; }
  hole(p, n); sparks(p, n, 0x6b452c, 5); if (nWood < 3) puff(p, 2, 2.5, 0.9, 0.16); if (nWood++ < 2) play('wood', p, 0.4, 60);
 }
 return hits;
};
export const step = dt => {
 for (let i = bits.length; i--; ) {
  const b = bits[i]; if ((b.t -= dt) < 0) { bits.splice(i, 1); continue; }
  b.v.y -= 110 * b.g * dt; if (b.drag) b.v.multiplyScalar(Math.exp(-b.drag * dt)); b.p.addScaledVector(b.v, dt); b.r.x += b.w * dt; b.r.y += b.w * 0.7 * dt;
  const f = !HOUSE.seed && b.p.z < -30 && b.p.y > 5.5 && Math.abs(b.p.x) < 22 ? 6.1 : 0.1; if (b.p.y < f) { b.p.y = f; if (b.shell && b.v.y < -14) play('tick', b.p, 0.25, 30, 1.6); b.v.y *= -0.35; b.v.x *= 0.5; b.v.z *= 0.5; b.w *= 0.4; if (Math.abs(b.v.y) < 3) b.v.y = 0; }
 }
};
export const draw = dt => {
 bits.forEach((b, i) => { d.position.copy(b.p); d.rotation.set(b.r.x, b.r.y, 0); const s = b.s * Math.min(1, b.t * 4); b.shell ? d.scale.set(s * 0.8, s * 0.8, s * 2) : b.flat ? d.scale.set(s, s * 0.08, s * 0.7) : d.scale.setScalar(s); d.updateMatrix(); bitM.setMatrixAt(i, d.matrix); bitM.setColorAt(i, col.set(b.c)); });
 drawRings(dt); drawPuffs(dt); bitM.count = bits.length; bitM.instanceMatrix.needsUpdate = true; if (bitM.instanceColor) bitM.instanceColor.needsUpdate = true;
 for (const t of tracers) if (t.m.visible) { t.t += dt; const k = Math.min(1, t.t / 0.07), L = Math.min(t.l, 9); t.m.position.lerpVectors(t.a, t.b, Math.min(1, k + L / 2 / Math.max(t.l, 0.1))); t.m.scale.z = L; t.m.material.opacity = 0.8 * (1 - k * 0.7); if (k >= 1) t.m.visible = false; }
 flash.t += dt; const f = Math.max(0, 1 - flash.t / 0.07); flash.l.intensity = 380 * f; flash.s.visible = f > 0; flash.s.material.opacity = f;
};
export const flashNow = () => Math.max(0, 1 - flash.t / 0.07);
