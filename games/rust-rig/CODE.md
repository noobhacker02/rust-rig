# What is in which file

`s` is metres driven and always `-z`: the road runs from `s -420` to `1660`. Desert to 345, forest to 668, snow to 1040, then the city. The yard is behind the start at `z` 444 to 502. All sizes are metres.

**How a picture is made:** `main.js` runs `tick(1/60, inputs)` for the rules and then `render()`. `tick` never draws, so tests can play without a picture. In the debug page (`game.html#debug-still`) everything hangs on `window.rig`.

| File | What is in it |
|---|---|
| `main.js` | The loop, joining, split screen, the menus' logic, the end screen, the order in which everything steps |
| `core.js` | Maths, `rnd()`, `G` (state of the trip that everybody reads), `T` (feel settings) |
| `story.js` | Goals, checkpoints, the finale, what crawls under a parked truck |
| `yard.js` `intro.js` `nights.js` `notes.js` `map.js` | The safe start, the film, the six nights, the papers, `MARKS`: the places where whoever died waits for the friends |
| `chart.js` | The paper map: one sheet for each zone, for everybody. `stepChart()` looks round from every eye and opens squares of 10 m (`G.chart`, all that is saved), `drawChart()` draws the page. The land of a sheet is drawn in ink once, in small pieces over a few pictures, and what opens is copied from it. A new place with a name: one line in `SPOTS`. The red star in the north: `G.redStar = true`. Test: `test/chart.cjs` |
| **Vehicles** | |
| `truck.js` `truckbody.js` | `TR`, the truck: rigid body, damage, winch. Its looks |
| `cars.js` `carbody.js` `bodies.js` | `CARS`, all other vehicles. `bodies.js` has the measurements |
| `carwheel.js` | a wheel of a car put on by hand, in the yard and on the road: hub, nuts, stand and the job `cwheel` for `steps.js`. The car keeps the count (`w.nuts` in `cars.js`), `NOSE` in `cars.js` says what each front of a car does. Test: `test/yardcar.cjs` |
| `carfront.js` | the front of a car put on by hand in the yard: it lies before the bumper, two hands lift it on, two bolts on each side (job `cfront` for `steps.js`). The car keeps the count (`c.front` in `cars.js`: 0 on the ground, 1 to 4, `undefined`: on). Test: `test/yardcar.cjs` |
| `ride.js` | A car as the main ride: `TR` rides along with it (`TR.ghost`) |
| `drive.js` `doors.js` `sides.js` `wrecks.js` `cargo.js` `harpoon.js` `mirror.js` `coach.js` | Tyres and gears, doors, hub blades and flame pipes, dead cars that give way, what lies in the back, harpoon, mirrors, the panel workshop |
| `deal.js` | The road number: which cars, loot, infected, weather and radio headline this trip has |
| `visions.js` | The big lies of a bitten player: second moon, headlights in the mirror, the door outside. `lies.js` chooses when. `openSky` in `world.js` knows how high everything stands (`stand` fills it) |
| `gates.js` | The two gates on the motorway: boards, who waits where, what lies at the end |
| `wall.js` | The gate in the north of the desert: the red round, the light in the sky, the three minutes, who comes, who is through and who is dead. Whoever sends somebody near s 338 asks `G.shutOut(x, z, car)` first. Tests that drive past it call `rig.openWall()` |
| `wallbody.js` | How that wall looks and what it stands in the way of; the dead in front of it |
| `lumps.js` | Bodies on the road under the wheels: how much higher a wheel stands (`G.lump`) |
| `under.js` | The dark patch below every vehicle, one drawing call |
| **People** | |
| `players.js` | `P`: walking, seats, tools, shooting, being grabbed, what the camera sees |
| `moves.js` | Recorded movements (`assets/moves.bin`, made by `tools/moves.mjs`): who has which walk, run and stand, and how they are mixed. `body.js` puts them on. `MOVES.on = false` = the old movement by formula |
| `body.js` `hats.js` `heaps.js` | Every human and infected body: 17 points that animation and ragdoll share. Clothes. `heaps.js`: the dead lie on each other, not in each other, and one steps over them |
| `guns.js` `props.js` `gear.js` | Gun models and reloads, small things, `WPN` numbers, bag, garages, saving |
| **Enemies and what happens** (Codex) | |
| `raiders.js` | `RA`: people with guns, camps, chases, boarding, hazards on the road |
| `beat.js` `spooks.js` `visit.js` | the beat of the night: `G.beat.may(who)` before anybody is sent, `G.beat.own(seconds)` when a player brings them on; the road worker who follows you (`G.fol`, state `'spook'`); the bangs at the yard gate |
| `bunch.js` | Enemies are not unlimited: every place and piece of road has its own number. Whoever sends some asks `G.bunch.take(n, near)` or `G.bunch.one(x, z)` and gives `spawn()` the `bunch`, or says why not with `out: 'reason'` (`test/bunch.cjs list` shows every sender). Raiders: one number for each area, `G.bunch.band(z)`. The numbers and times stand at the top of the file |
| `monsters.js` `mutants.js` `chase.js` | `M`: the infected, `HU` the hunt, `noise()`, animals, runners behind the truck |
| `dog.js` `trader.js` `drop.js` `haul.js` | Dog, trader, supply crate, raider tanker |
| `events.js` | Things that happen on the road (empty so far) |
| `lies.js` | Scares, and what only bitten people see |
| `sound.js` | `S`: all sounds, made by calculation |
| `motor.js` | The engines: puffs of exhaust through ringing pipes, four kinds (`KIND`), which car has which (`NOTE`), how loud (`loudOf`) |
| **World and picture** | |
| `layers.js` | Clothes with thickness: cuts a pocket, flap, cuff or patch out of the body along an exact line and lifts it. `jacket()` is what the players wear, `scav()` what raiders wear |
| `fingers.js` `grips.js` | The hand: 17 bones, poses, where the wrist is. `grips.js` is a table for every gun, written by `tools/grips.cjs` (which closes the fingers on the real shape of the gun): run that after you change a gun or the hand, then `test/grip.cjs` |
| `blow.js` | Blows with bat, wrench, machete: one movement for the own view, the body the others see and the moment it hits |
| `desert.js` | What stands in the desert besides grass: cactus, Joshua trees, slabs, bones, rolling tumbleweed |
| `world.js` `places.js` | Road, ground, forest, collision (`collide`, `los`, `inside`), finding ways (`route`). Houses, camps, city |
| `objects.js` `breaks.js` | Loose things as rigid bodies, climbing. Breaking, explosions |
| `clock.js` | What time it is: one round of 36 minutes, moon and sun as one light, how many infected and raiders come at which hour. `look.js` makes the light of it |
| `compass.js` | The strip at the top of each picture: direction, truck, friends. Marks for the map and the radio can be added there |
| `look.js` `stage.js` `mats.js` `fx.js` `tracks.js` `prints.js` | Light, weather, last steps of the picture (`PL` = every area, `LK` = glow of lamps, eyes, light in the air; why: `PLAN_LIGHT.md`). Renderer and quality levels, how lamps throw light. Surfaces. Smoke, fire, sparks. Tyre and foot marks |
| `settings.js` `input.js` `shell.html` | Settings, controllers and keys, the page with the menus |
| `photos.js` | Photos of the best moments for the end screen |
| `atwall.js` | Gun or tool at a wall: how far it has to come back and tilt so that nothing of it is in the wall. The own view and the body the others see ask the same |
| `hands.js` | What hands do: reach, close, lift, and a movement and a tool for every repair. Only looks, the rules are in `players.js` and `gear.js` |
| `steps.js` `fitting.js` `panels.js` `filling.js` `cable.js` | Jobs in steps: one engine for all of them (place, hand, tool, time, sound for every step; the thing itself is the store) and the jobs themselves: the battery and what all jobs share (cable, elbow, finger tips) in `fitting.js`, headlights and doors in `panels.js`, the engine, petrol (the caps and mouths of the truck's tank and of every car, table `CAPS`), siphoning and the fuse of the winch in `filling.js`. A job at a car says so with `body`. `cable.js`: a cable or hose between two ends. How to add one: `team/notes/actions2.md` |
| `board.js` | How climbing into the truck and out of it looks |
| `inv.js` `icons.json` | The inventory page: places, what the buttons do, how it is drawn. Pictures come from `tools/icons.cjs` |
| `bag.js` | What people have with them: `have / use / put / can / pay`, always with the player. Nobody else touches the list |
| `racks.js` | Guns and tools somebody has but does not hold: where they hang on the body, and the straps |
| `leaves.js` | Doors of houses: hinges, pushing, kicking, slamming. `doors.js` does the same for the truck and the cars |
| `inside.js` | What the front passenger can repair without getting out |
| `back.js` | Whoever died waits at the next place where the friends stop |
| `join.js` | Somebody joins while the others already play |
| `bench.js` | "Test this computer": how long one picture takes at each level |

## Traps
- **Modules need each other in circles.** Something called across files that would close a new circle goes through a hook on `G` (like `G.wreckNear`). In `main.js`, `body.js` must stay the last import.
- **How far enemies see (`G.vis`) hangs on `vd` in `PL`,** not on how thick the fog looks (`d`). Change `d` for the picture, `vd` only for the rules. `test/light.cjs` guards it.
- **A spot light is known by its numbers:** penumbra 1 = headlight, decay 2.01 = torch in somebody's hand (stage.js). Another value there changes how it shines.
- **Number of lights is constant** for a number of players. A new light makes every surface get built again: a long stutter. Add a place to `LAMPS`, the nearest ones are used.
- **`R()` in `world.js` and `places.js` is a row of seeded numbers.** New things use their own `rng(n)`.
- **Bodies are shared and few** (16 infected and 8 raiders have one at a time). Take one with `spawn` or `spawnRaider`, it goes back by itself.
- `TR.toWorld(vec, out)`, `TR.toLocal(vec, out)` and the same on cars need the second argument.
- Positions of meshes are only set when something is drawn. In rules use `x`, `z`, `toWorld`, never `mesh.position`.
- `G.yard` is true in the yard: no enemies, no noise, no clock.
