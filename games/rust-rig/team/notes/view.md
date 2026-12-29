# view.md: what one sees of the own hands and tools (worktree v1, base b410646)
- 21:49 UTC. 1 done: wrench/bat/machete low and at the side. blow.js OWN (own view only). top of the head 29/24/25 % -> 51/48/50 %, middle third 6/9/4 % -> 0
- 2 done: sniper scope hides both hands (players.js `scope`), flamer aimed at the side (SIGHT.flamer has 5 numbers now), middle third 38 % -> 8 %, flame comes out of the nozzle
- Trap: the elbow of toolArms flips when the hand is nearly stretched out (z -0.48): then the sleeve fills the picture
- 21:57 3 built: atwall.js (outline of the gun, need(), put()), used in players.js (own, p.wk) and body.js clear() (others, p.wb). Straight at a wall every gun and tool has 1 to 8 cm of air, before 3 to 58 cm inside
- 22:03 4 done: truck door: the hand has 0.2 s to the handle (REACH_IN in board.js, door starts in players.js `p.dop`), looks at it, then up into the cab. The real handle is 1.47 from the hinge and 1.425 high (was 1.2 / 1.3, 28 cm beside it)
- 6 done: main.js words "Press {use} fast ..."
- 7 built, not tested: first chase 74 to 88 s, forest: raidCars(n, {dark: true}) lamps off until 22 m, no horn before
- 22:06 5 done: gear.js TOSS/tossHand/stepToss (p.toss), hands.js moves arm and bottle, leaves the hand after 0.38 s. Next: test/view.cjs, yml, run the tests
- 22:08 test/view.cjs green on the new game, 24 red on the old one (GAME=v1-old.html). Next: the other tests, the sheet
