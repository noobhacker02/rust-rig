# Every decision in depth

`DECISIONS.md` is the short list of what the owner has decided. This file says **why**: what the choice was, what else was possible, who decided, what follows from it, and when to look at it again. Newest on top. Nothing is deleted: when a decision changes, a new one says so.

The owner asked for it on 29 Dec: "write down each decision we make, in depth, and what our goal is". The goal is in `GOAL.md`.

**Who decides what.** What the game should be, money, and anything that cannot be undone: the owner. How to build it: whoever leads, after somebody else has attacked the idea. Every decision by us stands here so that the owner can say no.

---

## D41. Pause until the owner says go, and the lessons for the next game (30 Dec, 18:05 UTC)
- **By:** the owner: "stop for a while, save all stuff and push code to GitHub, we gotta restart later when I tell you, remember whatever we need to do in a document". And: "whatever we have learnt and what worked, make a doc, I wanna use it for a next game which is more important".
- **What follows:** the order to run to 90 % and to start again after every reset rests. Both automatic starts are switched off (not deleted), no helper runs. The next session does nothing on the game before the owner says go.
- **Decided by us: the newest work stays off `main` and out of the link.** Gate, map and hands are put together and their tests are green, but no breaker has looked at them. Possible was to send them out all the same, so that the owner can play them in the pause. Against it: what goes out was always looked at by somebody who did not build it, and twice such a look found something that stopped the game. The papers and the lessons are on `main`.
- **Decided by us, the owner has not been asked yet:** ordinary flares burn white now, so that red always means "the gate opens" (`gear.js`). It is question 1 in `TODO.md`.
- **Where it goes on:** `TODO.md`, "The first hour after go".
- **Look at it again:** when the owner is back. Then ask first what they want: this game, or the next one.

## D40. After the gate: check the whole game first, then sound and cut scenes (30 Dec, 17:45 UTC)
- **By:** the owner: "you fix these first, and then we look into that, plus whatever is left in the list, in depth, properly". Sounds and cut scenes are "a major part which is left", they want "in-depth checks and analysis of the entire thing" and to plan the game themselves.
- **Before:** after the gate the next job was sleep and saving. That moves back, its plan stays.
- **Decided, the order:** 1. gate, map, hands: finished and tested. 2. The whole game checked by helpers who built none of it. 3. A plan with few questions, the owner decides. 4. Sound and cut scenes. 5. The rest.
- **Why the check fits into the next round (30 Dec, 22:01 UTC):** a round costs about 12 % of the week (measured today: 72 to 78 % in 33 minutes with three builders), so after this one about half a round is left before 90 %. That is too little for a big build, and enough for a check. And the owner has the days until 5 Jan to play, to read it and to answer.
- **Why sound and scenes together:** a scene lives from its voice and its music. Both need the same new thing first: recordings that may be sold, and a place in the game that plays them.
- **What could be wrong:** a long list of faults that nobody can read. So: ten worst first with a picture each, the rest in a file.

## D39. How the rest of the week is used (30 Dec, 14:00 UTC)
- **The choice:** 71 % of the weekly limit are used, it starts anew on 5 Jan, 09:00 UTC. A window up to 90 % costs about 11 % of it. Go on at every reset as ordered, or spread what is left over the days?
- **Decided for now, by us:** go on as the owner ordered (run to 90 %, start again after the reset), the biggest open wish first: the gate with the red flare. **Stop at 90 % of the week too**, not only of the window. The owner is told and can say otherwise.
- **Why:** the order is clear. And the last 10 % stay free, so that they can still ask something or have a fault repaired before 5 Jan.
- **What follows:** one full window and a bit. That holds the gate, the map and the small actions, then a breaker. Not the look-out, sleep, radio and mast: those come after 5 Jan.
- **Look at it again:** when the owner answers, or on 5 Jan.

