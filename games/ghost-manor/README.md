# Ghost Manor (working title)

Hide and seek in a spooky mansion. **Hiders are invisible, hunters are robots with guns.** First as a test that runs in the browser on a laptop, then the same thing in Roblox. Its own name, its own look: nothing is copied from the video that gave the idea.

## What the owner decided (30 Dec 2026)
| Decision | |
|---|---|
| Place | A spooky mansion, a small one for the test |
| Order | First the physics and how it feels, on the laptop. Then lights and more. Then straight over to Roblox |
| First things | The hunters' guns, the shots, how light gives you away, footsteps |
| Rounds | Both: quick rounds and full rounds, with their own number of players |
| Cameras | Hider in third person, hunter through their own eyes |
| Family friendly | No blood. Whoever is hit jerks and falls over |
| Rust Rig | Paused. This weekend is for this game |

Wanted later, not in the first test: paint grenade, switches that turn lights off, more rooms, real players over the net (that comes with Roblox).

## Plan of the first test
**What one can do:** walk through the mansion as a hider or as a hunter, alone against bots.
1. **Everything in Roblox units.** 1 unit = 1 stud, gravity 196.2, speeds like `WalkSpeed`. The house is a list of plain blocks (`src/mapdata.js`), so the same list can become Parts.
2. **Things that move give you away.** Chairs, vases, books, plates and doors are real bodies. Walk into them and they move and make a noise. A vase breaks.
3. **Footsteps.** Creep: silent. Walk: quiet. Sprint: loud. Wood is louder than a rug. You hear where it comes from, a wall in between makes it dull.
4. **Light.** A hider cannot be seen but throws a shadow. Few lamps, so that shadows on walls are large.
5. **Guns.** Shotgun and revolver: kick, flash, tracer, holes, empty shells, things fly when hit.
6. **Hit.** Turns green for a moment. The last hit: a jerk, then a limp body that flies, then a puff of confetti. The hider comes back as a robot hunter.
7. **Rounds.** Quick: 4 players (1 hunter), 2 minutes. Full: 8 players (2 hunters), 4 minutes. Pull every lever and the hiders left get a rifle. Time up before that: hunters win. In the finale: hiders win when all hunters are down or time is up, hunters when no hider is left.
8. **Bots** only know what a player could know: noise, moving things, shadows, a shimmer when somebody runs close by.
9. **Numbers to turn** (speed, push, shot force, jerk...) in a panel, and a button that copies them as `GameConfig.luau`.

**How we prove it:** `test/play.cjs` in a real browser (see below), and pictures that are looked at (`test/look.cjs`).

## Changed after somebody else had read the plan
| What the critic said | What we did |
|---|---|
| Spraying shots wins | Few shots, slow loud reload. A hider goes down after two hits, never one |
| One hider camps, friends do the work | Any 3 of 5 levers. Who stands still for 15 s giggles |
| Turncoats snowball | Back after 6 s, with the revolver only |
| Finale not defined | 60 s, nobody new comes back (only who was hit just before it). A first hunter takes two rifle hits, a turncoat one. The rifle can be seen, and whoever shoots can be seen |
| Too much at once | The physics room comes first in the menu. Rounds are there because the owner asked for both |

Bots alone showed that hiders won 17 of 20 quick rounds in 43 s. So a lever takes 2.2 s, and the next one has power only 12 s later.

## Where things are
`src/config.js` every number. `mapdata.js` the house as lists of blocks. `props.js` furniture as lists of shapes. `world.js` builds both as pictures and bodies. `rig.js` the two bodies and how they walk. `limp.js` the last hit. `guns.js` guns, shots, sparks. `sound.js` every sound, calculated. `game.js` moving and rules. `bots.js` bots. `main.js` keys, cameras, screen. `menu.js` the menu, the logo, the group behind it. `shell.html` the page.

