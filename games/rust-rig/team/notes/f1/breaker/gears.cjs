// Gears, hills, ice, head springs, aim. GAME=.. NB=1 node gears.cjs
const {page,L}=require('./h.cjs');
const T0=Date.now();
L.run(async b=>{
 const p=await page(b,160,100,5);
 console.log('loaded',((Date.now()-T0)/1000).toFixed(0)+'s');
 const part=async(name,f)=>{if(Date.now()-T0>82000){console.log('no time for',name);return;}
  try{const r=await p.evaluate(f);console.log(name+' '+JSON.stringify(r).replace(/"/g,''));}catch(e){console.log(name+' ERR '+e.message.slice(0,300));}};
 await p.evaluate(()=>{
  const {P,G,TR,CARS}=rig;
  window.q=rig.none();
  window.st_=(o={})=>{ // one step, dt can be asked for
   const dt=o.dt||1/60;H.quiet();const a=P[0];Object.assign(a,{safe:3,hp:100});G.mode='play';TR.fuel=100;TR.fire=0;
   if(!o.keepParts)for(const n in TR.parts)TR.parts[n]=100;
   rig.near(TR.p.z-45,TR.p.z+45,w=>(w.off=true));
   H.ms+=1000*dt;rig.pose(H.ms,dt);rig.tick(dt,[q,o.q1||rig.none(),rig.none(),rig.none()]);};
  window.put=(s,x,yaw=0,sp=0)=>{Object.assign(q,rig.none());TR.ghost=null;const a=P[0];a.mode='seat';a.seat=0;a.car=null;
   rig.resetTruck(s,{keep:true,at:{x:x??rig.roadX(s),z:-s,yaw}});TR.on=true;TR.asleep=false;for(let i=0;i<20;i++){q.hand=!sp;st_();}q.hand=false;
   if(sp){TR.v.set(-Math.sin(yaw)*sp,0,-Math.cos(yaw)*sp);for(const w of TR.wh)w.sp=sp;}};
  window.kmh=()=>Math.hypot(TR.v.x,TR.v.z)*3.6;
  window.str=x=>{q.mx=H.clamp(-H.wrap(Math.atan2(-(x-TR.p.x),25)-TR.yaw)*2.6,-1,1);};
  window.slip=()=>{if(kmh()<4)return 0;const f=TR.p.clone().set(0,0,-1).applyQuaternion(TR.q);return Math.abs(H.deg(H.wrap(Math.atan2(TR.v.x,-TR.v.z)-Math.atan2(f.x,-f.z))));};
 });
 await part('steady speed (pedal as needed): km/h, gear, revs, changes in 12 s',()=>{
  H.start(1,3);const r={};
  for(const v of [10,20,30,40,50]){put(1080,0);let n=0,g=0,rp=0,k=0,gs=new Set(),fuel=0;
   for(let i=0;i<60*22;i++){str(0);q.gas=H.clamp((v-kmh())*0.12+0.12,0,1);st_();if(-rig.TR.p.z>1480)rig.TR.p.z+=380;
    if(i>600){if(rig.TR.gear!==g&&g)n++;g=rig.TR.gear;gs.add(g);rp+=rig.TR.rpm;k++;}}
   r[v]=kmh().toFixed(0)+' gear '+[...gs].join('/')+' revs '+(rp/k).toFixed(2)+' changes '+n;}
  return r;});
 await part('steady with a held pedal: gas -> km/h gear revs changes',()=>{
  const r={};for(const g_ of [0.15,0.25,0.35,0.5]){put(1080,0);let n=0,g=0;const gs=[];
   for(let i=0;i<60*25;i++){str(0);q.gas=g_;st_();if(-rig.TR.p.z>1480)rig.TR.p.z+=380;if(i>600&&rig.TR.gear!==g){if(g)n++;}g=rig.TR.gear;}
   r[g_]=kmh().toFixed(0)+' gear '+g+' revs '+rig.TR.rpm.toFixed(2)+' changes '+n;}return r;});
 await part('forward and back 8 times: metres each way, slowest answer',()=>{
  put(1200,0);const r=[];let worst=0;for(let k=0;k<8;k++){const z=rig.TR.p.z,s=k%2?-1:1;let w=0,ans=0;q.mx=0;q.gas=s;for(let i=0;i<150;i++){st_();w+=1/60;const f=-(rig.TR.v.z)*s;if(!ans&&f>0.5)ans=w;}worst=Math.max(worst,ans||9);r.push(((z-rig.TR.p.z)).toFixed(1));}
  return {metres:r.join(' '),worstAnswer:+worst.toFixed(2)};});
 await part('held still at full gas 8 s: changes, gear, revs',()=>{
  put(1200,0);let n=0,g=1,nan=0;q.gas=1;for(let i=0;i<480;i++){st_();rig.TR.v.set(0,0,0);if(rig.TR.gear!==g){n++;g=rig.TR.gear;}if(!Number.isFinite(rig.TR.rpm))nan++;}return {n,g,rpm:+rig.TR.rpm.toFixed(2),nan};});
 await part('steepest pieces of road, from standing, full gas: seconds for 25 m',()=>{
  const r={};for(const [st,a,b_] of [[0,20,400],[1,420,660],[2,680,1000],[3,1030,1600]]){
   H.start(1,st);let best=[0,a];for(let s=a;s<b_;s+=4){const u=(rig.ground(rig.roadX(s+18),-s-18)-rig.ground(rig.roadX(s),-s))/18;if(u>best[0])best=[u,s];}
   for(const [nm,pr] of [['whole',100],['engine 10',10]]){
    put(best[1],undefined,Math.atan2(-(rig.roadX(best[1]+6)-rig.roadX(best[1]-6)),12));let t=0;const s0=-rig.TR.p.z;let ch=0,g=1;
    while(t<25&&-rig.TR.p.z<s0+25){rig.TR.parts.engine=pr;const s=-rig.TR.p.z;const x=rig.roadX(s+12);q.mx=H.clamp(-H.wrap(Math.atan2(-(x-rig.TR.p.x),12)-rig.TR.yaw)*2.2,-1,1);q.gas=1;rig.TR.on=true;st_({keepParts:true});t+=1/60;if(rig.TR.gear!==g){ch++;g=rig.TR.gear;}}
    r['area '+st+' '+nm]=(best[0]*100).toFixed(0)+'% '+t.toFixed(1)+'s ch '+ch;}
   for(const n in rig.TR.parts)rig.TR.parts[n]=100;}
  return r;});
 await part('snow road at 50, stick a third, foot off / handbrake: most slip in 3 s',()=>{
  H.start(1,2);const r={};let S=[];for(let s=690;s<980;s+=10){const u=Math.abs(rig.ground(rig.roadX(s+30),-s-30)-rig.ground(rig.roadX(s),-s))/30;S.push([u,s]);}S.sort((a,b)=>a[0]-b[0]);
  for(const how of ['off','hand','offfull','back']){let m=0,l=[];for(const [,s] of S.slice(0,6)){put(s,undefined,Math.atan2(-(rig.roadX(s+6)-rig.roadX(s-6)),12),50/3.6);let a=0;
    for(let i=0;i<180;i++){q.mx=how==='offfull'?1:0.33;q.gas=how==='back'?-1:0;q.hand=how==='hand';st_();a=Math.max(a,slip());}l.push(Math.round(a));}r[how]=l.join(' ');}return r;});
 await part('head at 12 pictures a second: most cm off the seat, bad numbers',()=>{
  H.start(1,3);put(1080,0);const {TR,P}=rig;let nan=0,mx=0;const v=TR.p.clone();const e=()=>{v.copy(P[0].cam.position).sub(TR.p).applyQuaternion(TR.q.clone().conjugate());return v.clone();};
  st_({dt:.05});const e0=e();for(let i=0;i<300;i++){str(0);q.gas=i%60<40?1:-1;st_({dt:.05});const d=P[0].sk;if(!Number.isFinite(d.x+d.y+d.z+P[0].cam.quaternion.x))nan++;mx=Math.max(mx,Math.abs(d.z),Math.abs(d.x),Math.abs(d.y));}
  // put somewhere else in full drive, turned over, new trip
  TR.v.set(0,0,-20);st_();rig.resetTruck(1300,{keep:true,at:{x:0,z:-1300,yaw:2}});let j=0;for(let i=0;i<30;i++){st_();j=Math.max(j,Math.abs(P[0].sk.x),Math.abs(P[0].sk.y),Math.abs(P[0].sk.z));if(!Number.isFinite(P[0].cam.position.x))nan++;}
  TR.q.set(0,0,1,0);TR.p.y+=1.5;TR.w.set(3,1,6);let o=0;for(let i=0;i<120;i++){st_();o=Math.max(o,Math.abs(P[0].sk.x),Math.abs(P[0].sk.y));if(!Number.isFinite(P[0].cam.position.x+P[0].cam.quaternion.x))nan++;}
  H.start(1,0);for(let i=0;i<10;i++)st_();if(!Number.isFinite(P[0].cam.position.x))nan++;
  return {sprung:+mx.toFixed(3),putElsewhere:+j.toFixed(3),turnedOver:+o.toFixed(3),nan};});
 await part('aim of the back seat while pulling away: most degrees up/down, most in 0.1 s',()=>{
  H.start(1,3);put(1080,0);const {TR,P}=rig,a=P[0],r={};
  for(const seat of [1,2,3]){if(!rig.SEATS[seat])continue;put(1080,0);a.seat=seat;a.look=0;a.lookP=0;const ang=()=>{const f=TR.p.clone();a.cam.getWorldDirection(f);f.applyQuaternion(TR.q.clone().conjugate());return H.deg(Math.asin(f.y));};
   for(let i=0;i<30;i++)st_();const b0=ang(),l=[];TR.on=true;
   // somebody else drives
   for(let i=0;i<360;i++){TR.gas=1;TR.v.z-=0;const d=P[1];st_({});l.push(ang()-b0);}
   let m=0,j=0;for(let i=0;i<l.length;i++){m=Math.max(m,Math.abs(l[i]));if(i>5)j=Math.max(j,Math.abs(l[i]-l[i-6]));}r['seat '+seat]=m.toFixed(2)+' / '+j.toFixed(2)+' at '+kmh().toFixed(0);}
  return r;});
});
