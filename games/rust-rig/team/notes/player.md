# STATUS (kept up to date, so that somebody else can go on from here)
- **State:** done (cut short because of the usage limit)
- **Asked:** look at Rust Rig as a player and art director, at least 25 pictures, find the BIG reasons why it does not look and feel good enough. For every weak thing: free model or recorded movement, or light, colour, arrangement?
- **How to go on:** `cd /tmp/claude-0/s/931595994763/scratchpad/player && nohup node test/out/camserver.cjs > test/out/camserver.log 2>&1 &` (one browser, port 8931), then `. test/out/c.sh`; `E "JS"` runs JS in the page, `S name.png` saves a picture. Helpers in `test/out/helpers.js` (H.area, H.stand, H.meet = enemy near you, H.at + H.ride = driving, H.cam = free camera). Close with `curl $C/quit`. `python3 test/out/lum.py *.png` measures brightness.
- **Done:** menu, film, yard, cab with 1, 2, 4 players, on foot in four areas, raider at 3, 7 and 10 m, runner and brute at 3 m, seven guns, aim, shot, reload, explosion, torch and headlamps measured on and off
- **SKIPPED, nobody has looked at it:** other cars three-quarter by lamp light, raider at 30 m, infected at 10 m, other gangs (timber, toll), snow storm, sandstorm, heavy rain, fire by itself, houses inside in snow and city, other menu pages, 2 players outside the desert, Low and Medium graphics, a real play session. MOVEMENT, SOUND, FUN and FEAR cannot be judged from still pictures.
- **Not sure:** marks for other cars and effects (seen only in passing / one explosion). Raiders in 54 and 55 were pinned to the spot by me, so their pose says nothing. The flame in 62 and the smoke in 63 are left over from my shot in 61, not a fault of the game. Fixes are proposals, none was tried.
---
# Player / art director look at Rust Rig (29 Dec)

All pictures: /tmp/claude-0/s/931595994763/scratchpad/notes/player/ . Graphics "High" (1600x900 drawn, shown at 1280x720) unless the name says so.
Marks 0 to 10 against real games sold today. FIX: M = free model would fix it, A = recorded movement, L = light, C = colour, P = placing/arrangement, T = better surface textures.

