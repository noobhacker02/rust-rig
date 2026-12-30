# Plan 4: looks, feel, fun and fear

Written 29 Dec 2026. It comes before `PLAN3.md` where the two differ. Goal and numbers: `GOAL.md`. Where we are: `HANDOFF.md`.
It is built on five reports of the same day: `team/notes/player.md` (marks for pictures), `feel.md` (feel in numbers), `code.md` (code of others), `resources.md` (free packs), `wishes.md` (all 153 wishes against the game).

## What the reports say in five lines
1. The truck (8 of 10) and two friends in the cab (8 of 10) are good. **People, hands and infected are not (2 to 5 of 10)**, and they are what one looks at.
2. **Every movement is a sine from a formula.** Nothing has weight: infected stand like dolls, all the same.
3. **Some things were built and never reached the player.** Example: the wider picture at speed was cancelled by another line. So: measure what arrives, not what the code wants.
4. Nothing happens for too long, and who sits in the truck is never scared.
5. Light: too dark in the forest, brown fog in the city, no contrast.

## Order (most worth for the work first)
| Job | What the player sees | Wish | State |
|---|---|---|---|
| **M1** | Infected move like recorded people: drag a leg, sway, claw, get up from the ground. No two alike | looks, fear | **built 29 Dec**, broken twice by the breaker, fixed. Left for later: claw, scream, getting up from lying as recorded movements |
| **M2** | Raiders and friends walk, run, step sideways, duck and reload with recorded movements | looks, feel | after M1 |
| **H1** | Own arms and hands: sleeves with folds, real hands | looks, said 6 times | **done 29 Dec**, `PLAN_HANDS.md` |
| **G1** | Every gun kicks in its own way, hits are felt (sound, small mark, the hit one stops for a blink) | feel | rules built 29 Dec (small hits slow, hard ones stop, a warning before a strike, aiming up and down counts). Second part built 29 Dec: kick with weight, sounds for head and kill, mark on the screen, nailer and flare gun. Open: somebody has to feel it with a real controller |
| **L1** | Eyes get used to light and dark, lamps glow, headlights light what they hit, contrast in forest and city | looks, fear | **done 30 Dec**, `PLAN_LIGHT.md` |
| **F1** | Truck: a stronger start, sound and shake that go with it | feel | **done 29 Dec**, `PLAN_DRIVE.md` |
| **S1** | Scares for the people in the truck, attacks come at the right moments, silence before | fear, fun | built 29 Dec, plan and what came out differently: `PLAN_SCARES.md` |
| **A1** | Every action is a movement you see, not a wait (`PLAN_ACTIONS.md`). The owner: first after truck and hands | feel | step 1 (truck wheel) **done 30 Dec**, next: battery, door, lamp, fuse |
| **O1** | Open world: four big open areas, decisions about people and cargo. The owner: after A1 | fun | `PLAN_OPEN.md` (30 Dec), at the critic |
| **G2** | Every gun better, more guns, real aiming; enemies and friends act smarter. The owner: after O1 | fun, feel | |
| **S2** | Music that follows danger, echo by place, recorded sounds | fear, feel | |
| **E1** | Raiders and infected think better (rest of `PLAN_AI.md`) | fun | |

Each job: its own short plan, review by somebody else, build, review by somebody else, before and after in numbers and pictures in `IMPROVEMENTS.md`.

## M1. Infected with recorded movements

**What we use:** Mesh2Motion, 250 movements, CC0 (may be sold), licence read by the helper and by me. Only the folder `static/assets/human/animations`. We take the movements, not the figures: our bodies, clothes, ragdoll and hit zones stay.

**How it works**
1. `tools/moves.mjs` reads the chosen files once and writes `assets/moves.bin` (20 pictures a second, whole numbers). Stored per picture: place of the hips, turns of pelvis, chest and head, places of the ankles, directions of toes, knees, upper arms, forearms, turn and bend of the wrists. All lengths in leg lengths, so that it fits thin, small and huge bodies.
2. `src/moves.js` reads that file and mixes movements. Each infected has its own walk, its own stand and its own rhythm from its seed.
3. **Feet do not slide:** the movement goes forward by the way the body really went, divided by the way one round of the clip covers. Not by time.
4. `anim()` in `src/body.js` takes the hips, trunk, ankles and hands from the clip instead of `gait()`. All that is good today stays on top: leaning into speed, blows, hits, looking at you, twitches, hands that reach for you, feet on slopes, the ragdoll, and `flow()`, which makes every change soft.
5. One-time movements: claw, scream, get up from the ground.

**Who moves how:** normal ones: three walks, drunk, injured, two ways to stand, run. Brute and hauler: heavy slow walk, slower and wider. Caller: stands, screams. Watcher stays as it is: it is scary because it does not move. The crawler and the four-legged stay for now.

**Red test first** (`test/moves.cjs`), all red or impossible today:
- Two infected next to each other are not in the same posture (today only the phase differs).
- A planted foot slides less than 2 cm per step at every speed from 0.4 to 5 m/s.
- No joint jumps more than a limit from one picture to the next, also when walk becomes run, claw, blow, fall, get up.
- Feet stay on the ground on a slope: at most 3 cm in or above.
- No hand or arm in the own body (`limbs.cjs` stays green for all kinds).
- 24 infected cost at most 0.3 ms more per picture than today.

**Not to break:** `limbs.cjs`, `hands.cjs`, `raiders.cjs`, `hit.cjs`, `lies.cjs`, `hunts.cjs`, the ragdoll, hit zones (heads must be where they are seen).
**Switch:** `OPT.moves` off in the debug page gives the old movement, for before and after.
**Size:** at most 150 KB more in the page.
