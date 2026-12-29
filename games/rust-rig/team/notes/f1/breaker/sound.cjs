// Sound under stress: bad numbers into AudioParams, nodes that pile up, engine in menu / pause / after the end, silence before a hunt.
// GAME=... node sound.cjs
const path=require('path'),fs=require('fs');
const GAME=process.env.GAME;
const {chromium}=require(require.resolve('playwright',{paths:[path.join(GAME,'test')]}));
const T0=Date.now(),MAX=85000;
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
  const Q=(window.BaseAudioContext||AudioContext).prototype;
  for(const f of ['createGain','createBufferSource','createBiquadFilter','createOscillator','createStereoPanner','createWaveShaper']){
   const o=Q[f];
   Q[f]=function(...a){A.made[f.slice(6)]=(A.made[f.slice(6)]||0)+1;const n=o.apply(this,a);A.ctx=this;return n;};
  }
  for(const C of [AudioBufferSourceNode,OscillatorNode]){
   const o=C.prototype.start;
   C.prototype.start=function(...a){A.src++;this.addEventListener('ended',()=>A.ended++);return o.apply(this,a);};
  }
  const d=AudioNode.prototype.disconnect;AudioNode.prototype.disconnect=function(...a){A.disc++;return d.apply(this,a);};
  const c=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(t,...a){
   if(t instanceof AudioDestinationNode&&!A.an){A.an=this.context.createAnalyser();A.an.fftSize=8192;c.call(this,A.an);}
   return c.call(this,t,...a);
  };
  A.rms=()=>{if(!A.an)return -1;const f=new Float32Array(8192);A.an.getFloatTimeDomainData(f);let s=0;for(const x of f)s+=x*x;return +(Math.sqrt(s/8192)).toFixed(5);};
  A.all=()=>Object.values(A.made).reduce((a,b)=>a+b,0);
 });
 await p.goto('file://'+GAME+'/test/out/game.html#debug-still');
 await p.waitForFunction(()=>window.rig,null,{timeout:60000});
 const say=(k,v)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s '+k+' '+(typeof v==='string'?v:JSON.stringify(v)));
 await p.evaluate(()=>{
  const {P,G,TR,M}=rig;let ms=1000;
  window.go=(n,q={},draw=2)=>{for(let i=0;i<n;i++){G.spawnT=G.raidT=9999;ms+=1000/60;const Q=[Object.assign(rig.none(),q),rig.none(),rig.none(),rig.none()];rig.pose(ms,1/60);if(G.mode==='play')rig.tick(1/60,Q);if(i%draw===0)rig.render(ms,1/60);}};
  rig.OPT.intro=0;rig.S.init();
 });
 await p.waitForTimeout(700);
 say('state',await p.evaluate(()=>[AU.ctx.state,AU.made,AU.src]));
 const snap=()=>p.evaluate(()=>({all:AU.all(),alive:AU.src-AU.ended,disc:AU.disc,bad:AU.bad.length}));
 // trips again and again
 const wait=ms=>p.waitForTimeout(ms);
 for(let k=0;k<4;k++){
  await p.evaluate(k=>{rig.join(['p0']);rig.start(k);const a=rig.P[0];a.mode='seat';a.seat=0;a.safe=9;rig.TR.on=true;rig.TR.fuel=80;go(40,{gas:1},3);},k);
  await wait(150);
  const r1=await p.evaluate(()=>AU.rms());
  say('trip '+k+' driving rms '+r1,await snap());
 }
 // pause
 let r=await p.evaluate(()=>{const g=rig.G;document.getElementById('pause')&&0;return g.mode;});
 await p.evaluate(()=>{rig.G.weather0=1;window.dispatchEvent(new Event('blur'));});
 say('mode after blur',await p.evaluate(()=>rig.G.mode));
 await p.evaluate(()=>{if(rig.G.mode==='play'&&rig.pause)rig.pause();});
 say('mode',await p.evaluate(()=>rig.G.mode));
 await p.evaluate(()=>go(6,{},1));await wait(700);await p.evaluate(()=>go(3,{},1));await wait(150);
 say('rms in pause',await p.evaluate(()=>[AU.rms(),rig.G.mode]));
 // the end
 await p.evaluate(()=>{rig.G.mode='play';go(30,{gas:1},3);rig.G.finish(false);});await wait(900);
 say('rms after the end, no picture',await p.evaluate(()=>[AU.rms(),rig.G.mode]));
 await p.evaluate(()=>go(20,{},2));await wait(300);
 say('rms after the end, pictures go on',await p.evaluate(()=>[AU.rms(),rig.G.mode,rig.TR.on]));
 // menu
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/menu/i.test(b.textContent)&&b.offsetParent);window.mb=b&&b.textContent;b?.click();});
 await p.evaluate(()=>go(10,{},2));await wait(900);await p.evaluate(()=>go(4,{},2));await wait(200);
 say('rms in the menu',await p.evaluate(()=>[AU.rms(),rig.G.mode,window.mb,rig.TR.on]));
 say('nodes',await snap());
 say('BAD NUMBERS',await p.evaluate(()=>AU.bad));
 clearTimeout(kill);await b.close();
})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