## D38. How the enemies come to an end (30 Dec)
- **By:** the owner (D32): "not unlimited", "a certain bunch like in Dying Light", "you can often clear places", "they respawn if you leave or go too far". The numbers are ours, first tries.
- **Decided:** 19 places with a name, every 80 m of road and 17 spots far out in the desert have a number of their own. The ship 16 for two players (13 alone, 21 for four), a caravan 3, a piece of road those who stand there and 3 more. Whoever is sent after you comes from the nearest place that still has somebody, and from that side.
- **When they come back:** nobody within 300 m for 4 minutes, then one a minute up to 60 %, all of them when a new night falls. Never within 120 m of anybody, never in sight. **Raiders** only with the morning, in cars.
- **Why 4 minutes and 300 m:** long enough that a place you fought for is yours while you search it and sleep, short enough that the way back is not empty. Both numbers stand at the top of `src/bunch.js`.
- **Outside the numbers, on purpose:** the road worker who follows you, the first fright, lies only a bitten player sees, the last fight at the bridge, one huge one for each night. They are there to frighten, not to be counted.
- **How one notices it:** no counter, no mission. The low breathing of a place stops, one breath of wind, and one small line, once.
- **After the breaker (13:20 UTC), also ours:** whoever loses you goes home to where they came from, never into a place you have just cleared. A hunt that finds nobody left still shows all its signs, only nobody comes. Far cries and steps that walk round you do not need anybody to be left. A friend who joins in the middle of a trip makes the numbers bigger wherever there still are some.
- **Why the fear stays when the enemies are gone:** the owner wants both, "clear places" and "keep it scarier". A place that is empty and quiet for five minutes is boring; one that is empty and does not feel empty is the best of both.
- **What could be wrong:** too empty for somebody who clears everything and stays. Then two of three hunts stay away, the others give all signs and nobody comes. Look again when the owner has cleared the ship.

## D37. In the sun nobody comes out of nothing (30 Dec)
- **What:** whoever is sent after you by day comes from behind something, from behind you, or from more than 80 metres away (cars of raiders: 150, behind the next bend or in the haze). If there is no such place, nobody comes that time. At night it stays as it was: the dark hides it.
- **Who decided:** we did, after the breaker saw a runner appear 16 metres in front of the camera at noon.
- **Why:** the owner wants it to feel real, and Dying Light works by day because one sees them standing there before they see you. Something that appears in the picture tells everybody at once that it is a machine.
- **What it costs:** by day in the open desert fewer reach you from the front. That fits with "at night more infected".
- **What follows:** plan part 17, step 3 (bunches that live at a place) makes most of this needless: then they are there before you come.
- **Also decided here:** what a bitten player sees on the windscreen is lit from below by the instruments, only in that player's picture. The night got darker (D30) and the figure had become a shadow. We did not lower the limit in the test, we put light on it.

## D36. Every zone can be the start, and you choose the time of day (30 Dec)
- **By:** the owner: the start is random, "but for now let me select it". The time of day in the menu is ours.
- **Before:** forest, snow and city were locked in the menu until somebody had driven there.
- **Decided:** all four are open, plus "Random". Below it: night, before sunrise, day, evening. The menu keeps the choice.
- **Why the time:** the owner should be able to look at the day at once and not after nine minutes of driving. The normal start stays the night, nine minutes before the sun.
- **Look again:** when every zone has its own end (step 13), the start is left to chance.

## D35. Day and night: 36 minutes, one sun that is also the moon, and who is out when (30 Dec)
- **By:** the owner: at night more infected, in the morning more raiders, day and night as in Dying Light. Lengths and numbers are ours, the owner is asked about the length.
- **How long:** night 18, morning 3, day 12, evening 3. **Possible:** 20 minutes (one sees more of them, but no night is long enough to be afraid of), an hour or more (most evenings would end before the sun comes up). The clock stands still in the safe yard and in a pause.
- **How it is made:** one light is moon and sun. It changes its place while it is out, so there is no new light and nothing gets slower. The sky, the mist and the far mountains take the colours of the hour. **Why not two lights:** every light costs time on every surface of the picture.
- **Who is out:** infected 15 % more than before at night, 40 % of it by day, and a hunt by day is smaller. Raiders 20 % fewer at night, two and a half times as many in the morning, 30 % more by day. By day a raider sees you without a lamp as far as at night with one.
- **What it looks like:** no blue holiday sky. Yellow haze, long shadows in the morning and evening. The lamps of the places are off by day, and headlights and torches hardly count against the sun.
- **What had to go:** "the convoy leaves at dawn". With a real dawn after nine minutes that would be a lie. Now it waits at the bridge.
- **The danger:** the day takes the fear away. That is why the night is longest, why the first nine minutes are dark, and why the next steps give the day its own trouble (raiders on the road, infected in every dark room).
- **Look again:** after the owner has played one whole round.

## D34. The compass shows the truck and your friends, and nothing you have not found yourself (30 Dec)
- **By:** us; that there is one is the owner's word (D32).
- **Possible:** also places, missions, enemies, metres to go, as in most games.
- **Decided:** north, the truck when you are not in it, your friends in their colour. Later: crosses you put on the map yourself, and the direction of the radio while somebody turns the antenna. Never enemies and never "go there".
- **Why:** the owner wants to find the way themselves. A mark that says where to go ends the search.
- **Ways out:** it can be switched off. The two gates (s 16 to 111) can be driven round through the sand now, by 11 of 14 lanes. That stays: leaving the road is a choice too. It gets its price when every piece of land has its own enemies (D31).

