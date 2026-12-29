// Mud with rocking, ice, handbrake in bends, winch-free pull, cost of a turn. GAME=.. NB=1 node more.cjs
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
  window.st_=(o={})=>{const dt=o.dt||1/60;H.quiet();const a=P[0];Object.assign(a,{safe:3,hp:100});G.mode='play';TR.fuel=100;TR.fire=0;
   for(const n in TR.parts)TR.parts[n]=100;
   rig.near(TR.p.z-45,TR.p.z+45,w=>(w.off=true));
   H.ms+=1000*dt;rig.pose(H.ms,dt);rig.tick(dt,[q,rig.none(),rig.none(),rig.none()]);};
  window.put=(s,x,yaw=0,sp=0)=>{Object.assign(q,rig.none());TR.ghost=null;const a=P[0];a.mode='seat';a.seat=0;a.car=null;
   rig.resetTruck(s,{keep:true,at:{x:x??rig.roadX(s),z:-s,yaw}});TR.on=true;TR.asleep=false;for(let i=0;i<20;i++){q.hand=!sp;st_();}q.hand=false;
   TR.asleep=false;if(sp){TR.v.set(-Math.sin(yaw)*sp,0,-Math.cos(yaw)*sp);for(const w of TR.wh)w.sp=sp;}};
  window.kmh=()=>Math.hypot(TR.v.x,TR.v.z)*3.6;
  window.ry=s=>Math.atan2(-(rig.roadX(s+6)-rig.roadX(s-6)),12);
  window.slip=()=>{if(kmh()<4)return 0;const f=TR.p.clone().set(0,0,-1).applyQuaternion(TR.q);return Math.abs(H.deg(H.wrap(Math.atan2(TR.v.x,-TR.v.z)-Math.atan2(f.x,-f.z))));};
 });
 // where the ground says mud / ice
 const where=await p.evaluate(()=>{H.start(1,1);const out={mud:[],ice:[]};for(const kind of ['mud','ice']){let on=null;for(let s=300;s<1010;s+=2){TR=rig.TR;const m=rig.World.surf?rig.World.surf(rig.roadX(s),-s):null;const is=m&&m.s===kind||m&&m.n===kind||m&&m.k===kind||m&&Object.values(m).includes(kind);if(is&&on===null)on=s;if(!is&&on!==null){out[kind].push([on,s]);on=null;}}}return out;});
 console.log('where',JSON.stringify(where));
 await p.evaluate(w=>{window.WH_=w;},where);
 await part('mud: pedal down from standing in the middle, 12 s: metres, then rocking 20 s',()=>{const r={};for(const [a,b] of WH_.mud.slice(0,3)){const s=(a+b)/2;H.start(1,1);put(s,undefined,ry(s));const s0=-rig.TR.p.z;q.gas=1;for(let i=0;i<720;i++)st_();const m1=-rig.TR.p.z-s0;let t=0,out=0;for(let i=0;i<1200&&!out;i++){q.gas=Math.floor(i/50)%2?-1:1;if(i>600)q.gas=1;st_();t+=1/60;if(-rig.TR.p.z>b+4)out=t;}r[a+'-'+b]=m1.toFixed(1)+' m, muddy '+rig.TR.mudded.toFixed(2)+', out after '+(out?out.toFixed(1)+' s':'not in 20 s, '+(-rig.TR.p.z-s0).toFixed(1)+' m');}return r;});
 await part('ice at 45, 4 tries each: most slip in 3 s, straight again after',()=>{const r={};const c=WH_.ice[0];if(!c)return 'no ice';H.start(1,2);
  for(const [n,mx,gas,hand] of [['foot off, a third',.33,0,0],['foot off, full stick',1,0,0],['handbrake, a third',.33,0,1],['pedal down, a third',.33,1,0],['straight, foot off',0,0,0]]){const l=[];for(const s of [c[0]+2,c[0]+6,c[0]+10,c[0]+14]){put(s,undefined,ry(s),45/3.6);let m=0;for(let i=0;i<180;i++){q.mx=i<60?mx:0;q.gas=gas;q.hand=!!hand;st_();m=Math.max(m,slip());}l.push(Math.round(m)+'/'+Math.round(slip()));}r[n]=l.join(' ');}return r;});
 await part('tarmac at 60: full stick, foot off / handbrake 1 s: most slip',()=>{const r={};H.start(1,3);for(const v of [40,60,70])for(const h of [0,1]){put(1100,0,0,v/3.6);let m=0;for(let i=0;i<180;i++){q.mx=i<70?1:0;q.gas=0;q.hand=!!h&&i<60;st_();m=Math.max(m,slip());}r[v+(h?' hand':' off')]=Math.round(m)+' left '+kmh().toFixed(0);}return r;});
 await part('snow road at 50: most slip / still there after 3 s',()=>{const r={};H.start(1,2);for(const [n,mx,gas,hand] of [['off, a third',.33,0,0],['off, full stick',1,0,0],['hand, a third',.33,0,1]]){const l=[];for(const s of [690,720,800,830,860]){put(s,undefined,ry(s),50/3.6);let m=0;for(let i=0;i<180;i++){q.mx=i<60?mx:0;q.gas=gas;q.hand=!!hand;st_();m=Math.max(m,slip());}l.push(Math.round(m)+'/'+Math.round(slip()));}r[n]=l.join(' ');}return r;});
 await part('broken engine (10 %), 25 m from standing on the flat, 14 tries: seconds / changes',()=>{const l=[],c=[];H.start(1,3);for(let k=0;k<14;k++){put(1080+k*8,0);let t=0,g=1,ch=0;const s0=-rig.TR.p.z;q.gas=1;while(t<25&&-rig.TR.p.z<s0+25){H.quiet();const a=rig.P[0];Object.assign(a,{safe:3,hp:100});rig.G.mode='play';rig.TR.fuel=100;rig.TR.fire=0;for(const n in rig.TR.parts)rig.TR.parts[n]=100;rig.TR.parts.engine=10;rig.TR.on=true;rig.near(rig.TR.p.z-45,rig.TR.p.z+45,w=>(w.off=true));rig.tick(1/60,[q,rig.none(),rig.none(),rig.none()]);t+=1/60;if(rig.TR.gear!==g){ch++;g=rig.TR.gear;}}l.push(+t.toFixed(1));c.push(ch);}const m=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2);return {mean:m(l),worst:Math.max(...l),changes:m(c),most:Math.max(...c),all:l.join(' ')};});
 await part('12 bodies in a row, 2.5 m apart, under one wheel side, 30 km/h (shape of G.lump): jolts, and the head',()=>{H.start(1,3);const {TR,P,G}=rig,L0=G.lump;let n=0;const K=TR.ev.kerb;TR.ev.kerb=(...a)=>{n++;K?.(...a);};put(1080,0,0,30/3.6);const z0=TR.p.z-12;
  G.lump=(x,z)=>{let h=0;for(let i=0;i<12;i++)for(const [a,b,c] of [[0,0,.17],[.45,.1,.17],[-.5,.1,.09],[-.8,-.1,.09]]){const dx=x-(-0.85+a),dz=z-(z0-i*2.5+b),e=(dx*dx+dz*dz)/0.17;if(e<1)h=Math.max(h,c*(1-e)**2);}return h;};
  let t=0,mx=0;while(-TR.p.z<-z0+34&&t<12){q.gas=H.clamp((30-kmh())*.12+.12,0,1);q.mx=H.clamp(-H.wrap(Math.atan2(TR.p.x,25)-TR.yaw)*2.6,-1,1);st_();t+=1/60;mx=Math.max(mx,Math.abs(P[0].sk?.y||0));}
  G.lump=L0;TR.ev.kerb=K;return {jolts:n,seconds:+t.toFixed(1),headUpDownCm:+(mx*60).toFixed(1)};});
 await part('aim from the other seats while the first one pulls away: most degrees up or down / most in a tenth of a second',()=>{const r={};const {TR,P}=rig;
  for(const seat of [1,2,3,4]){if(!rig.SEATS[seat])continue;H.start(2,3);TR.ghost=null;put(1080,0);const a=P[1];Object.assign(a,{mode:'seat',seat,car:null,look:0,lookP:0,safe:9});const f=TR.p.clone();const ang=()=>{a.cam.getWorldDirection(f);f.applyQuaternion(TR.q.clone().conjugate());return H.deg(Math.asin(f.y));};
   for(let i=0;i<60;i++)st_();const b0=ang(),l=[];q.gas=1;q.mx=0;for(let i=0;i<420;i++){st_();a.safe=9;l.push(ang()-b0);}
   let m=0,j=0;for(let i=0;i<l.length;i++){m=Math.max(m,Math.abs(l[i]));if(i>5)j=Math.max(j,Math.abs(l[i]-l[i-6]));}r['seat '+seat]=m.toFixed(2)+' / '+j.toFixed(2)+' at '+kmh().toFixed(0)+' '+a.mode+a.seat;}
  // and in a car
  H.start(2,3);const c=rig.addCar('pickup',0,-1100,0,{fuel:60});TR.resetFar=1;rig.resetTruck(1100,{keep:true,at:{x:40,z:-1500,yaw:0}});rig.enterCar(P[0],c,0);rig.enterCar(P[1],c,1);c.on=true;const a=P[1],f=TR.p.clone();const ang=()=>{a.cam.getWorldDirection(f);f.applyQuaternion(c.q.clone().conjugate());return H.deg(Math.asin(f.y));};
  const stc=()=>{H.quiet();for(const x of [P[0],P[1]])Object.assign(x,{safe:3,hp:100});rig.G.mode='play';c.fuel=60;c.hp=100;rig.near(c.p.z-45,c.p.z+45,w=>(w.off=true));H.ms+=1000/60;rig.pose(H.ms,1/60);rig.tick(1/60,[q,rig.none(),rig.none(),rig.none()]);};
  Object.assign(q,rig.none());for(let i=0;i<60;i++)stc();const b0=ang(),l=[];q.gas=1;for(let i=0;i<420;i++){stc();l.push(ang()-b0);}let m=0,j=0;for(let i=0;i<l.length;i++){m=Math.max(m,Math.abs(l[i]));if(i>5)j=Math.max(j,Math.abs(l[i]-l[i-6]));}r['car seat 1']=m.toFixed(2)+' / '+j.toFixed(2)+' at '+(c.spd*3.6).toFixed(0)+' '+a.mode+a.cs;
  return r;});
 await part('steepest snow road: where it stands still',()=>{const r={};H.start(1,2);let best=[0,0];for(let s=680;s<1000;s+=4){const u=(rig.ground(rig.roadX(s+18),-s-18)-rig.ground(rig.roadX(s),-s))/18;if(u>best[0])best=[u,s];}
  let s=best[1];r.steepest=(best[0]*100).toFixed(0)+'% at '+s+' '+[-12,-6,0,6,12,18,24].map(d=>rig.ground(rig.roadX(s+d),-s-d).toFixed(1)).join(' ');
  for(const [n,s0,v] of [['standing 40 m before',s-40,0],['at 30 km/h, 20 m before',s-20,30],['standing on it',s,0]]){put(s0,undefined,ry(s0),v/3.6);let t=0,top=0,far=0;while(t<20&&-rig.TR.p.z<s+26){const z=-rig.TR.p.z;const x=rig.roadX(z+12);q.mx=H.clamp(-H.wrap(Math.atan2(-(x-rig.TR.p.x),12)-rig.TR.yaw)*2.2,-1,1);q.gas=1;st_();t+=1/60;far=Math.max(far,-rig.TR.p.z-s0);}r[n]=t.toFixed(1)+' s, '+far.toFixed(0)+' m, gear '+rig.TR.gear;}return r;});
 await part('winch, pedal up, engine on: seconds for 8 m on a fixed hook (mud / snow hill / tarmac), most pull',()=>{const r={};const {TR,W,T}=rig;r.force=T.winchForce;
  for(const [n,st,s] of [['mud',1,WH_.mud[0]?(WH_.mud[0][0]+WH_.mud[0][1])/2-3:400],['snow hill',2,700],['tarmac',3,1100]]){H.start(1,st);put(s,undefined,ry(s));if(n==='mud')TR.mudded=1;W.fuse=true;W.st='fixed';W.by=null;const ax=rig.roadX(s+20);W.anchor={x:ax,y:rig.ground(ax,-s-20)+0.6,z:-s-20};const hook=TR.p.clone().set(ax,rig.ground(ax,-s-20)+0.6,-s-20);W.end.copy(hook);W.len=hook.distanceTo(TR.p)-3.4;const s0=-TR.p.z;let t=0,mx=0;while(t<20&&-TR.p.z<s0+8){if(n==='mud'&&t<0.1)TR.mudded=1;W.st='fixed';W.reeling=1;const l=hook.distanceTo(TR.p)-3.4;if(l-W.len<0.35)W.len=Math.max(1.1,W.len-(T.winch||1)/60);TR.asleep=false;q.gas=0;st_();W.reeling=1;t+=1/60;mx=Math.max(mx,W.tension);}r[n]=t.toFixed(1)+' s, '+(-TR.p.z-s0).toFixed(1)+' m, most pull '+Math.round(mx);W.st='stow';W.anchor=null;}
  return r;});
 await part('cost of a turn, ms, best of 9: truck driving; and with 6 cars',()=>{H.start(1,3);put(1080,0);const r={};const run=()=>{let best=9e9;for(let k=0;k<9;k++){const t=performance.now();for(let i=0;i<120;i++){str2();rig.tick(1/60,[q,rig.none(),rig.none(),rig.none()]);if(-rig.TR.p.z>1480)rig.TR.p.z+=380;}best=Math.min(best,(performance.now()-t)/120);}return +best.toFixed(3);};
  window.str2=()=>{q.gas=1;q.mx=H.clamp(-H.wrap(Math.atan2(rig.TR.p.x,25)-rig.TR.yaw)*2.6,-1,1);H.quiet();rig.P[0].safe=3;rig.TR.fuel=100;};
  for(let i=0;i<60;i++)st_();r.truck=run();for(let i=0;i<6;i++){const c=rig.addCar(['pickup','sedan','van'][i%3],-8+i*3,rig.TR.p.z+12,0,{fuel:20});c.on=true;}r.six=run();r.cars=rig.CARS.length;return r;});
});
