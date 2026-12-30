# O1: the open desert (plan, 30 Dec 2026, reviewed the same day)

**Read part 16 first: it is what the review changed, and it wins over everything above it.**

The owner's words: "The map make it open world with decisions". Four big open areas one after the other, free inside each one, a gate to the next, **desert first**. Decisions that count: **the people you meet** (they remember) and **what you take along**.
Map for the owner: `team/notes/o1/map.jpg`. Today and trial side by side: `team/notes/o1/before-after.jpg`. Scripts and raw numbers: `team/notes/o1/` (`run1`, `run2`, `run3`, `land.mjs`, `proto.mjs`; they were written for another folder, set the paths first).

## 0. In one minute
| | |
|---|---|
| Size | 620 m wide, 760 m long: 44 hectares to walk on, today 11 |
| In it | the road as it is, a dead motorway of 865 m across it, three tracks, a dry river, 13 table mountains, 16 places |
| Goal | The gate to the forest is shut. Four things open it, one is enough, and you decide which one you fetch |
| How | Way (a): the road stays, the land beside it gets wide. A rough trial of it already runs |
| First step | Leave the road at one of six openings, and there is a world: a ship with a lamp on a dark plain |
| Biggest worry | Four friends in four places: the trial costs twice as much there as today. So the cure is part of step 1 |

## 1. What is there today (measured, build `base.html`)
| | Desert | Forest | Snow | City |
|---|---|---|---|---|
| On foot straight off the road | 13 of 14 reach the invisible wall at 74 m, 17 to 25 s | 7 of 8, 22 s | 6 of 6, 25 to 31 s | not tried |
| With the truck, full gas | 2 of 14 reach their wall at 68 m, middle 23 m | stuck after 0 to 10 m | after 3 to 29 m | not tried |
| The ground | flat to 58 m, then a slope: 11 m high at 74 m, 30 m at 100 m | the same | the same | flat to 66 m, then up |
| Seen from 60 m | along the road beautiful, outwards a bare wall of sand | firs, good | firs, good | flat and empty |
| Seen from 120 m | the ground ends, then nothing | nothing | nothing | nothing outwards, fronts behind you |
| Solid things 20-40, 40-60, 60-74 m out | 381, 185, 35 | 651, 220, 76 | 319, 156, 42 | 1849, 46, 0 |

- What stops the truck is not the wall but the belt right beside the road: 1050 solid things within 10 m (poles, fences, wrecks, slabs). On the motorway the barrier stops it at once. In the trial the wall is gone, and still 14 tries ended after 15 to 95 m, middle 22 m. So the road needs real openings.
- Fog: at 60 m 15 % of a colour is left (clear night 34 %), at 100 m 5 % at most. Far things are only seen as lights and as dark shapes against the sky. That is good for fear, and it saves work.
- Petrol: a trip starts with 44 L = 760 m, exactly the length of the road. A can is 345 m.

**What a picture costs in the desert** (960 x 540, clear night; the times are rough, the test machine has no graphics card and was busy)
| | Today | Trial, nothing tuned | Goal for step 1 |
|---|---|---|---|
| 1 player on the road | 453-667 calls, 1.9-3.2 M triangles | 659-893, 2.3-4.9 M | today's |
| 1 player off the road | no such place | 392-465, 1.7-3.0 M | today's or less |
| 4 together | 829-1392, 5.9-8.3 M | 1146-1752, 6.7-14.2 M | today's |
| 4 split up | 1770, 12.7 M | **3039, 24.2 M** | **under 1770, 12.7 M** |
| Time for a picture: 1 player, 4 together, 4 split up | 12-31, 21-82, 72 ms | 6-30, 16-86, 50 ms | not more |
| Rules per step | 1.4-5.9 ms | 0.2-4.6 ms | not more |

Why the trial is dear: `cull()` keeps one list for all views, so everything near *any* player is there for *all four*. The four single pictures off the road add up to 1752 calls and 9.7 M, so a list per view just gets there, and one mesh per square of plants (part 11) gives the margin.
**How much more fits:** on the road nothing. Off the road a picture is cheaper than on it today, so a place out there may bring 100 to 200 calls until it costs what the road costs.

