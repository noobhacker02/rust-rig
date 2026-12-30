# Where we are: read this first after every break

Updated: 30 Dec 2026, 02:06 UTC. **Always two starts are armed**, one minute after the next reset and one after the reset after that (now 30 Dec, 07:01 and 12:01 UTC). First thing at every start: arm the one that is missing. The owner's clock is four hours ahead of UTC (they call 21:00 UTC "1 am"): give them times on their clock. A full run costs about 12% of the week, the week starts anew on 5 Jan, 09:00 UTC. **After the hands, the order is the table at the top of `WISHES.md`**, and somebody who did not build it checks every "done" in it (`rust-rig-owners-eye`).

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

## The state that is out (29 Dec, 23:27 UTC)
`main`, `index.html` and the artifact have the same build (md5 5d3843e5464fa230b55203b61d926fa0, 30 Dec 03:19 UTC). 54 of 54 runs green on it (`bash test/all.sh`, about 20 minutes).
New in it: the light (L1), the truck wheel nut by nut (A1 step 1), clear own view, guns pulled back at walls, hand on the truck door, throwing with the arm, raiders who wait in the dark in the forest (V1).
Open: `camp.cjs 11` was red in two of nine runs on this build, not understood (MISTAKES 24). NOT CHECKED: whether the game opens slower since the truck (measure the time until the menu, a4aa401 against now, on a quiet machine; two tries of the lead gave no number because the script waited for the wrong sign: look at how `test/frame.cjs` waits).

**For an update of the game link:** all tests green, `node build.mjs`, `cmp index.html test/out/game.html`, `node test/frame.cjs`, then publish `index.html` to the same artifact (never a new one), so the owner's link stays the same.

## In work right now
**This run (30 Dec, 02:01 to 07:00 UTC), three helpers at work since 02:06 UTC,** each in its own git worktree, each saves as it goes; the lead copies it into the repository:
- **A1 step 2** has handed in (02:49): `steps.js` for all jobs, the battery, no own shadow at any job; merged, arm and lamp at close work put right by the lead. Headlight, door, engine, petrol, fuse: not begun, design in `team/notes/actions2.md`
- **O1 plan** for the open desert: written, `PLAN_OPEN.md` with `team/notes/o1/map.jpg` and a rough trial (`before-after.jpg`). The critic has read it (02:43): build it, changed. Part 16 of the plan wins. Step 1 is the next window's job
- **V2:** dead bodies apart, pickup and four by four to put together, painted loot, the burst through walls: `scratchpad/v2`, patch `v2.patch`, notes `notes/after.md`
- load time, old (hands of 28 Dec) and new side by side on the busy test machine: 23.4 and 24.0 s against 24.8 and 24.9 s until the menu, 4 % more: not a problem
- first look at all guns for G2: `team/notes/g2/`
- the lead: `camp.cjs 11` understood and put right (MISTAKES 24), the warning at a road block (`STARE`, `test/warn.cjs`), on the session branch only so far. Now: how long the game takes to open
- **O1 step 1** started early, 02:49 UTC, hands in at 03:35: `scratchpad/o2`, patch `o1-step1.patch`, notes `notes/open.md`
- V2 has handed in (02:45): bodies, loot, burst are on the session branch (`b538fc6`), the cars in the yard are a draft (`team/notes/v2/cars_draft.patch`, how-to in `team/notes/after.md`)
Then: breaker, whole test run, main, link.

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

**The start at 07:01 UTC (11 am for the owner): three helpers at once**
1. **O1 step 1, a and b, then c** (`PLAN_OPEN.md` part 16, it wins): one builder, alone in `world.js`, `places.js`, `desert.js`. Hand in after b if time is short: from there it can be shown.
2. **The car you choose in the yard has to be put together** (the owner, 27 Dec): how, and which places in the code, is in `team/notes/after.md`; a draft is in `scratchpad/v2_cars_draft.patch` if it is still there.
3. **A1, the jobs of the yard that are left, then searching** (`team/notes/actions2.md`, `PLAN_ACTIONS.md`).

**The start at 12:01 UTC:** a **breaker** for everything of the two windows before (hands, wheels, light, own view, yard jobs, bodies, road block), O1 step 1 d and e, A1 repairs.

**After that:** O1 steps 2 to 5 (part 16), A1 cars, generator, people; **G2/E1** guns, aiming and AI (`team/notes/g2/`; aimed, some guns are a black disc), **S2** sound (critic first), **M2** raiders and friends with recorded movements (the mixer in `src/moves.js` can do it; needed: more in `tools/moves.mjs` `LIST`, a hook in `anim()`).
Left over: claw, scream and getting up from lying as recorded movements (M1); the kick with a real controller (`recoil()` in `players.js`).

## Small faults that are known and not fixed
- `doors.cjs` was red on GitHub for `0e2101b` (main): the test, not the door (an infected leaned against it). Corrected 29 Dec, `MISTAKES.md` 18
- The speed of runners goes up and down with the old step clock `ph`, not with the recorded step

## Checked and not checked
- Checked: see above. GitHub runs every test after each push to `main`: look at the last run first.
- Not checked: how fast it runs on the owner's computer, how it sounds, how a real controller feels. A speed check on a quiet machine is still open (drawing calls, triangles, time in the code).

## Questions the owner has not answered yet
Is an evening of one and a half to two and a half hours right (20 to 40 minutes for each of the four open areas)? Is the bell right as the first strange load (we go on with yes)? Is putting on a wheel too fast, too slow or right? Is the new light too dark? Do the kick, the sounds and the controller feel right? Browser or later a real program? Do Codex's pieces need a yes each time?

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
**Newest version: `1798586704-faba`, 29 Dec 23:25 UTC, build 1497a334** (use it as `base_version` for the next one).
An artifact, private to the owner until they share it: https://claude.ai/artifact/KcfZ2iJ3vssBVgfSoEfs3w (slug `96bf4957-3feb-4a7e-b946-51beced68272`). First version 29 Dec 2026, 09:49 UTC, the same build as `index.html` of that day. A new version reloads the page for whoever is playing: not in the middle of an evening.
