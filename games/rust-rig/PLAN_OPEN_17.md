# 17. Finding the way, day and night, bunches of enemies, the flare

30 Dec 2026. Continues `PLAN_OPEN.md` (parts 1 to 16). Reasons and sources: `open-refs.md`. Owner's words: D30 to D32 in `DECISION_LOG.md`. Read in the code on the branch with the open desert (step 1, build 37b3be43). Nothing is built. **Measured** means: looked at in a copy of that build on 30 Dec. Costs in milliseconds are guesses; minutes and numbers of enemies are first tries. `x` = metres east, `s` = metres north. Names in `code` that do not exist yet are marked **new**. **Line numbers are those of commit b82fb8c.** Others were building while this was written (compass, darker night, edge of the land): look for the name, not the number.

**In one minute.** You wake up in a desert and nobody tells you where to go. You look (light, smoke, shapes), you listen (the truck's radio), you climb, and you draw on one paper map. By day the infected sleep in the dark and the raiders drive. At night it is the other way round. Every place has its own number of enemies: shoot them and it is empty. One place, the worst, has the red flare. You shoot it at the wall in the north, the gate goes up, and the light in the sky is your clock: three minutes. Who is outside when it touches the sand is dead.

## What the critic changed (30 Dec, 07:48 UTC). This wins over everything below
Whole report: `team/notes/critic-17.md`. In the order of building:

| Before | What changes | Why |
|---|---|---|
| 2 (sun) | **Built together with the sun:** more raiders in the morning, fewer infected by day, raiders see somebody without a lamp by day. The moon leaves the sky by day. "Leaves at dawn" is gone from every text | a sun that changes no rule is only a picture; by day the old moon hung where the sun should be |
| 3 (bunches) | People who are sent to you start **45 to 57 m** away, not 45 to 70 | measured: from 62 m on they never moved. Without a body nobody walks (`monsters.js` 703), and a body comes at 60 m |
| 3 | **Count inside `spawn()` and where somebody goes `off`**, not at every sender. Senders the plan forgot: the caller, the supply crate, the two gates, the thief, the raid that takes revenge. Whoever you shake off goes back into his bunch. Start from `gates.js` 280 to 318, it remembers its dead already | otherwise the numbers are wrong after the first drive |
| 3 | **More than 82**, with bunches far out in the east, and none "inside" the ship: it has no inside | today about 3 new infected a minute are sent, so 82 are used up after a quarter of an hour |
| 3 | **Whoever takes the flare wakes everybody there** | the owner: where the flare is, it is always full of them. Without this one creeps in by day and out again |
| 5 and 6 (wall, three minutes) | **Come out together, never 5 alone**, with a test that drives from the desert into the next zone. "You are through" must not open the next "night" each time | step 5 alone shuts the only road to forest, snow and city, and no test would notice |
| 5 | **A red round for the flare gun that is in the game**, no rocket on a tripod | the owner said "you shoot the flare", and the gun is there (`gear.js`) |
| 5 | **How one learns about the flare belongs into this step:** the note with the red star in the caravan and "What we know" | otherwise the circle is not closed after step 6 |
| 8 (look-out) | An aerial on the sign bridge, so the first thing one climbs is the owner's radio tower | the real mast only comes in step 12 |
| 11 (radio) | First half: it only gets clearer when you drive towards it | twice as much work as it looks |

**New order:** ~~1~~ ~~2~~ 3, then 4 with it (alone it only empties the road), 5+6, 7, 8, 10, 9, 11, 12, 13. Bigger than an hour: 3, 6, 10.
**State, 30 Dec:** step 1 (compass, every zone in the menu, "Random") and step 2 (sun, `src/clock.js`, test `test/day.cjs`, picture `team/notes/o1/day-30dec.jpg`) are built. All four zones have a day, not only the desert: it was the same work. "Drive north" stays on the screen until the wall stands. **Steps 3 and 4 (every place has its own number, and what that needs around it) are built, 30 Dec:** `src/bunch.js`, test `test/bunch.cjs`, notes `team/notes/bunch.md`, `team/notes/breaker-bunch.md`, reasons D38, picture `team/notes/o1/bunch.jpg`. Next: 5 and 6 together. Not in yet from the list above: "whoever takes the flare wakes everybody there" (it comes with the flare).
**Not taken over:** a day of 8 minutes instead of 12 (a feeling, the owner is asked); it is one number in `clock.js`.

## a. One trip through the desert, for somebody who is told nothing
The clock stands still in the yard. When you drive out it is nine minutes before sunrise.

| Minute | Light | What happens | What you understand, without a text |
|---|---|---|---|
| 0 to 7 | night | The yard as today: put the truck together. On the screen only: **"Get out of the desert alive"** | nothing yet |
| 7 | night | The radio crackles, and under it somebody counts. It gets louder and softer when the truck turns | the radio has a direction |
| 8 | night | First fright inside 60 seconds, as today | |
| 10 | night | Caravan [-17,-214]: a lamp in the window, three infected, a bed, half a map on the wall. On it the road, and in the north a red star drawn by hand | there is a map. Something red, in the north |
| 13 | night | Roadblock [0,-120]: a fire, two awake, the rest asleep. Pay, creep past, or drive round through the sand | at night raiders sleep |
| 16 | **sunrise** | The land opens: table rocks, a ship lying in the sand, a mast on a hill. Infected crawl under wrecks into the shade | the day is yours |
| 18 | day | Old motorway: a lorry stands on its nose against the sign bridge. Four ledges, and you stand 7 m high. The field glasses come up | you choose, nobody else |
| 21 | day | Two times the antenna, two pencil lines. They cross on the hill with the mast. The voice, now clear: "...only for red light over the wall. Red. We open for nothing else" | **the rule of the gate** |
| 24 | day | Two raiders' cars come down the road. It is morning | by day people hunt you |
| 27 | day | The ship [-196,34]. Twelve asleep in its shadow. The flare box lies on a dead man in the middle of them | the flare is where they are |
| 31 | evening | Long shadows, the wind drops, the birds stop. One of the sleepers stands up | go inside, or be quick |
| 34 | night | Redfield, three rooms in a row at s 252 to 262, each with a bed. Shut, wedge, sleep. Or go now | your decision |
| 38 | night | The wall, s 338. You shoot. Three minutes | |
| 41 | | The gate is down behind you. Quiet. "You are through" | |

**If somebody gets lost.** Nothing new found for 8 minutes: the voice comes through clear once, wherever you are, with its one sentence. After 15 minutes a dead messenger lies beside your way with an arrow on his note. No arrow on the screen, ever.
**What the screen says** is only what you know. `objective()` (`story.js` 265) loses "Drive north" (287, 289, 302) and takes the newest line of **"What we know"**: pencil notes on the edge of the map ("The gate opens for red light", "Knocking, west of the ship"). So one also knows tomorrow what one was doing.

## b. The map and the compass
**The map is one sheet of paper for all**, not one for each. That makes people talk, and it is big enough to read on a couch.

| Question | Answer |
|---|---|
| What is it | 620 x 765 m, one square is 10 m: 62 x 77 squares, 4,774 bits. New in `map.js`, drawn once into a picture of 620 x 765 dots, afterwards only what is new |
| How it opens | Twice a second for each player: 48 rays over the ground from the eye (spread over the half second), a step every 10 m, until a hill hides what is behind. **Night 60 m, day 110 m, in a storm 25 m** |
| From high up | As far as you see (350 m by day), but **only where you look**: one ray each frame in the direction of your head. You really have to look round. At night only lights come onto the map, no land |
| What it draws by itself | Land, road, rock, river, tracks. **Not** what is there. A name appears when somebody has stood there (`NAMES`, `world.js` 3236, has them by metres of road; they need an `x`) |
| What you draw | With the field glasses, one second on a thing: a cross in your colour. The game asks nothing more. At most 6 for each player, the oldest goes |
| What the radio draws | A thin line in both directions from the truck. Where two lines cross: a circle |
| You and your friends | The truck is always on it. People are not: that is what the compass is for |
| Who may read it | One person holds it, both hands are busy, no gun. On the bonnet or a table: all look, big. The driver cannot |

**First version (one hour):** the same picture on the page "Map" that is there today (`gear.js` 700, `inv.js` 14, `mapSvg()` in `map.js` 77, `mapText()` 103 says "…to the bridge" and goes). The sheet in the hand comes later. Free button on the controller: D-pad right (`input.js`: it does the same as LB today).
**Trap:** `MARKS` in `map.js` 15 are also the places where dead friends come back (`back.js` 12). `back.js` 15 looks only for the next place **further north**; without a fixed direction it has to be the nearest one with a bed.

**The compass**: a thin strip at the top of each player's own picture. *Somebody builds it at this moment* (`compass.js`, 07:31 UTC: directions, truck, friends in their colours, never a goal). It fits this plan; own crosses, metres and the antenna come on top.

| On it | Not on it |
|---|---|
| N, E, S, W and small lines between | enemies |
| your friends as dots in their colour (`OWN`, `main.js` 966), with metres when further than 40 | where to go |
| the truck, small and white | places nobody has marked |
| crosses you put yourself, only the 3 newest; the direction of the antenna while somebody turns it | a red ring, a number of enemies, a mission |

It is only **shifted**, never written anew (`hud()`, `main.js` 1011). The goal text (`#obj`, `shell.html`) stands at the top too: with one player it moves down by the height of the strip, with four it sits in the middle of the cross, there is room. **Smallest letter: 15 dots high in a quarter of a 1080 picture.**

## c. Radio and towers
**Each signal has its own sound, and you know it again:**

| Signal | Sound | Where | What it is worth |
|---|---|---|---|
| 1 | a tired voice counts backwards, then one sentence | the mast on the hill [230,236] | the rule of the gate |
| 2 | an old song from a tape that drags | a house with a bed, somebody was here | a safe place |
| 3 | a pressed key: breath, sand, and something that is not breath | the flare. The dead man's radio is still on | where the flare is, and that he is not alone |

**How you find it.** The truck stands or drives slowly. The one beside the driver holds a button and turns the antenna on the roof with the stick (it is there: `truck.js` 2043, swings at 2752; its foot gets a turning ring). Loud all round, but in **one** narrow direction the voice is gone. That is the line. It always has two ends: in front or behind? Drive 100 m and do it again. Two lines, one crossing.
- *Seen as well as heard* (for bad ears, and for four people talking): the small green light in the radio (`truckbody.js` 392) goes out exactly there, and the strip at the top shows the direction.
- *Alone:* works only when standing still. With the engine off you hear twice as far, and you sit in the dark. That is the scare.
- *Limits:* first try 450 m, in a storm nothing. The static that grows when a hunter is near stays (`story.js` 474): so in a hunt you cannot listen. `inside.js` has the jobs of the front seat (13 to 41) and the winch has the same button first (42). The antenna needs a place in that order: **winch, repair, antenna.**

**Towers in the desert: two, and they are different jobs.**

| | First look-out | The mast |
|---|---|---|
| Where | sign bridge over the old motorway, s about 60, seen from the road | the hill in the north-east [230,236], red lamp, seen from everywhere |
| Height | 7 m | 24 m |
| Climbing **today** | Enough. `ledge()` (`objects.js` 356) takes edges up to 2.25 m from the ground (`players.js` 3834). So: bonnet 1.1, cab 2.6, box 4.4, beam 6.4 | **Not possible.** There is no ladder in the game, the ones on the guard towers are only pictures (`watch`, `places.js` 3507). Needs a new movement: hand over hand, both hands busy, a friend below keeps watch |
| Up there | the glasses, wind, the truck below is small | you switch the current on (a can of petrol, half a minute, you see it run in). The lamp turns white, the voice gets clear, and you see the lights of the whole desert |
| Danger | infected sleep in the lorry's box. A jump wakes them | by day raiders see you against the sky. At night the motor is loud, the hill's bunch comes, and you are the one without a gun |
| A fall, **measured** with two players | from 7 m 27 of 100 health and you lie there for a moment, from 12 m half. Fine as it is | from 24 m about 90 by the same rule (`land()`, `players.js` 3508): a rail at the top, please |

**No tower switches on a list of places.** That is what people hate about towers (`open-refs.md` 3).

## d. Day and night
**A whole day is 36 minutes:** night 18, morning 3, day 12, evening 3. Why: an evening on the couch is 60 to 90 minutes, so it holds two nights and two days. Night is the longest because the fear is there; the day is long enough for one journey out and back.

**The clock** (`clock.js`, **new**): `G.clock.t` in minutes, stands in the yard, the menu, a pause and the film. `light()` gives 0 (night) to 1 (day).

| Today | Has to become |
|---|---|
| Dawn hangs on the **metres of road**: `dn = smooth(1360,1650,s)*0.8` (`look.js` 978), only at the end of the city | `dn = max(that, light())`. All of `mood()` (972) then follows: sky, fog, stars, how far one sees (1151: 44 m at night, 74 by day) |
| Colours of the dawn exist (`DAWN`, `look.js` 897) | a second set **DAY**: pale yellow, dust in the air, no blue holiday sky. It has to stay a sick world |
| One moon with a shadow, always from the same side (`main.js` 1400, colour `look.js` 1109) | **the same light is the sun.** No new light: one more would stop the game for seconds (`CODE.md`). It moves in small jumps, one every 2 seconds, or the shadows crawl |
| The far land is lit from a fixed side (`farLand`, `open.js` 347) | gets the direction from the clock |
| A place in the sky that glows: city fires (`SKY.gd`, `look.js` 1073) | carries the sun, plus a disc in the sky picture |
| How bright the picture is: one number for each area (`ex`, `look.js` 1135), eyes that get used to the dark (`EY`) | a second number for the day |
| Lamps of places burn all the time (`LAMPS`, `world.js` 2204) | by day they are off (`on`), the four lights that serve them stay in the count |

**Tried on 30 Dec in a copy of the build, picture `day-try.jpg`: it already looks right.** A switch in line 978, six other colours in `DAWN`, the moon five times as strong and warm: three lines. The motel room stays dark inside, infected read well in the sun (but hardly any shadow under them: the sky is too strong against the sun). The red light of the gate, the same way: hemisphere, moon and four sky colours red, no lamp. *Not seen yet:* a sun that moves, shops with big windows, storms, four players, a real graphics card. Values of the try: fog `#a8906c`, top `#74828a`, hor `#cdb48a`, lum `#b8a27c`, hm `#d6cbb4`, hg `#8a7050`, sun `#ffdba6`; under the flare hemisphere 80 % `#e0402a` times 1.7, moon `#ff4a30` times 4, fog `#3a0f0b`, top `#22090b`, hor `#7a2014`, lum `#4c1610`.
**Keep the haze by day as thick as at night** (today dawn thins it by 35 %, `look.js` 1053). Reason: one would see 65 to 74 m far, but an infected gets its body only at 60 to 72 m (`monsters.js` 707). At night nobody sees that; by day they would pop up out of nothing. With thick haze it is 42 to 51 m, and the game draws as much as at night: **-6 to +1 % things, -5 to +2 % triangles** (three places, average of 12 pictures). With the thin haze it was up to +9 % and +19 %.
**The night itself** gets darker right now by another helper (`LK.night`); that work gives all light back when `dn` rises. Tried on top of its unfinished state of 07:32 UTC too: the two fit (brightness of the picture 25 at night, 90 in the morning, 156 by day, of 255). The day is mixed **on top of** those numbers and must not touch them: at `light() = 0` every picture has to be the same as before. That is the first test. **Only the desert gets a day at first:** forest, snow and city have no colours for it. Until the wall stands (step 6), it clouds over between s 300 and 370; afterwards every zone begins at night.

**Who is out**

| | Night (18 min) | Morning (3) | Day (12) | Evening (3) |
|---|---|---|---|---|
| Infected outside | all awake, hunts as today | run and crawl into the dark, you see it | one in three, slow, see half as far, only noise makes them run | stand up one after the other |
| Infected inside, under wrecks, in shade | few, asleep | come home | **most of them. Asleep, and fast when woken** | go out in groups |
| Hunts | every 95 to 150 s as today | none | none, except you wake a place | the first one a minute after dark |
| Raiders | round their fire, two awake, cars stand | **most of all: cars drive out in pairs** | one pair on the road or on your tracks every 5 minutes, roadblock full | drive home, lamps on |
| Others | the road worker follows you | | trader, walking people | trader shuts |

Code: hunts `monsters.js` 2494 on, `may()` in `beat.js` gets the clock as one more reason to say no; what they notice `monsters.js` 971 (by day times 0.5); speed `TY` 22 to 34 (by day times 0.6, outside); raids `story.js` 728; sleep is there already (`nap`, `play`).
**How you notice that night is coming** (three signs, 3 minutes before; each one seen **and** heard): shadows get long and the light yellow; the wind drops and the birds in the wrecks stop; a siren far away in the north winds up by hand, once. Then the first infected stands up where you can see it.

## e. Rest and sleep
There is a bed action already: "rest a moment", full health, once for each bed (`gear.js` 1410). Four beds stand in the desert: one in the caravan, three in the motel rooms of Redfield (`places.js` 5225, 5616). **These are the first two places to sleep.** Later a container at the ship and the garage.

**Safe by your own hands, three things, each one you see yourself do:**
1. nobody left in the house, and the bunch of the place is empty or asleep
2. every door shut, and a plank wedged under the handle (new job; `steps.js` works only in the axes of the truck today, it has to learn a thing in the world)
3. everybody inside, nobody down (boards for windows: later)

**A shut house is perfectly safe today, measured:** four hunting infected tried for 45 seconds and did not get into the caravan; only players break doors (`burst` in `leaves.js`, called at `players.js` 3733). At the motel one door stands open, and there they had me after 4 seconds. For sleep a perfect wall is boring: doors get a strength (one runner 40 s, two 20, a big one 4) and bangs as at the yard's gate (`visit.js`).

**Sleeping:** lie down, eyes close, light and shadow run over the wall for six seconds, you wake at the next change: night to morning, day to evening. Not longer. Everybody sleeps at once. **What can happen** is never dice, it is what you left behind: door not wedged, lamp in the window, a full bunch within 100 m, the truck in the open. Each of them can wake you **once** a night: bangs, somebody at the truck's tank, or the road worker at the window who only stands there. Always 6 s from the first sound to the first body, always with the gun in your hand. **Nobody dies asleep.**

**Saved when you sleep** (`rust-rig-trip`, **new**, beside the kit in `gear.js` 1649 that knows only things): zone, clock, where the truck stands, its parts and petrol, health, map with lines and crosses, what we know, number of every bunch, which boxes are empty, flares, people. About 3 kB. *The hard part is "which boxes are empty": today a new start fills everything again.*
**Dead:** one of you: comes back as today (25 s, when the truck stops at a place, `back.js`). **All of you: you wake where you slept last, with what you had then. Never slept: the yard.**

## f. Bunches
**Every place and every piece of land has its own number. When they are dead it is quiet, and it stays quiet while you are near.** `bunch.js`, **new**: a table and one function that everybody who makes enemies has to ask.

| Place [x,s], radius | Night | Day | Notes |
|---|---|---|---|
| Caravan [-17,-214] 25 | 3 | 3 inside | first bed |
| Garage [24,-300] 40 | 4 | 4 inside | |
| Roadblock [0,-120] 40 | 7 raiders, 2 cars | the same | as built (`CAMPS`) |
| Ship [-196,34] 45 | **16** | 12 asleep, 4 inside | has the flare. Today 5 (`SLEEP`, `open.js` 460) |
| Motorway s 16 to 108 | 8 | 8 under cars | those who play dead |
| Petrol station [30,150] 40 | 6 | 6 inside | |
| Redfield s 212 to 306 | 9 | 9 inside | second bed |
| Wall s 338, 60 | 10 | 10 in the shade | they live from what fails there |
| Road, 4 pieces | 4 each | 1 each | |
| Two packs that walk | 5 each | 5 each, asleep | see below |
| **Together** | **about 82 infected** | | **today 41, measured** (36 on the road, 13 of them play dead, 5 at the ship) and then new ones for ever. Bodies at a time stay 16 and 8 |

**Rules**
1. `take(n, near)` gives at most as many as the bunches within 160 m still have, the nearest first, and they come **from there**, not from anywhere. Answer 0: no hunt, no wave, only sounds.
2. A dead one is taken off the number. One that loses you goes home; if nobody sees it, it is counted again in the **nearest** place. Whom you drag to Redfield lives in Redfield.
3. **They come back only when nobody has been within 300 m for 4 minutes:** then one a minute, up to 60 %. The rest when a new night falls. Never within 120 m of anybody, never in sight. Sleeping counts as time, but your own 300 m stay clean: somebody is there.
4. Raiders do not grow back. New ones arrive **in cars, over the road, in the morning**, and you can see and stop them.
5. Outside the numbers: the road worker (3 lives, `spooks.js`), the first fright, one big one for each night. The table is for two people: alone times 0.8, four times 1.3, "How hard" on top, worked out once when a trip begins.

**Who has to ask** (today each of them makes enemies out of nothing):

| Line | Today | Then |
|---|---|---|
| `monsters.js` 2483 `bring()` | a hunt appears 27 to 36 m round you | `take()`, start at 45 to 70 m on the side of their place |
| `story.js` 636 to 660 | one more every 12 to 30 s, for ever | `take(1)`, by day only where it is loud |
| `chase.js` 172 to 200 | runners along the road beside the car | `take()` from the piece of road |
| `chase.js` 200 to 216 | something huge every 230 to 380 m | one for each night |
| `story.js` 728, `raiders.js` 2734 | cars appear 62 to 78 m behind you | come out of the camp or the roadblock, minus those who are dead |
| `monsters.js` 215 `stageM`, 2427 `extra()` | the whole road is filled at the start | same places, but each one gets its bunch by where it stands |
| `story.js` 555 | the 5 at the ship come when you are within 112 m | the bunch wakes up at 112 m, with its number |

**So that it is not boring when it is empty:** a hunt takes from the farm behind the hill, so the farm is really emptier (you can plan). Two packs walk from place to place at night, you see their eyes. In the morning raiders search what you cleared. A clean place gets birds, and your lamp burns there. And quiet is not safe: the road worker is never counted. **What gets worse for sure:** drives over a cleared road are empty. That is wanted for one drive, not for five. Watch it in the first try with the owner.

**Proof** (`test/bunch.cjs`, red today): kill all at the station, stand there 5 minutes: nobody new nearer than 160 m, no hunt. Go 350 m away for 10 minutes: at most 60 %. Look the whole time: none appears within 120 m or in the picture. A hunt of 6 with 4 left brings 4. As long as nobody goes away, the sum of dead, living and waiting never changes. `hunts`, `beat`, `first`, `trip` need new numbers.

## g. The flare and the gate
**Why it is logical:** the people on the wall cannot tell friends from infected in the dark. The infected scratch at the gate all night. But they cannot shoot a red light. In front of the wall lies a man with an empty flare gun, and on the road stands in paint: RED OR DEAD.

**The gate flare is its own thing**, a big signal rocket with a tripod (carried in one hand, set down, pulled). The flares for the gun stay what they are (`gear.js` 48 and 1150): one can carry 6, make them and buy 3 for 4 scrap (`trader.js` 311), so they must not open the gate, or nobody goes where the infected are.
**Three places in each zone can have it, dice choose one** (first build: only the ship). It is always the fullest bunch. Loud: shoot 16. Quiet: by day, creeping, without a lamp, one goes in and three wait with the engine off. Both have to work.
**Where you may shoot:** wherever you see the lamp of the wall and stand within 400 m. Before that your hands say no and the text says why: "They cannot see it from here". So nobody can waste it.

| Time | You see and hear | What comes |
|---|---|---|
| 0:00 | The rocket climbs, hangs over the wall on a small parachute, **the whole land is red**. The horn answers. Six lamps over the gate go on | all within 300 m turn their heads |
| 0:05 | the gate starts to move, slow and loud | first four of the wall's own bunch |
| 0:40, 1:10 | a person fits under it, then the truck. Every 30 s one lamp goes out and the horn blows once | every 10 to 14 s a group of 3 to 5, from the places where they live |
| 1:30 | | the big one, once. By day in its place: a raiders' car that saw the light |
| 2:30 | one lamp left. The horn does not stop any more | the last group, then **nobody new** |
| 2:45 | the gate comes down, slowly. Truck until 2:52, people sliding until 2:58 | |
| 3:00 | the flare touches the sand, goes out. Black | **outside = dead** |

The light in the sky **is** the clock: how high it hangs is how long you have. No number on the screen. The red light goes the way lightning goes (`fl`, `look.js` 1107): tried, see d, no lamp needed.
**Built from** the last stand at the city bridge (`standBy`, `story.js` 184 to 264; one player meets about 12 there in one minute): gate that rises, lamp, waves, guards who shoot from above. New: it goes down again, and the waves have an end.

| | One player | Four players |
|---|---|---|
| Time | 3:30 | 3:00 |
| Come in all | 14 | 32 (6 more for each more player). Red light is seen from far, so here `take()` reaches 300 m. **Whoever cleared Redfield before has 9 fewer at the gate** |
| Near (0 to 100 m) | hold out 70 s, then in | the same, but the gate has two sides |
| Far (300 to 400 m) | truck 40 s, on foot two minutes | one drives, two shoot, one opens the way |
| Somebody down outside | gets up once alone, as today | carry or be too late. **At 3:00 those outside are dead, those inside are through** |

**The dead come back in the next zone** at the first place to rest, with their clothes and one gun. Nobody inside: all wake where they slept last. **The truck outside:** the guards fetch it in the morning. It is there, half of the load is not.
**Nobody can ever be stuck:** everybody dead = the save is loaded, and the flare lies where it lay. Lost, burnt, forgotten: a look every morning counts the flares that can still be reached. None left: the next morning signal 3 starts at another of the three places. The test counts through every minute of 20 trips: never 0.

## h. A start and an end in every zone
`zones.js`, **new**, one entry for each. Everything that hangs on "stage" today (`CHECK`, `world.js` 17; `loadStage`, `story.js` 67) reads from it.

| | Desert | Forest | Snow | City |
|---|---|---|---|---|
| From s to s | -420 to 338 | 345 to 660 | 668 to 905 | 1040 to 1660 |
| Start | the yard | a rest place with a wall round it | the same | the same |
| End | wall at 338, **new** | a gate at the tree line, new | border gate at 905, is there | bridge, is there |
| Opens by | flare | flare | flare (today: generator) | flare (today: just arriving) |
| Flare can lie at | ship; plane; farm | sawmill; camp; bunker | rescue hut; inn; avalanche | police; hospital; market |
| Open land, beds, towers, signals, bunches | this plan | later, same table. Until then the road, 74 m each side | later | later |

**Menu** (`shell.html` 84 has "Start in: Desert, Forest, Snow, City"): one more button in front, **Random**; `main.js` 265 and 1737. The owner's order: they pick for now, later Random is what is lit first.
**At the end of a zone** (`G.finish`, `main.js` 566): "You are through", minutes, who made it, and two buttons: **Go on** (dice or your choice) and **Stop here** (it is saved). Behind the gate no new land is needed for that.
*Honest:* until forest, snow and city are wide too, they play like today with a new end. "A start anywhere" works in one hour, "an end everywhere" needs one hour for each zone.

## i. Build order
Each step is at most one hour, can be shown, and leaves all tests green. S = 40 minutes, M = one hour. One builder at a time in `story.js` and `monsters.js`. New things use their own dice (`rng(n)`), never `R()`, or the whole world shifts.

| | Step, and what the owner sees | Files | Red before, green after | Danger | Cost |
|---|---|---|---|---|---|
| **1** S | **Compass over your head**, friends on it (in work now). "Random" in the menu. "Drive north" is gone (until the wall stands, step 6, it says "Follow the road out of the desert", or nobody finds the end) | `main.js` 391, 1011, 1737, `shell.html`, `story.js` 265 | `compass`: looking north shows N, a friend in the east stands on E, four players: letters 15 dots | text at the top covers it; `first` reads the old words | 0.1 ms |
| **2** M | **The sun comes up** over the desert, nine minutes after the yard | `clock.js`, `look.js` 897, 978, 1053, 1107, `main.js` 1400, `open.js` 347 | `clock`: night picture the same as before, by day the picture at least 3 times as bright, no new light, number of drawn things within 5 % | shadows crawl; bodies pop up. **If it is not good after an hour: only the dawn, no full day** | 0 to 0.3 ms |
| 3 M | **Clear the ship, and it stays clear.** Places have numbers | `bunch.js`, `monsters.js` 215, 2483, `story.js` 555, 636 | `bunch` (see f) | too empty; `hunts` and `beat` need new numbers | under 0.05 ms |
| 4 S | The road and the raiders ask too | `chase.js` 172, `story.js` 728, `raiders.js` 2734 | `bunch road`: one drive takes no more than the road has | car chases get rare | 0 |
| 5 M | **The wall in the north**, lamp seen from far away, the rocket at the ship, the red light | `places.js`, `gear.js`, `look.js` 1107, `open.js` | `flare`: refused at 500 m, works at 390, gun flares do not open it | it must close 148 m from rock to rock, or somebody drives round it | +10 things to draw at the wall |
| 6 M | **Three minutes.** Waves, gate up and down, dead or through, "Go on" | `wall.js` new, `story.js` 184, `main.js` 566 | `flare run`: bot from the ship with the truck gets in, bot that waits is dead, sum of enemies ends | unfair with one player: play it 5 times before the owner does | 0.1 ms |
| 7 M | **The map opens** where you have been | `map.js`, `gear.js` 700 | `chart`: 100 m on foot at night open 150 to 240 of the 4,774 squares, nothing behind a rock | picture sent to the graphics card too often | 0.1 ms, 1 to 2 ms once when it opens |
| 8 M | **First look-out**: climb the sign bridge, field glasses, crosses | `places.js`, `players.js` 3834, `map.js` | `climb` with the four ledges, `chart high` | falling | +6 things to draw there |
| 9 M | **By day they sleep, raiders drive in the morning** | `beat.js`, `monsters.js` 971, `raiders.js` | `clock people`: hunts by day 0, cars in the morning 2 | the day is dull | 0 |
| 10 M | **Sleep** in the caravan, wedge the door, wake up, save | `leaves.js`, `gear.js` 1410, 1649, `steps.js` | `sleep`: saved, page loaded anew, same place, same numbers | an old save breaks the start: number in it, wrong = yard | 0 |
| 11 M | **Radio**: three signals, turn the antenna, lines | `signal.js` new, `inside.js`, `truck.js` 2043, `sound.js` | `signal`: silent within 6 degrees of the right line, two lines cross within 40 m | nobody understands it: try it on the owner first with one signal | 0.05 ms |
| 12 M | The mast: ladder, petrol, white lamp | `players.js`, `places.js` | `ladder` up, down, shot at, falling | a new movement always takes longer. Can be cut in two | +8 things |
| 13 M | An end for the forest, then snow, then city | `zones.js`, `wall.js` | `zones`: a bot starts in each and gets out of each | | |

Then a breaker goes through all of it, four players, one evening. After 6 the whole circle is closed: search, flare, gate. **If time runs out, that is the point to show it.** After every step one `frame` run with four players split up; the sum of 1 to 12 may cost at most 5 %.

## j. What changes in the old plan (parts 1 to 16)
| Falls away | In its place |
|---|---|
| The ship's bell: parts 4, 8, 10, step 4 in 12, question 1 in 14, row 4 in 16 | the flare. The ship keeps its place, its lamp and gets the flare |
| The crank, 60 litres or a password at the gate (part 10) | one key only: red light. The voice tells the rule, not a password |
| "Drive north" as the goal; the fixed row desert, forest, snow, city | "Get out alive", what we know, every zone a start and an end |
| A trip of 20 to 40 minutes (question 2); two fixed save points (garage, ship) | as long as you like; every bed you made safe saves |
| "Night 1 to 6" in the menu; "before dawn" (`yard.js` 19); "Reach the convoy" (`main.js` 391) | the same six steps, called **"How hard"**: real nights and dawns exist now |

**Stays:** the land, places and distances of part 4, driving out there, the walker and people who turn, the long jam, the trader, how it stays fast. Strange loads can come back later, they have nothing to do with the gate.

## k. Three questions for the owner
1. **A whole day in the game lasts about 36 minutes, and half of it is dark. Good?** We say yes.
2. **If only some of you get through the gate in time, may the dead come back in the next zone?** We say yes. Otherwise somebody watches for half an hour.
3. **If all of you die, you wake up where you slept last, with what you had then. Hard enough?** We say yes.

## l. Where we are not sure
- **The day may kill the fear.** It looks good on a still picture, nobody has played in it. That is why step 2 is one hour and can be thrown away without harm.
- **Four people and a silent antenna.** Everybody talks. The green light and the line on the strip have to be enough alone. The other three zones are narrow (74 m): 300 m away means there "along the road".
- **Three minutes** are worked out from distances (ship to wall 362 m: truck about 40 s, on foot 113 s without a fight), not played. **82 infected** are a feeling: twice of what stands there today, but with an end.
- Whether a save of 3 kB brings back everything (boxes, doors, wrecks that were moved): the biggest hidden job. If it takes too long: save only place, clock, map, bunches and kit, and boxes are full again.