## 2. What hangs on `s` (metres of road, `s = -z`)
| What | Where | In a wide desert |
|---|---|---|
| Finding a way round things, houses, items, waiting infected, repairs, noise, the hounds | `NAV`, places, `monsters.js` | **as it is**: works with x and z anywhere (`findWay` looks at 54 m around itself) |
| Weather, moonlight, music, checkpoints, road number | `look.js mood(s)`, `CHECK`, `deal.js` | **as it is** |
| Trader, supply crate, tanker, dog, road cars | `trader.js`, `drop.js`, `haul.js`, `dog.js` | **as it is**, they stay near the road |
| Ground grid (x -116 to 116) | `world.js` | small: wider grid, `edge(s)` says where the wall stands. In the trial |
| Side walls 74, 68, 66 m | `collide`, `truck.js` 1041, `cars.js` 1198, `objects.js` 330 | small: ask `edge(s)`. In the trial (cars still missing) |
| Solid things in slices of 12 m of road | `near(z0,z1,f)`, 37 uses | small: a range in x as well, old calls stay valid |
| Places | `siteAt(s, off, side)` | small: `off` becomes 200 instead of 42. The ship moved in the trial by one line |
| Hunts, ambient infected | `monsters.js` 2479 (60 m), `story.js` 628 (62 m) | small: `edge(s)` instead of the number |
| Texts ("Petrol station ahead") | `story.js` | small: ask for the distance too, not only for `s` |
| Dead friends who come back, road worker | `back.js`, `spooks.js ahead()` | small: nearest place; off the road the truck's own heading |
| Runners from ahead | `chase.js` 175, 202 | small: off the road along the truck's heading |
| "Hands full and nobody within 12 m: the wave comes early" | `beat.js` 198 | **as it is**, it fits out here. New are signs for whoever is alone, part 9 |
| Raider cars off the road | `raiders.js` 2497-2600, "far off: use the road" | medium: along the ways, step 8 |
| Paper map | `map.js` strips | new: a map from above for the desert |
| Hiding what is far | `cull(eyes)` | new: by real distance, for each view |
| Save | `gear.js save()` only at checkpoints | new: two save points inside, step 10 |
| Tests | 37 of 58 files place things by the road | the road stays, so they stay valid |

## 3. Two ways, compared
| | (a) The road stays the axis, the land gets wide | (b) A new map of its own |
|---|---|---|
| What it is | 310 m on each side, `edge(s)` closes at the gate | own ground, own coordinates, loaded for itself |
| What must change | trial: 24 places in 7 files and one new file, first pictures after ten minutes | 211 uses of the road functions in 23 files need a second answer |
| Can be played | after step 1 | only when ground, enemies, story, save and map all exist |
| Tests | stay | 37 files need new positions |
| The other three areas | get the same with another `edge(s)` | three more maps |
| Free shape | less: one long valley, the road always in the middle | full: round, square, towns with streets |
| Speed | the same work either way: only what is near one player may be drawn | the same, and only one area in memory (today all four, 662 MB) |
| Going wrong | ends as "a wide road" if the places are weak | ends half finished |

**(a).** It can be played after one step, keeps the tests and everything built so far. What it lacks, the feeling of *not* being in a valley, the land itself gives: mountains to go round, a motorway and a river that run across, places that stand 100 to 220 m out. A second road beside the first (the cheap third way) is out: the owner said "not only a road with more branches".

## 4. The desert, exactly (`x` metres east, `s` north; all of it as code in `team/notes/o1/land.mjs`)
- **Edge:** `edge(s) = 74 + 236*smooth(-424,-352,s)*(1-smooth(262,330,s))`. The walls open right behind the yard and close before the gate.
- **Ground:** the road lies on a low back. Between 26 and 110 m the land falls away by 6.5 m, then long waves up to 17 m, the dry river 3.6 m deep, table mountains 14 to 28 m high. 13 % is too steep for the truck. Every place can be reached with it (checked for slopes, not for things in the way).
- **First view (the "wow"):** the road leaves the yard between two walls, at s -380 they step back, and there is the plain: stars, black table mountains, five lights far out, each blinking in its own way.

