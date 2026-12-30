// All sound is synthesised, so there are no files to load.
import {G, sin, cos, hypot, max, min, exp, clamp, rnd, lerp} from './core.js';
import {motor, loudOf, loopsOf, KIND as MOTORS} from './motor.js';
let ac,
 B,
 out,
 ringOut,
 L = {},
 ECHO,
 MUF,
 SEND = null,
 ringAt = -9;
const CARS_ = [];
let preview = false;
const ready = () => ac && (preview || ac.state === 'running' || ac.startRendering);
// The sound device can drop out: a headset is pulled out, or the machine is too busy. The browser then puts the sound to sleep and leaves it
// like that, and the game was silent until the next trip. So: ask for it again every second until it is back
let asks = 0;
const again = () => {
 clearTimeout(asks);
 asks = setTimeout(() => {
  if (ac.state === 'running' || ac.state === 'closed') return;
  ac.resume().catch(() => 0);
  again();
 }, 1000);
};
const weather = new Set(['wind', 'rain', 'roar', 'hiss', 'howl', 'area', 'insects']);
const ground = {road: [1300, 0.24], sand: [700, 0.22], dirt: [620, 0.22], mud: [380, 0.32], snow: [2400, 0.15], ice: [3000, 0.15], wood: [420, 0.3]};
// A loop preview fades on the audio clock. A live update takes back
// control immediately, even when the settings screen closes early.
function level(loop, value, tau) {
 const t = ac.currentTime,
  gain = loop.g.gain;
 if (loop.preview) gain.cancelScheduledValues(t);
 gain.setTargetAtTime(value, t, tau);
 loop.preview = preview;
 if (preview) gain.setTargetAtTime(0, t + 1.6, 0.08);
}
function nearest(x, z) {
 let best = null,
  dist = Infinity;
 for (const p of G.P) {
  if (!p.on || p.mode === 'dead') continue;
  const d = hypot(p.x - x, p.z - z);
  if (d < dist) {
   best = p;
   dist = d;
  }
 }
 return best;
}
// The same wind update that runs in play also runs with zero gain at pause.
function area(stage) {
 const t = ac.currentTime;
 const [freq, gain] = [
  [1850, 0.034], // sand against metal
  [860, 0.055], // leaves
  [4100, 0.015], // blowing snow
  [145, 0.115] // a distant rumble
 ][stage];
 S.set('area', gain * (0.8 + 0.2 * sin(t * 2.1)) * (0.8 + 0.2 * sin(t * 0.7)), freq);
 const bugs = stage === 1 || stage === 0;
 S.set('insects', bugs ? (stage === 1 ? 0.12 : 0.065) * max(0, sin(t * 1.9 + 1)) * max(0, cos(t * 38)) : 0, stage === 1 ? 3800 : 5000);
}
let nextRear = 0;
function surroundings() {
 if (G.mode !== 'play' || G.over) {
  S.set('area', 0);
  S.set('insects', 0);
  return;
 }
 area(G.stage || 0);
 // the night is there in the yard too. Only so can you hear it stop (visit.js)
 if (G.yard) return;
 if (ac.currentTime < nextRear) return;
 nextRear = ac.currentTime + 0.25;
 let close,
  dist = 4;
 for (const m of G.M) {
  if (!m.b || (m.s !== 'hunt' && m.s !== 'stalk' && m.s !== 'dash' && m.s !== 'spook')) continue;
  const p = nearest(m.x, m.z);
  if (!p || p.mode !== 'foot') continue;
  const x = m.x - p.x,
   z = m.z - p.z,
   d = hypot(x, z);
  if (d >= dist || x * sin(p.wyaw) + z * cos(p.wyaw) < d * 0.65) continue;
  close = m;
  dist = d;
 }
 if (close) {
  S.rear(close.x, close.z);
  nextRear = ac.currentTime + 1.15 + 0.22 * dist;
 }
}
const env = (g, t, v, a, d) => {
 g.gain.setValueAtTime(0.0001, t);
 g.gain.linearRampToValueAtTime(v, t + a);
 g.gain.exponentialRampToValueAtTime(0.0001, t + d);
};
export const S = {
 vol: 0.8,
 kw: 1,
 ke: 1,
 kr: 1,
 /** the settings: everything, weather, engines, radio */ mix(v, w, e, r) {
  S.vol = v;
  S.kw = w;
  S.ke = e;
  S.kr = r;
  if (ac && out) for (const bus of [out, ringOut]) bus.gain.setTargetAtTime(v, ac.currentTime, 0.05);
 },
 /** 0..1: how much the wind and rain hold their breath before something comes */ hq: 0,
 // ---- the mutants. every kind has a noise you hear before you see it
 bark(x, z) {
  const [v, p] = S.at(x, z),
   f = 0.92 + rnd() * 0.16;
  S.tone(330 * f, 170 * f, 0.13, 0.42 * v, p, 'sawtooth', 1500);
  S.tone(520 * f, 240 * f, 0.1, 0.2 * v, p, 'square', 2100);
  S.noise(0.11, 900, 0.4 * v, p, 'bandpass', 420);
 },
 whine(x, z) {
  const [v, p] = S.at(x, z);
  S.tone(760, 980, 0.18, 0.09 * v, p, 'triangle', 2600);
  S.tone(980, 620, 0.34, 0.1 * v, p, 'triangle', 2600, 0.17);
 },
 stray(x, z, k = 0) {
  const [v, p] = S.at(x, z);
  if (k === 1) {
   S.tone(520, 900, 0.16, 0.2 * v, p, 'sawtooth', 2600);
   S.tone(880, 340, 0.34, 0.24 * v, p, 'triangle', 3000, 0.12);
   return;
  }
  if (k === 2) {
   S.tone(150, 95, 0.17, 0.5 * v, p, 'sawtooth', 900, 0, 40);
   S.noise(0.16, 1500, 0.35 * v, p, 'bandpass', 500);
   return;
  }
  S.tone(70 + rnd() * 20, 58, 1.1, 0.24 * v, p, 'sawtooth', 420, 0, 29);
  S.noise(1, 500, 0.14 * v, p, 'bandpass', 260);
 },
 rasp(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  for (let i = 0; i < 7; i++) S.noise(0.035, 2600 - i * 170, 0.34 * v * k, p, 'bandpass', 1400, i * (0.055 + 0.012 * i));
  S.tone(210, 120, 0.5, 0.1 * v * k, p, 'sawtooth', 900, 0.05, 38);
 },
 swell(x, z) {
  const [v, p] = S.at(x, z);
  S.tone(48, 130, 1.7, 0.42 * v, p, 'sawtooth', 420, 0, 9);
  S.noise(1.7, 300, 0.3 * v, p, 'bandpass', 1500);
  for (let i = 0; i < 5; i++) S.tone(90 + i * 22, 70 + i * 20, 0.12, 0.3 * v, p, 'sine', 700, 0.25 + i * 0.26);
 },
 call(x, z) {
  const [v0, p] = S.at(x, z),
   v = min(1, v0 * 2 + 0.12);
  S.tone(300, 760, 0.5, 0.5 * v, p, 'sawtooth', 3400, 0, 17);
  S.tone(760, 610, 1.7, 0.5 * v, p, 'sawtooth', 3600, 0.42, 23);
  S.tone(1130, 890, 1.6, 0.3 * v, p, 'square', 4200, 0.45, 29);
  S.tone(170, 120, 2.2, 0.4 * v, p, 'sawtooth', 800, 0.3, 11);
  S.noise(2.1, 3000, 0.4 * v, p, 'bandpass', 900, 0.3);
 },
 gurgle(x, z) {
  const [v, p] = S.at(x, z);
  for (let i = 0; i < 6; i++) S.tone(75 + rnd() * 60, 60, 0.1 + rnd() * 0.08, 0.26 * v, p, 'sine', 600, i * 0.13 + rnd() * 0.05);
  S.noise(0.9, 420, 0.12 * v, p, 'bandpass', 240);
 },
 scrape(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.noise(0.75, 1500, 0.3 * v * k, p, 'bandpass', 800);
  S.tone(640 + rnd() * 90, 560, 0.6, 0.05 * v * k, p, 'sawtooth', 2400, 0, 47);
  S.noise(0.4, 240, 0.35 * v * k, p, 'lowpass', 90);
 },
 hum(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.tone(117, 121, 1.8, 0.16 * v * k, p, 'sine', 500);
  S.tone(176.5, 174, 1.8, 0.1 * v * k, p, 'sine', 700);
  S.noise(1.6, 5200, 0.05 * v * k, p, 'highpass');
  for (let i = 0; i < 5; i++) S.noise(0.008, 5000, 0.3 * v * k, p, 'highpass', 0, rnd() * 1.5);
 },
 burstwet(x, z) {
  const [v, p] = S.at(x, z);
  S.tone(120, 30, 0.9, 0.9 * v, p, 'sine', 300);
  S.noise(0.9, 2400, 0.8 * v, p, 'lowpass', 90);
  S.tone(900, 2600, 0.35, 0.12 * v, p, 'sine', 9000);
  for (let i = 0; i < 14; i++) S.noise(0.01, 5200, 0.4 * v, p, 'highpass', 0, 0.1 + rnd() * 2.4);
 },
 under(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.noise(0.9, 130, 0.75 * v * k, p, 'lowpass', 60);
  S.noise(0.6, 700, 0.14 * v * k, p, 'bandpass', 300);
 },
 erupt(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.7, 900, 0.9 * v, p, 'lowpass', 110);
  S.tone(60, 150, 0.6, 0.5 * v, p, 'sawtooth', 600, 0.05, 21);
  S.noise(1.4, 2200, 0.3 * v, p, 'bandpass', 500, 0.2);
 },
 // far away, no direction you can trust
 omen(k = 1) {
  const p = rnd() * 1.6 - 0.8;
  S.tone(92, 61, 3.4, 0.13 * k, p, 'sawtooth', 260, 0, 3);
  S.tone(138, 88, 3, 0.07 * k, -p, 'triangle', 420, 0.6, 5);
  S.noise(2.6, 320, 0.1 * k, p, 'bandpass', 160, 0.2);
 },

 init(context) {
  try {
   if (!ac) {
    ac = context || new AudioContext();
    if (!ac.startRendering) ac.onstatechange = again;
   }
   if (!ac.startRendering) ac.resume();
   if (B) return;
   const n = ac.sampleRate * 4;
   B = ac.createBuffer(1, n, ac.sampleRate);
   const d = B.getChannelData(0);
   for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
   const c = ac.createDynamicsCompressor();
   c.threshold.value = -14;
   c.ratio.value = 5;
   out = ac.createGain();
   ringOut = ac.createGain();
   ringOut.connect(c);
   ringOut.gain.value = out.gain.value = S.vol;
   MUF = ac.createBiquadFilter();
   MUF.type = 'lowpass';
   MUF.frequency.value = 20000;
   MUF.Q.value = 0.2;
   const ws = ac.createWaveShaper(),
    cv = new Float32Array(1024);
   for (let i = 0; i < 1024; i++) {
    const x = i / 511.5 - 1,
     a = Math.abs(x);
    cv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28));
   }
   ws.curve = cv;
   out.connect(MUF).connect(c).connect(ws).connect(ac.destination);
   // the echo off far walls and hills: two delays feeding each other, losing the top each time round
   ECHO = ac.createGain();
   {
    const dl = (t, f, k) => {
      const d = ac.createDelay(1),
       l = ac.createBiquadFilter(),
       g = ac.createGain();
      d.delayTime.value = t;
      l.type = 'lowpass';
      l.frequency.value = f;
      g.gain.value = k;
      d.connect(l).connect(g);
      return [d, g];
     },
     [a, ag] = dl(0.23, 1700, 0.45),
     [b, bg] = dl(0.37, 1100, 0.42);
    ECHO.connect(a);
    ag.connect(b);
    bg.connect(a);
    ag.connect(out);
    bg.connect(out);
   }
   const loop = (type, f, q) => {
    const s = ac.createBufferSource(),
     b = ac.createBiquadFilter(),
     g = ac.createGain();
    s.buffer = B;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(out);
    s.start(0, Math.random() * 3);
    return {g, b};
   };
   L.wind = loop('bandpass', 300, 0.8);
   L.area = loop('bandpass', 860, 1.8);
   L.insects = loop('bandpass', 3800, 50);
   L.rain = loop('highpass', 2600, 0.4);
   L.roll = loop('lowpass', 240, 0.6);
   L.fire = loop('bandpass', 900, 0.5);
   L.breath = loop('bandpass', 1100, 2);
   L.radio = loop('bandpass', 1900, 3);
   L.eng = {m: null, boost: 0, was: 0, t: 0};
   // (one after the other, so that the first key press does not wait for all of them)
   Object.keys(MOTORS).forEach((k, i) => setTimeout(() => loopsOf(ac, k), 60 + i * 90));
  } catch {}
 },
 set(k, v, f) {
  const l = L[k];
  if (!l || !ac) return;
  if (k === 'wind' && !preview) surroundings();
  if (weather.has(k)) v *= S.kw * (preview ? 1 : G.hunt?.ph === 'quiet' ? 0 : 1 - S.hq);
  else if (k === 'roll') v *= S.ke * (preview ? 1 : 1 - S.hq);
  else if (k === 'radio') v *= S.kr;
  level(l, v, 0.12);
  if (f && l.b) l.b.frequency.setTargetAtTime(f, ac.currentTime, 0.2);
 },
 /** the truck. gas 0 to 1, muff 1 outside, under 1 when everybody sits in the cab with the doors shut. x, z: where it is, for whoever is out on foot */
 engine(on, rev, rough, kind = 'old', loud = 1, gas = 0, muff = 1, x, z) {
  const e = L.eng;
  if (!e || (!on && !e.m)) return;
  const t = ac.currentTime,
   d = min(0.1, max(0, t - e.t));
  e.t = t;
  if (e.m && e.m.kind !== kind) (e.m.stop(t), (e.m = null));
  if (!e.p) (e.p = ac.createStereoPanner()).connect(out);
  e.m ??= motor(ac, e.p, kind);
  const K = MOTORS[kind] || MOTORS.old,
   r = clamp((rev - 0.15) / 0.85, 0, 1),
   far = S.far(x, z),
   // before a hunt everything holds its breath, the engine too
   hush = 1 - 0.55 * S.hq,
   vol = far.v * hush * S.ke;
  e.p.pan.setTargetAtTime(far.p * 0.8, t, 0.08);
  // a worn out engine misses: a puff or two stay away, then one too many
  if (rough && (e.miss = (e.miss ?? 1) - d) < 0) e.miss = 0.12 + Math.random() * (1.3 - rough);
  const gap = rough && e.miss < 0.09 ? 0.25 : 1;
  e.m.set(t, rev - (gap < 1 ? 0.04 : 0), gas * gap, clamp(1.6 * (1 - muff) + 0.8 * (1 - far.top), 0, 1));
  level(e.m, on ? loudOf(rev, gas) * (0.6 + 0.4 * loud) * gap * vol : 0, 0.07);
  // the foot goes up at high revs: bangs in the exhaust, or the turbo lets off
  if (on && gas < 0.1 && e.was > 0.55 && r > 0.4 && S.hq < 0.2) {
   if (K.pop && t > (e.next || 0))
    for (let i = 0, w = 0.06; i < 4; i++, w += 0.05 + Math.random() * 0.16)
     if (Math.random() < K.pop) {
      S.noise(0.07, 1300, 0.2 * r * vol * muff, 0, 'lowpass', 140, w);
      S.tone(120, 46, 0.09, 0.22 * r * vol * muff, 0, 'sine', 600, w);
     }
   if (K.turbo && e.boost > 0.4) S.noise(0.34, 3600, 0.16 * e.boost * vol * muff, 0, 'bandpass', 6500);
   e.next = t + 1.2;
  }
  e.was += (gas - e.was) * min(1, d * 9);
  if (K.turbo) {
   e.boost += ((on ? gas * (0.25 + 0.75 * r) : 0) - e.boost) * min(1, d * (gas > 0.1 ? 1.3 : 5));
   if (!e.w) {
    e.w = ac.createOscillator();
    e.wg = ac.createGain();
    e.wg.gain.value = 0;
    e.w.connect(e.wg).connect(out);
    e.w.start();
   }
   e.w.frequency.setTargetAtTime(1500 + 4600 * e.boost, t, 0.08);
   e.wg.gain.setTargetAtTime(0.011 * e.boost * e.boost * vol * muff, t, 0.1);
  } else if (e.wg) e.wg.gain.setTargetAtTime(0, t, 0.05);
 },
 node(v, pan) {
  const g = ac.createGain(),
   p = ac.createStereoPanner();
  p.pan.value = clamp(pan, -1, 1);
  g.connect(p).connect(out);
  if (SEND) {
   const e = ac.createGain();
   e.gain.value = SEND;
   p.connect(e).connect(ECHO);
  }
  return g;
 },
 noise(dur, f, v = 0.5, pan = 0, type = 'lowpass', to, wait = 0) {
  if (!B || !ready()) return;
  const s = ac.createBufferSource(),
   b = ac.createBiquadFilter(),
   g = S.node(0, pan),
   t = ac.currentTime + wait;
  s.buffer = B;
  b.type = type;
  b.frequency.setValueAtTime(f, t);
  if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
  env(g, t, v, 0.004, dur);
  s.connect(b).connect(g);
  s.start(t, Math.random() * max(0, B.duration - dur - 0.02));
  s.stop(t + dur + 0.02);
 },
 tone(f0, f1, dur, v = 0.2, pan = 0, type = 'sawtooth', cut = 700, wait = 0, vib = 0) {
  if (!ready()) return;
  const o = ac.createOscillator(),
   b = ac.createBiquadFilter(),
   g = S.node(0, pan),
   t = ac.currentTime + wait;
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(max(20, f1), t + dur);
  if (vib) {
   const l = ac.createOscillator(),
    lg = ac.createGain();
   l.frequency.value = vib;
   lg.gain.value = f0 * 0.14;
   l.connect(lg).connect(o.frequency);
   l.start(t);
   l.stop(t + dur);
  }
  b.type = 'lowpass';
  b.frequency.value = cut;
  env(g, t, v, dur * 0.12, dur);
  o.connect(b).connect(g);
  o.start(t);
  o.stop(t + dur + 0.02);
 },
 at(x, z) {
  if (x === undefined) return [1, 0];
  const b = nearest(x, z);
  if (!b) return [0.3, 0];
  const bd = hypot(x - b.x, z - b.z);
  return [1 / (1 + bd / 6), clamp(((x - b.x) * cos(b.wyaw || 0) - (z - b.z) * sin(b.wyaw || 0)) / max(bd, 2), -0.9, 0.9)];
 },
 shot(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.5, 6500, 0.85 * v, p, 'lowpass', 160);
  S.tone(150, 34, 0.3, 0.7 * v, p, 'sine');
  S.noise(1.6, 900, 0.22 * v, p * 0.5, 'lowpass', 90, 0.05);
 },
 growl(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.tone(80 + rnd() * 50, 55, 0.9 * k, 0.3 * v, p, 'sawtooth', 560, 0, 23);
  S.noise(0.8 * k, 800, 0.2 * v, p, 'bandpass', 300);
 },
 scream(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.tone(420 * k, 190 * k, 1.2, 0.4 * v, p, 'sawtooth', 2200, 0, 31);
  S.tone(447 * k, 150 * k, 1.1, 0.28 * v, p, 'square', 1500, 0, 27);
  S.noise(1.1, 2600, 0.45 * v, p, 'bandpass', 700);
 },
 /** the two-way radio on the chest of the road worker. Somebody talks, nobody answers. You hear it before you see him */
 radio(x, z, k = 1) {
  const [q, p] = S.at(x, z),
   v = min(1, q * k);
  if (v < 0.03) return;
  S.noise(0.05, 4200, 0.55 * v, p, 'bandpass');
  let t = 0.07;
  // a voice, but no word of it
  for (let i = 3 + ((rnd() * 4) | 0); i--;) {
   const d = 0.07 + rnd() * 0.16;
   S.noise(d, 900 + rnd() * 900, 0.5 * v, p, 'bandpass', 700 + rnd() * 500, t);
   S.tone(150 + rnd() * 60, 120 + rnd() * 50, d, 0.15 * v, p, 'square', 1700, t);
   t += d + rnd() * 0.07;
  }
  S.noise(t + 0.3, 3000, 0.15 * v, p, 'bandpass');
  S.tone(1180, 1180, 0.09, 0.16 * v, p, 'sine', 3000, t + 0.24);
 },
 // the big one, straight in the ears
 jump(k = 1) {
  S.noise(0.16, 9000, 0.9, 0, 'highpass');
  S.tone(980 * k, 240 * k, 1.3, 0.42, -0.3, 'sawtooth', 5200, 0, 43);
  S.tone(1040 * k, 210 * k, 1.35, 0.42, 0.3, 'sawtooth', 4600, 0, 37);
  S.tone(70, 30, 1.6, 0.75, 0, 'sine');
  S.noise(1.3, 3400, 0.55, 0, 'bandpass', 600);
 },
 whisper(pan) {
  for (let i = 0; i < 6; i++) S.noise(0.13 + rnd() * 0.12, 1500 + rnd() * 2600, 0.1 + rnd() * 0.07, pan, 'bandpass', 0, i * 0.17 + rnd() * 0.06);
 },
 /** a wheel goes over something: the spring hits, and what lies about in the back jumps */
 kerb(x, z, k, loose) {
  const [v, p] = S.at(x, z),
   e = v * k * S.ke;
  S.tone(92, 40, 0.15, 0.5 * e, p, 'sine', 400);
  S.noise(0.09, 640, 0.4 * e, p, 'lowpass', 150);
  if (loose)
   for (let i = 0, w = 0.05; i < 1 + k * 4; i++, w += 0.04 + Math.random() * 0.1) S.noise(0.035, 1900 + Math.random() * 2600, 0.09 * e, p, 'bandpass', 0, w);
 },
 step(x, z, s, k = 1) {
  const [v, p] = S.at(x, z),
   [freq, gain] = ground[s] || ground.dirt;
  S.noise(s === 'snow' ? 0.16 : 0.09, freq, gain * v * k, p, s === 'snow' ? 'bandpass' : 'lowpass', freq * 0.4);
  if (s === 'mud' || s === 'sand') S.noise(0.13, s === 'mud' ? 480 : 3900, 0.1 * v * k, p, 'bandpass', 1000, 0.045);
  if (s === 'ice' || s === 'wood') S.tone(s === 'ice' ? 1450 : 260, s === 'ice' ? 920 : 160, 0.08, 0.07 * v * k, p, 'triangle', 2400);
 },
 rear(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.12, 2900, 0.09 * v, p, 'bandpass', 950);
  S.noise(0.09, 1700, 0.08 * v, p, 'bandpass', 2300, 0.1);
  S.noise(0.42, 880, 0.17 * v, p, 'bandpass', 400, 0.16);
  S.noise(0.38, 1550, 0.095 * v, p, 'bandpass', 750, 0.42);
 },
 thud(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.tone(88, 36, 0.24, 0.6 * v * k, p, 'sine');
  S.noise(0.17, 1100, 0.38 * v * k, p, 'lowpass', 150);
 },
 /** for whoever shot: it was the head, or it is over. Always loud enough, also far away */
 felt(x, z, dead, head) {
  const [q, p] = S.at(x, z),
   v = max(0.4, q);
  if (head) {
   S.noise(0.05, 5200, 0.5 * v, p, 'bandpass', 2600);
   S.noise(0.16, 1500, 0.45 * v, p, 'bandpass', 420, 0.02);
  }
  if (dead) {
   S.tone(120, 41, 0.34, 0.5 * v, p, 'sine', 700, 0.03);
   S.noise(0.22, 520, 0.42 * v, p, 'lowpass', 90, 0.05);
  }
 },
 metal(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.thud(x, z, k);
  for (const f of [310, 523, 842]) S.tone(f * (0.9 + rnd() * 0.2), f * 0.8, 0.35 + rnd() * 0.3, 0.09 * v * k, p, 'triangle', 3500);
  S.noise(0.3, 3200, 0.3 * v * k, p, 'bandpass', 900);
 },
 wood(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.12, 2200, 0.5 * v, p, 'bandpass', 500);
  S.noise(0.2, 900, 0.35 * v, p, 'lowpass', 200, 0.05);
 },
 glass(x, z) {
  const [v, p] = S.at(x, z);
  for (let i = 0; i < 7; i++) S.tone(1800 + rnd() * 3400, 1500, 0.18 + rnd() * 0.25, 0.07 * v, p, 'sine', 9000, i * 0.03 * rnd() * 3);
  S.noise(0.25, 6000, 0.4 * v, p, 'highpass');
 },
 boom(x, z) {
  const {v, p, d, top, wait} = S.far(x, z);
  if (d < 60) S.noise(0.07, 6000, 1.1 * v * top, p, 'highpass', 0, wait);
  S.tone(95, 19, 1.8, 1.15 * v, p, 'sine', 400, wait);
  S.tone(190, 42, 0.5, 0.6 * v, p, 'triangle', 600, wait);
  SEND = 0.55;
  S.noise(1.9, 3400 * (0.3 + 0.7 * top), 1.1 * v, p, 'lowpass', 55, wait);
  S.noise(0.7, 900, 0.6 * v, p, 'bandpass', 180, wait + 0.04);
  SEND = null;
  S.noise(3.4, 300, 0.45 * v, p * 0.4, 'lowpass', 45, wait + 0.18); // the rumble after
  if (d < 30)
   for (let i = 0; i < 9; i++)
    S.noise(0.03 + rnd() * 0.06, 900 + rnd() * 2800, (0.05 + rnd() * 0.12) * v, p + (rnd() - 0.5), 'bandpass', 300, wait + 0.5 + rnd() * 1.3);
 },
 thunder(k, wait) {
  if (!S.kw) return;
  k *= S.kw;
  S.noise(3.6, 420, 0.8 * k, rnd() - 0.5, 'lowpass', 50, wait);
  S.tone(52, 28, 2.6, 0.5 * k, 0, 'sine', 200, wait);
  if (k > 0.8) S.noise(0.35, 5000, 0.5 * S.kw, 0, 'lowpass', 300, wait);
 },
 sting() {
  S.tone(62, 47, 2.6, 0.34, 0, 'sawtooth', 240);
  S.tone(311, 292, 1.8, 0.045, -0.4, 'sine', 2000);
  S.tone(329, 300, 1.8, 0.045, 0.4, 'sine', 2000);
 },
 heart(k) {
  S.tone(58, 40, 0.13, 0.45 * k, 0, 'sine');
  S.tone(52, 38, 0.15, 0.35 * k, 0, 'sine', 400, 0.17);
 },
 click(v) {
  if (!ready()) return;
  S.noise(0.006 + rnd() * 0.004, 5200, 0.16 * v, -0.25, 'bandpass');
 },
 horn() {
  S.tone(233, 230, 0.9, 0.3, 0, 'sawtooth', 1300);
  S.tone(277, 274, 0.9, 0.28, 0, 'sawtooth', 1300);
 },
 ui(k = 1) {
  S.noise(0.045, 3000, 0.25 * k, 0, 'bandpass');
 },
 ratchet() {
  S.noise(0.03, 2600, 0.22, 0, 'bandpass');
  S.tone(140, 120, 0.05, 0.12, 0, 'square', 900);
 },
 // ---- hands at the truck ----
 /** a plug goes into its socket: rubber, then it snaps in */
 plug(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.05, 700, 0.3 * v, p, 'lowpass', 260);
  S.noise(0.016, 3600, 0.34 * v, p, 'bandpass', 2200, 0.035);
  S.tone(760, 420, 0.03, 0.12 * v, p, 'square', 3200, 0.035);
 },
 /** a lamp goes into its bowl: thin tin, and the glass rings with it */
 lampin(x, z) {
  const [v, p] = S.at(x, z);
  S.thud(x, z, 0.35);
  S.noise(0.05, 1900, 0.35 * v, p, 'bandpass', 800);
  for (const f of [1420, 2310]) S.tone(f, f * 0.985, 0.32, 0.045 * v, p, 'sine', 6000, 0.01);
 },
 /** tin turns in tin */
 scrub(x, z) {
  const [v, p] = S.at(x, z);
  for (let i = 0; i < 3; i++) S.noise(0.07, 1500 + i * 260, 0.2 * v, p, 'bandpass', 1100, i * 0.085);
 },
 /** the flat hand on tin */
 slap(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.035, 2300, 0.5 * v, p, 'bandpass', 700);
  S.tone(170, 92, 0.09, 0.3 * v, p, 'sine');
  S.tone(640, 610, 0.13, 0.05 * v, p, 'triangle', 3000);
 },
 /** the eye of a door comes down on its hinge */
 hinge(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.thud(x, z, 0.8 * k);
  S.noise(0.045, 1700, 0.5 * v * k, p, 'bandpass', 700);
  for (const f of [233, 391, 655]) S.tone(f, f * 0.97, 0.42, 0.075 * v * k, p, 'triangle', 2600, 0.005);
 },
 /** a blow on a steel pin */
 pin(x, z, k = 1) {
  const [v, p] = S.at(x, z);
  S.noise(0.018, 4300, 0.6 * v, p, 'bandpass', 2600);
  S.tone(150, 70, 0.07, 0.3 * v, p, 'sine');
  for (const f of [1180, 1890, 3120]) S.tone(f * k, f * k * 0.995, 0.3, 0.06 * v, p, 'sine', 8000);
 },
 /** a dry hinge turns */
 creak(x, z) {
  const [v, p] = S.at(x, z);
  S.tone(196, 305, 0.24, 0.055 * v, p, 'sawtooth', 1500, 0, 26);
  S.tone(430, 350, 0.13, 0.03 * v, p, 'sawtooth', 2200, 0.15, 31);
 },
 /** a cab door falls shut: tin, weight, and the lock */
 slam(x, z) {
  const [v, p] = S.at(x, z);
  S.thud(x, z, 1.1);
  S.tone(74, 44, 0.3, 0.4 * v, p, 'sine');
  S.noise(0.13, 900, 0.5 * v, p, 'lowpass', 180);
  S.noise(0.02, 2500, 0.45 * v, p, 'bandpass', 1300, 0.035);
  S.tone(412, 398, 0.22, 0.05 * v, p, 'triangle', 2400, 0.01);
 },
 /** a heavy lift: breath through the teeth, and the chain of the engine */
 strain(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.34, 620, 0.16 * v, p, 'bandpass', 380);
  S.tone(118, 96, 0.3, 0.07 * v, p, 'sawtooth', 520, 0.02, 11);
  for (const w of [0.05, 0.16]) S.noise(0.02, 3100, 0.12 * v, p, 'bandpass', 1500, w);
 },
 /** a dead engine turns over once, spits, and stands still */
 cough(x, z, e) {
  const [v, p] = S.at(x, z),
   k = e === 'diesel' ? 0.8 : e === 'van' ? 1.2 : 1;
  for (const [w, a] of [
   [0, 0.7],
   [0.09, 1],
   [0.19, 0.8],
   [0.33, 0.45]
  ]) {
   S.tone(86 * k, 38 * k, 0.11, 0.42 * v * a, p, 'sawtooth', 420, w);
   S.noise(0.1, 340, 0.5 * v * a, p, 'lowpass', 130, w);
  }
  S.noise(0.4, 900, 0.16 * v, p, 'bandpass', 300, 0.36);
  S.thud(x, z, 0.9);
 },
 /** a tin cap comes off a tank: the thread, a breath of vapour, and it falls on its chain */
 capoff(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.11, 5200, 0.14 * v, p, 'highpass', 0);
  S.tone(1300, 1240, 0.06, 0.09 * v, p, 'triangle', 5000, 0.03);
  for (const w of [0.12, 0.17, 0.25]) S.tone(2100, 2060, 0.05, 0.045 * v, p, 'sine', 7000, w);
 },
 /** and on again: it bites */
 capon(x, z) {
  const [v, p] = S.at(x, z);
  S.noise(0.05, 1500, 0.3 * v, p, 'bandpass', 800);
  S.tone(620, 540, 0.05, 0.16 * v, p, 'square', 2600, 0.02);
 },
 /** petrol runs into a tank. full: how full that is, so far its note has climbed. can: what is left in the can, it gulps slower the emptier it gets */
 pour(x, z, full = 0.5, can = 0.5) {
  const [v, p] = S.at(x, z),
   f = 380 + 520 * full;
  S.noise(0.21, f * (0.92 + 0.16 * rnd()), 0.2 * v, p, 'bandpass', f * 0.55);
  S.tone(150 + 170 * full + 40 * rnd(), 250 + 190 * full, 0.07, 0.085 * v * (0.6 + 0.4 * can), p, 'sine', 900, 0.05);
 },
 /** the last gulp */
 glug(x, z) {
  const [v, p] = S.at(x, z);
  for (const w of [0, 0.1]) S.tone(210, 340, 0.08, 0.13 * v, p, 'sine', 1000, w);
 },
 drip(x, z) {
  const [v, p] = S.at(x, z);
  S.tone(720, 1250, 0.045, 0.1 * v, p, 'sine', 4000);
  S.noise(0.02, 2400, 0.07 * v, p, 'bandpass', 1200);
 },
 // ---- guns ----
 // how a sound arrives from over there: loudness, side, how much top is left, and how late
 far(x, z) {
  if (x === undefined) return {v: 1, p: 0, d: 0, top: 1, wait: 0};
  const [v, p] = S.at(x, z),
   d = max(0, (1 / v - 1) * 6);
  return {v, p, d, top: 1 / (1 + d / 28), wait: min(0.3, d / 340)};
 },
 // one small piece of metal on metal
 clk(f, wait = 0, v = 0.2, pan = 0) {
  S.noise(0.018, f, v, pan, 'bandpass', f * 0.7, wait);
  S.tone(f * 0.21, f * 0.17, 0.045, v * 0.35, pan, 'triangle', f, wait);
 },
 gun(id, x, z) {
  if (id === 'crossbow') {
   const {v, p} = S.far(x, z);
   S.tone(190, 88, 0.16, 0.5 * v, p, 'triangle', 1500);
   S.noise(0.05, 2600, 0.4 * v, p, 'bandpass', 900);
   S.noise(0.16, 700, 0.22 * v, p, 'bandpass', 300, 0.02);
   return;
  }
  if (id === 'nailer') {
   const {v, p} = S.far(x, z);
   S.noise(0.025, 3400, 0.4 * v, p, 'bandpass', 1500);
   S.tone(260, 110, 0.05, 0.35 * v, p, 'triangle', 900);
   S.noise(0.09, 5200, 0.16 * v, p, 'highpass', 3000, 0.025);
   return;
  }
  if (id === 'flaregun') {
   const {v, p} = S.far(x, z);
   S.noise(0.09, 900, 0.8 * v, p, 'lowpass', 200);
   S.tone(120, 60, 0.12, 0.5 * v, p, 'sine', 500);
   S.noise(1.5, 3200, 0.22 * v, p, 'bandpass', 1600, 0.05);
   return;
  }
  if (id === 'flamer') {
   const {v, p} = S.far(x, z);
   S.noise(0.5, 750 + rnd() * 200, 0.5 * v, p, 'lowpass', 260);
   S.noise(0.42, 2400, 0.16 * v, p, 'bandpass', 1200);
   return;
  }
  const q = GUN[id];
  if (!q) {
   S.noise(0.22, 500, 0.3 * S.far(x, z).v, S.far(x, z).p, 'bandpass', 1600);
   return;
  }
  const {v, p, d, top, wait} = S.far(x, z),
   [vol, crack, body, len, sub, tail, echo, act] = q,
   a = v * vol,
   k = 0.94 + rnd() * 0.12;
  SEND = echo * (0.45 + min(1, d / 30));
  if (d < 45) S.noise(0.035, 5200 * k, a * 1.05 * top, p, 'highpass', 0, wait); // the crack
  S.noise(len, crack * k * (0.25 + 0.75 * top), a * 0.8, p, 'lowpass', 150, wait); // the blast
  S.tone(sub * 2.6 * k, sub * 0.6, len * 0.9, a * 0.85, p, 'sine', 900, wait); // the punch in the chest
  S.noise(len * 0.55, body * k, a * 0.55 * (0.4 + 0.6 * top), p, 'bandpass', body * 0.45, wait + 0.008);
  S.noise(tail, 700 * (0.4 + 0.6 * top), a * 0.2, p * 0.5, 'lowpass', 90, wait + 0.05); // what rolls away
  SEND = null;
  if (d > 18) S.noise(tail * 0.8, 420, a * 0.3, -p * 0.6, 'lowpass', 80, wait + 0.16 + d / 900);
  if (d < 14) for (const [f, t, g] of act || []) S.clk(f, t, g * v, p);
 },
 /** n: so many rounds one after the other */
 /** one round goes in */
 round(id) {
  const [q, z] = EACH[id];
  for (const [f, t, g] of q) S.clk(f * (0.96 + rnd() * 0.08), t * z, g);
 },
 reload(id) {
  for (const [f, t, g, slide] of RELOAD[id] || RELOAD.pistol) {
   S.clk(f, t, g);
   if (slide) S.noise(0.11, f * 0.5, g * 0.7, 0, 'bandpass', f, t - 0.09);
  }
 },
 empty() {
  S.clk(3400, 0, 0.3);
  S.clk(1900, 0.05, 0.12);
 },
 ricochet(x, z) {
  const {v, p, wait} = S.far(x, z),
   f = 2300 + rnd() * 1900;
  S.noise(0.03, 6000, 0.5 * v, p, 'highpass', 0, wait);
  SEND = 0.3;
  S.tone(f, f * 0.32, 0.35 + rnd() * 0.3, 0.16 * v, p, 'triangle', 7000, wait + 0.01, 18 + rnd() * 20);
  S.tone(f * 1.51, f * 0.55, 0.22, 0.06 * v, p, 'sine', 9000, wait + 0.01);
  SEND = null;
 },
 impact(kind, x, z) {
  if (!ac || (!preview && (S.iT || 0) > ac.currentTime)) return;
  if (!preview) S.iT = ac.currentTime + 0.035;
  const {v, p, wait} = S.far(x, z);
  if (v < 0.08) return;
  if (kind === 'metal') {
   S.noise(0.05, 4200, 0.3 * v, p, 'bandpass', 0, wait);
   S.tone(700 + rnd() * 900, 500, 0.14, 0.1 * v, p, 'triangle', 4000, wait);
  } else if (kind === 'wood') S.noise(0.07, 1500, 0.35 * v, p, 'bandpass', 400, wait);
  else if (kind === 'glass') for (let i = 0; i < 3; i++) S.tone(2600 + rnd() * 3000, 2000, 0.1, 0.06 * v, p, 'sine', 9000, wait + i * 0.02);
  else if (kind === 'flesh') {
   S.noise(0.09, 700, 0.4 * v, p, 'lowpass', 160, wait);
   S.tone(120, 60, 0.08, 0.25 * v, p, 'sine', 400, wait);
  } else if (kind === 'water') S.noise(0.18, 2400, 0.22 * v, p, 'bandpass', 700, wait);
  else S.noise(0.07, kind === 'stone' ? 2600 : 900, 0.28 * v, p, kind === 'stone' ? 'bandpass' : 'lowpass', 300, wait);
 },
 // ears ringing after a blast: everything goes dull and a thin tone hangs on
 ring() {
  if (!ready() || (!preview && ac.currentTime - ringAt < 2.5)) return;
  const t = ac.currentTime,
   k = G.calm ? 0.3 : 1;
  if (!preview) ringAt = t;
  if (!G.calm && !preview) {
   MUF.frequency.cancelScheduledValues(t);
   MUF.frequency.setValueAtTime(20000, t + 0.12);
   MUF.frequency.exponentialRampToValueAtTime(700, t + 0.3);
   MUF.frequency.exponentialRampToValueAtTime(20000, t + 3.2);
  }
  for (const [f, v, pan] of [
   [5150, 0.055, -0.3],
   [5190, 0.05, 0.3],
   [7300, 0.018, 0]
  ]) {
   const o = ac.createOscillator(),
    g = ac.createGain(),
    p = ac.createStereoPanner();
   o.frequency.value = f;
   p.pan.value = pan;
   env(g, t + 0.1, v * k, 0.08, 3.1);
   o.connect(g).connect(p).connect(ringOut);
   o.start(t + 0.1);
   o.stop(t + 3.3);
  }
 },
 // ---- other engines, up to six ----
 car(i, on, rev, x, z, gas = 0.5, kind = 'van') {
  if (!ac || !L.eng || i < 0 || i > 5) return;
  let e = CARS_[i];
  if (!e || (on && e.kind !== kind)) {
   if (!on) return;
   e?.m.stop(ac.currentTime);
   const p = e?.p || ac.createStereoPanner();
   p.connect(out);
   e = CARS_[i] = {p, kind, m: motor(ac, p, kind, true)};
  }
  const t = ac.currentTime,
   {v, p, top} = S.far(x, z),
   // no two cars at the same revs
   r = clamp(rev || 0, 0, 1.2) * (0.94 + i * 0.025);
  e.m.set(t, max(0.13, r), gas, 0.7 * (1 - top));
  level(e.m, on ? (0.13 + r * 0.06 + gas * 0.03) * v * S.ke : 0, 0.09);
  e.p.pan.setTargetAtTime(p, t, 0.08);
 },
 // ---- using things ----
 open(k) {
  const creak = (f, t, d, v) => S.tone(f, f * 1.5, d, v, 0, 'sawtooth', f * 5, t, 11 + rnd() * 9);
  if (k === 'drawer') {
   S.noise(0.28, 900, 0.22, 0, 'bandpass', 1700);
   S.clk(1200, 0.27, 0.22);
  } else if (k === 'crate') {
   creak(150, 0, 0.4, 0.1);
   S.noise(0.1, 1800, 0.35, 0, 'bandpass', 500, 0.3);
   S.noise(0.25, 500, 0.3, 0, 'lowpass', 150, 0.42);
  } else if (k === 'fridge') {
   S.noise(0.12, 500, 0.35, 0, 'lowpass', 150);
   S.tone(96, 94, 0.9, 0.07, 0, 'sine', 300, 0.1);
   S.clk(900, 0.14, 0.14);
  } else if (k === 'vending') {
   for (let i = 0; i < 3; i++) {
    S.tone(110, 60, 0.12, 0.3, 0, 'sine', 500, i * 0.19);
    S.noise(0.14, 1400, 0.35, 0, 'bandpass', 500, i * 0.19);
   }
   for (let i = 0; i < 4; i++) S.clk(1600 + rnd() * 900, 0.62 + i * 0.07, 0.2);
  } else if (k === 'radio') {
   S.clk(2000, 0, 0.2);
   S.noise(0.8, 2200, 0.16, 0, 'bandpass', 900, 0.05);
   S.tone(600, 1900, 0.5, 0.04, 0, 'sine', 4000, 0.15);
  } else if (k === 'bed') S.noise(0.45, 600, 0.22, 0, 'lowpass', 200);
  else if (k === 'pump') {
   S.clk(1100, 0, 0.3);
   S.noise(0.6, 700, 0.18, 0, 'bandpass', 1200, 0.08);
  } else if (k === 'medbox' || k === 'toolbox') {
   S.clk(3000, 0, 0.25);
   S.clk(2400, 0.13, 0.2);
   creak(240, 0.2, 0.25, 0.06);
   if (k === 'toolbox') for (let i = 0; i < 4; i++) S.tone(900 + rnd() * 1400, 700, 0.14, 0.05, 0, 'triangle', 5000, 0.3 + i * 0.05);
  } else if (k === 'gunsafe') {
   S.clk(1400, 0, 0.3);
   S.clk(1000, 0.16, 0.35);
   S.tone(90, 55, 0.25, 0.3, 0, 'sine', 300, 0.18);
   creak(120, 0.26, 0.55, 0.09);
  } else {
   S.clk(1500, 0, 0.25);
   creak(k === 'door' ? 130 : k === 'wreck' ? 90 : 190, 0.07, k === 'door' ? 0.7 : 0.45, 0.09);
   S.noise(0.16, 800, 0.25, 0, 'lowpass', 200, k === 'door' ? 0.72 : 0.5);
  }
 },
 craft() {
  for (let i = 0; i < 3; i++) {
   const t = i * 0.19;
   S.noise(0.05, 2400, 0.35, -0.15, 'bandpass', 900, t);
   S.tone(520 + i * 40, 470, 0.16, 0.09, -0.15, 'triangle', 3000, t);
  }
  for (let i = 0; i < 5; i++) S.clk(2100, 0.62 + i * 0.055, 0.16, 0.15);
  S.clk(900, 1, 0.35);
 },
 // a person yelling: a rough buzz pushed through two mouth shapes
 // kind: what is shouted has its own tune, so that you can tell with your back to it
 shout(x, z, kind) {
  if (!ready()) return;
  const {v, p, top, wait} = S.far(x, z),
   base = 125 + rnd() * 75;
  SEND = 0.35;
  for (const [t0, dur, up, f1, f2] of WORDS[kind] || WORDS.see) {
   const t = ac.currentTime + wait + t0,
    o = ac.createOscillator(),
    g = S.node(0, p),
    mix = ac.createGain();
   o.type = 'sawtooth';
   o.frequency.setValueAtTime(base * 1.15, t);
   o.frequency.linearRampToValueAtTime(base * up * 1.15, t + dur);
   for (const [f, k] of [
    [f1, 1],
    [f2, 0.7],
    [2600, 0.25 * top]
   ]) {
    const b = ac.createBiquadFilter(),
     bg = ac.createGain();
    b.type = 'bandpass';
    b.frequency.value = f * (0.9 + rnd() * 0.2);
    b.Q.value = 7;
    bg.gain.value = k;
    o.connect(b).connect(bg).connect(mix);
   }
   env(g, t, 1.5 * v, 0.03, dur);
   mix.connect(g);
   o.start(t);
   o.stop(t + dur + 0.05);
   S.noise(dur * 0.6, 1900, 0.07 * v, p, 'bandpass', 900, wait + t0);
  }
  SEND = null;
 },
 storm(level) {
  if (!ac || !B || !L.wind) return;
  if (!L.roar) {
   if (level < 0.01) return;
   const mk = (type, f, q) => {
    const s = ac.createBufferSource(),
     b = ac.createBiquadFilter(),
     g = ac.createGain();
    s.buffer = B;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(out);
    s.start(0, Math.random() * 3);
    return {g, b};
   };
   L.roar = mk('lowpass', 190, 1.1);
   L.hiss = mk('bandpass', 3400, 0.7);
   L.howl = mk('bandpass', 520, 9);
  }
  const t = ac.currentTime,
   k = clamp(level, 0, 1),
   gust = 0.75 + 0.25 * sin(t * 0.9) * sin(t * 0.37 + 1);
  S.set('roar', k * 0.55 * gust);
  S.set('hiss', k * k * 0.16 * gust, 2800 + 900 * sin(t * 1.7));
  S.set('howl', k * 0.22 * max(0, sin(t * 0.53) + 0.4), 430 + 170 * sin(t * 0.31) + 60 * sin(t * 1.3));
 }
};
// volume, blast top, body, length, punch, tail, echo, action clicks [pitch, when, loudness]
const GUN = {
 pistol: [1, 5200, 1100, 0.28, 62, 0.7, 0.22, [[2600, 0.07, 0.12]]],
 revolver: [0.92, 4600, 800, 0.36, 52, 1.2, 0.34],
 sawn: [1.05, 4200, 520, 0.55, 42, 1.6, 0.42],
 shotgun: [
  1,
  4800,
  600,
  0.45,
  46,
  1.5,
  0.4,
  [
   [1100, 0.34, 0.28],
   [1500, 0.5, 0.3]
  ]
 ],
 smg: [0.8, 5600, 1400, 0.16, 70, 0.45, 0.14, [[3000, 0.045, 0.06]]],
 turner: [0.92, 5400, 820, 0.32, 54, 1.2, 0.36, [[2100, 0.2, 0.12]]],
 rifle: [0.82, 6200, 950, 0.28, 56, 1.1, 0.34, [[2400, 0.08, 0.09]]],
 sniper: [
  1.1,
  7000,
  700,
  0.6,
  40,
  2.3,
  0.62,
  [
   [1800, 0.55, 0.24],
   [1200, 0.68, 0.22],
   [1600, 0.86, 0.26]
  ]
 ],
 lmg: [0.95, 4800, 620, 0.22, 46, 0.95, 0.28, [[1500, 0.05, 0.12]]],
 mounted: [0.95, 4400, 520, 0.24, 44, 0.9, 0.28, [[1300, 0.055, 0.14]]],
 cannon: [
  1.25,
  3600,
  320,
  0.7,
  31,
  2.6,
  0.7,
  [
   [2600, 0.12, 0.3],
   [3400, 0.2, 0.2],
   [700, 0.5, 0.3]
  ]
 ],
 launcher: [
  0.7,
  1500,
  240,
  0.3,
  62,
  0.6,
  0.2,
  [
   [900, 0.12, 0.3],
   [1500, 0.3, 0.2]
  ]
 ]
};
// the syllables of a shout: [when, how long, up or down, first and second mouth shape]
const WORDS = {
 see: [
  [0, 0.2, 1.3, 640, 1150],
  [0.25, 0.42, 0.78, 760, 1350]
 ],
 // three short ones on one height
 reload: [
  [0, 0.12, 1.05, 480, 1500],
  [0.17, 0.12, 1.05, 520, 950],
  [0.34, 0.24, 1.0, 400, 1900]
 ],
 // one long one that falls
 down: [[0, 0.8, 0.52, 720, 1050]],
 // low, then high
 round: [
  [0, 0.2, 0.9, 450, 850],
  [0.26, 0.5, 1.5, 420, 900]
 ],
 // two that sink
 out: [
  [0, 0.18, 0.9, 600, 1000],
  [0.24, 0.45, 0.65, 560, 900]
 ],
 // breaks upwards
 last: [
  [0, 0.16, 1.1, 700, 1400],
  [0.2, 0.16, 1.2, 760, 1500],
  [0.4, 0.5, 1.35, 820, 1600]
 ],
 // two short ones, high
 bomb: [
  [0, 0.14, 1.2, 780, 1300],
  [0.2, 0.32, 1.15, 820, 1500]
 ],
 // a question
 lost: [
  [0, 0.13, 0.95, 560, 1200],
  [0.18, 0.13, 0.95, 640, 1000],
  [0.38, 0.4, 1.7, 500, 1400]
 ]
};
// one round after the other: [pitch, when in its turn, loudness], and seconds for each
const EACH = {
 shotgun: [
  [
   [1500, 0.5, 0.2],
   [900, 0.72, 0.32]
  ],
  0.42
 ],
 turner: [
  [
   [2600, 0.55, 0.16],
   [1700, 0.72, 0.26],
   [3100, 0.95, 0.18]
  ],
  0.52
 ]
};
// the sounds of loading: [pitch, when, loudness, slides into place]
const RELOAD = {
 pistol: [
  [1900, 0.05, 0.3],
  [1100, 0.62, 0.34, 1],
  [2400, 0.98, 0.3],
  [1700, 1.08, 0.34]
 ],
 revolver: [
  [1500, 0.05, 0.3],
  [3800, 0.35, 0.14],
  [3300, 0.42, 0.14],
  [3600, 0.5, 0.14],
  [2200, 0.9, 0.18],
  [2300, 1.08, 0.18],
  [2200, 1.26, 0.18],
  [2400, 1.44, 0.18],
  [1300, 1.78, 0.36]
 ],
 crossbow: [
  [900, 0.2, 0.25],
  [1500, 0.45, 0.2, 1],
  [1700, 0.65, 0.2, 1],
  [1300, 0.88, 0.4],
  [2400, 1.45, 0.2]
 ],
 flaregun: [
  [900, 0.05, 0.36],
  [1800, 0.6, 0.22, 1],
  [800, 1.2, 0.42]
 ],
 nailer: [
  [900, 0.2, 0.34],
  [700, 1.1, 0.3, 1],
  [1400, 1.35, 0.34],
  [2600, 1.6, 0.16]
 ],
 lmg: [
  [900, 0.2, 0.4],
  [700, 1.3, 0.35, 1],
  [900, 2.1, 0.4],
  [1300, 2.9, 0.34, 1],
  [1100, 3.1, 0.36]
 ],
 flamer: [
  [700, 0.2, 0.4, 1],
  [2600, 0.6, 0.12, 1],
  [800, 1.5, 0.4],
  [1900, 2.2, 0.25]
 ],
 sawn: [
  [900, 0.05, 0.4],
  [3200, 0.3, 0.16],
  [2700, 0.36, 0.14],
  [1800, 0.72, 0.25, 1],
  [1800, 1.02, 0.25, 1],
  [800, 1.38, 0.45]
 ],
 shotgun: [
  [1700, 0.15, 0.22, 1],
  [1700, 0.55, 0.22, 1],
  [1700, 0.95, 0.22, 1],
  [1700, 1.35, 0.22, 1],
  [1100, 1.85, 0.34, 1],
  [1500, 2.05, 0.36]
 ],
 smg: [
  [1500, 0.08, 0.3],
  [900, 0.3, 0.2, 1],
  [800, 1.05, 0.4, 1],
  [1900, 1.45, 0.25],
  [1300, 1.62, 0.34]
 ],
 rifle: [
  [1700, 0.1, 0.3],
  [1000, 0.75, 0.32, 1],
  [1300, 1.2, 0.3],
  [1800, 1.65, 0.32, 1],
  [1200, 1.8, 0.36]
 ],
 sniper: [
  [1800, 0.1, 0.3],
  [1200, 0.28, 0.28, 1],
  [3000, 0.8, 0.16],
  [2900, 1.2, 0.16],
  [3100, 1.6, 0.16],
  [2800, 2, 0.16],
  [1500, 2.3, 0.3, 1],
  [1100, 2.5, 0.34]
 ],
 mounted: [
  [800, 0.1, 0.45],
  [1300, 0.8, 0.25, 1],
  [2600, 1.3, 0.14],
  [2700, 1.45, 0.14],
  [900, 2.2, 0.45],
  [1200, 2.85, 0.38, 1],
  [1600, 3.1, 0.4]
 ],
 cannon: [
  [900, 0.12, 0.36],
  [3400, 0.5, 0.2],
  [2800, 0.6, 0.2],
  [3700, 0.72, 0.18],
  [2500, 0.86, 0.2],
  [800, 1.55, 0.44]
 ],
 launcher: [
  [1500, 0.2, 0.3],
  [900, 0.7, 0.32, 1],
  [900, 1.3, 0.32, 1],
  [900, 1.9, 0.32, 1],
  [1200, 2.7, 0.4],
  [1700, 3, 0.32]
 ]
};

