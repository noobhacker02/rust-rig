# STATUS (kept up to date, so that somebody else can go on from here)
- **Job:** H1, own hands and arms, hands of friends and raiders. Step 1 = pictures of today, a trial, PLAN_HANDS.md. Step 2 only after the answer of whoever leads.
- **Where:** my own copy /tmp/claude-0/s/931595994763/scratchpad/h1/games/rust-rig (never commit). Scratch: /tmp/claude-0/s/931595994763/scratchpad/h1-work/
- **Done:** read the papers and the code (causes below). `test/handview.cjs <name>` takes 7 pictures + sheet + cut-outs in about 90 s (while other tests run). Pictures of today: test/out/hands-old.jpg, hands-old-cut.jpg, folder test/out/hands-old/. Licence read.
  `tools/hands.mjs "<Male_Ranger.gltf>" out.json` = the artist's right hand (glove + fingers) fitted to our 17 bones, glove with thickness and hems, cuff and strap, own unrolled picture (UV), distances to seams. 1441 points, 2164 triangles.
  `src/handskin.js` = paints the surface once on the graphics card (1024 x 1024, two pictures: slopes+pad+roughness, colour+shade): nothing of it in the download. `finer()` = 4 times the triangles for the own view (8656).
  Look at it without the game: h1-work/tools/view3.mjs (`node tools/view3.mjs view/new5.json view/p1.png dorsal|fist|poses|maps`). First picture: h1-work/view/p1.png: this is a real hand at last.
- **In my copy now (trial, works in the game):** `assets/hands.bin` (62,869 bytes, written by tools/hands.mjs), `src/handskin.js` (painter for glove, skin, sleeve = 4 pictures in one stack, `sleeve(up)` = shape with folds, `finer`), switch in `src/body.js`: `globalThis.OLDHANDS = true` before loading gives today's hands (`OLD=1 node test/handview.cjs old`). body.js: `newHand`, `newArm`, `dress`, `HANDCO`; shader branch for aMt.z < -0.5.
  Pictures: test/out/hands-new.jpg, plain light: h1-work/view/a1.png (`node tools/view4.mjs view/a1.png arm|dorsal|poses`).
- **Also done:** handview.cjs starts every picture with the same luck; friend and raider now compare. No bare stump at the wrist (body.js 888), hands of raiders no longer painted in the colour of the gang (gangGeo). `test/arms.cjs` = first version of the new test (red on today's hands, that is the idea). Sheet: h1-work/tools/pair.sh old new <out.jpg> -> test/out/hands-old-new.jpg.
- **Measured with the trial:** arms.cjs: today RED (4 wrong), trial GREEN. grip.cjs (13 guns, own view, bodies, raiders): 10 guns fine, RED on three: flare gun 9.9 mm in (today 3.4; limit 6), sniper with everything built on 7.7 mm (today 5.9), sawn-off on a body touches with 4 % (today 6, limit 5). Meshes the same (own arms 12, body 7). Triangles own arm 12904 (8090), upper arm 2520 (3232), body 49431 (50173). Time of a picture with 4 people, drawn by the processor: 3.84 s and 3.84 s, scatter 3 %: no difference to be seen, 0.3 ms cannot be proved here. Not run: hands, blow, limbs, racks, give, clothes, bench.
- **PLAN_HANDS.md is written** (in my copy). Sheet with 8 views done: test/out/hands-old-new.jpg.
- **Next:** report handed back, STOP. Step 2 only after the answer (order of work: PLAN_HANDS.md, last part). arms.cjs run last on both: today RED (4 wrong), trial GREEN. No program of mine is running.
- **Not sure:** texture units (10 today, 16 is the limit on Windows; I add 2). Time of painting on a weak card.
---
# What I found
## Causes in today's code (src/body.js)
- `handMesh` (5609): capsules melted together on a 4.9 mm grid: no knuckles, no nails, no creases, no seam. 
- `fpGeo` paint (5715): glove colour 0.032 0.027 0.022 = nearly black, nothing can be seen on it.
- Shader `bT` (3060): noise is laid on from two sides only (x and z, made for standing bodies). On a lying arm the top and the underside are stretched: that is the "black feathers" and the "felt".
- `fpGeo` sleeve (5765): one cone 7 to 12 cm thick with a sine of 4 mm: the "sausage". `fpUpper` the same.
## Free model
- Licence, `License_Standard.txt` in the pack: "License: CC0 1.0 Universal (CC0 1.0) Public Domain Dedication https://creativecommons.org/publicdomain/zero/1.0/ ... Models by @Quaternius". No "mixamo" in Male_Ranger.gltf, Male_Peasant.gltf.
- Male_Ranger right hand: glove 538 points 850 triangles (own mesh, edge at the fingers), fingers with nails 603 points 940 triangles, at most 4 bones a point. Male_Peasant: the same hand bare, with forearm.
- Theirs to ours: x = their y, y = their z, z = their x (right hand, from the wrist). Palm 75 mm between first and last knuckle (ours 59.5), finger lengths 93 104 100 84 (ours 81 90 86 71), thickness about 1.15 of ours.
- Their textures are too coarse for the own view (a finger = 93 x 63 points), so we make our own.
- Fit: lengths theirs to ours, index 32.6/27.9/32.5 to 37.7/23.9/19.8 mm and so on: last joints get squeezed to 0.6, that is why nails are painted, not modelled.
- Units: body shader 10 pictures today (boneTexture, tN, envMap, 1 moon, 6 spots). Own hand+sleeve 8090 triangles, upper arm 3232, both hands of a body 5478, body 50000 to 60000.
- `rig.level` wants a number (2 = High), not a word. Kernel killed a process for lack of memory once: only one browser at a time.
- The friend in my picture DID hold the shotgun all the time: our own wrench hid the barrel. Now the friend is turned the other way.
- A finger tip comes through the rubber grip of the wrench, today too (orange spot in wrench.png). For step 2.
- Page: 4,293,656 bytes before, 4,399,388 with the trial (old code still in it): 106 KB more. New texture stack = 1 more unit (11), 1024 x 1024 x 4 = 22 MB on the card with small copies.
- At 1.5 m a hand is 40 points high: the speckle there is the film grain of the game, not the texture.
- "Feathers": bT lays noise on with (z, y + 0.6 x): where the surface rises at 31 degrees that number does not change across it, so every dot becomes a line.
