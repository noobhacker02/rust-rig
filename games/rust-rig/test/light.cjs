// The light, what has to stay: lit things read at once, what no lamp reaches is only guessed, eyes get used to it in seconds.
//   node test/light.cjs        everything (3 minutes)
//   node test/light.cjs 1/2    one half of it
//   GAME=old.html              another build that lies in test/out
// "was" is the game before the light was made new (29 Dec 2026). Pictures of the same places: test/lightview.cjs
const L = require('./lib.cjs'),
 {inPage} = require('./lightview.cjs');
const W = 640,
 H = 360,
 // who stands 8 m off in the torch: so many times brighter or darker than what is right behind
 STAND = {'infected-torch': [4.6, 3.9], 'infected-desert': [2.8, 2.2], 'infected-snow': [2.1, 2.1], 'infected-city': [4, 2.9]},
 // how far everybody sees: a rule of the game (hunts, raiders, where they come from), no matter what the picture looks like
 SIGHT = {'-100 clear': 44, '-100 haze': 35.1, '420 rain': 23, '420 mist': 14.6, '800 snow': 22.7, '800 blizzard': 10.7, '1092 fog': 13.9, '1092 ash': 29.3};
L.run(async b => {
 if (!process.env.GAME) L.build();
 const p = await L.page(b, W, H, 5),
  part = (process.argv[2] || '').match(/^(\d)\/(\d)$/);
 await p.evaluate(inPage, [W, H, 2]);
 let i = 0;
 const mine = () => !part || i++ % +part[2] === +part[1] - 1;
 const ok = (good, what, v) => {
  console.log((good ? 'ok   ' : '     ') + what, JSON.stringify(v));
  if (!good) L.fail(what + ' ' + JSON.stringify(v));
 };
 const shot = n => p.evaluate(n => LV.shot(n, 2).o, n);
 for (const [n, [min, was]] of Object.entries(STAND))
  if (mine()) {
   const o = await shot(n),
    f = o.figure;
   ok(f.times >= min, `${n}: stands out at 8 m (at least ${min}, was ${was})`, [f.times, f.him, f.behind]);
   ok(o.over200 <= 3, n + ': the torch burns nothing white (3 % at most)', o.over200);
  }
 if (mine()) {
  const o = await shot('raider-25m');
  ok(o.figure.times >= 5 && o.figure.points >= 50, 'raider 25 m ahead in the headlights: 5 times, 50 points (was 3.9 and 40)', o.figure);
  ok(o.dark <= 22, 'desert: what no lamp reaches is dark (22 of 255 at most, was 33.8; the owner on 30 Dec: too bright)', o.dark);
 }
 if (mine()) {
  const o = await shot('city-cab');
  ok(o.times >= 2.1, 'city from the cab: lit against unlit at least 2.1 (was 1.1 to 1.3)', o.times);
  ok(o.tone <= 1.1, 'city: cold where no lamp shines, red against blue 1.1 at most', o.tone);
 }
 if (mine()) {
  const o = await shot('forest-torch');
  ok(o.times >= 4.5, 'wood with a torch: lit against unlit at least 4.5', o.times);
  ok(o.dark <= 15, 'wood: what no lamp reaches is dark (15 at most, was 19.4)', o.dark);
 }
 if (mine()) {
  const o = await shot('truck-lamps'),
   h = await p.evaluate(() => LV.halo());
  const a = h.reduce((m, v) => (v.glass > m.glass ? v : m));
  ok(a.glass > 200, 'headlights: the glass is really bright (over 200)', h);
  ok(a.near > a.far * 1.5, 'headlights: they glow (close round them 1.5 times brighter than further out)', a);
  ok(o.over200 <= 4.2, 'headlights: they do not burn out the picture (4.2 % at most, was 4.9)', o.over200);
  ok(o.dark <= 23, 'headlights in the face: the wood beside them goes black (23, was 27 to 30)', o.dark);
 }
 if (mine()) {
  const o = await shot('menu');
  ok(o.litShare >= 25 && o.times >= 3, 'menu: lamps shine on the truck (a quarter of the picture, 3 times; was 0.2 %)', [o.litShare, o.times]);
 }
 if (mine()) {
  // out of a lit house: black at first, then you begin to see. In seconds, not in a blink
  const {out: a} = await p.evaluate(() => LV.walk([0.02, 0.5, 4])),
   [x, y, z] = a.map(v => v.middle);
  ok(z >= x * 1.12, 'out of the lit house: after 4 s one sees more than at first (an eighth)', a);
  ok(y - x < (z - x) * 0.6, 'not in a blink: after half a second not even 0.6 of it', a);
  ok(z <= 24, 'and it stays night (24 at most)', z);
 }
 if (mine()) {
  // the lamps of the truck go out: darker than it was before the light was made new, then the eye finds a bit of it back
  const {out: a} = await p.evaluate(() => LV.fright([0.3, 3, 6])),
   [on, x, y, z] = a;
  ok(x.middle <= on.middle * 0.75, 'the lamps die: the road is gone', a);
  ok(x.middle <= 21 && x.bright <= 56, 'the lamps die: black first (21 and 56, was 25 and 64)', x);
  ok(z.bright > x.bright * 1.12, 'then the eye finds a bit of it back', [x.bright, y.bright, z.bright]);
  ok(y.middle <= 25 && z.middle <= 25 && y.bright <= 68 && z.bright <= 68, 'but never more than one saw before (25 and 64)', [y, z]);
 }
 if (mine()) {
  const e = await p.evaluate(() => LV.two());
  ok(!!e && e[1] - e[0] > 0.4, 'everybody has eyes of their own: at the lamp less open than in the dark', e);
 }
 if (mine()) {
  const s = await p.evaluate(() => LV.sight());
  for (const k in SIGHT) ok(Math.abs(s[k] - SIGHT[k]) <= SIGHT[k] * 0.02, 'sight range as before: ' + k + ' ' + SIGHT[k] + ' m', s[k]);
 }
});
