# FEEL audit: driving, moving, shooting, fighting, pace (numbers, not opinions)

## STATE (read this first)
- **State:** working (started 2026-12-29)
- **Asked:** find out with numbers why driving, moving, shooting, fighting and the pace of a trip do not feel as good as in good games. Change nothing in the repository, report only. Owner's three complaints: how it LOOKS, how it FEELS, NOT FUN OR SCARY enough. So pace (how long nothing happens, how often a real scare or a decision comes) counts as much as driving and shooting.
- **Where:** own copy of the game in `/tmp/claude-0/s/931595994763/scratchpad/feel` (never touch /home/user/rust-rig). Scripts: `/tmp/claude-0/s/931595994763/scratchpad/notes/feel-scripts/`. Run: `NB=1 node <script>` (NB=1 = use the built page test/out/game.html). One browser at a time.
- **Done:** `drive.cjs` (acceleration, top speed, braking, circles, slide, lean, steering step for 3 trucks and 4 cars).
- **Done too:** `drivecam.cjs` (driver's camera, kerb, rough ground, field of view with speed).
- **Next:** `guns.cjs`, then `foot.cjs` (on foot + warning before an attack), then `pace.cjs` (dull stretches, scares, attacks per ten minutes, 1 and 4 players).
- **Skipped because of the usage limit:** crash into a wall (drivecam.cjs says "no wall found": the box it wants to move is not at s 1200; read from code instead).
- **Not sure:** nothing yet.


## 1. DRIVING (measured with drive.cjs, flat asphalt, full pedal, no upgrades)

| | Hauler (starter) | Sand Runner | Breaker | pickup | buggy | sedan | muscle |
|---|---|---|---|---|---|---|---|
| 0-50 km/h | **6.2 s** | 5.2 | 5.9 | 4.4 | 3.7 | 3.9 | 3.4 |
| 0-60 | 8.8 | 7.1 | 8.7 | 6.1 | 5.0 | 5.3 | 4.5 |
| 0-100 | **never** | never | never | never | never | never | 11.0 |
| top speed | **74** | 86 | 65 | 88 | 82 | 95 | 109 |
| braking 60 to 0 | 17.5 m / 2.1 s (0.86 g) | 17.5 | 16.6 | 15.2 | 15.1 | 15.7 | 16.3 |
| handbrake 50 to 0 | 28 m | 28 | 26 | 29 | 26 | 29 | 29 |
| rolling 50 to 25 | 17 s | 18 | 16 | 17 | 14 | 16 | 11 |
| circle at 20 km/h | 20.5 m wide | 20.5 | 20.4 | 11.8 | 9.8 | 11.2 | 11.6 |
| circle at 50 (really 42-49) | 42 m | 46 | 33 | 43 | 46 | 43 | 45 |
| circle at 80 | cannot | 110 m | cannot | 111 | cannot | 112 | 115 |
| most sideways g | 0.75 | 0.85 | 0.83 | 0.84 | 0.82 | 0.84 | 0.84 |
| lean in a long bend | 4.7 deg | 5.0 | 5.1 | 4.7 | 3.1 | 4.1 | 3.3 |
| lean in left-right-left at 60 | 7.8 | 7.8 | 9.3 | 9.8 | 8.7 | 8.8 | 8.1 |
| nose dips when braking / lifts under power | 1.2 / 0.9 deg | 1.2 / 1.0 | 1.3 / 0.9 | 1.8 / 1.3 | 2.0 / 1.6 | 1.7 / 1.1 | 1.4 / 0.8 |
| full stick at 40: nose turns at half / 90 % of the full rate after | 0.13 / 0.68 s | same | same | 0.13 / 0.32 | 0.12 / 0.23 | 0.13 / 0.32 | same |
| let go at 40: straight after | 0.45 s | 0.45 | 0.45 | 0.43 | 0.35 | 0.42 | 0.42 |
| turning rate at 65 with 10 / 33 / 66 / 100 % stick (deg/s) | 4 / 13 / 25 / 27 | same | - | 4 / 12 / 22 / 28 | 3 / 10 / 20 / 26 | 4 / 12 / 22 / 28 | 4 / 11 / 22 / 28 |
| handbrake + full lock 1 s at 50: slip angle, speed left, straight again | 31 deg, 60 %, 0.7 s | 31, 61 %, 0.7 | 33, 56 %, 0.6 | 23, 67 %, 0.6 | 43, 67 %, 0.8 | 23, 68 %, 0.8 | 23, 67 %, 0.9 |
| full lock + full pedal at 50: back steps out | **3 deg (never)** | 2 | 4 | 5 | 7 | 6 | 9 |

Speed each second, Hauler: 18 27 33 40 46 49 53 57 61 64 67 70 72 73 74. By chance also: 65 km/h into a parked raider car = 15 km/h left at once.

### Driver's camera (measured with drivecam.cjs)

| | Hauler | pickup (all cars) |
|---|---|---|
| eye moves in the cab: launch / braking at 50 / full lock at 50 | 2.1 / 2.3 / 2.4 cm | **0 / 0 / 0 cm (bolted to the car)** |
| eye turns in the cab: braking / bend | 0.7 deg down / 9.7 deg into the bend | **0 / 0** |
| horizon tips in a full-lock bend at 50 | 6.0 deg | 5.2 deg |
| field of view at 0 / 30 / 50 / 70 / 85 km/h | 67.8 / 67.8 / 68.0 / **68.2** / - | 67.8 / 67.8 / 67.9 / 68.1 / **68.2** |
| field of view the code wants at 70 | **+6.8 deg, the player gets +0.4** (bug: `p.sv` is used twice, by the speed stretch in main.js and by the scanner in players.js pose_, which pulls it back by 0.052 every frame) | same |
| 13 cm kerb at 40 | eye jolt 6.7 m/s2, no G.jx, no shake, no speed lost | 10.3 m/s2, same |
| shaking of the eye at 40: asphalt / sand / forest road / snow | 0.23 / 1.5 / 0.84 / 0.82 m/s2, quick pitch only 0.02-0.06 deg | 0.2 / 1.1 / 0.76 / 0.98, 0.01-0.08 deg |
