// On foot in front of a road block: they all turn to you with their guns up, warn twice, the second time with a shot over the head, and only then shoot.
// Who walks away is left alone, and so is somebody at work on their own truck.
//   node test/warn.cjs          NB=1 GAME=old.html node test/warn.cjs for another build
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 160, 100, +process.argv[2] || 5);
 const r = await p.evaluate(() => {
  const {P, G, M, TR, RA} = rig,
   bad = [],
   out = {};
  rig.OPT.intro = 0;
  rig.join(['p0']);
  // at(t): where the player stands, metres from the block. Gives back what happened and when
  const scene = (name, secs, at, truck = -60) => {
   rig.start(0);
   const cs = RA.camps.filter(c => c.camp.kind === 'block')[0],
    c = cs.camp;
   rig.resetTruck(c.s + truck, {keep: true});
   const o = {turned: 0, shots: 0, hurt: 0, fight: 0, calm: 0, up: 0},
    q = P[0];
   let first = 0;
   for (let i = 0; i < 60 * secs; i++) {
    const t = i / 60,
     s = c.s - at(t),
     x = rig.roadX(s) + 1.2,
     z = -s;
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const m of M) m.s = 'off';
    Object.assign(q, {
     mode: 'foot',
     seat: -1,
     car: null,
     x,
     z,
     y: rig.ground(x, z),
     hp: q.hp > 0 ? q.hp : 100,
     safe: 0,
     vx: 0,
     vz: 0,
     menu: null,
     carry: null,
     lamp: true
    });
    if (truck > -40) TR.v.set(0, 0, 0);
    const mag = cs.squad.map(r => r.mag),
     hp = q.hp,
     st = cs.st;
    rig.tick(1 / 60, [rig.none()]);
    if (cs.st === 'warn' && !first) first = t;
    const n = cs.squad.filter((r, j) => r.mag < mag[j]).length;
    if (n && cs.st === 'warn') o.shots += n;
    if (q.hp < hp && cs.st === 'warn') o.hurt += hp - q.hp;
    if (cs.st === 'fight' && !o.fight) o.fight = +(t - first).toFixed(1);
    if (cs.st === 'calm' && st === 'warn') o.calm = +(t - first).toFixed(1);
    if (first && t - first > 2.6 && !o.of && cs.st === 'warn') {
     const near = cs.squad.filter(r => r.b && r.s === 'idle' && Math.hypot(r.x - x, r.z - z) < 40);
     o.of = near.length;
     o.turned = near.filter(r => Math.cos(r.yaw - Math.atan2(-(x - r.x), -(z - r.z))) > 0.9).length;
     o.up = near.filter(r => r.low < 0.3).length;
    }
   }
   o.first = +first.toFixed(1);
   o.st = cs.st;
   out[name] = o;
   return o;
  };
  let o = scene('stays', 18, () => 18);
  if (!o.first && o.st === 'calm') bad.push('stays: nobody ever notices somebody with a torch 18 m away');
  if (!o.of || o.turned < o.of) bad.push('stays: ' + o.turned + ' of ' + o.of + ' have turned to you after 2.6 seconds');
  if (!o.of || o.up < o.of) bad.push('stays: ' + o.up + ' of ' + o.of + ' have their guns up');
  if (o.shots !== 1) bad.push('stays: ' + o.shots + ' shots as a warning, there should be one');
  if (o.hurt) bad.push('stays: the warning hits (' + o.hurt.toFixed(0) + ')');
  if (!(o.fight > 7 && o.fight < 14)) bad.push('stays: the fight starts after ' + o.fight + ' seconds');
  o = scene('leaves', 24, t => 18 + Math.max(0, t - 7) * 3);
  if (o.fight || o.st !== 'calm') bad.push('leaves: walked away and it is ' + o.st + ', fight after ' + o.fight);
  o = scene('works', 16, () => 19, -23);
  if (o.fight || o.shots) bad.push('works: somebody at their own truck is shot at (' + o.shots + ' shots, fight after ' + o.fight + ')');
  o = scene('close', 9, () => 9);
  if (!(o.fight > 2 && o.fight < 6)) bad.push('close: nearer than 13 m the fight starts after ' + o.fight + ' seconds');
  return {bad, out};
 });
 for (const [k, v] of Object.entries(r.out)) console.log(k, JSON.stringify(v));
 for (const x of r.bad) L.fail(x);
});
