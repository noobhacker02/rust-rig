// Sky, weather, lights and the film look. Surfaces are in mats.js, smoke and fire in fx.js, the renderer in stage.js.
import {CLOCK} from './clock.js';
import {V, G, sin, cos, hypot, min, max, PI, floor, clamp, lerp, smooth, rnd, ease, sqrt} from './core.js';
import {Q, ren, scene, U, GPU, LIT, NL, FOG, FV, HASH, COVER, pass, passView} from './stage.js';
import {M, surface, terrainMat, leafMat, grassMat, ready} from './mats.js';
import {puff, burst, DUST, drawFires, flashL, stepPuffs, strike, bolt, boltAt, WX, fxLevel, setFogDensity, drawWall, wall, splash} from './fx.js';
import {roadX, ground} from './world.js';
import {S} from './sound.js';
export {Q, GPU, ren, scene, U, M, surface, terrainMat, leafMat, grassMat, ready, puff, burst, DUST, drawFires, flashL, strike};
export {tracer, muzzle, impact, mark, scorch, splash, wheelDust, tyreSmoke, shockwave, clearPuffs, clearMarks} from './fx.js';
// ---- sky ----
const MD = new V.Vector3(35, 42, -52).normalize(),
 MDG = `vec3(${MD.x.toFixed(4)},${MD.y.toFixed(4)},${MD.z.toFixed(4)})`;
export const SKY = {
 top: {value: new V.Color()},
 hor: {value: new V.Color()},
 cl: {value: 0.3},
 glow: {value: new V.Color()},
 gd: {value: new V.Vector3(0, 0.05, -1)},
 bd: {value: new V.Vector3(0, 0.3, -1)},
 st: {value: 1},
 lum: {value: new V.Color()},
 // the one body in the sky: where it stands, whether it is the sun (1) or the moon (0), and how strong it is
 md: {value: MD.clone()},
 sn: {value: 0},
 ds: {value: 1}
};
const sky = new V.Mesh(
 new V.SphereGeometry(230, 32, 20),
 new V.ShaderMaterial({
  side: V.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {...SKY, uF: U.flash, uT: U.t, tN: U.tN},
  vertexShader: `uniform vec3 md;varying vec3 d,dv,mv;void main(){d=position;dv=(modelViewMatrix*vec4(position,1.)).xyz;mv=(modelViewMatrix*vec4(md,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 d,dv,mv;uniform vec3 top,hor,glow,gd,bd,lum,md;uniform float cl,uF,uT,st,sn,ds;uniform sampler2D tN;${HASH}
float dens(vec2 u){vec2 w=vec2(texture2D(tN,u*.021+uT*.0011).g,texture2D(tN,u*.023-.3).r)-.5;float n=texture2D(tN,u*.036+w*.09+uT*vec2(.0016,.0009)).r*.55+texture2D(tN,u*.11+w*.2-uT*.0012).g*.28+texture2D(tN,u*.33+w*.3+uT*.003).b*.17;return smoothstep(.66-cl*.42,.92-cl*.32,n);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.55));float m=dot(v,md);vec2 u=v.xz/(y+.13);float k=dens(u)*smoothstep(.0,.07,v.y);float clr=1.-k;
// stars: one round point per cell, some brighter, a faint band across the sky
vec3 a=abs(v);vec2 sv=a.y>max(a.x,a.z)?v.xz/a.y:a.x>a.z?v.yz/a.x+3.:v.xy/a.z+7.;vec2 q=sv*62.,id=floor(q),fr=fract(q)-.5;float h=hs(id);vec2 o=(vec2(hs(id+5.),hs(id+9.))-.5)*.7;float mag=pow(h,18.);float sz=.045+.07*mag;float band=exp(-pow(abs(dot(v,normalize(vec3(.75,.35,.5)))),2.)*14.);float star=step(.62-.2*band,h)*(1.-smoothstep(sz*.3,sz,length(fr-o)))*(.1+1.6*mag)*(.8+.2*sin(uT*3.+h*90.));c+=(vec3(.75,.85,1.)*star+vec3(.012,.014,.02)*band*(.5+texture2D(tN,sv*.7).r))*smoothstep(.02,.25,y)*st*clr;
// the moon and the light it spreads
// measured on the screen: a wide lens pulls everything near the rim into an egg, a moon like that looks wrong
vec2 mq=mv.z<-.01&&dv.z<-.01?(dv.xy/dv.z-mv.xy/mv.z)/length(mv.xy/mv.z*.35+vec2(1.,0.)):vec2(9.);float ml=length(mq)*(1.+.3*sn),disc=1.-smoothstep(.0455,.0495,ml);vec2 mp=mq*19.;float mare=texture2D(tN,mp*.33).r*.6+texture2D(tN,mp*1.1+.2).g*.4;vec3 mc=vec3(.86,.9,1.)*(.55+1.5*smoothstep(.36,.62,mare))*(1.-.35*ml*ml/.0023);float thin=1.-k*.88;c=mix(c,mix(mc*max(.12,st),vec3(1.,.8,.5)*5.,sn),disc*thin*ds);c+=ds*mix((pow(max(m,0.),700.)*.35+pow(max(m,0.),70.)*.05+pow(max(m,0.),9.)*.018)*vec3(.62,.75,1.)*max(.12,st),(pow(max(m,0.),500.)*1.6+pow(max(m,0.),50.)*.3+pow(max(m,0.),7.)*.12)*vec3(1.,.74,.44),sn)*(.45+.55*thin);
// clouds: lighter where the moon stands behind them, thick parts dark underneath
if(k>.003){float k2=dens(u+md.xz*.6);float edge=clamp(k-k2*.75+.3,0.,1.);vec3 cc=lum*(.34+1.15*edge)+hor*.45+pow(max(m,0.),14.)*lum*(1.6-k)*1.6;cc+=glow*pow(max(dot(normalize(vec3(v.x,v.y*.35,v.z)),gd),0.),4.)*.55*(1.-y);c=mix(c,cc,k*.93);}
c=mix(c,hor,smoothstep(.16,-.02,v.y)*.92);c+=glow*(pow(max(dot(normalize(vec3(v.x,v.y*1.9,v.z)),gd),0.),5.)*(1.-smoothstep(0.,.5,y)))*(.3+1.35*smoothstep(.2,.8,texture2D(tN,vec2(v.x/(abs(v.z)+.25)*.55+uT*.0012,v.y*1.1-uT*.004)).r*.65+texture2D(tN,vec2(v.x*1.9-uT*.002,v.y*2.6-uT*.009)).g*.35));
float bm=pow(max(dot(v,normalize(bd)),0.),5.);c+=uF*vec3(.5,.6,.9)*((k*.8+.05)*(.35+2.2*bm)+.05);gl_FragColor=vec4(c,1.);}`
 })
);
sky.renderOrder = -10;
sky.frustumCulled = false;
// sky and far land have a scene of their own: see backdrop()
const BACK = new V.Scene(),
 bCam = new V.PerspectiveCamera();
