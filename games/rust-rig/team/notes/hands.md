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
---
# STEP 2 AND ON (second helper, began 29 Dec 16:07 UTC; budget about 90 minutes)
- **16:24 Grips done for 13 guns.** New `tools/fit.cjs` (closes the real hand mesh, 1441 points, on a solid by least squares, 26 numbers) and new `tools/grips.cjs` (recipes: right hand on a handle, left `over` it on pistols, `under` a fore-end, round a `post`). `node tools/grips.cjs pistol` = 5 s; solids lie in test/out/things (NEW=1 reads them from the game again). The old tube version is gone, old grips kept in h1-work/grips-old.js.
  `tools/solid.cjs`: new `field(grid)`, so that a solid can be kept on the disk.
  Look at a grip without the game: `cd h1-work/tools; NODE_PATH=$NODE_PATH:<h1>/games/rust-rig/node_modules node all1.cjs pistol,smg ../view/x.png` (4 sides each).
  Measured with the real hand: depth 1.9 to 4.1 mm (limit of grip.cjs 6), pads touch. Before: up to 9.6 mm, and left hands on pistols hung 1 to 3 cm beside the gun.
- Shapes of everything else that is held: h1-work/tools/dumpthings.cjs (guns, tools) -> h1-work/things.
- Old pictures: always from h1-work/game-trial.html with OLD=1 (that build has the switch AND the old grips), so the switch can go out of the code at the end.
- **16:29 All 16 guns done** (also mounted, cannon, launcher: a fist round each spade handle). New rules in fit.cjs: a finger tip never bends clearly more than the joint before it, `wrap` = fingers that must go round the handle (before that the middle finger of the pistol lay along the trigger guard). grip.cjs in the running game: pistol, revolver, flaregun GREEN (deepest 3.8 mm). The other ten are running, result in h1-work/log-grip.txt.
  Careful: grips.cjs opens the game for guns whose solids are not in test/out/things (about 20 s a gun, more than one gun does not fit in 60 s).
- The browser of `node test/out/serve.cjs` (pid 12134) belongs to the helper in scratchpad/l1, not to me. Do not stop it.
- **16:34 grip.cjs:** rifle, sniper, crossbow, nailer, turner, pistol, revolver, flaregun GREEN with the new grips. sawn, shotgun, smg ran into my 75 s limit (not tested yet, run them in twos). flamer was RED with 8.4 mm: measured with h1-work/tools/whodeep.cjs, it is the METER on the left hand (p.met), which is hidden while a gun is up. The test counted hidden things. Fixed in grip.cjs (`see(o)` for every mesh), no limit changed. The real left hand on the flamer: 5.6 mm (limit 6).
- **Sleeve rewritten** (FOLDS in handskin.js: 13 + 6 folds instead of 17 + 8, each with its own bow and a steep side, creases without order instead of the even ripple). Not looked at yet.
- **Holds for things, in the code but without data yet:** `g.hold(id)` in fpHand (body.js) = fitted pose AND a small place and turn on all bones; `holdAt` in players.js = hand exactly along the handle, wrist bends for the arm (handAt did it the other way round, so every tool ran skew through the fist: that is the finger in the rubber). Without an entry in grips.js everything is as before. toolArms uses it. Next: tools/things.cjs (scenes of wrench, bat, machete, can, wheels, roll, box, tin, spoon, needle, door handle from the running game), fit in grips.cjs, measure in grip.cjs.

## 16:50 UTC, step 4: things that are no guns
Done:
- tools/things.cjs reads the real shape of a thing from the running game, in the frame of the hand: wrench, bat, machete, can, rim (truck), carrim, roll, box, tin, spoon, needle. tools/grips.cjs fits the hand on them like on a gun (`node tools/grips.cjs can,rim`). `READ=1` only reads the shapes, `NEW=1` reads them again. The door lever (`latch`) is a shape written down in grips.cjs, because the scene has no door.
- src/players.js `holdAt`: the handle runs exactly along y of the hand, the wrist does the bending. Before, the tool ran skew through the fist: that was the finger tip in the rubber.
- A fault that was there before: while healing with the wrench in the hand there was NO right hand (roll and spoon hovered). `toolArms` ran after the healing hands and took the right hand back to the lowered wrench. Fixed (players.js, line with `W0.melee && p.bp`), it now needs `p.vm.visible`.
- The lever of house doors (places.js) stands 15 mm further off on a neck now, leaves.js follows (0.058 to 0.07), so that fingers fit behind it.
- Marks people left on guns (decals, `aS` 7) are no longer part of the solid: a hand must not lie on them.
Fit (mm in, touch): wrench 2.3 19 %, bat L 2.2 28 % R 2.7 17 %, machete 1.8 29 %, can 2.7 17 %, rim L 2.9 21 % R 3.6 14 %, carrim 3.5 13 %, roll 2.7 13 %, box 2.3 17 %, tin 3.1 20 %, spoon 0.7 5 %, needle 3.1 18 %, latch 4.0 18 %.
Known and not from the hands: the pale strokes left of the crossbow stock are a mark that floats 3 to 18 mm off the wood (guns.js 5510), it was so before.
Next: look at the pictures (test/out/step4), crossbow again without the marks, measure the things in test/grip.cjs, then sleeve in plain light, then old code out.
- **17:00 step 5:** test/grip.cjs now measures the things too (wrench, bat, machete, can, both wheels, roll, box, tin, spoon, needle in every moment): GREEN, deepest 5.8 mm (machete), limit 6 for all, touch at least 3 %.
- Old hands and the OLDHANDS switch are out (body.js, fingers.js `skinAt`, arms.cjs, handview.cjs). Old pictures only from h1-work/game-trial.html (GAME=).
- Bandage: the strip between roll and arm was a black rubber tube, now gauze that comes off the roll. Can turned 40 degrees so that the wrist stays straight (players.js, p.yaw - 0.7). Nail edge softer (was a drawn ring). Submachine gun: wrist below the knuckles, hand visible (HOLD.smg in grips.cjs).
- Painting: `paintSkin(q, first)` in body.js, 1024 or 512 on Low, called from main.js `people()` and when a level is picked.
- CREDITS.md, workflow (arms.cjs in "hands and bodies"), list.cjs (handview.cjs is no test): done. names.mjs: no name used twice.
- Next: look at step5 pictures, sleeve in plain light, all tests, final sheet, report.
