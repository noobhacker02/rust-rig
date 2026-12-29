# Where we are: read this first after every break

Updated: 29 Dec 2026, 07:10 UTC. Whoever leads brings this up to date after every step and always before a limit.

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

## Next, in this order
1. **S1 before the pretty things?** The feel report puts it at the top: no rest between fights (an enemy is near 60 to 96% of the time, one fight took 166 s; `chase.js:163`, `HU` in `monsters.js`), and the first enemy comes only after 141 to 209 s (`yard.js:100`). It is small work with a big effect. Plan it, have the critic attack it.
2. **M2:** raiders and friends with recorded movements. The mixer in `src/moves.js` can do it already; needed: more movements in `tools/moves.mjs` (`LIST`), and a hook for them in `anim()` like the one for infected.
3. **H1** hands and arms, said five times by the owner. **G1** rest: kick with weight (`players.js`, recoil; `core.js` `fpSpring`), sounds for a hit in the head and a kill, a small mark on the screen, nailer and flare gun are useless.
4. **L1** light, **F1** truck (0 to 50 in 6.2 s is flat, camera is bolted on), then S2, E1.
5. Claw, scream and getting up from lying as recorded movements (left over from M1).

## Small faults that are known and not fixed
- "Tap to break free" stays on the screen after a new start (`resetPlayer` never clears `p.dr`)
- The painted can lies inside the real can (`bodies.js:715`, `cargo.js:18`)
- The glowing infected grabs through walls (`monsters.js`, search for its light)
- At the start the wrench is held without a hand
- The speed of runners goes up and down with the old step clock `ph`, not with the recorded step

## Checked and not checked
- Checked: see the lines "Checks" in the last commits. GitHub runs every test after each push to `main`; the run for `21304ad` was green.
- Not checked: how fast it runs on the owner's computer, how it sounds, how a real controller feels. A speed check on a quiet machine is still open (drawing calls, triangles, time in the code).
- The game link: `index.html` is still the state of 28 Dec, 12:14 UTC. It is built again after a round with all tests green.

## Questions the owner has not answered yet
How do they open the game (which link or file)? Do the kick, the sounds and the controller feel right? Browser or later a real program? Do Codex's pieces need a yes each time?

## How to go on
```
cd games/rust-rig && bash test/setup.sh      # once per machine
node test/page.cjs                           # does it start?
node test/moves.cjs                          # infected: feet, variety, cost. "old" behind it = the old movement
node test/strip.cjs                          # sheet of pictures or film of them, see the top of the file
node tools/names.mjs                         # names that new code uses and that somebody else has already
```
Usage: `list_events` on the own session with kinds `rate_limit_event`, read `unifiedWindows`.
