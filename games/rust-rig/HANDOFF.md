# Where we are: read this first after every break

**PAUSED since 30 Dec 2026, 18:05 UTC, on the owner's word:** "stop for a while, save all stuff and push code to GitHub, we gotta restart later when I tell you" (D41). Both automatic starts are switched off, no helper is running, **nothing begins by itself. Begin only when the owner says go.** What is left to do, in order, with the questions for the owner: **`TODO.md`**. What we learned, for their next game: `LESSONS.md`.

Updated: 30 Dec 2026, 18:33 UTC. The owner's clock is four hours ahead of UTC (they call 21:00 UTC "1 am"): give them times on their clock.

**Usage at the pause:** about 70 % of the window (starts anew at 22:00 UTC), 81 % of the week (starts anew on 5 Jan, 09:00 UTC). A window up to 90 % costs about 11 % of the week. Look at it first when it goes on.

## The goal
`GOAL.md`. In short: first how it looks, how it feels, fun and fear.

## What to keep doing (the owner's standing orders)
- (Rests since 30 Dec, 18:05 UTC, until the owner says go:) run until 90% of the usage limit, then push everything and go on after the reset, by itself. Nobody starts from zero.
- Several helpers, all on the strongest model. Plan, review, build, review. Nobody reviews their own work.
- Finished and tested steps go straight into `main`. Write down everything the owner says (`WISHES.md`), every decision in depth (`DECISION_LOG.md`).
- Short, plain answers to the owner, with pictures.

## The state that is out (30 Dec, 14:00 UTC)
`main`, `index.html` and the artifact (version `1798639137-6808`) have the same build (md5 48b2cab50b63f2566022c87b7d1b106f). 61 of 61 runs green on it (`bash test/all.sh`, about 25 minutes).
New in it since the version of 09:27 UTC:
| What | Code | Test | Notes |
|---|---|---|---|
| **Places have a number of enemies, a cleared one stays clear** (part 17, steps 3 and 4) | `src/bunch.js` | `bunch.cjs` | `team/notes/bunch.md`, `breaker-bunch.md`, D38 |
| **The car in the yard is put together**: wheel by hand, petrol, four fronts | `src/carwheel.js`, `cars.js` | `yardcar.cjs` | `team/notes/yardcar.md`, `breaker-yardcar.md` |
| **Engine and petrol by hand** | `src/filling.js` | `work.cjs engine fill` | `team/notes/actions4.md` |
| Steps that walk round somebody who is alone in the dark | `round` in `src/spooks.js` | `bunch.cjs stay` | D38 |

Two breakers have been at it. What they found is put right (MISTAKES 36 to 39) except two things, both in the list of small things below: infected who play dead get or lose their body in plain sight by day (old), and fewer run at the truck on the desert road by day. The repairs themselves have tests, but no breaker has looked at them again.

**For an update of the game link:** all tests green, `node build.mjs`, `cmp index.html test/out/game.html`, `node test/frame.cjs`, then publish `index.html` to the same artifact (never a new one), so the owner's link stays the same.

## Put together, but not out yet: gate, map, hands
On the branch `claude/intelligent-curie-gffrrs` since 30 Dec, 18:12 UTC (commit 91c4595, build md5 287a13fb3a446c8bc788807d30fbe702). **Not on `main` and not in the game link, because no breaker has looked at it.**

| Who | Job | State |
|---|---|---|
| d1 | the gate with the red flare (`src/wall.js`, `src/wallbody.js`, `test/flare.cjs`, notes `flare.md`) | in |
| d2 | the map that opens (`src/chart.js`, `test/chart.cjs`, notes `chart.md`) | in. Two faults found while looking at it and repaired: with four players the sheet covered the driver's picture too, and the words hung in the air until the paper was drawn |
| d3 | fuse, siphoning, front of a car by hand (notes `actions5.md`) | in. The petrol pump is not begun |

**Tests on exactly this build (30 Dec, 18:12 to 18:32 UTC, `GAME=c3.html`): 26 of the 64 runs on the list, all green.** `page`, all 12 scenes of `flare` (`on` too, for the first time as a whole), `chart`, `work fuse`, `work siphon`, `yardcar`, `open`, `first 1`, `first 1,4`, `raiders`, `acts`, `gates`, `hunts`, `bunch`, `camp` three times, `beat`, `view`, `compass`, `light`, `lies`, `day`, `desert`, `join`, `again`, both `trip`. `beat` was red at first (scene `glass`): the test asked for the scare before the first step of the game, when a player still counts as standing at metre 0, on the other side of the shut wall. The game was right, the test takes one step first now (MISTAKES 41). **Not run on this build, 38:** `frame`, `menu`, `bench`, `feel`, `deal 25`, `lamps`, `weight`, `clothes`, `wall`, `sounds`, `grip`, `shots`, `drive`, `motor`, `warn`, `work`, `work fill`, `hands`, `arms`, `limbs`, `limbs infected`, `jumps`, `moves`, `blow`, `hit`, `after`, `newguns`, `racks`, `bag`, `doors`, `climb`, `friends`, `give`, `cablies`, `photos`, `dog`, `rim` (`list` was green right after putting it together). The whole run comes after the breaker's repairs anyway.

What is still open in these three: `TODO.md`, "Step 1". Then: the breaker (`team/notes/brief-breaker-3.md`), repairs, the whole run, esbuild to the newest version, `main`, the link.

