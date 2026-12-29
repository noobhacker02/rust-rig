// The surface of hands: painted once on the graphics card while loading, onto the unrolled hand. Nothing of it is in the download.
// Glove: worn leather with seams, stitches, hems, a pad over the knuckles and a patch in the palm. Skin: wrinkles over the joints, creases, nails, dirt.
// Everything is drawn on the hand lying flat (`s` in assets/hands.bin): x back of the hand, y towards the thumb, -z towards the finger tips, millimetres.
import * as V from 'three';
import raw from '../assets/hands.bin';
import {WRIST, SLEEVE} from './fingers.js';
/** the right hand, open and spread, in the frame of fingers.js. 1441 points, 2164 triangles (tools/hands.mjs writes it) */
export const HD = (() => {
 const B = raw.slice().buffer,
  [n, t] = new Uint32Array(B, 0, 2),
  h = new Float32Array(B, 8, 40);
 let at = 168;
 const g = (T, k, q) => {
  const a = Array.from(new T(B, at, k), x => x / q);
  at += k * T.BYTES_PER_ELEMENT;
  return a;
 };
 return {
  k: h[0],
  KN: [0, 1, 2, 3, 4].map(i => [...h.slice(1 + i * 3, 4 + i * 3)]),
  LEN: [0, 1, 2, 3, 4].map(i => [...h.slice(16 + i * 3, 19 + i * 3)]),
  TB: [...h.slice(31, 40)],
  p: g(Int16Array, n * 3, 1e5),
  s: g(Int16Array, n * 3, 1e5),
  uv: g(Uint16Array, n * 2, 65535),
  i: g(Uint16Array, t * 3, 1),
  n: g(Int8Array, n * 3, 127),
  sn: g(Int8Array, n * 3, 127),
  w: g(Uint8Array, n * 4, 255),
  b: g(Uint8Array, n * 4, 1),
  mat: g(Uint8Array, n, 1),
  ed: g(Uint8Array, n * 2, 1e4),
  part: g(Uint8Array, t, 1)
 };
})();
const f = x => (Number.isInteger(+x.toFixed(4)) ? x.toFixed(1) : x.toFixed(4));
const NOISE = `float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 x){vec3 i=floor(x),q=fract(x);q=q*q*(3.-2.*q);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),q.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),q.x),q.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),q.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),q.x),q.y),q.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+7.)*.25+ns(p*4.1+3.)*.15+ns(p*8.3+1.)*.1;}
// leather is made of small cushions: how far to the edge between two of them
float cell(vec3 p){vec3 i=floor(p),q=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(x,y,z),c=i+o;vec3 r=o+vec3(h1(c),h1(c+17.3),h1(c+41.7))-q;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
float sq(float x){return x*x;}
float ga(float x,float w){return exp(-x*x/(w*w));}
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return vec2(length(p-a-d*t),t*length(d));}
/** thread: x across, y along. Little cushions in a row */
float st(float x,float y,float w){float q=abs(fract(y/4.4)-.5)*4.4;float d=length(vec2(x,max(q-1.05,0.)))-w;return smoothstep(.18,-.22,d);}`;
/** D: the data of the hand (tools/hands.mjs) */
const paint = D => `precision highp float;
in vec3 vS,vN;in vec2 vD;flat in int vP;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
const vec3 KN[5]=vec3[5](${D.KN.map(k => `vec3(${k.map(x => f(x * 1000)).join()})`).join()});
const vec3 LN[5]=vec3[5](${D.LEN.map(k => `vec3(${k.map(x => f(x * 1000)).join()})`).join()});
const mat3 TB=mat3(${D.TB.map(f).join()});
${NOISE}
/** back, side, along the finger */
vec3 fin(vec3 p,int i){vec3 l=p-KN[i];if(i==4)l=l*TB;return vec3(l.xy,-l.z);}
float H,PAD,THR,RGH;vec3 C;
void skin(vec3 p,int i){
 vec3 l=fin(p,i);float r=length(l.xy),ph=atan(l.y,l.x),a=l.z,ab=abs(ph),bk=smoothstep(1.5,.7,ab),pm=smoothstep(1.75,2.5,ab);
 float J1=i==4?LN[i].x:LN[i].x,J2=LN[i].y,TP=LN[i].z,big=i==4?1.25:i==3?.88:1.,n1=fb(p*.35),n2=ns(p*1.3);
 H=.42*ga(a-J1,5.5)*bk+.3*ga(a-J2,4.2)*bk;
 // over the joints the skin is laid in folds, which bow away from the knuckle
 float w=0.;
 for(int k=-3;k<4;k++){float q=float(k),o=(q*1.65+sign(q)*.35*q*q*.35)*big*(1.+.32*ab*ab*sign(q)*sign(q))+(n2-.5)*1.1;
  w=max(w,ga(a-J1-o,.36)*exp(-q*q*.1)*(.45+.75*ns(vec3(q*9.,ph*2.6,float(i)*7.))));
  if(abs(q)<2.5)w=max(w,.75*ga(a-J2-o*.8,.32)*exp(-q*q*.22)*(.4+.8*ns(vec3(q*5.+40.,ph*2.6,float(i)*7.))));}
 w*=bk;
 float cr=max(max(ga(a-J1+1.1+(n2-.5),.42),ga(a-J1-1.2+(n2-.5)*1.4,.38)*.8),ga(a-J2-(n2-.5),.4))*pm;
 H-=.34*w+.5*cr;
 H+=pm*.55*(ga(a-(J1+J2)*.5,5.)+ga(a-(J2+TP)*.5-1.,5.5))+(fb(p*2.2)-.5)*.13+(cell(p*1.15)-.3)*.05;
 // colour: red where the skin is thin, dark where dirt stays
 C=vec3(1.)*(.86+.34*n1);C*=mix(vec3(1.),vec3(1.14,.86,.8),clamp(ga(a-J1,6.)*bk*.8+ga(a-J2,4.)*bk*.5+smoothstep(TP-13.,TP,a)*.9,0.,1.));
 float di=smoothstep(.5,.8,fb(p*.16+20.))*.55+smoothstep(.55,.75,fb(p*.6+3.))*.35;C*=mix(vec3(1.),vec3(.52,.42,.34),clamp(di+w*.75+cr*.8,0.,.9));
 // the nail
 float hw=r*(i==4?.86:.8),nl=(i==4?14.:i==3?9.6:11.6),tp=TP-(i==4?1.6:1.3),u=ph*r/hw,v=(a-(tp-nl))/nl,c0=.34*(1.-sqrt(max(0.,1.-.92*min(u*u,1.)))),c1=1.-.2*u*u;
 float d=1.6-length(max(vec2(1.6-(1.-abs(u))*hw,1.6-min(v-c0,c1-v)*nl),0.));if(ab>1.5)d=-9.;
 float in_=smoothstep(-.1,.25,d),fold=ga(d+.9,.8)*step(v,.93);
 H+=in_*.3+fold*.3-ga(d+.2,.5)*.3+in_*(ns(vec3(u*13.,1.,float(i)))-.5)*.06;
 float tipd=(c1-v)*nl;
 vec3 nc=vec3(1.3,1.12,1.04)*(1.-.12*ns(vec3(u*9.,v*2.,float(i)+3.)));nc=mix(nc,vec3(1.5,1.42,1.25),smoothstep(1.5,1.1,tipd)*smoothstep(-.1,.2,d));nc=mix(nc,vec3(1.42,1.3,1.22),smoothstep(.24,.12,v+u*u*.1)*.6);
 C=mix(C,nc*(.8+.25*n1),in_);
 // black under the edge and along the sides of the nail
 C*=1.-max(.15*ga(d+.2,.6),.45*ga(tipd+.3,.55)*smoothstep(1.,.75,abs(u))*step(ab,1.5));
 RGH=mix(.62+.1*n2,.32,in_);RGH-=.08*smoothstep(TP-14.,TP,a)*pm;PAD=0.;THR=0.;}
void glove(vec3 p,vec3 n,int pt){
 float bk=smoothstep(-.1,.35,n.x),pl=1.-bk,e=vD.x,hd=vD.y,n1=fb(p*.12),n2=fb(p*.42+5.),n3=ns(p*1.7);
 float side=smoothstep(.0,.3,n.x)-smoothstep(0.,-.3,n.x);
 H=0.;THR=0.;PAD=0.;C=vec3(1.);
 // cushions of the leather, and folds where the hand bends
 float ce=cell(p*vec3(.95,.95,.8)+n1*2.);H+=(smoothstep(0.,.32,ce)-.7)*.1+(n2-.5)*.5;
 float web=0.;
 for(int i=0;i<4;i++){vec3 l=fin(p,i);web=max(web,ga(l.z-4.,9.)*smoothstep(16.,9.,abs(l.y)));}
 float wr=ga(p.z+2.,15.),fo=max(web*.8*pl+wr*.8,ga(p.z+52.,22.)*pl*.6);
 float ln=sin(p.z*(1.25+.2*n1)+n1*9.+n2*5.+p.y*.12);H-=fo*.38*smoothstep(.35,1.,ln)*(.4+.9*n2);
 // lines of the hand, pressed into the palm
 float hl=pl*(ga(length(p.yz-vec2(35.,-22.))-43.-(n2-.5)*4.,.9)*smoothstep(8.,-8.,p.y-14.)*step(p.z,-4.)+ga(p.z+78.+p.y*.22-(n2-.5)*4.,.9)*.8);H-=hl*.6;
 // three pinched seams down the back
 for(int i=0;i<3;i++){vec2 k0=mix(KN[i].yz,KN[i+1].yz,.5)+vec2(0.,27.),k1=vec2(k0.x*.5-1.5,-34.);vec2 q=seg(p.yz,k0,k1);float on=bk*smoothstep(.2,.5,n.x);H+=on*(.5*ga(q.x,.85)-.32*ga(q.x-1.75,.6));float s=st(q.x-2.9,q.y+float(i),.42)*on;H+=s*.22;THR=max(THR,s);}
 // the pad over the knuckles: four cushions with a border sewn on
 float D=99.,rb=0.;
 for(int i=0;i<4;i++){vec2 q=p.yz-KN[i].yz-vec2(0.,8.5);float sk=i==3?.9:1.;float d=box(q,vec2(9.2*sk,13.),4.6);if(d<D){D=d;rb=max(ga(q.y+4.2,.7),ga(q.y-4.2,.7));}}
 if(n.x>.05&&pt!=9){float on=smoothstep(.05,.3,n.x),in_=smoothstep(.15,-1.9,D);H+=on*(in_*1.05-ga(D-.7,.55)*.45-rb*in_*.5);float s=st(D+2.9,p.z+p.y,.42)*on;PAD=smoothstep(.25,-.2,D)*on;H+=s*.2;THR=max(THR,s*.9);}
 // a second leather in the palm, sewn on
 vec2 pc=p.yz-vec2(-6.,-47.);float pd=box(pc,vec2(27.-.1*pc.y,33.),13.)+(n1-.5)*2.;float po=smoothstep(-.15,-.45,n.x);H+=po*(smoothstep(.2,-.6,pd)*.4-ga(pd-.6,.5)*.25);{float s=st(pd+2.2,atan(pc.y,pc.x)*30.,.42)*po;H+=s*.2;THR=max(THR,s);}
 float pat=po*smoothstep(.1,-.3,pd);H+=pat*(fb(p*3.)-.5)*.16;
 // where back and palm meet they are sewn together
 float ex=smoothstep(2.,6.,hd)*(1.-smoothstep(.45,.75,abs(n.x)));H+=(.45*ga(e,.8)-.3*ga(e-1.7,.55))*ex;{float s=st(e-2.9,p.z+(pt==9?p.y:0.),.42)*ex;H+=s*.2;THR=max(THR,s*.85);}
 // hems round the fingers
 int i=pt-5;if(pt<10){vec3 l=fin(p,i);float an=atan(l.y,l.x)*length(l.xy);H+=.4*smoothstep(5.2,4.4,hd)-.35*ga(hd-5.6,.5);float s=st(hd-3.,an,.42);H+=s*.2;THR=max(THR,s);C*=1.-.25*smoothstep(5.4,4.6,hd);}
 // where thumb and first finger meet a third piece of leather is sewn on: that is what one sees of the own hand all day
 vec3 wc=(p-vec3(-11.,40.,-58.))*vec3(1.,1.,.82);float wd=length(wc)-25.+(n1-.5)*3.;float we=smoothstep(1.5,4.5,hd);H+=we*(smoothstep(.3,-.8,wd)*.7-ga(wd-.7,.7)*.45);{float s=st(wd+2.7,atan(wc.z,wc.x)*24.,.5)*we;H+=s*.22;THR=max(THR,s);}
 float wp=we*smoothstep(.2,-.4,wd);H+=wp*(fb(p*2.4)-.5)*.16;
 // colour: dark in the folds, rubbed pale where it touches things
 float ru=smoothstep(.4,.75,fb(p*.055+11.)),hi=clamp(H*.9+.05,0.,1.);
 C*=.72+.56*n1;C*=1.-.2*smoothstep(.25,0.,ce);C=mix(C,C*vec3(1.75,1.62,1.45)+.12,clamp(ru*(.25+.75*hi)*.75+.5*hi*n2,0.,.9)*(1.-.6*pl));
 C=mix(C,vec3(2.1,1.9,1.62)*(.7+.5*n2),max(pat*.55,wp*.7));C=mix(C,vec3(2.6,2.3,1.9),(1.-smoothstep(.2,1.4,hd))*.5*step(float(pt),9.5)*n3);C*=1.-.55*max(hl,fo*.45*smoothstep(.35,1.,ln));C*=1.-.35*we*ga(wd-.8,.9);
 C*=mix(1.,.5,smoothstep(.55,.8,fb(p*.06+31.)));
 RGH=.7-.2*ru*hi+.12*max(pat,wp)+.08*(n3-.5);RGH=mix(RGH,.5+.2*n3,PAD);
 C=mix(C,vec3(3.6,3.2,2.5)*(.65+.45*n3),THR*.9);RGH=mix(RGH,.9,THR);}
void main(){vec3 p=vS*1000.,n=normalize(vN);
 if(vP<5)skin(p,vP);else if(vP<11)glove(p,n,vP);
 else{float n2=fb(p*.42+5.),n3=ns(p*1.7),ce=cell(p*.95);PAD=0.;THR=0.;
  if(vP==11){H=(smoothstep(0.,.32,ce)-.7)*.1+(n2-.5)*.6-.3*smoothstep(.3,1.,sin(p.z*1.1+n2*7.))*.8;C=vec3(.6+.6*n2);RGH=.75;}
  else{float a=atan(p.y,p.x+2.)*27.,z=p.z-8.5,x=abs(z);float we=sin((a+abs(fract(z/3.2)-.5)*3.2)*2.6);H=.12*we*step(x,8.)+(n2-.5)*.2-.4*ga(x-7.6,.45);THR=st(x-6.4,a,.4)*.8;H+=THR*.22;C=vec3(.8+.35*n2)*(1.-.22*smoothstep(0.,-1.,we));C=mix(C,vec3(1.7),THR*.7);RGH=.9;}}
 o0=vec4(H,PAD,RGH,1.);o1=vec4(C,1.);}`;
