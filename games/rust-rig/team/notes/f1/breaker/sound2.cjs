// Sound, no pictures drawn: trips again and again, pause, end, menu, cars that come and go, engine swapped, silence before a hunt
const path=require('path');
const GAME=process.env.GAME;
const {chromium}=require(require.resolve('playwright',{paths:[path.join(GAME,'test')]}));
const T0=Date.now(),MAX=95000;
const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'];
(async()=>{
 const b=await chromium.launch({args});
 const kill=setTimeout(async()=>{console.log('TIME UP');await b.close();process.exit(2)},MAX);
 const p=await b.newPage({viewport:{width:160,height:100}});
 p.on('pageerror',e=>console.log('PAGEERROR',String(e.stack).slice(0,400)));
 p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,300));});
 await p.addInitScript(()=>{
  const A=window.AU={made:{},bad:[],src:0,ended:0,disc:0,an:null,ctx:null};
  for(const f of ['setTargetAtTime','setValueAtTime','exponentialRampToValueAtTime','linearRampToValueAtTime']){
   const o=AudioParam.prototype[f];
   AudioParam.prototype[f]=function(...a){
    if(a.some(x=>!Number.isFinite(x))&&A.bad.length<8)A.bad.push(f+' '+a.map(String).join(',')+' '+new Error().stack.split('\n').slice(2,6).join(' | ').replace(/file:\S*game\.html/g,'').slice(0,300));
    return o.apply(this,a);
   };
  }
  const Q=BaseAudioContext.prototype;
  for(const f of ['createGain','createBufferSource','createBiquadFilter','createOscillator','createStereoPanner','createWaveShaper']){
   const o=Q[f];
   Q[f]=function(...a){A.made[f.slice(6)]=(A.made[f.slice(6)]||0)+1;const n=o.apply(this,a);A.ctx=this;return n;};
  }
  for(const C of [AudioBufferSourceNode,OscillatorNode]){
   const o=C.prototype.start;
   C.prototype.start=function(...a){A.src++;this.addEventListener('ended',()=>A.ended++);return o.apply(this,a);};
  }
  const c=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(t,...a){
   if(t instanceof AudioDestinationNode&&!A.an){A.an=this.context.createAnalyser();A.an.fftSize=16384;c.call(this,A.an);}
   return c.call(this,t,...a);
  };
  A.rms=()=>{if(!A.an)return -1;const f=new Float32Array(16384);A.an.getFloatTimeDomainData(f);let s=0;for(const x of f)s+=x*x;return +(Math.sqrt(s/16384)).toFixed(5);};
  A.all=()=>Object.values(A.made).reduce((a,b)=>a+b,0);
 });
 await p.goto('file://'+GAME+'/test/out/game.html#debug-still');
 await p.waitForFunction(()=>window.rig,null,{timeout:80000});
 const say=(k,v)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s '+k+' '+(typeof v==='string'?v:JSON.stringify(v)));
 await p.evaluate(()=>{
  const {P,G,TR,M,ren}=rig;let ms=1000;
  ren.render=()=>{};
  window.go=(n,q={},draw=3,f)=>{for(let i=0;i<n;i++){G.spawnT=G.raidT=9999;ms+=1000/60;const Q=[Object.assign(rig.none(),q),rig.none(),rig.none(),rig.none()];f?.(i);rig.pose(ms,1/60);if(G.mode==='play')rig.tick(1/60,Q);if(i%draw===0)rig.render(ms,1/60);}};
  rig.OPT.intro=0;rig.S.init();
 });
 const wait=ms=>p.waitForTimeout(ms);
 const snap=()=>p.evaluate(()=>({all:AU.all(),alive:AU.src-AU.ended,bad:AU.bad.length,rms:AU.rms()}));
 await wait(500);
 say('start',await snap());
 for(let k=0;k<6;k++){
  await p.evaluate(k=>{rig.join(['p0']);rig.start(k%4);const a=rig.P[0];a.mode='seat';a.seat=0;a.safe=9;rig.TR.on=true;rig.TR.fuel=80;go(24,{gas:1});},k);
  await wait(500);
  say('trip '+k,await snap());
 }
 // cars that come and go, of all kinds
 await p.evaluate(()=>{window.N0=AU.all();const {CARS,TR}=rig;const kinds=['pickup','sedan','van','muscle','jeep','buggy'];
  for(let r=0;r<12;r++){const c=rig.addCar(kinds[r%6],TR.p.x+6,TR.p.z-12-r,0,{fuel:20});if(c){c.on=true;}go(4,{},2);if(CARS.length>3)CARS.splice(0,1);}});
 await wait(1400);
 say('12 cars came and went',await p.evaluate(()=>({made:AU.all()-N0,alive:AU.src-AU.ended,cars:rig.CARS.length,bad:AU.bad.length})));
 await p.evaluate(()=>{for(const c of rig.CARS)c.on=false;go(4,{},2);rig.CARS.length=0;go(4,{},2);});await wait(700);
 say('no cars left',await snap());
 // the engine swapped under way, and broken, everybody dead
 const E=await p.evaluate(()=>{const {TR}=rig;const was=TR.eng,r=[];for(const e of ['old','van','diesel','v8','bus','nonsense']){try{TR.eng=e;go(4,{gas:1},1);r.push(e+' ok');}catch(x){r.push(e+' '+x.message.slice(0,90));}}TR.eng=was;TR.parts.engine=10;TR.on=true;go(20,{gas:1},1);TR.parts.engine=100;return r;});
 say('engines',E);
 await p.evaluate(()=>{for(const q of rig.P)if(q.on){q.was=q.mode;q.mode='dead';}rig.TR.on=true;rig.render(9e4,1/60);rig.S.kerb?.(rig.TR.p.x,rig.TR.p.z,1,true);rig.P[0].mode='seat';});
 await wait(900);say('all dead',await snap());
 // the silence before a hunt
 await p.evaluate(()=>{const a=rig.P[0];a.mode='seat';a.seat=0;a.safe=9;a.hp=100;rig.TR.on=true;go(20,{gas:1},2);});
 await wait(500);const loud=await snap();
 const q=await p.evaluate(()=>{rig.S.hq=1;const n=AU.all();let bang=0;const S=rig.S,o=S.noise,t=S.tone;S.noise=(...a)=>{bang++;return o(...a)};S.tone=(...a)=>{bang++;return t(...a)};rig.TR.duty=1;for(let i=0;i<20;i++){S.hq=1;S.engine(true,0.9,0,rig.TR.eng,1,1,1,rig.TR.p.x,rig.TR.p.z);}for(let i=0;i<20;i++){S.hq=1;S.engine(true,0.9,0,rig.TR.eng,1,0,1,rig.TR.p.x,rig.TR.p.z);}S.noise=o;S.tone=t;return bang;});
 await wait(600);const still=await snap();say('silence',{loud:loud.rms,still:still.rms,bangs:q});
 await p.evaluate(()=>{rig.S.hq=0;});
 // pause
 await p.evaluate(()=>{const a=rig.P[0];a.safe=9;a.hp=100;rig.G.mode='play';rig.TR.on=true;go(12,{gas:1},2);rig.pause();});
 await wait(900);say('pause, no more pictures',await p.evaluate(()=>[AU.rms(),rig.G.mode]));
 await p.evaluate(()=>go(20,{},1));await wait(500);
 say('pause, pictures go on',await p.evaluate(()=>[AU.rms(),rig.G.mode,rig.TR.on]));
 // the end
 await p.evaluate(()=>{rig.G.mode='play';go(12,{gas:1},2);rig.G.finish(false);go(20,{},1);});await wait(900);
 say('the end, pictures go on',await p.evaluate(()=>[AU.rms(),rig.G.mode,rig.TR.on]));
 // menu
 await p.evaluate(()=>{document.getElementById('back').onclick();go(10,{},1);});await wait(1200);
 say('menu',await p.evaluate(()=>[AU.rms(),rig.G.mode,rig.TR.on]));
 say('at the end',await snap());
 say('BAD NUMBERS',await p.evaluate(()=>AU.bad));
 clearTimeout(kill);await b.close();
})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