## D33. How dark the night is (30 Dec)
- **By:** the owner said "too bright", asked how the light is; the numbers are ours.
- **Possible:** (a) turn the whole picture down: then lamps get weaker too, and it is only a darker picture; (b) take light away only where no lamp shines.
- **Decided:** (b). Sky, moon and mirrored sky keep 22 % of what they had (`LK.night`), and the eyes must not take it back (`LK.dim`). Out of 255: desert outside the lamp 34 before, 17 to 20 now; wood 19 before, 11 now; an infected at 8 m in the lamp 97 before, 98 now.
- **Why:** fear is what you can not see beside a small light. And from now on a lamp far away is a sign one follows: the ship in the desert is found by it.
- **The danger:** too dark on a weak screen. Settings have "Brightness", and `test/light.cjs` guards both sides (dark stays dark, an infected in the lamp stands out).
- **Look again:** when the owner has played it, and when the day comes (then this is the darkest hour, not the only light).

## D32. Enemies are not unlimited: every area has its own bunch (30 Dec)
- **The choice:** today the game sends new infected and raiders again and again along the road (`G.spawnT`, `G.raidT` in `monsters.js`, hunts and waves in `story.js`).
- **Decided, by the owner:** a certain bunch in certain areas, as in Dying Light. You can clear a place. They come back when you leave or go too far.
- **Why:** clearing a place is a goal of its own, and a cleared place is where you can rest and sleep. Endless ones make every shot pointless.
- **What follows:** every place and every piece of land gets a number of its own, and the game remembers who is dead while you are near. Chases and scares take theirs from the bunch of the area, not from nothing. More at night, more raiders in the morning (D29) means: the bunch is bigger then, not endless. The tests that count infected on the road (`first`, `beat`, `hunts`, `trip`) need new numbers.
- **Open, we try and measure:** how far is too far (first try 300 m), and whether sleeping a night brings them back.
- **The danger:** the road gets empty and boring once it is cleared. So the bunch comes back behind you, and what you hear in the distance stays.

## D31. A zone's gate opens with a flare, and then the time runs (30 Dec)
- **The choice:** a ship's bell on the truck (ours) or flares (the owner's idea). The owner wanted it explained first: "this goes way off the game's logic, which gates are we opening?".
- **Decided, by the owner:** flares. After the shot a few minutes to get in, who is outside then is dead. Where the flare is, there are always many infected.
- **Why:** everybody understands it at once: people on a wall have to see that you are human. It is loud in its own way: all infected around see it too.
- **What follows:** the bell and the crank of `PLAN_OPEN.md` fall out of the gate (part 16 and step 4 have to be changed; the 60 L of petrol as a second way: ask when it is planned). New: a flare gun as a thing to find, red light that lies on everything while it burns, a clock you see and hear, the gate that closes. First try 3 minutes, from where you see the gate.
- **Open:** where you go on after "dead": our idea is the last place where you slept.

## D30. The night gets darker (30 Dec)
- **The choice:** the owner was asked how the light is on their own screen: good, too dark, too bright.
- **Decided, by the owner:** too bright. We had feared the opposite.
- **Why it matters:** no machine here shows what a real screen shows. It is the first word from one.
- **What follows:** turn the night down first thing at the next start, sheet of old and new at the same places. It has to stay true that you see an infected in your lamp and at the edge of it, and that the dials can be read. Look if a slider for brightness is in the settings, so that every screen can be put right.

## D29. In the open world nobody tells you the way (30 Dec)
- **The choice:** we asked how long a trip through all four areas should take: one, two or three to four hours.
- **Decided, by the owner:** as long as you like, and much more than was asked: night brings more infected, the morning more raiders; you rest and sleep; every zone can be the start and has an end; you do not know where to go and find out with a map that opens, radio signals, towers you climb and a compass.
- **Why (theirs):** you have to figure it out yourself. References: Dying Light for enemies and world, Mad Max for the towers.
- **What follows:** the plan (`PLAN_OPEN.md`) has to be changed before anything after step 1 is built: "Drive north" and the fixed row desert, forest, snow, city no longer fit; day and night need a sun, a sky and lamps that work by day; sleeping needs safe places and saving. First research with helpers, then a new part of the plan, then the critic.
- **What stays from step 1:** wide land on both sides, a lamp you see from far away, the radio mast on the hill that is already in the plan. It fits what the owner wants.
- **Where a trip starts (the owner, 30 Dec, 05:50 UTC): random, but for now they pick it.** So the menu gets "Start in: desert, forest, snow, city" and "Random" beside it; later random is what a new trip does by itself.
- **Open:** how long a day lasts. The gate: D31.