// ---------------------------------------------------------------- the sleeve
/** folds of the cloth, right arm. [where along the arm, where round it, how far it climbs, how far it goes round, half as wide, how high, how far it
 * bows]: millimetres and radians, 0 = back of the hand, 1.57 = thumb side, 3.14 = palm side. First the arm from wrist to elbow, then from the elbow up.
 * No two are alike: close together behind the cuff and in the bend of the elbow, nearly smooth in between with two long slanting ones */
const FOLDS = [
 [
  [67, 1.2, 7, 1.5, 5, 3.2, -6],
  [76, -1.9, -9, 1, 4.5, 2.4, 4],
  [81, 2.3, -14, 0.8, 5.5, 4.4, 5],
  [93, 0.2, 16, 0.9, 6, 3, -3],
  [99, -2.6, 10, 0.7, 5.5, 2.2, 6],
  [156, 1.3, 58, 0.95, 17, 3.4, -8],
  [212, -0.9, -46, 0.8, 19, 2.6, 10],
  [259, 2.6, 24, 0.75, 9, 3.4, -6],
  [277, 2, -12, 1.25, 7.5, 6, 4],
  [290, 2.9, 17, 0.7, 6, 3.4, 8],
  [304, 1.9, 5, 1.35, 8, 6.8, -7],
  [325, 2.5, -16, 0.9, 7, 4.2, 6],
  [339, 1.5, 12, 0.9, 8.5, 5.2, -5]
 ],
 [
  [24, 2.1, -9, 1.2, 8, 6, 5],
  [38, 2.7, 15, 0.8, 6.5, 3.6, -6],
  [60, 1.9, 8, 1, 9, 4.6, -4],
  [120, 1.2, -56, 0.9, 19, 3.4, 9],
  [198, -1.6, 50, 0.9, 21, 3, -8],
  [244, 2.4, -20, 0.8, 14, 2.6, 5]
 ]
];
const {exp, abs, cos, sin, PI, max, hypot} = Math,
 turnd = x => x - 2 * PI * Math.round(x / (2 * PI));
