# What the owner wants (keep this up to date, every time)

What was decided from it is in `DECISIONS.md`. The owner's words are below the table. Newest first inside each part. If two lines disagree, the newer one wins.

## Where every wish stands (30 Dec, 17:45 UTC)

**Paused since 30 Dec, 18:05 UTC, on the owner's word. It goes on when they say so. The list to go on from: `TODO.md`.**

Gone through again on the owner's word of 30 Dec ("out of everything I have said, what's all done and what's all left"). Checked by somebody who built none of it on 29 Dec (`team/notes/owners-eye-2.md`); what came after that has its own breakers' reports.

### To do, in this order (the owner, 30 Dec: "fix these first, and then we look into that, plus whatever is left in the list, in depth, properly")

| # | Asked for | Where it stands | Next step |
|---|---|---|---|
| 1 | **The gate with the red flare. The map that opens. Fuse, siphoning, front of a car by hand** | Built and put together on 30 Dec, 18:12 UTC, on the branch, **not in the link yet**: no breaker has looked at it. What is open: `TODO.md` | Breaker, repairs, whole test run, `main`, link |
| 2 | **Check the whole game, in depth. Then plan the game together** | Asked for on 30 Dec. The last look at everything was on 29 Dec and left out a lot (`team/notes/player.md`, "SKIPPED") | Helpers play every zone from start to end, with one and with four. Every fault with a picture, worst first. Out of that a plan with the questions only the owner can decide |
| 3 | **Sound** (S2) | **The biggest gap.** All 71 sounds are made by calculation, no recording, no music, no voice, no echo of a place, walls do nothing. Plan: `PLAN_SOUND.md` | Critic, then build |
| 4 | **Cut scenes** | **One film in the whole game:** five pictures before the start, the voice on the radio is only written. No scene at a gate, at the start or end of a zone, when somebody dies, when you meet people | A list of the moments, plan, critic, build. Together with the sound: a scene without a voice is half a scene |
| 5 | **Rest, sleep, a trip that is saved** | Plan: `team/notes/plan-sleep.md` | Critic, then build |
| 6 | **All guns better, more guns, real aiming. Enemies and friends smarter** (G2, E1) | 16 guns, kick, hits you feel, raiders who run out of bullets and courage | Plan |
| 7 | **Radio signals, radio towers you climb** (O1) | Planned (`PLAN_OPEN_17.md`, steps 8, 11, 12) | Build |
| 8 | **Every zone wide and with an end of its own, decisions about people and cargo** (O1) | The desert is wide and gets its gate now. Forest, snow and city are still one road, the city ends at the bridge | One zone after the other |
| 9 | **Every action is a movement you see, not a wait** (A1) | 9 jobs are, 3 more are at work. About 17 to go | Petrol pump, searching, repairs, generator, people |
| 10 | **Raiders and friends move like recorded people** (M2) | The infected do already (M1) | Plan |
| 11 | **Clouds with depth, motion blur with a switch** | Nothing built | With the light |
| 12 | **Everything made again, better:** cars, houses, props, bolder houses, snow that builds up | Pieces of it | After the check: it says what is weakest |
| 13 | **A real app** (Windows first), Steam, selling | Nothing built | When the owner says so |

### What disappointed most on 29 Dec, worst first (found 21:37 UTC)

| # | What | State |
|---|---|---|
| 1 | Every action is still a wait | 9 of 29 jobs are done by hand, 3 more at work on 30 Dec (A1) |
| 2 | Guns and tools go 3 to 58 cm into a wall you stand at | **done** straight on. Turned or looking down, others still see up to 7 cm of a gun in it |
| 3 | A fingertip in the scope of the hunting rifle; the flamethrower fills the picture when aimed | **done** |
| 4 | The wrench covers the middle of the picture again (since the new hands) | **done**, bat and machete too |
| 5 | You never see your hand open the truck door | **done** |
| 6 | The motorway is 92 m long, six seconds | open |
| 7 | Bombs leave without an arm | **done** |
| 8 | Dead bodies lie in each other | done 30 Dec: they lie on each other, feet go over them (`heaps.js`) |
| 9 | The car you choose in the yard is finished: nothing to put together, one plough | **done 30 Dec**: a wheel off, petrol missing, four fronts to choose from (plough, spears, saws, cage), each does something else |
| 10 | No chase in the whole forest, the first one late | **done**: they wait in the dark between the trees. First chase after about 80 s. Open: raiders' cars cannot keep up in the forest |

### Half done

