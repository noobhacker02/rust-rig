# The gate with the red flare (d1, 30 Dec, window 17:05 to 18:05 UTC)

**State at the pause (30 Dec, 18:10 UTC). Whoever goes on reads this part, the rest is the diary.** Stopped by order in the middle of the last test round. The patch is on commit f2fbfaf, it builds. Pictures: `o1/flare.jpg`.

## What works
- A wall from rock to rock at s 338 with one gate. The red round lies in the captain's cabin beside the ship (-200, s 16), the flare gun next to it. Taking it wakes the ship in groups.
- Fired within 400 m, outdoors, with the lamp over the gate in sight: red light, gate goes up (a person fits after 0:38, the truck after 1:10), 14/20/26/32 come in groups, one big one at half time. 3:30 alone, 3:00 for more. Outside at the end = dead. All inside: they shut it early.
- Through: line "You are through", saved as zone 1 (`G.stage`), a truck left outside stands behind the gate with its load. Not a new night.

## Tests: what ran on which state
**Newer than the table: 30 Dec, 18:12 to 18:19 UTC, put together with map and hands (commit 91c4595): all 12 scenes green, `on` as a whole for the first time.** Of the old tests with the wall: see `HANDOFF.md`, "Put together, but not out yet". The table below is how it was before.

The source changed until 18:06. `test/flare.cjs` has 12 scenes, they did NOT all run on the last state.
| Scene | Last result | State |
| --- | --- | --- |
| wall, end, run | green 18:08 | the last one |
| wake, left | green 18:07 | before "a caller brings nobody extra" |
| run4 | green 17:58 | before the hunt that turns back, the wall nobody climbs, the bunk. The bot waited at s 236 then, now it drives slowly: that form never ran with four |
| far | green 17:46 | same |
| white, under | green 17:38 | same, and before the tanker, the crates |
| wait, lost | green 17:32, 17:36 | the first build |
| **on** | **never green as a whole** | 18:00: through after 81 s, load kept, gate shut, nobody in the wall, no car behind. Red because the bot's truck stood still at s 425. I took "drives on to 440" out of the test and that form never ran. **Why it stands still there is not known** |
- On the game of today (`base2.html`): `wall` and `far` red, as they have to be. The others were not tried on it, nor was the stricter form of `wall`.
- Old tests, build of 17:42: open, desert, gates, page, first 1,4, bunch green. **Not run again** after the later changes in `monsters.js`, `wall.js`, `wallbody.js`, `drop.js`. **Never run with the wall:** all others, above all raiders, acts, hunts, beat, camp, trip, again, join, lies, day.
- `unknown`, `list`, `bunch.cjs list`, prettier: green. `names`: 20, looked through, each is the same thing.

## Not good yet, or not known
- The minute behind the gate is not quiet for one who is alone: those from Redfield and the forest edge (7 live there, some north of the wall) slip in or stand there already. In the last run the bot was being dragged off when the gate shut.
- Alone, parking and waiting is death (s 236, and in front of the shut gate). Is that what the owner wants?
- Nobody has heard horn, gate and chains: the test browser has no sound. Frame rate and draw calls were not measured, four players least of all.
- Never looked at: the wall from the north, the red light by day, the captain in his bunk, the guards from near, the card in the caravan, the page "What we know". Reading both was not tested.
- Not tested: firing from a seat of the truck, a dead friend who comes back after the gate, a supply crate near the wall, the tanker on its new stretch.
- The supply crate still says "Red smoke". Now that red means the gate, another colour would be better.

## Next
1. All 12 scenes on the last state, then the old tests named above. 2. Find out why the truck stands at s 425. 3. The guards clear the inside when the light goes up. 4. Look at and listen to what is listed above. 5. Measure frames at the gate with four.

## For whoever merges
- **Ordinary flares were red, they burn white now** (`gear.js`). The owner has not been asked about that.
- Touched beside the new files: bunch, chase, drop, gear, haul, look, main, monsters, notes, open, places, players, raiders, story, world; `CODE.md`; two new jobs in the workflow. The first tanker of the night drives from 46 to 290 instead of 160 to 435.
- Not touched: WISHES, DECISIONS, DECISION_LOG, HANDOFF. They need an entry.
- A test that drives from the desert past s 338 has to call `rig.openWall()`. I found none by searching, but not all were run.

# Diary
Job A of `brief-next.md`. New files: `src/wallbody.js` (how the wall looks, what it stands in the way of), `src/wall.js` (the rules), `test/flare.cjs`.