/** how high the cloth stands at a place, millimetres */
function foldAt(k, t, a) {
 let s = 0;
 for (const [t0, a0, up, len, w, h, bow] of FOLDS[k]) {
  const q = turnd(a - a0),
   x = (t - t0 - up * q - bow * q * q) / w,
   // steep on one side, sloping on the other, and not as high everywhere
   d = x * (x > 0 ? 1.45 : 0.8);
  s += h * (1 + 0.35 * sin(q * 2.6 + t0)) * exp(-(abs(q / len) ** 3)) * (exp(-d * d) - 0.32 * exp(-(((abs(d) - 1.6) / 0.6) ** 2)));
 }
 return s;
}
/** places in the picture of the sleeve: millimetres along it, and which part of its width belongs to the arm below the elbow */
const LONG = 384,
 PARTV = 0.6;
const cloth = N => `precision highp float;
in vec2 u;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
${FOLDS.map((F, k) => `const vec4 A${k}[${F.length}]=vec4[](${F.map(q => `vec4(${q.slice(0, 4).map(f).join()})`).join()});const vec3 B${k}[${F.length}]=vec3[](${F.map(q => `vec3(${q.slice(4).map(f).join()})`).join()});`).join('\n')}
${NOISE}
float wr(float x){return x-6.28318*floor(x/6.28318+.5);}
float fo(vec4 a,vec3 b,float t,float p,float n){float q=wr(p-a.y),d=(t-a.x-a.z*q-b.z*q*q+(n-.5)*5.)/b.x;d*=d>0.?1.45:.8;return b.y*(1.+.35*sin(q*2.6+a.x))*exp(-pow(abs(q/a.w),3.))*(exp(-d*d)-.32*exp(-sq((abs(d)-1.6)/.6)));}
void main(){float t=u.x*${f(LONG)};bool lo=u.y<${f(PARTV)};float ph=wr((lo?(u.y-.004)/${f(PARTV - 0.008)}:(u.y-${f(PARTV + 0.004)})/${f(1 - PARTV - 0.008)})*6.28318-1.5708);
 vec3 p=vec3(cos(ph)*45.,sin(ph)*45.,t+(lo?0.:500.));float ar=ph*45.,n1=fb(p*.045),n2=fb(p*.17+5.),n3=ns(p*.9),n4=ns(p*2.3+9.);
 float F=0.;if(lo){for(int i=0;i<${FOLDS[0].length};i++)F+=fo(A0[i],B0[i],t,ph,n2);}else for(int i=0;i<${FOLDS[1].length};i++)F+=fo(A1[i],B1[i],t,ph,n2);
 float cuff=lo?smoothstep(62.,60.,t):0.;F*=1.-cuff;
 float H=F,PAD=0.,THR=0.,RGH=.9;vec3 C=vec3(1.);
 // creases that stayed from yesterday: thin ridges without any order, in some places many, in others none
 float r1=1.-abs(ns(p*vec3(.05,.05,.1)+n1*3.)*2.-1.),r2=1.-abs(ns(p*vec3(.12,.09,.15)+n1*2.+60.)*2.-1.),cz=smoothstep(.36,.62,fb(p*.024+40.)),cr=(r1*r1*r1*r1*1.1+r2*r2*r2*r2*.5)*cz;
 H+=(1.-cuff)*(cr+(n2-.5)*1.1);H+=cuff*(n2-.5)*.7;
 // the weave: slanting ribs
 float tw=sin((t*.8+ar)*3.7);H+=tw*.075+(n4-.5)*.14;
 C*=(.74+.5*n1)*(1.+.07*tw)*(.86+.28*n4);
 float hi=smoothstep(.8,4.2,F),de=smoothstep(.1,-1.3,F);
 C*=1.-.5*de;C=mix(C,C*vec3(1.62,1.56,1.46)+.05,max(hi,smoothstep(.45,1.2,cr)*.6*(1.-cuff))*(.35+.5*n3)*.75);
 // two rows of stitches along the arm where the cloth is sewn together, and the welt between them
 for(int k=0;k<2;k++){float x=(wr(ph-(k==0?2.55:-1.2)))*45.;H+=.7*ga(x,1.6)-.5*ga(abs(x)-3.1,.6);float s=max(st(x-4.6,t,.5),st(x+4.6,t+2.,.5))*(1.-cuff);H+=s*.2;THR=max(THR,s);C*=1.-.3*ga(abs(x)-3.1,.8);C=mix(C,C*1.35,ga(x,1.2)*.6*n3);}
 if(lo){
  // the turned-up end: hems, a tab with a button
  float s=max(st(t-25.5,ar,.5),st(t-55.,ar,.5));H+=s*.22;THR=max(THR,s);H-=.5*ga(t-28.6,.6)+.5*ga(t-52.,.6);C*=mix(1.,.84,cuff);C=mix(C,C*1.7+.05,(ga(t-20.5,1.6)*.8+ga(t-60.,1.3)*.5)*(.3+.9*n3));
  vec2 q=vec2(t-40.,wr(ph-1.75)*42.);float tb=box(q,vec2(8.5,25.),4.);float in_=smoothstep(.3,-.5,tb);H+=in_*1.3-ga(tb-.6,.7)*.5;s=st(tb+2.4,abs(q.x)>5.5?q.y:q.x+1.1,.5);H+=s*.22;THR=max(THR,s);C*=1.-.4*ga(tb-.7,.8);C=mix(C,C*1.45+.03,ga(tb+.4,.7)*n3);
  vec2 b=q-vec2(0.,15.5);float r=length(b),bt=smoothstep(6.1,5.7,r);float ho=smoothstep(1.05,.75,length(abs(b)-1.45));H+=bt*(1.1+.5*ga(r-4.9,.8)-ho*1.2)-ga(r-6.5,.6)*.5;C=mix(C,vec3(.0),bt);PAD=max(PAD,0.);C=mix(C*(1.-.5*ga(r-6.6,.8)),vec3(.55+.35*n3)*(1.-.85*ho)*(1.+.6*ga(r-4.9,.6)),bt);RGH=mix(RGH,.38,bt);THR*=1.-bt;PAD=bt;
  // an old tear, mended with another piece of cloth
  float c=cos(.22),z=sin(.22);q=mat2(c,z,-z,c)*vec2(t-176.,wr(ph-1.85)*45.);tb=box(q,vec2(27.,20.),2.5)+(n2-.5)*2.;in_=smoothstep(.2,-.3,tb);H+=in_*.9-ga(tb-.6,.7)*.4;float sx=abs(q.x)-27.>abs(q.y)-20.?q.y:q.x;float bs=smoothstep(.75,.45,abs(fract(sx/6.)-.5)*6.)*smoothstep(3.4,2.9,abs(tb+.4));H+=bs*.35;C=mix(C,vec3(.42,.45,.5)*(.7+.6*n4)*(1.+.16*sin(q.x*3.4)*sin(q.y*3.4)),in_*.92);C*=1.-.4*ga(tb-.7,.9);THR=max(THR,bs);
  // leather on the elbow
  q=vec2(t-306.,wr(ph+.75)*48.);tb=length(q/vec2(46.,40.))*42.-42.;in_=smoothstep(.3,-.5,tb);H+=in_*(1.+(smoothstep(0.,.32,cell(p*.9))-.7)*.14)-ga(tb-.6,.7)*.5;s=st(tb+3.,atan(q.y,q.x)*40.,.5);H+=s*.2;THR=max(THR,s);PAD=max(PAD,in_);C=mix(C,vec3((.7+.6*n1)*(.8+.4*n3)),in_);RGH=mix(RGH,.6+.15*n3,in_);
 }
 // dirt: at the end of the sleeve, below, and in spots
 float di=smoothstep(.42,.78,n1*.75+n2*.4)*.6+(lo?smoothstep(75.,20.,t)*.45*n2:0.)+smoothstep(.2,-.9,sin(ph))*.3*n2;C*=mix(vec3(1.),vec3(.5,.42,.34),clamp(di,0.,.85)*(1.-THR*.5));
 C=mix(C,vec3(2.4,2.2,1.85)*(.55+.6*n3),THR*.75*(1.-PAD*.4));
 o0=vec4(H,PAD,RGH,1.);o1=vec4(C,1.);}`;