| Picture | Mark | FIX | What one sees |
|---|---|---|---|
| 01-menu.png | 6 | L | Type and layout are clear. Truck has a silhouette. But the scene is nearly black: the truck, the one thing to sell, is unlit; its headlamps are "on" and light nothing |
| 02-film-a.png | 5 | M P | Good framing, readable. Wreck has flat pale patches, houses are corrugated boxes, subtitle lies over the number plate |
| 03-film-b.png | 4 | L C | Bridge in yellow fog. Everything one brown, no depth, barrels are noise-textured pillars, sky is blurred noise |
| 04-film-c.png | 5 | A M | Infected readable as infected, faces skull-like. All stand in the same pose with the arms held away from the body, like dolls |
| 05-film-d.png | 4 | T M L | Sand = one noise carpet, stones = smooth potatoes, road flat blue. Car small and far, no menace. Hard vertical edge in the sky at x=1042 |
| 06-film-e.png | 7 | - | Best shot: warm lamps against blue night, clear signs, strong truck shape. Shows what the game could be |
| 07-film-title.png | 7 | - | Fine, plain |
| 08-yard-start.png | 6.5 | M | Readable, warm, trucks look good. The wrench hangs in the air: NO HAND. Floor relief looks like worms. Long sentence on top |
| 09-yard-workshop.png | 5 | M P | One corrugated texture on all walls, tools and boxes tiny and toy-like, engine glued to a yellow pole, bench with plain blocks |
| 10-yard-gunhouse.png | 4 | P M | The "gun shop" is an empty wooden barn, everything the same orange. Guns lie flat and tiny on a counter, none on the wall. No wow |
| 10-yard-gunhouse-door.png | 2 | T | Nose against a wall (this happens all the time in doors): relief full of square compression blocks |
| 11-yard-guns-counter.png | 5.5 | M | Clear to read. But shotgun shells as big as a pistol, glossy toy colours on realistic wood: two styles in one picture |
| 12-yard-gate-inside.png | 6.5 | - | Good stage: light on the gate, sign, dark around |
| 13-yard-clothes.png | 5.5 | M | Coats are padded bags without arms or folds, wood repeats |
| 14-yard-truck-34.png | 8 | - | THE TRUCK IS GOOD: paint, rust, hinges, stripes, number, thickness. Measure of quality for everything else |
| 20-cab-desert-1p.png | 7 | L M | Cab has style and weight, gauges readable. Road is only a small patch, sand grey, right arm a red felt sausage |
| 21-cab-forest-1p.png | 5.5 | L | 73 % of the picture darker than 32 of 255. House beside the road cannot be made out |
| 22-cab-snow-1p.png | 6 | L | Trees look good. Road has no edge and no tracks. (I first wrote that the headlamps change nothing on the snow. WRONG, measured: windscreen 74 with, 50 without, brightest tenth 205 against 92) |
| 23-cab-city-1p.png | 6.5 | L C | Fire barrel and enemy car give it life. The rest brown on brown |
| 24-crop-hands-mirror.png | 3 | M A | Hands on the wheel: grey lumps with pale finger tips, or a brown blob without fingers. Mirrors show the same empty gradient in snow and city |
| 25-cab-desert-2p.png | 8 | - | BEST PICTURE OF THE GAME: two friends in the cab, warm light, red coat, gauges. This is what to sell |
| 26-cab-forest-4p.png | 3 | L P | Four views, nothing readable: dragged player sees dark cloth, text lies on the gauges, back seats see dark trees |
| 27-cab-city-4p.png | 3 | L C | Brown fog: contrast between dark and light parts only 13 to 51 of 255. No road, no enemy, nothing to aim at |
| 30-foot-desert-house-out.png | 6.5 | T | Crooked garage has character. Ground one texture, no path, no tracks |
| 31-foot-desert-house-in.png | 4.5 | P M | Big empty shed, same sheet metal everywhere. Left arm = red felt sausage, mitten with one thumb |
| 32-foot-desert-ground.png | 5 | M T | Stones are smooth dark ovals, plant dissolves in dots near the eye |
| 33-foot-desert-plants.png | 5 | P | Bare hill, one odd rock, bat without a hand |
| 34-foot-desert-sky.png | 6 | - | Stars fine. Straight edge in the glow (look.js:35, star picture changes side of the cube) |
| 35 to 38 forest | 4 | L | 58 to 89 % of the points darker than 32 of 255. House cannot be made out. Trees and bark themselves are good |
| 36-foot-forest-house-in.png | 5 | P | Same wood on walls and floor, few things |
| 40-foot-snow.png | 7 | - | Red house on white snow, dark wood: reads at once |
| 41-foot-city.png | 6 | C | Good street and skyline, all of it one brown |
| 50-raider-7m, 54-raider-10m | 5 | M | Orange reads well from afar |
| 51-raider-from-behind-4m, 55-raider-3m | 4 | M | Close up: hood, cap and jacket one orange, like a diving suit |
| 52-runner-3m.png | 5.5 | M L | Face is truly nasty. Skin and shirt the same cream, black hole at the ribs |
| 53-brute-3m.png | 5 | M L | Big shape, but smooth clay, shirt painted on |
| 60-gun-pistol-aim.png | 3 | M A | Hands: black feathers and pink knobs, in the middle of the picture |
| 61-gun-shotgun-fire.png | 6.5 | - | Shot has force. Flame hides the target |
| 62, 63, 40, 41 guns | 7 | - | Guns have shape, parts, screws, lettering |
| 64, 65 explosion | 7 | - | Smoke and light on the ground good. Flying pieces are plain red lumps |
| T1, T2 torch on, off (measured only) | - | L | Clear desert: lower half 72 with, 68 without. Middle of the cone 91 with, 74 without |
| T3-snow-lamps-on.png | 8 | - | THE LIGHT TO AIM FOR: dark wood, white road in the lamps, nothing else |

## Small faults met on the way
- "Tap to break free" stays on the screen after a new start while somebody is being dragged: `p.dr` is only cleared in `release()` (players.js:1989), not in `resetPlayer`. Seen when my script started a new trip in the middle of a drag; in play that means leaving to the menu while dragged (not tried).
- Mirrors: `mirror.js` paints its own small picture (256 x 128). In snow and city it showed the same empty hill.
