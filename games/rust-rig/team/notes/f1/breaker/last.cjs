// Cost of a turn, old and new turn by turn in one browser, nine rounds, best of each. Also how many cars are awake.
const path=require('path');const S='/tmp/claude-0/s/931595994763/scratchpad';
const N=S+'/f1/w/games/rust-rig',O=S+'/next';
const {chromium}=require(require.resolve('playwright',{paths:[path.join(N,'test')]}));
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const kill=setTimeout(async()=>{console.log('TIME UP',JSON.stringify(best));await b.close();process.exit(2)},80000);
 const best={};
 const pages=[];for(const [n,g] of [['new',N],['old',O]]){
  const p=await b.newPage({viewport:{width:160,height:100}});p.setDefaultTimeout(80000);p.on('pageerror',e=>console.log(n,'PAGEERROR',String(e.stack).slice(0,300)));
  await p.addInitScript(()=>{let s=5;Math.random=()=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};});
  await p.goto('file://'+g+'/test/out/game.html#debug-still');await p.waitForFunction(()=>window.rig,null,{timeout:70000});
  await p.evaluate(()=>{
   const {P,G,TR,CARS,M}=rig,q=rig.none();rig.OPT.intro=0;
   window.setup=n=>{rig.join(['p0']);rig.start(3);for(let i=CARS.length;i--;)CARS.splice(i,1);const a=P[0];a.mode='seat';a.seat=0;a.car=null;TR.ghost=null;rig.resetTruck(1080,{keep:true,at:{x:0,z:-1080,yaw:0}});TR.on=true;
    // cars beside the street that drive in place: never touched by the truck
    window.C=[];for(let i=0;i<n;i++){const c=rig.addCar(['pickup','sedan','van'][i%3],22,-1090-i*9,0,{fuel:50});c.on=true;C.push(c);}
    window.home=C.map(c=>[c.p.clone(),c.q.clone()]);};
   window.turn=()=>{let t=0;for(let i=0;i<120;i++){G.spawnT=G.raidT=9999;if(G.hunt)G.hunt.t=9999;if(G.chase)((G.chase.on=false),(G.chase.t=99));for(const m of M)m.s='off';if(rig.RA?.length)rig.clearRaiders();P[0].safe=3;P[0].hp=100;TR.fuel=100;for(const k in TR.parts)TR.parts[k]=100;
     rig.near(TR.p.z-45,TR.p.z+45,w=>(w.off=true));q.gas=1;q.mx=Math.max(-1,Math.min(1,-Math.atan2(TR.p.x,25)*2.6+TR.yaw*2.6));
     C.forEach((c,k)=>{c.v.set(0,0,-6);c.zz=0;if(c.p.z<home[k][0].z-6){c.p.copy(home[k][0]);c.q.copy(home[k][1]);}});
     const t0=performance.now();rig.tick(1/60,[q,rig.none(),rig.none(),rig.none()]);t+=performance.now()-t0;
     if(-TR.p.z>1480)TR.p.z+=380;}return t/120;};
  });
  pages.push([n,p]);console.log('loaded',n);}
 for(const cars of [0,6]){
  for(const [,p] of pages)await p.evaluate(c=>{setup(c);turn();},cars);
  for(let k=0;k<9;k++)for(const [n,p] of (k%2?[...pages].reverse():pages)){const t=await p.evaluate(()=>turn());const id=n+' '+cars+' cars';best[id]=Math.min(best[id]??9e9,t);}
  for(const [n,p] of pages)console.log(n,cars,'cars: best',best[n+' '+cars+' cars'].toFixed(3),'ms',await p.evaluate(()=>JSON.stringify({kmh:Math.round(Math.hypot(rig.TR.v.x,rig.TR.v.z)*3.6),cars:rig.CARS.length,awake:rig.CARS.filter(c=>!(c.zz>0.5)).length})));
 }
 for(const [n,p] of pages){const r=await p.evaluate(()=>{
   const {P,G,TR,W,T,M}=rig,q=rig.none(),r={force:T.winchForce};let ms=1000;
   const st_=()=>{G.spawnT=G.raidT=9999;if(G.hunt)G.hunt.t=9999;if(G.chase)((G.chase.on=false),(G.chase.t=99));for(const m of M)m.s='off';if(rig.RA?.length)rig.clearRaiders();Object.assign(P[0],{safe:3,hp:100});G.mode='play';TR.fuel=100;for(const k in TR.parts)TR.parts[k]=100;rig.near(TR.p.z-45,TR.p.z+45,w=>(w.off=true));ms+=1000/60;rig.pose(ms,1/60);rig.tick(1/60,[q,rig.none(),rig.none(),rig.none()]);};
   rig.OPT.intro=0;const d=TR.p.clone(),h=TR.p.clone();
   for(const [n,st,s,on] of [['mud',1,401,1],['mud, engine off',1,401,0],['snow hill',2,700,1],['tarmac',3,1100,1]]){
    rig.join(['p0']);rig.start(st);const a=P[0];a.mode='seat';a.seat=0;a.car=null;TR.ghost=null;
    rig.resetTruck(s,{keep:true,at:{x:rig.roadX(s),z:-s,yaw:Math.atan2(-(rig.roadX(s+6)-rig.roadX(s-6)),12)}});TR.on=!!on;for(let i=0;i<20;i++)st_();
    const ax=rig.roadX(s+22);h.set(ax,rig.ground(ax,-s-22)+0.6,-s-22);const drum=()=>TR.toWorld(d.set(0,0.8,-3.6),d).distanceTo(h);
    Object.assign(W,{fuse:true,st:'fixed',by:null,anchor:{x:h.x,y:h.y,z:h.z},len:drum()});W.end.copy(h);if(n[0]==='m')TR.mudded=1;
    const s0=-TR.p.z;let t=0,mx=0;while(t<20&&-TR.p.z<s0+6){W.reeling=1;const l=drum();if(l-W.len<0.3)W.len=Math.max(1.1,W.len-T.winch/60);TR.asleep=false;if(on)TR.on=true;st_();t+=1/60;mx=Math.max(mx,W.tension);}
    r[n]=t.toFixed(1)+' s, '+(-TR.p.z-s0).toFixed(1)+' m, most pull '+Math.round(mx)+' '+W.st;}
   return r;});
console.log('winch',n,JSON.stringify(r).replace(/"/g,''));}
 clearTimeout(kill);await b.close();})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