// ---------------------------------------------------------------- from heights to slopes, dirt into what lies deep, and a border round every piece so that nothing of the empty space shines in from afar
const finish = N => `precision highp float;in vec2 u;uniform sampler2D A,B;uniform vec2 k;uniform int W;out vec4 o0;
ivec2 at(ivec2 q){if(texelFetch(A,q,0).a>.5)return q;float m=99.;ivec2 b=q;for(int y=-4;y<5;y++)for(int x=-4;x<5;x++){ivec2 o=q+ivec2(x,y);if(o.x<0||o.y<0||o.x>=${N}||o.y>=${N})continue;float d=float(x*x+y*y);if(d<m&&texelFetch(A,o,0).a>.5){m=d;b=o;}}return b;}
float h(ivec2 q,float c){q=clamp(q,ivec2(0),ivec2(${N - 1}));vec4 t=texelFetch(A,q,0);return t.a>.5?t.r:c;}
void main(){ivec2 q=at(ivec2(gl_FragCoord.xy));vec4 a=texelFetch(A,q,0),b=texelFetch(B,q,0);float c=a.r;
// nothing there: neither dark nor light, for the small copies of the picture
if(a.a<.5){o0=W==0?vec4(.5,.5,0.,.7):vec4(vec3(.48),1.);return;}
float m=0.,w=0.;for(int y=-3;y<4;y++)for(int x=-3;x<4;x++){float v=exp(-float(x*x+y*y)*.16);m+=h(q+ivec2(x,y)*2,c)*v;w+=v;}m/=w;float cv=clamp((c-m)*1.6,-1.,1.);
if(W==0){vec2 g=vec2(h(q+ivec2(1,0),c)-h(q-ivec2(1,0),c),h(q+ivec2(0,1),c)-h(q-ivec2(0,1),c))*.5*k;o0=vec4(clamp(g*.5+.5,0.,1.),a.g,clamp(a.b+.1*max(-cv,0.),.05,1.));}
else{vec3 co=b.rgb*(1.+.35*max(cv,0.)-.62*max(-cv,0.)*vec3(1.,1.05,1.12));o0=vec4(sqrt(clamp(co*.25,0.,1.)),1.-.55*max(-cv,0.));}}`;
/** four pictures in one stack: hand and sleeve, of each first the slopes, the second leather and the roughness, then the colour (square root of a quarter of it) */
export function paintHands(ren, N = 1024) {
 const D = HD,
  g = new V.BufferGeometry(),
  at = (k, a, n) => {
   const o = new Float32Array(D.i.length * n);
   D.i.forEach((v, j) => {
    for (let c = 0; c < n; c++) o[j * n + c] = a[v * n + c];
   });
   g.setAttribute(k, new V.BufferAttribute(o, n));
  };
 at('uv', D.uv, 2);
 at('s', D.s, 3);
 at('sn', D.sn, 3);
 at('ed', D.ed, 2);
 const pt = new Float32Array(D.i.length);
 D.part.forEach((v, t) => pt.fill(v, t * 3, t * 3 + 3));
 g.setAttribute('pt', new V.BufferAttribute(pt, 1));
 g.setAttribute('position', new V.BufferAttribute(new Float32Array(D.i.length * 3), 3));
 const a = new V.WebGLRenderTarget(N, N, {count: 2, type: V.HalfFloatType, depthBuffer: false, minFilter: V.NearestFilter, magFilter: V.NearestFilter}),
  out = new V.WebGLArrayRenderTarget(N, N, 4, {depthBuffer: false, minFilter: V.LinearMipmapLinearFilter, magFilter: V.LinearFilter, generateMipmaps: false}),
  FV = 'in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
  mat = (vertexShader, fragmentShader, uniforms = {}) =>
   new V.RawShaderMaterial({glslVersion: V.GLSL3, side: V.DoubleSide, depthTest: false, depthWrite: false, vertexShader, fragmentShader, uniforms}),
  m0 = mat(
   'in vec2 uv,ed;in vec3 s,sn;in float pt;out vec3 vS,vN;out vec2 vD;flat out int vP;void main(){vS=s;vN=sn;vD=ed*1000.;vP=int(pt+.5);gl_Position=vec4(uv*2.-1.,0.,1.);}',
   paint(D)
  ),
  m1 = mat(FV, cloth(N)),
  m2 = mat(FV, finish(N), {A: {value: a.textures[0]}, B: {value: a.textures[1]}, k: {value: new V.Vector2()}, W: {value: 0}}),
  hand = new V.Mesh(g, m0),
  quad = new V.Mesh(new V.PlaneGeometry(2, 2), m1),
  cam = new V.Camera(),
  was = ren.getRenderTarget(),
  cc = ren.getClearColor(new V.Color()),
  ca = ren.getClearAlpha();
 out.texture.format = V.RGBAFormat;
 out.texture.anisotropy = 4;
 hand.frustumCulled = quad.frustumCulled = false;
 ren.setClearColor(0, 0);
 [hand, quad].forEach((m, i) => {
  ren.setRenderTarget(a);
  ren.clear();
  ren.render(m, cam);
  quad.material = m2;
  m2.uniforms.k.value.set(i ? N / LONG : D.k * N, i ? (N * PARTV) / (2 * PI * 45) : D.k * N);
  for (const w of [0, 1]) {
   m2.uniforms.W.value = w;
   ren.setRenderTarget(out, i * 2 + w);
   ren.render(quad, cam);
  }
  quad.material = m1;
 });
 const gl = ren.getContext();
 ren.state.bindTexture(gl.TEXTURE_2D_ARRAY, ren.properties.get(out.texture).__webglTexture);
 gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
 ren.state.unbindTexture();
 ren.setRenderTarget(was);
 ren.setClearColor(cc, ca);
 for (const x of [a, g, m0, m1, m2, quad.geometry]) x.dispose();
 return out;
}
/** for the shader of whatever wears the hand: slopes in the picture turned into a normal */
export const HANDGL = `uniform highp sampler2DArray tH;vec3 handN(vec3 n,vec2 g,vec2 a,vec2 b,vec3 q0,vec3 q1){vec3 p1=cross(q1,n),p0=cross(n,q0),T=p1*a.x+p0*b.x,B=p1*a.y+p0*b.y;float x=dot(T,T),y=dot(B,B);if(min(x,y)<=0.)return n;return normalize(n-T*inversesqrt(x)*g.x-B*inversesqrt(y)*g.y);}`;
// ---------------------------------------------------------------- the shape of the sleeve
/** half as wide as the arm there, millimetres: how far along, across, from thumb side to little finger side */
const R0 = [
  [60, 37, 40],
  [68, 42, 45],
  [92, 44.5, 47.5],
  [130, 44, 47],
  [180, 45.5, 48],
  [240, 48.5, 50],
  [300, 51.5, 52],
  [360, 52, 52]
 ],
 R1 = [
  [0, 52, 52],
  [60, 53, 53],
  [140, 56, 57],
  [220, 60, 61],
  [300, 63, 64]
 ];
