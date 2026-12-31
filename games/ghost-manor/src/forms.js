// Nice shapes for guns and robots: rounded boxes, turned pieces, curved outlines. And one surface for all of them: paint with scratches, wood with grain, metal that shines.
import * as T from 'three';
import {mergeGeometries, toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), S = Math.PI / 2;
/** what a piece is made of, kept in the fourth number of its colour */
export const PAINT = 0, RUBBER = 0.33, WOODY = 0.66, METAL = 1;
const make = {
 /** w, h, d, how round */
 box: (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.05, h / 2.05, d / 2.05)),
 ball: (w, h = w, d = w) => new T.SphereGeometry(0.5, 20, 14).scale(w, h, d),
 /** half a ball, the flat side down */
 dome: (w, h = w / 2, d = w) => new T.SphereGeometry(0.5, 22, 9, 0, Math.PI * 2, 0, S).scale(w, h * 2, d),
 /** along y: length, radius below, radius above, corners */
 rod: (l, r, r2 = r, n = 16) => new T.CylinderGeometry(r2, r, l, n),
 /** a rod with round ends */
 pill: (l, r) => new T.CapsuleGeometry(r, l, 5, 12),
 ring: (r, t, arc = Math.PI * 2) => new T.TorusGeometry(r, t, 8, 24, arc),
 /** turned on a lathe round y: [radius, height] */
 lathe: (p, n = 22) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n),
 /** the outline of a gun part from the side, [forward, up], and how wide it is */
 side: (pts, w, r = 0.03, soft = false) => {
  const s = new T.Shape(soft ? new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1])), true, 'catmullrom', 0.5).getPoints(pts.length * 5) : pts.map(p => new T.Vector2(...p)));
  return new T.ExtrudeGeometry(s, {depth: Math.max(0.001, w - r * 2), bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 3, steps: 1}).translate(0, 0, -(w - r * 2) / 2).rotateY(S);
 }
};
/** [form, what it is made of, colour, [x, y, z], [turn x, y, z], ...sizes]. Gives one geometry without corners shared */
export const piece = ([f, mat, c, at = [0, 0, 0], turn = [0, 0, 0], ...a]) => {
 let g = make[f](...a); if (f === 'side') g = toCreasedNormals(g, 0.7); if (g.index) g = g.toNonIndexed();
 g.applyMatrix4(new T.Matrix4().compose(V(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn)), V(1, 1, 1))); g.deleteAttribute('uv');
 const n = g.attributes.position.count, k = new T.Color(c), col = new Float32Array(n * 4); if (c === GLOW) k.setRGB(3.2, 0.22, 0.04);
 for (let i = 0; i < n; i++) { k.toArray(col, i * 4); col[i * 4 + 3] = mat; }
 g.setAttribute('color', new T.BufferAttribute(col, 4)); g.clearGroups(); return g;
};
export const GLOW = 0xff2010;
export const form = list => mergeGeometries(list.map(piece));
/** the room as shiny metal sees it: dark, with warm lamps and one blue window */
let env = null;
export const makeEnv = ren => {
 const s = new T.Scene(), add = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
 s.background = new T.Color(0x1c0d0a); add(0xffb060, 14, 0, 9, 0, 5, 5); add(0xff9a48, 9, 9, 2, -4, 2, 5); add(0xffa860, 8, -9, 3, 3, 2, 5); add(0x6f86b8, 1.3, 2, 3, 10, 4, 4); add(0xff9a50, 2.2, -4, 6, 8, 3, 3); add(0x7a2818, 1, 0, -9, 0, 20, 20); add(0xffd0a0, 5, -3, 5, -9, 6, 0.6);
 const p = new T.PMREMGenerator(ren); env = p.fromScene(s, 0.03).texture; p.dispose(); for (const m of coats) { m.envMap = env; m.needsUpdate = true; }
};
const coats = [];
/** tint: what the white paint of a thing really is */
export const coat = (tint = 0xffffff, shine = 0.7) => {
 const m = new T.MeshStandardMaterial({vertexColors: true, envMap: env, envMapIntensity: shine}), u = {value: new T.Color(tint)};
 m.onBeforeCompile = s => {
  s.uniforms.tint = u;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vAt; uniform vec3 tint; float ruf, met;
float hs(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1, 0, 0)), f.x), mix(hs(i + vec3(0, 1, 0)), hs(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hs(i + vec3(0, 0, 1)), hs(i + vec3(1, 0, 1)), f.x), mix(hs(i + vec3(0, 1, 1)), hs(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
  .replace('#include <color_fragment>', `float kd = vColor.a; vec3 cc = vColor.rgb; float big = ns(vAt * 3.5 + 9.), fine = ns(vAt * 34.);
if (kd < .16) { float w = smoothstep(.7, .75, ns(vAt * vec3(13., 17., 13.)) * .66 + fine * .34); cc *= tint * (.86 + .22 * big); cc = mix(cc, vec3(.1, .085, .075), w); ruf = mix(.34 + .22 * big, .55, w); met = mix(.05, .7, w); }
else if (kd < .5) { cc *= .8 + .4 * fine; ruf = .72; met = 0.; }
else if (kd < .83) { float g = ns(vec3(vAt.x * 9., vAt.y * 13. + big * 2., vAt.z * 1.7)), l = ns(vec3(vAt.x * 30., vAt.y * 46., vAt.z * 3.)); cc *= .62 + .55 * g + .3 * l; ruf = .36 + .2 * l; met = 0.; }
else { cc *= .8 + .35 * big; ruf = .24 + .22 * big + .12 * fine; met = .88; }
diffuseColor.rgb *= cc;`).replace('#include <emissivemap_fragment>', 'if (vColor.r > 2.) totalEmissiveRadiance += vColor.rgb * .45;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = ruf;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = met;');
 };
 m.userData.u = u; m.customProgramCacheKey = () => 'coat'; coats.push(m); return m;
};