## D28. The open desert: the road stays, the land beside it opens, and you can leave the road anywhere (30 Dec)
- **The choice:** (a) keep the road as the line everything hangs on and make the desert 310 m wide on each side; (b) a new map of its own; (c) a second road beside the first.
- **Decided:** (a), after a rough trial that already runs, and changed by the critic: the truck leaves the road almost anywhere, enemies come after you out there from the first step on. **By:** the team (plan by one helper, review by another, places in the source checked by the lead). The wish, the four areas and the desert first are the owner's (D22).
- **Why:** (b) means 211 places in 23 files and 37 tests without anything to play for days. (c) is what the owner did not want: "not only a road with more branches". (a) can be played after one step and keeps what works.
- **What it costs:** the desert stays one long valley with the road in the middle. The land has to hide that: mountains to drive round, a motorway and a dry river across, places 100 to 220 m out.
- **Also decided by the team:** the ship's bell is the first strange load (heavy, loud, opens the gate). Somebody you take along can turn in your truck, and people can die for good, because otherwise the decision weighs nothing. The owner was asked about the bell on 30 Dec; if they say no, it changes.
- **Look again:** after step 1, with the owner's word on how it feels, and if four players split up cost more than 10 % over today.

## D27. How a job at a wheel works, the pattern for the other 27 (30 Dec)
- **The choice:** where to keep how far a job is, which tool, how long, and what shows it.
- **Decided:** the wheel itself keeps it (it sits = 10 of 100, every nut +7.5, the eighth makes it 100). So what is done stays done, a friend can go on, nothing extra has to be saved or cleared. A wheel brace instead of the pipe wrench, because the head of the pipe wrench (13 cm) covers the whole circle of nuts (17 cm). Eight nuts, not five. The same 2.8 and 1.8 seconds as before. No ring for these two jobs, the nuts show it. The left hand sets, the right hand turns, the last nut takes both. **By:** us, after the critic's seven points; "movement instead of a wait" is the owner's.
- **Why the first picture came before the rest:** nobody knew whether nuts 7 cm from the hub can be seen past a fist. They can: the hand that sets a nut covers 15 to 20% of the others.
- **Possible, not taken:** pressing at the right moment for each nut (the owner asked for movement, not for a test of skill); more time for the middle nuts (0.19 s each is quick; one number, `NUTS` in `players.js`).
- **Look at it again:** when the owner has put on a wheel. Too fast, too slow, or right?

## D26. Somebody who built nothing checks every "done" (29 Dec)
- **The choice:** the list of wishes said "done" by our own word. Trust it, or let somebody check who built none of it.
- **Decided:** check, wish by wish, in the running game. **By:** the owner ("check all stuff I wanted and what's done"); the way is ours.
- **What came out:** 50 of 58 are done, 8 were half. Seven of the ten worst were put right within the hour (tools in the view, guns in walls, hand on the truck door, throwing, words, chases in the forest).
- **What we decided on the way:** the first chase after about 80 seconds of driving instead of 150 to 200, and the forest has its own: tyre tracks into the trees, then cars that waited in the dark beside the road and put all lamps on when you are 20 m away. (First built as a chase from behind without lamps. The breaker measured it: between trees nobody keeps up with a truck, they were 50 to 160 m behind when the lamps came on. So now they wait where you come by.) Enemies see exactly as far as before although the air looks clearer. The city is cold, only fires and lamps are warm, and when lamps die it gets darker than before. **By:** us, from "keep it scarier". One sees or hears it coming every time.
- **What follows:** such a check after every bigger step, not only when asked.

## D25. The hands past the stop, two starts always armed, all wishes in one list (29 Dec)
- **The choice:** at 89% usage two tests on the hands were red. Stop as ordered and finish after the reset, or go on past 90%.
- **Decided:** finish the hands now, then stop. **By:** the owner, we had asked.
- **What the two red tests were:** the left arm of somebody who carries one of three guns (cannon, mounted, sawn-off) went into the belly: those guns were held so close to the chest that the elbow had no room. The gun is held further out now, as far as the arm needs (`body.js`, "room for the other hand as well"). The bundle that "hung in the air" lay on something solid, which is right: the test had put the player beside it. It looks for a free place now, the limit is the same.
- **Restarts:** by the owner after every refresh. By us: always two armed, the next and the one after it, and the first thing a start does is to arm another. One that fails no longer ends everything.
- **What it costs:** a full run of five hours takes about 12% of the weekly limit. On 29 Dec at 18:10 UTC 24% are used, so about five more full runs fit until the week starts anew on 5 Jan, 09:00 UTC. That is why the order of the list matters.
- **Look at it again:** when the weekly number passes 70%.

