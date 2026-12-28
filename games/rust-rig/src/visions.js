// Bigger lies, only on the screen of a player who was bitten: a second moon that opens an eye, headlights in the mirror with nobody
// behind them, a front door that stands outside on its own. Nothing here can hurt anybody or be shot, and the others never see it.
import {V, G, sin, cos, atan2, min, max, abs, hypot, PI, wrap, rnd, lerp, smooth} from './core.js';
import {scene} from './stage.js';
import {Kit, ground, near, los, inside, openSky, roadX} from './world.js';
import {carNear} from './cars.js';
import {M as MAT} from './mats.js';
import {TR} from './truck.js';
import {P, live} from './players.js';
import {S} from './sound.js';
import {mirrorLie} from './mirror.js';
const noise = `float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return nz(p)*.55+nz(p*2.3+7.)*.28+nz(p*5.1+3.)*.17;}`,
 vert = 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const light = o => new V.ShaderMaterial({transparent: true, depthWrite: false, fog: false, vertexShader: vert, ...o});
const only = (o, i) => {
 o.traverse(m => m.layers.set(1 + i));
 o.visible = false;
 scene.add(o);
 return o;
};
// ---- the moon ----
const FAR = 215,
 moonMat = () =>
  light({
   uniforms: {a: {value: 0}, o: {value: 0}, l: {value: new V.Vector2()}},
   fragmentShader: `varying vec2 u;uniform float a,o;uniform vec2 l;${noise}
void main(){vec2 p=u*1.9;float r=length(p);float halo=exp(-max(r-1.,0.)*3.4)*.16*smoothstep(1.9,1.2,r);
float m=fb(p*1.7+4.),cr=fb(p*6.);vec3 c=mix(vec3(.5,.34,.27),vec3(1.05,.86,.68),smoothstep(.3,.66,m))*(.82+.36*cr)*(1.-.45*r*r);
// two lids of the same stone, and what is below them
float w=sqrt(max(0.,1.-pow(p.x/.86,2.)))*.56*o,e=abs(p.y+.04*sin(p.x*5.))-w,slit=smoothstep(.02,-.02,e)*step(.02,o);
vec2 q=p-l*.3;float d=length(q);float an=atan(q.y,q.x);vec3 b=vec3(.62,.5,.4)*(1.-.5*r)+vec3(.35,.02,.0)*smoothstep(.52,.7,fb(p*vec2(3.,9.)));
vec3 ir=mix(vec3(.75,.27,.03),vec3(.2,.03,.01),smoothstep(.1,.4,d))*(.6+.8*nz(vec2(an*9.,d*4.)));b=mix(b,ir,smoothstep(.42,.38,d));
float pu=length(q*vec2(3.1,1.));b=mix(b,vec3(.0),smoothstep(.34,.28,pu));b+=vec3(1.)*smoothstep(.07,.03,length(q-vec2(-.12,.16)))*.8;b*=.55+.45*smoothstep(0.,-.16,e);
c=mix(c*(1.-.5*smoothstep(.09,.0,abs(e))*step(.02,o)),b,slit);float disc=smoothstep(1.,.97,r);
gl_FragColor=vec4(mix(vec3(1.,.62,.4),c,disc),a*max(disc,halo));}`
  }),
 moonGeo = new V.PlaneGeometry(1, 1);
