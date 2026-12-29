# F1: the truck feels strong and heavy

**State 29 Dec: built.** What came out differently after the review stands at the end.

Written 29 Dec 2026, 16:35 UTC. The owner: "How it feels". Where it comes from: `team/notes/feel.md` (driving measured), points 7 and 10 of its ten worst things.

## What is wrong today, measured
| | Today | Why (file) |
|---|---|---|
| 0 to 50 km/h | 6.2 s, and flat: 18 27 33 40 46 49 53 km/h after each second | first gear ends at 17 km/h, the pull is a quarter after five seconds (`truck.js` GEAR, `drive.js` gears) |
| A gear change | nobody feels it: the engine goes on pulling with 40 % | `drive.js`: `b.t > 0 ? 0.4 : 1` |
| Foot off the pedal | from 50 to 25 takes 17 s, the truck rolls like on ice | engine brake 0.27 m/s2 |
| The engine | two plain tones (saw and square) behind one filter, the same with the pedal down and up | `sound.js` engine() |
| Other cars | three plain tones | `sound.js` car() |
| Head of the driver in a car | bolted on: 0 cm, 0 degrees | `players.js` mode 'car' has no `sk` and no `bend` |
| A kerb of 13 cm at 40 km/h | no jolt, no sound of its own | only hits and falls set `G.jv` |

Good already and not touched: top speed (74, the road is only 1.7 km long), brakes, steering, sliding with the handbrake.

## What we build
**1. Start and gears** (`truck.js`, `drive.js`). Longer first gears and more pull: `top [6.2, 10.8, 15.4, T.top + 0.9]`, `F 21500`, back `[6.4, 14500]`. A gear change cuts the pull to 8 % for a quarter of a second, then it pushes again. Engine brake twice as strong. Worked out before with the real gearbox code: 0 to 50 in 4.2 s, 0 to 70 in 8 (12 today), top 75, 50 to 25 in 8 s.
**2. A real engine sound** (new `src/motor.js`). Not a tone but what an engine is: puffs of exhaust, one for each cylinder, slightly uneven, that go through pipes with a fixed ring of their own. Made by code once at the start (nothing to download), played faster with the revs.
 - Two layers: pedal down (bright, hard) and pedal up (dull, soft, now and then a pop). Clatter of the valves when idling.
 - Four engines, four characters: old (six in a row, tired), van (four, thin), bus diesel (six, slow, knocks, whistle of the turbo and a hiss when you let go), V8 (eight, uneven burble).
 - Raider cars get the same with fewer parts, from where they are.
 - Not louder than today when idling. With the pedal down 3 dB more at most: **the night has to stay audible**, that is where the fear is.
**3. The head** (`players.js`). In cars the same springs as in the truck (forward when braking, back at the start, to the side in a bend) and the look into the bend. In the truck a third more than today, never more than 5 cm.
**4. Bumps.** When a wheel is pushed up fast (kerb, hole, body, plank): a jolt by how fast, a thud under that wheel, and what is loose in the truck rattles. Limits, so that rough ground is not a drum roll.
**5. "Less movement"** (option): no head movement, jolts at 30 %, as today.

## The test, red today: `test/drive.cjs`
0 to 50 under 5 s, top speed 72 to 78, the pull has a gap at each gear change (under 15 % for 0.15 s or more), 50 to 25 in 7 to 11 s; the same for the other two trucks within their own limits; head in a car moves 2 to 5 cm when braking hard, 0 with "Less movement"; a kerb at 40 gives a jolt, asphalt none, rough ground not more than three in a second; the engine drawn into a buffer: puffs in the right number for the revs (within 3 %), brighter with the pedal down than up, loudness against today at most +0 dB idling and +3 dB full, no click, nothing over full scale; twelve sounds less than 2 ms to make.

## Not to break
`trip` (the bot drives the whole road, all areas), `gates`, `camp`, `jumps`, `feel`, `first`, `again`, `bench`, `sounds`. The way up icy hills and out of mud. Fuel for the whole road. Harpoon and winch. Raider cars that chase the truck: they have to keep up with the stronger start.

## What could go wrong
- More pull means wheels that spin in sand and on ice: wanted (dust, sound), but nobody may get stuck who did not before.
- Four players hear one mix. The engine must not cover steps behind somebody on foot: it gets quieter with the distance of the nearest ear, as today with `S.ke`.
- Old sounds that know the revs (`REV()`), the radio and the mix for the hunt stay as they are.

## Order
1 and its test, then 2 with a sound file "old, new" for the owner, then 3 and 4. Each step tested by itself.

## Review (a critic, 29 Dec) and what became of it
All eight points taken: 1 the shared picture of two in front moves too (`main.js` cabView). 2 jolts belong to the vehicle, the truck no longer shakes somebody in a car. 3 the stronger engine brake is only for the truck, and never more than half of what a tyre holds. 4 raiders at the wheel pull 1.35 times. 5 whoever hangs on the bonnet is shaken off only by braking and turning. 6 no gear change up when the next gear could not pull it. 7 the engine knows distance, side, cab and the silence before a hunt; no bangs in that silence. 8 loudness is compared where steps are, 500 to 4000 Hz: the first try hid them (2 dB), now 9 dB, measured over twenty steps (one step alone is 2 dB up or down by luck, which made the test red once).
Different from the plan: idling is quieter than before, not the same. A jolt goes into the neck of each one, not into `G.jv`. Rough ground alone gave no jolt at all in the test (0 in 90 m), only edges do.
**Not checked:** how it sounds (nobody here has ears), a real controller, ice with the foot off, a long trip with four people.

## A breaker (29 Dec): nothing that must be fixed
Tried and not broken: six trips with four engines and 12 cars (no bad number, no pile-up of sounds), 12 pictures a second, turned over, moved, a new trip; steady driving from 10 to 50 without changing gear all the time; top speed in three areas as before; rocking out of mud in 8 s (14 before); a snow hill of 26 % (stuck before); foot off on ice; raiders in four chases (32 crashes, 30 before).
Fixed after it: the engine went on in the pause and on the last screen, and so did wind, rain, tyres and fire, since long before: the next picture turned on again what `pause()` had turned off. `test/drive.cjs` looks at it now.
Left as it is: the handbrake on ice at 45 km/h turns the truck 31 to 49 degrees, before 27 to 39.
**Not checked by it:** winch, top speed in the city, raiders against a player's car, bullet against cross, rails, bridges and rubble; its numbers for the cost of a turn contradict each other. Its notes: `team/notes/breaker-f1.md`.
