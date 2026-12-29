# Where we are: read this first after every break

Updated: 29 Dec 2026, 18:20 UTC. **Always two starts are armed**, one minute after the next reset and one after the reset after that (now 21:01 and 02:01 UTC). First thing at every start: arm the one that is missing. The owner's clock is four hours ahead of UTC (they call 21:00 UTC "1 am"): give them times on their clock. A full run costs about 12% of the week, the week starts anew on 5 Jan, 09:00 UTC. **After the hands, the order is the table at the top of `WISHES.md`**, and somebody who did not build it checks every "done" in it (`rust-rig-owners-eye`).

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

## The state that is out (29 Dec, 17:22 UTC)
`main`, `index.html` and the artifact have the same build (md5 e580fadf...). All 48 test runs green on it (`bash test/all.sh`, 20 minutes when the machine is not full). `frame.cjs` was red once: the page needed more than 30 seconds to open while four browsers were running; run again alone it was green.
New in it: the truck (F1) and a pause that is really silent.

**GitHub's run of `main` (3efcaac) is red**: only `frame.cjs`, "waitForSelector: Timeout 30000ms" while the page opens. Because of it `menu`, `bench` and `feel` did not run there (all green here on the same build). The work branch waits 150 seconds now and is green here; it reaches `main` with the hands. NOT CHECKED: whether the game opens slower since the truck. Measure the time until the menu, old build (a4aa401) against new, on a quiet machine, before calling it only a short wait.

**For an update of the game link:** all tests green, `node build.mjs`, `cmp index.html test/out/game.html`, `node test/frame.cjs`, then publish `index.html` to the same artifact (never a new one), so the owner's link stays the same.

## In work right now
| What | Where | State |
|---|---|---|
| **S1 "keep it scarier"** and **G1b guns kick, hits are felt** | plan `PLAN_SCARES.md` (part 0: what came out differently), reasons D16 to D20 in `DECISION_LOG.md`; code `src/beat.js`, `src/spooks.js`, `src/visit.js`, `recoil()` and `felt()` in `src/players.js`; tests `test/beat.cjs`, `test/shots.cjs`; the breaker's notes `team/notes/breaker-s1.md` | **done, in `main` 29 Dec 13:25 UTC** (index.html md5 dda40298, 46 of 46 test runs green on it), same file behind the game link. Left over: the list NOT CHECKED at the end of `team/notes/breaker-s1.md`, how near fights are with 1 and 4 players in all four areas (`team/notes/feel-scripts/pace.cjs`, old against new), and whether the owner finds it scary |
| **H1 real hands** (the owner on 29 Dec: "make it real", "finish the hands now") | plan and review `PLAN_HANDS.md`, sheet old against new `team/notes/h1/old-new-final.jpg`, notes `team/notes/hands.md` | **both red tests are fixed (18:12 UTC, build 413cfabb), all tests run on it.** Green: `python3 team/notes/h1/ship-texts.py`, `bash tools/ship.sh team/notes/h1/ship-message.txt main`, game link |
| **L1 light** | plan with numbers and open flaws `PLAN_LIGHT.md`, notes `team/notes/light.md`, pictures `team/notes/l1/old-new.jpg`. The trial is a patch on `a4aa401`: `team/notes/l1/light.patch` | first half done 29 Dec 17:05 UTC (looks far better; five flaws are listed in the plan). Second half after the reset: move it to today's `main`, take care of the flaws, tests |
| **F1 the truck** | plan, both reviews and what became of them `PLAN_DRIVE.md`, numbers `IMPROVEMENTS.md`, reasons D21 | **done, in `main` 29 Dec 17:22 UTC.** Open: how the engine sounds (the owner), cost of a turn on a quiet machine, winch, top speed in the city |
| **A1 actions are movements, not waits** (the owner, 29 Dec: comes first after truck and hands) | `PLAN_ACTIONS.md`: every job in a table, today and then | plan written and read by a critic (seven points at its end win over the text). Nothing built. Next: step 1, wheels of the truck |
| **O1 open world**: four big open areas, decisions about people and cargo | the owner's answers: end of `WISHES.md`, reasons D22 in `DECISION_LOG.md`, old notes `PLAN3.md` 4g | plan has to be written (desert first) |
| **S2 sound you are afraid of** | `PLAN_SOUND.md` | plan written, not reviewed. Comes after A1 and O1 |

**Found on the way, a big one:** `TR.flick` was set in five places and read nowhere. The headlights that "drop out" at the first fright and before every hunt have never gone out, since the first version. It is part of S1.

Not measured yet (`team/notes/breaker-m1.md`): two players at once, bullets of raiders at infected, 20 pictures a second for other kinds than runner and brute.

At most three browsers at the same time on this machine, all helpers together: with five the memory was full and one was killed ("Target crashed").

## Next, in this order
1. **H1** and **L1** (both in work, see above).
2. **M2:** raiders and friends with recorded movements. The mixer in `src/moves.js` can do it already; needed: more movements in `tools/moves.mjs` (`LIST`), and a hook for them in `anim()` like the one for infected.
3. **G1** rest: somebody has to feel the kick with a real controller. If it is too much: `recoil()` in `players.js`.
4. **L1** light, **F1** truck (0 to 50 in 6.2 s is flat, camera is bolted on), then S2, E1.
5. Claw, scream and getting up from lying as recorded movements (left over from M1).

## Small faults that are known and not fixed
- `doors.cjs` was red on GitHub for `0e2101b` (main): the test, not the door (an infected leaned against it). Corrected 29 Dec, `MISTAKES.md` 18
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