BACK.matrixWorldAutoUpdate = false;
BACK.add(sky);
export {BACK};
/** first what is far away, with a camera that reaches 1.6 km; then the depth is wiped, so everything near stands in front of it */
function backdrop(cam) {
 if (!cam.parent) cam.updateMatrixWorld();
 bCam.fov = cam.fov;
 bCam.aspect = cam.aspect;
 bCam.near = 1;
 bCam.far = 1600;
 bCam.updateProjectionMatrix();
 bCam.matrixAutoUpdate = bCam.matrixWorldAutoUpdate = false;
 bCam.matrixWorld.copy(cam.matrixWorld);
 bCam.matrixWorldInverse.copy(cam.matrixWorld).invert();
 ren.render(BACK, bCam);
 ren.clearDepth();
}
sky.onBeforeRender = (r, s, cam) => {
 sky.position.setFromMatrixPosition(cam.matrixWorld);
 sky.updateMatrixWorld();
 sky.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, sky.matrixWorld);
};
// reflections: one small night per kind of place
const envs = [
 ['#0b1120', '#1c2230', '#2a1f14', 26],
 ['#0a0f12', '#161e21', '#12140e', 7],
 ['#131a24', '#2a3440', '#56616c', 12],
 ['#0b0c12', '#1d1b22', '#16130f', 4],
 // and one day
 ['#56646e', '#a8906c', '#6a5234', 0]
].map(([t, h, g, mo]) => {
 const e = new V.Scene(),
  m = new V.Mesh(
   new V.SphereGeometry(10, 24, 16),
   new V.ShaderMaterial({
    side: V.BackSide,
    uniforms: {t: {value: new V.Color(t)}, h: {value: new V.Color(h)}, g: {value: new V.Color(g)}},
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 t,h,g;void main(){vec3 v=normalize(d);vec3 c=mix(h*2.2,t*2.2,smoothstep(0.,.6,v.y));c=mix(c,g*.9,smoothstep(.02,-.12,v.y));float m=dot(v,${MDG});c+=vec3(.7,.82,1.)*(smoothstep(.985,.995,m)*${mo.toFixed(1)}+pow(max(m,0.),10.)*.12);gl_FragColor=vec4(c,1.);}`
   })
  );
 e.add(m);
 const p = new V.PMREMGenerator(ren),
  x = p.fromScene(e, 0.02).texture;
 return x;
});
scene.environment = envs[0];
scene.environmentIntensity = 1;
// ---- fixed lights: the count never changes, so shaders never recompile mid-game ----
export const hemi = new V.HemisphereLight('#4a5c7a', '#2a231a', 1),
 moon = new V.DirectionalLight('#8fa6c8', 0.8);
scene.add(hemi, moon, moon.target);
moon.shadow.camera.left = moon.shadow.camera.bottom = -32;
moon.shadow.camera.right = moon.shadow.camera.top = 32;
moon.shadow.camera.near = 5;
moon.shadow.camera.far = 130;
moon.shadow.bias = -0.0008;
moon.shadow.normalBias = 0.06;
moon.shadow.radius = 1.5;
const SP = [];
export const spot = (c, d, a, p) => {
 const l = new V.SpotLight(c, 0, d, a, p, 1.2);
 l.shadow.bias = -0.0015;
 l.shadow.normalBias = 0.03;
 l.shadow.camera.near = 0.25;
 l.shadow.radius = 1.6;
 l.castShadow = true;
 l.shadow.autoUpdate = false;
 {
  const u = l.shadow.updateMatrices;
  l.shadow.updateMatrices = function (o) {
   const d = o.distance;
   o.distance = min(d, l.reach || 18);
   u.call(this, o);
   o.distance = d;
  };
 }
 l.shadow.needsUpdate = true;
 SP.push(l);
 return l;
};
export const pool = Array.from({length: 4}, () => {
 const l = new V.PointLight('#fff', 0, 14, 1.7);
 scene.add(l);
 return l;
});
let lampN = -1e9;
export function useLamps(list, eyes, n) {
 const a = [];
 for (const l of list) {
  if (l.on === false) continue;
  let d = 1e9;
  for (const e of eyes) d = min(d, hypot(e.x - l.x, e.z - l.z));
  // the big lamp of a place comes first, and one that is lit already has a small lead
  if (d < l.d * 2.6 + 12) a.push([(d / l.d) * (l.main ? 0.25 : 1) * (pool.some(p => p.L === l) ? 0.85 : 1), l]);
 }
 a.sort((x, y) => x[0] - y[0]);
 const want = a.slice(0, pool.length).map(q => q[1]),
  dt = (n - lampN) / 1000,
  cut = !(dt >= 0 && dt < 0.3);
 lampN = n;
 // a light stays with its lamp and fades: with several players the nearest ones change all the time, and that must not blink
 for (const p of pool) if (p.L && (cut || !want.includes(p.L)) && (p.k = cut ? 0 : max(0, p.k - dt * 3.5)) <= 0) p.L = null;
 for (const l of want) {
  if (pool.some(p => p.L === l)) continue;
  const p = pool.find(p => !p.L);
  if (!p) break;
  p.L = l;
  p.k = cut ? 1 : 0;
 }
 for (const p of pool) {
  const l = p.L;
  if (!l) {
   p.intensity = 0;
   continue;
  }
  if (want.includes(l)) p.k = min(1, p.k + dt * 3.5);
  if (cut) p.k = 1;
  const f = l.flick && !G.calm ? (sin(n * 0.011 + l.x) * sin(n * 0.0027 + l.z) > l.flick ? 0.18 : 0.92 + 0.08 * sin(n * 0.02 + l.x)) : 1;
  p.position.set(l.x, l.y, l.z);
  p.color.copy(l.c);
  p.intensity = l.i * f * p.k;
  p.distance = l.d;
 }
}
// light shafts for torches and headlights: brighter in fog, rain and blown sand. With depth at hand (Medium, High) they are not cones of paper but light in the air: mAir
const BEAMS = [];
export const beam = (len, r, op, c = '#ffe2b0') => {
 const g = new V.ConeGeometry(r, len, 32, 1, true);
 g.translate(0, -len / 2, 0);
 g.rotateX(PI / 2);
 const m = new V.Mesh(
  g,
  new V.ShaderMaterial({
   transparent: true,
   depthWrite: false,
   blending: V.CustomBlending,
   blendSrc: V.OneFactor,
   blendDst: V.OneFactor,
   blendSrcAlpha: V.ZeroFactor,
   blendDstAlpha: V.OneFactor,
   side: V.DoubleSide,
   uniforms: {c: {value: new V.Color(c)}, o: {value: op}, tN: U.tN, uT: U.t, hz: U.haze},
   vertexShader: `varying vec3 w;varying vec3 n;varying vec3 e;varying float k;void main(){k=-position.z/${len.toFixed(1)};vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);e=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*q;}`,
   fragmentShader:
    'varying vec3 w,n,e;varying float k;uniform vec3 c;uniform float o,uT,hz;uniform sampler2D tN;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.6)*pow(max(0.,1.-k),1.8+hz*.5)*smoothstep(0.,.12,k)*smoothstep(.4,5.,length(e));f*=.4+1.1*texture2D(tN,w.xz*.09+vec2(uT*.04,w.y*.13)).r;gl_FragColor=vec4(c*f*o*hz,0.);}'
  })
 );
 m.frustumCulled = false;
 m.len = len;
 m.ang = Math.cos(Math.atan(r / len));
 BEAMS.push(m);
 return m;
};
// ---- film look ----
const mkRT = (w, h, o = {}) => new V.WebGLRenderTarget(max(2, w), max(2, h), {type: V.HalfFloatType, depthBuffer: false, ...o});
let rt,
 b1,
 b2,
 b3,
 b4,
 b5,
 ao,
 ao2,
 air = null,
 air2 = null,
 ld,
 W = 1,
 H = 1,
 PR = 1,
 ql = Q[1];
const mDown = new V.ShaderMaterial({
 uniforms: {t: {value: null}, p: {value: new V.Vector2()}, k: {value: 0}},
 vertexShader: FV,
 fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 p;uniform float k;vec3 ok(vec3 c){return all(lessThan(abs(c),vec3(900.)))?c:vec3(0.);}
// the first step (k > 0) lets only bright things through and keeps how bright everything is (as a power of two) in alpha: that is what the eyes go by
void main(){vec3 c=vec3(0.);float a=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec4 q=texture2D(t,u+vec2(float(x),float(y))*p*1.4);q.rgb=min(ok(q.rgb),vec3(24.));float w=(2.-abs(float(x)))*(2.-abs(float(y)));c+=q.rgb*w;a+=(k>0.?log2(dot(q.rgb,vec3(.3,.59,.11))+.0005):q.a)*w;}c/=16.;if(k>0.)c*=smoothstep(k,k*3.,max(c.r,max(c.g,c.b)));gl_FragColor=vec4(c,a/16.);}`,
 depthTest: false,
 depthWrite: false
});
// and up again: every size is laid softly over the next larger one, so a lamp gets one round halo and no blocks
const mUpB = new V.ShaderMaterial({
 uniforms: {t: {value: null}, p: {value: new V.Vector2()}, k: {value: 0.6}},
 vertexShader: FV,
 fragmentShader:
  'varying vec2 u;uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,u+vec2(float(x),float(y))*p).rgb*(2.-abs(float(x)))*(2.-abs(float(y)));gl_FragColor=vec4(c/16.*k,0.);}',
 depthTest: false,
 depthWrite: false,
 transparent: true,
 blending: V.CustomBlending,
 blendSrc: V.OneFactor,
 blendDst: V.OneFactor
});
/* Eyes. Every view gets used to light and dark by itself: one point per view says how far the eye is open (as a power of two). Two tiny pictures take turns,
   read the old one, write the new one. Nothing comes back from the card, so nothing waits. Into the light it goes fast, into the dark slowly */
const EYE = [0, 1].map(
 () => new V.WebGLRenderTarget(4, 1, {type: V.HalfFloatType, depthBuffer: false, minFilter: V.NearestFilter, magFilter: V.NearestFilter})
);
let EY = -7,
 eyeN = 0,
 eyeT = 0;
const mEye = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 uniforms: {
  t: {value: null},
  o: {value: null},
  r: {value: null},
  cut: {value: new V.Vector4(1, 1, 1, 1)},
  /* the truck's lamps have just died: this much less */ sh: {value: new V.Vector4()},
  /* the brightness it is made for, how much it follows, darkest, most open */ k: {value: new V.Vector4()},
  /* how fast: into the light, into the dark, how much more bright things count */ v: {value: new V.Vector3()}
 },
 vertexShader: FV,
 fragmentShader: `uniform sampler2D t,o;uniform vec4 r[4],cut,k,sh;uniform vec3 v;void main(){int i=int(gl_FragCoord.x);vec4 a=r[i];float e=texelFetch(o,ivec2(i,0),0).r;if(a.z<=0.){gl_FragColor=vec4(0.);return;}
float s=0.,w=0.;for(int x=0;x<7;x++)for(int y=0;y<5;y++){vec2 q=(vec2(x,y)+.5)/vec2(7.,5.),c=q-vec2(.5,.52);float b=max(texture2D(t,a.xy+q*a.zw).a,-9.),g=exp(-dot(c,c)*5.)*exp2(b*v.z);s+=b*g;w+=g;}
float n=clamp((k.x-s/w)*k.y,k.z,k.w)-sh[i];gl_FragColor=vec4(cut[i]>.5?n:mix(e,n,n<e?v.x:v.y),s/w,0.,1.);}`
});
/* Light in the air. For every point the line of sight is followed through each lamp's cone or ball and what the dust, rain and fog throw back is added up:
   strong when you look into a lamp, weak behind your own. A quarter of the size, from the depth picture. The steps are close together near the lamp */
const NA = 14,
 AIR = {
  p: {value: Array.from({length: NA}, () => new V.Vector4())}, // place, how far it reaches
  d: {value: Array.from({length: NA}, () => new V.Vector4())}, // direction, cosine of the edge (-3: shines all round)
  c: {value: Array.from({length: NA}, () => new V.Vector4())} // colour
 };
