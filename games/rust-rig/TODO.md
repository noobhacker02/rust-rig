# What is left to do

**The game is paused since 30 Dec 2026, 18:05 UTC** (10 pm for the owner): "stop for a while, save all stuff, we gotta restart later when I tell you". Nothing starts by itself, both automatic starts are switched off. **Begin only when the owner says go.**

This is the one list. The owner's own words are in `WISHES.md`, how everything works is in `HANDOFF.md`, what we learned is in `LESSONS.md`.

## Where the game is

| What | Where | State |
|---|---|---|
| **The game one can play today** | The game link, and `index.html` on `main` | 30 Dec, 14:00 UTC, build 48b2cab5. Every test green, two breakers have been at it |
| **The newer game:** gate with the red flare, map that opens, fuse, siphoning and the front of a car by hand | Branch `claude/intelligent-curie-gffrrs` | Built and put together. 31 of the 64 test runs were done on it, all green (which ones: `HANDOFF.md`). **No breaker has looked at it, so it is not on `main` and not in the link** |

## The first hour after "go"

1. Read `HANDOFF.md`. Look at the usage limit first (`list_events`, kinds `rate_limit_event`).
2. `git fetch`, go on from the branch above, `bash test/setup.sh`, build, `page`, `flare`, `chart`.
3. **A breaker who built none of it**: the brief is written, `team/notes/brief-breaker-3.md` (gate, map, hands).
4. Repairs, then the whole test run (`bash test/all.sh`, 25 minutes), then `bash tools/ship.sh message.txt main`, then the same game link.
5. Tell the owner in three lines, with a picture of the gate.

## The list, in the owner's order (30 Dec)

| # | What | It is finished when | Plan |
|---|---|---|---|
| 1 | **Gate, map, hands** | the breaker finds nothing bad and it is in the link | below |
| 2 | **Check the whole game in depth** | the ten worst faults are there with a picture each, the rest in a file, marks from 0 to 10 for each part | `team/notes/brief-check.md`, ready |
| 3 | **Plan the game together with the owner** | they have decided at most eight questions, asked with pictures | comes out of 2 |
| 4 | **Sound**, the biggest gap | places and walls change what you hear, music follows the danger, infected and people have recorded voices | `PLAN_SOUND.md`, critic first |
| 5 | **Cut scenes** | the big moments have one: gate, start and end of a zone, somebody dies, you meet people | a list of moments first, together with 4 |
| 6 | **Rest, sleep, a trip that is saved** | you lie down in a house you made safe, and go on from there the next evening | `team/notes/plan-sleep.md`, critic first |
| 7 | **All guns better, more guns, real aiming. Enemies and friends smarter** | aiming down every gun shows the enemy; hurt raiders are helped by friends; infected follow a trail of blood; a pack goes round you | `team/notes/g2/`, `PLAN_AI.md` steps 3 to 6 |
| 8 | **Radio signals, towers you climb** | you find the way by listening and by looking from high up | `PLAN_OPEN_17.md`, steps 8, 11, 12 |
| 9 | **Forest, snow and city as wide as the desert**, each with an end of its own. **Decisions about people and what you take along** | you can start and end in any zone | `PLAN_OPEN.md`, `PLAN_OPEN_17.md` step 13 |
| 10 | **About 17 more actions by hand** | no ring that fills up is left | `PLAN_ACTIONS.md`. Next: petrol pump, searching, repairs, generator, helping people |
| 11 | **Raiders and friends move like recorded people** | feet stand still on the ground, as with the infected | `src/moves.js` can do it, more moves in `tools/moves.mjs` |
| 12 | **Clouds with depth, motion blur with a switch** | | with the light |
| 13 | **Cars, houses, props, snow made again, better** | marks of 7 and more | after 2: it says what is weakest |
| 14 | **A real Windows program, Steam** | | only when the owner says so |

## Step 1: what is still open in the gate, the map and the hands

**Gate** (`src/wall.js`, `src/wallbody.js`, `test/flare.cjs`, notes `team/notes/flare.md`)
- The minute behind the gate is not quiet for somebody alone: some stand there already. Idea: the guards clear the inside when the light goes up.
- The bot's truck stopped once at s 425 behind the gate, in an older build at s 399 too. Why is not known.
- Nobody has looked at: the wall from the north, the red light by day, the captain in his bunk, the guards from near, the card in the caravan, the page "What we know".
- Not tested: firing from a seat of the truck, a dead friend who comes back after the gate, a supply crate near the wall.
- The supply crate still says "Red smoke". Red means the gate now, so it needs another colour.
- Nobody has heard horn, gate and chains. Pictures a second with four players at the gate were not measured.

**Map** (`src/chart.js`, `test/chart.cjs`, notes `team/notes/chart.md`)
- In the city names lie over houses. Pencil crosses you make yourself (with the field glasses) are not built.

**Hands** (`src/steps.js`, `src/filling.js`, `src/carwheel.js`, `src/carfront.js`, notes `team/notes/actions5.md`)
- Not begun: petrol pump. Not looked at: siphoning from a wreck, all of it by day, jeep and bus, a fuse while a front is on.

**Tools**
- esbuild to 0.28.2 (`npm install --ignore-scripts --no-fund esbuild@0.28.2`), the old one has a warning. It is not in the game.
- `tools/names.mjs` shows 28 names on the merged state, 20 of them were looked through.

## Half done since earlier

| Asked for | What is missing |
|---|---|
| It must not lag | A number from the owner's computer: Settings, "Test this computer" |
| Keep it scarier | Does the road worker scare or annoy? With four players a long quiet never comes |
| Controllers | Nobody has tried a real one. Buttons cannot be changed |
| Settings for everything | A page for keys and buttons, a page for sound, how hard it is |
| Real cars, big roads full of them | The motorway is 92 m long |
| A safe yard "at some random place" | It is always the same one |
| Learn from other games and open code | The open list in `REFERENCES.md` |

Small known faults: `HANDOFF.md`, "Small things that are known and open". Older boxes: `PLAN3.md`.

## Questions for the owner

Ask few at a time, with a picture, when they are back.

1. Ordinary flares burn **white** now, so that red always means "the gate opens". Fine? (Ours, not asked yet)
2. Alone, parking right in front of the shut gate and waiting is death. Good, or too hard?
3. If only some get through the gate, may the dead come back in the next zone?
4. If all die: you wake up where you last slept, with what you had then. Hard enough?
5. A whole day is 36 minutes, half of it night. Good?
6. What bugs you most when you play it?
7. The code on GitHub is public, everybody can copy it. Keep it, or private? (Private: a full test run on GitHub costs 116 of 2,000 free minutes a month)
8. Putting on a wheel: too fast, too slow, right? Do the kick of the guns and the controller feel right?
9. Later a real program, or does the browser stay?
10. Does every piece by Codex need a yes?
