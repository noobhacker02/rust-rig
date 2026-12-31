// The mansion and everything in it that can move: pictures (three) and bodies (Rapier) side by side.
import * as T from 'three';
import R from '@dimforge/rapier3d-compat';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {CFG} from './config.js';
import {BLOCKS, RUGS, LEVERS, LIGHTS, PROPS, GLOWS, DOORS, HANGING, H, HOUSE, roomAt, mansion, switches as plan, lampRoom} from './mapdata.js';
import {chance} from './random.js';
import {KINDS, DOOR, HANGER} from './props.js';
import {makeMaterials, glowTex, paneTex} from './textures.js';
export {R, T};
/** who bumps into whom: [is, meets] */
const grp = (a, b) => (a << 16) | b;
export const GR = {wall: 1, prop: 2, who: 4, limp: 8, bit: 16, door: 32};
const ALL = 0xffff;
export const Q = {solid: grp(ALL, 1), move: grp(ALL, 1 | 2 | 32), shot: grp(ALL, 1 | 2 | 4 | 8 | 32), see: grp(ALL, 1 | 32)};
export let world, scene, mats, props = [], doors = [], hangers = [], levers = [], lights = [], glows = [];
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const boxG = new T.BoxGeometry(1, 1, 1), cylG = new T.CylinderGeometry(0.5, 0.5, 1, 18), ballG = new T.SphereGeometry(0.5, 16, 12),
 leafG = (() => { const g = new T.PlaneGeometry(1, 1, 2, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.5; p.setX(i, p.getX(i) * Math.sin(Math.PI * (0.12 + y * 0.86))); p.setZ(i, y * y * 3.4); } g.computeVertexNormals(); return g; })();