const mAir = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 uniforms: {
  d: {value: null},
  r: {value: new V.Vector4()},
  ip: {value: new V.Matrix4()},
  cw: {value: new V.Matrix4()},
  ap: AIR.p,
  ad: AIR.d,
  ac: AIR.c,
  na: {value: 0},
  own: {value: -1},
  cover: U.cover,
  coverY: U.coverY,
  cab: U.cab,
  tN: U.tN,
  uT: U.t,
  dn: {value: 0.03}
 },
 vertexShader: FV,
 fragmentShader: `varying vec2 u;uniform sampler2D d,tN;uniform vec4 r,ap[${NA}],ad[${NA}],ac[${NA}];uniform mat4 ip,cw;uniform float uT,dn;uniform int na,own;${COVER}
void main(){vec4 p=ip*vec4(u*2.-1.,texture2D(d,r.xy+u*r.zw).r*2.-1.,1.);p/=p.w;float z=length(p.xyz);vec3 D=normalize((cw*vec4(p.xyz,0.)).xyz),C=cw[3].xyz,o=vec3(0.);
ivec2 bq=ivec2(gl_FragCoord.xy)&3;int bx=bq.x^bq.y;float j=(float(((bx&1)<<3)|((bq.y&1)<<2)|((bx&2))|((bq.y&2)>>1))+.5)/16.;
for(int i=0;i<${NA};i++){if(i>=na)break;if(i==own)continue;vec4 L=ap[i],A=ad[i];vec3 v=C-L.xyz;float b=-dot(v,D),h=max(dot(v,v)-b*b,0.),R=L.w*L.w;if(h>R)continue;float w=sqrt(R-h),t0=max(0.,b-w),t1=min(z,b+w);bool sp=A.w>-1.;
if(sp){float da=dot(D,A.xyz),va=dot(v,A.xyz),c2=A.w*A.w,a=da*da-c2,k=da*va+b*c2,q=va*va-dot(v,v)*c2,e=k*k-a*q;if(e<=0.)continue;e=sqrt(e);float r0=(-k-e)/a,r1=(-k+e)/a;if(a<0.){t0=max(t0,r1);t1=min(t1,r0);if(va+(r0+r1)*.5*da<0.)continue;}else if(da>0.)t0=max(t0,r1);else t1=min(t1,r0);}
if(t1<=t0)continue;float H=sqrt(h+(sp?1.2:.8)),a0=atan((t0-b)/H),a1=atan((t1-b)/H);int n=sp?5:3;float s=0.;
for(int g=0;g<n;g++){float t=b+H*tan(mix(a0,a1,(float(g)+j)/float(n)));vec3 P=v+D*t;float l=length(P)+1e-3,f=1.-l*l/R;f*=f;if(sp){float ca=dot(P,A.xyz)/l;f*=smoothstep(A.w,mix(A.w,1.,.75),ca);if(ac[i].w>.5)f*=1.-smoothstep(-.03,.07,P.y/l-A.y);}
vec3 W=C+D*t;f*=.45+1.1*texture2D(tN,W.xz*.07+vec2(uT*.03,W.y*.11)).r;float ph=.5-.5*dot(P/l,D);f*=(sp?.05+1.9*ph*ph*ph:.35+.5*ph)*smoothstep(.3,4.5,t)*(dry(W)?.1:!sp&&ac[i].w>.5?.06:1.);s+=f*exp(-dn*dn*t*t);}
o+=ac[i].rgb*s*(a1-a0)/(H*float(n));}
gl_FragColor=vec4(min(o,vec3(8.)),max(-p.z,.05));}`
});
const mAirB = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 uniforms: {t: {value: null}, r: {value: new V.Vector4()}},
 vertexShader: FV,
 fragmentShader:
  'uniform sampler2D t;uniform ivec4 r;void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 m=texelFetch(t,q,0);vec4 c=vec4(0.);for(int x=-2;x<=1;x++)for(int y=-2;y<=1;y++){vec4 a=texelFetch(t,clamp(q+ivec2(x,y),r.xy,r.zw),0);float w=1./(.04+abs(a.a-m.a)/m.a);c+=vec4(a.rgb,1.)*w;}gl_FragColor=vec4(c.rgb/c.a,m.a);}'
});
/** all lamps that light up the air, the nearest first: every shaft that is on, the lamps of the places, fires, the flash */
const AL = [];
function gatherAir(views) {
 AL.length = 0;
 // clear air shows next to nothing, rain, fog and blown sand a lot
 const wx = max(0.12, U.haze.value - 0.5) * (1 - 0.92 * CLOCK.light);
 for (const m of BEAMS) {
  let on = m.material.uniforms.o.value > 0.002;
  for (let o = m; o && on; o = o.parent) {
   on = o.visible || o === m;
   if (!o.parent && o !== scene) on = false;
  }
  if (!on || !m.onB) continue;
  m.updateWorldMatrix(true, false);
  const e = m.matrixWorld.elements,
   k = m.material.uniforms.o.value * LK.shaft * wx,
   c = m.material.uniforms.c.value;
  AL.push({
   cut: m.low ? 1 : 0,
   x: e[12],
   y: e[13],
   z: e[14],
   R: m.len * 1.6,
   dx: -e[8],
   dy: -e[9],
   dz: -e[10],
   w: m.ang,
   r: c.r * k,
   g: c.g * k,
   b: c.b * k,
   e: 1,
   m
  });
 }
 for (const l of [...pool, flashL])
  if (l.intensity > 0.3) {
   const k = l.intensity * LK.glow * wx * (l.L?.air ?? 1);
   AL.push({
    x: l.position.x,
    y: l.position.y,
    z: l.position.z,
    R: l.distance * 0.75,
    dx: 0,
    dy: -1,
    dz: 0,
    w: -3,
    cut: expo(l.position) ? 0 : 1, // under a roof: it does not light the rain outside through the wall
    r: l.color.r * k,
    g: l.color.g * k,
    b: l.color.b * k,
    e: 0.6
   });
  }
 for (const a of AL) {
  let d = 1e9;
  for (const {cam} of views) d = min(d, v1.setFromMatrixPosition(cam.matrixWorld).distanceTo(v2.set(a.x, a.y, a.z)));
  a.far = d * a.e;
 }
 AL.sort((a, b) => a.far - b.far);
 const n = min(NA, AL.length),
  // more lamps than there is room for: the last ones fade away before they drop out
  last = AL.length > NA ? AL[NA].far : 1e9;
 for (let i = 0; i < n; i++) {
  const a = AL[i],
   k = clamp((last - a.far) / 5, 0, 1);
  AIR.p.value[i].set(a.x, a.y, a.z, a.R);
  AIR.d.value[i].set(a.dx, a.dy, a.dz, a.w);
  AIR.c.value[i].set(a.r * k, a.g * k, a.b * k, a.cut || 0);
 }
 mAir.uniforms.na.value = n;
}
// contact shading from the depth picture, half size, then one blur that respects edges
const mAO = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 defines: {N: 7},
 uniforms: {d: {value: null}, r: {value: new V.Vector4()}, ip: {value: new V.Matrix4()}, sc: {value: 1}, px: {value: new V.Vector2()}},
 vertexShader: FV,
 fragmentShader: `varying vec2 u;uniform sampler2D d;uniform vec4 r;uniform mat4 ip;uniform float sc;uniform vec2 px;${HASH}
vec3 at(vec2 l){l=clamp(l,.002,.998);vec4 p=ip*vec4(l*2.-1.,texture2D(d,r.xy+l*r.zw).r*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=at(u);float z=-p.z;if(z>45.){gl_FragColor=vec4(1.,1.,0.,1.);return;}vec2 e=px*2.;vec3 a=at(u+vec2(e.x,0.))-p,b=p-at(u-vec2(e.x,0.)),c=at(u+vec2(0.,e.y))-p,g=p-at(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(g.z)?c:g));float R=.55+z*.02,s=0.,an=hs(gl_FragCoord.xy)*6.283;vec2 k=vec2(r.w/r.z*px.y/px.x,1.)*0.+vec2(1.);
for(int i=0;i<N;i++){float f=(float(i)+.6)/float(N);an+=2.4;vec2 o=vec2(cos(an),sin(an))*sqrt(f)*R*sc/max(z,.35);o.x*=px.x/px.y;vec3 v=at(u+o)-p;float vv=dot(v,v);s+=max(0.,dot(v,n)-.025-z*.0022)/(vv+.03)*smoothstep(R*R*2.6,R*R*.3,vv);}
float q=clamp(1.-s*1.25*R/float(N)*2.,0.,1.);gl_FragColor=vec4(mix(q,1.,smoothstep(20.,45.,z)),fract(z*.25),floor(z*.25)/64.,1.);}`
});
const mBl = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 uniforms: {t: {value: null}, p: {value: new V.Vector2()}},
 vertexShader: FV,
 fragmentShader:
  'varying vec2 u;uniform sampler2D t;uniform vec2 p;float z(vec4 c){return (floor(c.b*64.+.5)+c.g)*4.;}void main(){vec4 c=texture2D(t,u);float d=z(c),s=0.,w=0.;for(int x=-2;x<=1;x++)for(int y=-2;y<=1;y++){vec4 q=texture2D(t,u+(vec2(x,y)+.5)*p);float k=exp(-abs(z(q)-d)*(5./(1.+d*.2)))+1e-4;s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}'
});
export const VW = Array.from({length: 4}, () => ({rect: new V.Vector4(0, 0, 0, 0), fx: new V.Vector4(), x: new V.Vector4()}));
const mOut = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 defines: {LENS: 1, AO: 1},
 uniforms: {
  t: {value: null},
  b: {value: null},
  b2: {value: null},
  ao: {value: null},
  eye: {value: null},
  air: {value: null},
  dp: {value: null},
  zq: {value: Array.from({length: 4}, () => new V.Vector4())},
  bk: {value: 0.1},
  uT: U.t,
  tN: U.tN,
  ex: {value: 1.35},
  tint: {value: new V.Color(1, 1, 1)},
  lift: {value: new V.Color(0.02, 0.024, 0.03)},
  sat: {value: 1},
  hz: {value: new V.Color()},
  r: {value: VW.map(v => v.rect)},
  fx: {value: VW.map(v => v.fx)},
  vx: {value: VW.map(v => v.x)},
  px: {value: new V.Vector2()},
  gr: {value: 0.02}
 },
 vertexShader: FV,
 fragmentShader: `varying vec2 u;uniform sampler2D t,b,b2,ao,tN,eye,air,dp;uniform vec4 zq[4];uniform float uT,ex,gr,sat,bk;uniform vec4 r[4],fx[4],vx[4];uniform vec2 px;uniform vec3 tint,lift,hz;${HASH}
// one curve for all channels keeps colours honest: soft shoulder, open shadows
vec3 film(vec3 x){vec3 y=max(x,0.);return clamp((y*(2.35*y+.06))/(y*(2.2*y+.62)+.13),0.,1.);}
vec3 drops(vec2 p,float am,float sp){vec2 g=vec2(9.,5.);p.y+=uT*sp;vec2 q=p*g;float s0=hs(vec2(floor(q.x),3.));q.y+=s0*7.;vec2 i=floor(q),f=fract(q)-.5;float h=hs(i);float t=fract(uT*(.12+.2*h)+h);float x=(h-.5)*.6+sin(q.y*3.+h*20.)*.06;float y=.42-t*.84;vec2 d=(f-vec2(x,y))/vec2(1.,g.y/g.x*1.6);float on=step(h,am);float m=(1.-smoothstep(.05,.1+.05*h,length(d)))*on;float tr=(1.-smoothstep(.0,.035,abs(f.x-x)))*step(y,f.y)*(1.-smoothstep(0.,.5,f.y-y))*on*.35;
vec2 q2=p*vec2(34.,22.)*vec2(1.,1.)-vec2(0.,uT*sp*22.);vec2 j=floor(q2);float h2=hs(j+9.);vec2 d2=fract(q2)-.5-(vec2(hs(j+1.),hs(j+2.))-.5)*.6;float m2=(1.-smoothstep(.08,.22*h2+.09,length(d2)))*step(h2,am*.55)*smoothstep(1.,.3,fract(uT*.13+h2*7.));return vec3(d*m*3.+d2*m2*1.1,max(max(m,m2),tr));}
void main(){vec4 q=vec4(0.,0.,1.,1.),f=vec4(0.),x=vec4(0.);float ey=0.;vec4 zz=vec4(1.);for(int i=0;i<4;i++){vec4 a=r[i];if(a.z>0.&&u.x>=a.x&&u.y>=a.y&&u.x<=a.x+a.z&&u.y<=a.y+a.w){q=a;f=fx[i];x=vx[i];ey=texelFetch(eye,ivec2(i,0),0).r;zz=zq[i];}}
vec2 l=(u-q.xy)/q.zw,c=l-.5,e=q.xy+px,g=q.xy+q.zw-px;l+=f.y*.012*vec2(sin(l.y*9.+uT*1.7),cos(l.x*8.+uT*1.3))*(1.-2.*dot(c,c));
float as=q.z/q.w*px.y/px.x;float sh=max(0.,texture2D(t,clamp(q.xy+l*q.zw,e,g)).a-8.);if(sh>.0){vec2 w=texture2D(tN,vec2(l.x*as,l.y)*1.7+vec2(0.,-uT*.55)).rg-.5;l+=w*.02*min(sh,1.)*vec2(1./as,1.);}
float dr=0.;
#if LENS
if(x.x>.01){vec3 d=drops(vec2(l.x*as,l.y),x.x*.55,.05);l-=d.xy*.16*vec2(1./as,1.);dr=d.z;}
#endif
float ca=.0002+f.x*.012+f.y*.004;vec3 o;o.r=texture2D(t,clamp(q.xy+(l+c*ca)*q.zw,e,g)).r;o.g=texture2D(t,clamp(q.xy+l*q.zw,e,g)).g;o.b=texture2D(t,clamp(q.xy+(l-c*ca)*q.zw,e,g)).b;if(!all(lessThan(abs(o),vec3(900.))))o=texture2D(b,u).rgb;o=min(o,vec3(40.));
#if AO
float a=texture2D(ao,clamp(q.xy+l*q.zw,e,g)).r;o*=mix(a,1.,.12+.5*smoothstep(.6,3.,max(o.r,o.g)));
{vec2 w=clamp(q.xy+l*q.zw,e,g);float d=1./(texture2D(dp,w).r*zz.x+zz.y);ivec2 m=textureSize(air,0);vec2 k=w*vec2(m)-.5,fk=fract(k);ivec2 i0=ivec2(floor(k)),a0=ivec2(q.xy*vec2(m)+.5),a1=ivec2((q.xy+q.zw)*vec2(m)+.5)-1;vec4 s=vec4(0.);for(int i=0;i<4;i++){ivec2 h=ivec2(i&1,i>>1);vec4 c4=texelFetch(air,clamp(i0+h,a0,a1),0);float b4=(h.x==1?fk.x:1.-fk.x)*(h.y==1?fk.y:1.-fk.y)+.02;s+=vec4(c4.rgb,1.)*b4/(.03+abs(c4.a-d)/d);}o+=s.rgb/s.a;}
#endif
vec3 bw=texture2D(b2,u).rgb;o+=texture2D(b,u).rgb*bk;o+=dr*bw*.5;
// grit and frost creeping in from the edges
float ve=length(c*vec2(1.15,1.));if(x.y>.01){float n=texture2D(tN,vec2(l.x*as,l.y)*1.3+vec2(uT*.1,0.)).g*.6+texture2D(tN,vec2(l.x*as,l.y)*4.).a*.4;o=mix(o,hz*(.7+.8*n),clamp(smoothstep(.25,.95,ve+n*.45-.2)*x.y,0.,.85));}
float v=1.-smoothstep(.35,1.05,ve*1.25)*(.5+f.x*.5);o*=v;float L=dot(o,vec3(.3,.59,.11));o=mix(vec3(L),o,sat);o=mix(o,vec3(L)*vec3(1.1,.75,.7),f.z*.75);o=film(o*tint*ex*exp2(ey));
o=pow(o,vec3(1./2.2));o=o+lift*(1.-o)*(1.-o);o=mix(o,o*o*(3.-2.*o),.12);o=mix(o,vec3(.28,.015,.01),f.w*smoothstep(.2,.75,length(c)));
float n=hs(floor(u/px)+fract(uT)*vec2(91.,57.))-.5;o+=n*(gr*(1.2-dot(o,vec3(.33)))+f.x*.07);gl_FragColor=vec4(o,dot(o,vec3(.3,.59,.11)));}`
});
// the last pass smooths stair-steps that are left: wires, poles, gun edges
const mFX = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 uniforms: {t: {value: null}, p: {value: new V.Vector2()}},
 vertexShader: FV,
 fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){vec4 m=texture2D(t,u);float a=texture2D(t,u+vec2(-1.,-1.)*p).a,b=texture2D(t,u+vec2(1.,-1.)*p).a,c=texture2D(t,u+vec2(-1.,1.)*p).a,d=texture2D(t,u+p).a;float lo=min(m.a,min(min(a,b),min(c,d))),hi=max(m.a,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.1)){gl_FragColor=vec4(m.rgb,1.);return;}
vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03125,.0078);v=clamp(v/(min(abs(v.x),abs(v.y))+k),-8.,8.)*p;vec4 A=.5*(texture2D(t,u-v*.1667)+texture2D(t,u+v*.1667)),B=A*.5+.25*(texture2D(t,u-v*.5)+texture2D(t,u+v*.5));gl_FragColor=vec4(B.a<lo||B.a>hi?A.rgb:B.rgb,1.);}`
});
/* The last step: a small picture is brought up to the size of the screen along its edges, not across them (the idea of AMD's FSR 1, written fresh):
   twelve points around, a kernel that turns with the edge and gets long and thin on it, no ringing, and a little sharpening */
const mUp = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 uniforms: {t: {value: null}, s: {value: new V.Vector2()}},
 vertexShader: FV,
 fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 s;
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 P=u*s-.5,B=floor(P),f=P-B;ivec2 b=ivec2(B),m=ivec2(s)-1;vec3 C[16];float l[16];
for(int y=0;y<4;y++)for(int x=0;x<4;x++){int i=y*4+x;if((x==0||x==3)&&(y==0||y==3)){C[i]=vec3(0.);l[i]=0.;continue;}C[i]=texelFetch(t,clamp(b+ivec2(x-1,y-1),ivec2(0),m),0).rgb;l[i]=L(C[i]);}
vec2 g=vec2(0.);float E=0.;
for(int y=1;y<3;y++)for(int x=1;x<3;x++){int i=y*4+x;float k=(x==1?1.-f.x:f.x)*(y==1?1.-f.y:f.y);vec2 d=vec2(l[i+1]-l[i-1],l[i+4]-l[i-4]);float ex=abs(d.x)/(max(abs(l[i+1]-l[i]),abs(l[i]-l[i-1]))+1e-4),ey=abs(d.y)/(max(abs(l[i+4]-l[i]),abs(l[i]-l[i-4]))+1e-4);g+=d*k;E+=(min(ex*ex,1.)+min(ey*ey,1.))*k;}
float q=dot(g,g);vec2 D=q<1e-6?vec2(1.,0.):g/sqrt(q);E=q<1e-6?0.:E*.5;E*=E;
float st=1./max(abs(D.x),abs(D.y)),lob=.5-.29*E,cl=1./lob;vec2 Z=vec2(1.+(st-1.)*E,1.-.5*E);
vec3 a=vec3(0.),lo=min(min(C[5],C[6]),min(C[9],C[10])),hi=max(max(C[5],C[6]),max(C[9],C[10]));float w=0.;
for(int y=0;y<4;y++)for(int x=0;x<4;x++){if((x==0||x==3)&&(y==0||y==3))continue;vec2 o=vec2(x-1,y-1)-f;vec2 v=vec2(dot(o,D),dot(o,vec2(-D.y,D.x)))*Z;float r=min(dot(v,v),cl),p=.4*r-1.,n=lob*r-1.;p*=p;n*=n;float k=(1.5625*p-.5625)*n;a+=C[y*4+x]*k;w+=k;}
vec3 c=clamp(a/w,lo,hi);vec3 av=(C[5]+C[6]+C[9]+C[10])*.25;float ct=L(hi-lo);c+=(c-av)*.35*(1.-smoothstep(.25,.7,ct));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`
});
let ld2 = null,
 up = false;