// ---- the door ----
const frame = new V.Group(),
 leaf = new V.Group(),
 HGT = 2.12,
 WID = 0.94;
{
 const k = new Kit();
 for (const e of [-1, 1]) {
  k.rb(MAT.plank, e * (WID / 2 + 0.07), HGT / 2 + 0.02, 0, 0.14, HGT + 0.06, 0.2, 0.02);
  k.rb(MAT.wood, e * (WID / 2 + 0.19), HGT / 2, 0.02, 0.1, HGT + 0.02, 0.1, 0.02, 0, 0, e * 0.012);
 }
 k.rb(MAT.plank, 0, HGT + 0.1, 0, WID + 0.34, 0.16, 0.24, 0.02);
 k.rb(MAT.wood, 0, HGT + 0.22, 0.04, WID + 0.56, 0.09, 0.32, 0.02, 0, 0, 0.015);
 k.rb(MAT.conc, 0, 0.03, 0.16, WID + 0.42, 0.16, 0.6, 0.03);
 // a mat, a bell push: somebody lives here
 k.rb(MAT.rust, 0.02, 0.125, 0.24, 0.66, 0.025, 0.36, 0.01, 0, 0.05);
 k.cyl(MAT.steel, WID / 2 + 0.07, 1.16, 0.11, 0.028, 0.028, 0.03, PI / 2, 0, 0, 12);
 k.done(frame, {cast: false});
 const q = new Kit();
 q.rb(MAT.paint, WID / 2, HGT / 2 + 0.05, 0, WID - 0.02, HGT - 0.09, 0.045, 0.01);
 for (const [y, h] of [
  [0.46, 0.56],
  [1.12, 0.5],
  [1.73, 0.46]
 ])
  for (const x of [0.27, 0.67])
   for (const e of [-1, 1]) {
    q.rb(MAT.plank, x, y, e * 0.026, 0.32, h, 0.02, 0.008);
    q.rb(MAT.paint, x, y, e * 0.034, 0.25, h - 0.08, 0.025, 0.012);
   }
 for (const e of [-1, 1]) {
  q.cyl(MAT.steel, WID - 0.1, 1.04, e * 0.032, 0.036, 0.036, 0.012, PI / 2, 0, 0, 14);
  q.cyl(MAT.steel, WID - 0.1, 1.04, e * 0.055, 0.012, 0.012, 0.05, PI / 2, 0, 0, 10);
  q.sph(MAT.steel, WID - 0.1, 1.04, e * 0.09, 0.034);
 }
 q.done(leaf, {cast: false});
}
const roomMat = () =>
  light({
   transparent: false,
   depthWrite: true,
   uniforms: {o: {value: 0}, t: {value: 0}, w: {value: 0}, k: {value: 0}},
   // a hall that goes in deeper than the door is thick, and somebody in it who waves
   fragmentShader: `varying vec2 u;uniform float o,t,w,k;${noise}
float cone(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(ra,rb,h);}
float un(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
void main(){vec2 p=vec2(u.x*.47,u.y*1.06);vec2 e=vec2(p.x+k*.25,p.y-.14);
// how deep the hall is at this point: the walls, floor and ceiling of a long narrow box
vec2 far=vec2(.47,1.06);float z=max(abs(e.x)/far.x,abs(e.y)/(e.y<0.?1.2:.92)),dp=1./max(z,.17);bool side=abs(e.x)/far.x>abs(e.y)/(e.y<0.?1.2:.92);float along=side?e.y*dp:e.x*dp;
vec3 c;if(z<.17){c=vec3(1.9,1.25,.62)*(.75+.25*nz(e*60.));c*=1.-.6*smoothstep(.006,.0,abs(abs(e.x)-.035))*step(e.y,.02);}
else if(side){float pan=smoothstep(.03,.0,abs(along+.12));vec3 pap=mix(vec3(.95,.5,.2),vec3(.8,.36,.15),smoothstep(.35,.65,fract(along*0.+dp*2.6)));pap*=.8+.3*fb(vec2(dp*3.,along*4.));c=along<-.12?vec3(.5,.24,.1)*(.75+.35*step(.08,fract(dp*2.2))):pap;c+=vec3(.5,.3,.12)*pan;
float fr=max(abs(fract(dp*.8)-.5)*1.4,abs(along-.3)*1.5);c=mix(c,vec3(.12,.05,.02),step(fr,.24)*step(.17,fr));c=mix(c,vec3(.42,.3,.16),step(fr,.17));}
else if(e.y<0.){c=vec3(.62,.32,.14)*(.7+.4*nz(vec2(floor(along*9.)*3.,dp*2.)))*(1.-.5*step(.93,fract(along*9.)));c=mix(c,vec3(.6,.09,.05)*(.8+.4*nz(vec2(along*30.,dp*30.))),step(abs(along),.24));}
else{c=vec3(.7,.42,.2);}
// lamps on the ceiling, each lights its piece of the hall
float pool=.55+.65*pow(.5+.5*cos((dp-1.4)*2.2),2.);c*=pool*mix(.42,1.45,smoothstep(1.,3.6,dp));
// somebody in a long coat. The arms are longer than they should be, and so are the fingers
float s=.85+w*1.3;vec2 q=(p-vec2(-k*.25*(1.-w),.03-w*.13))/s;q.x-=.014*sin(t*1.1)*(q.y+.45);float tilt=.16+.3*w;vec2 hc=vec2(.004,.178),hq=q-hc;hq=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*hq;
float b=length(hq*vec2(1.22,.96))-.043;b=un(b,length((hq-vec2(0.,.014))*vec2(1.05,1.))-.043,.02);b=un(b,cone(q,vec2(.002,.142),vec2(0.,.08),.015,.024),.03);
b=un(b,cone(q,vec2(-.052,.082),vec2(.05,.084),.022,.022),.05);b=un(b,cone(q,vec2(0.,.05),vec2(0.,-.07),.058,.045),.05);b=un(b,cone(q,vec2(0.,-.07),vec2(.004,-.235),.044,.07),.04);
b=max(b,-(q.y+.262+.008*sin(q.x*130.)));b=min(b,min(cone(q,vec2(-.026,-.2),vec2(-.03,-.41),.022,.014),cone(q,vec2(.03,-.2),vec2(.034,-.41),.022,.014)));b=min(b,min(cone(q,vec2(-.032,-.418),vec2(-.052,-.425),.012,.009),cone(q,vec2(.036,-.418),vec2(.056,-.425),.012,.009)));
b=un(b,cone(q,vec2(-.066,.074),vec2(-.092,-.075),.022,.016),.02);b=un(b,cone(q,vec2(-.092,-.075),vec2(-.09,-.21),.015,.009),.01);for(int i=0;i<4;i++){float g=float(i)-1.5;b=min(b,cone(q,vec2(-.09,-.212),vec2(-.088+g*.012,-.275-.006*abs(g)),.005,.002));}
float a=.18-.42*w+.34*sin(t*4.2);vec2 el=vec2(.135-.03*w,.03),di=vec2(sin(a),cos(a)),ha=el+di*.17;b=un(b,cone(q,vec2(.062,.076),el,.022,.016),.02);b=un(b,cone(q,el,ha,.015,.009),.012);for(int i=0;i<5;i++){float g=(float(i)-2.)*.27+.1*sin(t*4.2-1.);vec2 fd=vec2(sin(a+g),cos(a+g));b=min(b,cone(q,ha+di*.006,ha+fd*(.075-.012*abs(float(i)-2.)),.0055,.002));}
vec3 body=vec3(.014,.008,.006)+vec3(.55,.3,.12)*smoothstep(-.012,.0,b)*.35;
// two points of light where the eyes are, once it is near
float ey=min(length(hq-vec2(-.016,.004)),length(hq-vec2(.016,.004)));body+=vec3(1.4,1.1,.8)*smoothstep(.0042,.002,ey)*smoothstep(.5,1.,w);
float sh=smoothstep(.09,.0,length((q-vec2(.0,-.43))*vec2(.7,2.6)));c*=1.-.55*sh*step(e.y,0.);
vec3 wall=mix(c,body,smoothstep(.004,-.003,b));gl_FragColor=vec4(wall*(.25+.75*o)*1.15,1.);}`
  }),
 spillMat = () =>
  light({
   blending: V.AdditiveBlending,
   polygonOffset: true,
   polygonOffsetFactor: -4,
   uniforms: {o: {value: 0}},
   fragmentShader:
    'varying vec2 u;uniform float o;void main(){float y=(1.-u.y)*.5;float w=mix(.3,1.,y);float x=abs(u.x)/w;float a=smoothstep(1.,.55,x)*pow(1.-y,1.4);gl_FragColor=vec4(vec3(1.,.55,.2)*a*o*.55,1.);}'
  });