| Way | Length | Steepest | Petrol today | From, to |
|---|---|---|---|---|
| Dead motorway, south half | 453 m | 8 % | 26 L | [284,-330] to the old piece at s 16 |
| Dead motorway, north half | 320 m | 16 % | 19 L | from s 108 to [-272,240] |
| Mine track (west loop) | 845 m | 18 % | 49 L | leaves the road at s -384 left, back at s 300 |
| East track (east loop) | 776 m | 22 % | 45 L | leaves at s -262 right, back at the petrol station s 150 |
| Mast track | 120 m | 15 % | 7 L | from the east track up to the mast |

Every place has a reason, a danger and something to take home. Nothing is only there to look at.

| Place [x, s] | Why go | Danger | You find | Built from |
|---|---|---|---|---|
| Dusty's garage [24,-300] | repair, the paper map hangs there, save | quiet, too quiet | map, tools | is there |
| Oil pumps [-120,-330] | petrol: 40 L in a minute per pump you start | they knock so loud that you hear nobody come, and the noise calls | petrol | pumpjack, three times |
| Old mine [-214,-140] | the only dynamite | a wooden gallery of 25 m, pitch dark, infected asleep on both sides. One shot wakes all | dynamite, lamp oil | new: gallery against the rock (the ground can have no holes) |
| The ship [-196,34] | the bell, save | the bell hangs on a rope. Cut it and it falls, and everybody hears it | bell, crate, a container that locks from inside | is there, moves out 154 m |
| Farm [-86,196] | the lit window. The walker's home | who lit the lamp? | spare wheel, medicine | house, barn from the garage |
| Crashed plane [176,-240] | the antidote | it burns: you stand in the light, everybody sees you | antidote, supplies | is there, moves out |
| Giant bones [112,-160] | a voice in the radio, clearer with every step: a dead messenger's recorder | open ground, no cover, runners sleep below | the password for the gate | is there, moves out |
| The long jam [150,-110] | petrol and bags in 24 cars that open | sleepers behind the windows, a car alarm | petrol, clothes, guns | cars, bus, lorry, container |
| Raider camp [208,60] | their tank, their guns | 5 raiders, 2 cars. The dry river leads close to it, unseen | 60 L, best gun | `campSite` |
| Radio mast [230,236] | on a hill, you see far. Start the generator and the radio tells three marks for the map | alone up there, and it is loud | marks, the raiders' talk | new: mast like the power poles, hut; generator is there |
| Petrol station [30,150], Redfield [8,262] | as today: petrol, gun safe | as today | as today | are there |
| Roadblock [0,-120], caravan [-26,-212], old gates (s 16 to 108) | on the road. Now you can also drive round them | as today | as today | are there |

**Seen from the road** (ground only): from every tested point five or more lights. But the trial showed the ship's lamp hidden behind a rock tower at s 10. So "is it seen?" becomes a test with everything in it, and what stands in the way moves.

## 5. What one does there (minutes worked out from the distances, not played yet)
| Minute | What happens | What you decide |
|---|---|---|
| 0-2 | Yard, the walls open, five lights. The road worker stands in the headlights | |
| 2-4 | Garage: map, tyres. Somebody with a bandaged arm waves at the road | Take him, treat him, leave him? |
| 4-14 | First loop. West: pumps, mine, ship. East: plane, bones, jam | Which one first? 44 L do not reach for both |
| 14-16 | The first hunt far from the road. The truck is 80 m away and is only a light | Run to it, or put out the lamp and crouch? |
| 16-28 | Second loop, or straight on. Somebody is stuck in the dry river | Bell or petrol on the back? There is no room for both and a wounded friend |
| 28-32 | Redfield: last shots, last litres | |
| 32-35 | The gate. Everybody has a job | The loud way or the quiet way? |

Straight through without any stop it is about 5 minutes: road, roadblock, gate with nothing in your hands. So nobody has to, and whoever wants more finds it.

**One more trip:** the road number (`deal.js`) deals where camp and plane lie (two spots each), which two of the three people are out tonight, what the gate people are short of, and the weather. (The yard at a random place, still an open wish, gets possible with this land. Own small plan, after step 11.)

