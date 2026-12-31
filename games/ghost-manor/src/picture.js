// The picture: what the scene looks like after it is drawn. Contact shading, things mirrored in the floor, light in the air with real shadows in it, halos, a slow eye, the film.
// High and Medium go through all of it. Low is drawn straight onto the screen. Key L steps through the three by hand.
import * as T from 'three';
import {lights} from './world.js';
import {roomAt} from './mapdata.js';
/** px: never more million points than this. aa: samples. n: taps for contact shading. ray: steps of a mirrored ray. lamps, air: how many lamps light up the air, with how many steps each */
export const LEVELS = {High: {px: 3.7, aa: 4, n: 10, ray: 26, lamps: 4, air: 12}, Medium: {px: 2.1, aa: 2, n: 6, ray: 14, lamps: 2, air: 8}, Low: {px: 1.5}};
const NAMES = Object.keys(LEVELS), NL = 4;
/** what one can turn: how strong each of them is */
export const LOOK = {shade: 1.15, back: 0.5, mirror: 1.5, air: 0.0002, dust: 0.4, halo: 0.12, eye: [0.4, -0.45, 0.4], sat: 0.92, edge: 0.42, grain: 0.012};
// ---- how lamps light things, for every level
{
 const C = T.ShaderChunk, swap = (k, a, b) => { const c = C[k]; if ((C[k] = c.split(a).join(b)) === c) throw Error('three has changed: ' + k); };
 // very bright light is pressed down: pale things beside a lamp keep their colour. And a lamp that shines on the back of a thing asks for no shadow
 for (const [n, k] of [['Spot', 5], ['Point', 9]]) swap('lights_fragment_begin', `get${n}LightInfo( ${n.toLowerCase()}Light, geometryPosition, directLight );`, `get${n}LightInfo( ${n.toLowerCase()}Light, geometryPosition, directLight );
{ float l_ = max(directLight.color.r, max(directLight.color.g, directLight.color.b)); directLight.color /= 1. + max(0., l_ - ${k}.) / ${k + 4}.; directLight.visible = directLight.visible && dot(geometryNormal, directLight.direction) > 0.; }`);
 swap('lights_fragment_begin', 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', 'if (directLight.visible) { RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); }');
 // Low: four looks at the shadow instead of seventeen, blended, so the edge is as clean but not as soft
 swap('shadowmap_pars_fragment', /#if defined\( SHADOWMAP_TYPE_PCF \)(?= *\n)/, `#if defined( SHADOWMAP_TYPE_PCF ) && defined( TONE_MAPPING )
 vec2 tx_ = vec2(1.) / shadowMapSize, uv_ = shadowCoord.xy, f_ = fract(uv_ * shadowMapSize + .5); uv_ -= f_ * tx_;
 shadow = mix(mix(texture2DCompare(shadowMap, uv_, shadowCoord.z), texture2DCompare(shadowMap, uv_ + vec2(tx_.x, 0.), shadowCoord.z), f_.x), mix(texture2DCompare(shadowMap, uv_ + vec2(0., tx_.y), shadowCoord.z), texture2DCompare(shadowMap, uv_ + tx_, shadowCoord.z), f_.x), f_.y);
#elif defined( SHADOWMAP_TYPE_PCF )`);
 // how shiny a point is goes along in the fourth number of the picture: 1 is dull, 0 a mirror, 2 is see-through glass. Whoever draws straight to the screen has a film curve in it and stays at 1
 C.opaque_fragment += `
#if defined( OPAQUE ) && defined( STANDARD ) && ! defined( TONE_MAPPING )
#ifdef USE_TRANSMISSION
gl_FragColor.a = 2.;
#else
gl_FragColor.a = smoothstep(.2, .6, roughnessFactor);
#endif
#endif`;
}
const V2 = () => new T.Vector2(), V4 = () => new T.Vector4(), HALF = T.HalfFloatType;
let ren, say = () => {}, lv = 'Low', W = 0, H = 0, rt = null, tr = null, tr2 = null, air = null, air2 = null, bl = [], eye = null, eyeN = 0, cut = true, slow = 0, byHand = false;
// ---- one triangle over the whole picture
const tri = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), sheet = new T.Mesh(tri), room = new T.Scene(), flat = new T.Camera();
sheet.frustumCulled = false; room.add(sheet); room.matrixAutoUpdate = room.matrixWorldAutoUpdate = false;
const mat = (uniforms, fragmentShader, o = {}) => new T.ShaderMaterial({uniforms, vertexShader: 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'precision highp float; precision highp int; precision highp sampler2D; varying vec2 u;\n' + fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...o});
const pass = (m, to) => { sheet.material = m; ren.setRenderTarget(to); ren.render(room, flat); };
/** soft noise that goes on at its edges */
const noise = (() => {
 const n = 64, d = new Uint8Array(n * n * 4), g = [8, 16].map(f => Array.from({length: f * f * 4}, Math.random)), s = x => x * x * (3 - 2 * x);
 for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) { let v = 0; [8, 16].forEach((f, k) => { const a = (x / n) * f, b = (y / n) * f, i = a | 0, j = b | 0, p = s(a - i), q = s(b - j), at = (i, j) => g[k][((j % f) * f + (i % f)) * 4 + c]; v += (k ? 0.35 : 0.65) * ((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q); }); d[(y * n + x) * 4 + c] = Math.max(0, Math.min(1, (v - 0.5) * 1.7 + 0.5)) * 255; }
 const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const U = {d: {value: null}, t: {value: null}, ip: {value: new T.Matrix4()}, pm: {value: new T.Matrix4()}, cw: {value: new T.Matrix4()}, nz: {value: noise}, time: {value: 0}, zf: {value: V2()}};
// a pattern of 4 by 4 points that the smoothing of 4 by 4 points takes away again
const DITHER = 'float dither(ivec2 q) { q &= 3; int x = q.x ^ q.y; return (float(((x & 1) << 3) | ((q.y & 1) << 2) | (x & 2) | ((q.y & 2) >> 1)) + .5) / 16.; }\n',
 SAFE = 'vec3 safe(vec3 c, float m) { return all(lessThan(abs(c), vec3(9e3))) ? clamp(c, 0., m) : vec3(0.); }\n',
 // how far away the point of the depth picture is
 FAR = 'uniform sampler2D d; uniform vec2 zf; float away(float z) { return 1. / max(zf.x + z * zf.y, 1e-5); }\n';
/* Traced through the depth picture, half size. Out: light that is mirrored or thrown back by what is near (rgb), contact shading (a) */
const mTrace = mat({...U, k: {value: new T.Vector3()}}, `#include <common>
uniform sampler2D t, nz; uniform mat4 ip, pm, cw; uniform vec3 k;
${FAR}${DITHER}${SAFE}
vec3 at(vec2 q) { vec4 p = ip * vec4(q * 2. - 1., textureLod(d, q, 0.).r * 2. - 1., 1.); return p.xyz / p.w; }
void main() {
 ivec2 full = textureSize(d, 0); vec2 px = 1. / vec2(full), q = (vec2(min(ivec2(gl_FragCoord.xy) * 2, full - 1)) + .5) * px;
 vec3 p = at(q); float z = -p.z; gl_FragColor = vec4(0., 0., 0., 1.); if (z > 120.) return;
 float dull = textureLod(t, q, 0.).a; if (dull > 1.3) return;
 // which side belongs to the same surface? the one where two steps go on straight to this point (the way N8AO does it, CC0)
 float d0 = textureLod(d, q, 0.).r; vec2 X = vec2(px.x, 0.), Y = vec2(0., px.y);
 #define OFF(o) abs(2. * textureLod(d, q + o, 0.).r - textureLod(d, q + 2. * o, 0.).r - d0)
 vec3 n = cross(OFF(X) < OFF(-X) ? at(q + X) - p : p - at(q - X), OFF(Y) < OFF(-Y) ? at(q + Y) - p : p - at(q - Y));
 n *= inversesqrt(max(dot(n, n), 1e-20)); vec3 v = p / max(length(p), 1e-4); if (dot(n, v) > 0.) n = -n;
 float j = dither(ivec2(gl_FragCoord.xy)), R = 1.5 + z * .035, an = j * 6.283, sum = 0.; vec3 back = vec3(0.);
 vec2 size = R * .5 * vec2(pm[0][0], pm[1][1]) / max(z, .5); size *= min(1., .22 / max(size.y, 1e-4));
 for (int i = 0; i < TAPS; i++) {
  float f = (float(i) + .35 + .6 * j) / float(TAPS); an += 2.4; vec2 o = q + vec2(cos(an), sin(an)) * f * size;
  if (o.x < 0. || o.y < 0. || o.x > 1. || o.y > 1.) continue;
  vec4 s = textureLod(t, o, 0.); if (s.a > 1.3) continue;
  vec3 w = at(o) - p; float l = dot(w, w), h = max(0., dot(w, n) - .03 - z * .004) / (l + .06) * smoothstep(R * R * 1.6, R * R * .2, l); sum += h; back += safe(s.rgb, 3.) * h * sqrt(l);
 }
 gl_FragColor.a = clamp(1. - sum * k.x * 1.5 / float(TAPS), 0., 1.); gl_FragColor.rgb = back * k.y * .6 / float(TAPS);
 // mirrored: strong where one looks along a surface, nothing on rugs and cloth
 float shine = 1. - clamp(dull, 0., 1.), flatness = 1. - clamp(-dot(n, v), 0., 1.); flatness *= flatness; float F = shine * k.z * (.09 + .9 * flatness * sqrt(flatness)); if (F < .008) return;
 vec3 P = (cw * vec4(p, 1.)).xyz, N = mat3(cw) * n; vec2 wob = texture(nz, (abs(N.y) > .6 ? P.xz : vec2(P.x + P.z, P.y)) * .11).rg - .5; vec3 r = n + transpose(mat3(cw)) * vec3(wob.x, 0., wob.y) * .035;
 // the duller, the more the rays of neighbours go apart
 float g = fract(j * 7.31 + .17) - .5; r = normalize(reflect(v, normalize(r))); r.y += g * dull * .14; r.x += (fract(j * 3.7 + .4) - .5) * dull * .05; if (dot(r, n) < .01) return;
 float far = 70.; if (r.z > 0.) far = min(far, (z - .2) / r.z); if (far < .1) return;
 vec3 s0 = p + n * (.02 + z * .0025), s1 = s0 + r * far; vec4 c0 = pm * vec4(s0, 1.), c1 = pm * vec4(s1, 1.); float i0 = 1. / max(c0.w, .05), i1 = 1. / max(c1.w, .05); vec2 u0 = c0.xy * i0 * .5 + .5, du = c1.xy * i1 * .5 + .5 - u0;
 vec2 lim = vec2(du.x > 0. ? (1. - u0.x) / max(du.x, 1e-5) : u0.x / max(-du.x, 1e-5), du.y > 0. ? (1. - u0.y) / max(du.y, 1e-5) : u0.y / max(-du.y, 1e-5)); float end = clamp(min(lim.x, lim.y), 0., 1.), last = 0., hit = -1., was = z;
 for (int i = 0; i < STEPS; i++) {
  float s = (float(i) + .2 + .8 * j) / float(STEPS); s = end * s * mix(s, 1., .45); float ze = 1. / mix(i0, i1, s), zd = away(textureLod(d, u0 + du * s, 0.).r), over = ze - zd;
  if (over > .02 && over < abs(ze - was) * 1.3 + .35 + ze * .02) { hit = s; break; } last = s; was = ze;
 }
 vec3 got = vec3(.035, .022, .016); 
 if (hit > 0.) {
  float lo = last, hi = hit; for (int i = 0; i < 5; i++) { float m = (lo + hi) * .5; if (1. / mix(i0, i1, m) > away(textureLod(d, u0 + du * m, 0.).r)) hi = m; else lo = m; }
  vec2 h = u0 + du * hi; float zh = 1. / mix(i0, i1, hi), ok = 1. - smoothstep(.25, .8 + zh * .03, abs(zh - away(textureLod(d, h, 0.).r)));
  vec2 rim = smoothstep(vec2(0.), vec2(.09, .12), h) * smoothstep(vec2(0.), vec2(.09, .12), 1. - h); float len = zh - z;
  got = mix(got, safe(textureLod(t, h, 0.).rgb, 5.), ok * rim.x * rim.y * exp(-max(0., len) * .012));
 }
 gl_FragColor.rgb += got * F * gl_FragColor.a;
}`, {defines: {TAPS: 10, STEPS: 26}});
/* 4 by 4 points, only those equally far away count */
const mSoft = mat({...U, s: {value: null}}, `uniform sampler2D s; ${FAR}
void main() { ivec2 q = ivec2(gl_FragCoord.xy), top = textureSize(s, 0) - 1, full = textureSize(d, 0) - 1; float z = away(texelFetch(d, min(q * 2, full), 0).r); vec4 c = vec4(0.); float w = 0.;
 for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { ivec2 o = clamp(q + ivec2(x, y), ivec2(0), top); float k = 1. / (.02 + abs(away(texelFetch(d, min(o * 2, full), 0).r) - z) / z); c += texelFetch(s, o, 0) * k; w += k; } gl_FragColor = c / w; }`);
/* Light in the air, a quarter of the size. The line of sight is followed through each lamp's light, and at every step the lamp's own shadow picture says whether light gets there: so people and chairs cut dark shafts, seen or not */
const AU = {n: {value: 0}, p: {value: Array.from({length: NL}, V4)}, a: {value: Array.from({length: NL}, V4)}, c: {value: Array.from({length: NL}, V4)}, m: {value: Array.from({length: NL}, () => new T.Matrix4())}, dust: {value: 1}};
for (let i = 0; i < NL; i++) AU['sh' + i] = {value: null};
const airText = lamps => `#include <packing>
uniform sampler2D nz; uniform mat4 ip, cw; uniform float time, dust; uniform int n; uniform vec4 p[${NL}], a[${NL}], c[${NL}]; uniform mat4 m[${NL}]; ${Array.from({length: lamps}, (_, i) => `uniform sampler2D sh${i};`).join(' ')}
${FAR}${DITHER}
void main() {
 ivec2 full = textureSize(d, 0); vec2 q = (vec2(min(ivec2(gl_FragCoord.xy) * 4 + 1, full - 1)) + .5) / vec2(full); float dz = texture(d, q).r; vec4 e = ip * vec4(q * 2. - 1., dz * 2. - 1., 1.); e.xyz /= e.w; float len = min(length(e.xyz), 130.), j = dither(ivec2(gl_FragCoord.xy)); vec3 D = mat3(cw) * normalize(e.xyz), C = cw[3].xyz, sum = vec3(0.);
${Array.from({length: lamps}, (_, i) => ` if (n > ${i}) {
  vec3 v = C - p[${i}].xyz; float b = -dot(v, D), hh = max(dot(v, v) - b * b, 0.), RR = p[${i}].w * p[${i}].w;
  if (hh < RR) { float w = sqrt(RR - hh), t0 = max(.05, b - w), t1 = min(len, b + w);
   if (t1 > t0) { float h = sqrt(hh + 6.), a0 = atan((t0 - b) / h), a1 = atan((t1 - b) / h), s = 0.;
    for (int g = 0; g < STEPS; g++) {
     float t = b + h * tan(mix(a0, a1, (float(g) + j) / float(STEPS))); vec3 w3 = C + D * t, o = w3 - p[${i}].xyz; float l = max(length(o), .01), ca = dot(o, a[${i}].xyz) / l; if (ca < a[${i}].w) continue;
     vec4 q4 = m[${i}] * vec4(w3, 1.); if (q4.w <= 0.) continue; q4.xyz /= q4.w; float lit = q4.x > 0. && q4.y > 0. && q4.x < 1. && q4.y < 1. ? step(q4.z - .0015, unpackRGBAToDepth(textureLod(sh${i}, q4.xy, 0.))) * 1.5 - .5 : 0.; // what is in the shadow takes a little away, so shafts stay clear
     float f = 1. - l * l / RR, ph = .5 - .5 * dot(o / l, D); vec2 wind = vec2(time * .021, time * -.013); float mote = texture(nz, w3.xz * .043 + wind + w3.y * .017).r * texture(nz, w3.zy * .071 - wind.yx).g * 4.;
     s += lit * f * smoothstep(a[${i}].w, mix(a[${i}].w, 1., .45), ca) * (.16 + 1.7 * ph * ph * ph) * mix(1., mote, dust) * smoothstep(.0, 5., t);
    } sum += c[${i}].rgb * max(0., s) * (a1 - a0) / (h * float(STEPS)); } } }`).join('\n')}
 gl_FragColor = vec4(min(sum, vec3(4.)), away(dz)); if (!all(lessThan(abs(sum), vec3(9e3)))) gl_FragColor.rgb = vec3(0.);
}`;
const mAir = mat({...U, ...AU}, airText(NL), {defines: {STEPS: 12}});
const mAirSoft = mat({s: {value: null}}, `uniform sampler2D s; void main() { ivec2 q = ivec2(gl_FragCoord.xy), top = textureSize(s, 0) - 1; float z = texelFetch(s, q, 0).a; vec4 c = vec4(0.); for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec4 o = texelFetch(s, clamp(q + ivec2(x, y), ivec2(0), top), 0); c += vec4(o.rgb, 1.) / (.05 + abs(o.a - z) / z); } gl_FragColor = vec4(c.rgb / c.a, z); }`);
/* Smaller and smaller, and how bright it is (as a power of two) in the fourth number for the eye */
const mDown = mat({s: {value: null}, one: {value: 0}}, `uniform sampler2D s; uniform float one; ${SAFE}
void main() { vec2 p = 1. / vec2(textureSize(s, 0)); vec4 c = vec4(0.); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec4 q = textureLod(s, u + vec2(x, y) * p * 1.4, 0.); if (one > .5) { q.rgb = safe(q.rgb, 14.); q.a = log2(dot(q.rgb, vec3(.3, .59, .11)) + .001); float m = max(q.r, max(q.g, q.b)); q.rgb *= smoothstep(.55, 2.4, m); } c += q * (2. - abs(float(x))) * (2. - abs(float(y))); } gl_FragColor = c / 16.; }`);
/* and larger again: every size laid softly over the next, so a lamp gets one round halo */
const mUp = mat({s: {value: null}, k: {value: 0.7}}, `uniform sampler2D s; uniform float k; void main() { vec2 p = 1. / vec2(textureSize(s, 0)); vec3 c = vec3(0.); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) c += textureLod(s, u + vec2(x, y) * p, 0.).rgb * (2. - abs(float(x))) * (2. - abs(float(y))); gl_FragColor = vec4(c / 16. * k, 0.); }`, {transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor});
/* One point: how far the eye is open. Fast into the light, slowly into the dark, and never far, so that dark corners stay dark */
const mEye = mat({s: {value: null}, o: {value: null}, k: {value: new T.Vector4()}, v: {value: new T.Vector3()}}, `uniform sampler2D s, o; uniform vec4 k; uniform vec3 v;
void main() { float b = 0., w = 0.; for (int y = 0; y < 5; y++) for (int x = 0; x < 7; x++) { vec2 q = (vec2(x, y) + .5) / vec2(7., 5.), c = q - .5; float g = exp(-dot(c, c) * 4.); b += clamp(textureLod(s, q, 0.).a, -10., 4.) * g; w += g; } float e = clamp((k.w - b / w) * k.x, k.y, k.z), was = texelFetch(o, ivec2(0), 0).r; if (!(abs(was) < 4.)) was = e; gl_FragColor = vec4(v.z > .5 ? e : mix(was, e, e < was ? v.x : v.y), b / w, 0., 1.); }`);
/* The last step. The same film curve as three has it (ACES), so that the gun, which is drawn on top, fits */
const mOut = mat({...U, tr: {value: null}, air: {value: null}, halo: {value: null}, eye: {value: null}, ex: {value: 1}, k: {value: V4()}, show: {value: 0}}, `uniform sampler2D t, tr, air, halo, eye; uniform float ex, time; uniform int show; uniform vec4 k;
${FAR}${SAFE}
vec4 near4(sampler2D s, float z, float by, bool own) { vec2 f = u * vec2(textureSize(s, 0)) - .5, fr = fract(f); ivec2 i0 = ivec2(floor(f)), top = textureSize(s, 0) - 1, full = textureSize(d, 0) - 1; vec4 c = vec4(0.); float w = 0.; for (int i = 0; i < 4; i++) { ivec2 h = ivec2(i & 1, i >> 1), o = clamp(i0 + h, ivec2(0), top); vec4 q = texelFetch(s, o, 0); float zz = own ? q.a : away(texelFetch(d, min(o * int(by), full), 0).r), g = ((h.x == 1 ? fr.x : 1. - fr.x) * (h.y == 1 ? fr.y : 1. - fr.y) + .02) / (.03 + abs(zz - z) / z); c += q * g; w += g; } return c / w; }
vec3 aces(vec3 c) { c *= ex / .6; c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.); }
void main() {
 vec3 c = safe(textureLod(t, u, 0.).rgb, 60.); float z = away(textureLod(d, u, 0.).r); vec4 r = near4(tr, z, 2., false); vec3 a = near4(air, z, 4., true).rgb;
 if (show == 1) { gl_FragColor = vec4(vec3(r.a), 1.); return; } if (show == 2) { gl_FragColor = vec4(sqrt(r.rgb), 1.); return; } if (show == 3) { gl_FragColor = vec4(sqrt(a), 1.); return; }
 c *= mix(r.a, 1., .15 + .7 * smoothstep(.8, 3., max(c.r, c.g))); c += r.rgb + a + textureLod(halo, u, 0.).rgb * k.x;
 vec2 e = (u - .5) * vec2(1.1, 1.); c *= 1. - k.z * smoothstep(.12, .75, dot(e, e) * 1.7); c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, k.y); c = aces(c * exp2(texelFetch(eye, ivec2(0), 0).r));
 c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(.41666)) - .055, step(.0031308, c));
 vec3 h = fract(vec3(gl_FragCoord.xyx) * .1031 + fract(time) * vec3(7., 11., 13.)); h += dot(h, h.yzx + 33.33); c += (fract((h.x + h.y) * h.z) - .5) * k.w * (1.2 - c.g); gl_FragColor = vec4(c, 1.);
}`);
// ---- targets
const drop = () => { rt?.depthTexture.dispose(); for (const o of [rt, tr, tr2, air, air2, ...bl, ...(eye || [])]) o?.dispose(); rt = tr = tr2 = air = air2 = eye = null; bl = []; for (const m of [mTrace, mSoft, mAir, mAirSoft, mDown, mUp, mEye, mOut]) for (const k in m.uniforms) if (m.uniforms[k].value?.isTexture && k !== 'nz') m.uniforms[k].value = null; };
const make = (w, h, o) => new T.WebGLRenderTarget(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)), {type: HALF, depthBuffer: false, ...o});
const sized = () => {
 const s = ren.getDrawingBufferSize(V2()), q = LEVELS[lv]; if (lv === 'Low') { if (rt) drop(); return; } if (rt && s.x === W && s.y === H) return;
 drop(); W = s.x; H = s.y; const z = new T.DepthTexture(W, H, T.UnsignedInt248Type); z.format = T.DepthStencilFormat; // the shadows at the feet count on the stencil
 rt = make(W, H, {depthBuffer: true, stencilBuffer: true, depthTexture: z, samples: q.aa}); tr = make(W / 2, H / 2, {minFilter: T.NearestFilter, magFilter: T.NearestFilter}); tr2 = tr.clone(); air = make(W / 4, H / 4, {minFilter: T.NearestFilter, magFilter: T.NearestFilter}); air2 = air.clone();
 for (let i = 1, w = W / 2, h = H / 2; i < 7 && Math.min(w, h) > 5; i++, w /= 2, h /= 2) bl.push(make(w, h)); eye = [0, 1].map(() => make(1, 1, {minFilter: T.NearestFilter, magFilter: T.NearestFilter})); cut = true;
};
/** how sharp the picture may be: want is what the screen and the speed ask for */
export const ratio = want => Math.min(want, Math.sqrt((LEVELS[lv].px * 1e6) / Math.max(1, innerWidth * innerHeight)));
// ---- levels
/** what draws the picture? No card at all: Low. Built into the processor or a phone: Medium. Else High */
const guess = () => {
 const g = ren.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || '');
 if (!g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float')) return 'Low';
 if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(n)) return 'Low';
 return /intel|mali|adreno|powervr|videocore|radeon(\(tm\))? graphics|vega (3|6|7|8|9|10|11)\b/i.test(n) && !/arc|\brx\b/i.test(n) ? 'Medium' : 'High';
};
export const level = n => {
 if (!n || !LEVELS[n]) return lv; if (n !== lv) drop(); lv = n; slow = 0; const q = LEVELS[n];
 if (q.n) { Object.assign(mTrace.defines, {TAPS: q.n, STEPS: q.ray}); mTrace.needsUpdate = true; mAir.fragmentShader = mat({}, airText(q.lamps)).fragmentShader; mAir.defines.STEPS = q.air; mAir.needsUpdate = true; }
 dispatchEvent(new Event('resize')); return lv;
};
/** the computer cannot keep up: one level down. true when there was one */
export const down = () => { const i = NAMES.indexOf(lv); if (byHand || i === NAMES.length - 1) return false; level(NAMES[i + 1]); return true; };
export const init = (r, tell) => { ren = r; say = tell || say; lv = guess(); level(lv); addEventListener('keydown', e => { if (e.code !== 'KeyL' || e.repeat || /INPUT|TEXTAREA/.test(e.target?.tagName)) return; byHand = true; level(NAMES[(NAMES.indexOf(lv) + 1) % 3]); say('Light: ' + lv); }); };
/** where the scene is drawn to now: surfaces have to be got ready for this one */
export const target = () => { sized(); return rt; };
// ---- which lamps light up the air: the nearest and brightest. A lamp fades in and out in its place, nothing blinks
const slots = [], fv = new T.Vector3(), fp = new T.Vector3();
const lamps = (cam, dt) => {
 const max = LEVELS[lv].lamps, at = cam.position, here = roomAt(at.x, at.z); for (let i = slots.length; i--; ) if (!lights.includes(slots[i].l)) slots.splice(i, 1);
 const want = lights.filter(l => l.i0 > 1).map(l => [l.i0 / (60 + l.light.position.distanceToSquared(at)) * (roomAt(l.light.position.x, l.light.position.z) === here ? 3 : 1) * (slots.some(s => s.l === l) ? 1.25 : 1), l]).sort((a, b) => b[0] - a[0]).slice(0, max).map(q => q[1]);
 for (let i = slots.length; i--; ) if (!want.includes(slots[i].l) && (cut || (slots[i].k -= dt * 2) <= 0)) slots.splice(i, 1);
 for (const l of want) if (slots.length < max && !slots.some(s => s.l === l)) slots.push({l, k: cut ? 1 : 0});
 let n = 0; for (const s of slots) {
  if (want.includes(s.l)) s.k = Math.min(1, s.k + dt * 2); const o = s.l.light, tx = o.shadow.map?.texture; if (!tx) continue;
  fp.setFromMatrixPosition(o.matrixWorld); fv.setFromMatrixPosition(o.target.matrixWorld).sub(fp).normalize(); const k = o.intensity * LOOK.air * s.k * (s.l.flick ? 0.36 : 1);
  AU.p.value[n].set(fp.x, fp.y, fp.z, o.distance || 60); AU.a.value[n].set(fv.x, fv.y, fv.z, Math.cos(o.angle)); AU.c.value[n].set(o.color.r * k, o.color.g * k, o.color.b * k, 0); AU.m.value[n].copy(o.shadow.matrix); AU['sh' + n].value = tx; n++;
 }
 AU.n.value = n; for (let i = n; i < NL; i++) AU['sh' + i].value = null;
};
const was = new T.Vector3(); let lastT = 0;
/** one picture of the scene onto the screen. now: the clock in seconds */
export const show = (scene, cam, now = performance.now() / 1000) => {
 sized(); if (!rt) { ren.setRenderTarget(null); ren.clear(); ren.render(scene, cam); return; }
 const dt = Math.max(0, Math.min(0.1, now - lastT)), L = LOOK; lastT = now; if (was.distanceToSquared(cam.position) > 36) cut = true; was.copy(cam.position);
 ren.setRenderTarget(rt); ren.clear(); ren.render(scene, cam);
 U.d.value = rt.depthTexture; U.t.value = rt.texture; U.ip.value.copy(cam.projectionMatrixInverse); U.pm.value.copy(cam.projectionMatrix); U.cw.value.copy(cam.matrixWorld); U.zf.value.set(1 / cam.near, 1 / cam.far - 1 / cam.near); U.time.value = now % 600;
 mTrace.uniforms.k.value.set(L.shade, L.back, L.mirror); pass(mTrace, tr); mSoft.uniforms.s.value = tr.texture; pass(mSoft, tr2);
 lamps(cam, dt); AU.dust.value = L.dust; pass(mAir, air); mAirSoft.uniforms.s.value = air.texture; pass(mAirSoft, air2);
 mDown.uniforms.one.value = 1; mDown.uniforms.s.value = rt.texture; for (const b of bl) { pass(mDown, b); mDown.uniforms.s.value = b.texture; mDown.uniforms.one.value = 0; }
 const e = mEye.uniforms; e.s.value = bl.at(-1).texture; e.o.value = eye[eyeN].texture; eyeN ^= 1; e.k.value.set(...L.eye, -4.6); e.v.value.set(1 - Math.exp(-dt / 0.4), 1 - Math.exp(-dt / 2.2), cut ? 1 : 0); pass(mEye, eye[eyeN]);
 for (let i = bl.length - 1; i > 0; i--) { mUp.uniforms.s.value = bl[i].texture; pass(mUp, bl[i - 1]); }
 const o = mOut.uniforms; o.tr.value = tr2.texture; o.air.value = air2.texture; o.halo.value = bl[0].texture; o.eye.value = eye[eyeN].texture; o.ex.value = ren.toneMappingExposure; o.k.value.set(L.halo, L.sat, L.edge, L.grain); pass(mOut, null); cut = false;
};
/** for the tests: look at one part alone. 1 contact shading, 2 mirrored, 3 light in the air, 0 all */
export const part = n => { mOut.uniforms.show.value = n; };