export function sizeLook(w, h, q, k) {
 W = w;
 H = h;
 ql = Q[q];
 fxLevel.k = ql.fx;
 PR = min(min(devicePixelRatio || 1, 2) * ql.res, Math.sqrt((ql.px * 1e6) / max(1, w * h))) * k;
 G.farK = ql.far;
 const x = max(2, floor(w * PR)),
  y = max(2, floor(h * PR));
 for (const r of [rt, b1, b2, b3, b4, b5, ao, ao2, air, air2, ld]) {
  r?.depthTexture?.dispose();
  r?.dispose();
 }
 /* the screen itself: real points, but no more than 3.7 million (a million without a graphics card) */ const o = min(
  min(devicePixelRatio || 1, 2),
  Math.sqrt(((GPU.soft ? 1 : 3.7) * 1e6) / max(1, w * h))
 );
 up = PR < o * 0.96 && !G.flat;
 ld2?.dispose();
 ld2 = null;
 ren.setPixelRatio(1);
 if (up) ren.setSize(floor(w * o), floor(h * o), false);
 else ren.setSize(x, y, false);
 G.inner = x + ' x ' + y;
 if (up) ld2 = mkRT(x, y, {type: V.UnsignedByteType});
 rt = mkRT(x, y, {samples: ql.aa, depthBuffer: true});
 if (ql.ao) {
  rt.depthTexture = new V.DepthTexture(x, y, V.UnsignedIntType);
  ao = mkRT(x >> 1, y >> 1, {type: V.UnsignedByteType});
  ao2 = mkRT(x >> 1, y >> 1, {type: V.UnsignedByteType});
  air = mkRT(x >> 2, y >> 2);
  air2 = mkRT(x >> 2, y >> 2);
 } else ao = ao2 = air = air2 = null;
 ld = mkRT(x, y, {type: V.UnsignedByteType});
 b1 = mkRT(x >> 2, y >> 2);
 b2 = mkRT(x >> 3, y >> 3);
 b3 = mkRT(x >> 4, y >> 4);
 b4 = mkRT(x >> 5, y >> 5);
 b5 = mkRT(x >> 6, y >> 6);
 if (mAO.defines.N !== ql.ao && ql.ao) {
  mAO.defines.N = ql.ao;
  mAO.needsUpdate = true;
 }
 for (const [k, v] of [
  ['LENS', G.opt?.lens === 0 ? 0 : ql.lens],
  ['AO', ql.ao ? 1 : 0]
 ])
  if (mOut.defines[k] !== v) {
   mOut.defines[k] = v;
   mOut.needsUpdate = true;
  }
}
export function setQuality(q, spots) {
 for (const l of spots) {
  l.shadow.map?.dispose();
  l.shadow.map = null;
  l.shadow.mapSize.setScalar(Q[q].sh);
  l.shadow.needsUpdate = true;
 }
 moon.shadow.intensity = Q[q].moon ? 1 : 0;
 moon.castShadow = true;
 if (Q[q].moon) {
  moon.shadow.map?.dispose();
  moon.shadow.map = null;
  moon.shadow.mapSize.setScalar(Q[q].moon);
  moon.shadow.needsUpdate = true;
 }
}
// everything that lights smoke, rain and snow, gathered once per frame
const v1 = new V.Vector3(),
 v2 = new V.Vector3(),
 v3 = new V.Vector3(),
 v4 = new V.Vector3();
let lit0 = 0,
 lit1 = 0; // lamp shadows reach 18 m (headlights 34) and take turns when more than two lamps are on
function gather() {
 let i = 0;
 lit0 = lit1;
 lit1 = 0;
 const {lp, ld, lc} = LIT;
 for (const l of SP) {
  if (i >= NL - 5) break;
  let on = l.intensity > 0.01;
  for (let o = l; o && on; o = o.parent) on = o.visible;
  if (on) lit1++;
  l.shadow.autoUpdate = on && (lit0 < 3 || l.fresh !== true || (frame + lit1) % 2 === 0);
  l.fresh = on;
  if (!on) continue;
  l.getWorldPosition(v1);
  l.target.getWorldPosition(v2).sub(v1).normalize();
  lp.value[i].set(v1.x, v1.y, v1.z, l.distance || 40);
  ld.value[i].set(v2.x, v2.y, v2.z, cos(l.angle));
  const k = l.intensity * 0.06 * (l.fk || 1);
  lc.value[i].set(l.color.r * k, l.color.g * k, l.color.b * k, lerp(cos(l.angle), 1, 0.25 + 0.6 * l.penumbra));
  i++;
 }
 for (const l of [...pool, flashL]) {
  if (l.intensity < 0.5) continue;
  const k = l.intensity * 0.045;
  lp.value[i].set(l.position.x, l.position.y, l.position.z, l.distance);
  ld.value[i].set(0, -1, 0, -3);
  lc.value[i].set(l.color.r * k, l.color.g * k, l.color.b * k, -2);
  i++;
 }
 for (; i < NL; i++) lp.value[i].w = 0;
}
let frame = 0;
/** numbers of the light that are tried out live (rig.LK) */
export const LK = {
 bloom: 0.075, // how much of the halo is laid over the picture
 up: [0.8, 0.8, 0.8], // how much each size keeps of the next smaller one
 eye: [0.7, -1.1, 0.3], // how much the eye follows, most closed, most open (powers of two). What it is made for: PL.ey
 peak: 0.5, // it gets used to the lamps it looks at, not to the middle of everything: so it is black at first when they go out
 fast: 0.35, // seconds into the light
 slow: 2.4, // seconds into the dark
 /** what is left of sky, moon and mirrored sky where no lamp reaches (the owner, 30 Dec: "too bright"). The lamps stay as they are */ night: 0.22,
 dim: 1.12, // and so much less (power of two) is what the eyes expect then
 black: 1.2, // the lamps of the truck die: so much darker at first, and
 back: 1.5, // so many seconds until most of it is gone
 shaft: 24, // light in the air: of headlights and torches
 glow: 0.0045, // and round lamps and fires
 cloud: 0.8 // how much of the sky's mirror picture the clouds take away
};
const roofed = p => {
 for (let i = 0; i < 3; i++) {
  const c = U.cover.value[i];
  if (p.x > c.x && p.x < c.y && p.z > c.z && p.z < c.w && p.y < U.coverY.value.getComponent(i)) return true;
 }
 return false;
};
const expo = p => {
 if (roofed(p)) return 0;
 v1.copy(p).applyMatrix4(U.cab.value);
 return Math.abs(v1.x) < 1.05 && v1.z > -1.35 && v1.z < 1.3 && v1.y < 2.55 && v1.y > 0.2 ? 0 : 1;
};
/** build every surface for n players beside the game, so that nothing has to be built in the middle of a drive. Says when it is done */
export function buildShaders(n) {
 let on = 0;
 scene.traverseVisible(o => {
  if (o.isSpotLight && o.torch) on++;
 });
 const T = [];
 for (let i = on; i < n; i++) {
  const l = spot('#fff', 10, 0.4, 0.8);
  SP.pop();
  l.position.y = -99;
  scene.add(l);
  T.push(l);
 }
 const cam = new V.PerspectiveCamera(60, 1, 0.1, 50);
 ren.setRenderTarget(rt);
 let p;
 try {
  p = ren.compileAsync(scene, cam);
 } catch {
  p = Promise.resolve();
 }
 ren.setRenderTarget(null);
 for (const l of T) {
  scene.remove(l);
  l.dispose();
 }
 return Promise.race([p, new Promise(r => setTimeout(r, 20000))]);
}
const mCut = new V.ShaderMaterial({
 depthTest: false,
 depthWrite: false,
 uniforms: {t: {value: null}, r: {value: new V.Vector4()}},
 vertexShader: FV,
 fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform vec4 r;void main(){gl_FragColor=vec4(texture2D(t,r.xy+u*r.zw).rgb,1.);}'
});
/** a piece of view i of the last picture into a small one: around cx, cy (0 to 1), zoom 0.5 is twice as near. Taken without the blood and rain on the glass */
export function cutView(i, to, cx = 0.5, cy = 0.5, zoom = 1) {
 const {rect: q, px} = VW[i],
  a = px[2] / px[3],
  b = to.width / to.height,
  kx = min(1, b / a) * zoom,
  ky = min(1, a / b) * zoom,
  x = min(max(cx - kx / 2, 0), 1 - kx),
  y = min(max(cy - ky / 2, 0), 1 - ky);
 mCut.uniforms.t.value = ld.texture;
 mCut.uniforms.r.value.set(q.x + q.z * x, q.y + q.w * y, q.z * kx, q.w * ky);
 pass(mCut, to);
 ren.setRenderTarget(null);
}
/** the light comes to where somebody looks. In steps of a few dots of its shadow picture, or the edges crawl */
export function aimLight(x, y, z) {
 const st = (64 / moon.shadow.mapSize.x) * 8;
 moon.target.position.set(Math.round(x / st) * st, y, Math.round(z / st) * st);
 moon.position.set(...CLOCK.dir).add(moon.target.position);
 moon.updateMatrixWorld();
 moon.target.updateMatrixWorld();
}
// where the middle of its shadow picture was when it was drawn last, and the lamps that need no second one
const SM = new V.Vector3(1e6, 0, 0),
 still = [];
