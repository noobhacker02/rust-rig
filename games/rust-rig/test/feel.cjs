// The feel of the game in numbers: what the player really gets, measured on the finished picture and not on what the code wants.
//   node test/feel.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 320, 180, 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR} = rig,
   bad = [],
   out = {};
  let ms = 1000;
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  // everything a picture needs is worked out, only the drawing itself is left out
  rig.ren.render = () => {};
  const q = P[0];
  /** n steps with the truck at this speed in km/h, at hz pictures a second */
  const drive = (kmh, sec, hz = 60) => {
   for (let i = 0; i < sec * hz; i++) {
    G.spawnT = G.raidT = 9999;
    G.hunt && (G.hunt.t = 9999);
    for (const m of M) m.s = 'off';
    Object.assign(q, {mode: 'seat', seat: 0, hp: 100, safe: 9, menu: null, carry: null});
    TR.spd = kmh / 3.6;
    rig.render((ms += 1000 / hz), 1 / hz);
   }
   return q.cam.fov;
  };
  // ---- speed: the picture gets wider, and nothing else that a player has changes with it
  G.calm = false;
  const f0 = drive(0, 2),
   f70 = drive(70, 3),
   scan = q.sv;
  const back = drive(0, 3),
   a = drive(70, 0.4),
   back2 = drive(0, 3),
   c = drive(70, 0.4, 144);
  out.wider = {
   standing: +f0.toFixed(1),
   at70: +f70.toFixed(1),
   more: +(f70 - f0).toFixed(1),
   back: +back.toFixed(1),
   'after 0.4 s at 60 and 144 pictures': [+(a - f0).toFixed(2), +(c - back2).toFixed(2)]
  };
  if (f70 - f0 < 5) bad.push('at 70 km/h the picture is only ' + (f70 - f0).toFixed(1) + ' degrees wider');
  if (Math.abs(back - f0) > 0.3) bad.push('the picture stays wide after stopping');
  if (Math.abs(a - f0 - (c - back2)) > 0.25) bad.push('a fast screen makes the picture wide faster');
  if (scan > 0.01) bad.push('driving fast lifts the scanner');
  G.calm = true;
  const calm = drive(0, 2),
   calm70 = drive(70, 3);
  if (Math.abs(calm70 - calm) > 0.1) bad.push('the calm camera gets wider too');
  return {out, bad};
 });
 console.log(JSON.stringify(r.out, null, 1));
 for (const x of r.bad) L.fail(x);
});
