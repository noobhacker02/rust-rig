// What the guns look like, shots, tracers, holes, sparks, empty shells and confetti.
import {T, scene, now, cast, Q, shapeGeo, smash} from './world.js';
import {glowTex} from './textures.js';
import {GUNS, CFG} from './config.js';
import {push as pushLimp} from './limp.js';
import {play} from './sound.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), S = Math.PI / 2;
const BLUE = 0x27303f, WOOD = 0x5a2a14, BR = 0xb98532, Y = 0xd79a12, K = 0x17181a, GY = 0x4a4c50;
/** origin: the right hand. -z: where it shoots */
export const LOOKS = {
 shotgun: {muzzle: V(0, 0.3, -3.5), grip: V(0, -0.1, 0.1), fore: V(0, 0.05, -1.5), parts: [['cyl', -0.075, 0.3, -2.1, 0.13, 2.9, 0.13, BLUE, S], ['cyl', 0.075, 0.3, -2.1, 0.13, 2.9, 0.13, BLUE, S], ['box', 0, 0.38, -2.1, 0.05, 0.05, 2.8, BLUE], ['box', 0, 0.2, -0.45, 0.24, 0.34, 0.8, GY], ['box', 0, 0.12, -1.5, 0.26, 0.2, 1.2, WOOD], ['box', 0, 0, 0.25, 0.17, 0.3, 0.75, WOOD, 0.35], ['box', 0, -0.12, 0.95, 0.2, 0.5, 0.9, WOOD, 0.12], ['box', 0, -0.13, -0.25, 0.05, 0.05, 0.5, BR], ['ball', 0, 0.43, -3.5, 0.06, 0.06, 0.06, BR]]},
 revolver: {muzzle: V(0, 0.34, -1.5), grip: V(0, -0.1, 0.05), fore: V(-0.05, -0.14, 0.1), parts: [['cyl', 0, 0.34, -0.95, 0.12, 1.15, 0.12, 0x5f7c86, S], ['cyl', 0, 0.22, -0.85, 0.07, 0.9, 0.07, 0x5f7c86, S], ['cyl', 0, 0.26, -0.22, 0.34, 0.42, 0.34, 0x40535b, S], ['box', 0, 0.28, -0.1, 0.13, 0.36, 0.72, 0x40535b], ['box', 0, -0.14, 0.18, 0.15, 0.6, 0.26, WOOD, -0.3], ['box', 0, 0.5, 0.2, 0.05, 0.16, 0.1, GY], ['box', 0, 0.44, -1.46, 0.03, 0.1, 0.08, BR]]},
 rifle: {muzzle: V(0, 0.3, -3.9), grip: V(0, -0.1, 0.1), fore: V(0, 0.05, -1.6), parts: [['cyl', 0, 0.33, -2.3, 0.1, 3.2, 0.1, K, S], ['cyl', 0, 0.2, -1.9, 0.09, 2.2, 0.09, K, S], ['box', 0, 0.18, -0.4, 0.2, 0.36, 0.95, BR], ['box', 0, 0.14, -1.5, 0.22, 0.24, 1.3, WOOD], ['box', 0, 0, 0.25, 0.15, 0.28, 0.75, WOOD, 0.35], ['box', 0, -0.12, 0.95, 0.18, 0.48, 0.9, WOOD, 0.12], ['cyl', 0, 0.62, -0.5, 0.18, 1, 0.18, K, S]]}
};
/** the robot's own arms in front of its eyes, for each gun: the right one and the left one */
const arm = (x0, y0, z0, x1, y1, z1) => {
 const a = V(x0, y0, z0), b = V(x1, y1, z1), d = b.clone().sub(a), l = d.length(), q = new T.Quaternion().setFromUnitVectors(V(0, 0, -1), d.clone().normalize()), g = shapeGeo([
  ['cyl', 0, 0, l * 0.52, 0.5, 0.42, 0.5, Y, 0, 1], ['cyl', 0, 0, l * 0.52, 0.28, 0.5, 0.28, K, 0, 1], ['cyl', -0.09, 0, 0, 0.1, l, 0.1, K, S], ['cyl', 0.09, 0, 0, 0.1, l, 0.1, K, S], ['box', 0, 0, -l * 0.12, 0.3, 0.26, l * 0.42, Y], ['cyl', 0, 0, -l * 0.4, 0.3, 0.16, 0.3, K, S], ['box', 0, -0.02, -l * 0.5, 0.24, 0.2, 0.3, 0x3a2218],
  ...[-0.09, 0, 0.09].map(o => ['box', 0.04, 0.12, -l * 0.5 + o - 0.05, 0.26, 0.06, 0.07, 0x54301f])]);
 return g.applyQuaternion(q).translate(...a.add(b).multiplyScalar(0.5).toArray());
};
const std = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.35, metalness: 0.35});
const geo = {};
export const gunMesh = k => { const m = new T.Mesh((geo[k] ||= shapeGeo(LOOKS[k].parts)), std); m.castShadow = true; return m; };
export const viewModel = k => { const g = new T.Group(), L = LOOKS[k]; g.add(new T.Mesh((geo[k] ||= shapeGeo(L.parts)), std), new T.Mesh((geo[k + 'R'] ||= arm(0.75, -0.95, 1.7, L.grip.x + 0.02, L.grip.y - 0.02, L.grip.z + 0.05)), std), new T.Mesh((geo[k + 'L'] ||= arm(-1.15, -0.85, 1.15, L.fore.x - 0.06, L.fore.y - 0.1, L.fore.z)), std)); return g; };
// ---- small things that fly: sparks, dust, shells, confetti. One mesh for all
const MAX = 700, bits = [], d = new T.Object3D(), col = new T.Color();
let bitM, holeM, holeI = 0, tracers = [], flash;
export const init = () => {
 bitM = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({roughness: 0.6}), MAX); bitM.setColorAt(0, col); bitM.count = 0; bitM.frustumCulled = false; scene.add(bitM);
 const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#000'); r.addColorStop(0.3, 'rgba(8,4,2,1)'); r.addColorStop(0.42, 'rgba(190,140,95,.8)'); r.addColorStop(0.6, 'rgba(20,10,5,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
 holeM = new T.InstancedMesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshStandardMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}), 200); holeM.count = 0; holeM.frustumCulled = false; holeM.receiveShadow = true; scene.add(holeM);
 const tg = new T.CylinderGeometry(0.035, 0.035, 1, 5).rotateX(S), tm = new T.MeshBasicMaterial({color: new T.Color(9, 7, 4), transparent: true, blending: T.AdditiveBlending, depthWrite: false});
 for (let i = 0; i < 40; i++) { const m = new T.Mesh(tg, tm.clone()); m.visible = false; scene.add(m); tracers.push({m, t: 9}); }
 // one light and two bright stars for every shot. The light is always there, only dark: a new light would make the game stutter
 flash = {l: new T.PointLight(0xffb464, 0, 46, 1.6), s: new T.Sprite(new T.SpriteMaterial({map: glowTex, color: 0xffc070, blending: T.AdditiveBlending, depthWrite: false})), t: 9}; flash.s.visible = false; scene.add(flash.l, flash.s);
};
const bit = (p, v, c, size, life, o = {}) => { if (bits.length >= MAX) bits.shift(); bits.push({p: p.clone(), v, c, s: size, t: life, life, r: V(Math.random() * 6, Math.random() * 6, 0), w: Math.random() * 16 - 8, g: 1, drag: 0, ...o}); };
const R = a => (Math.random() - 0.5) * 2 * a;
export const sparks = (p, n, c, count = 6, f = 14) => { for (let i = 0; i < count; i++) bit(p, V(n.x * f + R(f * 0.7), n.y * f + R(f * 0.7) + 4, n.z * f + R(f * 0.7)), c, 0.1 + Math.random() * 0.1, 0.35 + Math.random() * 0.35); };
const PARTY = [0xff3b6b, 0x22c7ff, 0xffd23b, 0x7bff4a, 0xb45bff, 0xff8b2b];
export const confetti = (p, n = 90) => { for (let i = 0; i < n; i++) bit(p, V(R(20), 8 + Math.random() * 26, R(20)), PARTY[i % 6], 0.24, 1.6 + Math.random() * 1.6, {flat: 1, drag: 2.6, g: 0.16}); play('pop', p, 0.8, 90); };
const hole = (p, n) => { const i = holeI++ % 200; d.position.copy(p).addScaledVector(n, 0.02); d.lookAt(d.position.x + n.x, d.position.y + n.y, d.position.z + n.z); d.rotateZ(Math.random() * 6); d.scale.setScalar(0.6 + Math.random() * 0.5); d.updateMatrix(); holeM.setMatrixAt(i, d.matrix); holeM.count = Math.min(200, holeI); holeM.instanceMatrix.needsUpdate = true; };
const tracer = (a, b) => { const t = tracers.reduce((x, y) => (y.t > x.t ? y : x)); t.t = 0; t.a = a.clone(); t.b = b.clone(); t.l = a.distanceTo(b); t.m.lookAt(0, 0, 1); t.m.position.copy(a); t.m.lookAt(b); t.m.visible = true; };
/** the front of a shot: light and star */
export const muzzle = p => { flash.t = 0; flash.l.position.copy(p); flash.s.position.copy(p); flash.s.scale.setScalar(2.2 + Math.random()); flash.s.material.rotation = Math.random() * 6; };
export const shell = (p, right, c = 0xb01c14) => bit(p, V(right.x * 9 + R(2), 12 + R(3), right.z * 9 + R(2)), c, 0.16, 5, {shell: 1});
/**
 * One shot. from: eye, dir: where, tip: front of the gun, not: the collider of whoever shoots.
 * Gives back who was hit: Map(actor -> {n: pellets, p: place, part})
 */
