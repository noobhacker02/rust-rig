# Critic on PLAN_OPEN part 17, and on the compass and darker night (30 Dec)
Started 07:33 UTC, hand in 07:52 UTC. Written as I go.

- 07:37 read: plan, refs, both pictures, D28-D34, wishes, open notes, breaker notes, diff 5e0b516, look.js mood(), beat.js, chase.js, story.js.
- READ, step 3: an infected without a body does not move at all (monsters.js 703-709: no body -> return) and gets one only inside 72 m, inside 60 m as soon as more than 40 are listed. Plan f: hunts "start at 45 to 70 m", 82 in the table -> whoever is put at 60 to 70 m stands still for ever. Packs that walk far away do not walk either.
- READ, step 3/4: the list "who has to ask" forgets: caller (monsters.js 2031), supply crate (drop.js 265/269), two gates (gates.js 287/288), thief (raiders.js 2898), revenge raid of a camp (raiders.js 3207), haul cars (haul.js 29), under the truck (story.js 385). And nobody is named who has to GIVE BACK: chase.js 126 (62 m behind = off), letGo/giveUp (monsters.js 2630-2645, called by beat.js 223), stepHunt.
- READ, words: dawn/convoy stand in 9 more places than the plan names (shell.html lead, story.js 159 282 536, main.js 273 392 393 581, intro.js 43 154, gear.js 1325, notes.js 81).
- READ, order: hunts off by day and raiders in the morning come only in step 9, the sun in step 2. "What we know", the note on the caravan wall and the red star stand in no step at all.
- 07:39 READ, step 2: the moon is baked into the sky as numbers (look.js 37-40 uses MD; open.js 322/397 MOON). A light that moves needs both turned into uniforms, the plan names only farLand. The moon disc stays in the day sky (mc*max(.12,st)): to be checked.
- READ, flare: the game HAS a flare gun (gear.js 48, guns.js 5562 "a fat signal pistol", players.js 418), and the note in the yard says "there is a flare gun by the bench. Take both" (notes.js 11). Plan g makes a new rocket with a tripod and lets the flare gun do nothing at the wall. The owner said: you shoot a flare. A red round for that gun is less work, and the dead man at the wall already holds the empty gun.
- READ, bunches: gates.js 280-318 already remembers who is dead on each side (GT.n, wakeSide, sleepSide) and is not in the table: 5 sleepers and 2 to 4 raiders more, today's "41" is without them.
- READ, night: raiders sleep at night (table d) and cars stand -> no car chase in the first nine minutes of driving. Today the first one comes 74 to 88 s after the start (story.js 95). Own table a: first cars at minute 24.
- 07:40 READ, day: raiders see somebody without a lamp only at 0.36 x sight range (raiders.js 32 seeDark, 692) = 16 to 18 m, also in bright sun. "By day people hunt you" cannot be true with that; not in the plan. G.flash > 0.3 in the same line shows how to do it.
- READ, end of trip: G.finish(true) (main.js 566-575) opens the next "night" and says "You reached the convoy". With an end in the desert six desert trips open all nights. "How hard" (part j) stands in no build step.
- READ, wall: CHECK[1] = 345 is 7 m behind the wall at 338. Between step 5 and 6 the road to forest, snow and city is shut (or the gate stands open and the flare is for nothing). Not said.
- 07:42 READ, tests: the only trips in the test list are '[[2,0,45],[1,1,40]]' and '[[2,2,40],[4,3,35]]' (workflow 60/62): nobody ever drives from the desert into the forest. A wall at s 338 that shuts the road would turn NOTHING red.
- SEEN (compass-30dec.jpg enlarged): the truck's mark lies on the letter N whenever the truck stands north, same colour (the picture is older than the code: truck is pale now, marks 4 px lower; look again).
- READ (main.js 1120): in split screen the strip of the upper pictures jumps 26 px down and back every time words come or go.
(times above are guesses, from here on by the clock)
- 07:40 MEASURED (my copy of 5e0b516, 2 players, start(0)): 131 infected listed on the whole road, 36 of them in the desert (13 play dead): the plan's number is right. 5 raiders at the roadblock for two players, the plan says "7, as built". 131 > 40, so a body always comes at 60 m, never at 72 (monsters.js 707).
- READ: "4 inside" the ship: the ship is a solid block, "cannot be entered or climbed" (team/notes/open.md, not done).
- READ: 16 bodies are for infected AND raiders together (monsters.js 36, 2506). 16 at the ship + a raiders' car = sleepers further than 14 m away vanish, by day in plain sight.
- 07:41 READ, own table a of the plan, minutes outside the yard (7 to 41): night 9 + 7 = 16, light 3 + 12 + 3 = 18. "Night is the longest" is not true for the first trip, and the ship (the worst place) falls into minute 27 = bright day, everybody asleep.
- READ: no test at all reads "Drive north" (grep over test/): the plan's "first reads the old words" is wrong, harmless.
- READ: no field glasses in the game (grep), so step 8 is also a new thing in the hand with a zoom.
- READ: bunches in the table lie on the road and at the ship only. The hill with the mast ("the hill's bunch comes") has none in the table. Out at x 230 to 310 nobody lives within 160 m -> take() gives 0 -> no hunt ever: the open desert is the safest place again (part 16 point 2 forbids it).
- 07:42 SEEN (my copy, plan's own day colours, dn = 1, looking at the light; c17/moon-day.jpg): a grey MOON hangs in the day sky exactly where the plan's sun would stand. It is drawn by the sky itself with a fixed direction (look.js 11-12, 31, 38; clouds 40; open.js 322/397). The plan does not name it.
- 07:42 MEASURED build, on foot WITHOUT a lamp, upper 2/3 of the picture, of 255 (middle value): desert 21, wood 12, snow 19, city 25, caravan room 19. Below 8: 0 to 5 %. Looked at (c17/sheet.jpg): road, houses, trees readable, wood only as shapes. Not unfair.
- 07:42 MEASURED (one run only, bot, 2 players, 200 s from s -400 to 139, today's game): 10 new infected sent (6 hunt, 4 ambient), 3 new raiders, plus the 5 sleepers of the gates, twice (they come and go with GT.n). About 3 a minute. 36 stand there at the start. In the plan 82 for about 34 minutes outside: at today's pace that is standing ones + 15 minutes of waves, and only from bunches within 160 m (4 to 13 heads) = empty after 2 to 4 minutes in one place.
- READ: the flare gun of today already shoots a red light that burns 24 s and draws infected (gear.js 1150-1153, text 58). The yard note offers it in minute 1 (notes.js 11).
- READ: no test drives from the desert into the forest (workflow 30-62; first.cjs ends at the station; again.cjs only looks at the load).
- 07:44 SEEN (two.cjs, 4 players, 960 x 540): 4 strips, each 248 x 26, upper two at 34 px, lower two at 8 px; with a message nothing jumps as long as the goal text is on.
- 07:45 SEEN (c17/four.png, the code as committed): truck's mark is pale and stands clear below the letters. My first note about the letter N is out of date, the picture in team/notes/o1 is older than the code.
- 07:45 FOUND build: whoever is BEHIND you is nearly invisible on the strip. Marks stop at +-152 of 165 (compass.js 6), there the fade of the strip (shell.html .cmp mask, full only from 24 % = 79 px on) leaves 13/79 = 16 %, times .far 0.75 = 12 %. In four.png upper left the dots at x 142 and 354 are hardly there.
- 07:45 MEASURED build, DOM writes per picture with 4 players: 28 when nobody moves (all of them the old hud(), the strip writes nothing), 42 when all four turn: 3 to 4 for each strip. Cheap.
- 07:45 MEASURED build, night 3 "Lights out", no lamp: desert 17 (night 1: 21), wood 10 (12). Hardly any difference left between the two.
- 07:46 MEASURED step 3: four infected put by hand on the road, told to hunt, 8 seconds: from 50 m -> 31, from 58 -> 37, from 62 -> still 62, from 68 -> still 68, both without a body (135 listed). So "start at 45 to 70 m" leaves some of them standing for ever (c17/three.cjs, three.txt).
- 07:46 MEASURED build: the sandstorm did not get dark with the rest: middle value 35 in the storm (43 before), 19 in the clear night. Its air is set to fixed colours AFTER the darkening (look.js: SKY lerp to 0.02/0.04/0.045 and FOG.set 0.04, 0.026, 0.0145). Picture c17/storm-sheet.jpg.

## The report as handed in (07:48)
**Build it, changed.** Notes: `scratchpad/notes/critic-17.md`, pictures: `scratchpad/c17/`.

**Plan, worst first**
1. **[before 5] After step 6 the circle is not closed.** Nobody learns where the flare is: the voice comes in step 11, the caravan's red star and "What we know" are in no step. Put both into step 5.
2. **[before 2] The sun changes no rule.** Hunts off and morning raiders, the owner's wish, wait for step 9. Raiders see an unlit person only at 16 m, even at noon (`raiders.js` 31, 692). Move all three into step 2.
3. **[before 2] The moon stays.** Seen: a grey moon where the sun should be (`moon-day.jpg`), baked into the sky (`look.js` 11, 31-40). Make it a uniform, hide it by day.
4. **[before 2] Dawn means "too late".** "The convoy leaves at dawn" also stands in `shell.html` 81, `story.js` 159, `intro.js` 43, `gear.js` 1325. "How hard" is in no step. Change the words with the sun.
5. **[before 3] Hunters stand still.** Measured: from 50 and 58 m they came, at 62 and 68 m they never moved: no body, no step (`monsters.js` 703-709). Plan: 45 to 70. Use 45 to 57. Same for wandering packs.
6. **[before 3] Senders and returns are missing:** caller (`monsters.js` 2031), crate (`drop.js` 265), two gates (`gates.js` 287), thief, revenge raid (`raiders.js` 2898, 3207). Whoever you shake off is deleted (`chase.js` 126, `monsters.js` 2630). Count inside `spawn()` and at "off". `gates.js` 280-318 already remembers its dead: start there.
7. **[before 3] Numbers.** One bot run: today sends about 3 new infected a minute, so 82 last about 15 minutes. Far out east nobody lives. "4 inside" the ship: it has no inside. Add bunches there. Taking the flare must wake everybody: the owner said always full.
8. **[before 5] Step 5 shuts the only road** to forest, snow and city; no test drives it (workflow 60, 62). Release 5 and 6 together, with that test. Every zone's end would also open the next "night" (`main.js` 571).
9. **[before 5] Twisted: a rocket with a tripod.** The game has a red flare gun (`gear.js` 1150), the yard's note offers it (`notes.js` 11). Make it a red round for that gun.
10. **[can wait] First trip: 16 minutes night, 18 light** (table a), the ship in daylight, all asleep. 36 is fine; I would take day 8, dusk 5, ship at dusk. A feeling.

**Order:** 2, 3, 5+6, 7, 8, 10, 9+4, 11, 12, 13. Step 4 alone only empties the road. Much bigger than one hour: 2, 3, 6, 10. Halve 11: first just clearer towards the signal. An aerial on the sign bridge makes step 8 the owner's radio tower.
**Can go out** after every step except 4 and 5 alone.

**Build**
1. Friends behind you are nearly invisible (12 %): marks stop inside the fade (`compass.js` 5, `shell.html` 34). Fade only the tape.
2. The sandstorm stayed bright: 35 of 255, clear night 19. Its colours are set after the darkening (`look.js` 1072, 1099).
3. Night 3 "Lights out" is hardly darker than night 1: 17 against 21.

Not unfair: without a lamp desert 21, wood 12, snow 19, city 25, caravan 19. The strip costs nothing while nobody turns.

**Keep:** light as clock, no arrows, waves from real places, sleep danger from what you left open.

## Smaller things that did not fit
- Bodies: 16 for infected and raiders together (monsters.js 36, 2506). 16 sleepers at the ship by day + a raiders' car: sleepers over 14 m away vanish in plain sight. Keep 10 to 12 in view, the rest wakes later.
- 5 raiders at the roadblock for two players today, the plan says 7 "as built".
- "first reads the old words" is wrong: no test reads "Drive north".
- Field glasses do not exist yet: step 8 is also a new thing in the hand with a zoom.
- Under the red light nobody has looked at an infected yet. Three minutes of fight in one colour: measure him against the ground behind, as light.cjs does for the lamp.
- From step 6 to step 10 a failed run at the gate means the yard again (main.js 594, stage 0). For one alone that is half an hour. Until beds save: "Try again" at the wall, flare in hand.
- By day the two on the truck's bed have nothing to do: hunts 0, one pair of raiders every 5 minutes. That is where the day gets dull (feeling).
- Clock: let it run only when the yard's gate was passed. Tests call start(0) without a yard, so they all keep their night.
- Compass: a friend who is down looks like any other friend. A blinking dot would say where.
- Storm with a torch (c17/storm-sheet.jpg, lower right): long yellow streaks across the picture. Can come from my big time steps, not checked.
- How it was tested: own copy of 5e0b516 in c17/g, build c17/game.html (day switch and the plan's day colours added), scripts shot17.cjs, two.cjs, three.cjs, results out.txt, two.txt, three.txt. Nothing in the repository was changed.