## D24. What comes in which order now (29 Dec)
- **The choice:** the owner named five things within four minutes: real hands, open world with decisions, actions that are movements, better and more guns, smarter enemies and real aiming.
- **Decided:** truck (finished) and hands (nearly finished), then the actions, then the open world, then the guns. The light goes in between when it is ready, its first half is done. **By:** the owner, except the place of the light, that is ours.
- **Why in this order:** the actions use the new hands. The open world touches nearly everything, so it gets a plan and a critic while the actions are being built.
- **What follows:** sound (S2) and the recorded movements of raiders (M2) come later. Smarter enemies come with the open world, because there they need to know what to do off the road.

## D23. Every action is a movement you see, not a wait (29 Dec)
- **The choice:** today you hold a button, a ring fills up, and for many actions little moves. Said on 27 Dec, done for a part (step 1k), and the owner still sees waits.
- **Decided:** no action without its own movement, and how far it is shows on the thing itself. **By:** the owner.
- **What follows:** first a list of every action: how long, what moves in your own view, what the others see. The ones that are only a wait come first. The ring goes where the thing itself shows it.

## D22. Open world: four big open areas, and decisions about people and about what you take (29 Dec)
- **The choice:** one giant map, four open areas one after the other, or the road with more branches.
- **Decided:** four areas: desert, forest, snow, city. Free inside each one, also back; a gate leads on. What you decide counts in two things: how you treat the people you meet (they remember it and come back), and what you take along when there is not room for everything. **By:** the owner, from a list; we had recommended the four areas.
- **Why we recommended it:** one area can be finished, tested and played before the next is begun; each one can be dense, and fear needs dense places; four people on one screen need every bit of speed, and only one area has to be there at a time.
- **Possible, not taken:** one giant map (long empty at first, everything must run at once); more branches only (not free enough).
- **What follows:** a plan of its own with a critic before anything is built, because ground, collision, enemies, story and nearly all tests count in metres of road. Desert first.

## D21. A stronger start, a real engine, a head that moves (29 Dec)
- **The choice:** the truck was flat to drive (0 to 50 in 6.2 s, no gear change to be felt), the engine was two plain tones, and in every other car the camera was bolted on.
- **Decided:** 0 to 50 in 4.3 s, but the same top speed, because the whole road is only 1.7 km long. A gear change is a gap of a quarter of a second. With the foot off the pedal it slows down by itself. The engine is built from puffs of exhaust, one for each cylinder, with four characters (old, van, bus diesel, V8). The head goes forward when braking and to the side in a bend, in cars too. A kerb is felt and heard. **By:** us, from the measured list in `team/notes/feel.md`; the owner had said "how it feels".
- **Possible, not taken:** recorded engines (free ones are single recordings at one speed, stretched they sound like a toy); a higher top speed; more dive of the whole truck (it changes the grip of the wheels).
- **After the review of the plan (8 points, all taken):** raiders at the wheel pull 35 % harder, else they never get near again; the gearbox looks whether the next gear can pull it (on a hill it changed 10 to 16 times in ten seconds); the engine alone never locks a wheel on ice; whoever hangs on the bonnet is only shaken off by braking and turning; the engine gets quieter with the distance and before a hunt; the picture that two in front share moves too.
- **What follows:** idling is 5 dB quieter than before, on purpose: whoever stops hears the night, and a step behind you stands out by 9 dB. "Less movement" takes the head movement away. The owner has to say how the engine sounds, we can only measure it: `node test/motor.cjs wav` writes sound files.

## D20. Guns climb and stay up, and a mark says that you hit (29 Dec)
- **The choice:** every gun kicked straight up and came back by itself, 90 % of it within a quarter of a second, the eye did not move at all. And one thud for every hit.
- **Decided:** a shot throws the head back, a little to one side, with some roll. A part of the climb stays, and you pull it down yourself: about 1 degree for a shotgun shell, 6 for twenty rounds from the submachine gun. A small mark in the middle: pale a hit, yellow the head, red it is over. **By:** us.
- **Possible, not taken:** a pause of the whole picture for a kill (hit stop): with four players on one screen the other three would stop as well.
- **What follows:** "Mark when you hit" can be switched off, "Less movement" takes the throw away and leaves the climb. If it is too much on a controller, there is one line for it: `recoil()` in `players.js`. **To ask the owner:** does the kick feel right with a real controller?