## 6. How one finds the way, without a marker on the screen
| Sign | How |
|---|---|
| Lights | Every place has its own colour and beat. Mast red, one second on, one off. Ship white, steady, high up. Petrol station neon that flickers. Mine one cold flash every three seconds. Farm a yellow window. Camp a fire with smoke. Jam hazard lights. Gate two red lamps, high up |
| Sounds | The pumps knock (80 m), the ship's bell strikes once in the wind every half minute, the camp has music, the farm a banging door |
| The paper map | `map.js`, seen from above, held in the hand. At the start only road, garage and gate. What you have seen from close by, what a sign, a person or the mast tells you, is pencilled in. The arrow is the truck, as today, and friends are not on it. Whoever drives can not read it, so the one beside the driver does |
| Signs | A board at each of the six openings, one word and an arrow. Raiders have turned one of them round: it is scratched |
| The radio | Voices get clearer in one direction. In the dry river it is silent |
| Tracks | Your own tyres leave ruts in the sand, so you can drive back along them |

## 7. Three people
They stay in `G.folk` (saved with the kit). On the back of the paper map each has a small pencil face and one sentence, so everybody sees that it counted. At the end of the trip the last page says what became of them.
| | The walker with the bandage | The trader | The hurt raider |
|---|---|---|---|
| Where | on the road at s -238, on the way home to the farm | cart stuck in the dry river [-92,-46] | beside a burnt buggy [196,-28], gun in hand, no shots left |
| What is really going on | bitten, and does not say so. The radiation meter in the truck ticks (it never lies) | the wheel is broken, something is coming up the river | the gang left them behind |
| Help | take along: a seat, or two places on the back. Straight home is a minute's drive, if nothing stops you. After four minutes they turn, in your truck. An antidote stops it: one lies in the plane, the other way | winch the cart out: 40 s, loud | a bandage |
| Trade | an antidote for the key to the barn | swap as today | a bandage for the way into the camp |
| Rob | the bag: medicine | everything on the cart, eight places full | gun and jacket |
| Leave | walks on, and does not get there | the cart lies there torn open when you come back | lies there dead later |
| **Comes back as a friend** | healed: stands on the wall at the gate with a rifle, one gun more when you need it | half price for the rest of the night, two marks on your map, a gift in the forest | the camp lets you fill up once without a fight. In the forest one raider car turns away |
| **Comes back as an enemy** | left or robbed: in the forest somebody with a bandaged arm stands in your headlights, and then comes to the window | robbed: no trader any more tonight, and the raiders know your truck: the roadblock shoots first | robbed: one more car in every raid, with the same jacket on the driver |

Rules: whatever you do is possible with the hands you have (use, give, winch, gun), no list of answers on the screen. Nobody is needed to win. Faces stay in the half dark with a lantern until they are good enough to stand in the light.

## 8. What one takes along (8 places on the back, 11 with the rack)
| Thing | Places | What it costs | What it is good for |
|---|---|---|---|
| The ship's bell | 4 | every hard jolt rings it, heard 45 m away. Somebody on the back can hold the clapper, then without a gun. The truck pulls a little slower | opens the gate. Rung on purpose it draws them away from a friend |
| Dynamite | 1 | fire and shots set it off. **Not** ramming, because ramming is the fun (PLAN3 2a) | opens the gate, a hole in the roadblock, a car |
| A wounded friend or stranger | a seat or 2 | bleeds, and that calls them. May turn | see part 7 |
| Petrol can | 1 each | burns when it is hit | the second loop |
| Spare wheel, gun crate | 1 each | | |

Bell and a stranger lying down are six places, that leaves two cans. This is the decision the owner asked for, and it needs no menu: you see what lies on the back. In the deep sand of the river a full truck digs itself in, then the winch helps.

## 9. Fear out there
- **The truck is home.** From 60 m its headlights are a glow, from 100 m a point. Engine off: you hear every step. Engine on: you find back, and so do they.
- **Splitting up.** The rule is there: hands full and no friend within 12 m, then the wave comes early (`beat.js` 198). So carrying a can alone to the truck is the longest walk of the night. New: whoever is alone, over 40 m away, gets the signs for themselves, the road worker at the end of the lamp's light (`spooks.js`, `edge`). And a truck left alone gets thieves at the tank (`raiders.js`, there already): who stays with it?
- **Hunts** start out of sight, 40 m or more away, on the dark side. The first one never stands between you and the truck. The later ones do.
- **A light goes out.** Before a hunt the pack passes the nearest far light, and it is dark as long as they stand before it. Then the next one, nearer. No trick: only what is really there (rule of 26 Dec). Whoever watches knows where they are.
- **Prints round the truck** that are not yours when you come back. Sometimes somebody is still under it (is there already).
- **The river:** walls on both sides, no radio, so no warning. **The jam:** hands full, windows at head height on both sides, one of them breathes on the glass.
- **Quiet** stays the rule: an enemy near under 50 % of the time (`GOAL.md`), 40 s or more of nothing on every loop. The first fright within 60 s stays where it is, on the road.
- 16 infected and 8 raiders at a time for all four players stay the limit. So places have few, asleep, and it is the noise that decides.

