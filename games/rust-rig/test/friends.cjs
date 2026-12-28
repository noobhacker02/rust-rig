// Everybody has something to do: the front passenger repairs from inside while the truck drives, and whoever died is back at the next stop.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 640, 360, 5);
 const r = await p.evaluate(async () => {
  const {P, G, M, TR} = rig,
   out = [],
   say = (n, ok, x) => out.push([n, !!ok, x]);
  let t = 1000;
  let gas = 0;
  const step = (n, o = {}) => {
   for (let i = 0; i < n; i++) {
    G.spawnT = G.raidT = 9999;
    if (G.hunt) G.hunt.t = 9999;
    for (const m of M) m.s = 'off';
    rig.clearRaiders();
    if (P[0].on) P[0].hp = 100;
    const a = Object.assign(rig.none(), o);
    rig.pose((t += 16.7), 1 / 60);
    rig.tick(
     1 / 60,
     P.map((_, k) => (k === 1 ? a : Object.assign(rig.none(), k ? {} : {gas})))
    );
   }
  };
  rig.join(['p0', 'p1']);
  rig.start(0);
  const q = P[1],
   T = TR.parts;
  step(20);
  say('nothing broken, nothing offered', !/Hold/.test(q.ms || ''), q.ms);
  for (const [k, w, to] of [
   ['glass', 30, 60],
   ['engine', 30, 55],
   ['doorR', 20, 60]
  ]) {
   rig.give(null, 'scrap', 2);
   T[k] = w;
   step(3);
   say(k + ': offered', /^Hold \{winch\}/.test(q.ms), q.ms);
   step(400, {winch: true});
   say(k + ': holds again, for one scrap', Math.abs(T[k] - to) < 1.5 && rig.have(q, 'scrap') === 1, [T[k], rig.have(q, 'scrap')]);
   say(k + ': still in the seat', q.mode === 'seat' && q.seat === 1);
   step(5);
  }
  rig.give(null, 'scrap', 0);
  T.glass = 30;
  step(200, {winch: true});
  say('no scrap, no repair', T.glass === 30 && /need scrap/.test(q.ms), q.ms);
  T.glass = 100;
  TR.fire = 0.3;
  step(60, {winch: true});
  say('the hands are up at it', q.dh[0].visible && q.dh[1].visible);
  step(180, {winch: true});
  say('the fire is out', TR.fire === 0, TR.fire);
  step(40);
  say('and down again', !q.dh[0].visible && !q.dh[1].visible);
  // somebody dies: not back at once, not while driving, but at the next place where they stop
  const put = s => rig.resetTruck(s, {keep: true});
  put(60);
  step(30);
  q.mode = 'dead';
  q.seat = -1;
  q.x = TR.p.x;
  q.z = TR.p.z;
  G.gone(q);
  step(60);
  say('says where', /wait for them at Petrol/.test(q.ms), q.ms);
  step(1600);
  say('not at the place where it happened', q.mode === 'dead');
  T.engine = 100;
  TR.fuel = 60;
  TR.on = true;
  // in a lane: the wall between the two gates ends at 110
  put(92);
  TR.p.x = rig.World.laneX(92, 1, 0);
  TR.on = true;
  gas = 1;
  let past = 0;
  for (let i = 0; i < 420 && q.mode === 'dead'; i++) {
   step(1);
   if (-TR.p.z > 106 && TR.spd > 1) past++;
  }
  gas = 0;
  say('not while they drive past', q.mode === 'dead' && past > 60, [q.mode, past, -TR.p.z, TR.spd]);
  put(150);
  TR.v.set(0, 0, 0);
  step(200);
  const e = Math.hypot(q.x - TR.p.x, q.z - TR.p.z);
  say('back on foot, near the truck, alive', q.mode === 'foot' && q.hp > 40 && e > 2 && e < 14, [q.mode, q.hp, e]);
  const x0 = q.x,
   z0 = q.z;
  step(60, {my: 1});
  say('and can walk', Math.hypot(q.x - x0, q.z - z0) > 0.8, Math.hypot(q.x - x0, q.z - z0));
  return out;
 });
 for (const [n, ok, x] of r) if (!ok) throw Error(n + ' ' + JSON.stringify(x));
 console.log(r.length + ' checks');
 // the button on a controller: X repairs, and nobody changes seats or gets out by it
 const pad = await p.evaluate(async () => {
  const {P, TR} = rig,
   hold = {};
  navigator.getGamepads = () =>
   [0, 1].map(index => ({
    index,
    connected: true,
    axes: [0, 0, 0, 0],
    buttons: [...Array(17)].map((_, i) => ({pressed: !!(index && hold[i]), value: +!!(index && hold[i])}))
   }));
  rig.start(0);
  TR.parts.glass = 30;
  rig.give(null, 'scrap', 2);
  const run = n => {
   for (let i = 0; i < n; i++) {
    rig.G.spawnT = rig.G.raidT = 9999;
    rig.pose(9000 + i * 17, 1 / 60);
    rig.tick(
     1 / 60,
     P.map(q => (q.on ? rig.read(q.src, 1 / 60) : rig.none()))
    );
   }
  };
  run(10);
  hold[2] = true;
  run(260);
  return [TR.parts.glass, P[1].mode, P[1].seat, P[1].src];
 });
 if (!(pad[0] >= 59 && pad[1] === 'seat' && pad[2] === 1)) throw Error('controller ' + JSON.stringify(pad));
 // two people share the picture of the front seats: both see their own health, and the driver's bag is in front of the work of the other
 const two = await p.evaluate(() => {
  const {P, TR} = rig;
  navigator.getGamepads = () => [];
  const run = n => {
   for (let i = 0; i < n; i++) {
    rig.G.spawnT = rig.G.raidT = 9999;
    rig.pose(20000 + i * 17, 1 / 60);
    rig.tick(
     1 / 60,
     P.map(() => rig.none())
    );
   }
   rig.render(30000, 1 / 60);
   return document.querySelector('#hud').innerText;
  };
  rig.start(0);
  TR.parts.glass = 30;
  rig.give(null, 'scrap', 2);
  run(5);
  P[0].hp = 40;
  const a = run(3);
  const press = Object.assign(rig.none(), {bag: true});
  rig.tick(
   1 / 60,
   P.map((_, k) => (k ? rig.none() : press))
  );
  const b = run(2);
  P[0].menu = null;
  // a friend who comes back does not keep a seat in the car of the others
  rig.start(0);
  rig.resetTruck(150, {keep: true});
  const c = rig.addCar('pickup', rig.roadX(150), -150, TR.yaw, {fuel: 40});
  rig.setRide(c);
  rig.enterCar(P[0], c, 0);
  run(30);
  const v = c.toWorld(TR.p.clone().set(-2.2, 0, 0), TR.p.clone());
  c.who[0] = null;
  Object.assign(P[0], {mode: 'foot', seat: -1, car: null, x: v.x, z: v.z, y: undefined});
  Object.assign(P[1], {mode: 'dead', seat: -1, car: null, dT: 24, dAt: 60});
  run(150);
  return [a, b, P[1].mode, c.who.includes(P[1])];
 });
 if (!/tape the windscreen/.test(two[0]) || !/Health 4\d/.test(two[0]) || !/Health \d+[^]*Health \d+/.test(two[0])) throw Error('shared picture ' + two[0]);
 if (!/Bag/.test(two[1])) throw Error('bag of the driver ' + two[1]);
 if (two[2] !== 'foot' || two[3]) throw Error('a ghost in the seat ' + JSON.stringify(two.slice(2)));
});