const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
/** the simple shapes of a thing as one mesh. Leaves are thin, so they get both sides */
export const shapeGeo = (parts, glow) => mergeGeometries(parts.filter(p => (p[0] === 'glow') === !!glow).flatMap(([f, x, y, z, w, h, d, c, tx = 0, ex = 0]) => {
 const src = f === 'cyl' ? cylG : f === 'ball' || f === 'glow' ? ballG : f === 'leaf' ? leafG : boxG,
  q = f === 'leaf' ? new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2 - ex, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0.35, 0, 0))) : f === 'arm' ? new T.Quaternion().setFromEuler(new T.Euler(0, ex, 0)) : new T.Quaternion().setFromEuler(new T.Euler(tx, 0, f === 'cyl' && ex ? Math.PI / 2 : 0)),
  s = f === 'cyl' && ex ? V(h, w, d) : V(w, h, d), g = paint(src.clone().applyMatrix4(new T.Matrix4().compose(V(x, y, z), q, s)), c);
 if (f !== 'leaf') return [g];
 const b = g.clone(), i = b.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]];
 for (let k = 0; k < b.attributes.normal.array.length; k++) b.attributes.normal.array[k] *= -1;
 return [g, b];
}));
/** how much a thing bounces and how it slides */
const FEEL = {wood: [0.18, 0.55], glass: [0.3, 0.35], metal: [0.38, 0.35], pan: [0.42, 0.3], soft: [0.45, 0.8]};
const addShapes = (parts, body, groups, dens, feel = [0.12, 0.6]) => {
 for (const [f, x, y, z, w, h, d, , tx = 0, ex = 0] of parts) {
  if (f === 'leaf' || f === 'glow' || Math.max(w, h, d) < 0.3) continue;
  const c = f === 'cyl' ? (ex ? R.ColliderDesc.cylinder(w / 2, h / 2) : R.ColliderDesc.cylinder(h / 2, w / 2)) : f === 'ball' ? R.ColliderDesc.ball(Math.min(w, h, d) / 2) : R.ColliderDesc.cuboid(w / 2, h / 2, d / 2),
   q = new T.Quaternion().setFromEuler(new T.Euler(tx, f === 'arm' ? ex : 0, f === 'cyl' && ex ? Math.PI / 2 : 0));
  world.createCollider(c.setTranslation(x, y, z).setRotation(q).setDensity(dens).setFriction(feel[1]).setRestitution(feel[0]).setCollisionGroups(groups), body);
 }
};
/** box with the picture in real size, whatever size the box has */
const blockGeo = (b, size) => {
 const [w, h, d] = b.s, g = b.shape === 'ball' ? new T.SphereGeometry(0.5, 14, 10).scale(w, h, d) : b.shape === 'cyl' ? new T.CylinderGeometry(w / 2, w / 2, h, 10) : new T.BoxGeometry(w, h, d);
 if (!b.shape && !b.fit) {
  const [su, sv] = Array.isArray(size) ? size : [size, size], p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
   const X = p.getX(i) + b.p[0], Y = p.getY(i) + b.p[1], Z = p.getZ(i) + b.p[2], ax = Math.abs(n.getX(i)) > 0.5, ay = Math.abs(n.getY(i)) > 0.5;
   let u = ax ? Z : X, v = ay ? Z : Y;
   // upright wood has upright grain
   if (!Array.isArray(size) && b.m !== 'floor' && !ay && h > Math.max(w, d)) [u, v] = [v, u];
   if (b.m === 'floor') [u, v] = [(u + v) * 0.707, (u - v) * 0.707];
   uv.setXY(i, u / su, v / sv);
  }
 }
 if (b.m === 'books') { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + b.row * 0.37, (uv.getY(i) * 0.97 + (b.row % 4)) / 4); }
 if (b.r) g.rotateY(b.r);
 return g.translate(...b.p);
};
export const makeMesh = (kind, mat) => { const m = new T.Mesh(kind.geo || (kind.geo = shapeGeo(kind.parts)), mat); m.userData.keep = true; m.castShadow = m.receiveShadow = true; return m; };
const track = o => { const t = o.body.translation(), q = o.body.rotation(); o.p0 = V(t.x, t.y, t.z); o.p1 = o.p0.clone(); o.q0 = new T.Quaternion(q.x, q.y, q.z, q.w); o.q1 = o.q0.clone(); o.v0 = V(); o.mesh.position.copy(o.p1); o.mesh.quaternion.copy(o.q1); return o; };
let propMat;
/** candles burn while they stand */
const flameM = new T.MeshBasicMaterial({color: new T.Color(5.5, 2.7, 0.75)}), lit = o => { const e = o.mesh.quaternion; o.flame.visible = 1 - 2 * (e.x * e.x + e.z * e.z) > 0.8; };
export const addProp = (name, x, y, z, r = 0) => {
 const k = KINDS[name], body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x, y + 0.02, z).setRotation(new T.Quaternion().setFromEuler(new T.Euler(0, r, 0))).setAngularDamping(0.8).setLinearDamping(0.1).setCcdEnabled(!!k.brk));
 addShapes(k.parts, body, grp(GR.prop, ALL ^ GR.bit), 0.6 * (k.heavy || 1), FEEL[k.snd]);
 const o = track({name, kind: k, body, mesh: makeMesh(k, propMat), home: [x, y, z, r], quiet: now + 0.6, by: null, byT: -9});
 if (k.parts.some(p => p[0] === 'glow')) { o.flame = new T.Mesh((k.glow ||= shapeGeo(k.parts, true)), flameM); o.flame.userData.keep = true; o.mesh.add(o.flame); }
 body.userData = {prop: o}; body.sleep(); scene.add(o.mesh); props.push(o);
 return o;
};
const drop = o => { world.removeRigidBody(o.body); scene.remove(o.mesh); };
/** something that comes off and flies away, like a hat */
export const toss = (mesh, at, q, v, w, r, h, die = 9) => {
 const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(at.x, at.y, at.z).setRotation(q).setLinvel(v.x, v.y, v.z).setAngvel(w).setAngularDamping(1).setLinearDamping(0.35));
 world.createCollider(R.ColliderDesc.cylinder(h, r).setTranslation(0, h, 0).setDensity(0.3).setFriction(0.9).setRestitution(0.35).setCollisionGroups(grp(GR.bit, GR.wall | GR.prop)), body); scene.add(mesh); shards.push(track({body, mesh, die}));
};
export const removeProp = o => { drop(o); props.splice(props.indexOf(o), 1); };
/** everything back to its place */
export const resetProps = () => {
 props.forEach(drop); props.length = 0; shards.splice(0).forEach(drop);
 PROPS.forEach(p => addProp(...p));
 for (const d of doors) { d.body.setTranslation(d.at, true); d.body.setRotation(d.rot, true); d.body.setLinvel({x: 0, y: 0, z: 0}, true); d.body.setAngvel({x: 0, y: 0, z: 0}, true); }
 for (const l of levers) { l.on = false; l.t = 0; }
};
// ---- pieces of broken vases
const shards = [], shardGeo = new T.TetrahedronGeometry(0.42), shardMats = {};
export const smash = (o, push) => {
 const t = o.body.translation(), v = o.body.linvel(), c = o.kind.brk, big = o.name === 'plantbig' ? 1.7 : o.name === 'plate' ? 0.6 : 1;
 shardMats[c] ||= new T.MeshStandardMaterial({color: c, roughness: 0.4, side: T.DoubleSide});
 for (let i = 0; i < 9; i++) {
  const a = i * 0.7, s = big * (0.6 + Math.random() * 0.7), body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(t.x + Math.cos(a) * 0.4, t.y + 0.3 + (i % 3) * 0.5, t.z + Math.sin(a) * 0.4).setAngularDamping(1.2));
  world.createCollider(R.ColliderDesc.ball(0.13 * s).setDensity(0.6).setFriction(1).setCollisionGroups(grp(GR.bit, GR.wall)), body);
  body.setLinvel({x: v.x * 0.5 + Math.cos(a) * 9 + (push?.x || 0) * 14 * Math.random(), y: 6 + Math.random() * 14, z: v.z * 0.5 + Math.sin(a) * 9 + (push?.z || 0) * 14 * Math.random()}, true);
  body.setAngvel({x: Math.random() * 20 - 10, y: 0, z: Math.random() * 20 - 10}, true);
  const mesh = new T.Mesh(shardGeo, shardMats[c]); mesh.scale.set(s, s * 0.45, s); mesh.castShadow = true; scene.add(mesh);
  shards.push(track({body, mesh, die: 14 + Math.random() * 4}));
 }
 while (shards.length > 90) drop(shards.shift());
 removeProp(o);
};
// ---- questions to the house
const ray = new R.Ray({x: 0, y: 0, z: 0}, {x: 0, y: 0, z: 1});
/** what is hit first from a along d? */
export const cast = (a, d, max, groups = Q.shot, not, pred) => { ray.origin = {x: a.x, y: a.y, z: a.z}; ray.dir = {x: d.x, y: d.y, z: d.z}; return world.castRayAndGetNormal(ray, max, true, undefined, groups, not, undefined, pred); };
/** is there a wall between two points? */
export const rayWall = (a, b, groups = Q.solid) => {
 if (!world) return false;
 const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz);
 if (l < 0.6) return false;
 ray.origin = {x: a.x, y: a.y, z: a.z}; ray.dir = {x: dx / l, y: dy / l, z: dz / l};
 return !!world.castRay(ray, l - 0.5, true, undefined, groups);
};
export const onRug = p => RUGS.some(r => p.x > r[0] && p.x < r[2] && p.z > r[1] && p.z < r[3]);
// ---- building it
export const build = async sc => {
 await R.init();
 scene = sc;
 world = new R.World({x: 0, y: -CFG.Gravity, z: 0});
 world.timestep = 1 / 60; world.lengthUnit = 3.5; world.numSolverIterations = 6;
 mats = makeMaterials();
 propMat = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.5}); scene.add(hemi = new T.HemisphereLight(0x8c86a6, 0x9a5a38, 3.3));
 raise();
};
let root, fixed, hemi; const bulbs = {}, offM = new T.MeshStandardMaterial({color: 0x4a4038, roughness: 0.4});
/** the light switches: {n, room, at, stand, on} */
export const switches = [];
/** all lamps of a room on or off. A fire goes on burning */
export const setLight = (s, on) => {
 s.on = on; s.nub.rotation.x = on ? -0.45 : 0.45; s.gl.s.material.color.set(on ? 0x4a3a20 : 0xffb040);
 for (const l of lights) if (l.room === s.room) { l.i0 = on ? l.i : 0; l.light.intensity = l.i0; l.light.visible = true; }
 for (const g of glows) if (g.room === s.room) g.s.visible = on;
 if (bulbs[s.room]) bulbs[s.room].material = on ? mats.lamp : offM;
 for (const h of hangers) if (h.n === s.room) { h.bulbs.material = on ? h.bulbs.userData.on : offM; }
};
/** the lamp that really shines on this spot, or nothing: only light makes a shadow. k: how strongly. old: the lamp of a moment ago, it wins when two are alike */
export const lampAt = (p, old) => {
 let best = null, m = 0; for (const l of lights) {
  const o = l.light, q = o.position, d = q.distanceTo(p); if (l.i0 < 1 || d > (o.distance || 60)) continue; const c = V(p.x - q.x, p.y - q.y, p.z - q.z).normalize().dot(V().copy(o.target.position).sub(q).normalize()); if (c < Math.cos(o.angle)) continue;
  const k = (l.i0 / (20 + d * d)) * (old === l ? 1.3 : 1); if (k > m && !rayWall(q, p)) { m = k; best = l; }
 } return best && {l: best, k: m};
};
/** another house: 0 is the old mansion, every other number one made by chance */
export const rebuild = seed => {
 props.forEach(drop); props.length = 0; shards.splice(0).forEach(drop);
 for (const l of [doors, hangers]) { for (const o of l) { world.removeRigidBody(o.body); if (l === hangers) o.mesh.geometry.dispose(); } l.length = 0; }
 world.removeRigidBody(fixed); levers.length = glows.length = switches.length = 0; for (const k in bulbs) delete bulbs[k];
 for (const l of lights) { l.light.shadow.map?.dispose(); l.light.dispose(); } lights.length = 0;
 root.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); scene.remove(root);
 if (seed) chance(seed); else mansion(); raise();
};
const raise = () => {
 root = new T.Group(); scene.add(root); const by = {}; fixed = world.createRigidBody(R.RigidBodyDesc.fixed());
 for (const b of BLOCKS) {
  if (!b.ghost) world.createCollider(R.ColliderDesc.cuboid(b.s[0] / 2, b.s[1] / 2, b.s[2] / 2).setTranslation(...b.p).setFriction(0.7).setCollisionGroups(grp(GR.wall, ALL)), fixed);
  if (b.m !== 'none') (by[b.m === 'lamp' ? 'lamp ' + (roomAt(b.p[0], b.p[2]) || '') : b.m] ||= []).push(blockGeo(b, mats[b.m].userData.size).toNonIndexed());
 }
 for (const [m, l] of Object.entries(by)) {
  const g = mergeGeometries(l), mesh = new T.Mesh(g, mats[m.split(' ')[0]]); if (m.startsWith('lamp ')) bulbs[m.slice(5)] = mesh;
  mesh.receiveShadow = true; mesh.castShadow = !/^(floor|ceiling|paper|panel|night|lamp|rug|runner|art|books|log|clock)/.test(m); mesh.name = m;
  root.add(mesh);
 }
 // the walls themselves, so that light does not go through
 // (they are "wood" blocks and throw shadows)
 const anchor = fixed;
 for (const d of DOORS) {
  const q = new T.Quaternion().setFromEuler(new T.Euler(0, d.ax === 'z' ? -Math.PI / 2 : 0, 0)), at = {x: d.p[0], y: 0.05, z: d.p[2]};
  const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(at.x, at.y, at.z).setRotation(q).setAngularDamping(1.6));
  world.createCollider(R.ColliderDesc.cuboid(3.3, 4.8, 0.2).setTranslation(3.3, 4.85, 0).setDensity(0.12).setFriction(0.1).setCollisionGroups(grp(GR.door, GR.who | GR.prop | GR.limp)), body);
  const j = R.JointData.revoluteWithAxes({x: at.x, y: 0.05, z: at.z}, {x: 0, y: 0, z: 0}, {x: 0, y: 1, z: 0}, {x: 0, y: 1, z: 0});
  // the frame of a joint like this starts at the turn of the world, so the limits start there as well
  const jt = world.createImpulseJoint(j, anchor, body, true), o = track({name: 'door', kind: DOOR, body, mesh: makeMesh(DOOR, propMat), at, rot: q.clone(), yaw: d.ax === 'z' ? -Math.PI / 2 : 0, quiet: 0, by: null, byT: -9, joint: jt});
  body.userData = {prop: o}; root.add(o.mesh); doors.push(o);
 }
 for (const h of HANGING) {
  const L = H - h.y, kind = {snd: 'metal', parts: [...HANGER.parts, ['cyl', 0, L / 2 + 1, 0, 0.14, L - 1, 0.14, 0xb98532]]};
  const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(h.p[0], h.y, h.p[2]).setAngularDamping(0.7).setLinearDamping(0.12));
  world.createCollider(R.ColliderDesc.cylinder(0.5, 2.3).setDensity(0.5).setCollisionGroups(grp(GR.prop, GR.prop | GR.limp)), body);
  world.createImpulseJoint(R.JointData.spherical({x: h.p[0], y: H, z: h.p[2]}, {x: 0, y: L, z: 0}), anchor, body, true);
  const bulbs = new T.Mesh(shapeGeo(kind.parts, true), new T.MeshBasicMaterial({color: new T.Color(3.2, 2.5, 1.5)}));
  const o = track({name: 'lamp', kind, body, mesh: makeMesh(kind, propMat), quiet: 0, by: null, byT: -9, n: h.n, hang: 1, bulbs}); bulbs.userData.on = bulbs.material;
  o.mesh.castShadow = false; o.mesh.add(bulbs); body.userData = {prop: o}; root.add(o.mesh); hangers.push(o);
 }
 // levers
 for (const l of LEVERS) {
  const g = new T.Group(), n = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), l.r), m = (geo, mat, x, y, z) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  m(new T.BoxGeometry(2.6, 2.6, 0.3), new T.MeshStandardMaterial({color: 0x1d2024, roughness: 0.35, metalness: 0.6}), 0, 0, 0.15);
  for (const s of [-0.75, 0.75]) { m(new T.BoxGeometry(0.6, 1.3, 0.2), mats.gold, s, 0, 0.35); m(new T.CylinderGeometry(0.12, 0.12, 0.3, 8).rotateX(Math.PI / 2), mats.gold, s, -1.05, 0.35); }
  const arm = new T.Group(); arm.position.set(0, -0.2, 0.4); g.add(arm);
  const put = (geo, mat, x, y, z) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; arm.add(o); };
  for (const s of [-0.75, 0.75]) put(new T.BoxGeometry(0.16, 1.3, 0.12), mats.gold, s, 0.6, 0);
  put(new T.CylinderGeometry(0.2, 0.2, 2.1, 12).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({color: 0xc9882a, roughness: 0.35}), 0, 1.25, 0);
  const bulb = m(new T.SphereGeometry(0.2, 12, 8), new T.MeshStandardMaterial({color: 0x330000, emissive: 0xff2010, emissiveIntensity: 3}), 1.05, 1.02, 0.35), gl = glow(V(...l.p).addScaledVector(n, 0.8).add(V(0, 1, 0)), 3.4, 0xff3018);
  g.position.set(...l.p); g.rotation.y = l.r; root.add(g);
  levers.push({...l, on: false, t: 0, arm, bulb, gl, at: V(...l.p), n, stand: V(l.p[0] + n.x * 2.3, l.p[1] - 4.6, l.p[2] + n.z * 2.3), used: true});
 }
 // light
 for (const l of LIGHTS) {
  const s = new T.SpotLight(l.c, l.i, l.far, l.a, 0.5, 2);
  s.position.set(...l.p); s.target.position.set(...l.aim); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.camera.near = 0.6; s.shadow.bias = -0.002; s.shadow.normalBias = 0.05; s.shadow.autoUpdate = false; s.shadow.needsUpdate = true;
  root.add(s, s.target); lights.push({...l, light: s, i0: l.i, room: lampRoom(l)});
 }
 for (const g of GLOWS) glow(V(...g.p), g.s, g.c, g.fire).room = g.fire ? '' : roomAt(g.p[0], g.p[2]);
 for (const s of plan()) {
  const g = new T.Group(), n = V(Math.sin(s.r), 0, Math.cos(s.r)), m = (w, h, d, mat, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mat); o.position.z = z; g.add(o); return o; };
  m(1.1, 1.6, 0.14, mats.gold, 0.07); const nub = m(0.4, 0.75, 0.3, new T.MeshStandardMaterial({color: 0xf2e6cc, roughness: 0.4}), 0.2); g.position.set(...s.p); g.rotation.y = s.r; root.add(g);
  const w = {n: s.n, room: s.n, at: V(...s.p), stand: V(...s.stand), nub, on: true, wait: 0, gl: glow(V(...s.p).addScaledVector(n, 0.5), 2.2, 0x4a3a20)}; switches.push(w); setLight(w, true);
 }
 // the fire: a few flames that lick
 for (const g of GLOWS) if (g.ax) for (let i = 0; i < 5; i++) { const u = -1.8 + i * 0.9, f = glow(V(g.p[0] + (g.ax === 'z' ? u : -0.2), 1.6, g.p[2] + (g.ax === 'x' ? u : 0)), 2.6, i % 2 ? 0xff5a14 : 0xffa030, 2 + i); f.s.scale.y = 4; }
 resetProps(); world.step(); moonlight();
};
/** every window lays a cold picture of itself on the floor in front of it, where the floor is free */
const moonlight = () => {
 moonM ||= new T.MeshBasicMaterial({map: paneTex, color: new T.Color(0.05, 0.085, 0.17), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor});
 for (const b of BLOCKS) if (b.m === 'night') {
  const x = b.s[0] < b.s[2], at = V(...b.p), n = x ? V(1) : V(0, 0, 1); if (!roomAt(at.x + n.x * 2, at.z + n.z * 2) || cast(at.clone().addScaledVector(n, 0.4), n, 3, Q.solid)) n.negate(); if (!roomAt(at.x + n.x * 2, at.z + n.z * 2)) continue;
  const gl = glow(at.clone().addScaledVector(n, 1.2), 13, 0x203a78); gl.s.material.opacity = 0.32;
  const side = V(n.z, 0, -n.x), under = (o, u) => { const p = at.clone().addScaledVector(n, o).addScaledVector(side, u), h = cast(p, V(0, -1, 0), 14, Q.solid); return h ? p.y - h.timeOfImpact : NaN; }, y = under(2, 0); if (![[2.2, -3.4], [2.2, 3.4], [6, 0], [10, -3.8], [10, 3.8]].every(q => Math.abs(under(...q) - y) < 0.1)) continue;
  const c = [[2, -3], [2, 3], [10.5, 3.9], [10.5, -3.9]].map(([o, u]) => at.clone().addScaledVector(n, o).addScaledVector(side, u).setY(y + 0.09)), g = new T.BufferGeometry().setFromPoints([c[0], c[1], c[2], c[0], c[2], c[3]]); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  const m = new T.Mesh(g, moonM); m.material.side = T.DoubleSide; root.add(m);
 }
};
let moonM;
const glow = (p, s, c, fire) => { const m = new T.Sprite(new T.SpriteMaterial({map: glowTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55})); m.position.copy(p); m.scale.set(s, s, 1); root.add(m); const g = {s: m, size: s, fire, y: p.y}; glows.push(g); return g; };
/** what has to be done at each of the five places: levers are red, the clock is blue, the fuse box is yellow */
export const JOBC = {lever: [0xff2010, 0xff3018], clock: [0x2060ff, 0x3a80ff], fuse: [0xffb000, 0xffc030]};
export const setLever = (l, on) => { const c = JOBC[l.job || 'lever']; l.on = on; l.bulb.material.emissive.set(on ? 0x20ff50 : c[0]); l.gl.s.material.color.set(on ? 0x30ff60 : c[1]); };
export let now = 0;
/** one step of 1/60 s. noise(prop, how hard) is called when something is stopped suddenly */
export const step = noise => {
 now += 1 / 60;
 world.gravity = {x: 0, y: -CFG.Gravity, z: 0};
 for (const d of doors) {
  // a weak spring shuts it, and it does not turn round further than a right angle
  const q = d.body.rotation(); let a = 2 * Math.atan2(q.y, q.w) - d.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); d.open = a;
  const w = d.body.angvel().y, lim = 1.65, m = 90;
  if (Math.abs(a) > 0.03 || Math.abs(w) > 0.05) d.body.applyTorqueImpulse({x: 0, y: (-a * 0.5 - w * 0.05 + (Math.abs(a) > lim ? -(a - Math.sign(a) * lim) * 40 - w * 0.6 : 0)) * m / 60 * 4, z: 0}, true);
 }
 world.step();
 for (const l of [props, doors, hangers, shards]) for (const o of l) {
  if (o.body.isSleeping()) { if (!o.still) { o.still = true; o.p0.copy(o.p1); o.q0.copy(o.q1); o.v0.set(0, 0, 0); } continue; }
  o.still = false;
  const t = o.body.translation(), q = o.body.rotation(), v = o.body.linvel();
  o.p0.copy(o.p1); o.q0.copy(o.q1); o.p1.set(t.x, t.y, t.z); o.q1.set(q.x, q.y, q.z, q.w);
  if (o.kind) { const dv = Math.hypot(v.x - o.v0.x, v.y - o.v0.y, v.z - o.v0.z); if (dv > CFG.PropNoiseSpeed && now > o.quiet) { o.quiet = now + 0.22; noise(o, dv); } }
  o.v0.set(v.x, v.y, v.z);
 }
 for (let i = shards.length; i--; ) if ((shards[i].die -= 1 / 60) < 0) drop(shards.splice(i, 1)[0]);
 for (const o of props) if (o.p1.y < -20) { o.body.setTranslation({x: o.home[0], y: o.home[1] + 1, z: o.home[2]}, true); o.body.setLinvel({x: 0, y: 0, z: 0}, true); }
};
let turn = 0;
/** k: how far between two steps (0 to 1). eye: where the camera is */
export const draw = (k, t, eye, busy) => {
 for (const l of [props, doors, hangers, shards]) for (const o of l) if (!o.still || o.mesh.userData.k !== 1) { const f = o.still ? 1 : k; o.mesh.position.lerpVectors(o.p0, o.p1, f); o.mesh.quaternion.slerpQuaternions(o.q0, o.q1, f); o.mesh.userData.k = f; if (o.flame) lit(o); }
 for (const h of hangers) { const l = lights.find(l => l.on === h.n), p = V(0, 0.4, 0).applyQuaternion(h.mesh.quaternion).add(h.mesh.position); l.light.position.copy(p); l.light.target.position.copy(V(0, -12, -0.5).applyQuaternion(h.mesh.quaternion).add(h.mesh.position)); }
 const fl = 1 + 0.5 * (Math.sin(t * 9.1) * 0.3 + Math.sin(t * 14.7) * 0.25 + Math.sin(t * 23.3) * 0.2);
 for (const l of lights) if (l.flick) l.light.intensity = l.i0 * (1 + (fl - 1) * l.flick * 3);
 for (const g of glows) if (g.fire) { const w = 1 + 0.16 * Math.sin(t * (7 + g.fire * 2.3) + g.fire); g.s.scale.x = g.size * w; if (g.fire > 1) { g.s.scale.y = 4.4 * (1 + 0.3 * Math.sin(t * (8 + g.fire * 1.7) + g.fire * 2)); g.s.position.y = g.y + g.s.scale.y * 0.2; } }
 for (const l of levers) { l.arm.rotation.x += ((l.on ? 2.5 : l.job === 'clock' ? 0.5 : l.t * 1.4) - l.arm.rotation.x) * 0.25; l.arm.rotation.z = l.job === 'clock' && !l.on ? l.t * 25 : 0; l.gl.s.visible = l.bulb.visible = l.used; }
 // shadows: the two nearest lamps every picture, the others take turns
 const near = lights.map(l => [l.light.position.distanceToSquared(eye), l]).sort((a, b) => a[0] - b[0]);
 turn++; const here = roomAt(eye.x, eye.z);
 // a room without its lamps is really dark: only moon, fire and what comes through the door
 { const dark = switches.some(s => !s.on && s.room === here); hemi.intensity += ((dark ? 1.3 : 3.3) - hemi.intensity) * 0.08; }
 // small things far away throw no shadow, nobody would see it
 if (turn % 10 === 0) for (const o of props) if (o.small ??= !/^(chair|velvet|sofa|low|side|stool|box|globe|plantbig|armour|stick)$/.test(o.name)) o.mesh.castShadow = o.p1.distanceToSquared(eye) < 900;
 near.forEach(([, l], i) => { if (i < 2 || (turn + i) % (roomAt(l.p[0], l.p[2]) === here ? 2 : i < 6 ? 4 : 12) === 0) l.light.shadow.needsUpdate = true; });
};
