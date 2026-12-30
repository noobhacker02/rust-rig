# What we learned from Rust Rig, for the next game

30 Dec 2026. For the owner and for whoever builds the next game. "You" is the owner. The same text as a page to read is in the owner's own documents.

**In here:** the short version · day one · how we worked · what went wrong · looks · feel · fear and fun · sound and cut scenes · speed · testing · engine, free parts, licences · what you can take with you.

## The short version

Make one small piece really good before you make many pieces. Everything else we learned hangs on that.

| # | Lesson | What happened in Rust Rig |
| --- | --- | --- |
| 1 | One small piece, really good, before many pieces | After three days there were 16 guns and four zones. On day four you said it did not look, feel or scare well enough |
| 2 | Ask "what bugs you most?" early, with a list to pick from | One question on 29 Dec turned the plan round: looks, feel and fear before more guns |
| 3 | Sound belongs in from the first day | All 71 sounds are calculated. No recording, no music, no voice. It is the biggest gap in the game |
| 4 | Use recorded movement and free models early, when the licence allows selling | Movement by formula: feet slid 18 to 55 cm on every metre. Recorded walks: under 3 cm |
| 5 | Run it on the real computer in the first week | It lagged, because 97% of the time went into pixels. There is still no number from your graphics card |
| 6 | Nobody checks their own work | Fresh eyes found 8 of 58 "done" wishes only half done, and faults that stopped the game while every test was green |
| 7 | Measure what arrives on the screen, not what the code wants | The picture should have widened by 7 degrees at speed. It widened by 0.4, for days, and nobody noticed |
| 8 | Fear needs quiet | An enemy was close 60 to 96% of the time, so nothing was scary. With planned quiet, scares in ten minutes went from 6 to 11 |
| 9 | Write everything down where the next helper finds it | Work stopped at every usage limit and went on from the same spot after it |
| 10 | Explain first, then build the expensive thing | We planned a ship's bell for the gate. You asked what it was for, and out came your red flare, before a line was built |

Numbers here were measured in Rust Rig. Lines marked **advice** are what we would do next time and have not tried yet.

## Day one of the next game

Seven answers before anybody writes code. Most of them came late in Rust Rig, and that is why so much was built twice.

| Decide first | What it cost to decide it late |
| --- | --- |
| **The one feeling.** Scared? Fast? Laughing with friends? | On day four the plan had to be turned round |
| **The computer it runs on, and the controls** | Built for a weak machine first, because it lagged. Then you said "PC with a graphics card", and light and detail were done again |
| **Road, areas or open world** | The world was one road. Opening all of it at once meant changing 211 places in 23 files and 37 tests, so it now goes one zone at a time |
| **Day and night, or only one of them** | Everything had only been seen in the dark. When the sun came up, enemies appeared in the middle of the picture and light shone through roofs |
| **Free ready-made parts: yes or no** | For three days everything was made by code. After your yes, hands and walking were made again, and got far better |
| **Alone, one screen, or online** | Four players on one screen means four pictures. Every lamp and every effect costs four times |
| **How long an evening lasts, and saving** | Saving is still not there. The longer it waits, the more things have to be saved |

### The order to build in (advice)

1. One room, one enemy, one gun, one lamp. Real sound from the start.
2. You play it for five minutes and say what bugs you. Repeat until you smile.
3. It runs at 60 pictures a second on your own computer.
4. Hands, movement, light and sound reach their final quality in this one room.
5. The rhythm of fear: quiet, a sign, the attack, relief.
6. One whole evening from start to end, short, with saving and one cut scene.
7. Only now more places, more guns, more enemies. One at a time, each as good as the first room.

Step 7 is where Rust Rig began. That is the main thing to do differently.

## How we worked

The loop is the best thing to carry over: plan, attack the plan, build, try to break it. Whoever built something never checks it.

![The loop: plan, attack the plan, build, try to break it, repair, every test, the link, the owner plays it](pictures/lessons-loop.png)

*The loop every job goes through: 8 steps, 3 of them checks (blue)*

The cheapest check is the first one. On paper the critic worked out that our new gearbox would change gear 16 times in ten seconds on a hill. It was put right before a line was built.