## D19. Nobody looks over the gate. He bangs, and he stands in your light when it opens (29 Dec)
- **The choice:** the plan was: two hands and a face come up over the top of the yard gate. Built, looked at, thrown away: the sign LAST SAFE YARD hangs exactly there, from 25 m he is a few dots, from 9 m only his fingers show, and players start with their backs to the gate. The critic found the same and more: bullets cannot reach him there.
- **Decided:** you only hear him: the night goes silent, the lamps at the gate stutter, steps, nails on sheet metal, a second and a half of nothing, two bangs that make the gate jump. When you open the gate, he stands in the road 45 m ahead, in your headlights, quite still. Then he comes. **By:** us, after the critic.
- **Why:** what you only hear is worse than what you see badly. And the gate becomes a decision: you know somebody is out there.
- **What follows:** the yard stays safe, nothing ever gets in. First start always, later starts two times in three.

## D18. In the quiet, whoever stands about only looks (29 Dec)
- **The choice:** holding back everybody who is sent did not bring quiet. Measured by the critic with all clocks stopped: still somebody near 61 % of the time in the desert, 91 % in the city. The ones that stand there from the start wake up, two of three because of a bang, the others because the truck drives past.
- **Possible:** (a) fewer of them: the places would be empty. (b) They wake later: tried, 6 m instead of 16 m, changed nothing in the city. (c) In the quiet they do not wake for a truck. They stand still and turn their heads after you.
- **Decided:** (c). A bang in the quiet wakes one, and only one in seven seconds; in a fight a bang wakes the five nearest instead of everybody in earshot. **By:** us.
- **What does not change:** somebody on foot who comes close, shines at them or shoots them has them at the throat, quiet or not.
- **Why:** it costs nothing and it is the creepiest thing on the road: a whole field that watches you go by.

## D17. One follows you all night, and you know him (29 Dec)
- **The choice:** the scares in the truck could be done by any runner, a new one each time. Or always by the same one.
- **Decided:** always the same: a road worker, 1.93 m, thin, with a builder's helmet and a jacket whose stripes throw your headlights back. You see him from 50 m and know: him again. He was at your gate, he stands beside the road, he runs through your light, your lamps die and he is there, you park and he has both hands on the windscreen. **By:** us, from "keep it scarier".
- **Why:** a stranger who jumps out is a fright for a second. Somebody who comes back is a story you tell afterwards.
- **He is real** (rule of the owner from 26 Dec: who is not bitten sees only real things): he can be shot, and a shot or a bang near him makes him come for you. Put him down, look away, and he does not lie there any more. The third time he stays down, and strangers take his place.
- **What follows:** a body and a jacket of his own in `body.js`, always ready, so that he never takes one from a fight. "Sudden scares: Off" switches off the windscreen and the dead lamps.

## D16. One clock for everybody who attacks (29 Dec)
- **The choice:** eight senders, each with its own clock, nobody asked the others. Result: somebody near you 69 to 92 % of the time and not one quiet stretch of 20 s, on any part of the road. A chase filled exactly the pause that a hunt had planned.
- **Possible:** (a) fewer enemies: easier, not scarier. (b) One beat like in Left 4 Dead: quiet, then ONE kind of trouble, then nobody new until it is fought out, then quiet again.
- **Decided:** (b), `src/beat.js`. Quiet of 26 to 44 s (city 15 to 24), every fourth one longer. A wave lasts about half a minute or until somebody is nearly finished. What you do yourself counts as a wave: opening a crate, a caller that saw you, the tanker. **By:** us, the critic attacked it first.
- **Loud people get less quiet:** shots and the horn shorten it, never below 18 s. And when somebody on foot has their hands full (and is alone, when you are several), that is when they come.
- **What follows:** whoever builds something new that sends enemies asks `G.beat.may(...)` or says `G.beat.own(seconds)`. A clock that a test holds by hand switches the beat off.

## D15. One known picture may pass the key scanner, nothing else (29 Dec)
- **The choice:** the scanner from the owner's own way of working stops every new `index.html`: the packed concrete texture has the letters of a "Google API key" in it by chance (looked at: 40676 letters deep in `assets/concrete.webp`, and it has been on GitHub since 28 Dec).
- **Possible:** (a) skip the scanner: never. (b) Pack that picture differently, so that the letters disappear: the scanner would not see it, but nobody could read why. (c) The scanner's own list for finds that were looked at, `.devskill-allowlist`.
- **Decided:** (c), as narrow as it goes. **By:** us. The owner can say no.
- **What follows:** the line is let through only while that one place is the only find in it. Tried with 51 made-up keys of 17 kinds in the same line: all 51 are still stopped.

