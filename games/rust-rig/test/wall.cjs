// The same runner should only reach the raider after the barrier opens.
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 200, 120);
 const result = await p.evaluate(() => {
  rig.join(['p0']);
  rig.start(0);
  const step = () => {
   rig.tick(1 / 60, [rig.none()]);
   rig.pose(rig.G.t * 1000, 1 / 60);
  };
  step();
  const z = rig.TR.p.z - 12,
   x = rig.roadX(-z);
  const wall = rig.World.rect(x - 0.06, z - 2, x + 0.06, z + 2);
  const guard = rig.spawnRaider(x - 0.55, z, {tk: 99});
  const runner = rig.spawn('runner', x + 0.55, z, 0, 'hunt', {wait: 1});
  step();
  const clear = () => rig.los(guard.x, guard.z, runner.x, runner.z);
  if (!guard.b || !runner.b || clear()) throw Error('Pair missing or wall does not block sight');
  const start = guard.hp;
  step();
  const behindWall = start - guard.hp;
  wall.off = true;
  if (!clear()) throw Error('Other obstacle between runner and raider');
  runner.at = 0;
  step();
  return {behindWall, exposed: start - guard.hp - behindWall};
 });
 console.log(result);
 if (result.behindWall !== 0 || Math.abs(result.exposed - 26) > 0.001) L.fail('Expected 0 damage through wall and 26 in open');
});