| Asked for | What is missing |
|---|---|
| It must not lag | Fast in our tests. No number yet from the owner's computer ("Test this computer" in the settings) |
| Keep it scarier | The road worker, quiet between fights, lights that go out are in. The owner has not said yet whether he scares or annoys |
| A style of its own, people and guns with real detail | Much better than on 27 Dec. Light, cars and houses are what holds it back now |
| Nothing goes through anything | Bodies, doors, wheels, hands are done and tested. Guns in walls: done straight on. Dead bodies: done 30 Dec. An arm 15 cm in a wall in the city (1j). The glowing one no longer bursts through walls: done 30 Dec |
| Settings for everything | A page for keys and buttons, a page for sound, how hard it is |
| Controllers | Nobody has tried a real one here. Buttons cannot be changed |
| Safe yard where you build your vehicle | Truck, pickup and four by four are put together by hand (30 Dec). Always the same yard ("at some random place") |
| Anything that looks like loot must be real | Done 30 Dec: no painted can in pickups, no painted goods on shelves, in windows and on tables. Suitcases in the traffic jam lie open and empty (not yet looked at in a picture) |
| Real cars like in films, big roads full of them | One motorway of 92 m. Only the van was made again |
| More fronts for cars, more places in the yard | Fronts done 30 Dec: plough, spears, saws, cage. More places in the yard: open |
| Learn from other games and open code | A list is still open in `REFERENCES.md` |
| A load to carry (church bell, dynamite, a pig, a huge infected asleep in a cage) | A proposal of ours, waits for the owner's word. Would fit "what you take along" |

### Done and tested

- **Playing together:** 1 to 4 on one screen, join at any time, controllers, easy aim, something to do for everybody
- **The start:** menu that fits every screen, settings for everything, film, safe yard where you build your vehicle, gate, goal
- **Truck and cars:** strong start, engine sound, real driving, damage, repairs, winch, doors that lock and break off, tanks and siphoning, changing trucks and engines, paint, raiders' cars to drive with their guns
- **Moving:** jump, slide, climb, kick, throw (your arm throws bombs too), doors you open with your hand, bat and wrench blows with weight, infected that move like real people
- **Things:** a bag for everybody, a real inventory, several guns you see on people's backs, handing over, storing in the truck, crafting
- **Enemies:** many infected, hunts with signs, runners, huge mutants, gangs, chases, roadblocks, lies only after a bite, antidotes
- **World:** desert, forest, snow, city, buildings, storms, rain, snow, fog, explosions, tyre smoke and skid marks

## How to work
- Write down every wish here, every time.
- Commit and push to GitHub after every step (`noobhacker02/rust-rig`, branch `main`). Nothing may exist only on the machine.
- Stop at **90%** of the usage limit ("run like this until our usage is like 90 percent and then once it resets we start again", owner, 29 Dec; before that 85%, 90%, 80%). The same number for the 5-hour and the weekly limit, whichever comes first: stop agents, close what was started, push everything.
- **Building goes on again since 29 Dec** (it was paused on 28 Dec).
- When the usage resets, start again by itself and keep building until 90%, over and over. Check the usage automatically if there is any way (a hook or similar).
- Always keep the list of what is left to do written down in `PLAN3.md`, and keep going down that list until 90%.
- Make a plan first. No weaker helpers for ordinary parts any more: all of them run on the strongest model we have (owner, 29 Dec).
- Test what is made, and show it when it is done. Reply short and plain.
- Keep building without being asked again, and update the game link when a version is done and tested.
- Web version first for testing, later a real app (Godot, .exe, Play Store). Keep parts portable.
- Deterministic game code. AI in the game only if really needed.

## Style
- NEW: realistic but cartoonish, a unique look with its own world, in the spirit of One Piece's world: bold chunky shapes, exaggerated proportions, strong silhouettes, rich colours, every place and thing with its own character. Original designs only, no names or characters from it.
- NEW: real geometry with separate modelled parts for each thing, not boxes with a texture.
- NEW: horror characters stay properly good and scary.
- NEW: raiders and cars like in Mad Max, looked at in depth and written down. It is in `RAIDERS_AND_CARS.md`. High detail models with shapes, lights, all of it.
- NEW: the guns so far are poor. They need many more parts, more shape and more detail.
- NEW: write down how Fallout's monsters look and use it. It is in `MONSTERS.md`.
- NEW: take reference from Mad Max, Dying Light, Phasmophobia, Fallout's monsters and mutants, and more like them, so it is really good. Learn what makes them work, then make our own designs (no copied names, models or characters).
- NEW: proper, realistic light. The flashlights and the headlights of the truck and cars look messy now: clean, believable beams, soft edges, real falloff, no blotchy patches.
- NEW: everyone sees less: players, monsters and raiders. Dark beyond the lamps.
- NEW: proper maps and places, things arranged sensibly, proper wording everywhere.
- Weather: sandstorm, rain, snow, fog, lightning, wind. Bad weather cuts how far players, monsters and raiders see.
- Big, good explosions. Fire, light, air, surfaces.
- Grounded people: no silly "flesh parts".

## Hallucinations
- NEW: only after you have been bitten. Not bitten: you always see normally.
- NEW: antidotes to find that cure it.
- The radiation meter only reacts to real monsters and hot spots.

