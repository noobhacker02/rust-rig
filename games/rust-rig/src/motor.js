// The sound of an engine, made from what an engine does: one puff of exhaust for every cylinder, none quite like the next, through pipes that
// ring in their own note however fast it turns. Built by code when it is first needed, nothing is downloaded.
// Two loops lie on top of each other: the hard one is heard with the pedal down, the soft one with the pedal up.
import {rng, min, max, clamp} from './core.js';

/** n cylinders, turns a minute idling and flat out, un = how uneven, ring = the pipes [Hz, width, how much], clat = clatter of the valves,
 *  turbo = whistle, pop = bangs when you let go, hit = how hard the puffs are */
export const KIND = {
 // six in a row, worn out
 old: {
  n: 6,
  lo: 640,
  hi: 3300,
  un: 0.2,
  ring: [
   [78, 1.5, 1],
   [158, 2.2, 0.75],
   [390, 1.8, 0.42]
  ],
  clat: 0.55,
  turbo: 0,
  pop: 0.5,
  hit: 1
 },
 van: {
  n: 4,
  lo: 780,
  hi: 4400,
  un: 0.09,
  ring: [
   [104, 1.6, 0.8],
   [232, 2, 0.7],
   [610, 1.7, 0.5]
  ],
  clat: 0.4,
  turbo: 0,
  pop: 0.12,
  hit: 0.8
 },
 // a bus: slow, knocks, whistles
 diesel: {
  n: 6,
  lo: 540,
  hi: 2350,
  un: 0.12,
  ring: [
   [60, 1.5, 1],
   [122, 2, 0.8],
   [300, 1.6, 0.5]
  ],
  clat: 1,
  turbo: 1,
  pop: 0,
  hit: 1.25
 },
 v8: {
  n: 8,
  lo: 660,
  hi: 4300,
  un: 0.46,
  ring: [
   [70, 1.6, 1],
   [146, 2.2, 0.9],
   [350, 2, 0.5]
  ],
  clat: 0.25,
  turbo: 0,
  pop: 1,
  hit: 1.15
 }
};
/** which engine sits in which car. The others have the thin one */
export const NOTE = {pickup: 'old', crew: 'v8', muscle: 'v8', jeep: 'old', box: 'diesel', bus: 'diesel', tanker: 'diesel'};
const BASE = 1500, // turns a minute the loops are made for
 ROUNDS = 12; // so many different rounds until it repeats
