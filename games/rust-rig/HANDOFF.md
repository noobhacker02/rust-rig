# Where we are: read this first after every break

Updated: 30 Dec 2026, 09:27 UTC. **Always two starts are armed**, one minute after the next reset and one after the reset after that (now 30 Dec, 17:01 and 22:01 UTC). First thing at every start: arm the one that is missing. The owner's clock is four hours ahead of UTC (they call 21:00 UTC "1 am"): give them times on their clock. A full run costs about 12% of the week, the week starts anew on 5 Jan, 09:00 UTC. **After the hands, the order is the table at the top of `WISHES.md`**, and somebody who did not build it checks every "done" in it (`rust-rig-owners-eye`).

## The goal
`GOAL.md`. In short: first how it looks, how it feels, fun and fear.

## What to keep doing (the owner's standing orders)
- Run until 90% of the usage limit, then push everything and go on after the reset, by itself. Nobody starts from zero.
- Several helpers, all on the strongest model. Plan, review, build, review. Nobody reviews their own work.
- Finished and tested steps go straight into `main`. Write down everything the owner says (`WISHES.md`), every decision in depth (`DECISION_LOG.md`).
- Short, plain answers to the owner, with pictures.

## Done since the owner's order of 29 Dec
| What | Where to read more |
|---|---|
| Five reports: pictures with marks, feel in numbers, code of others, free packs, all 153 wishes | `team/notes/` |
| New plan, biggest reason first | `PLAN4.md` |
| Raiders: somebody takes over the job of a fallen one; they shoot with the gun they carry; wider picture at speed really arrives | `IMPROVEMENTS.md` |
| **M1: infected move with movements recorded from real people.** Own walk, own stand, dragged foot, no sliding feet, waiting ones shamble | `PLAN4.md` M1, `src/moves.js`, `tools/moves.mjs` |
| **First part of G1:** a runner rears up and snarls before it strikes; small bullets slow it, hard ones stop it; aim must be right up and down | `IMPROVEMENTS.md`, D13 in `DECISION_LOG.md` |

## The state that is out (30 Dec, 09:27 UTC)
`main`, `index.html` and the artifact (version `1798622778-a358`) have the same build (md5 dba76c06b3dab2d1e0cf183707ec5604). 58 of 58 runs green on it (`bash test/all.sh`, about 25 minutes).
New in it since the version of 06:03 UTC: the open desert with its rim, **day and night** (`src/clock.js`), start zone and time of day in the menu, the darker night, the compass, headlight and door put in by hand (`src/panels.js`), and the repairs after two breakers (`team/notes/breaker-o1.md`, `team/notes/breaker-day.md`).

**For an update of the game link:** all tests green, `node build.mjs`, `cmp index.html test/out/game.html`, `node test/frame.cjs`, then publish `index.html` to the same artifact (never a new one), so the owner's link stays the same.

## In work right now
**The run of 30 Dec, 12:01 to 17:00 UTC (at work since 12:06 UTC).** Three builders side by side, each in its own copy of `main` 459907a, each with a fixed hour to hand in. If this text is still here and nothing newer: look in the scratchpad for `c1.patch`, `c2.patch`, `c3.patch` and in their copies for `team/notes/yardcar.md`, `bunch.md`, `actions4.md`.

| Who | Job | Hands in |
|---|---|---|
| c1 | the car in the yard has to be put together (wheel by hand, petrol, four fronts) | 12:46 UTC |
| c2 | enemies are not unlimited: clear a place and it stays clear (part 17, steps 3 and 4) | 12:54 UTC |
| c3 | engine, petrol and fuse by hand (A1 step 4) | 12:46 UTC |

Then: put together, whole test run, a breaker who built none of it, repairs, `main` and the link. GitHub's run on 1c8852e was cancelled after 20 minutes because its machines were slow, not because of a red test: 45 minutes now.

### The run before that
**The run of 30 Dec, 07:01 to 12:00 UTC is done.** What it did:
- **Research and plan** for the open world as the owner wants it: `PLAN_OPEN_17.md` (what the critic changed stands on top and wins), `team/notes/open-refs.md`, picture `team/notes/o1/loop.jpg`
- **Steps 1 and 2 of that plan are built:** compass, zones and time in the menu, day and night (D34 to D36)
- **The night is darker** (D30) and **headlight and door are put in by hand** (A1 step 3, `team/notes/actions3.md`, sheet `team/notes/a1/step3.jpg`)
- **Two breakers**, both lists put right: `team/notes/breaker-o1.md`, `team/notes/breaker-day.md`. Of the second one only number 7 is left as it is: nobody gets up on a table mountain, and the repair would have let people walk through its stones on a slow machine
- **Not done although promised to the owner:** the car in the yard that has to be put together (`team/notes/after.md`, draft `team/notes/v2/cars_draft.patch`). It comes first in the next run

**Not looked at yet:** cost of a picture by day against before on a real graphics card; two people far apart by day draw the sun's shadow twice; raiders' cars by day now begin up to 84 m farther away (behind the next bend or in the haze): how such a raid feels; battery job at 0.6 s shows the end of the right sleeve; with three or four players a door carried to the wrong side becomes that side's door; the new sounds of headlight and door.