`npm install`, `node build.mjs` makes `index.html`, which needs no internet. `node test/play.cjs feel`, `rules`, `quick 40`, `full 20`. `node test/look.cjs` makes pictures in `test/out/`. Never more than three browsers at once.

## For Roblox: what goes over and what does not
- **Goes over as it is:** the lists of the house and furniture, speeds, times, rules, guns (`Copy for Roblox` in the panel).
- **Has to be tuned again there:** push, shot push, jerk. Roblox has another physics engine.
- **Try first in Studio:** does an invisible body still throw a shadow? If not: a dark copy of the outline on the wall, placed by a ray from the lamp.
- **Glass look:** Roblox has no such skin for a moving body. Try `Glass` or `ForceField` material, seen only by the hider's own team.
- **The server decides** hits, levers, sides and noises. A cheater's computer knows where hidden players are, so hunters should only be sent what they may know, as far as Roblox lets us.

## Lessons taken over from Rust Rig
The whole list: `games/rust-rig/LESSONS.md` in `main` (the owner sent it on 30 Dec). For us that means now: this one house until it is right, before a second one. The owner plays it for five minutes and says what bugs them most, from a list. `O` shows the speed on the owner's computer. The owner is the ears: nobody who builds this can hear it, and all sounds are calculated so far. Recorded walks and recorded sounds (CC0 only, licence read) come before new mechanics.

## The owner's wish of 31 Dec, second message
"Make the hider translucent once the game starts. In the lobby all are green and randomly someone becomes hunter, and then all green who are runners become translucent, and the hunter goes into an animation into like a robot, like a proper animation. And have a victory screen for both."

| Step | What happens |
|---|---|
| 1 Lobby | everybody is a green runner, fully visible, can walk about |
| 2 Pick | a light jumps from one to the next and stops on somebody, by chance |
| 3 Change | that one lifts off, spins, metal parts snap on, the red eye lights up |
| 4 Fade | all others become see-through |
| 5 End | a victory screen for hiders and one for hunters |

## The owner's wishes of 31 Dec, third message (typing errors put right by us)
"The menu looks so shitty. The animation of someone becoming a robot should happen mid match in the lobby: 3, 2, 1, start, and then we choose, and everybody in the map can see oh, this guy is getting converted. And make hiders transparent, only the borderline slightly visible to other hiders, so hiders who are not careful can bump and fall. And add a push mechanism. Also add good lighting, tracing, and actually learn from our other game how we make physics, lights and everything."

| Wish | State |
|---|---|
| New menu | done: `src/menu.js`, pictures at five sizes with `node test/menu.cjs` |
| 3-2-1 and the change live in the hall, seen with one's own eyes, no film camera | done in the browser |
| Hiders see of each other only a thin outline | done in the browser |
| Bump hard: both stumble or fall. Push key | done in the browser: F pushes, `FallSpeed` in the sliders |
| Better light, learn from Rust Rig | done in the browser (`src/picture.js`): traced shade and reflections, light beams with real shadows, key L. Not tried on a real graphics card |
| Splash screen that shows who is who: "you are a hider" or "you are a robot", both teams on it (our reading of the message right after) | done in the browser |
| "Copy from other repos online and see how they do stuff, often you don't need to create stuff" (only free licences, each in `CREDITS.md`) | begun: run, sprint, dance, cheer and getting up are now recorded movements by Quaternius and KayKit |

**Open (31 Dec):** nothing has been tried in Studio. Look there first: does the thin outline show on a body of 0.985 transparency (if not, `THIN` to 0.95), do limp bodies lie still, does everybody get up. A hider who lies cannot be shot (in both versions), so two hiders could push each other to be safe for a second: decide after playing. The Roblox version does not have the new light. Players there run with Roblox's own movements, so our recorded runs are not needed.

## What the owner decided on 31 Dec, fourth message (typing errors put right by us)
"1: no, only shadows, and then footsteps like taps of water on the ground when they move. 2: no, make a new branch."

