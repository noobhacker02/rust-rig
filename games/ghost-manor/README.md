# Ghost Manor (working title)

Hide and seek in a spooky mansion. **Hiders are invisible, hunters are robots with guns.** First as a test that runs in the browser on a laptop, then the same thing in Roblox. Its own name, its own look: nothing is copied from the video that gave the idea.

## What the owner decided (30 Dec 2026)
| Decision | |
|---|---|
| Place | A spooky mansion, a small one for the test |
| Order | First the physics and how it feels, on the laptop. Then lights and more. Then straight over to Roblox |
| First things | The hunters' guns, the shots, how light gives you away, footsteps |
| Rounds | Both: quick rounds and full rounds, with their own number of players |
| Cameras | Hider in third person, hunter through their own eyes |
| Family friendly | No blood. Whoever is hit jerks and falls over |
| Rust Rig | Paused. This weekend is for this game |

Wanted later, not in the first test: paint grenade, switches that turn lights off, more rooms, real players over the net (that comes with Roblox).

## Plan of the first test
**What one can do:** walk through the mansion as a hider or as a hunter, alone against bots.
1. **Everything in Roblox units.** 1 unit = 1 stud, gravity 196.2, speeds like `WalkSpeed`. The house is a list of plain blocks (`src/mapdata.js`), so the same list can become Parts.
2. **Things that move give you away.** Chairs, vases, books, plates and doors are real bodies. Walk into them and they move and make a noise. A vase breaks.
3. **Footsteps.** Creep: silent. Walk: quiet. Sprint: loud. Wood is louder than a rug. You hear where it comes from, a wall in between makes it dull.
4. **Light.** A hider cannot be seen but throws a shadow. Few lamps, so that shadows on walls are large.
5. **Guns.** Shotgun and revolver: kick, flash, tracer, holes, empty shells, things fly when hit.
6. **Hit.** Turns green for a moment. The last hit: a jerk, then a limp body that flies, then a puff of confetti. The hider comes back as a robot hunter.
7. **Rounds.** Quick: 4 players (1 hunter), 2 minutes. Full: 8 players (2 hunters), 4 minutes. Pull every lever and the hiders left get a rifle. Time up before that: hunters win. In the finale: hiders win when all hunters are down or time is up, hunters when no hider is left.
8. **Bots** only know what a player could know: noise, moving things, shadows, a shimmer when somebody runs close by.
9. **Numbers to turn** (speed, push, shot force, jerk...) in a panel, and a button that copies them as `GameConfig.luau`.

**How we prove it:** a test in a real browser: a chair moves when walked into, creeping makes no step, sprint does, a shot moves a vase, a hit hider becomes a limp body and then a hunter, all levers give the rifle, both kinds of round come to an end by themselves with bots only, no errors. And pictures that are looked at.

**What could go wrong:** too slow on a laptop (few lights with shadows, the house in few pieces, picture gets coarser by itself), bodies that shake or fly away (fixed step of 60 a second), bots stuck on chairs.
