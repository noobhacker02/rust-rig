// Steps, bumps, breaking, giggles are recorded (recorded.js), the rest is calculated here. You hear where it comes from; a wall in between makes it dull.
import {rayWall} from './world.js';
import REC from './recorded.js';
let ac, out, loops = [];
const B = {};
export const ear = {p: {x: 0, y: 5, z: 0}, vol: 0.8};
const TAU = Math.PI * 2, N = () => Math.random() * 2 - 1;
const make = (len, f) => {
 const n = (len * ac.sampleRate) | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = {a: 0, b: 0, c: 0};
 for (let i = 0; i < n; i++) d[i] = Math.max(-1, Math.min(1, f(i / ac.sampleRate, s, i / n)));
 // no click at the end
 for (let i = 0; i < 200 && i < n; i++) d[n - 1 - i] *= i / 200;
 return b;
};
/** noise that only keeps what is below k (0 to 1) */
const low = (s, k, n = 'a') => (s[n] += (N() - s[n]) * k);
const ring = (t, f, d) => Math.sin(TAU * f * t) * Math.exp(-t * d);
const tone = (t, a, b, l) => Math.sin(TAU * (a * t + ((b - a) * t * t) / (2 * l)));
/** the loudest 50 thousandths of a second */
const loud = b => { const d = b.getChannelData(0), n = (b.sampleRate * 0.05) | 0; let m = 0; for (let i = 0; i < d.length; i += n >> 1) { let q = 0; for (let j = i; j < i + n && j < d.length; j++) q += d[j] * d[j]; m = Math.max(m, q / n); } return Math.sqrt(m); };
const peaks = d => { let m = 0.01; for (const x of d) m = Math.max(m, Math.abs(x)); return [m]; };
/** which recorded sounds are in use, and how much louder or quieter they were made */
export const recorded = {};
export const start = () => {
 if (ac) return ac.resume();
 ac = new (window.AudioContext || window.webkitAudioContext)();
 const c = ac.createDynamicsCompressor(); c.connect(ac.destination);
 out = ac.createGain(); out.gain.value = ear.vol; out.connect(c);
 for (let i = 0; i < 4; i++) {
  const f = 88 + i * 13;
  B['stepWood' + i] = make(0.2, (t, s) => (low(s, 0.12) * 1.8 * Math.exp(-t * 60) + ring(t, f, 34) * 0.7 + ring(t, f * 3.3, 60) * 0.25 + (t > 0.045 ? ring(t - 0.045, f * 1.7, 50) * 0.3 : 0)) * 0.9);
  // a tap on water: a small slap, then a drop that rises
  { const q = 430 + i * 70; B['drip' + i] = make(0.3, (t, s) => low(s, 0.35) * 1.1 * Math.exp(-t * 75) + Math.sin(6.283 * (q * t + 2100 * t * t)) * 0.55 * Math.exp(-t * 24) * Math.min(1, t * 150) + (t > 0.075 ? Math.sin(6.283 * (q * 1.7 * (t - 0.075) + 3800 * (t - 0.075) ** 2)) * 0.32 * Math.exp(-(t - 0.075) * 34) : 0)); }
  B['stepRug' + i] = make(0.18, (t, s) => low(s, 0.05) * 3 * Math.exp(-t * 34) * Math.min(1, t * 200));
  B['wood' + i] = make(0.4, (t, s) => low(s, 0.25) * Math.exp(-t * 50) + ring(t, 150 + i * 32, 22) * 0.6 + ring(t, 390 + i * 60, 34) * 0.35 + (t > 0.09 ? ring(t - 0.09, 210 + i * 30, 40) * 0.35 : 0));
  B['glass' + i] = make(0.35, t => ring(t, 1400 + i * 260, 16) * 0.35 + ring(t, 2650 + i * 330, 24) * 0.25 + ring(t, 4100, 40) * 0.15);
  B['metal' + i] = make(0.6, t => ring(t, 520 + i * 90, 9) * 0.35 + ring(t, 1310 + i * 120, 12) * 0.28 + ring(t, 2470, 18) * 0.16);
  B['pan' + i] = B['metal' + i]; B['crash' + i] = make(0.8, (t, s) => N() * Math.exp(-t * 26) * 0.6 + [0, 0.03, 0.07, 0.12, 0.2, 0.31].reduce((a, o, j) => a + (t > o ? ring(t - o, 1900 + j * 410, 18) * 0.22 + ring(t - o, 3300 + j * 270, 28) * 0.16 : 0), 0));
  B['soft' + i] = make(0.25, (t, s) => low(s, 0.04) * 4 * Math.exp(-t * 26) + ring(t, 74 + i * 8, 26) * 0.5);
  B['giggle' + i] = make(0.95, (t, s) => { const k = (t * (6 + i * 0.5)) % 1, f = 620 + i * 60 - t * 160; s.b += (f * (1 + 0.25 * Math.sin(k * Math.PI))) / ac.sampleRate; return Math.sin(TAU * s.b + Math.sin(TAU * s.b * 2) * 0.6) * Math.max(0, Math.sin(k * Math.PI)) ** 1.5 * 0.4 * (1 - t); });
 }
 const bang = (len, k, f, d) => make(len, (t, s) => { const n = low(s, Math.max(0.03, k * Math.exp(-t * 9))); return Math.tanh((n * 7 * Math.exp(-t * d) + tone(t, f, f * 0.35, len) * 1.6 * Math.exp(-t * 14) + (t < 0.004 ? N() * 2 : 0)) * 1.3) * 0.95; });
 B.shotgun = bang(1.1, 0.7, 120, 6.5); B.revolver = bang(0.8, 0.95, 190, 10); B.rifle = bang(1.2, 0.85, 150, 7); B.tommy = bang(0.35, 0.95, 230, 17); B.blunder = bang(1.4, 0.6, 85, 5);
 B.lever = make(0.9, (t, s) => low(s, 0.4) * 1.4 * Math.exp(-t * 40) + ring(t, 96, 12) * 0.8 + ring(t, 410, 9) * 0.3 + (t > 0.22 ? low(s, 0.3, 'b') * Math.exp(-(t - 0.22) * 30) + ring(t - 0.22, 62, 7) * 0.9 : 0) + Math.sin(TAU * 60 * t) * 0.12 * Math.exp(-t * 3) * (N() * 0.5 + 0.7));
 B.tick = make(0.08, (t, s) => low(s, 0.6) * Math.exp(-t * 90) + ring(t, 900, 70) * 0.4);
 B.click = make(0.06, (t, s) => N() * Math.exp(-t * 160) * 0.5 + ring(t, 2100, 90) * 0.3);
 B.shell = make(0.22, (t, s) => N() * Math.exp(-t * 90) * 0.35 + (t > 0.08 ? N() * Math.exp(-(t - 0.08) * 70) * 0.5 + ring(t - 0.08, 700, 50) * 0.3 : 0));
 B.pump = make(0.4, (t, s) => low(s, 0.5) * Math.exp(-t * 50) * 0.9 + ring(t, 540, 40) * 0.3 + (t > 0.17 ? low(s, 0.6, 'b') * Math.exp(-(t - 0.17) * 50) + ring(t - 0.17, 760, 40) * 0.35 : 0));
 B.pop = make(0.4, (t, s) => tone(t, 320, 900, 0.12) * Math.exp(-t * 26) * 0.7 + N() * 0.12 * Math.exp(-t * 12));
 B.boing = make(0.7, (t, s) => { s.b += (210 + 130 * Math.sin(t * 46) * Math.exp(-t * 4) + t * 170) / ac.sampleRate; return Math.sin(TAU * s.b) * Math.exp(-t * 5) * 0.5; });
 B.hit = make(0.16, (t, s) => tone(t, 900, 500, 0.16) * Math.exp(-t * 26) * 0.6);
 B.whirr = make(0.5, (t, s) => (Math.sin(TAU * 90 * t + 2 * Math.sin(TAU * 31 * t)) * 0.25 + ring(t, 640, 9) * 0.2) * Math.sin(Math.PI * t * 2));
 const song = (notes, w) => make(notes.length * w + 1.2, t => notes.reduce((a, f, i) => (t > i * w && f ? a + (ring(t - i * w, f, 3) + ring(t - i * w, f * 2, 5) * 0.4) * 0.28 : a), 0));
 B.win = song([392, 494, 587, 784], 0.13); B.lose = song([392, 370, 311, 233], 0.2); B.bell = song([146, 0, 146], 0.55); B.finale = song([220, 220, 262, 330, 440, 523], 0.11);
 { const h = [523, 659, 784, 659, 880, 784, 659, 523, 587, 698, 880, 698, 988, 880, 698, 587]; B.dance = song([...h, ...h, 1047, 784, 1047, 0, 1047], 0.135); const r = [147, 147, 294, 0, 147, 175, 147, 0, 131, 131, 262, 0, 147, 220, 147, 0]; B.robo = make(9, (t, s) => { const i = Math.floor(t / 0.19), f = [...r, ...r][i] || 0, k = (t % 0.19) / 0.19; s.b += f / ac.sampleRate; return f ? (s.b % 1 < 0.5 ? 0.16 : -0.16) * Math.exp(-k * 2.5) + (i % 2 ? 0 : N() * 0.12 * Math.exp(-k * 14)) : 0; }); }
 B.fire = make(3, (t, s) => low(s, 0.02) * 1.3 + (Math.random() < 0.0009 ? (s.b = 1) : (s.b *= 0.985)) * N() * 0.7);
 B.clock = make(2, (t, s) => { const k = t % 1; return low(s, 0.6) * Math.exp(-k * 160) * 0.7 + ring(k, t > 1 ? 1150 : 1500, 70) * 0.5; });
 B.wind = make(6, (t, s) => { low(s, 0.02); s.b += (s.a - s.b) * 0.03; return s.b * 5 * (0.35 + 0.3 * Math.sin((TAU * t) / 6) ** 2); });
 // the recorded ones take over as soon as they are unpacked, as loud as the calculated ones they replace: then nobody is heard further than the rules say
 for (const [k, bytes] of Object.entries(REC)) ac.decodeAudioData(bytes.slice().buffer).then(b => { if (!B[k]) return; const d = b.getChannelData(0), f = Math.min(4, loud(B[k]) / (loud(b) || 1), 1 / Math.max(...peaks(d))); for (let i = 0; i < d.length; i++) d[i] *= f; recorded[k] = f; B[k] = b; }, () => {});
 loop('wind', null, 0.3); loop('fire', {x: 57, y: 2, z: 20}, 0.5, 46); loop('clock', {x: 24, y: 6, z: 8.5}, 0.22, 30); loop('clock', {x: -20, y: 6, z: 6}, 0.22, 30);
};
const pan = (p, range) => { const n = ac.createPanner(); n.panningModel = 'HRTF'; n.distanceModel = 'linear'; n.refDistance = 2; n.maxDistance = range; n.rolloffFactor = 1; n.positionX.value = p.x; n.positionY.value = p.y; n.positionZ.value = p.z; return n; };
const loop = (k, p, v, range) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[k]; s.loop = true; g.gain.value = v; s.connect(g); if (p) { const n = pan(p, range); g.connect(n); n.connect(out); } else g.connect(out); s.start(); loops.push(s); };
const MANY = /^(drip|stepWood|stepRug|wood|glass|metal|pan|crash|soft|giggle)$/;
/** p: where, or nothing for a sound in your own head. range: so far away it is silent */
export const play = (k, p, vol = 1, range = 80, rate = 1) => {
 if (!ac || ac.state !== 'running') return;
 const s = ac.createBufferSource(), g = ac.createGain();
 s.buffer = B[MANY.test(k) ? k + ((Math.random() * 4) | 0) : k];
 if (!s.buffer) return console.error('no sound ' + k);
 s.playbackRate.value = rate * (p ? 0.94 + Math.random() * 0.12 : 1); g.gain.value = vol; s.connect(g);
 if (p) {
  const d = Math.hypot(p.x - ear.p.x, p.y - ear.p.y, p.z - ear.p.z);
  if (d > range) return;
  let last = g;
  if (d > 3 && rayWall(ear.p, p)) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 750; g.gain.value = vol * 0.75; g.connect(f); last = f; }
  const n = pan(p, range); last.connect(n); n.connect(out);
 } else g.connect(out);
 s.start();
};
export const listen = (p, f) => {
 ear.p = {x: p.x, y: p.y, z: p.z};
 if (!ac) return;
 out.gain.value = ear.vol;
 const l = ac.listener;
 if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
 else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, 0, 1, 0); }
};
export const has = k => !!(B[k] || B[k + '0']);
