# Rust Rig: the plan

Read `WISHES.md` first, then this. Codex's jobs (C1 to C9) are written out in `TEAM.md`, `CODE.md` says what is in which file, `DONE.md` holds everything finished.
Go on from the first open box with your own name. Stop at the usage limit that is written in `WISHES.md`.

## What this game is
Up to four friends on one screen turn a wreck into a war truck and drive it through one long night to the last convoy. Five ideas carry the game. They are Claude's proposal of 27 Dec, made from what the owner asked for. The owner was told in short and can drop or change each one.

1. **The truck is one of the crew.** You build it, hide in it, hang on to it and repair it while it burns. It is your health bar, your store and your weapon.
2. **Your screen can lie, your friends' screens cannot.** Bitten people see things that are not there. On one TV, looking at your friend's screen is not cheating, it is how you stay alive. (Dead Space 3 did this online, one player saw what the other did not. On a couch it is much stronger.)
3. **Every trip has a load.** The convoy only takes people who bring something. You pick it in the yard, and each load is trouble in its own way. (R.E.P.O. is funny because friends carry heavy, fragile things together. PEAK works because everybody knows the one goal.)
4. **Nobody just sits there.** Driver, lookout, gunner, mechanic: every seat has something to do every minute.
5. **No trip is like the last one, and each one leaves a story.** Forks in the road, things that happen, pictures at the end.

## What we saw when we played it on 27 Dec, honestly
Good: the truck, the cab, the headlights on the road, the forest, the city streets, the guns, the snow.

Not good enough:
- It lagged for the owner, and there is still no number from a real machine
- Friends fill a third of the picture in the cab, and their heads and necks look like clay
- The yard is an empty car park. The tool in your hand covers a third of the picture
- Desert raiders look like lifeguards (white cross on red)
- Everything has the same amount of grain, so a quarter of a screen is hard to read. The moon is an egg. The ammo number lies on top of the gun. You cannot tell which friend is which
- The road is 2 km: two minutes at 60 km/h without stops. And it is the same road every time
- Nobody has ever listened to the sounds

## How we make things
Plan, review, build, review: `HOW_WE_WORK.md`. Every round ends with a better link and one clear question to the owner.

## Round 1: the first ten minutes make friends scream and laugh (now)
Menu, film, yard, gate, motorway, first stop, first fight, first scare. Mechanics first, as the owner said. Codex works on the enemies at the same time.
The order was changed on 27 Dec after a review by three helpers: too much polish, too little that is funny or scary. Checked in the code: with two people in front nobody ever sees a lie, and you are only bitten when you lose a grab.