## 10. The gate (s 338, containers from rock to rock)
Two people with a lamp on top: "Our bell is gone and the siren is dead. We open for nobody who brings nothing."
| Way | How | Price |
|---|---|---|
| **Ring the bell** | winch it onto the hook, ring | they open, 40 s, and all who heard it come: a stand like at the city gate (`standBy` takes a second gate) |
| **Dynamite** | at the loose rocks beside the gate, five seconds | open at once, and it stays open: whoever hunts you comes along into the forest |
| **Pay 60 L, or say the password** | through the hatch | silent, but you leave with an empty tank |
| **With nothing** | one climbs through the small door and cranks for 60 s in the dark, alone. The others hold outside | always works, with one player too, without petrol and without shots |

No way back afterwards. `CHECK` at s 345 stays, so story, save and the other areas do not notice.

## 11. How it stays fast
| What | Made | Drawn | How much |
|---|---|---|---|
| Ground | once, at the start | tiles of 40 m, to the end of the fog (190 m at most) | 800 triangles each. Heights 1.5 MB instead of 0.5 |
| Far land | once | behind the fog, only as a dark shape | 1 call, 8,600 triangles. Cut out near the eye: in the trial it showed as black patches in the river |
| Plants, rocks | once, in groups with bare sand between | squares of 44 m, full to 45 m, simple to 110 m | **one mesh for each square.** The trial had one call for every kind in every square, that made the road dearer |
| Places | once, as today | by real distance, for each view on its own | today's `chunk()` with x added |
| The jam | once | to 120 m | 110 cars, 24 of them real, the rest in one mesh for every 40 m |
| Lights of the places | once | always | 1 call. No new lamps, their number stays constant |

- Nothing is made while you drive, so nothing jerks. Loading time: not measured yet, goes into step 1.
- A list for each view: hide in `pre()` (`main.js` 1507). The catch: shadows are drawn with the first view. three.js makes the view's list first and the shadows after it (`WebGLRenderer.js` 1193, 1218) and calls `shadow.updateMatrices` in between, so there the common list can be switched on for the shadows.
- **Stop rule:** if step 1 does not come under today's 1770 calls and 12.7 M triangles with four split up, the land becomes 220 m wide on each side instead of 310, before anything else is built.