// one of each for every player, made at the start so that nothing is built in the middle of a drive
const V_ = [0, 1, 2, 3].map(i => {
 const moon = new V.Mesh(moonGeo, moonMat()),
  door = new V.Group(),
  f = frame.clone(),
  l = leaf.clone(),
  room = new V.Mesh(new V.PlaneGeometry(WID, HGT), roomMat()),
  spill = new V.Mesh(new V.PlaneGeometry(2.6, 3.4), spillMat()),
  back = new V.Mesh(new V.PlaneGeometry(WID, HGT), new V.MeshStandardMaterial({color: '#0b0908', roughness: 1}));
 moon.renderOrder = -5;
 moon.frustumCulled = false;
 room.position.set(0, HGT / 2 + 0.08, -0.05);
 back.position.set(0, HGT / 2 + 0.08, -0.06);
 back.rotation.y = PI;
 spill.rotation.x = -PI / 2;
 spill.position.set(0, 0.03, 2.05);
 l.position.set(-WID / 2, 0.06, 0.03);
 door.add(f, l, room, back, spill);
 return {moon: only(moon, i), door: only(door, i), leaf: l, room: room.material, spill: spill.material};
});
const v = new V.Vector3(),
 v2 = new V.Vector3();
const TIME = {moon: 13, lamps: 10.5, door: 34};
/** is there room for a door at x, z, and does p have a free view of it */
const free = (p, x, z) => {
 if (inside(x, z) || !los(p.x, p.z, x, z)) return false;
 let ok = true;
 near(z - 2, z + 2, c => {
  if (!c.off && (c.box ? x > c.x0 - 1 && x < c.x1 + 1 && z > c.z0 - 1 && z < c.z1 + 1 : hypot(x - c.x, z - c.z) < c.r + 1)) ok = false;
 });
 const g = ground(x, z);
 for (let i = 0; i < 6; i++) if (abs(ground(x + cos(i) * 0.9, z + sin(i) * 0.9) - g) > 0.22) ok = false;
 // not down on the river bed, not inside anything that drives, and not on the road while the truck is about to come through
 if (abs(g - ground(p.x, p.z)) > 1.1 || TR.near(x, z, 1.6) || carNear(x, z, 1.6)) return false;
 if (abs(x - roadX(-z)) < 4.5 && abs(TR.spd) > 1) return false;
 return ok && !live().some(q => hypot(q.x - x, q.z - z) < 4);
};
/** a direction where the whole second moon stands in free sky, or null. ways: turns to try, ups: heights to try */
const RIM = [0, 1, 2, 3, 4].map(i => [sin(i * 1.2566) * 0.085, cos(i * 1.2566) * 0.085]);
function freeSky(p, yaw, ways, ups, rolling) {
 const c = p.cam.position,
  open = (x, y, z, a, h) => openSky(x, y, z, -sin(a), h, -cos(a)) && RIM.filter(([u, w]) => openSky(x, y, z, -sin(a + u), h + w, -cos(a + u))).length > 2;
 for (const w of ways)
  for (const h of ups) {
   const a = yaw + w;
   if (!open(c.x, c.y, c.z, a, h)) continue;
   // on the move it has to stay free along the road ahead
   if (rolling && [40, 85, 130].filter(e => open(roadX(e - c.z), ground(roadX(e - c.z), c.z - e) + 2, c.z - e, a, h)).length < 1) continue;
   return {x: -sin(a), z: -cos(a), y: h};
  }
 return null;
}
/** what p could be shown now. Not two big ones soon after each other, and not the same one twice */
export function visions(p) {
 if (p.visT > G.t + 200) p.visT = 0;
 if (p.vis || G.t < (p.visT || 0)) return [];
 const cab = p.mode === 'seat' && p.seat < 2,
  out = p.mode === 'foot' && !inside(p.x, p.z),
  a = cab ? ['lamps', 'moon'] : out ? ['door', 'moon'] : p.mode === 'seat' || p.mode === 'car' ? ['moon'] : [];
 const b = a.filter(k => k !== p.visK);
 return a.length > 1 ? [...b, ...b] : a;
}
/** start one. False: no room for it here */
export function startVision(p, k) {
 const ok = begin(p, k);
 // no room for this kind: next time the other one
 p.visK = k;
 if (ok) p.visT = G.t + TIME[k] + lerp(110, 45, min(1, p.bite || 0)) * (0.8 + rnd() * 0.5);
 return ok;
}
function begin(p, k) {
 const o = V_[p.i],
  yaw = atan2(-p.cam.getWorldDirection(v).x, -v.z);
 if (k === 'moon') {
  // over the land, a little to the side, wherever the sky is free
  const e = rnd() < 0.5 ? -1 : 1,
   cab = p.mode === 'seat' && p.seat < 2,
   car = p.mode === 'car' && p.car,
   roll = abs(car ? car.spd : p.mode === 'seat' ? TR.spd : 0) > 3,
   s =
    cab || car
     ? freeSky(
        p,
        car ? car.yaw : TR.yaw,
        p.seat === 1 || p.cs === 1 ? [-0.1, 0.1, 0, -0.2, -0.3, 0.28] : [0.26, 0.16, 0.06, 0.38, -0.04, -0.12, -0.3],
        [0.2, 0.27, 0.33],
        roll
       )
     : freeSky(p, yaw, [0.3 * e, -0.3 * e, 0.12, 0.55 * e, -0.55 * e, 0.8 * e, -0.8 * e], [0.36, 0.5, 0.26, 0.64], roll);
  if (!s) return false;
  p.vis = {k, t: 0, ...s};
 } else if (k === 'lamps') p.vis = {k, t: 0, w: rnd() * 6, dark: rnd() < 0.4 ? 5 + rnd() * 2 : 99};
 else {
  for (let i = 0; i < 24; i++) {
   // just outside the view, so that it was there when p turns round
   const a = yaw + (rnd() < 0.5 ? -1 : 1) * (0.95 + rnd() * 0.75),
    e = 8 + rnd() * 6,
    x = p.x - sin(a) * e,
    z = p.z - cos(a) * e;
   if (!free(p, x, z)) continue;
   o.door.position.set(x, ground(x, z), z);
   o.door.rotation.y = atan2(p.x - x, p.z - z) + (rnd() - 0.5) * 0.5;
   p.vis = {k, t: 0, x, z, o: 0, near: 0, seen: 0};
   S.wood(x, z);
   break;
  }
  if (!p.vis) return false;
 }
 return true;
}
export function endVision(p) {
 if (!p.vis) return;
 p.vis = null;
 V_[p.i].moon.visible = V_[p.i].door.visible = false;
 mirrorLie(p.i, null);
}
G.endVision = endVision;
/** once per frame while p sees one */
export function stepVision(p, d) {
 const q = p.vis,
  o = V_[p.i];
 if (!q) return;
 q.t += d;
 const cab = p.mode === 'seat' && p.seat < 2;
 if (q.t > TIME[q.k] || p.gr || p.mode === 'down' || p.mode === 'dead' || (q.k === 'lamps' && !cab) || (q.k === 'door' && p.mode !== 'foot'))
  return endVision(p);
 if (q.k === 'moon') {
  const u = o.moon.material.uniforms,
   c = p.cam.position;
  u.a.value = smooth(0, 3, q.t) * (1 - smooth(TIME.moon - 1.2, TIME.moon, q.t));
  // it opens slowly, blinks once, and looks from side to side before it finds you
  u.o.value = smooth(4, 5.4, q.t) * (1 - 0.96 * smooth(0.13, 0, abs(q.t - 8.2))) * (1 - smooth(TIME.moon - 1.9, TIME.moon - 1.4, q.t));
  u.l.value.set(0.8 * sin((q.t - 5) * 1.7) * (1 - smooth(6.4, 7.2, q.t)), -0.5 * smooth(6.4, 7.2, q.t));
  o.moon.position.set(c.x + q.x * FAR, c.y + q.y * FAR, c.z + q.z * FAR);
  o.moon.lookAt(c);
  o.moon.scale.setScalar(78);
  o.moon.visible = p.mode !== 'foot' || !inside(p.x, p.z);
  if (!q.w && q.t > 6.9) {
   q.w = 1;
   S.whisper(0);
   p.sc = max(p.sc || 0, 0.35);
  }
  return;
 }
 if (q.k === 'lamps') {
  // far, then very fast, then so close that the glass is white, and then nothing
  const u = smooth(0.5, 9.6, q.t);
  mirrorLie(p.i, {d: lerp(80, 5, u ** 0.8), x: sin(q.t * 0.9 + q.w) * 1.1 * (1 - u) + 0.2, a: smooth(0, 1.2, q.t), out: q.t > min(9.7, q.dark)});
  // sometimes they go out while still far behind, and nobody drives past
  if (q.t > q.dark + 0.8) return endVision(p);
  return;
 }
 // the door: it opens when you look at it, somebody waves, and close by it shuts and was never there
 // somebody drives through where it stands: it was never there
 if (TR.near(q.x, q.z, 0.6) || carNear(q.x, q.z, 0.6)) return endVision(p);
 const e = hypot(q.x - p.x, q.z - p.z),
  y = atan2(-(q.x - p.x), -(q.z - p.z)),
  see = abs(wrap(p.wyaw - y)) < 0.62;
 if (see && !q.seen && q.t > 0.4) q.seen = q.t;
 if (e < 2.9 && !q.shut) q.shut = q.t;
 if (q.seen && !q.shut && !see && q.t > q.seen + 9) return endVision(p);
 if (q.shut) {
  q.o = max(0, q.o - d * 6);
  if (q.o === 0 && !q.bang) {
   q.bang = q.t;
   S.metal(q.x, q.z, 0.3);
   S.thud(q.x, q.z, 1);
   p.sc = max(p.sc || 0, 0.5);
  }
  if (q.bang && q.t > q.bang + 0.28) return endVision(p);
 } else if (q.seen) q.o = min(1, q.o + d * 0.34);
 const k = smooth(0, 1, q.o);
 o.leaf.rotation.y = -1.75 * k;
 o.room.uniforms.o.value = o.spill.uniforms.o.value = smooth(0, 0.4, q.o);
 o.room.uniforms.t.value = q.t;
 // it comes nearer inside whenever you look away
 if (!see && q.seen) q.near = min(1, q.near + d * 0.5);
 o.room.uniforms.w.value = q.near;
 v2.set(p.x, 0, p.z);
 o.door.worldToLocal(v2);
 o.room.uniforms.k.value = max(-1, min(1, v2.x / max(1, v2.z)));
 o.door.visible = true;
}
/** for tests: which of the things of player i can be seen */
export const visible = i => ['moon', 'door'].filter(k => V_[i][k].visible);
