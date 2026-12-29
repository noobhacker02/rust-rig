# The light: what is lit reads at once, what is not lit is only guessed

Fear lives in black corners beside a small light. So the plan is not "brighter". It takes light away where no lamp is and gives it to the lamps.
**Built on 29 Dec 2026.** Pictures and numbers: `node test/lightview.cjs`. The test that guards it: `test/light.cjs`, on GitHub's list. What came out is at the end.

## What was wrong (lines of main a4aa401)
1. **The fill light is as strong as the lamps.** Sky light 0.95 to 1.15 (look.js 558, 573, 603) and the mirrored sky (look.js 808) light everything a little. A torch lights 4 % of the forest picture.
2. **The fog shines by itself.** It mixes in one brown (stage.js 61, colour and thickness look.js 598 to 600, times 2.1 in fog, look.js 626). Lit against unlit in the city: 1.3 times from the cab, 1.6 with four players.
3. **Headlights do not light what stands.** People, trees and houses get 17 % of what the road gets, near or far (stage.js 73, `mix(.17,1.,uu)`). A raider 25 m ahead in full light is 36 points, 60 bright against 35 behind him.
4. **One fixed opening of the film for all** (look.js 831). Out of a lit house the wood is as bright at once as after 4 s (measured: 20.6 and 20.7).
5. **Lamps have no halo.** Bloom is two sizes stretched (look.js 262), shafts are paper cones without depth (look.js 155), bulbs are weak (truck.js 2508, main.js 1304).
6. **Menu:** no lamp shines on the truck (main.js 1356).

## What I choose
- **A. Light budget** (look.js `PL`): fill light down to about a half, moon up a little. Fog stays nearly as thick (city 0.045 to 0.036) but goes dark and cold, the glow of the burning city only where it burns. Wet ground less black (mats.js 476), so that lamps show on it.
- **B. Headlights by distance** (stage.js): what stands gets 14 % close by and all of it from 23 m on. The lit road throws light back onto trunks, walls and people beside it. Torch three times as strong with a wider soft edge, it falls off behind 10 m (not on snow, where people stand dark against white); what it lights gives the hands beside it a rim. Close things are held down as before.
- **C. Light in the air** (look.js `mAir`): from the depth picture the line of sight is followed through each lamp's cone or ball. Strong when you look into a lamp, faint behind your own, a tenth indoors. It takes the place of the paper cones. The nearest 14 lamps, cars and raiders too. It follows the weather (`U.haze`, as the cones did). A lamp under a roof does not light the rain outside.
- **D. Eyes** (look.js `mEye`): each view has one point that says how far its eye is open. Two tiny pictures take turns, nothing is read back. Into the light 0.35 s, into the dark 2.4 s, at most 1.1 steps closed and 0.3 open. Every area has a brightness of its own (`ey`). When the lamps of the truck die it goes 1.2 steps down at once (`G.black`) and comes back in some seconds. A jump of the camera of more than 3 m is a cut: new eyes.
- **E. Bloom up again** (`mUpB`): the small sizes are laid softly over the larger ones: one round halo, no blocks. Bulbs and headlight glass twice as bright.
- **F. Menu:** two of the four lamps that exist: a warm one in front, a cold one behind the truck.

## What I turned down
More real lights (every surface pays for each, four times). Shadows inside the shafts (60 steps per point; later, High only). Another film curve (all colours were mixed for this one). Reading brightness back from the card (it waits). Thinner fog for the rules: how far enemies see (`G.vis`) goes by a thickness of its own (`vd`), measured the same as before in eight places and weathers.

## What it costs
| | High and Medium | Low |
|---|---|---|
| A, B, F | sums per lit point (B: thrown back light only for headlights that are on), no pass | the same |
| C | 2 passes over 1/16 of the points (1 depth read, 3 to 5 noise reads per lamp that is hit; 17 reads for the blur), 5 reads more in the last step. The cones are no longer drawn | nothing: no depth there, the paper cones stay |
| D | one pass of 4 points, 35 reads each, 1 read in the last step | the same |
| E | 4 passes, together 2 % of the points, 9 reads each | the same |
Counted: about 8 reads more per point of the screen, 12 at worst. The new passes go by points, not by views, so four players pay for them once.
**Measured**, new against old, turn by turn, best of nine (the middle one): Low 1.03 (1.00) forest cab, 1.04 (1.02) forest with a torch, 0.98 (0.96) city with four players; Medium 1.08 (1.07) forest with a torch; High 1.07 (1.06) forest cab, 1.00 (1.01) city with four players. The machine draws with the processor and was busy, so good to about 3 %. **Not tried on a real graphics card.**

## What came out (`test/light.cjs`; before = main b410646)
| What | Before | Now | Limit |
|---|---|---|---|
| Infected at 8 m in the torch, times brighter than behind them: forest, desert, city; snow: darker | 3.9, 2.2, 2.9, 2.1 | 5.2, 3.4, 6.1, 2.4 | 4.6, 2.8, 4, 2.1 |
| Raider 25 m ahead in the headlights: points, times brighter | 40, 3.9 | 66, 6.9 | 50, 5 |
| City, lit against unlit: from the cab, four players | 1.1, 1.6 | 2.7, 2.8 | 2.1 from the cab |
| City, red against blue where no lamp shines (over 1 is brown) | 2.07 | 1.04 | 1.1 |
| Forest with a torch, lit against unlit | 4.0 | 5 to 6.3 | 4.5 |
| Menu: share the lamps light, lit against unlit | 0.2 %, 2.5 | 35 %, 6.7 | 25 %, 3 |
| In front of the headlights: burnt out, the wood beside them | 4.9 %, 30 | 3.6 %, 16 to 20 | 4.2 %, 23 |
| Out of the lit house: middle at once, after 1 s, after 4 s | 21, 21, 21 | 17, 18, 21 | an eighth more in 4 s, not in half a second |
| Truck lamps die: middle (bright end) after 0.3 s, 3 s, 6 s | 25 (64) all the time | 19 (51), 20 (57), 22 (65) | 21 (56) first, never over 25 (68) |
| How far enemies see, eight places and weathers | 10.7 to 44 m | the same | 2 % |
On the old game 17 lines of the test are red.

## Risks and what is open
- **Real graphics card:** never tried on one. Times are from a machine that draws with the processor, only old against new is worth something.
- **Split screen:** 14 lamps in the air for all views together. When there are more, the last ones fade away. Not looked at with four people far apart.
- **Shooting:** a flash counts a third for the eye. 15 rounds of the machine pistol without a break: 0.3 steps darker, back in some seconds.
- **Less movement:** the eye moves half as far and the lamps that die do not black it out. Written, only looked at in the code.
- **Snow:** the infected stand dark against white, 2.4 times. That is the weakest of the four areas.
- **Later:** shadows inside the shafts, on High only.
