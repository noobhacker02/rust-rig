// The sound of the engines, drawn into a buffer and measured. node test/motor.cjs [wav]  wav: also writes test/out/engine-old.wav and engine-new.wav
const L = require('./lib.cjs'),
 fs = require('fs'),
 path = require('path');
L.run(async b => {
 const p = await L.page(b, 200, 120, 3);
 const r = await p.evaluate(async () => {
  const SR = 44100,
   out = {},
   bad = [];
  // what was there before: two tones behind one filter
  const plain = (ac, t0, f) => {
   const o1 = ac.createOscillator(),
    o2 = ac.createOscillator(),
    lp = ac.createBiquadFilter(),
    g = ac.createGain();
   o1.type = 'sawtooth';
   o2.type = 'square';
   lp.type = 'lowpass';
   o1.connect(lp);
   o2.connect(lp);
   lp.connect(g).connect(ac.destination);
   g.gain.value = 0;
   for (let t = t0; t < f.length / 60; t += 1 / 60) {
    const q = f(t),
     hz = 34 + q.rev * 62;
    o1.frequency.setTargetAtTime(hz, t, 0.06);
    o2.frequency.setTargetAtTime(hz * 0.5 + 0.4, t, 0.06);
    lp.frequency.setTargetAtTime(170 + q.rev * 520, t, 0.08);
    g.gain.setTargetAtTime(0.13 + q.rev * 0.09, t, 0.07);
   }
   o1.start();
   o2.start();
  };
  const draw = async (sec, how, kind, f) => {
   const ac = new OfflineAudioContext(1, SR * sec, SR);
   if (how === 'plain') {
    f.length = undefined;
    const g = Object.assign(t => f(t), {});
    Object.defineProperty(g, 'length', {value: sec * 60});
    plain(ac, 0, g);
   } else {
    const m = rig.motor(ac, ac.destination, kind, how === 'small');
    for (let t = 0; t < sec; t += 1 / 60) {
     const q = f(t);
     m.set(t, q.rev, q.gas, 0);
     m.g.gain.setTargetAtTime(rig.loudOf(q.rev, q.gas), t, 0.07);
    }
   }
   return (await ac.startRendering()).getChannelData(0);
  };
  const rms = (a, s, e) => {
   let x = 0;
   for (let i = (s * SR) | 0; i < e * SR; i++) x += a[i] * a[i];
   return Math.sqrt(x / ((e - s) * SR));
  };
  // loudness as an ear has it: low notes count less (A curve, roughly, by a high pass at 200 and a shelf)
  const ear = async a => {
   const ac = new OfflineAudioContext(1, a.length, SR),
    s = ac.createBufferSource(),
    B = ac.createBuffer(1, a.length, SR);
   B.copyToChannel(a, 0);
   s.buffer = B;
   const h1 = ac.createBiquadFilter(),
    h2 = ac.createBiquadFilter();
   h1.type = h2.type = 'highpass';
   h1.frequency.value = 110;
   h2.frequency.value = 420;
   h2.Q.value = 0.3;
   s.connect(h1).connect(h2).connect(ac.destination);
   s.start();
   return (await ac.startRendering()).getChannelData(0);
  };
  // strength of single notes
  const note = (a, s, e, hz) => {
   let re = 0,
    im = 0;
   const n0 = (s * SR) | 0,
    n1 = (e * SR) | 0;
   for (let i = n0; i < n1; i++) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - n0)) / (n1 - n0));
    re += a[i] * w * Math.cos((2 * Math.PI * hz * i) / SR);
    im += a[i] * w * Math.sin((2 * Math.PI * hz * i) / SR);
   }
   return Math.hypot(re, im) / (n1 - n0);
  };
  // the middle of all it is made of, in Hz
  const bright = (a, s, e) => {
   let up = 0,
    all = 0;
   for (let hz = 30; hz < 5000; hz *= 1.06) {
    const v = note(a, s, Math.min(e, s + 0.4), hz) ** 2 * hz;
    up += v * hz;
    all += v;
   }
   return up / all;
  };
  const db = x => 20 * Math.log10(x);
  const idle = () => ({rev: 0.16, gas: 0}),
   full = () => ({rev: 0.8, gas: 1}),
   coast = () => ({rev: 0.8, gas: 0});
  const o0 = await draw(2, 'plain', '', idle),
   o1 = await draw(2, 'plain', '', full),
   e0 = rms(await ear(o0), 0.6, 1.9),
   e1 = rms(await ear(o1), 0.6, 1.9);
  out.before = {
   'idle, loud': +db(rms(o0, 0.6, 1.9)).toFixed(1),
   'full, loud': +db(rms(o1, 0.6, 1.9)).toFixed(1),
   'bright idle': Math.round(bright(o0, 0.8, 1.6)),
   full: Math.round(bright(o1, 0.8, 1.6))
  };
  for (const k of ['old', 'van', 'diesel', 'v8']) {
   const t = performance.now();
   rig.puffs(new OfflineAudioContext(1, 10, SR), {n: 8, un: 0.3, clat: 1}, true);
   const ms = performance.now() - t,
    a = await draw(2, 'big', k, idle),
    f = await draw(2, 'big', k, full),
    c = await draw(2, 'big', k, coast),
    A = await ear(a),
    F = await ear(f);
   // is the note the one of the puffs? the strongest within half a tone up and down
   let best = 0,
    at = 0;
   const hz = rig.puffHz(k, 0.8);
   for (let q = hz * 0.8; q < hz * 1.25; q *= 1.004) {
    const v = note(f, 0.7, 1.7, q);
    if (v > best) ((best = v), (at = q));
   }
   let top = 0,
    jump = 0;
   for (const x of [a, f, c])
    for (let i = SR * 0.3; i < x.length; i++) ((top = Math.max(top, Math.abs(x[i]))), (jump = Math.max(jump, Math.abs(x[i] - x[i - 1]))));
   const o = (out[k] = {
    'puffs a second': [Math.round(hz), Math.round(at)].join(' / '),
    'idle to before, dB': +(db(rms(A, 0.6, 1.9)) - db(e0)).toFixed(1),
    'full to before': +(db(rms(F, 0.6, 1.9)) - db(e1)).toFixed(1),
    'full to idle': +(db(rms(F, 0.6, 1.9)) - db(rms(A, 0.6, 1.9))).toFixed(1),
    'bright idle/coast/full': [a, c, f].map(x => Math.round(bright(x, 0.8, 1.6))).join(' '),
    top: +top.toFixed(2),
    'biggest step': +jump.toFixed(3),
    'ms to make': +ms.toFixed(1)
   });
   if (Math.abs(at / hz - 1) > 0.03) bad.push(k + ': the note is not the one of its puffs: ' + o['puffs a second']);
   if (top > 0.9) bad.push(k + ': too loud for the scale: ' + top.toFixed(2));
  }
  // a step of an infected right behind somebody who stands four metres from the idling truck: it has to stand out where steps are, 500 to 4000 Hz
  {
   // twenty steps, each out of other noise: a single one is louder or softer by luck, 2 dB up or down
   const N = 20,
    ac = new OfflineAudioContext(1, SR * (0.3 + N * 0.2), SR),
    B = ac.createBuffer(1, SR * 5, SR),
    w = B.getChannelData(0);
   for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
   for (let i = 0; i < N; i++) {
    const n = ac.createBufferSource(),
     lp = ac.createBiquadFilter(),
     g = ac.createGain(),
     t = 0.1 + i * 0.2;
    n.buffer = B;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, t);
    lp.frequency.exponentialRampToValueAtTime(248, t + 0.09);
    // (like step() in sound.js on earth, two metres away)
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22 * 0.75, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    n.connect(lp).connect(g).connect(ac.destination);
    n.start(t, i * 0.2, 0.11);
   }
   const s = (await ac.startRendering()).getChannelData(0),
    // only what lies between 500 and 4000
    band = async a => {
     const x = new OfflineAudioContext(1, a.length, SR),
      q = x.createBufferSource(),
      b = x.createBuffer(1, a.length, SR),
      h = [500, 500].map(f => Object.assign(x.createBiquadFilter(), {type: 'highpass'})),
      l = x.createBiquadFilter();
     b.copyToChannel(a, 0);
     q.buffer = b;
     h.forEach(k => (k.frequency.value = 500));
     l.frequency.value = 4000;
     q.connect(h[0]).connect(h[1]).connect(l).connect(x.destination);
     q.start();
     return (await x.startRendering()).getChannelData(0);
    },
    of = await band(s),
    step = Math.sqrt(Array.from({length: N}, (_, i) => rms(of, 0.1 + i * 0.2, 0.15 + i * 0.2) ** 2).reduce((a, b) => a + b) / N);
   for (const k of ['old', 'van', 'diesel', 'v8']) {
    // four metres away
    const e = rms(await band(await draw(3, 'big', k, idle)), 0.6, 2.9) * 0.6,
     dB = db(step / e);
    out[k]['a step stands out by, dB'] = +dB.toFixed(1);
    if (dB < 6) bad.push(k + ': the idling engine hides the steps behind you, ' + dB.toFixed(1) + ' dB');
   }
  }
  // a start through the gears, for a picture and for the ear
  const run = t => {
   const g = [
    [0, 1, 0.16, 0.16, 0],
    [1, 1.9, 0.25, 0.95, 1],
    [1.9, 2.15, 0.95, 0.58, 0],
    [2.15, 3.5, 0.58, 0.95, 1],
    [3.5, 3.75, 0.95, 0.66, 0],
    [3.75, 5.6, 0.66, 0.95, 1],
    [5.6, 5.85, 0.95, 0.75, 0],
    [5.85, 7.4, 0.75, 0.9, 1],
    [7.4, 9, 0.9, 0.5, 0],
    [9, 10, 0.5, 0.16, 0]
   ].find(q => t < q[1]) || [0, 1, 0.16, 0.16, 0];
   const u = Math.min(1, (t - g[0]) / (g[1] - g[0]));
   return {rev: g[2] + (g[3] - g[2]) * u, gas: g[4]};
  };
  const wav = {};
  for (const [n, how, k] of [
   ['before', 'plain', ''],
   ['old', 'big', 'old'],
   ['van', 'big', 'van'],
   ['diesel', 'big', 'diesel'],
   ['v8', 'big', 'v8']
  ])
   wav[n] = Array.from(await draw(10, how, k, run), x => Math.round(Math.max(-1, Math.min(1, x)) * 32767));
  return {out, bad, wav, SR};
 });
 console.log(JSON.stringify(r.out, null, 1).replace(/\n\s{2,}/g, ' '));
 for (const x of r.bad) L.fail(x);
 if (process.argv[2] === 'wav')
  for (const n in r.wav) {
   const d = Buffer.alloc(44 + r.wav[n].length * 2);
   d.write('RIFF', 0);
   d.writeUInt32LE(36 + r.wav[n].length * 2, 4);
   d.write('WAVEfmt ', 8);
   d.writeUInt32LE(16, 16);
   d.writeUInt16LE(1, 20);
   d.writeUInt16LE(1, 22);
   d.writeUInt32LE(r.SR, 24);
   d.writeUInt32LE(r.SR * 2, 28);
   d.writeUInt16LE(2, 32);
   d.writeUInt16LE(16, 34);
   d.write('data', 36);
   d.writeUInt32LE(r.wav[n].length * 2, 40);
   r.wav[n].forEach((v, i) => d.writeInt16LE(v, 44 + i * 2));
   fs.writeFileSync(path.join(__dirname, 'out', 'engine-' + n + '.wav'), d);
  }
});
