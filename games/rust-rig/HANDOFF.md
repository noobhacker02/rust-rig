# Where we are: read this first after every break

Updated: 29 Dec 2026, 09:50 UTC, at 95% of the limit. The next start is set for 11:02 UTC.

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

## The state that went out on 29 Dec (about 10:00 UTC)
Asked by the owner at 09:35: keep it scarier, make an artifact, and code that runs, "make sure it's actually good". **The artifact has the new build; `main` and `index.html` do not yet** (`main` is at `21304ad`). 40 test runs were green on exactly that file. One was not, twice, with two different faults, so nothing went into `main`: `camp.cjs` with its normal luck (seeds 11 and 23 are green). First "nobody ever shouts: reload" (four fights were too few, it now goes on for up to eight), then **"nothing left to shoot, and only 7 of 10 stop"**. Not known yet whether that is luck or a real fault of raiders without bullets.

**The game link is an artifact.** Address and slug: last lines of this file. For an update: all tests green, `node build.mjs`, `cmp index.html test/out/game.html`, `node test/frame.cjs`, then publish `index.html` to the same artifact (never a new one), so the owner's link stays the same.

## First things after the break
0. **The red `camp.cjs`:** print what the raiders do who have no bullets left and go on (weapon, `r.s`, `r.fear`, on foot or on a car). Fix the game or the test, whichever is wrong. Then `/scratchpad/finish.sh` does it by hand: all green, `node build.mjs`, `cmp index.html test/out/game.html`, push to `main`, look at GitHub.
1. **The first thing a new player sees is a wrench without a hand** (picture: `test/out/frame-play.png` of `frame.cjs`). It is held so low that the hand is outside the picture: `LOW` in `src/blow.js`, hand at y -0.3 with z -0.36, the lower edge of the picture is about y -0.25 there. Try y -0.235, z -0.42. Before and after with `team/notes/feel-scripts/view.cjs` (copy it into `test/` for that), then `blow`, `hands`, `grip`, `page`.
2. Then the list below, S1 first: "keep it scarier" is the owner's newest word.
3. Not measured yet (`team/notes/breaker-m1.md`): two players at once, bullets of raiders at infected, 20 pictures a second for other kinds than runner and brute. The fixes after the breaker are covered by `hit.cjs` and `moves.cjs`, but nobody else has looked at them.

## Next, in this order
1. **S1 before the pretty things?** The feel report puts it at the top: no rest between fights (an enemy is near 60 to 96% of the time, one fight took 166 s; `chase.js:163`, `HU` in `monsters.js`), and the first enemy comes only after 141 to 209 s (`yard.js:100`). It is small work with a big effect. Plan it, have the critic attack it.
2. **M2:** raiders and friends with recorded movements. The mixer in `src/moves.js` can do it already; needed: more movements in `tools/moves.mjs` (`LIST`), and a hook for them in `anim()` like the one for infected.
3. **H1** hands and arms, said five times by the owner. **G1** rest: kick with weight (`players.js`, recoil; `core.js` `fpSpring`), sounds for a hit in the head and a kill, a small mark on the screen, nailer and flare gun are useless.
4. **L1** light, **F1** truck (0 to 50 in 6.2 s is flat, camera is bolted on), then S2, E1.
5. Claw, scream and getting up from lying as recorded movements (left over from M1).

## Small faults that are known and not fixed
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