### Five roles

| Role | Job | Best thing it found |
| --- | --- | --- |
| **Critic** | Attacks the plan before anything is built | New recorded walks would have been seen 2 to 9% of the time, because waiting infected stood still. So now they wander about |
| **Builder** | Builds in a copy of its own and keeps notes | |
| **Breaker** | Built nothing, wins by finding a real fault | 26 of 30 walks through the east of the desert ended on a table mountain with no way down |
| **Player** | Looks at pictures and gives marks from 0 to 10 | Hands got 3, the truck 8. So the hands came next |
| **Owner's eye** | Compares the game with everything you asked for | 50 of 58 "done" wishes were done, 8 only half |

### The files that remember

A helper forgets everything when it ends. These files are why nobody started from zero.

| File | What stands in it |
| --- | --- |
| `GOAL.md` | The game in one sentence, and the numbers that tell us we are there |
| `WISHES.md` | Everything you said, in your words, with the state of each wish |
| `DECISION_LOG.md` | Each decision: the choice, what else was possible, why, when to look again |
| `HANDOFF.md` | Where we are and what is next. Everybody reads it first |
| `MISTAKES.md` | What went wrong and what stops it now. The second time it gets a script, not a sentence |
| `IMPROVEMENTS.md` | A number before and after for everything that got better |
| `team/notes/` | What each helper knows, written while it works |

### Helpers and the usage limit

- Two helpers at once work well, three at most. Five at once used 42% of a five-hour limit in twelve minutes.
- A five-hour window holds about 50 minutes of three helpers. One full window costs about 12% of the week.
- One helper gets one small job, its own copy, and a fixed hour to hand in after 35 to 40 minutes.
- Keep 20% of the window for putting things together, testing and the link.
- At 90% everything stops: helpers closed, all pushed, `HANDOFF.md` up to date.

## What went wrong, and the rule from it