Claude
- [x] 1a. Menu fits seven sizes from a phone to a big TV (`test/menu.cjs`), a phone says that it needs a controller or a keyboard and can watch the film. The sharp picture for slow machines is in
- [x] 1b. **The screen that lies:** a bitten person in front has a picture of their own until they are cured, the friend beside them sees the truth. The first grab of a trip always bites, the first lie is one that nobody can miss (`test/cablies.cjs` counts the pixels on both screens)
- [x] 1c. **"Test this computer"** in the settings (`src/bench.js`, `test/bench.cjs`): two pictures side by side in the city at s 1200, milliseconds for one picture, at most 12.5. Still open: the numbers of a real computer, the owner's and a friend's
- [x] 1d. **Join at any time**: on the road, on foot, in a car, in the yard, from the pause screen (`src/join.js`, `test/join.cjs`)
- [x] 1e. (done 27 Dec: `test/first.cjs`) **A real run as proof:** from the menu through film, yard and gate to the petrol station with one and with four pretend controllers. Red when somebody gets stuck or it takes too long
- [x] 1f. (done 27 Dec: `src/photos.js`, `test/photos.cjs`) **Photos of the best moments** (a scare, a crash, somebody left behind), hung up on the end screen with a line each. Taken from the picture that was drawn anyway, read back only at the end
- [x] 1g. People push loose things and doors. Cars can be locked like the truck (today a raider opens them at the first pull). Hands, arms and legs never pass through things: a test that measures it. Done 27 Dec (`test/doors.cjs`, `test/limbs.cjs`). Open: dead bodies and ragdolls still go through each other a little
- [x] 1k. **Everything moves fluidly** (the owner, 27 Dec evening: picking up, fixing, grabbing, infected running, everything, in depth). Comes before 1h. In this order, each with a before and after strip of pictures:
  1. (done, `test/jumps.cjs`) A test that measures jumps: how far a hand, foot, head or hip moves from one picture to the next against what is possible, for every change of state
  2. (done, `flow` in `body.js`) One blend for all bodies: whoever changes what they do flows from the old posture into the new one, nothing snaps
  3. (done for the ones on two legs) Infected running: weight, push off, arms that lag behind, leaning into bends, stumbling, starting and stopping, each kind their own
  4. (done, `hands.js`, `test/hands.cjs`; handing over in `players.js`, `test/give.cjs`) Hands: reach for the thing, close, lift it with weight, put it down, hand it over. In your own view and seen by friends
  5. (done) Fixing: tools in the hand, every kind of repair its own movement, both hands at the spot
  6. (done) Grabs: a lunge before, a struggle that answers to the button, a push off or a bite at the end
  7. (done: reloading, changing guns, getting in and out, bed, getting up, raiders at the window, watcher, handing things to each other, being hit, stumbling, the dog with `test/dog.cjs`) The rest: reloading and changing guns, getting in and out, climbing, being hit, getting up, raiders, dog, doors
- [x] 1h. (`inside.js`, `back.js`, `test/friends.cjs`) **Everybody has something to do:** the front passenger can repair from inside, the dead come back at every stop, not only after up to 745 m of road
- [x] 1i (done 27 Dec; what is left of the fine dots on tar is noise of the soft shadows). Calmer picture: less grain on ground, wood and walls, round moon, ammo number off the gun, a colour for each player. The scarf stays visible in the cab (today it is hidden with the rucksack and the neck is bare)
- [ ] 1j. Small things: a caller's arm goes 15 cm into walls in the city (`limbs.cjs 2 3 38`), a runner's hand jumps 51 cm at the grab once in about eight runs (`jumps.cjs 2 2 34`), (done 28 Dec: the car in the first film picture that seemed to float, the lantern that was a flat box, climbs that fail: `under.js`, `test/climb.cjs`). Bug hunt by eye through climbing, carrying, throwing, garage menu, end screen, being dragged and healed
  - [x] Step under the truck is solid, the number on the door can be read, no plank in front of the menu on phones, the radiation meter never lies

Codex: C1 warm-up, C4 sounds (fear on a couch is sound), C2 raiders as a team, C3 infected with senses

- [x] 1l. What the player found on 28 Dec, worst first (each one is ticked off here):
  - [x] a second fuel can hangs in the air when you carry something else
  - [x] (hands, knees and boots go over the edge, `test/acts.cjs`) in a climb or vault friends see you float: no hand on the edge
  - [x] sliding happens 20 cm above the road
  - [x] helping somebody up without touching them, and just after it the gun lies across the face
  - [x] (bandage, first aid box, tin and spoon, syringe) healing yourself cannot be seen, no hand, no bandage
  - [x] with the wrench in the hand a huge sleeve stands beside every menu
  - [x] standing raiders: the picture came from the test itself, but behind it was a real fault: between 26 and 42 m half of all raiders were never moved, statues without guns. Fixed, test `raiders.cjs`
  - [x] snow lies inside the guard house, under a roof (looked at again: only in a picture taken with nobody near, with a player inside there is none)
  - [x] (now a grocer, clothes, televisions or a cafe) broken shop windows in the city open onto a black wall
  - [x] the mirror at the petrol station shows another room
  - [x] (breaker) knocked out of a seat beside a house you landed inside its wall, on the bridge over the railing
  - [x] (breaker) healing went on while grabbed or knocked over, and in seats nobody could see it
  - [x] the road map cannot be read with four players