## 12. Steps (each one can be shown, is sized for one builder and one to two hours, and leaves all tests green)
| | What you can play | Files | What could break | Test: red on today's game, green after |
|---|---|---|---|---|
| **1** | **Drive off the road, there is a world.** Six openings (s -384 left, -262 right, 16 right, 108 left, 150 right, 300 left; two are gaps in the old barrier). Fences and cacti break (`addBreakable` is there) instead of stopping the truck. Ship, plane and bones move far out (one line each), so both sides have a first aim. Lamps you steer by, dark mountains, eight infected asleep out there. The motorway still lies under sand | new `open.js`; `world.js`, `places.js`, `desert.js`, `mats.js` 450 (tracks are only painted in the forest today), `main.js`, `players.js`, `truck.js`, `cars.js`, `objects.js` | speed with four; the ground of the other areas; `desert`, `climb`, `bench` | new `open.cjs`: truck through each opening, 150 m out within 25 s; on foot 300 m out, never under the ground, never stuck; truck along each way end to end; four split up under today's numbers; ship's lamp seen from three points of the road; 2,000 heights in forest, snow, city as before |
| **2** | **They find you out there too.** Hunts, runners and the road worker off the road; whoever is alone gets signs of their own | `monsters.js`, `story.js`, `chase.js`, `spooks.js`, `beat.js` | `beat`, `hunts`, `first`: the scares on the road must stay | four minutes 200 m off the road: a hunt comes, nobody appears in sight, an enemy near under 50 % of the time; alone at 100 m with empty hands: a sign, no extra wave |
| **3** | **The paper map** that fills in, boards at the openings, texts that know how far away you are | `map.js`, `story.js`, `back.js`, `world.js placeAt` | the maps of the other areas, `page` | a place is only on it once seen; "Petrol station" is not said 200 m beside it; a dead friend comes back near the others |
| **4** | **The gate and the bell.** See the light, fetch the bell, ring it, hold out. Also the crank and the 60 L | `places.js`, `story.js`, new `load.js`, `truck.js`, `sound.js` | `trip` (the bot must learn the crank), `weight`, `camp` | each way opens it; one player, 0 L, 0 shots gets through; nobody gets past it on foot, over it or with the truck; a lost bell can be fetched again |
| | **Now the owner plays.** What they say decides the order from here | | | |
| **5** | **The walker**, the first one who remembers, and the lit window of the farm | new `people.js`, `gear.js`, `truck.js`, `places.js` | `give`, `bag`, `join` | each choice leads to what part 7 says; still known after save and load; turning in the seat, on the back, with four players |
| **6** | **The long jam:** tar and cars on both halves of the motorway | new `jam.js`, `world.js surf`, `cars.js` | speed, `climb` | on foot through it end to end; 15 calls more at most; crouching wakes nobody, a shot does |
| **7** | **West:** mine with dynamite, oil pumps, whole farm | `places.js`, `load.js`, `breaks.js` | explosions, `camp` | shot, fire and fuse set it off, twenty rams do not; in and out of the gallery without getting stuck |
| **8** | **East:** camp and mast, the voice in the bones. Raider cars drive on the tracks | `places.js`, `raiders.js` 2497-2600 | `raiders`, `camp`, `desert` | a car from the camp reaches the road by the track; the password opens the gate |
| **9** | **Trader and hurt raider**, and what comes back in the forest | `people.js`, `trader.js`, `raiders.js`, `story.js` | `raiders`, `deal` | every memory has one effect in the forest that a picture can show |
| **10** | **Save points** (garage, ship: all inside, door shut) and **never the same twice** | `gear.js`, `story.js loadStage`, `deal.js` | `again`, `deal` | save at the ship, all die, start there with the same people, load and map; ten road numbers: everything reachable |
| **11** | **The whole desert in one go**, tuned | numbers only | all | the bot drives both loops: minutes, enemy near, quiet, calls; every picture 7 of 10 or better |

Step 1 longer than two hours? Hand in after the land, the list per view is then 1b, and the owner sees it only after 1b. Values and code to copy: `team/notes/o1/open_proto.js`, `proto.mjs`. (After the measuring three things moved a little so that ways are flat enough, the mine has its rock and the ship is seen from the start: the end of the north motorway, a bend of the east track, one table mountain. `land.mjs` and `open_proto.js` have the new values.)

## 13. What could go wrong
| Risk | What we do |
|---|---|
| **Four split up get slow** (trial: twice today) | list per view and one mesh per square in step 1, stop rule in part 11 |
| **Big but empty** | neighbours stand 63 to 177 m apart, at most half a minute of running. On every point of a way at least one light is seen (test). Weak places go, rather ten good ones |
| **Lost, or no idea what to do** | the gate and its four ways are said once at the garage and stand on the map. Watched when the owner plays after step 4 |
| The belt beside the road stops the truck (measured) | six real openings, small things break |
| Dry tank far out | worked out: from every point of every way the next petrol is at most 260 m away |
| An evening gets too long | save points, and five minutes straight through stay possible |
| 16 infected for four places | asleep in small groups, noise decides, no fights everywhere at once |
| Others work on `world.js`, `places.js`, `story.js` at the same time | new things in new files, small steps, each handed in as soon as it is green |

## 14. What the owner decides
1. **The ship's bell as the first strange load?** We say yes. It is loud, silly and dangerous at once.
2. **20 to 40 minutes in the desert, with two save points, and five for whoever is in a hurry?** We say yes.
3. **May somebody you took along turn in your truck, and may people die for good?** We say yes, otherwise the choice weighs nothing.
4. **Petrol as the leash:** half the use in the desert (what you start with is then one loop and 600 m more), more to find, but it can run out? We say yes.