// Settings can call entry.play() from a button, including before a trip starts.
// Omitted coordinates mean a centred preview at the listener's position.
S.list = [];
function sample(id, name, play) {
 S.list.push({
  id,
  name,
  play() {
   S.init();
   if (!ac || !B) return;
   preview = true;
   try {
    play();
   } finally {
    preview = false;
   }
  }
 });
}
const cues = {
 bark: 'Dog bark',
 whine: 'Dog whine',
 stray: 'Stray growl',
 rasp: 'Rasping throat',
 swell: 'Swelling scream',
 call: 'Caller alarm',
 gurgle: 'Wet growl',
 scrape: 'Claws scraping',
 hum: 'Lantern hum',
 burstwet: 'Infected burst',
 under: 'Under the truck',
 erupt: 'Digger emerging',
 omen: 'Hunt warning',
 shot: 'Gunshot',
 growl: 'Infected growl',
 scream: 'Infected scream',
 jump: 'Sudden scare',
 thud: 'Heavy thud',
 metal: 'Metal crash',
 wood: 'Wood breaking',
 glass: 'Glass breaking',
 boom: 'Explosion',
 sting: 'Spotted',
 horn: 'Truck horn',
 ui: 'Menu button',
 ratchet: 'Ratchet',
 plug: 'Plug going in',
 lampin: 'Lamp going into its bowl',
 scrub: 'Lamp being turned',
 slap: 'Hand on tin',
 hinge: 'Door on its hinge',
 pin: 'Blow on a hinge pin',
 creak: 'Dry hinge',
 slam: 'Cab door shut',
 empty: 'Empty weapon',
 ricochet: 'Bullet ricochet',
 ring: 'Ears ringing',
 craft: 'Making gear',
 shout: 'Raider shout',
 rear: 'Breath and cloth behind you'
};
for (const [id, name] of Object.entries(cues)) sample(id, name, () => S[id]());
for (const [k, n] of Object.entries({
 reload: 'reloading',
 down: 'one is down',
 round: 'going round',
 bomb: 'bomb',
 out: 'out of bullets',
 last: 'running away',
 lost: 'lost you'
}))
 sample('shout-' + k, 'Raider shout, ' + n, () => S.shout(undefined, undefined, k));
