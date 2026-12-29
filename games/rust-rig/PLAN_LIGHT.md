# The light: what is lit reads at once, what is not lit is only guessed

Fear lives in black corners beside a small light. So the plan is not "brighter". It takes light away where no lamp is and gives it to the lamps.
Picture: `test/out/light-old-new.jpg` (12 places, old beside new). Numbers: `node test/lightview.cjs`. A trial of A to F runs already in this copy.

## What is wrong today (lines of main a4aa401)
1. **The fill light is as strong as the lamps.** Sky light 0.95 to 1.15 (look.js 558, 573, 603) and the mirrored sky (look.js 808) light everything a little. A torch lights 4 % of the forest picture.
2. **The fog shines by itself.** It mixes in one brown (stage.js 61, colour and thickness look.js 598 to 600, times 2.1 in fog, look.js 626). Lit against unlit in the city: 1.3 times from the cab, 1.6 with four players.
3. **Headlights do not light what stands.** People, trees and houses get 17 % of what the road gets, near or far (stage.js 73, `mix(.17,1.,uu)`). A raider 25 m ahead in full light is 36 points, 60 bright against 35 behind him.
4. **One fixed opening of the film for all** (look.js 831). Out of a lit house the wood is as bright at once as after 4 s (measured: 20.6 and 20.7).
5. **Lamps have no halo.** Bloom is two sizes stretched (look.js 262), shafts are paper cones without depth (look.js 155), bulbs are weak (truck.js 2508, main.js 1304).
6. **Menu:** no lamp shines on the truck (main.js 1356).

## What I choose
- **A. Light budget** (look.js `PL`): fill light down to about a half, moon up a little. Fog stays nearly as thick (city 0.045 to 0.036) but goes dark and cold, the glow of the burning city only where it burns. Wet ground less black (mats.js 476), so that lamps show on it.
- **B. Headlights by distance** (stage.js): what stands gets 14 % close by and all of it from 23 m on. The lit road throws light back onto trunks, walls and people beside it. Torch three times as strong with a wider soft edge; close things are held down as before.
- **C. Light in the air** (look.js `mAir`): from the depth picture the line of sight is followed through each lamp's cone or ball. Strong when you look into a lamp, faint behind your own, a tenth indoors. It takes the place of the paper cones. The nearest 14 lamps, cars and raiders too. **Not in the trial yet:** it must follow the weather (`U.haze`, as the cones do), now it is as strong in clear air as in fog.
- **D. Eyes** (look.js `mEye`): each view has one point that says how far its eye is open. Two tiny pictures take turns, nothing is read back. Into the light 0.35 s, into the dark 2.4 s, at most one step closed and 0.75 open.
- **E. Bloom up again** (`mUpB`): the small sizes are laid softly over the larger ones: one round halo, no blocks. Bulbs and headlight glass twice as bright.
- **F. Menu:** two of the four lamps that exist: a warm one in front, a cold one behind the truck.

## What I turned down
More real lights (every surface pays for each, four times). Shadows inside the shafts (60 steps per point; later, High only). Another film curve (all colours were mixed for this one). Reading brightness back from the card (it waits). Thinner fog (`G.vis`, look.js 843, hangs on it: my first try, 0.026, would let raiders see 70 % further).

## What it costs
| | High and Medium | Low |
|---|---|---|
| A, B, F | sums per lit point (B: thrown back light only for headlights that are on), no pass | the same |
| C | 2 passes over 1/16 of the points (1 depth read, 3 to 5 noise reads per lamp that is hit; 17 reads for the blur), 5 reads more in the last step. The cones are no longer drawn | nothing: no depth there, the paper cones stay |
| D | one pass of 4 points, 35 reads each, 1 read in the last step | the same |
| E | 4 passes, together 2 % of the points, 9 reads each | the same |
Counted: about 8 reads more per point of the screen, 12 at worst. The new passes go by points, not by views, so four players pay for them once.
Measured, new against old, turn by turn, best of 5 to 12: forest cab High 0.92, Medium 1.00, Low 1.04; city with four players High 1.02, Low 0.89. All on a busy machine that draws with the processor (one short round on Low said 1.21), so only good to about a tenth. **Not measured on a quiet machine, not tried on a real graphics card.**

## The test that is red today (`test/light.cjs`, to be written, uses the pictures of `lightview.cjs`)
| Nr | What | Today | Trial | Limit |
|---|---|---|---|---|
| 1 | Raider at 25 m: points, times brighter than behind him | 36, 2.9 | 68, 7.6 | 60, 5 |
| 2 | City, lit against unlit: four players, from the cab | 1.6, 1.3 | 3.1, 2.3 | 2.8, 2.1 |
| 3 | Forest with torch: lit share, lit against unlit | 4.3 %, 4.1 | 9.7 %, 8.8 | 8 %, 7 |
| 4 | Menu: share the lamps light, lit against unlit | 0.2 %, 2.4 | 38 %, 5.5 | 25 %, 4 |
| 5 | NOT brighter: unlit middle in all 12 pictures | | 10 darker, house from outside +0.3, forest cab +1.0 | today + 1 |
| 6 | Out of the lit house: unlit middle at once, after 4 s | 20.6, 20.7 | 15.6, 20.3 | a fifth more, never over today + 1 |
| 7 | Infected at 8 m: times brighter than behind them | 3.6 | **2.3, worse** | 3.6 |
| 8 | Lamps go out: middle of the window (bright end) at once, after 3 s | 25 (64), 24.6 (65) | 23 (**72**), 25.1 (**82**) | never over today |
| 9 | Time, turn by turn, best of at least 12 | 1 | 0.89 to 1.04 | High 1.10, Low 1.05 |

## Risks
- **Rows 7 and 8 are open.** 7: the torch lights the wall behind them too, so it has to fall off faster with distance. 8: the eye is half open in the dark wood and opens more in the first fright; while the lamps are out it has to go back to 0.
- **Fog and rules:** `G.vis` grows by up to 25 % in the city, 7 % in the forest. I would keep the old number for the rules. Tests: hunts, raiders, spooks.
- **Split screen:** 14 lamps for all views together. With four people far apart one may drop out: it has to fade, not blink. In the city three views had three different eyes; a flash in one view is not tested.
- **Less movement:** the eye moves half as far (written, not tested). **Shooting:** each flash closes the eye a little, ten shots must not make it dark: not measured.
- **Mirrors** (mirror.js 17) and the scanner shine by themselves and may look too bright beside darker surroundings: not looked at.

## Order
1. `light.cjs` red, then A and B with row 7. 2. D with row 8. 3. C with the weather, and E. 4. F, mirrors, scanner. 5. Low and Medium, times, tests hunts, raiders, beat, lamps, bench, photos. 6. Sheet for the owner.
