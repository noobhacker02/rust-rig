# Where we are: read this first after every break

Updated: 30 Dec 2026, 17:07 UTC. **Always two starts are armed**, one minute after the next reset and one after the reset after that (now 30 Dec, 22:01 and 31 Dec, 03:01 UTC). First thing at every start: arm the one that is missing (next: 31 Dec, 08:01 UTC). The owner's clock is four hours ahead of UTC (they call 21:00 UTC "1 am"): give them times on their clock.

**The week is nearly used up:** 71 % of the weekly limit on 30 Dec, 13:59 UTC. It starts anew on 5 Jan, 09:00 UTC. A window up to 90 % costs about 11 % of the week. So one full window and a bit are left before 90 % of the week. Stop at 90 % of the week too, so that the owner can still ask for something. The most important job comes first.

## The goal
`GOAL.md`. In short: first how it looks, how it feels, fun and fear.

## What to keep doing (the owner's standing orders)
- Run until 90% of the usage limit, then push everything and go on after the reset, by itself. Nobody starts from zero.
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

## In work right now
**The run of 30 Dec, 17:01 to 22:00 UTC (at work since 17:02 UTC).** Three builders side by side, each in its own copy of f2fbfaf in the scratchpad, briefs in `team/notes/brief-next.md`. If this text is still here and nothing newer: look in the scratchpad for `d1.patch`, `d2.patch`, `d3.patch` and in their copies for the notes.

| Who | Job | First patch | Hands in |
|---|---|---|---|
| d1 | the gate with the red flare (`src/wall.js`, `test/flare.cjs`, notes `flare.md`) | 17:35 UTC | 18:05 UTC |
| d2 | the map that opens (`test/chart.cjs`, notes `chart.md`) | in | **in, 17:44 UTC, put together with the rest.** Two faults found while looking at it and repaired: with four players the sheet covered the driver's picture too, and the words hung in the air until the paper was drawn |
| d3 | fuse, siphoning, front of a car by hand (notes `actions5.md`) | in | **in, 17:43 UTC, put together with the rest.** The petrol pump is not begun |

Then: put together, esbuild to the newest version (not before the three have handed in: they share `node_modules`), a breaker who built none of it, repairs, the whole test run, `main` and the link.

## Next, in this order (the owner, 30 Dec, 17:38 UTC; reasons: D40)
The whole list with the state of each wish is the table at the top of `WISHES.md`.

1. **Finish what is at work** (the table above): gate with the red flare, map that opens, fuse, siphoning, front of a car by hand. A breaker who built none of it, repairs, whole test run, `main`, link.
2. **30 Dec, 22:01 UTC, half a round is left before 90 % of the week: check the whole game in depth.** Helpers who built none of it play every zone from start to end, with one and with four players; they change nothing. Ten worst faults first, each with a picture, the rest in a file. What nobody has looked at yet stands in `team/notes/player.md` ("SKIPPED").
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