## D14. Hiding in the dark is no longer safe (29 Dec)
- **The choice:** since those who wait drag themselves about (D11), one of them finds a player who crouches in the dark 4 m away in 7 of 14 tries within 40 s, at 5 m in 2, at 6.5 m never. Before, nobody was ever found. Either that stays, or they are kept away from whoever hides.
- **Decided:** it stays. **By:** the owner: "keep it scarier bro".
- **Why:** hiding was a rest without any risk. Now you hear steps and have to decide: stay still, or go.
- **What follows:** distance is what keeps you safe, not only the dark. In doubt we choose scary over safe from now on, as long as it is fair: seen or heard before it hurts.

## D13. Small bullets slow an infected down, only hard hits stop it, and it warns before it strikes (29 Dec)
- **The choice:** every hit, even from a nailer, stopped a runner for 0.45 s. With any automatic gun it never moved again: no danger, no fun. At the same time it struck without any warning, which feels unfair.
- **Decided:** hits have a strength from the damage they do. Under 50 damage: slower by up to half, it keeps coming. Above, or a hit in the head: it stops for a moment, and a strike it was starting is broken off. Before every strike 0.42 s of rearing up and snarling. **By:** us, from the measured report about the feel. The owner can say no.
- **Why:** it is more dangerous and fairer at once. What kills you is something you saw coming.
- **What follows:** the game gets a little harder with small guns and easier for those who watch. To be looked at again when real people have played it.
- **After the breaker (same day):** the first version could be escaped by walking backwards, struck people on the truck bed from the ground, and went on after a fall. Now it keeps pace with whoever walks backwards and leaps to where you were at that moment: running in time, a jump to the side or a hit saves you. No strike through a wall.
- **Also:** shots now have to point at the enemy up and down too, with 12 degrees to spare. Before, a shot into the sky hit.

## D12. Two or three helpers at once, not more (29 Dec)
- **The choice:** the owner wants several helpers, and the owner wants work that goes on until the limit. Five wide helpers used 42% of the 5-hour limit in twelve minutes.
- **Decided:** two at the same time, three at most, each with a small job, a clear end and its own notes. **By:** us, told to the owner.
- **Why:** a helper starts by reading everything again. Five of them read the same things five times.
- **What follows:** wide looking round (like the five reports of today) happens once, and its notes are used by everybody after that. Look again: when the limits change.

## D11. Infected who wait drag themselves about (29 Dec)
- **The choice:** idle infected stood on one spot until somebody came. With recorded walks they would still have been seen walking only 2 to 9% of the time (measured by the critic).
- **Decided:** ordinary infected take a few slow steps now and then, never more than 4 m from where they were put, never through a wall or out of a house. Those who sleep on purpose go on sleeping. **By:** us, after the critic. The owner can say no.
- **Why:** a figure that moves by itself in the headlights is frightening before it has seen you, and a good movement that nobody sees is worth nothing.
- **Side effect that is wanted:** their steps can be heard now, up to 24 m away. Before this no ordinary infected made any sound with its feet.

## D10. A recorded walk that needs a jerky body is left out (29 Dec)
- **The choice:** `zombie-walk-2` looks good in the film, but its body stands still in between and then lurches. Our infected go at an even speed, so its feet would slide by up to 16 cm.
- **Possible:** let the infected go in jerks (then hits and paths have to know about it), or leave this walk out.
- **Decided:** left out. Four other walks, each also the other way round, make eight. **By:** us, from the measurement.
- **Look again:** if one kind of infected should really go in jerks. That would be a good new kind.

## D9. Recorded movements on our own bodies, no ready-made figures (29 Dec)
- **The choice:** the owner allowed models by others too (D1). The free figures come with their movements, ready to use.
- **Possible:** (a) put free figures in and play their movements, (b) take only the movements and put them on our own bodies, (c) go on with movements by formula.
- **Decided:** (b). **By:** us, after the reports about code and resources, and after the critic.
- **Why not (a):** our bodies can do what those figures cannot: be hit at 17 points, lose balance, fall as a ragdoll, grab somebody, hold every gun, change into brute or hauler. All of that would have to be built again. And ten other games use the same figures.
- **Why not (c):** measured on 29 Dec: feet slid 18 to 71 cm on every metre, two infected next to each other were the same to within 1.4 cm, and everybody who stood was a statue.
- **How:** `tools/moves.mjs` reads the film files once and writes 13 movements into `assets/moves.bin` (39 KB). `src/moves.js` mixes them, `src/body.js` puts them on thin and huge bodies and keeps the foot that carries on its spot.
- **What follows:** raiders and friends next (M2). The old way stays in the code as a switch on the debug page (`rig.MOVES.on = false`) to compare, until M2 is done.

