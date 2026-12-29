# FEEL audit: driving, moving, shooting, fighting, pace (numbers, not opinions)

## STATE (read this first)
- **State:** done (2026-12-29), shortened because of the usage limit
- **Asked:** find out with numbers why driving, moving, shooting, fighting and the pace of a trip do not feel as good as in good games. Change nothing in the repository, report only. Owner's three complaints: how it LOOKS, how it FEELS, NOT FUN OR SCARY enough. So pace (how long nothing happens, how often a real scare or a decision comes) counts as much as driving and shooting.
- **Where:** own copy of the game in `/tmp/claude-0/s/931595994763/scratchpad/feel` (never touch /home/user/rust-rig). Scripts: `/tmp/claude-0/s/931595994763/scratchpad/notes/feel-scripts/`. Run: `NB=1 node <script>` (NB=1 = use the built page test/out/game.html). One browser at a time.
- **Done:** `drive.cjs` (acceleration, top speed, braking, circles, slide, lean, steering step for 3 trucks and 4 cars).
- **Done too:** `drivecam.cjs` (driver's camera, kerb, rough ground, field of view with speed).
- **Done too:** `guns.cjs` (kills, recoil, reactions, aim at the sky, stun-lock).
- **Done too:** `foot.cjs` (on foot, stick, aim help, warning before an attack), `pace.cjs` (bot, 1 and 4 players, four areas).
- **Done too:** `node test/first.cjs 1,4` (first minutes of a new player), comparison values (section 5).
- **Next:** nothing open for this audit. After a fix run the script named in the list in section 6 again.
- **Skipped because of the usage limit:** crash into a wall (drivecam.cjs says "no wall found": the box it wants to move is not at s 1200; read from code instead).
- **Not sure:** wind-up of roofer and hauler as a player sees it (script sees none, the code has 0.62 / 1.05 s); flare gun numbers (flares fly past low targets that are held still); share of fights for real people (bot drives 40 km/h, one seed per run).
- **Skipped:** crash into a wall (drivecam.cjs says "no wall found"), melee, raiders being hit, 2 and 3 players, rumble and sound with real hardware.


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

## 2. GUNS (measured with guns.cjs, 6 m, aimed at the upper body/head, no upgrades; time = shots x rate + reloads)

Shots / seconds to kill:

| gun | runner | roofer | watcher | brute | hauler (sign in front) |
|---|---|---|---|---|---|
| double barrel | 2 / 0.5 s | 2 / 0.5 | 5 / 5.2 | 12 / 13.5 | 23 / 29 |
| pump shotgun | 2 / 0.8 | 2 / 0.8 | 4 / 2.4 | 11 / 12.6 | 21 / 25 |
| pistol | 3 / 0.4 | 5 / 0.8 | 12 / 3.5 | 33 / 10.3 | 60 / 18 |
| revolver | 1 / 0 | 2 / 0.4 | 6 / 2.1 | 15 / 9.9 | 29 / 20 |
| submachine gun | 4 / 0.3 | 8 / 0.6 | 21 / 1.7 | 57 / 8.6 | 105 / 14.5 |
| rifle | 1 / 0 | 3 / 0.4 | 7 / 1.3 | 17 / 5.6 | 32 / 11 |
| hunting rifle | 1 / 0 | 1 / 0 | 2 / 1.2 | 5 / 7.5 | 10 / 16 |
| crossbow | 1 / 0 | 1 / 0 | 3 / 4.2 | 6 / 10.5 | 12 / 23 |
| lmg | 2 / 0.1 | 4 / 0.3 | 9 / 0.8 | 24 / 2.3 | 45 / 4.4 |
| turner | 1 / 0 | 2 / 0.5 | 5 / 1.9 | 14 / 7.4 | 26 / 16 |
| flamer | 7 / 0.5 | 7 / 0.5 | 21 / 1.8 | 37 / 3.2 | 36 / 3.1 |
| **nailer** | 10 / 1.2 | 22 / 2.7 | 60 / 11.7 | 165 / 33 | **not in 25 s** |
| **flare gun** | 19 / 36 | no | 33 / 64 | 52 / 102 | 62 / 124 (flares fly past low ones; stray and crawler never died) |

- **Every bullet looks the same on the target:** body moves at most **16 cm with all bullet guns, nailer (8 damage) = hunting rifle (240 damage)**. Only the two shotguns throw it down (157-169 cm). Reaction starts in the same frame as the shot (good). Sound of the hit: one `S.thud` for everything, no hit marker, no hit-stop anywhere in the code (grep: 0 places).
- **Recoil:** only upwards, comes back completely by itself: double barrel/shotgun 7.4 deg, hunting rifle 6.7, revolver 4.2, turner 2.7, rifle 2.3, flare 2.3, pistol 1.3, lmg 0.9, crossbow 0.7, smg 0.4, nailer 0.3. 90 % gone after 0.08-0.25 s, 0 deg stays, sideways 0-0.3, eye moves 0 cm, screen shake 0 with every gun. Full auto: smg climbs 0 deg.
- **Height of the aim does not matter:** pistol at a runner 8 m away: 35 damage level, 35 damage aiming 70 deg into the sky, 35 damage aiming 65 deg into the ground.
- **How far beside it still hits:** pistol 0.5 / 0.8 / 1.3 m beside at 3 / 8 / 15 m; rifle 0.4 / 0.7 / 1.0; shotgun 0.9 / 1.8 / 3.1; smg 0.6 / 1.0 / 1.6.
- **Any gun freezes a runner:** in 2 s it comes 8.1 m nearer when nobody shoots, **0 m** under fire of smg, pistol, rifle or lmg.

## 3. PACE OF A TRIP (measured with pace.cjs: the test bot drives about 40 km/h, one road, one seed per run; "enemy" = one that hunts within 25 m, raider in a fight within 45 m)

| | 1p desert | 1p forest | 1p snow | 1p city | 4p desert | 4p forest | 4p snow | 4p city |
|---|---|---|---|---|---|---|---|---|
| seconds played | 127 (died) | 170 | 75 (died) | 170 | 130 | 130 | 130 | 130 |
| **enemy on them** | **72 %** | 63 % | 76 % | **94 %** | 74 % | 85 % | 60 % | **96 %** |
| a scare is playing | 8 % | 5 % | 10 % | 3 % | 9 % | 2 % | 7 % | 0 % |
| job on foot, no enemy | 1 % | 19 % | 3 % | 0 | 4 % | 7 % | 31 % | 0 |
| **nothing at all** | 19 % | 13 % | 11 % | 3 % | 12 % | 6 % | 3 % | 3 % |
| longest nothing | 16 s (start) | 7 s | 3 s | 4 s | 11 s (start) | 6 s | 3 s | 4 s |
| longest without enemy or scare | 16 s | 14 s | 3 s | 4 s | 11 s | 6 s | 26 s | 4 s |
| fights: how long each | 84, 20 s | 31, 69, 3, 28 | 37, 20 | **166** | 44, 58, 4 | **124** | 49, 23, 10 | **126** |
| scares per 10 min | 19 | 14 | 16 | 3.5 | 18 | 9 | 18 | 5 |
| enemy near stands still for no reason | 6 % | 20 % | **47 %** | 10 % | 20 % | 1 % | 22 % | 7 % |
| within 3 m: mean / most | 0.6 / 3 | 0.4 / 5 | 1.2 / 4 | 0.3 / 2 | 0.04 / 1 | 0.06 / 2 | 0.9 / 3 | 0.2 / 2 |

**So the trip is not empty, it has no rhythm:** an enemy is on them nearly all the time, at a low level (mean under 1 within 3 m), and there is hardly ever a quiet half minute. That is why it does not get scary: nothing to wait for. The quiet that the hunts plan (monsters.js:2337, 123-195 s alone) is filled up: chase.js:164 stops sending only while a hunt is in 'quiet' or 'attack', so it sends its runners exactly in the calm phase that should be the rest.
Not sure: a person drives faster than the bot (it does 40 km/h) and shoots better, so the real share is lower. One seed only.

## 4. ON FOOT AND ENEMIES (measured with foot.cjs)

- walk 3.2 m/s (90 % after 0.25 s), run 6.7 m/s: **90 % only after 1.35 s**, 4.3 m/s after 0.25 s; stops from running in 0.30 s / 0.64 m; the other way round after 0.12 s; aiming 1.97 m/s. Backwards and sideways as fast as forwards (3.2).
- jump 0.86 m, 0.63 s in the air, top after 0.33 s.
- right stick: nothing below 0.16-0.2, 0.3 = **4 deg/s**, 0.5 = 25, 0.7 = 64, 0.9 = 120, full = **155 deg/s** (half turn 1.16 s), up-down 96. No extra speed at the edge. Left stick/steering: straight line from the dead zone: 0.3 = 0.17, 0.5 = 0.40, 0.7 = 0.64.
- aim help: the view turns **by itself, nobody touching the stick**: enemy 10 deg beside at 10 m: 4.9 / 7.4 / 9.3 deg after 0.25 / 0.5 / 1 s. At 20 deg beside or 30 m away: nothing. Aim button: there at once (0.25 s).
- warning before the first blow (player stands still and looks at it):

| | first blow after it is within 4 m | wind-up |
|---|---|---|
| runner | 0.53 s | **none: damage in the tick it is near enough** |
| stray | 0.42 s | 0.72 s rush |
| crawler | 0.72 s | **none, grabs** |
| roofer | 0.20 s | script sees none; code: crouch 0.62 s before the jump |
| brute | 1.13 s | 0.75 s |
| hauler | hits from further away | script sees none; code: 1.05 s. NOT SURE |
| digger, watcher | no attack on somebody who stands still in 25 s | - |

### First minutes of a new player (test/first.cjs, after a film of 39 s)

| | 1 player | 4 players |
|---|---|---|
| truck is whole | 168 s | 101 s |
| out of the gate | 198 s | 130 s |
| **first enemy** | **209 s** (248 s with the film) | **141 s** (180 s) |
| petrol station | 249 s | 183 s |

This is the longest stretch without danger in the whole game, and it is the first impression.

## 5. WHERE THE COMPARISON VALUES COME FROM
- Rest between fights: the director of Left 4 Dead goes through Build Up, Peak, Relax ([Valve wiki](https://developer.valvesoftware.com/wiki/L4D2_Director_Scripts)). Relax 30-45 s and peak 3-5 s: from memory of Booth's talk ([slides](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf)); the site is blocked here, **not checked**.
- Hit pause, camera kick, permanence: list of tricks from Vlambeer's talk "The art of screenshake" ([breakdown](https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects)). The lengths in the list below are my judgement.
- Warning before a blow: a player's count of about 20 frames (0.33 s) for the fastest attack in Elden Ring ([thread](https://steamcommunity.com/app/1245620/discussions/0/3719440044270966891)), weak source; 60-100 ms input delay in Dark Souls 3 ([article](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3)).
- Everything else (acceleration, camera, stick, recoil): my judgement.

## 6. TEN THINGS, WORST FIRST (now -> aim, where, proof)
1. No rest between fights: enemy on them 60-96 % of the time, city 166 s without a break -> under 50 %, a quiet 30 s after each fight. chase.js:163-164, monsters.js:2337-2440. pace.cjs.
2. First enemy after 209 s alone / 141 s with four -> a first scare within 60 s. yard.js:100. test/first.cjs.
3. Runner and crawler: no wind-up -> 0.4 s. monsters.js:1043. foot.cjs.
4. Any bullet stops a runner for 0.45 s: 0 m nearer in 2 s (8.1 without) -> 4 m or more under smg fire. monsters.js:398. guns.cjs "lock".
5. Every bullet gives the same reaction: 16 cm from nailer to hunting rifle, one thud, no hit marker, no hit pause -> three grades, own sounds for hit, head and kill. monsters.js:396, 338, 349; body.js:5150. guns.cjs "one".
6. Speed is not felt: view +0.4 deg at 70 km/h, the code asks for 6.8. main.js:1446 and players.js:5148 use the same p.sv. drivecam.cjs "fov".
7. Car camera bolted: 0 cm, 0 deg -> about 2 cm and 6-9 deg like the truck. players.js:4869. drivecam.cjs pickup.
8. Recoil only up, gone after 0.08-0.25 s, no shake, eye 0 cm. players.js:1484, 4994. guns.cjs "one".
9. Aim up or down does not matter: 35 damage into the sky. players.js:1570. guns.cjs "sky".
10. Hauler: 0-50 in 6.2 s, 60 to 70 takes 3 s, full pedal never moves the back (3 deg). truck.js:178. drive.cjs.
