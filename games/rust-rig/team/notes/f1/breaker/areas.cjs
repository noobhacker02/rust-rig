// Whole drives in the four areas with the pedal down, then the same with raiders' cars behind. GAME=.. NB=1 node areas.cjs [seconds] [seed]
const {page,L}=require('./h.cjs');
const SEC=+(process.argv[2]||60),SEED=+(process.argv[3]||5),T0=Date.now();
L.run(async b=>{
 const p=await page(b,160,100,SEED);
 console.log('loaded',((Date.now()-T0)/1000).toFixed(0)+'s');
 for(const what of ['alone','chase'])for(let st=0;st<4;st++){
  if(Date.now()-T0>80000){console.log('no time for',what,st);continue;}
  const r=await p.evaluate(([what,st,SEC])=>{
   const {P,G,TR,CARS,RA}=rig,q=rig.none(),k=3.6;
   H.start(1,st);
   const p=P[0];p.mode='seat';p.seat=0;p.car=null;TR.on=true;TR.ghost=null;
   let ker=[],shifts=0,g0=TR.gear,top=0,stuck=0,mostStuck=0,far=0,s0=-TR.p.z,nan=0,cam=0,crash=0,hit=0,flips=new Set(),cr={},dists=[],bail=0,near25=0;
   const K0=TR.ev.kerb,KC=CARS.ev.kerb,C0=CARS.ev.crash,T0_=TR.ev.crash;
   let t=0,carK=0;
   TR.ev.kerb=(...a)=>{ker.push([t,a[0]]);K0?.(...a);};
   CARS.ev.kerb=(...a)=>{carK++;KC?.(...a);};
   CARS.ev.crash=(...a)=>{crash++;C0(...a);};
   TR.ev.crash=(...a)=>{hit++;T0_(...a);};
   if(what==='chase'){for(let i=0;i<60*4;i++){step(20);}rig.raidCars(3,{behind:true});}
   function step(cap){
    G.spawnT=G.raidT=9999;if(G.hunt)G.hunt.t=9999;if(G.chase&&what==='alone')((G.chase.on=false),(G.chase.t=99));
    for(const m of rig.M)m.s='off';
    if(what==='alone'&&RA.length)rig.clearRaiders();
    Object.assign(p,{safe:3,hp:100});G.mode='play';TR.fuel=100;for(const n in TR.parts)TR.parts[n]=100;TR.fire=0;
    const s=-TR.p.z;
    rig.near(TR.p.z-45,TR.p.z+(what==='chase'?70:12),w=>(w.off=true));
    const x=rig.roadX(s+14);
    q.mx=H.clamp(-H.wrap(Math.atan2(-(x-TR.p.x),14)-TR.yaw)*2.2,-1,1);
    const v=Math.hypot(TR.v.x,TR.v.z)*k;
    q.gas=cap&&v>cap?0:1;
    H.step([q]);t+=1/60;
    return v;
   }
   const n0=t;
   while(t-n0<SEC&&-TR.p.z<1640){
    const v=step(what==='chase'?62:0);
    top=Math.max(top,v);
    if(v<2){stuck+=1/60;mostStuck=Math.max(mostStuck,stuck);}else stuck=0;
    if(TR.gear!==g0){shifts++;g0=TR.gear;}
    const e=p.cam.position.distanceTo(TR.p);cam=Math.max(cam,e);
    if(!Number.isFinite(p.cam.position.x+p.cam.quaternion.x+TR.p.x+TR.acc.x))nan++;
    if(what==='chase'){
     let m=1e9;
     for(const c of CARS)if(c.who?.some(w=>w?.t==='raider')||c.raider){
      const d=c.p.distanceTo(TR.p);m=Math.min(m,d);
      const up=1-2*(c.q.x*c.q.x+c.q.z*c.q.z);
      if(up<0.3)flips.add(c);
      if(Math.abs(c.p.x-rig.roadX(-c.p.z))>9)far+=1/60;
     }
     if(m<25)near25+=1/60;
     if(Math.round((t-n0)*60)%600===0)dists.push(m>9e8?'-':Math.round(m));
    }
   }
   let roll=0,run=0,last=-9;for(const [x] of ker){run=x-last<0.5?run+1:1;roll=Math.max(roll,run);last=x;}
   const m=(-TR.p.z-s0);
   TR.ev.kerb=K0;CARS.ev.kerb=KC;CARS.ev.crash=C0;TR.ev.crash=T0_;
   const cars=CARS.filter(c=>c.raider||c.who?.some(w=>w?.t==='raider'));
   const o={sec:+(t-n0).toFixed(0),m:Math.round(m),top:+top.toFixed(1),stuck:+mostStuck.toFixed(1),shifts,kerbs:ker.length,longestRow:roll,nan,cam:+cam.toFixed(2)};
   if(what==='chase')Object.assign(o,{raiderCars:cars.length,dead:cars.filter(c=>c.dead||c.hp<=0).length,crashes:crash,flips:flips.size,offRoadSec:+far.toFixed(0),within25mSec:+near25.toFixed(0),nearestEach10s:dists.join(' '),carJolts:carK});
   return o;
  },[what,st,SEC]);
  console.log(what,'area',st,JSON.stringify(r).replace(/"/g,''));
 }
});
