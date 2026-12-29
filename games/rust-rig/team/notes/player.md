# STATUS (kept up to date, so that somebody else can go on from here)
- **State:** working
- **Asked:** look at Rust Rig as a player and art director, at least 25 pictures, find the BIG reasons why it does not look and feel good enough. For every weak thing: would a free model or a recorded movement fix it, or is it light, colour or arrangement? Final answer: table of marks, ten biggest reasons (picture, cause in code, root fix), three things not to break.
- **How:** one browser that stays open. Start: `cd /tmp/claude-0/s/931595994763/scratchpad/player && nohup node test/out/camserver.cjs > test/out/camserver.log 2>&1 &` (port 8931). `curl $C/eval --data-binary "JS"` runs JS in the page, `curl "$C/shot?f=name.png"` saves into notes/player/, `/size?w=&h=` changes the window, `/quit` closes it. Helpers in `test/out/helpers.js` (H.go, H.put, H.live, H.draw, H.cam = free camera).
- **Done:** menu and film (01 to 07), yard (08 to 14), cab with 1, 2 and 4 players (20 to 27)
- **Next:** on foot in the four areas (30 onwards): ground, house outside and inside, plants, sky
- **Not sure:** nothing yet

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
| 22-cab-snow-1p.png | 6 | L | Trees look good. Headlamps change nothing on the snow. Road has no edge and no tracks |
| 23-cab-city-1p.png | 6.5 | L C | Fire barrel and enemy car give it life. The rest brown on brown |
| 24-crop-hands-mirror.png | 3 | M A | Hands on the wheel: grey lumps with pale finger tips, or a brown blob without fingers. Mirrors show the same empty gradient in snow and city |
| 25-cab-desert-2p.png | 8 | - | BEST PICTURE OF THE GAME: two friends in the cab, warm light, red coat, gauges. This is what to sell |
| 26-cab-forest-4p.png | 3 | L P | Four views, nothing readable: dragged player sees dark cloth, text lies on the gauges, back seats see dark trees |
| 27-cab-city-4p.png | 3 | L C | Brown fog: contrast between dark and light parts only 13 to 51 of 255. No road, no enemy, nothing to aim at |