## D8. The owner's way of working is the one in their own repositories (29 Dec)
- **The choice:** "See the way we develop stuff from other repo" did not say which one.
- **Possible:** their own repositories about building (`Dev-Skill`, `Agentic-dev-alpha`), or other people's games on GitHub.
- **Decided:** both, for different things. How we work comes from the owner's own two. How others build games comes from the search on GitHub.
- **By:** us, a reading of the owner's words. Told to the owner the same day.
- **Why:** `Dev-Skill` is exactly a description of how they want things to be built, and it was written from their own mistakes.
- **What follows:** the section "The owner's way" in `HOW_WE_WORK.md`.

## D7. Nobody starts from zero (29 Dec)
- **The choice:** helpers forget everything when they end or when a limit stops them.
- **Decided:** every helper keeps its own notes in `team/notes/`, saved on GitHub while it works. `HANDOFF.md` says where we are. A helper that is still there is woken up instead of being replaced.
- **By:** the owner ("we can't run agents which don't remember ... make sure it's actually remembered even after limits are hit, and started from there").
- **Why:** usage runs out fast. A helper that starts again from nothing burns it twice.
- **What it costs:** a few lines of writing after every finding.
- **The exception:** a critic or breaker of a new round does not get the builder's notes, or it believes what the builder believed. It gets the titles of what was found before.

## D6. Every helper runs on the strongest model (29 Dec)
- **Possible:** quick ones for simple work (the rule since 26 Dec), or the strong one for all.
- **Decided:** the strong one for all.
- **By:** the owner.
- **Why:** quality is what is missing now, not speed. A weak helper's mistakes have to be found by a strong one afterwards.
- **What it costs:** the limit is reached earlier. So fewer helpers with bigger, clearer jobs, and D7.

## D5. Run until 90% of the limit, then go on after the reset, by itself (29 Dec)
- **By:** the owner. It replaces 85% and the stop of 28 Dec. Taken as before: one number for the 5-hour and the weekly limit, whichever comes first.
- **What follows:** from about 80% on nothing big is started. Before 90%: helpers closed, everything pushed, `HANDOFF.md` up to date, the next start set for just after the reset.

## D4. Finished and tested steps go straight into `main` (29 Dec)
- **Possible:** a side branch that the owner looks at first.
- **Decided:** straight into `main`. **By:** the owner.
- **What follows:** `main` must always run. Big rebuilds that are half done stay in their own copy until they are better than what is there.

## D3. The picture may cost more (29 Dec)
- **The choice:** how heavy the graphics may be. We built for a weak machine because it lagged on 27 Dec.
- **Decided:** build for a PC or laptop with a graphics card. **By:** the owner ("PC or laptop with graphics card", and "it lags" was on the list of what bugs them and was not picked).
- **What follows:** more light, shadow and detail on the high level. The levels for weaker machines stay. Which card it is we still do not know, so every step that costs more is measured and can be turned down.
- **Look again:** when the owner tells us what "Test this computer" says.

## D2. First how it looks, how it feels, fun and fear (29 Dec)
- **The choice:** the plan was going towards more things (bags, guns, open world).
- **Decided:** these three first. **By:** the owner, asked "what bugs you the most when you play?".
- **Why:** more things do not help while the things that are there do not convince.
- **What follows:** open world, new guns and the rest of the smarter enemies wait, unless they serve one of the three.

## D1. Free models, movements and sounds by others may go in (29 Dec)
- **The choice:** until now everything is made by code: every body, every step, every sound. "No copies" was the rule of 27 Dec.
- **Possible:** (a) everything stays ours, (b) only movements and sounds by others, (c) models too.
- **Decided:** (c), models too. **By:** the owner. We had recommended (b), because models from different people do not fit together by themselves.
- **Why:** real people moving and real sounds cannot be calculated well. It is the fastest way to a big step.
- **The rules that come with it:** the licence text is there and allows selling the game; the raw files may lie in this public repository or they stay outside of it; everything is reworked until it looks like one world (same proportions, same surfaces, same wear); it is named in `assets/CREDITS.md` with author, link and licence.
- **The danger:** a game that looks like ten other games with the same free packs. So: one pack as the base for a thing, never five next to each other, and our own design on top.