const wide = (R, t) => {
 let i = 0;
 while (i < R.length - 2 && t > R[i + 1][0]) i++;
 const [a, b] = [R[i], R[i + 1]];
 let k = Math.min(1, max(0, (t - a[0]) / (b[0] - a[0])));
 k = k * k * (3 - 2 * k);
 return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
/** rows [how far along, how much wider than the arm, 1 = folds, 0 to 1 = place in the picture instead of how far along] closed to a tube. up: the arm above the elbow */
export function sleeve(up) {
 const o = {p: [], n: [], uv: [], i: []},
  NA = 36,
  k = up ? 1 : 0,
  R = up ? R1 : R0,
  end = up ? 285 : 354,
  row = [];
 // the turned-up end with a real thickness, open towards the hand
 if (!up) {
  row.push(
   [46, -6.5, 0, 21],
   [23, -5, 0, 21],
   [20.2, -3, 0, 20.4],
   [19.6, -0.6, 0, 19.8],
   [20.6, 1.6, 0, 20.6],
   [23, 2.6, 0, 23],
   [40, 3.6, 0, 40],
   [57, 3.6, 0, 57],
   [60, 2.6, 0, 60],
   [61, 0.4, 0, 61],
   [61.2, -1.5, 0, 61.2]
  );
  for (let t = 64; t < end; t += 6.6) row.push([t, 0, 1, t]);
 } else {
  // round at the elbow
  for (const a of [1.45, 1.1, 0.75, 0.38]) row.push([-52 * sin(a), 52 * (cos(a) - 1), 0.6, 2]);
  for (let t = 0; t < end; t += 9) row.push([t, 0, 1, t]);
 }
 const ax = up ? new V.Vector3(0, 0, 1) : new V.Vector3(SLEEVE[0] - WRIST[0], SLEEVE[1] - WRIST[1], SLEEVE[2] - WRIST[2]).normalize(),
  ey = new V.Vector3(0, 1, 0).addScaledVector(ax, -ax.y).normalize(),
  ex = new V.Vector3().crossVectors(ey, ax),
  c = up ? new V.Vector3() : new V.Vector3(...WRIST),
  v = new V.Vector3(),
  last = up ? null : end;
 if (last) for (const a of [0, 0.45, 0.9, 1.35, 1.56]) row.push([last + 52 * sin(a), 52 * (cos(a) - 1), 0.8 * (1 - a / 1.6), last + 20 * a]);
 const base = [];
 row.forEach(([t, w, fold, pic]) => {
  const [a, b] = wide(R, max(up ? 0 : 60, t));
  for (let j = 0; j <= NA; j++) {
   const q = (j / NA - 0.25) * 2 * PI,
    h = fold ? foldAt(k, pic, q) * fold : 0,
    put = (h, l) => {
     v.copy(c)
      .addScaledVector(ax, t / 1000)
      .addScaledVector(ex, (cos(q) * max(0.5, a + w + h)) / 1000)
      .addScaledVector(ey, (sin(q) * max(0.5, b + w + h)) / 1000);
     l.push(v.x, v.y, v.z);
    };
   put(h, o.p);
   put(0, base);
   o.uv.push(pic / LONG, up ? PARTV + 0.004 + (j / NA) * (1 - PARTV - 0.008) : 0.004 + (j / NA) * (PARTV - 0.008));
  }
 });
 const n = row.length;
 for (let r = 0; r < n - 1; r++)
  for (let j = 0; j < NA; j++) {
   const a = r * (NA + 1) + j,
    b = a + NA + 1;
   o.i.push(a, a + 1, b, b, a + 1, b + 1);
  }
 // the light falls on the arm without its folds: those are in the picture
 const g = new V.BufferGeometry();
 g.setAttribute('position', new V.Float32BufferAttribute(base, 3));
 g.setIndex(o.i);
 g.computeVertexNormals();
 o.n = [...g.attributes.normal.array];
 // closed all round
 for (let r = 0; r < n; r++) {
  const a = r * (NA + 1) * 3,
   b = a + NA * 3;
  const x = o.n[a] + o.n[b],
   y = o.n[a + 1] + o.n[b + 1],
   z = o.n[a + 2] + o.n[b + 2],
   l = hypot(x, y, z) || 1;
  for (const s of [a, b]) ((o.n[s] = x / l), (o.n[s + 1] = y / l), (o.n[s + 2] = z / l));
 }
 return o;
}
/** more triangles for the own view: every edge gets a middle that lies where the two ends say the surface goes (round, not flat) */
export function finer(D) {
 const o = {...D, p: [...D.p], n: [...D.n], s: [...D.s], uv: [...D.uv], w: [...D.w], b: [...D.b], mat: [...D.mat], i: [], part: []},
  mid = new Map(),
  A = new V.Vector3(),
  B = new V.Vector3(),
  M = new V.Vector3(),
  P = new V.Vector3(),
  n = new V.Vector3(),
  m = new V.Vector3();
 const half = (a, b) => {
  const k = a < b ? a * 1e5 + b : b * 1e5 + a;
  if (mid.has(k)) return mid.get(k);
  const id = o.p.length / 3;
  mid.set(k, id);
  A.fromArray(o.p, a * 3);
  B.fromArray(o.p, b * 3);
  M.addVectors(A, B).multiplyScalar(0.5);
  P.copy(M).multiplyScalar(0.25);
  for (const [q, i] of [
   [A, a],
   [B, b]
  ]) {
   n.fromArray(o.n, i * 3);
   m.subVectors(M, q);
   P.addScaledVector(M, 0.375).addScaledVector(n, -0.375 * m.dot(n));
  }
  o.p.push(P.x, P.y, P.z);
  n.fromArray(o.n, a * 3)
   .add(m.fromArray(o.n, b * 3))
   .normalize();
  o.n.push(n.x, n.y, n.z);
  for (let c = 0; c < 3; c++) o.s.push((o.s[a * 3 + c] + o.s[b * 3 + c]) / 2);
  for (let c = 0; c < 2; c++) o.uv.push((o.uv[a * 2 + c] + o.uv[b * 2 + c]) / 2);
  o.mat.push(o.mat[a]);
  const w = new Map();
  for (const i of [a, b]) for (let c = 0; c < 4; c++) w.set(o.b[i * 4 + c], (w.get(o.b[i * 4 + c]) || 0) + o.w[i * 4 + c] / 2);
  const q = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4);
  while (q.length < 4) q.push([0, 0]);
  const s = q.reduce((x, y) => x + y[1], 0);
  o.w.push(...q.map(x => x[1] / s));
  o.b.push(...q.map(x => x[0]));
  return id;
 };
 for (let t = 0; t < D.i.length; t += 3) {
  const [a, b, c] = [D.i[t], D.i[t + 1], D.i[t + 2]],
   ab = half(a, b),
   bc = half(b, c),
   ca = half(c, a);
  o.i.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  for (let k = 0; k < 4; k++) o.part.push(D.part[t / 3]);
 }
 return o;
}