- [x] 1m. What the player found on the second walk (28 Dec, 01:20 UTC):
  - [x] with four players the big lamp of the yard went out whenever the others were in the workshop or the gun shop (`test/lamps.cjs`: before, dark in 37 of 116 pictures, now in none)
  - [x] getting up looked like a plank: now a hand on the ground, one knee, then up, in 1.15 s
  - [x] no syringe to be seen; the bandage went round too fast for the hand
  - [x] the engine and the battery went in through a closed bonnet: it opens, and they go in from above
  - [x] can and engine were carried on stretched arms (friends see them low now, you see them in front of you)
  - [x] one could look through a loose wheel, and it was put on with the brake side out
  - [x] the start of a slide was sitting in the air
  - [x] the mast of the hoist stood on nothing; the gun stayed in the hand while climbing; the roof lamp lit the roof more than the floor; no board said where wheels, petrol and doors are
  - [x] (found by `jumps.cjs`) infected who play dead stood upright for a moment; the test had an exception that hid it, the exception is gone
  - [x] a bright patch on the workshop wall without a lamp (two lamps on arms)
  - [x] two dark knobs beside the hinge of the cab door (hinge pins, now with straps)
  - [x] broken window glass was a few clean triangles (now a jagged rim in the frame); food was eaten through the scarf (it comes down)
  - [x] KEEP OUT hung inside the gate
  - [x] the rear hand of a raider with a rifle seems to be in front of his face (looked at: it is on the grip, close to the cheek, as it should be)
  - [x] the line of missing parts crossed the middle with four players (shorter, and on a dark plate that belongs to everybody)
  - [x] healing in a raider's car cannot be seen
  - [x] (seen in those pictures) the gun of a raider's car hung in the air beside a buggy; its post now finds metal to stand on in all ten kinds of car
  - [x] the wheel fills the whole view while it is fitted
  - [x] (breaker, my own mistake of 01:50) hunters had no body, 1 of 10 arrived: now 17 of 20 (`test/hunts.cjs`)
  - [x] (breaker) a can went into the ground when crouching; the free arm was stuck at the face; what somebody carried who left the game hung in the air; getting up was saved for later in a seat
  - [x] (breaker) knocked out of the truck into a pocket between truck and wall (400 falls in the city, everybody could walk away)
  - [x] (breaker) the view jumped 38 cm when knocked over again halfway up
  - [x] looked at: engine repair with the bonnet open and with none, on two trucks. It shuts by itself 0.7 s after the work, so nobody drives with it open. Raiders' cars have no such job