### The run before
**The run of 30 Dec, 02:01 to 07:00 UTC.** In `main` and in the link since 03:20: the battery (A1 step 2), bodies on each other, real loot only, the burst stops at walls (V2), road blocks that warn. The lamp at close work followed right after (see the top of `test/out/all.txt` and `CHANGES.md`).
**O1 step 1, the open desert, is merged on the session branch only (`claude/intelligent-curie-gffrrs`), NOT in `main` and NOT in the link:** nobody but its builder has tried to break it. **The whole test run on it is green: 55 of 55, build b8decde6 (30 Dec, 04:28 UTC).** Since then only the sound that comes back was added (build 37b3be43; its whole run was started at 06:02 UTC, look at `test/out/all.txt`). If something else has to go out before it: `git revert` that one commit, the patch stays in `team/notes/o1/step1.patch`. Picture `team/notes/o1/step1.jpg`, notes with traps `team/notes/open.md`, test `test/open.cjs`. The builder's own runs were green (open, list, desert, first, climb, gates). What the lead saw in the pictures and the builder says himself:
- the round dark patch on the sand in the picture 200 m out is right: the moon stands high behind the rock and it is the shadow of its wide head (every light's shadow switched off one by one, 30 Dec, 04:05 UTC). Nothing to do
- from the road the ship's lamp is a small dot, the ship is dark, the far mountains are flat shapes; between 60 and 180 m there is little to find
- never tried: raiders' cars out there, storms, four players split up far out
- the red run of GitHub on 18e2c29 (sound device dropped out) was a fault of the game after all: put right on 30 Dec, 05:40 UTC (MISTAKES 28)
- if GitHub's run of `main` is red with "thirteen: only 11 of 13 bodies": known, a test that was red by chance (MISTAKES 27), put right on the session branch, goes to `main` with the next version
- the first minute looks different, because the big towers left the roadside: look at it before it goes out

**What a window holds (measured 30 Dec):** three helpers and the lead used 51 % in 30 minutes, 1.7 % a minute, and 6 % of the week. So a window is about 50 minutes of three helpers, not five hours, and the week holds about ten jobs of one hour. Tell every helper a fixed hour to hand in, 35 to 40 minutes after the start, and keep 20 % for merging, tests and the link.

### The run before (29 Dec, 21:01 to 23:30 UTC)
**This run (29 Dec, 21:01 to 02:00 UTC).** Light (L1), own view (V1) and the truck wheel (A1 step 1) are put together in the source, build bf0c9abb: 52 of 52 green at 22:49 UTC. Then the breaker (`team/notes/breaker-30dec.md`): five findings, one stops the game; all five put right by the lead with new scenes in `work.cjs` and `view.cjs`, build 1497a334, all green at 23:24 UTC, in `main` and in the link.
Notes with all traps: `team/notes/light.md`, `view.md`, `actions.md`. Pictures: `team/notes/l1/old-new-final.jpg`, `v1/old-new.jpg`, `a1/step1.jpg`. The check of every "done": `team/notes/owners-eye-2.md`.
**Left over from the three, small:** others still see a gun up to 7 cm in a wall when somebody stands turned or looks down (lmg, pistol, shotgun); own sleeve with a tool at a wall on the right up to 17 cm; the crossbow's limb crosses the picture at a wall; the left hand sinks 23 mm into the tread for three frames when it lets go of the wheel; in one of three forest chases a car stood beside the road for 5 seconds; infected in snow stand out least; dead bodies lie in each other (`body.js` about 3927). Raiders' cars cannot keep up with a truck in the forest (50 to 160 m behind after 10 s at 11 m/s, `team/notes/breaker-30dec.md` 3): belongs to E1. The own body throws a shadow in the own torch for players 2 to 4 (MISTAKES 23): solve it for all jobs before A1 step 2. The breaker did not get to: somebody leaves in the middle of a wheel, guns at walls from the truck bed or in the cab, four people far apart, pause, "Less movement".
**Next start (02:01 UTC): "Next, in this order" below, from 2 on.** The breaker has done light, wheel and own view, not the hands of H1.

| What | Where | State |
|---|---|---|
| **S1 "keep it scarier"** and **G1b guns kick, hits are felt** | plan `PLAN_SCARES.md` (part 0: what came out differently), reasons D16 to D20 in `DECISION_LOG.md`; code `src/beat.js`, `src/spooks.js`, `src/visit.js`, `recoil()` and `felt()` in `src/players.js`; tests `test/beat.cjs`, `test/shots.cjs`; the breaker's notes `team/notes/breaker-s1.md` | **done, in `main` 29 Dec 13:25 UTC** (index.html md5 dda40298, 46 of 46 test runs green on it), same file behind the game link. Left over: the list NOT CHECKED at the end of `team/notes/breaker-s1.md`, how near fights are with 1 and 4 players in all four areas (`team/notes/feel-scripts/pace.cjs`, old against new), and whether the owner finds it scary |
| **H1 real hands** (the owner on 29 Dec: "make it real") | plan and review `PLAN_HANDS.md`, sheet old against new `team/notes/h1/old-new-final.jpg`, notes `team/notes/hands.md` | **done, in `main` and in the game link 29 Dec 19:08 UTC.** Left over: a friend's left hand lies flat under the shotgun; no fitted hold yet for tyre, engine, battery, lamp, saw, extinguisher (comes with A1); a breaker has not been at it; cost of a turn on a quiet machine; what the owner says about it |
| **L1 light** | plan with numbers and open flaws `PLAN_LIGHT.md`, notes `team/notes/light.md`, pictures `team/notes/l1/old-new.jpg`. The trial is a patch on `a4aa401`: `team/notes/l1/light.patch` | first half done 29 Dec 17:05 UTC (looks far better; five flaws are listed in the plan). Second half after the reset: move it to today's `main`, take care of the flaws, tests |
| **F1 the truck** | plan, both reviews and what became of them `PLAN_DRIVE.md`, numbers `IMPROVEMENTS.md`, reasons D21 | **done, in `main` 29 Dec 17:22 UTC.** Open: how the engine sounds (the owner), cost of a turn on a quiet machine, winch, top speed in the city |
| **A1 actions are movements, not waits** (the owner, 29 Dec: comes first after truck and hands) | `PLAN_ACTIONS.md`: every job in a table, today and then | plan written and read by a critic (seven points at its end win over the text). Nothing built. Next: step 1, wheels of the truck |
| **O1 open world**: four big open areas, decisions about people and cargo | the owner's answers: end of `WISHES.md`, reasons D22 in `DECISION_LOG.md`, old notes `PLAN3.md` 4g | plan has to be written (desert first) |
| **S2 sound you are afraid of** | `PLAN_SOUND.md` | plan written, not reviewed. Comes after A1 and O1 |

**Found on the way, a big one:** `TR.flick` was set in five places and read nowhere. The headlights that "drop out" at the first fright and before every hunt have never gone out, since the first version. It is part of S1.

Not measured yet (`team/notes/breaker-m1.md`): two players at once, bullets of raiders at infected, 20 pictures a second for other kinds than runner and brute.

At most three browsers at the same time on this machine, all helpers together: with five the memory was full and one was killed ("Target crashed").

## Next, in this order
The whole list with the state of each wish is the table at the top of `WISHES.md`. A window holds three helpers for about 40 minutes, so three jobs each time, all with a fixed hour to hand in.

**The start at 12:01 UTC (4 pm for the owner):**
0. Arm the start after 17:01 (22:01 UTC). Read what the owner answered to the three questions below.
1. **The car you choose in the yard has to be put together** (the owner, 27 Dec; promised for the last run): `team/notes/after.md`, draft `team/notes/v2/cars_draft.patch` (builds, nobody has seen it run).
2. **Plan part 17, steps 3 and 4 together: "clear a place and it stays clear"** (D32, the owner: "not unlimited"): bunches of infected and raiders per place (`bunch.js`), the road and the raids ask them too. The critic's list of forgotten senders is on top of `PLAN_OPEN_17.md`: read it first.
3. **A1, the jobs of the yard that are left:** engine, petrol, fuse.
4. A **breaker** for the jobs of the yard, bodies on each other and road blocks.

**After that, plan part 17:** 5 and 6 together (wall between the zones, red flare at the gate, three minutes, many infected where the flare is: D31), 7 the map that opens as you explore, 8 a look-out you climb, 10 sleep and save, 9 by day they sleep, 11 radio, 12 the mast, 13 an end for every zone.
**Then:** A1 cars, generator, people; **G2/E1** guns, aiming and AI (`team/notes/g2/`; aimed, some guns are a black disc), **S2** sound (critic first), **M2** raiders and friends with recorded movements (the mixer in `src/moves.js` can do it; needed: more in `tools/moves.mjs` `LIST`).
Left over: claw, scream and getting up from lying as recorded movements (M1); the kick with a real controller (`recoil()` in `players.js`).

## Small faults that are known and not fixed
- `doors.cjs` was red on GitHub for `0e2101b` (main): the test, not the door (an infected leaned against it). Corrected 29 Dec, `MISTAKES.md` 18
- The speed of runners goes up and down with the old step clock `ph`, not with the recorded step

## Checked and not checked
- Checked: see above. GitHub runs every test after each push to `main`: look at the last run first.
- Not checked: how fast it runs on the owner's computer, how it sounds, how a real controller feels. A speed check on a quiet machine is still open (drawing calls, triangles, time in the code).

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
```
Usage: `list_events` on the own session with kinds `rate_limit_event`, read `unifiedWindows`.

## The game link
**Newest version: `1798622778-a358`, 30 Dec 09:27 UTC, build dba76c06** (use it as `base_version` for the next one).
An artifact, private to the owner until they share it: https://claude.ai/artifact/KcfZ2iJ3vssBVgfSoEfs3w (slug `96bf4957-3feb-4a7e-b946-51beced68272`). First version 29 Dec 2026, 09:49 UTC, the same build as `index.html` of that day. A new version reloads the page for whoever is playing: not in the middle of an evening.