export const fire = (k, from, dir, tip, not) => {
 const g = GUNS[k], hits = new Map(), up = Math.abs(dir.y) > 0.95 ? V(1, 0, 0) : V(0, 1, 0), r = V().crossVectors(dir, up).normalize(), u = V().crossVectors(r, dir);
 let nWood = 0;
 for (let i = 0; i < g.pellets; i++) {
  const a = Math.random() * Math.PI * 2, s = Math.sqrt(Math.random()) * g.spread, w = dir.clone().addScaledVector(r, Math.cos(a) * s).addScaledVector(u, Math.sin(a) * s).normalize(), h = cast(from, w, g.range, Q.shot, not), t = h ? h.timeOfImpact : g.range, p = from.clone().addScaledVector(w, t);
  tracer(tip, p);
  if (!h) continue;
  const n = V(h.normal.x, h.normal.y, h.normal.z), body = h.collider.parent(), o = body?.userData, f = CFG.ShotPush * (g.push || 1);
  if (o?.actor) { const e = hits.get(o.actor) || {n: 0, p}; e.n++; hits.set(o.actor, e); continue; }
  if (o?.prop) {
   body.applyImpulseAtPoint({x: w.x * f, y: w.y * f + f * 0.25, z: w.z * f}, p, true); o.prop.by = not?.parent()?.userData?.actor || null; o.prop.byT = now;
   sparks(p, n, o.prop.kind.brk || 0x7c5227, 4, 12); (o.prop.shot = (o.prop.shot || 0) + 1);
   if (o.prop.kind.brk && !o.prop.gone) { o.prop.gone = true; play('crash', p, 0.9, 110); smash(o.prop, w); } else if (!o.prop.gone) play(o.prop.kind.snd, p, 0.4, 70);
   continue;
  }
  if (body?.isDynamic()) { body.applyImpulseAtPoint({x: w.x * f, y: f * 0.3, z: w.z * f}, p, true); continue; }
  hole(p, n); sparks(p, n, 0x6b452c, 5); if (nWood++ < 2) play('wood', p, 0.4, 60);
 }
 return hits;
};
export const step = dt => {
 for (let i = bits.length; i--; ) {
  const b = bits[i]; if ((b.t -= dt) < 0) { bits.splice(i, 1); continue; }
  b.v.y -= 110 * b.g * dt; if (b.drag) b.v.multiplyScalar(Math.exp(-b.drag * dt)); b.p.addScaledVector(b.v, dt); b.r.x += b.w * dt; b.r.y += b.w * 0.7 * dt;
  const f = b.p.z < -30 && b.p.y > 5.5 && Math.abs(b.p.x) < 22 ? 6.1 : 0.1; if (b.p.y < f) { b.p.y = f; if (b.shell && b.v.y < -14) play('tick', b.p, 0.25, 30, 1.6); b.v.y *= -0.35; b.v.x *= 0.5; b.v.z *= 0.5; b.w *= 0.4; if (Math.abs(b.v.y) < 3) b.v.y = 0; }
 }
};
export const draw = dt => {
 bits.forEach((b, i) => { d.position.copy(b.p); d.rotation.set(b.r.x, b.r.y, 0); const s = b.s * Math.min(1, b.t * 4); b.shell ? d.scale.set(s * 0.8, s * 0.8, s * 2) : b.flat ? d.scale.set(s, s * 0.08, s * 0.7) : d.scale.setScalar(s); d.updateMatrix(); bitM.setMatrixAt(i, d.matrix); bitM.setColorAt(i, col.set(b.c)); });
 bitM.count = bits.length; bitM.instanceMatrix.needsUpdate = true; if (bitM.instanceColor) bitM.instanceColor.needsUpdate = true;
 for (const t of tracers) if (t.m.visible) { t.t += dt; const k = Math.min(1, t.t / 0.07), L = Math.min(t.l, 9); t.m.position.lerpVectors(t.a, t.b, Math.min(1, k + L / 2 / Math.max(t.l, 0.1))); t.m.scale.z = L; t.m.material.opacity = 0.8 * (1 - k * 0.7); if (k >= 1) t.m.visible = false; }
 flash.t += dt; const f = Math.max(0, 1 - flash.t / 0.07); flash.l.intensity = 380 * f; flash.s.visible = f > 0; flash.s.material.opacity = f;
};
export const flashNow = () => Math.max(0, 1 - flash.t / 0.07);