/** the puffs of one engine as a loop. hard: the pedal is down */
export function puffs(ac, K, hard) {
 const R = rng(K.n * 7 + (hard ? 3 : 0)),
  sr = ac.sampleRate,
  round = 120 / BASE,
  N = Math.round(round * ROUNDS * sr),
  B = ac.createBuffer(1, N, sr),
  a = B.getChannelData(0),
  // each cylinder has its own strength and comes a little early or late, always the same: that is the burble
  own = Array.from({length: K.n}, () => [1 - K.un * R() * 1.3, (R() - 0.5) * K.un * 0.5]),
  up = (hard ? 0.0007 : 0.0019) * sr,
  down = (hard ? 0.0034 : 0.0052) * sr,
  len = Math.round(0.03 * sr);
 let last = 0;
 for (let c = 0; c < ROUNDS; c++)
  for (let i = 0; i < K.n; i++) {
   const [s, late] = own[i],
    at = Math.round(((c + (i + late + (R() - 0.5) * 0.05) / K.n) * round + 0.004) * sr),
    v = s * (1 + (R() - 0.5) * (hard ? 0.16 : 0.34));
   for (let k = 0; k < len; k++) {
    // a blow, then the air is sucked back a little
    const p = (1 - Math.exp(-k / up)) * Math.exp(-k / down) - 0.34 * (1 - Math.exp(-k / (up * 5))) * Math.exp(-k / (down * 2.4)),
     q = R() - 0.5;
    last += (q - last) * (hard ? 0.6 : 0.25);
    a[(((at + k) % N) + N) % N] += v * (p + last * (hard ? 0.85 : 0.4) * Math.exp(-k / (down * 0.9)));
   }
   // the valve shuts: a tick, away from the puff
   if (K.clat) {
    const t = at + Math.round((round / K.n) * 0.47 * sr);
    for (let k = 0; k < 0.004 * sr; k++) a[(t + k) % N] += (R() - 0.5) * K.clat * (hard ? 0.16 : 0.3) * Math.exp(-k / (0.0009 * sr));
   }
  }
 // the middle at nothing, the top at one
 let m = 0,
  t = 0;
 for (let i = 0; i < N; i++) m += a[i];
 m /= N;
 for (let i = 0; i < N; i++) t = max(t, Math.abs((a[i] -= m)));
 for (let i = 0; i < N; i++) a[i] /= t || 1;
 return B;
}
const curve = (() => {
 const c = new Float32Array(257);
 for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 2.2) / Math.tanh(2.2);
 return c;
})();
const made = new Map();
/** the two loops of a kind, soft and hard. Made once */
export function loopsOf(ac, kind) {
 const id = kind + ac.sampleRate;
 let l = made.get(id);
 if (!l) made.set(id, (l = [puffs(ac, KIND[kind] || KIND.old, false), puffs(ac, KIND[kind] || KIND.old, true)]));
 return l;
}
/** One engine that runs. small: a car on the road, with half the parts. set() is told the state as often as you like */
export function motor(ac, out, kind, small = false) {
 const K = KIND[kind] || KIND.old,
  loops = loopsOf(ac, kind),
  end = ac.createGain(),
  soft = ac.createGain(),
  hard = ac.createGain(),
  bend = ac.createWaveShaper(),
  low = ac.createBiquadFilter(),
  src = [],
  all = [end, soft, hard, bend, low];
 end.gain.value = soft.gain.value = hard.gain.value = 0;
 bend.curve = curve;
 low.type = 'lowpass';
 low.Q.value = 0.4;
 low.frequency.value = 500;
 for (const [i, g] of [soft, hard].entries()) {
  const s = ac.createBufferSource();
  s.buffer = loops[i];
  s.loop = true;
  s.connect(g).connect(bend);
  s.start(0, i * 0.013);
  src.push(s);
 }
 // the pipes: what they ring at stays, whatever the revs do. A little goes past them
 const past = ac.createGain();
 past.gain.value = 0.42;
 bend.connect(past).connect(low);
 all.push(past);
 for (const [f, q, v] of small ? K.ring.slice(1) : K.ring) {
  const b = ac.createBiquadFilter(),
   g = ac.createGain();
  b.type = 'bandpass';
  b.frequency.value = f;
  b.Q.value = q;
  g.gain.value = v;
  bend.connect(b).connect(g).connect(low);
  all.push(b, g);
 }
 low.connect(end).connect(out);
 const M = {
  kind,
  /** how loud: whoever owns it sets this */
  g: end,
  /** t when, rev 0 to 1 (0.15 idles), gas 0 to 1, dull 0 to 1: walls between it and the ear */
  set(t, rev, gas, dull = 0) {
   const r = clamp((rev - 0.15) / 0.85, -0.35, 1.15),
    // when idling it never turns quite evenly
    wob = r < 0.12 ? 1 + 0.018 * Math.sin(t * 5.1) * Math.sin(t * 1.7) : 1,
    k = ((K.lo + (K.hi - K.lo) * r) / BASE) * wob,
    g = clamp(gas, 0, 1);
   for (const s of src) s.playbackRate.setTargetAtTime(max(0.16, k), t, 0.045);
   hard.gain.setTargetAtTime(K.hit * g * (0.55 + 0.45 * min(1, max(0, r))), t, 0.05);
   soft.gain.setTargetAtTime(0.8 - 0.4 * g, t, 0.07);
   low.frequency.setTargetAtTime((330 + 1100 * max(0, r) + g * (1250 + 2100 * max(0, r))) * (1 - 0.6 * dull), t, 0.06);
  },
  stop(t) {
   end.gain.setTargetAtTime(0, t, 0.06);
   for (const s of src) s.stop(t + 0.5);
   setTimeout(() => all.forEach(n => n.disconnect()), 700);
  }
 };
 return M;
}
/** how loud the truck is: quiet when it stands, so that the night can be heard */
export const loudOf = (rev, gas) => 0.27 + 0.02 * clamp((rev - 0.15) / 0.85, 0, 1) + 0.03 * gas;
/** puffs a second: what the ear takes for the note */
export const puffHz = (kind, rev) => {
 const K = KIND[kind] || KIND.old;
 return (((K.lo + (K.hi - K.lo) * clamp((rev - 0.15) / 0.85, -0.35, 1.15)) / 60) * K.n) / 2;
};
