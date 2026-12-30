// The open desert: how far the land goes beside the road, its shape, what grows on it, and what one sees of it from far away.
// x metres to the east, s metres to the north (s = -z). Everything is made once at the start, nothing while somebody drives.
import {V, G, sin, cos, atan2, hypot, min, max, abs, PI, floor, clamp, lerp, smooth, fbm, vn, rng, sqrt, exp} from './core.js';
import {scene, U} from './stage.js';
import {moveCirc as move} from './world.js';
/** how far from the middle of the road the land goes to each side, at this metre of road. Every wall and every limit asks this */
export const edge = s => 74 + 236 * smooth(-424, -352, s) * (1 - smooth(262, 330, s));
/** 0 beside the road, 1 where only the open land is */
const open = s => smooth(74, 140, edge(s));
// the dry river, and the table mountains: x, s, radius, height
const RIVER = [
  [-320, -26],
  [-236, -40],
  [-170, -30],
  [-110, -44],
  [-60, -50],
  [0, -46],
  [60, -44],
  [112, -36],
  [160, -8],
  [214, -14],
  [320, 8]
 ],
 MESA = [
  [-146, -196, 27, 24],
  [-250, -146, 20, 19],
  [-256, -262, 38, 31],
  [134, -204, 25, 21],
  [-104, 66, 22, 18],
  [128, 62, 34, 27],
  [266, 124, 34, 30],
  [-262, 136, 34, 26],
  [122, 298, 24, 22],
  [-150, 262, 32, 25],
  [262, -92, 28, 23],
  [-286, 36, 22, 24],
  [124, -384, 21, 18]
 ];
