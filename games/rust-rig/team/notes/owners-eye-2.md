# Is every "done" true? The owner's wishes against the game that is out (29 Dec, evening)

- **State:** done, 29 Dec 21:03 to 21:40 UTC
- **Asked:** check every "done" and "half" of the new table at the top of `WISHES.md` in the game that is out (main b410646, md5 e8306cfb), find wishes that were lost, look for things that are set and never read
- **How:** `node tools/unread.mjs`, a stricter script of my own, the code, pictures from `test/out/game.html` (one browser, NB=1)
- **Read so far:** WISHES, DECISIONS, HANDOFF, PLAN3, PLAN4, DONE, CHANGES, CODE, MISTAKES, team/notes/wishes.md (morning of 29 Dec)
- **In what order to read:** the table, "Lost on the way", "Worst first", then the finds as I made them

## The table: is every "done" and "half" true? (build e8306cfb, main b410646)

P = played or measured by me in the page or seen in my own picture. C = read in the code. T = only our own tests say so, I did not repeat it.

| Wish | The table says | What is true | Proof | What is missing |
|---|---|---|---|---|
| **Hands that look real (H1)** | done | **mostly** | P `eye/sheet_guns0.jpg`, `sheet_guns1.jpg`: 13 guns and 3 tools held and aimed | Hunting rifle aimed: a fingertip hangs in the scope (players.js:5394 hides the gun, not `p.lh`). Flamethrower aimed: two red tanks fill the lower half, no hand |
| 1 to 4 on one screen | done | done | P inventory and view with 4 | |
| Join at any time | done | done | T, C join.js:48 | |
| Controllers | done | **half** | C input.js, players.js:3750; P right button names in the bag | Never tried with a real one, buttons cannot be changed, A jumps only when there is nothing to use |
| Easy aim | done | done | T | |
| Something to do for everybody | done | done | C inside.js, harpoon.js, players.js seats 0 to 3 | |
| Menu that fits every screen | done | done | P menu picture, T for small screens | A bit dark |
| **Settings for everything** | done | **half** | C settings.js:34 to 86; P six picture settings change the picture | A page for keys and buttons, a page for sound, how hard it is |
| Film at the start | done | done | T | |
| **Safe yard where you build your vehicle** | done | **half** | P yard pictures; C yard.js:76 to 90 | Truck: yes (battery, wheel, door, fronts, paint). Pickup, jeep and bus stand ready, nothing to fit. Always the same yard (the owner: "at some random place") |
| Gate, goal on the screen | done | done | T, C story.js | |
| Strong start | done | done | T (F1), C truck.js | Owner's word is open |
| Engine sound | done | done | T | I cannot hear |
| Real driving | done | done | P wheels, crash, weight; T | Owner's word is open |
| Damage | done | done | P diner at 50 km/h: bonnet off, engine burns, glass cracked | Flame seen from the cab is a grid of dots |
| Repairs | done | works, but is a wait | C 28 different "Hold ..." prompts | A1 |
| Winch | done | done | T | |
| **Doors that lock and break off** | done | done, one flaw | P truck door opens 1.24, shuts, locks, unlocks; T breaking off | The hand on the handle is below the picture: the door seems to open by itself (board.js:76, `look(qb, B, ...)`) |
| Tanks and siphoning | done | done | T, C cars.js | |
| Changing trucks and engines | done | done | T, C truck.js RIG | |
| Paint | done | done | C all 5 paints and both stripes are read (raiders.js:295, 691, 2566, 3174) | |
| Raiders' cars with their guns | done | done | P 12 kinds; C players.js:2806 | |
| Jump, slide, climb, kick | done | done | P jump 0.86 m; T the rest | |
| Throw | done | **half** | P brick 9.2 m; P petrol bomb in four moments `eye/sheet_p.jpg` | The petrol bomb floats away in front of you while the hand still holds the pistol (gear.js:1036) |
| **Doors you open with your hand** | done | **houses yes, truck no** | P house door: the hand closes round the handle and pulls (`eye/sheet_q.jpg`); truck door: no hand in 9 pictures from the key press until it is 0.8 open (`eye/sheet_i.jpg`, `sheet_j.jpg`, `sheet_r.jpg`) | See truck door |
| Bat and wrench blows with weight | done | done | T | Wrench stands high again in the picture |
| Infected move like real people | done | done | P ten kinds from 2 m; T | |
| Bag, real inventory | done | done | P 1 and 4 players | |
| Guns on people's backs | done | done | P friend from behind | |
| Handing over, storing, crafting | done | done | T | |
| Many infected, runners, huge mutants | done | done | P, T | |
| Hunts with signs | done | done | P lamps drop to 8 percent 14 times in 6.5 s, then quiet, then attack | |
| Gangs, chases, roadblocks | done | **half** | C story.js:711 `G.stage !== 1`; T | No raid in the whole forest, first one after 150 s of driving |
| Lies only after a bite, antidotes | done | done | T, C lies.js:1 to 3 | |
| Desert, forest, snow, city, buildings | done | done | P ten places | |
| Storm, rain, snow, fog, explosions | done | done | P `eye/sheet_o.jpg` | |
| Tyre smoke, skid marks | done | done | T | |
| It must not lag | half | true | | Number from the owner's computer |
| Scarier | half | true, and lamps really go out now | P 1700 to 0 for 1.4 s | S2 music, somebody who moves while nobody looks |
| Own style | half | true | | L1, cars, houses |
| **Nothing goes through anything** | half, "small rest: an arm 15 cm in a wall" | **the rest is much bigger** | P guns and tools 3 to 58 cm in every wall you stand at; P dead bodies in each other, 16 cm from middle to middle of the trunk; C the glowing one bursts through walls (monsters.js:2405, no `los`) | Lower the gun at a wall, move dead bodies apart |
| Cars in each other, people in each other, crates | half | good | P truck into four cars 0 cm, crates and tyres 0 cm, walking into people 0.6 m and more | |
| **Two motorways** | half | **one, 92 m** | C world.js:25 to 27; P 8.8 m of tar everywhere else | 600 m of motorway per open area, comes with O1 |
| Buggy, van and tanker made again | half | **only the van** | C PLAN3.md:160 | Say it as it is |
| More fronts for cars, more places in the yard | half | true, cars have ONE front | C gear.js CUPS | Give cars the five fronts of the truck |
| Learn from others | half | true | C REFERENCES.md | |
| A load to carry | half | not built, only an idea | C cargo.js | It belongs under "to do" |

