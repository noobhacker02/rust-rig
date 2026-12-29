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
- 22:10 7 done: forest chase measured on rails: two cars start 62 and 79 m behind, 7 to 8 m beside the road, on the tar after 1 to 2 s, lamps on at 14 to 17 m. First raid clock after a start: 77 to 85 s of driving (was 150 to 200)
- Running now: all tests on the final build (v1x/run.sh writes v1x/tests.txt). 8 (dead bodies) not started

## Hand-in, 22:13 (build c2f0c7f3)
- Finished: 1 to 7. Not started: 8 (dead bodies lie in each other).
- test/view.cjs green; on the old build (GAME=v1-old.html) 24 wrong.
- **Not covered by view.cjs, and not good yet:** for the others it measures walls only straight on. Measured by hand at an angle or looking down, the body the others see is still in the wall: pistol 5 cm (turned 0.6), lmg 7 cm, shotgun 4 cm (looking down 0.7). Own sleeve with a tool and a wall close on the right: up to 17 cm (wrench, turned 1.1).
- Not looked at in a picture: 6 (words) and 7 (raids). Forest chase only in numbers, truck on rails at 11 m/s, three places: in one of them (s 460) one car left the road, stood 8 m beside it for about 5 s and was then put back.
- Looks not good yet: crossbow limb crosses the picture at a wall, lmg looking down shows a big sleeve.
- CODE.md has no line for src/atwall.js and test/view.cjs yet (left out, others change that file).
- The other tests run by themselves in the background: v1x/run.sh, results in v1x/tests.txt, logs v1x/t_*.log. beat.cjs is the last one: until it is green nobody knows whether the trip got busier.
- Trap: stop tests by process id, not by name. `pkill -f "node test/page.cjs"` at 22:09 would have hit the same test of another helper too (checked: it did not).