/** [distance, which side] of a point from a line of points */
const line = (P, x, s) => {
 let b = 1e9,
  e = 1;
 for (let i = 1; i < P.length; i++) {
  const [a, c] = P[i - 1],
   u = P[i][0] - a,
   v = P[i][1] - c,
   t = ((x - a) * u + (s - c) * v) / (u * u + v * v),
   k = clamp(t, 0, 1),
   d = hypot(x - a - u * k, s - c - v * k);
  if (d < b) {
   b = d;
   e = t === k && u * (s - c) - v * (x - a) < 0 ? -1 : 1;
  }
 }
 return [b, e];
};
/** a soft line through a few points */
const bend = P => {
 const out = [];
 for (let i = 0; i < P.length - 1; i++) {
  const a = P[max(0, i - 1)],
   b = P[i],
   c = P[i + 1],
   d = P[min(P.length - 1, i + 2)],
   n = Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / 5);
  for (let k = 0; k < n; k++) {
   const t = k / n;
   out.push(
    [0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))
   );
  }
 }
 return [...out, P.at(-1)];
};
/** the one track so far: from the road, over the dry river, to the ship */
export const TRACK = bend([
 [-3, -88],
 [-24, -84],
 [-58, -70],
 [-92, -58],
 [-122, -36],
 [-144, -12],
 [-158, 3],
 [-167, 13]
]);
export const SHIP = {x: -196, s: 34};
/** level ground for what stands out there: x, s, radius */
const FLAT = [[SHIP.x + 4, SHIP.s - 4, 25]];
export {MESA};
export const riverD = (x, s) => line(RIVER, x, s)[0];
const rough = (mx, x, s) => (fbm(x * 0.09 + mx, s * 0.09, 3) - 0.5) * 11;
/** what the open land puts on top of the old height, d metres from the road */
export function wide(x, s, d) {
 const o = open(s);
 if (!o) return 0;
 const far = smooth(45, 115, d);
 // the road lies on a low back, beside it the land falls away and rolls in long waves
 let y = o * (far * (fbm(x * 0.0085 + 9, s * 0.0085 + 40, 3) - 0.45) * 12 - 6.5 * smooth(26, 110, d));
 // dunes in fields: a long side towards the wind, a short one behind the crest
 const m = smooth(0.42, 0.62, vn(x * 0.0062 + 20, s * 0.0062 + 4)) * far * o;
 if (m > 0) {
  const p = (x * 0.8 + s * 0.6) / 54 + vn(x * 0.009, s * 0.009) * 0.7 + 7,
   f = p - floor(p);
  y += m * 5.2 * (f < 0.64 ? smooth(0, 1, f / 0.64) : smooth(1, 0, (f - 0.64) / 0.36));
 }
 y -= o * 3.6 * (1 - smooth(3, 15, riverD(x, s))) * smooth(7, 16, d);
 for (const [mx, ms, r, h] of MESA) {
  let e = hypot(x - mx, s - ms);
  if (e > r + 26) continue;
  e += rough(mx, x, s);
  // rubble at the foot, a wall, a ledge, a second wall, and nearly flat on top
  const foot = 1 - clamp((e - r) / 15, 0, 1);
  y += h * (0.27 * foot * foot + 0.45 * (1 - smooth(r - 3.5, r, e)) + 0.05 * (1 - smooth(r - 7, r - 3.5, e)) + 0.23 * (1 - smooth(r - 10, r - 7, e))) * o;
 }
 return y;
}
/** how high the rim is that closes the land: mountains instead of one long wall */
export const rim = (x, s) => lerp(28, 15 + 34 * smooth(0.3, 0.68, vn(x * 0.004 + 60, s * 0.014 + 30)), open(s));
/** the wind stops the old ridges where the open land begins */
export const calm = (s, d) => 1 - 0.82 * smooth(22, 60, d) * open(s);
/** the river has its own bed out there, the straight dip across the road ends */
export const dip = (s, d) => 1 - smooth(50, 90, d) * open(s);
// ---- a second ground grid, only for the desert: 2 m like the old one, but 720 m wide ----
export const DG = {X: -360, Z: 440, NX: 361, NZ: 401, H: null, W: null};
/** height(x, s) of the whole world comes in, the grid is filled and the ways are made level */
export function layGround(height, C) {
 const {X, Z, NX, NZ} = DG,
  H = (DG.H = new Float32Array(NX * NZ)),
  W = (DG.W = new Float32Array(NX * NZ).fill(99));
 for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) H[j * NX + i] = height(X + i * C, -(Z - j * C));
 const at = (x, s) => [floor((x - X) / C), floor((Z + s) / C)],
  disc = (x, s, r, f) => {
   const [a, b] = at(x, s),
    n = Math.ceil(r / C) + 1;
   for (let j = max(1, b - n); j <= min(NZ - 2, b + n); j++) for (let i = max(1, a - n); i <= min(NX - 2, a + n); i++) f(j * NX + i, X + i * C, j * C - Z);
  };
 for (const [x, s, r] of FLAT) {
  let n = 0,
   y = 0;
  disc(x, s, r, (o, a, b) => hypot(a - x, b - s) < r && (n++, (y += H[o])));
  disc(x, s, r + 22, (o, a, b) => (H[o] = lerp(H[o], y / n + (H[o] - y / n) * 0.12, 1 - smooth(r, r + 22, hypot(a - x, b - s)))));
 }
 // near the track: how far beside its middle, with a sign, so that the ruts can be painted between the points
 const near = new Set();
 for (let i = 1; i < TRACK.length; i++) {
  const P = [TRACK[i - 1], TRACK[i]],
   x = (P[0][0] + P[1][0]) / 2,
   s = (P[0][1] + P[1][1]) / 2;
  disc(x, s, 16, (o, a, b) => {
   const [d, e] = line(P, a, b);
   if (d < abs(W[o])) {
    W[o] = d * e;
    near.add(o);
   }
  });
 }
 const L = [...near].filter(o => abs(W[o]) < 14),
  T = new Float32Array(L.length);
 for (let n = 0; n < 40; n++) {
  L.forEach((o, i) => (T[i] = lerp(H[o], (H[o - 1] + H[o + 1] + H[o - NX] + H[o + NX]) / 4, 1 - smooth(2, 14, abs(W[o])))));
  L.forEach((o, i) => (H[o] = T[i]));
 }
}
/** how far from the middle of the track */
export const wayD = (x, s) => {
 if (!DG.W) return 99;
 const i = Math.round((x - DG.X) / 2),
  j = Math.round((DG.Z + s) / 2);
 return i < 0 || j < 0 || i >= DG.NX || j >= DG.NZ ? 99 : abs(DG.W[j * DG.NX + i]);
};
export const onMesa = (x, s, r = 14) => MESA.some(m => hypot(x - m[0], s - m[1]) < m[2] + r);
/** nobody walks up a wall of rock: a ring of round stones along the foot of every table mountain */
export function mesaWalls(circ) {
 for (const [x, s, r] of MESA) {
  const n = Math.ceil((r * 2 * PI) / 6);
  for (let i = 0; i < n; i++) {
   const a = (i / n) * PI * 2;
   let q = r + 9;
   while (q > r - 9 && q + rough(x, x + cos(a) * q, s + sin(a) * q) > r - 0.6) q -= 0.4;
   circ(x + cos(a) * (q - 4.4), -s - sin(a) * (q - 4.4), 4.6, {ring: [x, -s, q - 4.4]});
  }
 }
}
/** the ground of the desert in squares of 80 m */
export function tiles(root, normal, C, mat, XC, roadX) {
 const {X, Z, NX, NZ, H, W} = DG,
  n = 40,
  v = new V.Vector3(),
  I = [];
 for (let j = 0; j < n; j++)
  for (let i = 0; i < n; i++) {
   const a = j * (n + 1) + i;
   I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
  }
 const idx = new V.Uint16BufferAttribute(I, 1);
 for (let j0 = 0; j0 < NZ - 1; j0 += n)
  for (let i0 = 0; i0 < NX - 1; i0 += n) {
   const xa = X + i0 * C,
    sa = j0 * C - Z,
    w = n * C,
    // behind the rim nobody ever looks
    far = max(edge(sa), edge(sa + w), edge(sa + w / 2)) + 44,
    d = min(...[0, 0.5, 1].map(k => max(xa - roadX(sa + k * w), roadX(sa + k * w) - xa - w)));
   if (d > far) continue;
   const P = [],
    N = [],
    T = [];
   for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
     const o = (j0 + j) * NX + i0 + i,
      x = xa + i * C,
      z = -sa - j * C;
     P.push(x, H[o], z);
     normal(x, z, v);
     N.push(v.x, v.y, v.z);
     // over 50 it is the desert's track: how far beside its middle, see terrainMat
     T.push(100 + clamp(W[o], -20, 20));
    }
   const g = new V.BufferGeometry();
   g.setAttribute('position', new V.Float32BufferAttribute(P, 3));
   g.setAttribute('normal', new V.Float32BufferAttribute(N, 3));
   g.setAttribute('trail', new V.Float32BufferAttribute(T, 1));
   g.setIndex(idx);
   const m = new V.Mesh(g, mat);
   m.receiveShadow = true;
   m.matrixAutoUpdate = false;
   root.add(m);
   XC.push({g: m, s0: sa, s1: sa + w, x0: xa, x1: xa + w});
  }
}
/** The way out of the road has to be open. Most of the rock towers and big stones that stood close beside it stand further out now,
 * in gardens of stone: a few together, and wide open sand between them */