Most mistakes were one of five kinds, and each kind came back until a script stopped it. All 40 stand in [MISTAKES.md](https://github.com/noobhacker02/rust-rig/blob/main/games/rust-rig/MISTAKES.md). These are the ones the next game will meet again.

### Believed instead of looked at

| What happened | Rule |
| --- | --- |
| Half of all raiders between 26 and 42 m stood like statues. "That comes from the test", we said first | A strange picture is settled when the cause was seen, not guessed |
| A red test was put down as "probably their machine". The game really did stay silent for good when a headset dropped out | "Probably the machine" is a guess. Look at what the game does when it happens |
| The headlights were meant to die at the first fright. Five places in the code asked for it, nothing ever did it | Every effect is measured where it arrives: the strength of the lamp, the finished picture |

### Two things with one name

| What happened | Rule |
| --- | --- |
| The wider view at speed was cancelled by another line using the same name. A few hours after we wrote that down, it happened again | A sentence stops nobody. A small script lists every name that is already taken |
| A forgotten import stopped every picture of the game | A second script finds names nobody has made. Two seconds, first test of every run |

### Tests that lied

| What happened | Rule |
| --- | --- |
| A test had an exception to get it green. Behind it was a real fault | An exception needs a reason beside it and somebody else's yes |
| A test was green because it had switched off everything it should have measured | A new test must be red on the old game first |
| A test was red by luck four times in a day | Try 80 times, then set limits so far out that luck crosses them less than once in a thousand runs |
| The game showed green while one test was never on the list | A script compares the folder with the list |

### The game grew, old code did not know

| What happened | Rule |
| --- | --- |
| 200 m from the road somebody shouted "raiders behind the crates". The code only knew metres of road | When the world grows, look for everything that knew it was small |
| The first sunrise showed enemies popping up in plain sight | When light changes, go through everything that hid in the dark |
| A friend finished the wheel first, the other one kept working, and the game stopped for everybody | In co-op ask of every job: what if somebody else did it meanwhile? |

### Something went out too early

| What happened | Rule |
| --- | --- |
| Saving, testing and sending ran in one go. Twice something red went out, once your link got a file two hours old | One script does it in order and stops at the first thing that is wrong. Nobody sends by hand |
| The end of the open desert was one line of code that threw people onto a mountain. No test knew | A breaker walks every new border, thirty times, from every side |

## What made it look better

Three things changed the look: light, recorded movement and real hands. All three came on day three or four. Next time they belong in the first room.

![City and headlights, before and now](pictures/lessons-light.jpg)

*Light, before and now. Above the city from the cab, below in front of the headlights.*

| What | Before | After | How |
| --- | --- | --- | --- |
| **City at night from the cab**, lit against unlit | 1.1 times brighter, so everything was one brown soup | 2.7 times | Less light everywhere, more from the lamps. Fog dark and cold |
| **A raider 25 m ahead** in the headlights, brightness from 0 to 255 | 40 | 66 | Whatever stands gets the full beam from 23 m on |
| **An infected in the torch**, against the forest behind | 3.9 times brighter | 5.2 times | The torch is three times as strong with a soft edge |
| **Your own hands** | Nearly black clay | A glove with seams, knuckles and folds | A free artist's hand put on our bones, the surface painted by the graphics card at the start |
| **Fingers on a gun** | Up to 9.6 mm inside the metal | 1.9 to 4.1 mm | The hand is closed round the gun by calculation, for each gun |
| **Infected walking**, sliding feet per metre | 18 to 55 cm | 0.3 to 2.5 cm | Recorded walks, 39 KB for all of them |
| **Two infected side by side**, how much they differ | 1.2 cm | 11 cm | 8 walks, 2 runs, 4 ways to stand |

![Own hands, old and new](pictures/lessons-hands.jpg)

*Your own hands, old and new. On the pistol, on the wrench, held up.*

![Five infected, before and now](pictures/lessons-infected.jpg)

*The same five infected. Before by formula, now with recorded walks.*

The new light costs at most 8% more time per picture, old against new on the same machine.

### Rules that came out of it

- **Night means black corners beside a small light.** Making everything a bit brighter kills the fear, and making everything black hides your work.
- **Never paint anything nearly black.** The old gloves were so dark that no detail could show on them.
- **Eyes need time.** Out of a bright house into the dark takes 2.4 seconds, into the light 0.35. That alone makes a lamp feel strong.
- **What is on screen most gets the most work.** Hands, wheel and guns are always there. A house in the distance is not.
- **Real measurements beat a good eye.** The cars stopped looking like clay when their length, wheels and roof came from real ones.
- **Things need a place where they are fixed.** Straps lie on the shoulder, a scarf hangs between them, nothing floats.
- **Judge in pairs.** Same place, same luck, old beside new, at the size the player sees. Alone, every picture looks fine.
- **Look at it by day, at night, from the cab, on foot and with four players.** Every one of these hid a fault from the others.

### Next time (advice)

1. Pick three pictures you love on day one. One screen of our game has to stand beside them before we build a second place.
2. Take free scanned surfaces and models first, then give them our own dirt, colour and light.
3. Every person and every monster moves with recorded movement from the first day.

## What made it feel better

Feeling is small numbers in the right place: 3 cm of head movement, a quarter of a second without pull, a mark that lights up. These are the ones to start the next game with.

### Driving

| What | Before | After |
| --- | --- | --- |
| 0 to 50 km/h | 6.2 s | **4.3 s** |
| Rolling from 50 down to 25 | 17 s | **8 s** |
| A gear change | Nobody noticed it | A quarter of a second without pull, then a push |
| The driver's head when braking in a car | Fixed to the car, 0 cm | **3.3 cm** |
| A kerb | Nothing | A jolt, a thud, things rattle in the back |
| The picture at 70 km/h | 0.4 degrees wider | **8.2 degrees** wider |
| Engine sound, idling to full | 3 dB apart | **14 to 17 dB** apart, a puff for every cylinder |

Top speed stayed at 74 km/h on purpose. Strong means how it starts and stops, and a high top speed only makes a dark road unfair.

### Guns and hits

| What | Before | After |
| --- | --- | --- |
| Your head at a shot | 0 cm | 1.3 cm with a pistol, 3.1 cm with a shotgun |
| Climb that stays until you pull it down | 0 | 1 degree for a shotgun shell, 5.6 after 20 rounds |
| How do I know I hit? | One thud for everything | A small mark: pale for a hit, yellow for the head, red for a kill |
| How far a hit pushes a body | 16 cm for every gun | 8 to 23 cm, by gun |
| A runner under fire | Frozen on the spot | Slowed down, still comes 4 m in 2 s |
| Warning before a runner strikes | None | **0.43 s**: it rears up and snarls |

- A strike nobody can see coming feels like cheating. Every attack needs a sign, and moving away in time has to work.
- Only hard hits stop an enemy. When every bullet freezes them, they are targets and not a danger.
- No short freeze of the picture on a hit when several people share one screen. It would stop everybody.
- Your own body shakes the aim, never the computer in secret. The player pulls the gun down by hand.

### Doing things by hand

You said "make the actions animated instead of a wait", and this became the best part of the game. The rules behind it:

1. An action is a row of small beats: put the wrench on, turn, take it off, next nut.
2. Progress shows on the thing itself. The nut comes out, the petrol rises in the glass, no bar fills up.
3. What is done stays done. Run away after five nuts of eight, and five are still loose when you come back.
4. Every beat has a sound and a small jolt.
5. Two people are faster, and you see why.
6. Each action needs a reason to look over your shoulder. That is where fear comes in.

## What made it scary, and fun

Fear is waiting, so quiet has to be built like a level. An enemy was after you 66% of the time, and that made none of them matter.

![How afraid one is over time: quiet, a sign, one kind of trouble, it lets go, quiet again](pictures/lessons-beat.png)

*The beat of the night: one clock for everybody who sends enemies*

| Old against new, middle of all four zones | 1 player | 4 players |
| --- | --- | --- |
| Somebody is after you | 66 → **59%** of the time | 89 → **72%** |
| Scares in ten minutes | 6 → **11** | 11 → **14** |
| Nothing at all, time to be afraid | 7 → **18%** | 7 → **13%** |

With four players a really long quiet still never comes. That is not solved.

### Rules for fear

1. **One clock for everybody who attacks.** Each kind had its own before. When they ran out together, 49 of 50 seconds had two kinds of trouble at once. Now it is none.
2. **One figure you know beats ten new ones.** The road worker stood at your gate and follows you all night. Shoot him, look away, and he is gone.
3. **What you only hear is worse than what you see badly.** We built a face looking over the gate, looked at it, and threw it away. Two bangs and then silence work better.
4. **They come when your hands are full,** or when you are far from your friends.
5. **In the quiet nobody attacks, they only turn their heads after you.**
6. **Nobody appears out of nothing.** By day they come from behind something or from more than 80 m away.
7. **Hiding is never quite safe.** Crouched in the dark for 40 seconds, you were found in 7 of 14 tries.
8. **Enemies come to an end.** Your rule: each place has its number, and a cleared place stays clear for a while. An endless stream is work, a number you can beat is a goal.
9. **You know the price before you start.** Fire the flare and everybody in the area comes, for three minutes. You chose the moment.
10. **The clock is a thing, not a number.** The red light hangs over the gate and sinks. When it touches the ground, the gate falls.

### Rules for fun on one couch

- Your bitten screen lies, your friend's screen tells the truth. So people look at each other's pictures and shout.
- Everybody needs a job at the same time: drive, shoot, hold the door, repair, read the map.
- Carrying something heavy and fragile together is funny by itself.
- Joining in the middle has to work with one button.
- Text has to be readable from a couch 3 m away. In other games small text is the loudest complaint in split screen.

### What other games learned the hard way

These come from what players and makers wrote, read through a search engine, so use them as a start and not as proof.

| Lesson | Game |
| --- | --- |
| Night changes the rule, not only the colour. You know when it comes, and you can say no | Dying Light |
| "I just cleared this, I turn round, and they stand behind me" is the most hated thing | Five zombie games |
| A tower that switches on forty icons is the second most hated. Show the land, not the places | Open world games |
| Three minutes of holding out, and the same flare works again if it fails | The Division |
| After a peak, 30 to 45 seconds of rest | Left 4 Dead |
| The first camp is exciting, by the fifth you tick boxes | Mad Max |

## Sound and cut scenes: what we left too late

Sound is half of the fear, and in Rust Rig it is the weakest part. All 71 sounds are made by calculation. There is no recording, no music, no voice, and a wall between you and a noise changes nothing.

Cut scenes are the same story. There is one film of five pictures before the start, and nothing after it.

### Why it stayed behind

The helpers who build this cannot hear. They can measure how loud and how long a sound is, not whether it gives you goosebumps. So nobody ever said "this sounds bad", and the work went to things that show up in pictures.

**The rule from it:** you are the ears. Ten sounds at a time, you say yes or no, from week one.

### How it should sound

| Moment | Rust Rig today | The next game from the start |
| --- | --- | --- |
| A step behind a door | As clear as beside you | Dull. You know that somebody is there, not where |
| You open that door | Nothing changes | Bright and near at once |
| A shot in a forest, a city, a house | The same echo | Long and soft, hard slaps, short and boxy |
| Nobody is there | Wind | Wind, and no music |
| Somebody is there and you do not know | Nothing | A very low tone you feel more than you hear |
| It is over | Nothing | The low tone lets go in three seconds and you breathe out |
| A scare | Its own sound | Its own sound, music off. **Music never tells you before** |

### What did work

- **Make the engine quieter.** It idles 5 dB lower now, so a step behind you stands out by 9 dB. Before, you could not hear it.
- **Silence is a sound.** Wind and rain hold their breath before a hunt.
- **A place breathes.** When the last one in it is dead, the low breathing stops. You know it is clear without any text.
- **Every hit says something else:** body, head and kill each have their own.

### Cut scenes (advice)

1. Build one small tool first: a list of moments with camera from, camera to, who moves, which sound. Then a scene is ten lines and not a day.
2. Use the real world of the game and not a video. It costs nothing to load, and your own coat is in it.
3. In the middle of play a scene lasts under ten seconds, and any button skips it.
4. Show it when the player has caused it: the gate opens, somebody dies, you leave somebody behind.
5. With four on one screen everybody sees one big picture. Afterwards nobody may stand worse than before.
6. Voices: a phone, a blanket over the head and three friends make a better radio than any text on the screen.

## Speed: what made it lag

Pixels were 97% of the time for a picture, not enemies, not physics, not our code. You said "it lags a lot" on 27 December, and nearly everything that helped was about drawing less.

| What helped | How |
| --- | --- |
| **A limit on pixels for each quality level** | 0.75, 1.5 or 3.8 million. A very sharp screen no longer draws four times as much |
| **Lamps that are off cost nothing** | Neither do lamps behind a wall |
| **Cheaper shadows** on Low and Medium | 4 samples in place of 16 |
| **The game watches itself** | It measures the time for each picture and changes the sharpness within a second |
| **Surfaces are built before the start** | 18 stutters in one trip became 3 small ones |
| **A small picture made bigger along its edges** | Low quality no longer looks blurry |
| **Many of the same thing in one go** | All nuts of all wheels are one drawing |

### What we would keep in mind from the start

- **Test on the real computer in week one.** The machine that builds has no graphics card, so it can only compare old with new. There is still no number from your PC.
- **A "show speed" switch in the settings from the first day,** so you can read the number to us.
- **Four people on one screen is the hard case.** The effects over the whole picture are paid once, but everything that is drawn is paid four times.
- **Work out big things in small pieces.** Drawing the map took one stop of 40 thousandths of a second. In pieces of 1.5 nobody notices.
- **Compare turn by turn.** Old, new, old, new, best of nine. One after the other, the machine is warm or busy and the numbers lie.
- **The rules for enemies are cheap.** One step of the whole game with four players takes 1.6 thousandths of a second. There is room for much smarter enemies.
- **Never add lamps or surfaces in the middle of a trip.** Each new one makes the graphics card build something, and the picture stops.

## Testing: how we know that it works

More than 60 test runs play the real game in a real browser, and all of them take 25 minutes. They are why the game never broke for long, although it changed about 45 times a day.

| Kind of test | What it does | Example |
| --- | --- | --- |
| **A bot plays** | Starts in the menu, puts the truck together, drives off | How many seconds until the first enemy? |
| **Numbers on a body** | Measures hands, feet and guns in centimetres | Is a finger inside the gun? |
| **Numbers on the picture** | Takes the finished picture and measures light | Can you see a raider 25 m ahead? |
| **Many tries with luck** | The same thing 30 to 80 times | Can anybody get past the wall at the gate? 60 tries, nobody |
| **Strips of pictures** | Eight pictures of one movement side by side | Does a hand jump? |
| **Small scripts in 2 seconds** | Names used twice, names nobody made, tests missing in the list | Runs first, every time |

### Rules for tests

1. A new test must be red on the old game. Otherwise it measures nothing.
2. It measures with the player's own eyes, not with the number in the code.
3. It plays with one and with four players.
4. Luck gets 80 tries before we choose a limit.
5. Red is red. First look at the reason, then decide who is wrong, the game or the test.
6. GitHub runs all of them again at every push, on another machine.
7. Only the exact file that was tested goes into your link. A script checks the fingerprint.

### What tests cannot tell

Tests never said that the hands look like clay, that nothing is scary, or that the sound is thin. Every one of those came from a person who looked, or from you.

So each big job ends with three pictures and one question to you. A minute of you playing is worth more than ten new tests.

## Engine, free parts and licences

The engine is the one decision you cannot change later, so decide it with one finished room and not with an opinion. We only know the browser from our own work. The other lines are general knowledge, not tried by us.

| | Good | Bad | Fits when |
| --- | --- | --- | --- |
| **Browser** (three.js, what Rust Rig uses) | A link and you play. Helpers can write, run and test all of it | Everything is made by hand: physics, light, tools. A shop wants a real program | It should be playable fast, on anything |
| **Godot** | Free, everything is text, so helpers can build and test it. Makes Windows and Android programs | Less shine than Unreal | You want to sell it, and helpers do most of the work |
| **Unreal** | The best light, people and worlds ready to use | Huge, and much of it is not text, so helpers can do far less alone | You sit in the editor yourself every day |
| **Unity** | A big shop for ready-made parts | The licence costs money from a certain income on | Somebody in the team already knows it |

**Advice:** for a more important game that should be sold, build the same first room in Godot and in the browser, a day each. Look at both side by side, then choose.

### Free parts that are really good

All of these were downloaded and opened, and we read the licence text wherever one lies inside. CC0 means: use it, change it, sell it, no name needed.

| For | What | Licence | Know before |
| --- | --- | --- | --- |
| **Movement** | [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app), 250 recorded or animated moves: walk, shoot, climb, repair, zombies, a fox for a dog | CC0 | Take only the folder `human/animations`. Other folders have other licences |
| **Movement** | Universal Animation Library 1 and 2 by Quaternius, 86 moves, same skeleton | CC0 | The rifle moves are in the paid version |
| **People** | Modular Character Outfits by Quaternius, real faces and cloth | CC0 | Only ranger and peasant are free |
| **World** | [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com): surfaces, tools, barrels, skies, rust, cracks | CC0 | Models over 20,000 triangles have to be thinned out |
| **Sounds** | 1,525 sounds from OpenGameArt: 22 real guns, infected, steps in snow and sand, storms, a winch | CC0 | Nobody has listened to them yet. Check the licence of each one you use. A heavy diesel truck is missing |
| **Hits and steps** | Kenney Impact Sounds, 130 files | CC0 | Five versions of each, so it never sounds the same twice |

### Do not use

| What | Why |
| --- | --- |
| LaFAN1 and Bandai Namco movements, and everything made from them | Not for selling |
| "Male City Zombie" on OpenGameArt | Says CC0, but has Mixamo movements inside |
| "gunshot-sounds" | Says CC0, the text inside says something else |
| Mixamo in a public repository | Fine in a finished game, but the raw files may not be passed on |

### Rules for things from outside

1. Read the licence text inside the pack. The label on the page is wrong now and then, we found two.
2. Write file, author, page and licence into `CREDITS.md` in the same minute.
3. Take the one thing you need. We took one hand and 13 moves, not the packs.
4. Give everything our own dirt, colour and light, or it looks like five games in one.
5. Never start a program or script that lies in a pack.
6. No names, figures or designs from other games.
7. Decide on day one if the code is public. Public means everybody can copy it. Private means GitHub counts the minutes, and one full test run took 116.

## What you can take with you

The way of working fits any game, and about half of the code fits another browser game. Everything lies in [the Rust Rig folder on GitHub](https://github.com/noobhacker02/rust-rig/tree/main/games/rust-rig).

### For any game, in any engine

| Take | What for |
| --- | --- |
| `HOW_WE_WORK.md`, `team/roles/`, `.claude/agents/` | The loop and the five roles, ready to use |
| `GOAL.md`, `WISHES.md`, `DECISION_LOG.md`, `HANDOFF.md`, `MISTAKES.md`, `IMPROVEMENTS.md` | Empty them and keep the headings |
| `tools/ship.sh` | Save, check and send in one go. Stops when something is wrong |
| `tools/safe.mjs` | Looks for things that do not belong in a clean game folder |
| `team/notes/resources.md` | The long list of free packs, with licences and sizes |
| `team/notes/open-refs.md` | How other games do day, night, maps, enemies and last runs, with sources |

### For another browser game

| Piece | File | What it does |
| --- | --- | --- |
| Recorded movement | `moves.js`, `tools/moves.mjs` | Puts recorded moves on any body, thin or huge |
| Real hands | `handskin.js`, `tools/hands.mjs`, `tools/grips.cjs` | A hand that closes round any tool |
| Work in beats | `steps.js` | Every job by hand, step by step, friends can go on with it |
| Rhythm of fear | `beat.js` | One clock for everybody who attacks |
| Enemies with an end | `bunch.js` | A number for each place, when they come back |
| Day and night | `clock.js`, `look.js` | Sun, moon, eyes that adapt, lamps that shine in the air |
| Map that opens | `chart.js` | Drawn by hand, only where you have been |
| Driving | `drive.js`, `motor.js` | Tyres on seven kinds of ground, an engine you hear working |
| Several players | `input.js`, `join.js`, `settings.js` | Controllers, joining in the middle, 24 settings |
| Test kit | `test/lib.cjs`, `test/all.sh` | Plays the game by itself |

### Your part

The best things in Rust Rig came from one sentence by you. Each of them did more than a list of ten new features. The spelling is tidied up here.

| You said | What came out |
| --- | --- |
| "Bro the hand like make it real" | Hands were a 3 of 10. Now they are real gloves on every gun |
| "Make me the actions animated instead of a wait" | Eight nuts, one by one, with your own hands |
| "Not fun or scary enough" | Quiet, a sign, trouble, relief |
| "Not unlimited, you can often clear places" | Every place has its own number of enemies |
| "You shoot a flare, then you have a few minutes to get in" | The gate with the red light |

![The gate under the red light](pictures/lessons-gate.jpg)

*The flare sentence as a picture. Left 60 m away, right with 34 seconds to go.*

So play early, and say what bugs you in one sentence.

### Texts to paste

**1. The first message of the new game**

```
We are making a new game: <one sentence>. It should feel <scary / fast / funny>.
First read games/rust-rig/LESSONS.md in the repo rust-rig, all of it.
Then ask me the seven questions of "Day one", with choices I can tap.
Build nothing yet. With my answers write GOAL.md and show me the plan for ONE room.
```

**2. The first room**

```
Build only this one room: one enemy, one tool, one lamp, real recorded sound.
Use the loop: plan, critic, build, breaker, repair, all tests, my link.
At the end: three pictures, ten sounds for me to judge, and the question "what bugs you most?"
```

**3. Before every big thing**

```
Before you build <thing>: five lines on what I will see, hear and do, and what it costs.
Wait for my yes. Then the loop.
```

**4. Honest marks, every few days**

```
Somebody who built nothing gives marks from 0 to 10 for looks, feel, sound, fear and fun, with pictures.
Show me the three worst. We fix those before anything new.
```

**5. Stop for today**

```
Stop. Save and push everything, close all helpers.
Write HANDOFF.md so that a stranger could go on from it.
```
