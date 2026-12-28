// The dark under every vehicle. Moonlight casts a shadow to one side, but the sky is shut out right below the floor too:
// without that a car that stands on its wheels looks as if it floats. All patches are one drawing call.
import {V, min, max, cos, sin, clamp} from './core.js';
import {scene} from './look.js';
import {ground, WRK, BIG, UNDER} from './world.js';
import {CARS} from './cars.js';
import {TR, PARKED} from './truck.js';
const MAX = 260,
 RIM = 0.5;
const geo = new V.InstancedBufferGeometry(),
 flat = new V.PlaneGeometry(2, 2, 4, 6);
geo.index = flat.index;
geo.setAttribute('position', flat.attributes.position);
const at = new V.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), // x, z, turn, how dark
 size = new V.InstancedBufferAttribute(new Float32Array(MAX * 2), 2), // half width, half length
 high = new V.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), // the ground at its four corners
 mid = new V.InstancedBufferAttribute(new Float32Array(MAX), 1); // and in the middle
geo.setAttribute('at', at);
geo.setAttribute('size', size);
geo.setAttribute('high', high);
geo.setAttribute('mid', mid);
geo.instanceCount = 0;
// drawn 14 cm nearer to the eye than it is, so that bumps in the ground do not cut holes into it
const mat = new V.ShaderMaterial({
 side: V.DoubleSide,
 transparent: true,
 depthWrite: false,
 polygonOffset: true,
 polygonOffsetFactor: -3,
 polygonOffsetUnits: -12,
 vertexShader: `attribute vec4 at,high;attribute vec2 size;attribute float mid;varying vec2 q,hs;varying float k;
void main(){vec2 u=position.xy,l=u*(size+${RIM.toFixed(2)});float c=cos(at.z),s=sin(at.z);vec2 f=u*.5+.5;
float y=mix(mix(high.x,high.y,f.x),mix(high.z,high.w,f.x),f.y);y+=(mid-(high.x+high.y+high.z+high.w)*.25)*(1.-abs(u.x))*(1.-abs(u.y));
vec4 v=viewMatrix*vec4(at.x+l.x*c+l.y*s,y+.015,at.y-l.x*s+l.y*c,1.);q=l;hs=size;v.xyz*=1.-.14/max(1.,length(v.xyz));k=at.w*(1.-smoothstep(35.,80.,-v.z));gl_Position=projectionMatrix*v;}`,
 fragmentShader: `varying vec2 q,hs;varying float k;
void main(){vec2 d=abs(q)-hs+.2;float e=length(max(d,0.))+min(max(d.x,d.y),0.);float a=1.-smoothstep(-.12,${(RIM + 0.2).toFixed(2)},e);gl_FragColor=vec4(0.,0.,0.,a*.94*k);}`
});
const mesh = new V.Mesh(geo, mat);
mesh.frustumCulled = false;
mesh.renderOrder = -2;
mesh.name = 'under';
scene.add(mesh);
function put(i, x, z, yaw, w, l, k) {
 const c = cos(yaw),
  s = sin(yaw),
  a = w + RIM,
  b = l + RIM;
 at.setXYZW(i, x, z, yaw, k);
 size.setXY(i, w, l);
 const h = (u, v) => ground(x + u * a * c + v * b * s, z - u * a * s + v * b * c);
 high.setXYZW(i, h(-1, -1), h(1, -1), h(-1, 1), h(1, 1));
 mid.setX(i, ground(x, z));
}
/** a vehicle that drives: `g` stands on the ground with its origin, x half its width, z0 to z1 its length */
function live(i, g, x, z0, z1) {
 const e = g.matrixWorld.elements,
  m = (z0 + z1) / 2,
  X = e[12] + e[8] * m,
  Y = e[13] + e[9] * m,
  Z = e[14] + e[10] * m,
  // on its side or in the air there is less of it
  k = clamp(e[5] * 1.6 - 0.6, 0, 1) * clamp(1 - max(0, Y - ground(X, Z) - 0.12) * 0.8, 0, 1);
 if (k < 0.02) return 0;
 put(i, X, Z, Math.atan2(e[8], e[10]), x, (z1 - z0) / 2, k);
 return 1;
}
let still = 0;
/** once for every picture, before it is drawn */
export function drawUnder() {
 if (!still) {
  for (const w of [...WRK, ...BIG]) if (!w.up) put((w.un = still++), w.x, -w.s, w.yaw, w.w - 0.05, w.L, 1);
  for (const u of UNDER) put(still++, u.x, u.z, u.yaw, u.w, u.L, 1);
 }
 for (const L of [WRK, BIG])
  for (const w of L)
   if (w.un !== undefined && (w.on || w.gone_ || w.moved)) {
    w.moved = 0;
    put(w.un, w.x, w.z ?? -w.s, w.yaw, w.w - 0.05, w.L, 1);
    w.gone_ = w.on; // once more after it was put back
   }
 let n = still;
 if (TR.g.visible) n += live(n, TR.g, 1.2, -3.5, 5.4);
 for (const c of CARS) if (n < MAX && c.g?.visible) n += live(n, c.g, c.K.x, c.K.z0, c.K.z1);
 for (const o of PARKED) if (n < MAX && o.g?.visible) n += live(n, o.g, 1.2, -3.5, 5.4);
 geo.instanceCount = min(n, MAX);
 at.needsUpdate = size.needsUpdate = high.needsUpdate = mid.needsUpdate = true;
}