/** by day every roof needs its shadow, or the sun shines into the house. Whoever is too far from the others gets a shadow picture of their own */
function sunFor(v, first) {
 const t = moon.target.position,
  far = p => hypot(v1.x - p.x, v1.z - p.z) > 22.5;
 v1.setFromMatrixPosition(v.matrixWorld);
 if (far(moon.shadow.needsUpdate ? t : SM)) {
  aimLight(v1.x, v1.y, v1.z);
  moon.shadow.needsUpdate = ren.shadowMap.needsUpdate = true;
  if (!first)
   for (const l of SP)
    if (l.shadow.autoUpdate) {
     l.shadow.autoUpdate = false;
     still.push(l);
    }
 }
 if (moon.shadow.needsUpdate) SM.copy(t);
}
export function drawViews(views) {
 if (!G.lookReady || G.building) {
  ren.setRenderTarget(null);
  ren.setClearColor('#000', 1);
  ren.clear();
  return;
 }
 const w = rt.width,
  h = rt.height;
 frame++;
 ren.info.reset();
 gather();
 moon.shadow.autoUpdate = false;
 if (ql.moon && (frame % ql.skip === 0 || frame < 4)) moon.shadow.needsUpdate = true;
 ren.shadowMap.needsUpdate = true;
 if (air) {
  // the cones themselves are not drawn then: their place in the air is taken over
  for (const m of BEAMS) ((m.onB = m.visible), (m.visible = false));
  gatherAir(views);
 }
 let i = 0;
 for (const v of VW) v.rect.set(0, 0, 0, 0);
 for (const {cam, x, y, cw, ch, fx, pre} of views) {
  const X = floor((x * w) / W),
   Y = floor(h - ((y + ch) * h) / H),
   CW = max(2, floor((cw * w) / W)),
   CH = max(2, floor((ch * h) / H));
  rt.scissorTest = true;
  rt.viewport.set(X, Y, CW, CH);
  rt.scissor.set(X, Y, CW, CH);
  ren.setRenderTarget(rt);
  U.h.value = CH / (2 * Math.tan((cam.fov * PI) / 360));
  ren.setClearColor(scene.fog.color, 1);
  ren.clear();
  pre?.();
  backdrop(cam);
  const v = VW[i++],
   sun = moon.intensity;
  if (CLOCK.sun > 0.02) {
   if (ql.moon) sunFor(cam, i === 1);
   else {
    // without shadows (Low) the sun is off for whoever stands in a house
    const k = roofed(v2.setFromMatrixPosition(cam.matrixWorld)) ? 0.12 : 1;
    moon.intensity *= v.sun = v.cam === cam ? lerp(v.sun ?? k, k, 0.12) : k;
   }
  }
  ren.render(scene, cam);
  moon.intensity = sun;
  v.rect.set(X / w, Y / h, CW / w, CH / h);
  v.fx.copy(fx);
  // somebody else, carried off to another place, or a cut in the film: the eye starts fresh there
  v1.setFromMatrixPosition(cam.matrixWorld);
  mEye.uniforms.cut.value.setComponent(i - 1, v.cam !== cam || !v.at || v.at.distanceTo(v1) > 3 ? 1 : 0);
  (v.at ??= new V.Vector3()).copy(v1);
  mEye.uniforms.sh.value.setComponent(i - 1, G.black > 0.01 && v2.copy(v1).applyMatrix4(U.cab.value).length() < 45 ? G.black * LK.black : 0);
  v.cam = cam;
  v.px = [X, Y, CW, CH];
  v1.setFromMatrixPosition(cam.matrixWorld);
  const e = expo(v1);
  v.x.set(e * G.rain, e * max((G.storm || 0) * 0.75, G.snow > 0.7 ? (G.snow - 0.7) * 1.3 : 0), e, 0);
 }
 for (const l of still) l.shadow.autoUpdate = true;
 still.length = 0;
 if (air) for (const m of BEAMS) m.visible = m.onB;
 if (ql.ao) {
  mAO.uniforms.d.value = rt.depthTexture;
  for (let j = 0; j < i; j++) {
   const v = VW[j],
    [X, Y, CW, CH] = v.px;
   mAO.uniforms.r.value.copy(v.rect);
   mAO.uniforms.ip.value.copy(v.cam.projectionMatrixInverse);
   mAO.uniforms.sc.value = 0.5 / Math.tan((v.cam.fov * PI) / 360);
   mAO.uniforms.px.value.set(1 / CW, 1 / CH);
   passView(mAO, ao, X >> 1, Y >> 1, CW >> 1, CH >> 1);
  }
  ao.scissorTest = false;
  mBl.uniforms.t.value = ao.texture;
  mBl.uniforms.p.value.set(1 / ao.width, 1 / ao.height);
  pass(mBl, ao2);
  mOut.uniforms.ao.value = ao2.texture;
 }
 if (air) {
  const e = mAir.uniforms;
  e.d.value = rt.depthTexture;
  e.dn.value = scene.fog.density;
  for (let j = 0; j < i; j++) {
   const v = VW[j],
    [X, Y, CW, CH] = v.px;
   e.r.value.copy(v.rect);
   e.ip.value.copy(v.cam.projectionMatrixInverse);
   e.cw.value.copy(v.cam.matrixWorld);
   mOut.uniforms.zq.value[j].set(1 / v.cam.far - 1 / v.cam.near, 1 / v.cam.near, 0, 0);
   e.own.value = AL.findIndex(a => a.m && !v.cam.layers.test(a.m.layers));
   passView(mAir, air, X >> 2, Y >> 2, max(1, CW >> 2), max(1, CH >> 2));
  }
  mAirB.uniforms.t.value = air.texture;
  for (let j = 0; j < i; j++) {
   const [X, Y, CW, CH] = VW[j].px;
   mAirB.uniforms.r.value.set(X >> 2, Y >> 2, (X >> 2) + max(1, CW >> 2) - 1, (Y >> 2) + max(1, CH >> 2) - 1);
   passView(mAirB, air2, X >> 2, Y >> 2, max(1, CW >> 2), max(1, CH >> 2));
  }
  air.scissorTest = air2.scissorTest = false;
  mOut.uniforms.air.value = air2.texture;
  mOut.uniforms.dp.value = rt.depthTexture;
 }
 const chain = [
  [rt, b1, 1],
  [b1, b2, 0],
  [b2, b3, 0],
  [b3, b4, 0],
  [b4, b5, 0]
 ];
 for (const [a, b, k] of chain) {
  mDown.uniforms.t.value = a.texture;
  mDown.uniforms.p.value.set(1 / a.width, 1 / a.height);
  mDown.uniforms.k.value = k;
  pass(mDown, b);
 }
 for (const [a, b, k] of [
  [b5, b4, LK.up[0]],
  [b4, b3, LK.up[1]],
  [b3, b2, LK.up[2]]
 ]) {
  mUpB.uniforms.t.value = a.texture;
  mUpB.uniforms.p.value.set(1 / a.width, 1 / a.height);
  mUpB.uniforms.k.value = k;
  pass(mUpB, b);
 }
 {
  const e = mEye.uniforms,
   d = clamp(eyeT, 0, 0.5);
  eyeT = 0;
  e.t.value = b4.texture;
  e.o.value = EYE[eyeN].texture;
  eyeN ^= 1;
  e.r.value = mOut.uniforms.r.value;
  const k = G.calm ? 0.5 : 1;
  e.k.value.set(EY, LK.eye[0] * k, LK.eye[1] * k, LK.eye[2]);
  // the flash of a gun is over before an eye has closed: a whole magazine must not make it dark
  const df = flashL.intensity > 0.3 ? d * 0.35 : d;
  e.v.value.set(1 - Math.exp(-df / LK.fast), 1 - Math.exp(-d / LK.slow), LK.peak);
  pass(mEye, EYE[eyeN]);
  mOut.uniforms.eye.value = EYE[eyeN].texture;
 }
 mOut.uniforms.bk.value = LK.bloom;
 mOut.uniforms.t.value = rt.texture;
 mOut.uniforms.b.value = b2.texture;
 mOut.uniforms.b2.value = b4.texture;
 mOut.uniforms.px.value.set(1 / w, 1 / h);
 mOut.uniforms.gr.value = G.opt?.grain === 0 ? 0 : G.calm ? 0.005 : 0.01;
 pass(mOut, ld);
 mFX.uniforms.t.value = ld.texture;
 mFX.uniforms.p.value.set(1 / w, 1 / h);
 if (!up) {
  pass(mFX, null);
  return;
 }
 pass(mFX, ld2);
 mUp.uniforms.t.value = ld2.texture;
 mUp.uniforms.s.value.set(w, h);
 pass(mUp, null);
}
// ---- places and weather ----
const C = c => new V.Color(c),
 /* fog and sky (d: how thick it looks, vd: how thick it is for how far anybody sees), light from above and below (hi: how much), the moon, ex: how far the film is open,
    ey: how bright (as a power of two) the picture is when the eye is neither open nor closed, body: U.body. Fill light is kept low on purpose:
    what no lamp reaches is only guessed. The fog has nearly no light of its own, lamps light it (mAir) */
 PL = [
  {
   fog: C('#0a0d14'),
   top: C('#050912'),
   hor: C('#171c29'),
   lum: C('#2a3448'),
   d: 0.023,
   vd: 0.024,
   ey: -6.3,
   body: 0.85,
   hm: C('#6078a0'),
   hg: C('#46362a'),
   hi: 0.5,
   mi: 1.2,
   ex: 1.6,
   sat: 1.02,
   tint: C('#fffaf4'),
   lift: C('#1c222c')
  },
  {
   fog: C('#0a1012'),
   top: C('#050a0d'),
   hor: C('#111a1c'),
   lum: C('#222c30'),
   d: 0.04,
   vd: 0.043,
   ey: -6.9,
   body: 0.85,
   hm: C('#4c6c80'),
   hg: C('#262d20'),
   hi: 0.5,
   mi: 1,
   ex: 1.7,
   sat: 0.92,
   tint: C('#f4fffb'),
   lift: C('#182224')
  },
  {
   fog: C('#141b23'),
   top: C('#090d13'),
   hor: C('#1d252f'),
   lum: C('#2b353f'),
   d: 0.04,
   vd: 0.04,
   ey: -5.5,
   body: 0.2,
   hm: C('#7f97b4'),
   hg: C('#505f70'),
   hi: 0.36,
   mi: 0.75,
   ex: 1.5,
   sat: 0.76,
   tint: C('#f7faff'),
   lift: C('#1c242e')
  },
  {
   fog: C('#0c1016'),
   top: C('#080a0e'),
   hor: C('#1b1f26'),
   lum: C('#262a31'),
   d: 0.036,
   vd: 0.045,
   ey: -6.8,
   body: 0.85,
   hm: C('#666c80'),
   hg: C('#2c2828'),
   hi: 0.55,
   mi: 0.9,
   ex: 1.65,
   sat: 0.95,
   tint: C('#fafbff'),
   lift: C('#191d24')
  }
 ],
 /* the same places by day: a sick haze, no blue holiday sky. sun: how much of it gets through */
 DAY = [
  {fog: C('#a8906c'), top: C('#74828a'), hor: C('#cdb48a'), lum: C('#b8a27c'), hm: C('#d6cbb4'), hg: C('#8a7050'), sun: 1},
  {fog: C('#6b766c'), top: C('#5b6a6a'), hor: C('#8a9588'), lum: C('#8d988e'), hm: C('#a9b5a6'), hg: C('#4e5540'), sun: 0.5},
  {fog: C('#9da8b1'), top: C('#7c8a96'), hor: C('#b4bfc7'), lum: C('#b0bbc4'), hm: C('#bcc8d4'), hg: C('#8f9dab'), sun: 0.5},
  {fog: C('#846f5a'), top: C('#5d5855'), hor: C('#a4876a'), lum: C('#8a7762'), hm: C('#b0a392'), hg: C('#665648'), sun: 0.6}
 ],
 /* sunrise and sunset, everywhere */
 RISE = {fog: C('#54464a'), top: C('#29364e'), hor: C('#a8663f'), lum: C('#8a6050'), hm: C('#8d8490'), hg: C('#5a4336')},
 DAWN = {fog: C('#4b4a50'), top: C('#26344a'), hor: C('#8f6a58'), lum: C('#6b625f'), hm: C('#a8a6ac'), hg: C('#5a4c44')};