## Round 2: no trip is like the last one
Claude
- [ ] 2a. **One load** (waits for the owner's word, it is a proposal). First only the church bell: every jolt rings it and calls them, somebody in the back can hold the clapper instead of a gun. A lost load costs pay, never the trip. Second the pig. Dynamite is out: "drive gently" punishes ramming, and ramming is the fun
- [x] 2b. **Same road, other things on it** (28 Dec, after a review that turned the plan round: loot and infected matter more than cars). `src/deal.js`: every new trip draws a road number (`G.road`, 1 to 999), "Try again" keeps it, the same number is the same road, 0 is the road as it was built (menu, film, computer test, tests).
  - Loot changes places within its stretch (as many cans as before in every area). A good part of the waiting infected stand somewhere else, bodies lie beside other cars, the ones that belong to a place stay
  - One headline for most areas, said on the radio: empty or full roadblock, no storm, a big one in the forest, roofers, a quiet forest, an early blizzard, a pack in the snow, street lamps out, two big ones or glowing ones in the avenue
  - The sandstorm and the blizzard start somewhere else, the last two rigs you can take change places
  - 16 single dead cars stand elsewhere when there is a good place. The truck always gets through (`way`: a path that shifts at most 0.4 m a metre). Left alone: yard, station, motorway jam, crash scenes, gate, city
  - Not done: loose things from a bigger set, the number on the screen (the owner did not ask for it), trader and crate do not follow the number
- [x] 2c. (28 Dec, `src/gates.js`, `gateway` in `places.js`, `test/gates.cjs`) **Two gates side by side** on the old motorway, s 16 to 111. A wall of sheet metal stands on the barrier, so whoever drives in stays on that side. A board over each gate says who waits there and what you get, the radio says it as well, the road number decides the sides. **Reviewed 28 Dec by the breaker:** eight faults, all fixed (crates were ghosts, the wall could be climbed, hunters vanished at its end, storm nights hid the boards, friends met nobody); the test covers them now.
  - RAIDERS, PETROL: crates across the lane that break when you ram them, two to four raiders, three full cans on pallets under a lamp
  - INFECTED, GUNS: five asleep beside the lane. Slower than 6 m/s they sleep on, horn, shots and crashes wake them. Two or three guns and ammo at the end
  - Only the side somebody is in is awake. Nothing else comes meanwhile: no hunt, no chase, and the raiders of the roadblock follow later
  - The review changed the plan: the sandstorm hid the boards (it ends at s -160 now, or starts behind the motorway), poison does nothing in the cab, there are only 7 runner bodies
  - Found on the way: on the right half of the motorway the lane for raider cars led through the parked cars (they got stuck there); the trader could stand on the motorway; the trader's stall and raiders of other gangs were made in the middle of a drive, up to 0.16 s each
  - The first scare (somebody on the road, lamps flicker) comes behind the petrol station now
  - Later: POISON and FIRE, the bitten see the boards swapped (each player's own picture), the back street of the city (x 24 to 35, s 1175 to 1290) against the avenue
- [x] 2d. (done 28 Dec, `test/weight.cjs`) The rest of the physics: buses and lorries give a little when rammed, bodies under wheels, things slide off a bonnet or out of an open back. Flame pipes for your own car
- [x] 2e. (done 28 Dec, after the review: signpost where everybody looks first, no tool outlines, no glow round bulbs, real lamps moved) The yard is a workshop at night: roof, tool wall, painted signs, things in the hand held low. Only four lamps burn at once, so the glow is painted
  Plan, 28 Dec. Seen in pictures: a wrench over half of the first picture, a floor like the pavement of a shopping street, the workshop dark, strings of white dots, nothing says where guns, clothes and parts are.
  1. Hand: the wrench and other hand tools are carried low (head of the tool below the middle of the picture, right third), up only for a blow
  2. Floor: big cast slabs with joints every 6 m, cracks, oil, tyre marks, a drain. Painted bays with the numbers 1, 2, 3 and yellow edges, painted arrows with words: GUNS, CLOTHES, PARTS, GATE
  3. A steel roof on posts over the three bays: trusses, corrugated sheets with two missing, hanging lamps with shades and a painted pool of light below each. No walls, so nobody gets stuck and the stars stay
  4. Workshop front: open roller door with warm light inside, a tool wall with painted outlines, a workbench with a vice, a tyre rack, a welding set. Guns, clothes and parts each get a board over them with its word, readable from the start (15 to 20 m)
  5. Strings of bulbs: warm, bigger with distance, a painted glow around each
  6. Measured: drawing calls and time per frame in the yard before and after, not more than 5% slower. Same start places, same spots for every item, `first.cjs` stays green

Codex: C5 things that happen on the road, C6 the boredom meter, C7 gang boss with a big gun

## Round 3: longer and stranger
Claude
- [ ] 3a. One wide motorway stretch before the yard's gate, built while loading, if the road is still too short after 2b. No moving of the whole world inside a tunnel: too much would have to move with it
- [x] 3b. More and bigger lies: a second moon, lamps behind you in the mirror, a door that is not there. Built 28 Dec in `src/visions.js` and `mirror.js`, `test/lies.cjs` proves that only the bitten one sees them; reviewed the same day by a second pair of eyes, nine faults found and fixed (door on the river bed or in a car, moon behind houses, too often the same, cargo gone after "Try again", plates across the van's doorway)

Codex: C8 the deck of lies

## Round 4: everything made again, better
- [ ] 4a. Study the owner's assets, write down in `ASSETS.md` how they are built and what each licence allows (X9). Read on in open code and on the web how others do it (the owner's wish), the open list is in `REFERENCES.md`
- [ ] 4e. (the owner, 28 Dec, goes first) **More depth**, all three lists are in `WISHES.md` under 28 Dec:
  0. Actions that move like a door on a hinge: wind-up, weight, wrists, the hit is felt, follow through. In your own view and seen by the others. **Done 28 Dec: bat, wrench, machete (`blow.js`, `test/blow.cjs`), the kick.** Still to check the same way: push, throw, what raiders and the infected do when they hit
  0a. (28 Dec) **Hands that really hold the gun. Done 28 Dec for all guns, the wheel, bat, wrench, machete and scanner (`fingers.js`, `grips.js`, `tools/grips.cjs`, `test/grip.cjs`).** **Doors of houses and throwing done 28 Dec too** (hand on the handle, a step to it, the arm swings before a thing flies). Left: hits by raiders and infected, no arm through a door, and the own-hand detail. The plan was:
     - Pictures first: every gun, both hands, own view and from outside, standing, aiming, shooting, reloading, running, swapping. Write down which hand goes through what
     - Measure it: a test that counts how deep fingers, palm and forearm sit inside the gun, for every gun and every one of those moments. It must be red on today's build, then green
     - Fix: each gun gets its own grip points (where the palm lies, how far each finger closes, trigger finger along the guard), fingers stop at the surface, wrist and elbow follow. The same for bat, wrench, machete, scanner, torch and things you carry
     - Door motion: push, throw, reload, swap, what raiders and infected do when they hit, and the real doors (weight, a bit of swing, a stop at the end, no arm through the door)
     - Then the own-hand detail of the guns (seams, steps, screws), because the same places are touched
  0b. (28 Dec, right after 0a) **Clear characters, nothing overlapping.** Look at every body from four sides, standing, aiming, walking and crouching. List what cuts through what, measure it with a test (`test/clothes.cjs`), fix it. Hands that read as hands. Less noise on cloth, clear light and dark between jacket, trousers, straps and skin. **First round done 28 Dec for the four players and the cloth of the raiders.** Left: raiders (tyre and rags on the shoulder, chest kit over the jacket, white goggles are too bright in the lamps), infected from close up, everybody crouching, sitting, walking; hair under the wide hat still reads as a second hat; the satchel stands off the hip; a test that measures what cuts through what
  0c. Walls, the rest: in `monsters.js` the two bites at `nd < 1.7` and `nd < 1.4` and the burst in `popLantern` do not ask `los` first. Runner, stray and brute were tried against a player behind a wall and are fine. Put the player in `test/wall.cjs` too. Also: a page in the settings to listen to the sounds (`S.list` is ready)
  1. Characters: players, raiders, infected. Layers of clothing with thickness, folds with shadow in them, straps that press in, faces with real hollows. Before and after pictures of each. **Players done 28 Dec (`layers.js`, `test/clothes.cjs`)**; **raiders done 28 Dec (`scav()`)**. The infected were looked at again and stay as they are since this morning. Left: hands of players and raiders are still blobs in a photo, faces under the lamps
  2. Guns: every gun against the nine lines (proportions, parts, round edges, screws, materials, shine, wear, a name engraved, it opens). What fails is made again. **Done 28 Dec for the material (nr 6 and 7: `GMAT` in `guns.js`, only guns).** Left: the big smooth blocks you see in your own hand (pistol from behind, shotgun, rifle cover) need seams, small steps and screws there
  3. Driving: skid marks (were there), smoke from the tyres (**done 28 Dec, `tyreSmoke`**), clouds with depth, motion blur with a switch
  4. The five named Godot projects and what can be found of the others: read, write down in `REFERENCES.md` what we can learn, with licences
- [ ] 4f. (the owner, 28 Dec, right after 4e 0a) **Bag, inventory, several guns, more guns, better AI. One by one**, each through the whole loop. **The plan for 2 to 4 is in `PLAN_BAG.md`, reviewed by the critic.** Done 28 Dec: guns and tools seen on the body (`racks.js`):
  1. Look first at what is there: what a player can carry today, how guns are swapped, what the truck holds, how the trader and the work bench use it
  2. The bag: worn on the back, seen by the others, a few places in it. Bigger bags can be found
  3. The inventory page: per player in their own part of the screen, controller first, the game goes on meanwhile (no pause in co-op). Move, use, drop, give, put in the truck
  4. Several guns: one in the hands, one on the back, one at the hip. Swapping shows the hand putting one away and taking the other
  5. (first two done 28 Dec: nailer and drum rifle, `PLAN_GUNS.md`) More guns: each has its own job, no copies of what we have. Fitted to the hands with `tools/grips.cjs`, checked with `test/grip.cjs`
  6. AI: raiders look for cover, talk to each other, flank, run out of ammunition, help or leave each other, give up. Infected hear, smell and search. Write the list first, then one behaviour at a time, each with a test. **The list is `PLAN_AI.md`** (28 Dec, written after reading the code, reviewed by the critic; steps 1 and 2 are done, 3 is half done)
- [ ] 4g. (the owner, 28 Dec) **Open world**, after 4f unless the owner wants it earlier. Plan first, with the critic, because it touches nearly everything (ground, collision, spawning, raiders on the road, split screen speed, tests that count in metres of road):
  - Look at what is there: how far from the road can you go today, on foot and with the truck, in each region, and what stops you
  - One region first (the desert): side roads and tracks, a second way to the checkpoint, five places off the road worth finding, a map that fills in where you have been
  - Measure the speed with four players before and after. Then the forest, the snow, the city
- [ ] 4b. Make ours again with what we learned: truck, cars, guns, props, houses, people, one at a time, before and after pictures (X10)
  - People: head, hair, ears, neck, face, hands, sleeves, clothes for each gang (no white cross on red). Cars: (28 Dec) the van has a measured body now, buggy and tanker were looked at and stay as they are
- [ ] 4c. Real recorded sounds where the licence allows it
- [ ] 4d. (28 Dec: the way into the city, a broken railway bridge with a train, `railway` in `places.js`) (28 Dec: desert plants, rocks, bones and tumbleweed, `desert.js`, `test/desert.cjs`) Left over from before: far trees, snow that builds up, houses with bolder shapes, more places for the yard, a car as main ride with lamps and looks in the yard, more bumper looks, one lighting pass over the whole trip, speed with four players in the city

## Round 5: for friends
- [ ] 5a. A Windows app you start with a double click, made from the same code because that is quickest. Comes earlier if 1b shows that the browser is the brake. The owner also named Godot and the Play Store for later: ask before a big step like that
- [ ] 5b. Friends who live elsewhere: Steam's Remote Play Together sends a split-screen game over the internet, only the host needs it. So no online code
- [ ] 5c. Steam page, trailer from the photos of 1f, price. Only when the owner says so

## Rules for every session
0. Take pictures all the time. Before a session or a long piece of work ends: a short update for the owner with pictures, and the same in `CHANGES.md`.
1. Check usage before each step: `list_events` on this session with kinds `rate_limit_event`; read `unifiedWindows.five_hour.utilization` and `seven_day.utilization`. At the limit push and end.
2. Commit and push after every step to `main` of `noobhacker02/rust-rig`. Look for `codex/*` branches and pull requests between steps.
3. `index.html` is the playable build and always the same as the live link. Rebuild it only when the tests are green and the pictures are good.
4. Every box goes through the loop in `HOW_WE_WORK.md`. A box is only ticked after the review of the build.

## Style in one paragraph
A made-up world with its own character: chunky, exaggerated, hand-built shapes with real parts and thickness, strong outlines, bold colours against dark nights, worn materials with believable light on them. Think of a stylised adventure film, not a photo and not a flat cartoon. Everyday things are oversized and a bit crooked: fat tyres, bulging bonnets, leaning houses, huge signs, trees with thick twisted trunks. The infected break the style on purpose: thin, wrong, wet, quiet and truly frightening. Original designs only.