## Next, in this order (the owner, 30 Dec, 17:38 UTC; reasons: D40)
The whole list with the state of each wish is the table at the top of `WISHES.md`.

1. **Finish what is put together** (the table above): gate with the red flare, map that opens, fuse, siphoning, front of a car by hand. A breaker who built none of it, repairs, whole test run, `main`, link.
2. **Check the whole game in depth** (`team/notes/brief-check.md`). Helpers who built none of it play every zone from start to end, with one and with four players; they change nothing. Ten worst faults first, each with a picture, the rest in a file. What nobody has looked at yet stands in `team/notes/player.md` ("SKIPPED").
3. **A plan of the game with the owner:** few questions, with pictures, only what they alone can decide. They also send what they notice themselves.
4. **Sound** (`PLAN_SOUND.md`, critic first) and **cut scenes** (a list of moments first), together: both need recordings that may be sold and a place in the game that plays them.
5. **Rest, sleep, a saved trip** (`team/notes/plan-sleep.md`, critic first).
6. **G2/E1** guns, aiming and AI (`team/notes/g2/`; aimed, some guns are a black disc). Then radio and towers (part 17: 8, 11, 12), by day they sleep (9), wide zones with an end of their own (13), the other 17 actions by hand (A1), **M2** raiders and friends with recorded movements (the mixer in `src/moves.js` can do it; needed: more in `tools/moves.mjs` `LIST`).

## Small things that are known and open
- **Safety check of 30 Dec (`team/notes/safety.md`): nothing bad**, and `tools/safe.mjs` (part of `test/list.cjs`) keeps it so. Open: esbuild to the newest version with the next new build (the old one has a warning, it is not in the game). If the repository becomes private, one run on GitHub costs 116 minutes of 2,000 free ones a month: then let it run for `main` only
- **From the two breakers of 30 Dec, not reached:** real save and load through the menu with the new car, half the nuts at speed, changing the truck with a job half done, out while on foot, a grab in the middle of a job, somebody leaves in the middle, last stand, a whole night in a house, driving up and down, the raid in the morning, a revenge raid of a camp with cars
- By day infected who play dead get or lose their body 26 to 31 m away in plain sight (city: 46 times in a minute with four players). In every version so far (`bind()` in `monsters.js`)
- Emptied camps stay empty for the whole trip; a new trip fills every place again; by day fewer run at the truck on the desert road (6 before, 1 now in one drive of 60 s): look again when the owner says it is too quiet
- New sounds nobody has listened to: headlight, door, engine, petrol, steps that walk round you
- Never measured on a real graphics card: cost of a picture by day. Two people far apart by day draw the sun's shadow twice
- Battery at 0.6 s shows the end of the right sleeve; with three or four players a door carried to the wrong side becomes that side's door; guns of others up to 7 cm in walls; own sleeve with a tool at a wall up to 17 cm; the left hand sinks 23 mm into the tread for three frames
- Raiders' cars cannot keep up with a truck in the forest; infected in snow stand out least; between 60 and 180 m from the road in the desert there is little to find
- Left over from M1 and G1: claw, scream and getting up from lying as recorded movements; the kick with a real controller (`recoil()` in `players.js`); the speed of runners goes with the old step clock `ph`
- What else older runs left open: `team/notes/runs.md`

## Traps
- At most three browsers at the same time on this machine, all helpers together: with five the memory was full and one was killed ("Target crashed"). `test/all.sh` uses two
- While `test/all.sh` runs nobody builds or changes `src` in that folder
- Tell every helper a fixed hour to hand in, 35 to 40 minutes after the start, and keep 20 % for merging, tests and the link. Three helpers and the lead: 1.3 to 1.7 % of the window a minute, and one window up to 90 % costs about 12 % of the week
- `prettier` never on `src/shell.html`. `git apply` from the root of the repository

## Checked and not checked
- Checked: see above. GitHub runs every test after each push to `main` (up to 45 minutes): look at the last run first.
- Not checked: how fast it runs on the owner's computer, how it sounds, how a real controller feels.

## Questions the owner has not answered yet
Asked on 30 Dec (we recommend yes to all three): a whole day lasts 36 minutes, half of it night, good? If only some get through the gate in time, may the dead come back in the next zone? If all die, you wake where you slept last with what you had then, hard enough?
Older: is putting on a wheel too fast, too slow or right? Do the kick, the sounds and the controller feel right? Browser or later a real program? Does every piece of Codex need a yes?

## How to go on
```
cd games/rust-rig && bash test/setup.sh      # once per machine
node test/page.cjs                           # does it start?
node test/moves.cjs                          # infected: feet, variety, cost. "old" behind it = the old movement
node test/strip.cjs                          # sheet of pictures or film of them, see the top of the file
node tools/names.mjs                         # names that new code uses and that somebody else has already
node team/notes/feel-scripts/couch.cjs       # the breaker's parts for enemies (needs a debug build beside it, see its top)
```
Usage: `list_events` on the own session with kinds `rate_limit_event`, read `unifiedWindows`.

## The game link
**Newest version: `1798639137-6808`, 30 Dec 14:00 UTC, build 48b2cab5** (use it as `base_version` for the next one).
An artifact, private to the owner until they share it: https://claude.ai/artifact/KcfZ2iJ3vssBVgfSoEfs3w (slug `96bf4957-3feb-4a7e-b946-51beced68272`). First version 29 Dec 2026, 09:49 UTC, the same build as `index.html` of that day. A new version reloads the page for whoever is playing: not in the middle of an evening.
