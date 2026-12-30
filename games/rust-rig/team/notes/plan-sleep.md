# Plan: rest, sleep and saving (part 17, step 10). 30 Dec 2026, 17:15 UTC, by the lead. Not built yet

**The owner's words:** "you can rest and sleep like dying light, take reference of ... how the environment is from dying light, in depth" and "as more as you like" (a trip as long as you want).
**What that means for whoever plays:** a house you made safe is yours for the night. You lie down, the light runs over the wall, you wake up when it is day. And the trip is saved: tomorrow evening you go on from that bed.
Read before: `PLAN_OPEN_17.md` part e and the critic's table on top. What stands here wins.

## What you see
1. **The bed says what is missing.** Look at it: "Hold: sleep until morning" (by day: "Hold: rest until evening"). If it does not work it says why, one reason at a time, the most important first:
   | Text | When |
   |---|---|
   | "Not while they hunt you" | somebody hunts one of you, or has seen you in the last 10 s |
   | "Something in here is still moving" | an infected or a raider in this house, asleep or not |
   | "A door stands open" | any door of this house is not shut |
   | "Player 2 is still outside" | somebody who lives is not in this house. Whoever lies on the ground outside counts too |
2. **Lying down** (3 s of holding, a movement and no bar): the view sinks, turns onto the side, one sees the pillow and the wall. A friend sees you lie on your side. The others in the house sit down against a wall, wherever they stand, weapon across the knees.
3. **Time runs** (7 s): the eyes close halfway, light and shadow of the window run over wall and ceiling, wind and birds in fast motion. Then black for one second.
4. **Waking:** the light of the morning (or the evening), a breath, health full. A small line: "Morning. Saved", below it what the place is called. Where you lay is where you get up.
5. **The next evening:** the first button of the menu reads **"Go on"**, below it small "The desert, second morning, at the caravan". Second button: "New trip".
6. **Everybody dead:** "You wake up where you slept last", with what you had then. Never slept: as today.

## The rules
- Sleep ends at the next change: night to morning (`clock.t` = 18.6, the first sun), day to evening (33). In the morning and in the evening one can sleep too, to the change after. The yard has no bed and no clock: no sleep there.
- **It is not a pause button.** One can sleep once for each half day (night, day). Else: "You are not tired".
- **The night knows you are there.** At most once a night, never the first time somebody sleeps in a trip, never when nobody is left within 100 m of the house (`src/bunch.js` knows): at about three in the morning you wake up because something walks round the house. Steps along the wall, nails on the wood, then it bangs on the door you shut, three times (the bangs of `src/visit.js`). It does not come in as long as nobody opens. After 20 s it goes, or somebody opens and shoots it. Then: "Hold: sleep on". Nobody dies asleep, nobody is grabbed in bed, and there are always 6 s between the first sound and the first body.
- What makes that night certain instead of one in three: the truck's lamps are on, or a lamp burns at the window. A line says it once in the morning: "The light brought them".
- Sleeping counts as time for the places (`bunch.js`): they fill up again as if one had been away, but nothing within 300 m of the bed.
- While time runs the game stands: no enemies move, no truck, no fire goes out.

## What is saved, and how
One thing in the browser's memory, `rust-rig-trip`, written only when somebody sleeps (and when a zone is through). About 5 kB. Written by one file, new: `src/trip.js`, with `pack()` and `unpack()`, so that nobody else has to know what is in it.

| What | How | Where it is today |
|---|---|---|
| version | a number in the file and the count of `INTER`, `ITEMS` and `CAMPS`. Anything different: the save is not touched, the menu offers only the start of that zone with your things | |
| zone, road, night, which build of the yard | `G.stage`, `G.road` (the same number deals the same road), `G.night` | `deal.js`, `main.js` 411 |
| clock | `CLOCK.t`, `CLOCK.n` | `clock.js` |
| truck | place and direction, `TR.fuel`, `TR.batt`, health of every part, `TR.gone`, wheels, upgrades, engine, look, what lies in it | `resetTruck(s, {at, fuel, batt})`, `save()` in `gear.js` 1713 |
| your car | the same for `TR.ghost` | `keptRide()` |
| each player | clothes, guns with what is in them, bag, health. **Who sits there next time may be fewer or more:** the things of a missing player lie in the truck's box | `kitOf()` |
| places | for every one in `B.all`: `full, home, dead, back, away`. After loading as many stand there as were left: first `resetBunch()`, `stageM()`, `fillBunch()`, then take away the dead ones | `bunch.js` |
| boxes, wrecks, pumps | the numbers of all `INTER` with `used` or changed `fuel` | `resetUse()` in `gear.js` 1692 |
| things on the ground | for every one in `items`: gone, or where it lies when that is not its home | `story.js` 135 |
| the map, what we know, the red round, the gate | `G.chart`, `G.known`, `G.redStar`, `G.wall` (jobs A and B of 30 Dec: look how they keep it) | `map.js`, `wall.js` |
| doors | nothing: they are as at the start, those of the house you sleep in are shut | |

**Order when it is loaded:** as in `start(k)`, with the same road, then the save on top, last the players at the bed. Nobody in the picture for the first 5 s.
**Danger:** a half save is worse than none. So: write it whole into one string, read it back, compare, only then it counts. The one before stays as `rust-rig-trip-old` and is used when the new one cannot be read.
Private window or a page inside another page (the owner's link!): there the browser may keep nothing. Then the menu says so before the first sleep: "This page may not save. Open the file itself to keep a trip". **Look first how it is in the artifact: `test/frame.cjs`.**

## Files
`trip.js` (new), `sleep.js` (new: lying down, the light that runs, the visitor), `gear.js` (the bed at 1456 becomes a call), `main.js` (`start`, menu, `G.finish`), `shell.html` (one button and a line), `clock.js` (`runTo(t, seconds)`), `bunch.js` (pack and unpack of its table). Not: `story.js`, `monsters.js`, `leaves.js`, unless one line.

## Proof, red today: `test/sleep.cjs`, each part under a minute
1. **bed:** in the caravan, door shut, nobody there: holding brings the clock to the morning, health 100, picture at least three times as bright, the save is there. Each of the four reasons: it refuses and says it
2. **again:** page loaded anew, "Go on": same place within 1 m, same clock, the same 27 numbers of the places, used boxes used, an engine that lay on the ground lies there, petrol within 0.1 l, guns and bag the same. Then once more with four players instead of one, and one instead of four
3. **bad:** save cut in half, save of another version, memory switched off: the game starts, says something, no error
4. **visitor:** forced: 6 s from the first sound to the first body, nobody loses health behind the shut door, opening it brings him in, he can be shot, "sleep on" works
5. **dead:** all dead after a sleep: you wake in the bed with what you had then
And a trip of 20 minutes by the bot with three sleeps: the sum of `bunch.cjs` never breaks.

## What is left out on purpose
A plank under the handle, boards for windows, beds you carry, hunger. The three bangs and the shut door are enough to be afraid.

## Questions for the critic
1. What did I forget that a trip consists of? Look through `loadStage`, `start` and every `reset…` they call: what of it can be seen by a player and is lost?
2. Is "one infected in this house, asleep or not" fair, when one lies dead-still under a bed and nobody finds it?
3. Is the visitor frightening the third time?
4. Too much for 70 minutes? What would you leave out?
