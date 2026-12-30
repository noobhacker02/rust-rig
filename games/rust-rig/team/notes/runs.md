# Reports of the runs before (taken out of HANDOFF.md on 30 Dec, 13:35 UTC, word for word)

Newest on top. Only for looking something up: what is still open from here stands in `HANDOFF.md`.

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