export function spread(lists, roadX) {
 const R = rng(3107),
  N = [];
 for (let i = 0; i < 900 && N.length < 17; i++) {
  const s = -312 + R() * 580,
   x = roadX(s) + (R() < 0.5 ? -1 : 1) * (84 + R() * (edge(s) - 118));
  if (
   edge(s) < 170 ||
   onMesa(x, s, 30) ||
   wayD(x, s) < 26 ||
   riverD(x, s) < 24 ||
   hypot(x - SHIP.x, s - SHIP.s) < 60 ||
   N.some(n => hypot(n[0] - x, n[1] - s) < 66)
  )
   continue;
  N.push([x, s]);
 }
 let i = 0;
 for (const L of lists)
  for (const o of L) {
   // the first look out of the cab keeps its red towers: one leaves the road further on
   if (!o.c || o.c.brk || o.s > 322 || o.s < -240 || (R() > 0.86 && o.c.r < 1.5)) continue;
   const n = N[i++ % N.length],
    a = R() * 6.283,
    e = (4 + 17 * sqrt(R())) * (o.ky ? 1 : 1.15);
   o.x = n[0] + cos(a) * e;
   o.s = n[1] + sin(a) * e;
   o.wide = 1;
   move(o.c, o.x, -o.s);
  }
}
/** what desert.js has to plant: it knows those plants */
export const WILD = [];
/** plants and stones for the wide land, in groups with bare sand between them. Nothing on the track, in the river or on a table mountain */
export function sow({roadX, clear, breaks, circ, D, K, GD, CA}) {
 const R = rng(90210),
  u = (a, b) => a + (b - a) * R(),
  free = (x, s, r) => wayD(x, s) > r + 2 && !onMesa(x, s) && !FLAT.some(f => hypot(x - f[0], s - f[1]) < f[2] + r);
 for (let i = 0; i < 330; i++) {
  const s = u(-396, 318),
   E = edge(s),
   x = roadX(s) + (R() < 0.5 ? -1 : 1) * u(58, E - 6),
   q = R(),
   wet = riverD(x, s);
  if (abs(x - roadX(s)) > E - 5 || !free(x, s, 3) || wet < 7 || !clear(x, s, 50)) continue;
  // where the night starts everything is seen at once: fewer there
  if (s < -230 && R() < 0.66) continue;
  // the green ones like the river
  const lead = wet < 30 && q < 0.7 ? (q < 0.3 ? 'dead' : 'pear') : q < 0.3 ? 'joshua' : q < 0.52 ? 'pear' : q < 0.72 ? 'slab' : q < 0.88 ? 'saguaro' : 'dead',
   n = 2 + R() * 4.5;
  for (let j = 0; j < n; j++) {
   const a = R() * 6.283,
    e = 9 * sqrt(R()),
    X = x + cos(a) * e,
    S = s + sin(a) * e,
    o = {x: X, s: S, r: R() * 6.28, wide: 1},
    k = R();
   if (!free(X, S, 2)) continue;
   if (lead === 'saguaro') CA.push(((o.k = 0.7 + k * 0.9), breaks('cactus', o, 0.36 * o.k), o));
   else if (lead === 'dead') D.push(((o.k = 0.8 + k * 0.8), breaks('tree', o, 0.2), o));
   else WILD.push([lead, X, S, R(), k]);
  }
  for (let j = 0; j < 8; j++) {
   const X = x + u(-15, 15),
    S = s + u(-15, 15);
   if (free(X, S, 0)) GD.push({x: X, s: S, r: R() * 6.28, wide: 1, k: u(0.6, 1.5)});
  }
  if (R() < 0.7) {
   const X = x + u(-13, 13),
    S = s + u(-13, 13),
    k = 0.4 + R() * R() * 1.14,
    o = {x: X, s: S, r: R() * 6.28, wide: 1, k, d: k * 0.25, rx: R()};
   if (!free(X, S, 2)) continue;
   K.push(o);
   if (k > 0.7) k < 1.55 ? breaks('stone', o, k * 0.75) : (o.c = circ(X, -S, k * 0.75, {tall: k > 1.7}));
  }
 }
}
// ---- what one sees from far away. It is drawn first, for each view with a camera that reaches much further; then the depth is wiped and
// everything near stands in front of it. So the near picture may end where the fog ends, and there is never a hole behind it ----
const FU = {
 fog: {value: scene.fog.color},
 hor: {value: new V.Color()},
 den: {value: 0.02},
 near: {value: 90},
 k: {value: 1},
 h: U.h,
 a: {value: 0},
 at: {value: new V.Vector3()},
 // the light on it, moon or sun: where from and which colour. kl: how much the ship's lamp still shows
 md: {value: new V.Vector3(0.4644, 0.5573, -0.69)},
 mc: {value: new V.Color(0.55, 0.72, 1)},
 kl: {value: 0}
};
/** the ship's lamp turns: how often it comes round, in seconds */
const TURN = 11;
export const FAR = {land: null, lamp: null, beam: null, two: null};
/** a ring of table mountains behind the rim: [distance, height, seed] */
const ring = (P, I, r, H, sd) => {
 const n = 420,
  a0 = P.length / 3;
 for (let i = 0; i <= n; i++) {
  const a = ((i % n) / n) * PI * 2,
   v = fbm(cos(a) * 3.1 + sd, sin(a) * 3.1 + sd * 2, 3),
   h = H * (0.16 + 0.34 * smooth(0.4, 0.42, v) + 0.24 * smooth(0.49, 0.505, v) + 0.26 * smooth(0.56, 0.57, v)) * (0.96 + 0.08 * vn(i * 0.5, sd)),
   e = r * (1 + 0.12 * (fbm(cos(a) * 2 + sd, sin(a) * 2, 2) - 0.5));
  for (const [q, y] of [
   [-10, -40],
   [h * 0.7, h * 0.38],
   [h * 0.85, h]
  ])
   P.push(cos(a) * (e * 0.86 + q), y, sin(a) * (e * 1.12 + q) + 40);
 }
 for (let i = 0; i < n; i++)
  for (let j = 0; j < 2; j++) {
   const a = a0 + i * 3 + j;
   I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
  }
};
export function farLand(back, at) {
 const c = 6,
  P = [],
  I = [],
  nx = (DG.NX - 1) / c + 1,
  nz = Math.floor((DG.NZ - 1) / c) + 1;
 for (let j = 0; j < nz; j++)
  for (let i = 0; i < nx; i++) {
   const o = j * c * DG.NX + i * c;
   P.push(DG.X + i * c * 2, DG.H[o] - 0.8, DG.Z - j * c * 2);
  }
 for (let j = 0; j < nz - 1; j++)
  for (let i = 0; i < nx - 1; i++) {
   const a = j * nx + i;
   I.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx);
  }
 ring(P, I, 560, 78, 3);
 ring(P, I, 980, 150, 11);
 // the ship as a black shape, until one is near enough for the real one
 const box = (x, y, z, w, h, d) => {
  const g = new V.BoxGeometry(w, h, d),
   p = g.attributes.position,
   n = P.length / 3;
  for (let i = 0; i < p.count; i++) {
   const q = at(x + p.getX(i), y + p.getY(i), z + p.getZ(i));
   P.push(q.x, q.y, q.z);
  }
  for (const i of g.index.array) I.push(n + i);
 };
 box(0, 4, -2, 10, 8, 38);
 box(0, 5.5, 18, 5, 11, 9);
 box(0, 10.4, -15, 8.6, 4.2, 7);
 box(0, 13.8, -15.4, 7, 3.2, 5);
 box(0, 18, -17, 2.6, 5, 2.6);
 for (const z of [-6, 6]) box(0, 14, z, 0.7, 11.6, 0.7);
 const g = new V.BufferGeometry();
 g.setAttribute('position', new V.Float32BufferAttribute(P, 3));
 g.setIndex(I);
 g.computeVertexNormals();
 const m = (FAR.land = new V.Mesh(
  g,
  new V.ShaderMaterial({
   transparent: true,
   side: V.DoubleSide,
   uniforms: FU,
   vertexShader:
    'varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz-cameraPosition;n=normal;gl_Position=projectionMatrix*viewMatrix*p;}',
   // the further away, the more of the night's own light lies before it: near ranges are darker than far ones
   fragmentShader: `varying vec3 w,n;uniform vec3 fog,hor,at,md,mc;uniform float den,near,k,kl;void main(){float l=length(w);if(l<near)discard;vec3 c=mix(fog,hor,.6*smoothstep(130.,1150.,l));float q=den*l;
c+=mc*max(0.,dot(normalize(n),md))*(.006*exp(-q*q*.42)+.0016);
// her own lamp shines on the deck and on the sand below
vec3 e=at-cameraPosition-w;float r=dot(e,e);c+=kl*vec3(1.,.6,.28)*3.2/(36.+r)*(.3+.7*abs(dot(normalize(n),normalize(e))))*exp(-q*.5);gl_FragColor=vec4(c,k);}`
  })
 ));
 m.frustumCulled = false;
 back.add(m);
 // the lamp on her mast, and the beam that goes round
 const top = at(0, 20.4, 6);
 FU.at.value.copy(top);
 const lg = new V.BufferGeometry();
 lg.setAttribute('position', new V.Float32BufferAttribute(top.toArray(), 3));
 const add = {transparent: true, depthWrite: false, blending: V.AdditiveBlending, uniforms: FU};
 FAR.lamp = new V.Points(
  lg,
  new V.ShaderMaterial({
   ...add,
   vertexShader: `varying float b;uniform float h,a,den;void main(){vec4 p=viewMatrix*vec4(position,1.);vec3 e=cameraPosition-position;float l=length(e),t=atan(e.x,e.z);b=(1.7+5.*pow(abs(cos(t-a)),150.))*exp(-l*den*.16);gl_PointSize=clamp(h*(6.+8.*smoothstep(1.4,4.,b))/l,h*.022,h*.2);gl_Position=projectionMatrix*p;}`,
   fragmentShader:
    'varying float b;uniform float k,kl;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float s=1.-r;gl_FragColor=vec4(vec3(1.,.8,.5)*b*k*kl*(exp(-r*r*46.)*7.+exp(-r*r*8.)*.2+.05*s*s)*s,1.);}'
  })
 );
 const bg = new V.BufferGeometry(),
  Q = [];
 for (const e of [0, 1])
  for (const [x, y] of [
   [0, -1],
   [1, -1],
   [1, 1],
   [0, -1],
   [1, 1],
   [0, 1]
  ])
   Q.push(x, y, e);
 bg.setAttribute('position', new V.Float32BufferAttribute(Q, 3));
 FAR.beam = new V.Mesh(
  bg,
  new V.ShaderMaterial({
   ...add,
   side: V.DoubleSide,
   vertexShader: `varying vec2 q;varying float f;uniform vec3 at;uniform float a;void main(){float t=a+position.z*3.14159;vec3 d=normalize(vec3(sin(t),-.012,cos(t))),e=at-cameraPosition,s=normalize(cross(d,normalize(e+d*position.x*60.)));q=position.xy;f=1.+3.*pow(max(0.,-dot(d,normalize(e))),6.);gl_Position=projectionMatrix*viewMatrix*vec4(at+d*position.x*170.+s*position.y*mix(.25,8.5,position.x),1.);}`,
   fragmentShader:
    'varying vec2 q;varying float f;uniform float k,kl;void main(){float w=1.-q.y*q.y,s=1.-q.x;gl_FragColor=vec4(vec3(1.,.84,.6)*w*w*s*s*f*(.012+.05*exp(-q.x*22.))*k*kl,1.);}'
  })
 );
 for (const m of [FAR.lamp, FAR.beam]) ((m.frustumCulled = false), back.add(m));
 // the lamp over the gate in the wall, and the red light in the sky (wall.js says where and how bright)
 const tg = new V.BufferGeometry();
 tg.setAttribute('position', new V.Float32BufferAttribute(new Float32Array(6), 3));
 tg.setAttribute('tint', new V.Float32BufferAttribute(new Float32Array(6), 3));
 tg.setAttribute('big', new V.Float32BufferAttribute(new Float32Array(2), 1));
 FAR.two = new V.Points(
  tg,
  new V.ShaderMaterial({
   ...add,
   vertexShader:
    'attribute vec3 tint;attribute float big;varying vec3 c;uniform float h,den;void main(){vec4 p=viewMatrix*vec4(position,1.);float l=length(p.xyz);c=tint*exp(-l*den*.14);gl_PointSize=clamp(h*big/l,h*.012,h*.5);gl_Position=projectionMatrix*p;}',
   fragmentShader:
    'varying vec3 c;uniform float k;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float s=1.-r;gl_FragColor=vec4(c*k*(exp(-r*r*170.)*7.+exp(-r*r*16.)*.24+.05*s*s)*s,1.);}'
  })
 );
 FAR.two.frustumCulled = false;
 back.add(FAR.two);
}
/** before the picture: what the far land looks like from here. D = where the near picture ends */
export function stepFar(eyes, D, hor, storm, n) {
 if (!FAR.land) return;
 let s = 1e9;
 for (const e of eyes) s = min(s, abs(-e.z + 47));
 const d = scene.fog.density,
  on = s < 402;
 FU.k.value = (1 - storm) * (1 - smooth(0.03, 0.05, d)) * (1 - smooth(350, 400, s));
 FU.den.value = d;
 FU.near.value = D * 0.74;
 FU.hor.value.copy(hor);
 const c = G.clock;
 FU.md.value.fromArray(c.dir).normalize();
 if (c.sun > 0) FU.mc.value.setRGB(1, 0.74, 0.44).multiplyScalar(26 * c.sun);
 else FU.mc.value.setRGB(0.55, 0.72, 1).multiplyScalar(c.moon);
 FU.kl.value = 1 - 0.92 * c.light;
 FU.a.value = G.calm ? 0.9 : ((n / 1000 / TURN) % 1) * PI * 2;
 for (const k of ['land', 'lamp', 'beam', 'two']) FAR[k].visible = on && FU.k.value > 0.01 && !(FAR.off && k !== 'land');
}
/** how far the near picture has to reach from here: in the desert to the end of the fog, elsewhere as ever */
export const reach = (z, D) => lerp(260, min(260, D + 8), smooth(-440, -380, -z) * (1 - smooth(300, 340, -z)));
/** who sleeps at the ship: [kind, x, metres of road, looks to, what else] */
export const SLEEP = [
 ['stray', -181, 19, 1.2, {}],
 ['stray', -194, 7, -0.6, {play: 1}],
 ['stray', -170, 34, 2.4, {play: 1}],
 ['stray', -203, 11, 0.3, {}],
 ['runner', -177, 39, -2.2, {}]
];