## 15. Not checked
The old tests on the trial. The loading time (run 3 ran into its limit there). Which quality level the test page used. Real milliseconds on a graphics card. The city by truck. All minutes in part 5 are worked out from distances, nobody has played them.

## 16. After the review (30 Dec, 02:43 UTC). This wins
The critic: build it, changed (`team/notes/critic-o1.md`; every place in the source checked by the lead). What changes:

1. **The truck leaves the road almost anywhere,** not at six openings. The owner: "not only a road with more branches". Cacti and Joshua trees break the way dead trees do today, the ways are kept free of plants (`wild()`), and only big rocks, wrecks and houses stop it. Proof: the 14 blind tries of run 3 again, 10 of them reach 100 m (today and in the trial: none).
2. **They find you out there from the first step on.** Today nobody finds a way past 73 m (`world.js` 500), hunts end at 60 m (`monsters.js` 2479), others at 62 m (`story.js` 628). All of them ask `edge(s)` in step 1. Without it the open desert is the safest place in the game.
3. **Speed:** the cheap cure first: every view gets as far a reach as `cull()` says (`D`, fog), sky, far land and lamps are drawn at the far end. A list for each view only if that is not enough. Too slow means fewer plants, bigger squares (88 m), shorter reach, not a narrower desert (only what is in the fog is drawn anyway). Compared like with like: the same places, on Medium and High, with one player, four together on the road and four split up, at most 10 % over today, and the loading time too.
4. **The desert gets a second ground grid of its own,** the other three areas stay exactly as they are.
5. **Petrol:** the pump in the yard holds 160 L and the tank 100, so the gate could be paid before the trip starts. The pump goes down to about 20 L in the step with the gate, and "pay 60 L" is left out.
6. **Dead friends come back near the others,** not only at the next place further north (`back.js`). In step 2.

### Step 1 is two jobs, in this order
- a. `edge(s)`, second grid, tiles, all walls: `world.js` 346 and 500, `truck.js` 1042, `cars.js` 1199, `objects.js` 331, `monsters.js` 2479, `story.js` 628.
- b. Things break, ways are free, the 14 tries pass. **From here it can be shown.**
- c. The ship far out with its lamp, far land without black holes, one track to it, things to find and a few sleepers.
- d. Speed: reach, squares, measure.
- e. Tests (`open.cjs`, red on today's game) and pictures.

Left out for now: plane, bones, east loop, mast hill, the two gaps in the old barrier, half petrol use, half of the 620 groups of plants.

**What must be right before the owner gets it:** 10 of 14 tries reach 100 m; road, ship and back by truck and on foot, never stuck, never under the ground; a hunt comes 150 m out and finds its way round the ship; no holes, nothing floats, the ship's lamp is seen from three points of the road; the speed of point 3; 2,000 heights in forest, snow and city as before; no wrong text out there; the first 60 seconds as today (`first.cjs`); all runs green; somebody who did not build it has looked at the pictures.

**Look at these tests first:** `climb` (30 m out, the ground changes from 26 m), `light`, `lies`, `cablies` (the sand wall is gone, the heights for the sky end at 220 m), `desert`, `bench`, `frame`, `trip`, and `camp 11`, `first`, `beat` because new sleepers shift the luck.

### The order after step 1
| | What | Why now |
|---|---|---|
| 2 | They find you, small: runners and road worker along the truck's heading, a sign for whoever is alone, dead friends near the others, texts ask for the distance, raider cars turn round when the truck is over 60 m out | else it is big but empty |
| 3 | **The walker**, small, on the road: take along, give an antidote, or leave. It pays off inside the desert: turns in your truck, or stands at Redfield with a gun | the first real decision, which is what the owner asked for |
| 4 | **The gate**, small: only bell and crank | the second decision: what you take along |
| 5 | **The long jam**, south half | big roads full of cars, asked for on 27 Dec |

Paper map, west, east, trader, hurt raider and save points wait. Every finished step goes straight into `main`.

**Decided by the team** (`DECISION_LOG.md` D28): the bell is the first strange load; whoever you take along can turn, and people can die for good. **Only the owner can say:** 20 to 40 minutes for each area makes an evening of one and a half to two and a half hours. Is that right?
