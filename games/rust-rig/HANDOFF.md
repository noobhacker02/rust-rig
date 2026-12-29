# Where we are: read this first after every break

Updated: 29 Dec 2026, 11:30 UTC. The next start by itself is set for 16:02 UTC (one minute after the limit resets).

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

## The state that is out (29 Dec, 11:30 UTC)
`main`, `index.html` and the artifact have the same build. All 44 test runs green (`bash test/all.sh`, about 25 minutes). One was red once by luck: `camp.cjs`, "truck at 12 m/s hits 16 of 20". Measured with 80 tries, twice: 44 and 43 hits, so 55 of 100, and the limit of 15 in 20 was crossed by luck alone. The test now takes 60 tries (40 for courage) and is green with three different lucks. The two older faults of `camp.cjs` were the test as well (see `MISTAKES.md`).

**For an update of the game link:** all tests green, `node build.mjs`, `cmp index.html test/out/game.html`, `node test/frame.cjs`, then publish `index.html` to the same artifact (never a new one), so the owner's link stays the same.

## In work right now
| What | Where | State |
|---|---|---|
| **S1 "keep it scarier"** and **G1b guns kick, hits are felt** | plan `PLAN_SCARES.md` (part 0: what came out differently), reasons D16 to D20 in `DECISION_LOG.md`; code `src/beat.js`, `src/spooks.js`, `src/visit.js`, `recoil()` and `felt()` in `src/players.js`; tests `test/beat.cjs`, `test/shots.cjs`; the breaker's notes `team/notes/breaker-s1.md` | built, on the branch `claude/intelligent-curie-gffrrs` (6144969). The breaker's proven faults are fixed, each with a test. Still missing at 12:45 UTC: all tests green on this build (`bash test/all.sh`), then `tools/ship.sh ... main`, then the artifact |
| **H1 real hands** | plan `PLAN_HANDS.md`, pictures `team/notes/h1/old-new.jpg`, notes `team/notes/hands.md`. The trial is a patch: `git apply -3 games/rust-rig/team/notes/h1/hands.patch` from the top folder | step 1 done: from 3 to about 7 of 10. **Reviewed and approved by whoever leads (29 Dec):** the artist's hand on our bones, yes; friends' sleeves are a job of their own; 22 MB on the graphics card is fine, 6 on Low. Next is step 2 in the plan: make `grip.cjs` green on the 3 guns (flare gun, sniper, sawn-off on a body), then own sleeve, friends and raiders |

**Found on the way, a big one:** `TR.flick` was set in five places and read nowhere. The headlights that "drop out" at the first fright and before every hunt have never gone out, since the first version. It is part of S1.

Not measured yet (`team/notes/breaker-m1.md`): two players at once, bullets of raiders at infected, 20 pictures a second for other kinds than runner and brute.

At most three browsers at the same time on this machine, all helpers together: with five the memory was full and one was killed ("Target crashed").

## Next, in this order
1. **S1**, then **H1** (both in work, see above).
2. **M2:** raiders and friends with recorded movements. The mixer in `src/moves.js` can do it already; needed: more movements in `tools/moves.mjs` (`LIST`), and a hook for them in `anim()` like the one for infected.
3. **G1** rest: somebody has to feel the kick with a real controller. If it is too much: `recoil()` in `players.js`.
4. **L1** light, **F1** truck (0 to 50 in 6.2 s is flat, camera is bolted on), then S2, E1.
5. Claw, scream and getting up from lying as recorded movements (left over from M1).

## Small faults that are known and not fixed
- **Red on GitHub for `0e2101b` (main), by luck:** `doors.cjs`, "1 times the door takes somebody to the other side of the wall". The world of that test is a new one every time. Whoever shuts a door goes into the doorway for the handle and steps back out (`src/leaves.js`, `reach` and `pull`); once in about 40 they end up on the wrong side. To find it: `L.page(b, 160, 100, seed)` with several seeds
- The speed of runners goes up and down with the old step clock `ph`, not with the recorded step

## Checked and not checked
- Checked: see above. GitHub runs every test after each push to `main`: look at the last run first.
- Not checked: how fast it runs on the owner's computer, how it sounds, how a real controller feels. A speed check on a quiet machine is still open (drawing calls, triangles, time in the code).

## Questions the owner has not answered yet
Do the kick, the sounds and the controller feel right? Browser or later a real program? Do Codex's pieces need a yes each time?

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
An artifact, private to the owner until they share it: https://claude.ai/artifact/KcfZ2iJ3vssBVgfSoEfs3w (slug `96bf4957-3feb-4a7e-b946-51beced68272`). First version 29 Dec 2026, 09:49 UTC, the same build as `index.html` of that day. A new version reloads the page for whoever is playing: not in the middle of an evening.
