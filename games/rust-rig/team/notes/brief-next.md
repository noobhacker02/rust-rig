# Briefs for the next three builders (written 30 Dec, 13:40 UTC, by the lead)

Three jobs side by side, each in its own `git worktree` of `main`. They were cut so that they hardly touch the same lines. Hand in as always: `git diff --cached --binary` into a patch, own notes in `team/notes/<name>.md` while working, new test red on the old build and green on the new one, pictures looked at with own eyes. **Hour to hand in: B and C 35 minutes after the start, A 55 minutes.** What is not whole by then is left out and said so. A breaker who built none of it comes after that.

Read first: `HANDOFF.md` (traps), `HOW_WE_WORK.md`, the last ten rows of `MISTAKES.md`, and for A and B `PLAN_OPEN_17.md` (the critic's table on top wins over the text below it).

## A. The gate with the red flare (part 17, steps 5 and 6, never one without the other)
**The owner:** "let's say you shoot the flare, then you have a few minutes to get in. If you don't, then you're dead. And where the flare is, it's always covered with infected." Red flare yes, bell no (D30, D31).

**What one player lives through, without a text telling them:** a note in the caravan with a red star in the north. A wall, a shut gate, a dead man with an empty flare gun, on the road in paint RED OR DEAD. The ship is full of them, and in the captain's cabin lies the red round. Whoever takes it wakes them all. Back to the wall, up with it, everything is red, the gate starts to move, and everything that lives comes.

| Part | How it has to be |
|---|---|
| Wall | At s 338 from rock to rock. Nobody gets round, over or through it: on foot, with truck or car, from the roof of the truck, off a rock, shoved by a car. Lamp over the gate seen from far (`FAR.lamp` in `open.js`) |
| Red round | One thing you carry (`items`), for the flare gun that is in the game (`flaregun` in `gear.js`). A flare gun lies beside it, so nobody needs to have found one. White flares never open the gate |
| Where you may shoot | Within 400 m of the gate and with the lamp of the wall in sight. Before that the hand does not pull, and a small line says "They cannot see it from here". Nobody can waste it |
| Taking it | Everybody of the ship who still lives comes (`G.bunch`, the bunch of the ship), in groups of 3 to 5, not all in one step. Whoever cleared the ship before has it quiet: that is their reward |
| Three minutes | Timetable in part g. The light in the sky is the clock: it sinks, and when it touches the sand it is over. No number on the screen. One player 3:30. The gate comes down slowly at the end, nobody is crushed: pushed out to the nearer side |
| Who comes | From `G.bunch.take(n, gate)` with a longer reach, 14 in all for one player, 32 for four, the big one once. When nobody is left there `out: 'the gate'`, but never more than the number. After the last group nobody new |
| At the end | Outside = dead. Inside = through: "You are through", who made it, and on into the forest (s 345) with truck and load. It must not count as a new night each time (the critic) |
| Truck outside | The guards bring it in the morning, half of the load is missing. Simplest honest way: it stands behind the gate |
| All dead | The place where they slept last, today the start of the zone. The red round lies where it lay. **Nobody can ever be stuck** |
| Goal line | "Drive north" goes. "Get out of the desert alive", and after the note "Something red opens the gate in the north" |

Files: `wall.js` (new: wall, gate, timetable), `places.js` (cabin of the ship, dead man, paint), `gear.js` only at the flare gun, `story.js` (`objective`, one call into `wall.js`), `look.js` (red light the way lightning goes: `fl`), `open.js` (lamp), `main.js` at `G.finish`. Not `map.js`, `cars.js`, `filling.js`.
Built from what is there: `standBy` in `story.js` (gate that rises, lamp, waves, guards who shoot), `gates.js` (a wall nobody gets through, `G.walled`, `G.wallWay` so that infected find the way round).
**Red light:** no new lamp (each one costs every surface a new program). Look at it with four players.
Test `test/flare.cjs`: `wall` (60 tries to get past it, on foot and in every car), `far` (refused at 500 m, works at 390), `white` (a white flare opens nothing), `wake`, `run` (a bot with the truck gets in from 350 m, alone and with four), `wait` (who waits is dead), `end` (nobody new after the last group), `left` (one outside, three inside), `never stuck` (20 trips: the red round can always be reached), `on` (drives from the desert through the gate into the forest, load kept). Tests that drive past s 338 today need the gate open: give the debug page `rig.openWall()`, and change nothing else in them.
Trap: `CHECK[1]` is 345, seven metres behind the wall. `loadStage(1)` puts the truck at 351: with the back of it inside the wall?

## B. The map that opens where you have been (part 17, step 7, first version)
**The owner:** "a map which opens as we explore", "we can choose like a map for each zone".

- One sheet for all of you, one for each zone. Page "Map" in the bag, where the old map is today (`gear.js`, `inv.js`, `mapSvg()` and `mapText()` in `map.js`: "...to the bridge" goes)
- Squares of 10 m. It opens by looking: rays over the ground from the eye until a hill hides what is behind. Night 60 m, day 110 m, storm 25 m. From high up as far as one sees, but only where one looks
- It draws land, road, rock, river, tracks. **Not** what is there. A name appears when somebody has stood there
- The truck is on it, people are not (that is what the compass is for)
- Paper, drawn by hand, creased, stains: it has to look like a thing of this world. Unknown is blank paper, not black fog
- Readable in a quarter of a 1080 picture on a couch
- It is kept with the trip (save and load), a new trip has a new sheet
- The other three zones are 148 m wide until they are built open: same page, a long narrow sheet

Files: `map.js` (or a new `chart.js`), `gear.js` only at the page Map, `inv.js`. Trap: `MARKS` in `map.js` are also the places where dead friends come back (`back.js`): do not take them out.
Test `test/chart.cjs`: 100 m on foot at night open 150 to 240 squares and nothing behind a rock; day more than night; four players far apart; save and load; the page never costs more than 2 ms when it opens and 0.1 ms a step.

## C. Actions, step 5: fuse, siphoning, pump, the front of a car
**The owner:** "make me the actions you do actually animated instead of a wait, for all actions".

| Job | Today | Then |
|---|---|---|
| **Fuse of the winch** (promised for 30 Dec, first of the four) | hold a button | the draft at the end of `actions4.md`: burnt one out, throw it away, new one in, the lamp at the holder goes on. For its picture the truck needs an engine first, or the line says "No engine in here" |
| **Siphoning** into a can | hold a button at the side | cap off, hose in, suck (a cough), it runs, the can fills and gets heavy, hose out, cap on. It is pouring the other way round: `filling.js`. One press goes one way (`p.oil` in `gear.js`), scene "one press one way" in `yardcar.cjs` stays green |
| **Petrol pump** at the station | hold a button | crank or lever, nozzle into tank or can, the old numbers turn |
| **Front of the car in the yard** | there when the row is pressed | it is lifted on and bolted, two bolts each side |

All on `src/steps.js` (how a job is added: `actions2.md`), what is done stays done, a friend can go on, both hands seen from own eyes and by a friend, no arms crossed.
Files: `filling.js`, `steps.js`, `carwheel.js`, `cars.js` at the front, `truckbody.js` (holder of the fuse), `gear.js` only at petrol, `players.js` only in `jobs()`.
Test: new scenes in `work.cjs` and `yardcar.cjs`. Pictures of every step, own view and a friend's, by night and by day.