| Decision | What we made of it |
|---|---|
| Robots never see a hider, only shadows and steps | `HiderSeen` and `ShimmerRange` are 0, no showing when touched. A hider who is **hit** still turns green for 1.4 s so that the robot sees the shot counted: our choice, tell the owner |
| Steps like taps of water | Rings and drops where the foot lands, a tap to hear (`splash` in `guns.js`, `drip` in `sound.js`, `steps` in `Player.client.luau`). Creeping: one small ring, no sound |
| New branch | `ghost-manor`, since 31 Dec. Not into `main` |

## What the owner said on 31 Dec, fifth message, after playing (typing errors put right by us)
"Pretty good. If we are walking it is very slow, but again you can't see it, otherwise once you are seen it becomes game over. Also increase hitboxes, make stuff bigger, and more gun options, and also shadows as reference to kill people is hard as shadows are so bad. We gotta fix it nicely, in depth. Check what we can do about all of it."

How we read it: walk faster; being seen must not be the end at once; bigger bodies and hitboxes; more guns; shadows one can aim by. Status: see "Fifth message, what we made" below.

## What the owner said on 31 Dec, sixth message (typing errors put right by us)
"Let's post this game to Roblox, I feel right now it has enough. Just let's add customizations so we can earn Robux or money, that's the goal, the rest is fine. And an ability to increase FOV. And make the map there so you can open it and see where the levers are. And make [levers, or hiders: asked] slightly visible, not invisible, please."

- **The owner's yes to posting.** The last click is theirs, in Studio with their own account. Nobody has run the game in Studio yet: one test there first.
- Order: paid looks (only looks, never an advantage), field of view, map with levers, levers easier to see. In Roblox, and in the browser what is quick.

## What the owner said on 31 Dec, seventh message (typing errors put right by us)
"And the push ability so we can push hiders as well, so it's more chaotic and fun, and we can push the robots from behind as well, not front. So sneak and kind of a kill, gotcha? And make rounds bigger, like more tasks, not only levers."

- Hiders can push each other. A robot only falls when it is pushed **from behind**; from the front nothing happens.
- "Kind of a kill": we read it as knocked out for some seconds, not out of the round. Told to the owner, they may say otherwise.
- More tasks than levers, longer rounds.

## What the owner said on 31 Dec, eighth message (typing errors put right by us)
"And when you do a task it should show that a task is there, so the animation should be there, and something that says [what you do] when you pull or do any action. You are visible when you do it, and you can continue from where you left the task and complete it."

- Whoever works on a job is green for everybody, robots too. What is done stays. Text with the job and per cent, an arm movement of its own for each job.

## What the owner said on 31 Dec, ninth message (typing errors put right by us)
"When there are no lights, why do you show shadows? Then no shadows, of course. And you can turn the light off and on as well, so light switches will be there too. Only light shows shadows, otherwise no. Get that in mind and code."

- The shadow at the feet is only there where a lamp shines on somebody. Every room with a lamp has a switch, for hiders and robots. The fire in the fireplace cannot be switched off.

## Fifth to ninth message, what we made (31 Dec, evening)
| Asked | Browser | Roblox |
|---|---|---|
| Faster, bigger, being seen is not the end | walk 19, run 27, bodies 1.15 times, four hits, a sprint after a hit | the same numbers |
| Guns | shotgun, revolver, tommy gun, blunderbuss, rifle in the finale | the same |
| Shadows to aim by | person-shaped, pale edge; **only where a lamp shines** | flat shapes at the feet, the same rule |
| Light switches | E, one in every room with a lamp, bots use them too | button or E |
| Jobs | lever, clock, fuse to find and carry. Seen while working, what is done stays | the same |
| Map, field of view | M, slider in the settings | M and V, or the buttons |
| Pushing | hiders always, robots only from behind, then 4 s on the floor | the same |
| Looks for Robux | no | `roblox/Shop.luau`: 10 items, all "Soon" until the owner puts in the pass numbers |