## Physics and movement
- NEW: real physics and real driving physics.
- NEW: move like Dying Light: jump, slide, vault, climb, kick, throw things. Look at how its movement and physics feel.
- NEW: objects never overlap each other. They move when pushed, hit or thrown. Cars can be fixed.
- NEW: no overlapping: hands, arms and legs must not pass through things or each other.
- Ragdolls, body jerk, breakable objects, breakable truck (like RV There Yet?), winch.
- Animations for getting in and out, changing seats, being dragged out.

## Game
- NEW: haze and fog cut the view, and enemies see less in them too (monsters and raiders), not only the players.
- NEW: search Google and go through lots of code on GitHub for references that make the game better. Learn how they do it, note where it came from, and only use what the licence allows.
- NEW: realistic darkness, realistic rain and realistic snow. Better buildings too.
- NEW: you can drive the raiders' cars, and they have guns fitted that you can use. More guns in general.
- NEW: the road chase. Raiders and mutants run after the truck, from behind and out of the sides. You are mostly on the road, always moving, and they are always there.
  - You can crash into raiders and mutants and kill them, each with a proper hit effect (body thrown, jerk through the truck, dust, sound, damage).
  - Huge mutants stand in the road and stop the truck, so you have to steer round them.
  - When you slow down or stop, they catch up. Everyone feels the jerk. All of it deep and realistic.
- NEW: you hold either the scanner (radiation meter) or a gun, never both at once. One button switches between them. Carry several guns and switch between them too. Better guns.
- 1 to 4 people on one split screen, controllers, easy aim. PC first.
- Road trip: desert, dense forest, snow, cities. Petrol pumps, buildings, garages.
- Scary monsters, jump scares that scare and need a button to escape, several kinds.
- Raiders and mutants: roadblocks and checkpoints, chases, they try to raid you. Take, ride and loot their cars.
- Loot, guns, more guns, petrol transfer, health, crafting, keeping things, upgrades at garages, repairs and tyres. Lots to interact with.
- Clear, simple wording in the game.
- Vibe: Mad Max, Dying Light, Phasmophobia, friend slop, Machine Party. Fun first, maybe sell later.
- Did not like: boring minigames, copies of other games.
- 26 Dec, again: keep going until 80% usage, then push everything.
- 26 Dec: after the usage reset keep going until 80% again, then push. Same after every reset.

## From playing it, 26 Dec (real PC, first pictures)
- Glowing rings with red and blue dots in front of every light (headlights, flashlight): "wtf is this, fix it". "All lights are that."
- The driver's arms on the steering wheel are crossed in an X, lumpy like meat, torn off at the elbow: "wtf is this".
- The lighting is messed up, hard to see: the flashlight barely lights the road, dark blotches on the sand.
- Slid, then sat in the truck looking at the inside of a head with goggles: "I slide, now I'm out of character, wtf, fix this".
- Use better materials: asked to look at https://www.fab.com/category/material (check each licence, the game may be sold later).
- Keep going after the reset until 80%, and keep testing: "I see so many issues bro, so many". Test by looking at the game the way a player sees it, not only by checking for errors.
- 26 Dec: "keep going after the reset and fix everything bro okay".

## 26 Dec evening, new list
- The words: menus and the text inside the game need work (clear, simple, nice to read).
- Controllers: throwing things, dropping them and picking them up must work well on a controller.
- Places: loose things must stay where you leave them.
- Really store things in the truck: put a can of petrol in it, see it there, take it out again. Remove fake ones: anything that looks like a can or loot must be real.
- Siphoning petrol needs jugs with enough room in them. No empty jug, no petrol.
- Better graphics, "100x better". Better AI too.
- The driving must feel nice.
- Add aiming down the guns.
- Keep fixing. Stop at 85% usage, start again when it resets (now 80%, see the top).
- "Upgrade car, more guns, and make truck change you can sometimes, like starter truck as well": upgrade the cars too (not only the truck), more kinds of guns, and more than one truck: choose the starter truck, and change to another one found on the road.
- The truck ("van"): change the engine if you find another one, add stripes on the front or back, and more customising that is actually useful, not only looks. "Write it all down so you keep making it."