**Counted:** 58 things are called done. 50 are really done (about 35 of them seen, measured or read by me, about 15 only from our own tests), 8 are half: hands (two pictures), controllers, settings for everything, yard where you build your vehicle, throwing (bombs), the hand at the truck door, chases, repairs (a wait).

### Lost on the way (in the owner's words further down, but in no line of the new table)

1. "At some random place": the yard is always the same one (27 Dec).
2. "Choose and put together your truck, **car or pickup**": only the truck can be put together (27 Dec).
3. "The words": screen says "Tap fast to push it off" and "Tap to break free" on a keyboard and a controller (main.js:1100 to 1103, also "Tap fast to stay in the truck"), own rule says never "tap".
4. "Remove fake ones, anything that looks like a can or loot must be real": a painted can is still in every pickup and double cab (bodies.js:716), painted goods on shelves (places.js:3504, 4777, from this morning's report, I did not look). Only the place was changed, so that two do not stand in each other.
5. "Use better materials", fab.com (26 Dec): 20 free photos are in, nothing from there, nobody wrote down why.
6. "The other five" of the ten free projects: textures, animation, faster models, ground, own engine: not in the table.
7. "Snow that builds up", "bolder houses": only as half a line in number 9.
8. Characters with stories ("give em more like depth"): the question to the owner was never asked again.
9. Infected bite and hit only with a free line now, but the glowing one bursts through walls (monsters.js:2405, 38 damage up to 5.5 m, no `los`).
10. Hits: a raider's or infected's blow is a number, the arm does not have to touch (monsters.js `m.reach = 1`; from this morning's report, not measured by me).

## Worst first: what would disappoint the owner most tonight

1. **Every action is still a wait.** Hold, ring, done. Said twice on 29 Dec, picked as the first thing after the hands. Build A1 (`PLAN_ACTIONS.md`), truck wheel first: nut by nut, the ring only for those who switch it on.
2. **Guns and tools go into every wall** (rifle 26 cm, hunting rifle 39, wrench 45, machete 50, bat 51). players.js:4126 `muzzlePull` and 5378: let the pull go up to the full length, tilt the gun up to 70 degrees across the chest instead of 0.4 m and 0.17 m, take tools in (they are left out by `!W0.melee`), and give the same tilt to the gun others see.
3. **Aiming the hunting rifle: a fingertip hangs in the scope; aiming the flamethrower: two red tanks and no hand.** players.js:5394: also `p.lh.visible = false` (and the other hand) while the scope is up. Flamethrower: hold it lower when aimed, so that hand and nozzle are what you see.
4. **The wrench stands in the middle of the picture again** (top at 29 percent, on 28 Dec 50 percent). The first thing in your hand when the game starts. players.js:5337 `own * 0.118` and 5344 `(-0.12, 0.42, 0.1)`: these lift it, take tools out of it.
5. **You never see your hand open the truck door.** At house doors you do. In the truck the handle is straight below your eyes. board.js:76, `look(qb, B, P.set(sd * 1.1, 1.35, 0.1))`: for the first third look at the handle itself (1.2 from the hinge, 1.3 high, about 45 degrees down), then up into the cab.
6. **A motorway of 92 m.** Six seconds. world.js:25 HWY: until the open desert comes, make it 16 to 330 (the whole desert) with left cars in the outer lanes.
7. **Bombs and petrol bombs leave without an arm.** You see a green bottle fly off while your hand holds the pistol (`eye/sheet_p.jpg`). gear.js:1036 `toss()`: the left hand takes the bottle, swings, lets go at the top; make `TH.push` wait for that moment.
8. **Dead bodies lie in each other** when several fall in one place (measured once, four killed on one spot). body.js:3927 keeps only the limbs of ONE body apart: when a body comes to rest, push its trunk 35 cm away from every other lying trunk.
9. **The car you choose in the yard is finished.** Nothing to put together, one plough. gear.js:599 CUPS: offer the five FRONTS for cars, and take one wheel off the pickup so that it has to be fitted like the truck's.
10. **No chase in the whole forest, and the first one late.** story.js:711: take out `G.stage !== 1` or give the forest its own (two cars out of a side track), first raid after 80 s instead of 150. In my trip with the test player (2 people, desert, 420 s, `eye/trip.txt`) not one chase came: 58 s of driving, then a petrol stop with 18 grabs, and standing still counts only a third.

Right behind: no way to change keys and buttons; the yard is always the same; "Tap fast ..." on a controller; engine fire is a grid of dots from the cab (seen once, drawn by the processor, so look at it on a real card first).

## First finds (saved as I go, unsorted)
- **Wrench hangs low: undone again.** CHANGES 28 Dec says "The wrench hangs low". With the new hands its head is at 29 % from the top of the picture, on 28 Dec it was at 50 % (`pictures/2026-12-28-yard.jpg` against my picture of the same spot). It stands in the middle of the first thing the owner sees and hides what he looks at in the gun house and at the truck
- Bombs and petrol bombs still leave without an arm: `toss()` in `gear.js:1036`, the thing starts 0.5 m before the camera
- Screen says "Tap fast to push it off", "Tap to break free" (`main.js:1094` on). Our own rule: never "tap"
- Dead switches: `tools/unread.mjs` lists 30, I looked at all, none of them is a lost promise like `TR.flick` was. `G.loot` (`gear.js:432`) is called by nobody
- **Hunting rifle, aimed: a fingertip hangs in the scope** (bottom of the round picture; `eye/sniper_aim.jpg`). The gun is hidden while you look through the scope, the new hand (`p.hr`) is not
- **Flamethrower, aimed: two red tanks fill the lower half of the picture** (`eye/gun_flamer_1.jpg`), no hand to be seen
- All other guns: hands close round them, sights stand in the middle, left arm comes from the left edge. Good
- Lamps that go out: `TR.flick` is read now (`truck.js:2493-2510`), 1 = stutter, 2 = out. Still to measure
- Yard at the start: good picture (roof, lamps, boards, three trucks, bus). Gun house: bare wall and toy-coloured boxes of shells. Coats hang like filled bags
- Cab and road: good. Hands on the wheel hold the rim, sleeves with folds, own legs (`eye/sheet_b.jpg`)
- Friend with goggles, scarf, rucksack, guns on the body: good. Raiders: readable, each gang its own colour, legs are still tubes, one stance for all (`eye/sheet_c.jpg`)
- Infected, all ten kinds from 2 m: good (`eye/sheet_d.jpg`)
- **Guns go into every wall you stand at** (measured at the diner wall, 33 cm away, real shape of the gun, cm behind the wall in your own view / seen by a friend): pistol 3 / 22, double barrel 9 / 15, submachine gun 8 / 10, crossbow 20 / 23, pump shotgun 25 / 28, rifle 26 / 27, flamethrower 29 / 23, heavy machine gun 33 / 37, hunting rifle 39 / 40, **wrench 45 / 47, machete 50 / 53, bat 51 / 58**. Cause: `players.js` about 5418: `if (p.pull > 0.005 && !W0.melee)` pulls a gun back by 17 cm at most and never touches the tools. No test looks at this (`limbs.cjs` measures limbs, `grip.cjs` hands)
- Fingertip in the scope: `players.js` about 5437 hides `p.gun` for the hunting rifle, but not `p.lh`
- Walked into friend, sleeping infected, huge one, raider: nobody goes through anybody (0.6 m, 0.9, 1.2, 1.7 apart). Truck at 50 to 65 km/h into sedan, pickup, jeep, bus: 0 cm in each other. Crates and tyres dropped on each other: 0 cm. Good
- Dead bodies: four killed on one spot lie 16 to 22 cm apart from middle to middle (a trunk is about 30 cm thick), so they are partly in each other (`eye/dead_pile.jpg`). You walk through them
- Engine fire seen from the cab: part of the flame is a grid of dots, like a sieve (`eye/crop_fire.png`)
- Inventory with 1 and 4 players: readable, pictures of things, locker, guns, right button names for keyboard and controller (`eye/sheet_f.jpg`). Good
- Roads: 20 m wide only from s 16 to 108, that is 92 of 2080 m (6 seconds at 55 km/h). Everywhere else the tar is 8.8 m, also in the city (`World.roadHW`). So "two motorways" is one short motorway and one street with left cars
- Lamps at the fright by the road ("the lights go out"): measured 1700 -> 136 -> 1700 -> 0 for 1.4 s, then somebody stands there. TRUE now
- Lamps in the warning before a hunt: in 3 s of warning `TR.flick` was on in a few pictures only, the lamp stayed at 1700 at every look (once every half second). Cause to check: monsters.js "sign" sets `TR.flick = true` only while `sin(t*9)+sin(t*23.7) > 0.75`. Not counted picture by picture (the hunt would not start again in my try)
- Settings for the picture: brightness 60/160, colour 0, grain, sharpness, view width and lens all change the picture (compared with a base picture). TRUE
- Garage: truck has 5 fronts, 3 guns in the back, 14 upgrades, paint. A car has ONE front ("Front plough", gear.js CUPS), 4 more parts, guns. No way to change wheels, doors or a body for another
- Every paint and every upgrade is read by the game (paint: raiders.js:691, 3174; teeth raiders.js:295; back stripes raiders.js:2566). TRUE
- Truck door: opens (1.24), shuts behind you, locks and unlocks. TRUE. But NO HAND opens it: at 0.27 and 0.78 open there is no hand in the picture, the door swings by itself; at 1.24 a hand closes on nothing above the seat (`eye/sheet_h.jpg`, key pressed at frame 0, pictures 4, 14, 26 frames later)
- Coats and hats: all six promises in the clothes page are read by the game (players.js:1063, 3048, 3548, 3798, 3989). TRUE
- Hand at the truck door: board.js puts the hand on the handle (1.2 m from the hinge, 1.3 m high), but at that moment the eye is 0.35 m before the door and straight above it (measured: 1.24 m from the hinge, 1.64 m high). So the handle is about 48 degrees below the middle of the picture, and the picture ends at 28. For the player the door opens by itself. (My first numbers for places on the screen were worth nothing: the same way of measuring said "no hand" at a house door where the picture shows one. The pictures count.) The door does not go through your head: the eye is 1.5 m from the hinge when it passes. Good
- Black cars in one of my page sessions (`eye/sheet_k.jpg`): MY OWN fault, not the game's. My script had called `rig.pose` without the time step, which made the dirt colour NaN. On a fresh page all is right
- Twelve kinds of car, each from the side at night: every one has its own real shape (buggy, pickup, double cab, box truck, bus, sedan, muscle car, estate, little car, four by four, van, tanker), rust, mesh, wheels that stand on the ground (`eye/sheet_k2.jpg`). TRUE. All of one gang carry the same plough, the same spear gun and the same wheel on a pole, so they look like one family
- "Buggy, van and tanker were made again" in the table: only the van was (PLAN3.md:160: "the van has a measured body now, buggy and tanker were looked at and stay as they are")
- Weather held and driven through: sandstorm, thunder with rain, blizzard, fog in the city, all clearly different, wipers run, drops on the glass (`eye/sheet_o.jpg`). Explosion: flash, light on trees and car, burning bits. TRUE
- Brick picked up and thrown: 9.2 m. Jump: 0.86 m high. TRUE
- (Not a wish, only seen) The mirrors on the truck show a flat grey-red picture, never the road or the chasers behind you (seen in all cab pictures)
- Correction, counted picture by picture: in the 6.5 s of warning before a hunt the lamps drop to 8 percent 14 times. TRUE, the flicker is there now
- Petrol bomb: 1, 4, 8 and 14 pictures after the key the hand holds the pistol as if nothing was, the bottle flies by itself (`eye/sheet_p.jpg`). `p.shove = 0.4` in `toss()` moves nothing you can see
- Trip of the test player: 2 people, desert, 420 s: 58 s of driving, then it stood at the petrol stop. 10 killed, 18 grabs (7 times crawlers with "left, right, left, right"), 5 times down, no chase, no NaN. Only a bot: a person shoots better
- For whoever writes the next script: `rig.pose` wants (time, step). Without the step the dirt colour becomes NaN and every car turns black until the page is loaded again. And `Box3().setFromObject` on a hand gives a wrong place: take a picture instead

### Not checked
Sound (I cannot hear), a real controller, a real graphics card and its speed, the film, the end of a trip, joining in the middle, car doors, how blows of raiders and infected look, forest and snow on foot, small screens. For those only our own tests speak.