Fair with bots: hiders win 9 of 14 quick rounds; full rounds swing (0 of 7, 5 of 7, 3 of 7 with settings close to each other), too few to be sure. Reviewed by somebody else: 12 faults in the Roblox scripts, all repaired, nobody has looked at the repairs.

**Open:** nobody has run it in Studio, or on a real graphics card. Asked and not answered: does "slightly visible" mean levers or hiders? Is a pushed robot only knocked out, or gone for good?

**Next:** the owner's test in Studio (`roblox/README.md`), then repair what they find, then posting.

## Where we are and what is next
31 Dec 2026, evening. See the table above. Maps by chance, lobby, change and victory show were ready before.

### Before that: 31 Dec, about 3 am
31 Dec 2026, about 3 am on the owner's clock (30 Dec, 23:00 UTC).
- **Shadows:** a second lamp on a wall in each room. Clear in 30 of 40 places, before 17 (`node test/shade.cjs`). The others are dark corners to hide in. Hall is the weakest: 5 of 8, the test asks for 6. Costs about 25 to 30 % more time for each picture, measured without a graphics card.
- **147 things** to knock over, before 82: knights with loose helmets, books, bottles, pans, pots, teapots, cups, photos, tall candlesticks, gramophones, balls. Metal is louder.
- **Rounds:** about 70 s with bots, before 55. Hiders win 31 of 50 quick rounds and 8 of 22 full ones: full rounds still favour the hunters. Whoever is not hit for 10 s is well again. Numbers for each kind of round stand in `MODES`.
- **Sounds:** 33 recorded ones (`sounds/`, `CREDITS.md`), as loud as the calculated ones before. Nobody has listened to them: the owner is the ears.
- **Checked** by two breakers tonight, all they found is repaired; nobody has looked at those last repairs. No more lamps with shadows: weak graphics cards are near their limit.
- **Roblox:** `roblox/GhostManor.rbxlx`, see `roblox/README.md`. Not yet opened in Studio.

**The owner's answers (30 Dec, evening):**
| Question | Answer |
|---|---|
| What bugs you most? | Tries it tomorrow (31 Dec). Until then we do the testing |
| Free sounds and walks from outside | Yes. They must also be allowed on Roblox. So CC0 only, licence text read, each one written into `CREDITS.md` |
| Funny or really scary | Funny |
| Time up: hunters win | Yes |

**The owner, 30 Dec, 19:12 UTC (their words, typing errors put right by us):** "fix it and shadows properly, and more stuff in the mansion which can be dropped, in depth and nicely, and make sure we are ready to post to Roblox later".

**The owner, 31 Dec, 9 am on their clock (their words, typing errors put right by us):** "Make sure you improve the guns, the looks of people, hiders and bots as well, and then the looks and feel of the physics and how it should be, as that's important. Then we can quickly randomly generate maps, test and post."

**Next, in this order:**
1. Looks: guns, hiders, robots.
2. Physics: how it looks and feels.
3. Maps made by chance, each one tested by itself before anybody plays it.
4. Ready to post on Roblox (`roblox/README.md`). Posting itself needs the owner's account and their word.

Older list, after that:
1. Full rounds fairer.
2. Recorded walks (CC0). More funny sounds, after the owner has listened to these.
3. The four tests in `roblox/README.md`, together with the owner in Studio.
4. Shadows in the middle of the hall. Rounds longer still.
5. What the owner says after playing. Then paint grenade and light switches.
The owner (30 Dec, 19:05 UTC): start again by itself when the limit is over (2 am on their clock, UTC+4). That start has run (22:01 UTC).
The owner (31 Dec): do not stop early, keep going. Stop only at 95 % of the weekly limit and 95 % of the five-hour limit. This replaces the 90 % from before, for Ghost Manor.
