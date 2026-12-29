# Where we are: read this first after every break

Updated: 29 Dec 2026, 07:10 UTC, at 90% of the limit. The next start is set for 11:02 UTC. Whoever leads brings this up to date after every step and always before a limit.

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

## First thing after the break: finish the strike, then everything goes into `main`
`main` is at `21304ad`. All of today's infected work is only on the branch `claude/intelligent-curie-gffrrs`, because one test is red and the last fixes have not been through the whole set.

1. **Red: `hit.cjs`, "walking backwards does not save anybody".** Who walks backwards at 3.2 m/s is still never hit (the breaker measured the same: 0 blows in 25 s, before M1 1; at 2.5 m/s 0, before 10). The place: `src/monsters.js`, search for `leap`. The message of commit `53e3d9f` says it is solved: **that is wrong.** Two tries did not help (faster leap, speed from real movement). Next: print distance, `m.spd` and `away` for every step between the snarl and the blow instead of guessing.
2. Then the whole set on the new build. On the state before the breaker's fixes (`4652150`) these were green: trip, deal, lamps, gates, weight, clothes, wall, sounds, grip, acts, cablies, photos, dog, desert, friends, doors, blow, moves, hands, newguns, hunts, first 1. On the last state only hunts is run (green) and hit (red, see 1). **Never run on any of it:** climb, give, join, again, bag, racks, camp 11 and 23, first 4, bench, menu.
3. Push to `main`, look at the GitHub run.
4. What the breaker found and nobody has fixed or measured yet (`team/notes/breaker-m1.md`):
   - an infected on its knee slides towards a raider while it gets up (5.75 m in 1.17 s; before M1 3.25 m): `monsters.js`, the raider branch moves it before `m.wait` is asked
   - crouched in the dark you are now found at 4 m in 7 of 14 tries, before M1 never, because those who wait drag themselves about. Good for fear, but the owner should say
   - not tested by anybody: two players at once, bullets of raiders at infected, 20 pictures a second for other kinds than runner and brute
   - fixed, but not measured again by somebody else: struck on the truck bed, warning that stays after a fall or after getting into the truck, crawler in front catching bullets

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
- Checked: see above, "First thing after the break". GitHub runs every test after each push to `main`; the run for `21304ad` was green.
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