## 27 Dec, the new direction: make every part proper. Order: mechanics, then visuals, then AI
"If you actually think about it we gotta make everything proper." Not a rushed game: perfect parts of a nice game, one at a time, and keep doing it.
- **Menu**: "the menu looks so sad, improve it, make it nice, and add settings for everything".
- **The start**: you begin standing outside, at some random place, where nothing happens even if you wait for hours. You pick everything up yourself: choose and put together your truck, car or pickup, add things and parts to it, then the guns, and your clothes and gear are there as well.
- **The gate**: then you pass a kind of checkpoint. That starts the game, and you see the goal on the screen.
- **Doors**: whenever you get in or out, the door opens and closes. It can break off if you do that, or open it, while driving. You must be able to lock the door, otherwise raiders will open it.
- **Physics** must be proper everywhere.
- **Cutscene**: make one that plays before the game's name shows, then we go on with our "road trip of hell".
- **Assets** need a lot of improvement: all the cars and all the things made so far get made again. The owner will drop in assets soon. Study them, understand how they are built, make our own things with what was learned, and use that to improve everything we already have.
- "For now focus on stuff and write all of this down."
- **Check every picture**: "recheck and confirm every photo, ask yourself: is this even good, real, or physically possible? If not, fix it, all the time, so you are in a make and fix loop."

## 27 Dec, later: more bodies, real car shapes, bigger roads
"More body types add as well and make the body of the car realistic shape and other stuff okay all of it and doors and front spiky stuff and [doors] stuff and guns and fuel, how big, and bigger roads, and take reference from big roads and zombie movies and stuff bro and series okay. And keep doing bro okay."
- **More body types**: more kinds of cars and trucks to find, drive and choose.
- **Realistic car bodies**: the shape of every car must look like a real car (bonnet, wings, doors, roof, windows in the right proportions), then the wasteland parts on top.
- **Doors** on all of them, working.
- **Front parts**: spikes, ploughs, ram bars, cages on the nose, more kinds, chosen and fitted.
- **Guns** on the vehicles.
- **Fuel**: every vehicle has its own tank size, small car small tank, big truck big tank, and you can see how much it holds.
- **Bigger roads**: wide roads like real highways, several lanes, full of left-behind cars, like in zombie films and series. Take reference from those (The Walking Dead highway, The Last of Us, Mad Max, Zombieland, 28 Days Later).
- Keep going.
- "Also can I check and preview what has been done as of now bro?" -> keep the game link up to date after each good step and send pictures.

## 27 Dec: lag (goes before everything else)
"bro we gotta optemize the game it lagsso mucg brooo"
- **The game lags a lot for the owner. Speed comes first**, before new cars and parts. Asked what they play on (PC or phone) and how many players.

## 27 Dec, midday
"keep going after the reset until 80 bro heck we have it how did you fuck it up brop?"
- Limit is 80% again.
- Something looked broken to the owner; what exactly was not said. Asked. Until then: hunt for what a player would call broken.
- "how did you miss the usage ... it reset and you didn't even know you were gonna use the wrong limit, make sure the stuff you make is actually proper okay" -> restart ONE minute after the reset, always with the limit written at the top of this file. **Whatever goes in the link must be proper: look at it as a player first.**
- "so fix that bro" (the blurry picture and the menu running off small screens)
- "wait for one second, I'm thinking I'm gonna use Codex and combine it with your usage to make stuff even better, what do you think?" -> paused. If Codex joins: its own branch, separate jobs, no two on the same files, we check and merge.

## 27 Dec, afternoon: two AIs
"We gotta think about how we can combine both ... we gotta make sure we are both communicating via GitHub, automatically, both are running in cloud environments, so we gotta plan and make stuff"
- **Codex and Claude build the game together, through GitHub, as automatically as possible.** The plan is `TEAM.md`.
- "Bro give codex some stuff so it starts working and you both can take on" -> jobs for Codex are in `TEAM.md`, always at least three open ones.
- "Think it out in depth and then plan what we gotta do, and seeing the game's direction how we can improve everything even more" -> a deep plan, written down here and told to the owner in short.
- "wtf do I tell codex?" -> the owner wants one short message to paste, nothing more.
- "Add in the repo how and what we follow, what my decisions are and what stuff I have asked for. Make a review, build, then review again, and use a multi-agent setup to make it better. Add that in your how-to and also GitHub" -> `HOW_WE_WORK.md`, `DECISIONS.md`, the table at the top of this file, roles for helpers in `team/roles/`. Every job goes through plan, review, build, review.
- "Write down what you are gonna do first and then start building that, so whenever ChatGPT starts it can just pick up. It shouldn't halt your progress in any manner" -> the table at the top of `team/claude.md` (what Claude does now, in which files, what comes next, what is free for Codex) and "Nobody waits" in `TEAM.md`.
- Codex got access to the repository as a collaborator, but says it still cannot push: its GitHub app has to be installed on the account that owns the repository, for this repository only (told the owner how, 27 Dec).
- "Constantly take screenshots and keep constantly updating. Before you end, give me an update and the changes" -> pictures all the time, `CHANGES.md` with pictures, and a short update with pictures before every stop.
- "Do it yourself": move the game to a new repository `rust-rig` on the other account (the one Codex is connected to). GitHub does not let Claude create it, the owner has the form. Done on 27 Dec: everything is there with its history, we work only there, the old one is a backup.
- "Stop pushing to a" -> nothing goes to `NoahSayed/a` any more, only to `noobhacker02/rust-rig`.
- "Keep going after the reset until 80, keep it active once it refreshed, and this chat is the main thing" -> the work goes on in the same chat after every reset, one minute after it, until 80%. Every stop ends with the same kind of update there: link, what is new with a picture, tests, what is next.
- "Make animation for everything, pick up and fixing and grabbing and zombie running and everything more fluid, all of it in depth" -> own big step, comes next (1k): one thing flows into the other, no jumps. Hands really reach for what they pick up, repairs show the work, grabs have a start and an end, the infected run with weight, and the same for everything else that moves.