export {PL};
/** for tests: how far the eye of each view is open, and how bright (as a power of two) what it sees is. Reads back from the card, so never in the game */
export const eyes = () => {
 const b = new Uint16Array(16);
 ren.readRenderTargetPixels(EYE[eyeN], 0, 0, 4, 1, b);
 return Array.from({length: 4}, (_, i) => [0, 1].map(k => +V.DataUtils.fromHalfFloat(b[i * 4 + k]).toFixed(2)));
};
// fog: times the usual thickness. bolt: seconds between strikes on average
const WT = {
 clear: {fog: 0.75, cloud: 0.12, wind: 0.8, dust: 0.2},
 haze: {fog: 1.25, cloud: 0.35, wind: 2, dust: 1},
 dry: {fog: 1, cloud: 0.8, wind: 1.7, dust: 0.5, bolt: 7},
 sandstorm: {fog: 1.1, cloud: 0.45, wind: 3.2, dust: 0.6, storm: 1},
 drizzle: {fog: 1.1, cloud: 0.8, wind: 1, rain: 0.3, wet: 0.75},
 rain: {fog: 1.15, cloud: 0.92, wind: 1.6, rain: 0.62, wet: 1},
 thunder: {fog: 1.35, cloud: 1, wind: 2.8, rain: 1, wet: 1, bolt: 9, dark: 0.85},
 mist: {fog: 2.1, cloud: 0.6, wind: 0.4, wet: 0.7},
 still: {fog: 0.7, cloud: 0.15, wind: 0.5, snow: 0.06},
 flurry: {fog: 0.9, cloud: 0.6, wind: 1.2, snow: 0.4},
 snow: {fog: 1.1, cloud: 0.9, wind: 2, snow: 0.8},
 blizzard: {fog: 2.15, cloud: 1, wind: 4.2, snow: 1},
 fog: {fog: 2.1, cloud: 0.8, wind: 0.5, ash: 0.3, wet: 0.25},
 ash: {fog: 1, cloud: 0.7, wind: 1.1, ash: 1},
 smoke: {fog: 1.5, cloud: 0.9, wind: 1.4, ash: 0.7}
};
export const WEATHER = Object.keys(WT);
const PLAN = [
 ['clear', 'clear', 'haze', 'dry'],
 ['rain', 'thunder', 'rain', 'mist', 'thunder', 'drizzle'],
 ['flurry', 'snow', 'blizzard', 'still', 'snow'],
 ['fog', 'ash', 'smoke', 'ash']
];
const now = {fog: 0.75, cloud: 0.12, wind: 0.8, dust: 0.2, rain: 0, snow: 0, ash: 0, wet: 0, dark: 1, bolt: 0},
 stm = {k: 0, on: false, f: 0, a: 0.35, t: 0, done: false};
let wn = 'clear',
 wt = 0,
 wp = -1,
 forced = false,
 lastN = 0,
 bT = 5,
 splT = 0;
// setWeather(name): hold one kind of weather (tests, story). setWeather(null) gives control back. fast=true skips the fade
export function setWeather(k, fast = true) {
 forced = !!k;
 if (!k) {
  wt = 0;
  return;
 }
 wn = k;
 const w = WT[k];
 if (!w) return;
 if (fast) {
  for (const i in now) now[i] = w[i] ?? (i === 'dark' ? 1 : 0);
  stm.on = stm.k = w.storm ? 1 : 0;
  stm.f = w.storm ? 9999 : -9999;
 } else if (w.storm) stormIn();
}
// the front starts far ahead and rolls towards the truck
export function stormIn(dist = 230) {
 stm.on = true;
 stm.k = 0.02;
 stm.t = 0;
 stm.a = (rnd() - 0.5) * 0.7;
 stm.d = -dist;
}
G.vis = 60;
G.storm = 0;
G.weather = 'clear';
const col = C('#000'),
 mix4 = (o, k, f, w, c, dn) => {
  o.copy(PL[0][k]).lerp(PL[1][k], f).lerp(PL[2][k], w).lerp(PL[3][k], c);
  if (dn && DAWN[k]) o.lerp(DAWN[k], dn);
  const l = CLOCK.light;
  if (l > 0 && RISE[k]) {
   o.lerp(RISE[k], min(1, l * 2.6));
   if (l > 0.38) o.lerp(day3.copy(DAY[0][k]).lerp(DAY[1][k], f).lerp(DAY[2][k], w).lerp(DAY[3][k], c), smooth(0.38, 1, l));
  }
  return o;
 },
 day3 = C('#000');