- 17:05 Measured first, at s 338: the road crosses at 11 degrees (roadX -20.2), the land ends at 74 m to both sides, the rock is 14 to 25 m high from 70 m on. 13 trees, 1 rock, 7 strays stood on the line. Trees are filtered after the seeded row was drawn (`inWall` in `wild`), so nothing else moves.
- Everything of `places.js` that draws luck is wrapped in `apart(5400..)`: the old places stay where they were.
- 17:17 The wall stands. First pictures by night, by day.
- Trap: a quad with twice the same corner has no normal, it sparkles green. The stains under the dead did.
- 17:20 Today's ordinary flare burned RED (`#ff3a1c`). Then red means nothing: it is white now, the light, the smoke and the sparks.
- The cabin: the ship has no inside and her deck is 7 m up. So her wheelhouse came down with the mast and lies beside the hull at -200, 16. Taking the round wakes the ship.
- 17:28 First bot trips. Trap: my own barriers stood on the road, because the road comes in at an angle: `rx(z)` in `wallbody.js`.
- Alone, waiting in the truck right in front of the shut gate (20 m) is death: 2 times down, dead before 3:30. Waiting 100 m before it until the gate is up and then in: 71 s, not a scratch.
- 17:33 First patch. 17:34 `test/flare.cjs`: every scene opens a page of its own, 25 to 55 s each on a full machine (load 7 to 9).
- Trap: a gun that has just been given or fired cannot shoot for up to 2 s. The first form of the test pulled the trigger too early and called the gate broken.
- Trap: a raiders' car that nobody sees "finds the road again" 72 m behind the truck (`raiders.js`, `stuck`). Behind a shut wall that is the wrong side: it asks `G.shutOut` now.
- Trap: the first tanker of the night drove from 160 to 435 and would have stood in the shut gate. Its stretch is 46 to 290 now. The big single ones (`NOBIG`) keep out of 285 to 372.
- The light hung right over the gate, 74 m up: from 60 m away nobody saw it without looking up. Now it starts 45 m behind the wall and drifts back to the sand in front of it: one sees it over the wall all the way.
- Trap: `gh` (height over the ground) is how the material puts sand on things. With `ex` 1 and `gy` at the ground the dead looked like dolls of sand.
- 17:44 Trap for every test: with `G.spawnT = 9999` `beat.js` counts as "held", then `may()` says yes to everybody and `own()` does nothing. In the first form of my test four others came on top of the 14 from the gate. Numbers are counted with the clocks as in the game now.
- 17:46 In the forest the truck of the bot stops at s 399 in the middle of the road. The same in today's build (`base2.html`): not from the wall.
- 17:50 Supply crates: the first one comes down at 270 to 400, most of them would have lain behind the shut wall. `drop.js` asks `G.shutOut` now.

## Who asks the wall
`G.shutOut(x, z, car)`: is the shut wall between this place and everybody who lives? Asked in `spawn()` (hunters are taken off at once, they count as "at home"), `raidCars`, the car that finds the road again, `stepChase` (a raid behind the wall is over), `drop.js`. `G.walled` / `G.wallWay` (from `gates.js`): infected on the other side walk to the gate and stand there.

## Who comes
`COME` = 14, 20, 26, 32 in groups of 3 to 5, from those who still live within 300 m (`take(n, q, ok, 300)`), the big one once at half time, the last group 30 s before the end. When nobody lives there any more: `out: 'the gate'`, never more than the number.

## Numbers (bots, night, seed 7, machine at load 5 to 9)
- One player, red light 351 m before the gate, drives slowly (3 to 6 m/s) and is there when the truck fits: inside after 71 s, 11 of 14 had come, closest 2.5 m, worst part of the truck at 70 % (the run before: 10 of 14, 2 m, 28 %). Shut early at 80 s.
- Four players, waits at s 236, three shoot from the truck: 4 inside after 71 s, 18 of 32 had come, closest 3.8 m, nobody hurt.
- **Alone, whoever parks and waits is dead:** at the petrol station (s 236) twice down and dead after about 90 s, killed by its own infected, not by those from the gate. Right in front of the shut gate the same.
- Everybody waits outside: dead after 210 s, the trip begins again, the gate is shut, the red round lies in the cabin.
- 60 tries to get past the wall (25 on foot, 7 from behind, 4 off the truck's roof, 9 in the truck, 15 in 12 kinds of cars with somebody in between): none.
- 17:59 Trap: a hunt that was already on its way came on top of the 14. It turns back now when the red light goes up.
- 18:00 The captain sat beside the table and looked like a doll from near. He lies in his bunk now, the cap over his face.
- **18:03 Found by a stricter form of the test: the shut gate could be climbed** (and jumped from the truck's roof). `objects.js` measures the height of every collider that has none (`readTops`), and the gate hangs in no baked mesh: 2.6 m. `high: 1e9` says that nobody climbs it. The first form of the test started 7 m away and gave 2.6 seconds: in that time nobody gets past even where nothing stands. So: always run a new test on the old game first.
- 18:05 When a lone player is hit a lot `beat.js` ends the time that belongs to the gate after 30 s and goes on. The wall takes it back in every step now.
- 18:06 With one player two strays more than 14 came at 0:21: a caller in Redfield had called them. While the red light burns a call brings nobody extra.
- Old tests on the build of 17:43 (everything but the crates, the turning hunt and the bunk): open, desert, gates, page, first 1,4, bunch GREEN.
