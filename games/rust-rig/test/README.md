# Tests

Once per machine, with internet: `bash games/rust-rig/test/setup.sh`. After that everything works without internet.

Then from `games/rust-rig`. Each run takes about a minute.

| Command | What it proves |
|---|---|
| `bash test/all.sh` | **Every test that GitHub runs, on one build.** Before anything goes into `main` or the game link. About 12 minutes |
| `node test/page.cjs` | The page as a player gets it: loads, menu, start, no errors. Pictures in `test/out/` |
| `node test/frame.cjs` | The same inside a locked-down page, as an artifact is: other origin, strict rules, no memory, no controllers. It starts, and asks for nothing from outside |
| `node test/trip.cjs '[[2,0,45],[4,3,40]]'` | A bot plays whole pieces of the trip: `[players, stage 0 to 3, seconds]`.  |
| `node test/trip.cjs '[[2,2,40]]' bus` | The same in another vehicle |
| `node test/lies.cjs` | Only bitten players see things that are not there, and lies never hurt (`src/lies.js`). A number behind it plays the same luck again: `node test/lies.cjs 6` |
| `node test/cablies.cjs` | Two people in front, one bitten: only that one sees the lie. Counts the pixels on both screens |
| `node test/join.cjs` | Friends join in the middle of a trip, with pretend controllers |
| `node test/first.cjs` | Somebody who plays for the first time: menu, film, yard, gate, road, petrol station, only with controller buttons and only what the screen says, with one and with four players. Red when they get stuck, run dry or take longer than 7 minutes from the yard. `node test/first.cjs 2,3` for other numbers |
| `node test/photos.cjs` | A grab, a crash and a friend on the ground are photographed and hang on the end screen, on four screen sizes |
| `node test/doors.cjs` | Every house door both ways without going through anybody, kick, run, shut, truck doors beside people, locks of cars |
| `node test/moves.cjs` | Infected move like living things: feet that carry stay on their spot, nobody is like the one beside them, nothing jerks, steps are not in slow motion, who waits does not stand like a post, and what it costs. `node test/moves.cjs old` measures the movement by formula |
| `node test/limbs.cjs infected` | The same measuring as below, for every kind of infected standing, walking, running, in bends, with arms out |
| `node test/strip.cjs '{"name":"walks","who":["runner","brute"],"v":0.9}'` | No test: takes a sheet of pictures (or a film with `"fps":24`) of bodies that stand, walk or run towards the camera. `"old":1` = the old movement, to compare |
| `node test/limbs.cjs` | Measures hands, arms, legs and heads in walls, in the ground and in each other: every gun and carried thing, on foot and in every seat. With numbers (`4 3 40` = players, stage, seconds) it measures everybody during a piece of the trip |
| `node test/jumps.cjs` | How far a hand, a foot or a head jumps from one picture to the next, for everybody and every change of state. Numbers as above |
| `node test/give.cjs` | Handing something to a friend: offered only to free hands in reach, goes over once, can be put down |
| `node test/climb.cjs 400 1` | Climbs and vaults all over the map (how many, first seed): nobody ends inside something, stuck or falling |
| `node test/again.cjs` | "Try again" with the real button before and after checkpoints, what is kept, and a save with rubbish in it |
| `node test/dog.cjs` | The dog begs, eats, is petted, sits, lies down, leaps into the truck and out; no limb jumps, no paw in the ground or the boards |
| `node test/friends.cjs` | The front passenger repairs from inside, also with the real button of a controller; whoever died is back at the next stop, not earlier and not while driving past |
| `node test/hit.cjs` | Being hit: from four sides the head swings away and comes back, a leg hit makes a runner stumble, damage stays the same |
| `node test/hands.cjs` | Picking up and every repair seen from the eye: no jump, no arm longer than an arm, no forearm from the front. With a job (`wheel`, `can`, `gen` ...) only that one |
| `node test/bench.cjs` | "Test this computer" picks the right level for four made up computers and really draws the city |
| `node test/menu.cjs` | The menu fits seven screens, from a phone to a TV |
| `node test/acts.cjs` | Healing, helping up, getting up and going over things look like what they are |
| `node test/camp.cjs` | Raiders in a camp: the gun in the hand is the gun that shoots, a deal is kept, what they shout is true, somebody takes over when a friend falls, magazines and courage end, they dodge bombs, fire and trucks. A number behind it for other luck |
| `node test/feel.cjs` | The feel in numbers, measured on the finished picture: how much wider it gets with speed, on slow and fast screens, and that the calm camera stays calm |
| `node test/list.cjs` | Every test here is on the list of tests that GitHub runs |
| `node test/raiders.cjs` | Raiders move and hold their guns at every distance |
| `node test/deal.cjs 40` | 40 road numbers: the truck gets through, nothing stands in anything, the same number is the same road. `ROAD=417 node test/trip.cjs ...` lets the bot drive one |
| `node test/shot.cjs 2 0 out.png 25` | A picture of the game: players, stage, file name, seconds the bot plays before it. Look at it: is it good, real, physically possible? |

Every test ends with `GREEN` or `RED`. GitHub runs them too on every push (`.github/workflows/rust-rig.yml`).

Never more than two browsers at the same time, they are drawn by the processor.