sample('stray-alert', 'Stray alarm', () => S.stray(undefined, undefined, 1));
sample('stray-snap', 'Stray bite', () => S.stray(undefined, undefined, 2));
sample('whisper', 'Whisper', () => S.whisper(0));
sample('heart', 'Heartbeat', () => S.heart(1));
sample('click', 'Switch click', () => S.click(1));
sample('clk', 'Metal click', () => S.clk(2000));
sample('thunder', 'Thunder', () => S.thunder(1, 0));
sample('storm', 'Sandstorm', () => S.storm(0.9));
sample('engine', 'Truck engine', () => S.engine(true, 0.65, 0, 'old', 1, 0.8));
sample('car', 'Car engine', () => S.car(0, true, 0.65));
for (const [key, gain] of Object.entries({wind: 0.1, rain: 0.2, roll: 0.25, fire: 0.15, breath: 0.2, radio: 0.1})) {
 sample('loop-' + key, {wind: 'Wind', rain: 'Rain', roll: 'Tyres rolling', fire: 'Fire', breath: 'Breathing', radio: 'Radio static'}[key], () =>
  S.set(key, gain)
 );
}
['Desert sand', 'Forest insects', 'Snow blowing', 'City rumble'].forEach((name, i) => sample('area-' + i, name, () => area(i)));
for (const surface in ground) sample('step-' + surface, 'Step on ' + surface, () => S.step(undefined, undefined, surface));
for (const kind of ['metal', 'wood', 'glass', 'flesh', 'water', 'stone', 'dirt']) sample('hit-' + kind, 'Hit ' + kind, () => S.impact(kind));
for (const kind of ['drawer', 'crate', 'fridge', 'vending', 'radio', 'bed', 'pump', 'medbox', 'toolbox', 'gunsafe', 'door', 'wreck', 'cupboard']) {
 const label = {medbox: 'first aid box', gunsafe: 'gun safe', vending: 'vending machine', toolbox: 'tool box'}[kind] || kind;
 sample('open-' + kind, 'Search ' + label, () => S.open(kind));
}
for (const id in RELOAD) {
 const label =
  {
   sawn: 'double barrel',
   smg: 'submachine gun',
   sniper: 'hunting rifle',
   mounted: 'mounted gun',
   flaregun: 'flare gun',
   lmg: 'machine gun',
   flamer: 'flamethrower'
  }[id] || id;
 sample('gun-' + id, 'Fire ' + label, () => S.gun(id));
 sample('reload-' + id, 'Reload ' + label, () => (EACH[id] ? S.round(id) : S.reload(id)));
}