export function mood(s, n, d) {
 eyeT += d;
 G.black = (G.black || 0) * Math.exp(-d / LK.back);
 const f = smooth(300, 370, s),
  w = smooth(640, 700, s),
  c = smooth(975, 1050, s),
  dn = smooth(1360, 1650, s) * 0.8,
  mx = k => lerp(lerp(lerp(PL[0][k], PL[1][k], f), PL[2][k], w), PL[3][k], c),
  pl = s < 340 ? 0 : s < 665 ? 1 : s < 1010 ? 2 : 3,
  play = G.mode === 'play',
  // the nights are really dark (a night without a moon darker still). In the morning all of the light comes back
  dl = CLOCK.light,
  NK = play ? G.mod.dark * (1 - dl) : 0,
  nk = lerp(LK.night * (1 - 0.6 * NK), 1, min(1, max(dn * 1.25, dl * 1.5))),
  nk2 = Math.sqrt(nk) * nk ** 0.25;
 // which weather now
 if (!forced) {
  if (pl !== wp || s < lastN - 60) {
   wp = pl;
   wt = 0;
   if (s < lastN - 60) {
    stm.done = false;
    stm.on = false;
    stm.k = 0;
   }
   wn = PLAN[pl][0];
  } else if (play && G.mod.storm) wn = ['dry', 'thunder', 'blizzard', 'smoke'][pl];
  else if (play && (wt += d) > 38 + 18 * sin(s)) {
   wt = 0;
   const o = PLAN[pl].filter(k => k !== wn);
   wn = o[floor(rnd() * o.length)];
  }
  if (play && pl === 0 && !stm.done && s > (G.mod.storm ? -370 : G.stormAt) && (G.mod.storm ? s < 30 : s < G.stormAt + 90) && G.t > 4) {
   stm.done = true;
   stormIn();
  }
  if (play && pl === 2 && s > (G.snowAt ?? 885) && s < (G.snowAt ?? 885) + 75 && wn !== 'blizzard') {
   wn = 'blizzard';
   wt = 0;
  }
 }
 lastN = s;
 const T = WT[wn],
  e = k => ease(k, d);
 for (const k in now) {
  const t = T[k] ?? (k === 'dark' ? 1 : 0);
  now[k] += (t - now[k]) * e(k === 'wet' ? (t > now.wet ? 0.12 : 0.03) : 0.16);
 }
 // sandstorm: the front rolls in at 13 m/s, stays, then thins out
 const here = () => -s * cos(stm.a) + roadX(s) * sin(stm.a);
 if (stm.on && !(forced && stm.f > 9000)) {
  stm.t += d;
  if (stm.d) {
   stm.f = here() + stm.d;
   stm.d = 0;
  }
  stm.f += 13 * d;
  // it is over before the two gates come in sight, or it starts behind them
  const calm = s > -165 && s < 112,
   out = calm || (G.mod.storm ? s > 325 : s > 330 || stm.t > 150);
  stm.k = clamp(stm.k + (out ? -0.2 : 0.12) * d, 0, 1);
  // on a night of its own it only holds its breath there
  if (out && stm.k <= 0 && !(calm && G.mod.storm)) {
   stm.on = false;
   wn = 'haze';
  }
 } else if (!stm.on) {
  stm.k = max(0, stm.k - d * 0.2);
  if (stm.k <= 0) stm.f = -9999;
 }
 const inside = stm.k * smooth(-4, 16, stm.f - here());
 G.storm = inside;
 G.flash = max(0, G.flash - d * (G.flash > 0.6 ? 4.5 : 1.5));
 const age = 1 - G.flash,
  fl = G.flash > 0.02 ? (G.calm ? G.flash * 0.3 : G.flash * G.flash * (sin(n * 0.09) > -0.35 ? 1 : 0.3) * (age > 0.25 && age < 0.42 ? 0.35 : 1)) : 0;
 if (G.flash < 0.35) bolt.visible = false;
 U.flash.value = fl;
 if (fl > 0.02) SKY.bd.value.set(boltAt.x - roadX(s), 30, boltAt.z + s);
 const fg = scene.fog;
 mix4(fg.color, 'fog', f, w, c, dn);
 const st = now.cloud;
 fg.color.multiplyScalar((1 + 0.35 * G.snow - 0.1 * st) * nk2);
 fg.color.r += fl * 0.09;
 fg.color.g += fl * 0.11;
 fg.color.b += fl * 0.16;
 const dens = mx('d') * now.fog * (1 + 0.1 * sin(n * 0.0004)) * (1 - dn * 0.35);
 fg.density = dens;
 setFogDensity(dens);
 // blown sand is as dark as the hour
 const sk = lerp(nk2, 7, dl);
 mix4(SKY.top.value, 'top', f, w, c, dn);
 mix4(SKY.hor.value, 'hor', f, w, c, dn);
 SKY.top.value.multiplyScalar(nk2);
 SKY.hor.value.multiplyScalar(nk2);
 SKY.hor.value.r += fl * 0.05;
 SKY.hor.value.g += fl * 0.06;
 SKY.hor.value.b += fl * 0.09;
 mix4(SKY.lum.value, 'lum', f, w, c, dn);
 SKY.lum.value.multiplyScalar(nk2);
 if (inside > 0.01) {
  const q = min(1, inside * 1.1);
  SKY.top.value.lerp(col.setRGB(0.02, 0.013, 0.0075).multiplyScalar(sk), q);
  SKY.hor.value.lerp(col.setRGB(0.04, 0.026, 0.0145).multiplyScalar(sk), q);
  SKY.lum.value.lerp(col.setRGB(0.045, 0.029, 0.016).multiplyScalar(sk), q);
 }
 SKY.cl.value = st;
 SKY.st.value = max(0, 1 - st * 0.8) * (1 - dn) * (1 - inside) * max(0, 1 - dl * 3);
 SKY.md.value.fromArray(CLOCK.dir).normalize();
 SKY.sn.value = CLOCK.sun > 0 ? 1 : 0;
 SKY.ds.value = (CLOCK.sun > 0 ? min(1, CLOCK.sun * 3) : CLOCK.moon * (1 - NK)) * (1 - inside);
 // the city burns behind the towers, and later the sun
 const gl = c * (1 - dn) * (1 - dl) * nk2 * (0.7 + (G.calm ? 0 : 0.12 * sin(n * 0.0021) + 0.08 * sin(n * 0.0057))),
  // the sky glows where the sun comes up and goes down
  sg = CLOCK.sun * (0.12 + 0.88 * CLOCK.low) * (1 - 0.6 * st) * (1 - dn),
  gv = SKY.glow.value.setRGB(0.17 * gl + 0.4 * dn + 0.42 * sg, 0.058 * gl + 0.22 * dn + 0.19 * sg, 0.016 * gl + 0.1 * dn + 0.06 * sg);
 if (CLOCK.sun > 0) SKY.gd.value.set(CLOCK.dir[0], 6, CLOCK.dir[2]).normalize();
 else SKY.gd.value.set(lerp(-0.55, 0.12, dn), 0.06, -1).normalize();
 const oc = 1 - inside,
  gk = smooth(0.035, 0.085, dens) * (1 - dn);
 FOG.set(
  [
   gv.r * (0.07 + 0.1 * gk) * oc,
   gv.g * (0.08 + 0.1 * gk) * oc,
   gv.b * (0.12 + 0.1 * gk) * oc,
   lerp(24, 3, dn),
   SKY.gd.value.x,
   SKY.gd.value.y,
   SKY.gd.value.z,
   0
  ],
  8
 );
 gv.multiplyScalar(1 - 0.52 * gk);
 const sc = SKY.lum.value;
 FOG.set([sin(stm.a), cos(stm.a), stm.f, stm.k * 0.13, 0.04 * sk + fl * 0.2, 0.026 * sk + fl * 0.2, 0.0145 * sk + fl * 0.24, 0.035], 0);
 const wd = stm.f - here();
 if (stm.k > 0 && wd < 25 && stm.f < 9000) {
  const x0 = roadX(s),
   z0 = -s;
  drawWall(
   x0 + sin(stm.a) * (wd - 14),
   ground(x0, z0) - 2,
   z0 + cos(stm.a) * (wd - 14),
   stm.a,
   min(1, stm.k * 3) * smooth(25, 2, wd),
   col.set('#5a4430').multiplyScalar(0.62)
  );
 } else if (wall[0].visible) drawWall(0, -900, 0, 0, 0, sc);
 mix4(hemi.color, 'hm', f, w, c, dn);
 mix4(hemi.groundColor, 'hg', f, w, c, dn);
 hemi.intensity = (nk * mx('hi') * 1.3 * now.dark * (1 + dn * 1.6) * (1 - dl) + dl * 1.15) * (1 - 0.25 * inside) * (1 - 0.62 * NK) + fl * 2.2;
 moon.intensity =
  CLOCK.moon * lerp(LK.night, 1, min(1, dn * 1.25)) * mx('mi') * (1 - st * 0.62) * (1 - dn * 0.5) * (1 - inside * 0.92) * (1 - 0.85 * NK) + fl * 11;
 moon.color.set(fl > 0.05 ? '#cfe0ff' : '#9fb6da');
 if (CLOCK.sun > 0) {
  // the same light is the sun now
  moon.intensity = CLOCK.sun * 4.6 * lerp(lerp(lerp(DAY[0].sun, DAY[1].sun, f), DAY[2].sun, w), DAY[3].sun, c) * (1 - st * 0.55) * (1 - inside * 0.9) + fl * 11;
  moon.color.set('#ffdcaa').lerp(col.set('#ff8a48'), CLOCK.low * 0.85);
 }
 if (inside > 0.02) hemi.color.lerp(col.set('#c08a55'), inside * 0.6);
 const rd = G.red || 0;
 if (rd > 0.005) {
  // the red light over the wall: no lamp of its own, the sky and the moon turn red (by day one sees it, it does not light the land)
  const q = rd * (1 - 0.74 * dl) * (1 - inside);
  fg.color.lerp(col.set('#4a120c'), q * 0.72);
  SKY.top.value.lerp(col.set('#2a0a0a'), q * 0.7);
  SKY.hor.value.lerp(col.set('#7a2014'), q * 0.62);
  SKY.lum.value.lerp(col.set('#4c1610'), q * 0.6);
  hemi.color.lerp(col.set('#e0402a'), q * 0.8);
  hemi.groundColor.lerp(col.set('#5a140c'), q * 0.7);
  hemi.intensity *= 1 + 0.8 * q;
  moon.color.lerp(col.set('#ff4a30'), q * 0.94);
  moon.intensity = lerp(moon.intensity, max(moon.intensity, 3.4 * now.dark), q);
 }
 scene.environment = envs[dl > 0.45 ? 4 : s < 335 ? 0 : s < 660 ? 1 : s < 1010 ? 2 : 3];
 // (the day's own sky takes over while it is as faint as the night's)
 scene.environmentIntensity =
  dl > 0.45
   ? lerp([0.44, 0.16, 0.35, 0.11][pl], 0.62, smooth(0.45, 1, dl)) * (1 - 0.35 * st) * (1 - 0.6 * inside) + fl
   : nk * (1.05 - LK.cloud * st) * (1 - 0.5 * inside) * (1 - 0.5 * NK) + fl * 5 + dn * 1.4;
 const gust = 1 + 0.4 * sin(n * 0.0007) * sin(n * 0.00023 + 1) + 0.18 * sin(n * 0.0019);
 G.wind = (now.wind + inside * 3.2) * gust;
 U.wind.value += (G.wind - U.wind.value) * ease(0.6, d);
 U.wet.value = now.wet * (1 - w * (1 - c));
 G.rain = now.rain * (1 - w);
 G.snow = now.snow * w * (1 - c);
 G.dust = now.dust * (1 - f) * (1 - inside);
 G.ash = now.ash * c;
 G.weather = inside > 0.3 ? 'sandstorm' : wn;
 WX.rain.set(G.rain, d);
 WX.snow.set(G.snow, d);
 WX.dust.set(G.dust, d);
 WX.sand.set(inside, d);
 WX.ash.set(G.ash, d);
 U.t.value = (n / 1000) % 3600;
 U.haze.value = lerp(U.haze.value, clamp(0.55 + dens * 13 + inside * 1.1 + G.rain * 0.5, 0.6, 2.4), ease(1, d));
 LIT.amb.value
  .copy(hemi.color)
  .lerp(hemi.groundColor, 0.35)
  .multiplyScalar(hemi.intensity * 0.28);
 LIT.key.value.copy(moon.color).multiplyScalar(moon.intensity * 0.2);
 const o = mOut.uniforms;
 o.ex.value = (mx('ex') * (1 + 0.12 * inside) * (G.opt?.bright ?? 100)) / 100;
 o.sat.value = (mx('sat') * (1 - 0.1 * inside) * (G.opt?.sat ?? 100)) / 100;
 mix4(o.tint.value, 'tint', f, w, c);
 mix4(o.lift.value, 'lift', f, w, c);
 o.lift.value.multiplyScalar(nk2);
 {
  const b = ((G.opt?.bright ?? 100) - 100) / 100;
  if (b > 0) o.lift.value.addScalar(b * 0.05);
 }
 o.hz.value.set(G.snow > 0.5 ? '#8fa0b2' : '#8a6238').multiplyScalar((G.snow > 0.5 ? 0.35 : 0.3) * lerp(0.4, 1.5, max(dl, dn)));
 const q = 2.8,
  sw = stm.k * 0.13 * smooth(-4, 16, stm.f - here()),
  // the sight range goes by its own thickness: how far enemies see and where they come from is a rule of the game, not a matter of the picture
  d2 = ((dens * mx('vd')) / mx('d')) ** 2;
 U.body.value = mx('body');
 // the eyes must not take the darkness back: what is lit stays as bright as it was
 EY = mx('ey') - LK.dim * (1 - nk);
 G.white = w * (1 - c);
 G.vis = clamp(((-sw + sqrt(sw * sw + 4 * d2 * q)) / (2 * d2)) * 0.74 * (1 - 0.22 * G.rain) * (1 - 0.3 * G.snow) * (1 - 0.2 * G.dust), 6, 44 + 30 * dn);
 // lightning outside the forest (the story aims the forest ones)
 if (play && now.bolt > 0.5 && pl !== 1 && (bT -= d) < 0) {
  bT = now.bolt * (0.4 + 1.3 * rnd());
  const a = (rnd() - 0.5) * 1.9,
   e = 70 + rnd() * 110,
   x = roadX(s) - sin(a) * e,
   z = -s - cos(a) * e;
  strike(x, z, ground(x, z));
  S.thunder(clamp(1.2 - e / 170, 0.3, 1), e / 170);
 }
 const eye = VW[0].cam ? v3.setFromMatrixPosition(VW[0].cam.matrixWorld) : v3.set(roadX(s), 2, -s);
 if (G.rain > 0.15 && (splT -= d) < 0) {
  splT = 0.03;
  for (const v of VW) {
   if (!v.cam || !v.rect.z) continue;
   v4.setFromMatrixPosition(v.cam.matrixWorld);
   const e = v.cam.matrixWorld.elements;
   for (let i = 0; i < 3 * G.rain + 1; i++) {
    const r = 1.5 + rnd() * 9,
     a = (rnd() - 0.5) * 1.8,
     fx = -e[8],
     fz = -e[10],
     l = hypot(fx, fz) || 1,
     x = v4.x + ((fx * cos(a) - fz * sin(a)) / l) * r,
     z = v4.z + ((fx * sin(a) + fz * cos(a)) / l) * r,
     y = ground(x, z);
    if (!expo(v2.set(x, y + 0.4, z))) continue;
    puff(x, y + 0.03, z, {vy: 0.9, s: 0.04, g: 0.5, l: 0.13, a: 0.55, r: 0.5, gn: 0.55, b: 0.6, wind: 0, gy: -999});
   }
  }
 }
 stepPuffs(d, eye);
}