## 28 Dec: more depth, and three lists to work by

> "Also look at how we hold guns bro, our hand passes through them like wtf, is this physics or door physics, so bad, fix all of that in the next run as well" (28 Dec)

**First job of the next run.** Hands close around the gun and never go through it, for every gun, in your own view and seen from outside. And nothing moves like a door on a hinge: arms, guns, and the doors themselves. Where it stands: `PLAN3.md` 4e, 0a.

> "yes put both in and keep going after the reset bro" (28 Dec, about Codex's bite fix and its new sounds)

Both are in `main` since 28 Dec. This yes was for these two; later work of Codex is asked again.

> "And character clarify and no overlapping of stuff and actually like clear it doesn't look like actually good bro we gotta improve all of it man" (28 Dec, later)

Goes first. What it means for the work: characters you can read at a glance (who, which side, where the hands and the head are), nothing on a body cutting through something else (straps, scarf, pouches, pack, gun, hands), clean surfaces instead of noise. Players, raiders and infected. Where it stands: see `PLAN3.md` 4e, 0b.
"Bro proper the like character, give em more like depth bro" ... "All of it write it down bro and do it"
- **Characters with more depth.** Everybody: the four players, raiders, the infected. Read as: they look too flat, give them layers, folds, thickness, light and shadow on them. (If the owner also means who they are, their stories: ask when they look at it.)

**How to build a gun so that it does not look like a toy** (the list the owner sent, every gun has to pass every line):

| | |
|---|---|
| Proportions | The shape has to be right first |
| Separate parts | Every piece on its own |
| Rounded edges | So that they catch the light |
| Screws and seams | Show how it is built |
| Real materials | Steel, rubber, cloth, brass |
| Shine | Metal shines, rubber does not |
| Worn edges | Somebody carried this thing |
| Engraving | Give it a name |
| Moving parts | It opens |

**Ten things that make a driving game look good** (second list) and where we stand:

| | |
|---|---|
| Mesh detail, round wheel arches | There. Goes on with every car |
| Texture on the asphalt | There |
| Instancing for the forest | There |
| Clouds with real depth that catch the moonlight | **To do.** Ours are flat |
| Real paint gloss | There |
| Glowing tail lights | There |
| Light that gets weaker with distance | There |
| Tyres that turn rubber into smoke | **To do** |
| Two skid marks behind the car | **To do** |
| Steering wheel linked to the front wheels | There, check it by eye |
| Motion blur on the road | **To do**, with a switch in the settings, never so strong that you cannot see what comes |

**Ten free projects for the Godot engine** (third list, five are named in it): Jolt Physics, Terrain3D, Effekseer, Voxel Tools, Recast Navigation. The other five are only described: textures, character animation, faster 3D models, procedural terrain, building an engine of your own.
- They are made for Godot, our game runs in the browser without it. So first: look at each one, write down what it can do that we cannot, what its licence allows and what we take over as an idea. Changing the engine is the owner's decision, not ours.

"And actions look like door, please fix it, like using a bat"
- **Actions move like a door on a hinge**: the swing of the bat above all. They must look like a body doing it: wind up, the weight goes forward, wrists last, the hit stops the bat, follow through. First the bat, then every other hit and action checked the same way.

"Please add more guns and bag, and inventory management nicely, and multiple handling guns, and make AI more realistic, but go one by one" (28 Dec, while the hands were being built). PLAN3 4f, in this order:
- **One by one**: a step is finished, looked at and tested before the next one starts
- **A bag** you wear and really see, with room that runs out
- **Inventory** that is nice to use: see what you carry, move it, drop it, give it to a friend, put it in the truck. With a controller, in split screen
- **Several guns** on you at once, and swapping them properly: the one you do not hold hangs on your back or sits at your hip
- **More guns**
- **AI that behaves more like real people and real animals**: raiders and infected

"And keep it open world so we have more choice and explore more, and then reach point, what do you say about it" (28 Dec; the end of the sentence was typed fast, read as: explore freely and then reach the next point). PLAN3 4g:
- **Open world**: not one road with walls beside it. More ways to go, places to find, your own choice in what order
- There is still a point to reach
- The owner asks what we think of it. Our answer: yes, with the long road as the backbone. Every region becomes wide land with side roads, tracks and places off the road; you choose what you visit, and the next checkpoint is the goal. How big, and whether you can drive back, is for the owner to say

## 29 Dec: not good enough yet, so everything in depth

> "See the way we develop stuff from other repo of how we build and make stuff"

> "You need to run like this until our usage is like 90 percent and then once it resets we start again, can you do it, and proper, and fix it in depth"

> "I feel whatever we have made isn't good enough, we gotta spawn multiple agents and make stuff actually better, and check online repos and how, what resources, and what we already have, so we can in depth fix everything"

- **Work the way the owner's own repositories do it.** Read as: `Dev-Skill` (the loop: spec, research, build, gate, verify, report) and `Agentic-dev-alpha` (every improvement with its number, a catalogue of mistakes, a handoff). What we take over is in `HOW_WE_WORK.md` under "The owner's way".
- **What is there is not good enough.** Not a list of small repairs: go through every part, say honestly how good it is next to a real game, and make it better in depth.
- **Several agents** at the same time.
- **Look outside first:** other people's code on GitHub, free resources (models, movements, sounds, surfaces), each with its licence.
- **Look at what we have** before making something new.
- **Run until 90%, start again after every reset.**

> "And don't constrain the model, [the strong one] is good okay, but keep the same [way] of making stuff"

- All helpers run on the strong model. The way of working stays: plan, review, build, review.

**Four questions, answered by the owner on 29 Dec (they picked from a list):**

| Asked | Answer | What it means for us |
|---|---|---|
| May ready-made free movements, sounds and models go into the game? | **Everything, models too** | Yes, when the licence allows selling the game. Reworked to our style, named in `assets/CREDITS.md`. This is new: until now everything was made by code |
| What bugs you the most when you play? | **How it looks. How it feels. Not fun or scary enough** | These three come first. "It lags" was on the list and was not picked |
| What do you play it on? | **PC or laptop with a graphics card** | The picture may cost more than before. It still has to run on weaker machines on a lower level |
| Where does the work go? | **Straight into `main`** | Every finished and tested step, like before |

> "As we will run out of credits like crazy, we can't run agents which don't remember, okay, we need to make sure it's actually remembered even after limits are hit and started from there, not from the start"

- **Nobody starts from zero.** `HANDOFF.md` says where we are, `team/notes/` holds what each helper knows, both are saved on GitHub while the work goes on.

> "And write down each decision we make, in depth, and what our goal is"

- **The goal** is in `GOAL.md`. **Every decision with its reasons** is in `DECISION_LOG.md`.

> "Keep it scarier bro, and make an artifact and of course the code we can run, make sure it's actually good" (29 Dec, 09:35 UTC)

- **Keep it scarier.** The answer to our question: you crouch in the dark, and infected who drag themselves about now find you at 4 m in about half the tries (before: never). That stays. When there is a choice between safe and scary, take scary, as long as it is fair (something is seen or heard first).
  - **Done 29 Dec, in `main` (S1):** quiet between the fights, a road worker who follows you the whole way and always comes back (six ways to show himself, also for people who sit in the truck), somebody at the gate of the safe yard after about half a minute, headlights that really go out. Reasons: D16 to D19 in `DECISION_LOG.md`, numbers: `IMPROVEMENTS.md`.
  - **Not yet:** music and sound that follow the danger (S2); somebody who only moves while nobody looks.
- **An artifact:** the game as a page that opens from a link, so nobody has to download anything. It is the game link from now on, and gets every finished round.
- **The code we can run:** `index.html` is the whole game in one file for a double click; the README says how to build it from the source.
- **Make sure it is actually good:** every test on exactly the file that goes out, and somebody looks at it before the owner does.

> "Okay bro keep going and update my link when done" (29 Dec, 17:03 UTC, after a picture with the light, the truck and the new hands at the wheel)

- Goes on as planned: the truck into `main` and into the game link as soon as every test is green, then the hands, then the light.

> "Bro the hand, like, make it real" (29 Dec, 17:03 UTC)

- **The hands have to look real.** Said after the first picture of the new ones (small and dark, at the wheel). So the hands (H1) go before everything else that is about looks. What it means for the work: judged from close up and in bright light, not only in the dark; skin, nails, knuckles, glove, wrist and sleeve like on a photo; the fingers really hold what they hold. The owner gets a close picture, before and after, and says whether it is real enough.

> "The map, make it open world with decisions" (29 Dec, 17:04 UTC)

- **Open world, said for the second time** (first on 28 Dec, see above and `PLAN3.md` 4g). So it moves up: it is the next big job after the hands and the light. New is **"with decisions"**: not only more ways to go, also choices that change something. How big, whether you can drive back, and which kind of decisions: asked on 29 Dec, the answer goes here and into `DECISIONS.md`.

> "Make the actions you do actually animated instead of a wait, for all actions, fix it bro" (29 Dec, 17:05 UTC; typed fast, this is how we read it)

- **No action may be a wait any more.** Today you hold a button, a ring fills up, and often little or nothing moves. From now on you SEE yourself do it: the hands take the thing, do the work step by step, and how far it is shows on the thing itself (nuts come off one after the other, petrol runs and the can gets lighter, the bandage winds round the arm). All actions, in your own view and for the others who watch. Said before on 27 Dec ("make animation for everything"), done then for a part (1k), so first a list of every action: how long, what moves, what is only a wait.

> "And add animations for everything and use, and add all stuff, improve all guns, more guns, more freedom, more realism of ain" (29 Dec, 17:06 UTC; the last word can be "AI" or "aim": asked)

- **Animations for everything you use**: the same wish as the one above, said twice in two minutes, so it is a big one.
- **Improve all guns**: how they look, handle and sound, one after the other, not only new ones.
- **More guns**: each with its own job.
- **More freedom**: goes with the open world: go where you want, do what you want, in any order.
- **More realism of AI or aim**: see the answer below.

**Four questions about it, answered by the owner on 29 Dec, 17:06 UTC (they picked from a list):**

| Asked | Answer | What it means for us |
|---|---|---|
| Which kind of open world? | **4 big open areas** | Desert, forest, snow and city each become wide land to roam: side roads, camps, places to find, driving back inside the area. A gate leads to the next one. One area at a time, so that it can be played early. Not one giant map, and not only a road with more branches |
| Which decisions should really change something? | **People you meet. What you take along** | Help, trade, rob or leave people; they remember it and come back as friends or enemies. Little room in the truck: fuel, guns or a wounded friend. Not picked: which way you go, how the story ends (both may still happen, they do not come first) |
| "Realism of ain": AI or aim? | **Both** | Enemies and friends act smarter, and guns aim and handle like real ones |
| What first, after the truck and the hands? | **Actions animated** | Then the open world, then better and more guns |

> "Yes bro finish the hands now and then restart, like, next is 1 am so start then, and then next whenever it refreshes after that, like 5-6 hours later, and keep working and fixing stuff okay. And check all stuff I wanted and what's done and what do we need to do, okay, all do it" (29 Dec, 18:05 UTC)

- **The hands are finished now**, past the stop at 90% (we asked, the owner said yes, for this one job).
- **Start again at 1 am on the owner's clock (21:00 UTC), and after every refresh after that.** Two starts are always armed, so that one that fails does not break the chain. Times for the owner always on their clock.
- **Every wish was gone through:** the table at the top of this file is new. All of it gets done, in that order.

> "As long as you like. During nights you get more zombies and in the morning more raiders. You can rest and sleep like in Dying Light. Take reference of the AI and how the environment is from Dying Light, in depth, go research with agents next time okay. And we can choose, like, a map for each zone. And your goal is: you might start from some zone, but there's an end in all zones, or it can be used as a start. Where we need to go we don't know, and we need to figure that out with a map which opens as we explore, and also radio signals along the way. You have a radio, or a radio tower, you climb them like in Mad Max and then see what's up, so you find a proper direction, and you have a compass over your head" (30 Dec, 05:35 UTC, asked how long a trip through all four areas should take; typed fast, this is how we read it)

- **As long as you like.** No fixed length. So resting, sleeping and going on another day belong to it.
- **Night: more infected. Morning: more raiders.** Day and night go round, and each has its own danger.
- **Rest and sleep**, like in Dying Light: safe places.
- **Look at Dying Light in depth**, how its enemies behave and how its world works, with helpers, at the next start. We learn how it works; no names, characters or designs of others go in (the rule for everything).
- **Every zone can be the start, and every zone has an end.** Each zone has its own map, and you can choose. (How exactly you choose is open: ask with a picture when it is planned.)
- **You do not know where to go.** You find out: a map that opens where you have been, radio signals on the way, radio towers you climb (like in Mad Max) to look around and find the direction, and a compass at the top of the picture.

> "Okay sure, or we can have flares. But this goes way off the game's logic: which gates are we opening? I don't know bro, tell me first, then I say yes or no" (30 Dec, 05:35 UTC, about the ship's bell on the truck)

- **The bell is NOT a yes.** Explained to the owner the same minute: which gate, why something loud. Nothing of it is built before the yes. Their own idea: flares.

| Asked on 30 Dec | Answer | What it means for us |
|---|---|---|
| How is the light on your screen? | **Too bright** (the choice said: not scary enough, make the night darker) | The night gets darker, first thing at the next start |
| How does putting on the wheel feel? | Haven't tried it yet | The other jobs keep that speed for now |

> "Yes, that's a good way. But let's say you shoot the flare, then you have a few minutes to get in. If you don't, then you're dead. And where the flare is, it's always covered with infected. And there are not unlimited numbers of AI people: in certain areas a certain bunch, like how it is in Dying Light, so you can often clear places as well. Not like unlimited, but yes, they respawn if you leave or go too far, gotcha?" (30 Dec, about 05:45 UTC, about flares in place of the bell; typed fast, this is how we read it)

- **Yes to flares, no bell.** You shoot one at the gate, they open, and **you have a few minutes to get in. Who is not in by then is dead.**
- **Where the flare is, there are always many infected.** We read it as: the place where you find it is full of them (told to the owner like that, they can put it right).
- **Not unlimited enemies.** Every area has its own bunch, infected or raiders. Kill them all and the place is clear. They come back when you leave or go too far away. Like in Dying Light.

> "And push to git and fix all errors bro. What do you mean, it has errors?" (30 Dec, 05:36 UTC, about one red run on GitHub)

- **Done the same hour:** the game now gets its sound back when a headset or speaker drops out (MISTAKES 28). Errors are fixed, never explained away.

> "Write all my decisions down bro, make sure you have everything okay, and keep working on it" (30 Dec, 05:45 UTC)

- **Checked against everything the owner typed since 29 Dec.** Three were missing in `DECISIONS.md` and are in it now: every zone has its own map, helpers remember across limits, fix all errors.

> "1 yes flares, and 2 it's random, but for now let me select it okay" (30 Dec, 05:50 UTC)

- **The zone you start in is random. For now the owner picks it in the menu.**
- **Done the same day:** all four zones are open in the menu, and "Random" (D36).

### Where the wishes of 30 Dec stand (30 Dec, 09:27 UTC; everything "built" is in `main` and in the link)

| The owner said | State |
|---|---|
| The light is too bright | **built**: night half as bright |
| At night more zombies, in the morning more raiders | **built**, first version (D35). By day they sleep in dark rooms: step 9 of `PLAN_OPEN_17.md` |
| Day and night as in Dying Light | **built**: sun, evening, night, in all four zones |
| A compass over the head | **built** |
| The start is random, for now let me select it | **built** |
| Research with helpers: Dying Light, Mad Max | **done**: `team/notes/open-refs.md` |
| Not unlimited enemies, a certain bunch in each area, they come back when you go far away | **built 30 Dec** (step 3 and 4, `src/bunch.js`): a cleared place stays clear while anybody is within 300 m. After 4 minutes away they come back one by one, the rest when a new night falls |
| Flare, then a few minutes to get in, else dead; where the flare is it is always full of them | at work since 30 Dec, 17:02 UTC (step 5 and 6) |
| A map that opens as you explore, a map for each zone | at work since 30 Dec, 17:02 UTC (step 7) |
| Radio towers you climb, radio signals | planned (step 8, 11, 12) |
| Rest and sleep | planned (step 10) |
| Every zone has an end | planned (step 13) |
| As long as you like | comes with sleep and saving (step 10) |

## 30 Dec 2026, 14:55 UTC: is everything saved, and is it safe?
- "Have you pushed all code to GitHub?" Yes, checked live: `main` 00e3fde, nothing left over here
- "Is the repo actually safe and no issues in it? Check for bad stuff in our code in depth." Done, `team/notes/safety.md`: no malware, no keys, the game talks to nobody. Every new job keeps it that way

## 30 Dec 2026, 17:38 UTC: what is done, what is left, and what comes next
> "Okay, out of everything I have said, what's all done and what's all left? I feel cut scenes and sounds are a major part which is left, right? And in-depth checks and analysis of the entire thing. Plus I gotta plan the game as well. And I feel, and I know, there are a lot of issues. But okay, you know what, you fix these first, and then we look into that, plus whatever is left in the list, in depth, okay, properly."

- **Cut scenes and sounds are a major part that is missing.** True, looked up in the code the same minute: one film, no recorded sound, no music, no voice.
- **Check and analyse the entire game, in depth.** Everything, not only what was built last.
- **The owner wants to plan the game.** So the check ends with a plan and the questions only they can answer, short and with pictures, not with a finished list of our own.
- **They know of many faults.** Asked to send them just as they notice them, one word or a photo of the screen is enough.
- **Order:** first finish what is being built (gate, map, hands), then the check, then the list above.

## 30 Dec 2026, 18:05 UTC: a pause, and what we learned for the next game

> "Stop for a while, save all stuff and push code to GitHub as well, we gotta restart later when I tell you. Remember whatever we need to do in a document or something"

> "Whatever we have learnt through developing this and what worked, make a doc for it, I wanna use it for a next game which is more important. Like all of in depth"

> "Post it to GitHub, and what's the link, show me so I can use it, exactly which file, and images as well, push all of it once done"

- **Paused.** Nothing starts by itself any more. It goes on when the owner says so (D41).
- **What is left to do:** `TODO.md`, one list, in the owner's order.
- **What we learned:** `LESSONS.md` with its pictures (`pictures/lessons-*`), and the same text as a page to read. Written so that a new game can begin with it.
