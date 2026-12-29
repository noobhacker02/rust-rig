// Winch with the real drum, old and new side by side in one browser: seconds for 6 m with the pedal up and the engine on
const path=require('path');const S='/tmp/claude-0/s/931595994763/scratchpad';
const N=S+'/f1/w/games/rust-rig',O=S+'/next';
const {chromium}=require(require.resolve('playwright',{paths:[path.join(N,'test')]}));
(async()=>{const T0=Date.now();
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const kill=setTimeout(async()=>{console.log('TIME UP');await b.close();process.exit(2)},80000);
 await Promise.all([['new',N],['old',O]].map(async([n,g])=>{
  const p=await b.newPage({viewport:{width:160,height:100}});p.on('pageerror',e=>console.log(n,'PAGEERROR',String(e.stack).slice(0,300)));
  await p.goto('file://'+g+'/test/out/game.html#debug-still');await p.waitForFunction(()=>window.rig,null,{timeout:70000});
  const r=await p.evaluate(()=>{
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
  console.log(n,JSON.stringify(r).replace(/"/g,''));}));
 clearTimeout(kill);await b.close();})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
