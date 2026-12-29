# Job A1, step 1: the wheels of the truck (`fw`, `ti`). Builder's notes, 29 Dec, handed in 22:2x UTC
Work: scratchpad/a1 (worktree of b410646), patch: scratchpad/a1-step1.patch, sheet: scratchpad/a1-step1.jpg.
Tools (not in the repository) in scratchpad/a1-work: pic.cjs (pictures of any moment, own view and outside), probe.cjs (steps of hands and eye per frame), probe2.cjs + angles.sh (how deep every point of both hands is in the wheel, the nuts, the brace), game-base.html (the game before the change).

## What was there (measured on b410646)
- fw: both hands lie on top of the tyre, no nut, no wrench, 2.8 s, a ring fills. ti: pipe wrench goes to and fro (loop), 1.8 s, nothing on the wheel changes.
- ti at a FRONT wheel in the yard was not offered while the engine is out ("No engine in here" hid it).
- On the road the corner without a wheel lay on the ground (hub 36 cm up, wheel radius 56): the wheel went on 18 to 20 cm deep in the road.
- nuts: 2.7 cm wide, 7.3 cm from the middle, dark on dark, 9 cm behind the bulge of the tyre: from the eye not one could be counted.

## What is there now (measured on the state that is handed in)
- fw 2.80 s, ti from 40 health 1.80 s, as before. Fewer missing nuts are shorter (2: about 1.6 s, 1: about 1.2 s).
- own picture: 3 of 3, 6 of 8, 8 of 8 nuts can be seen (test/work.cjs, not hidden by hands, tool or tyre).
- at the click the tool is at most 1.1 cm from the nut.
- the loose wheel moves 20 / 5 / 0 thousandths of the picture height with 2 / 6 / 8 nuts, to the side of the nut that gets tight.
- hands against wheel and nuts, four angles of the wheel: nothing goes in. Against the brace: single frames of 6 to 11 mm when the left hand passes the lever.
- test/hands.cjs: biggest step of a hand 15 cm a frame (limit 20), eye 8 cm (limit 9): close to the limit, that is the getting down to the wheel.

- which test ran on what: work.cjs and list.cjs green on EXACTLY the source of the patch (22:24). hands.cjs green at 22:02 only, hands.js was changed after that, so its numbers above (15 cm, 8 cm) are from then. Depth of the hands (probe2): 22:16, before the last three small changes.
- RED on the old game: work.cjs with a1-work/game-base.html, 8 findings (ring, no nut seen, wheel 18 cm in the road, not one nut after the other ...). The scene "only one nut is missing" came later and was not run on the old game, it was red on my own build before the fix.
- found by that scene and put right: the next wheel took over `was` and `fin` of the last one when one began within about a second (its nut was drawn tight at once); the only missing nut flew to its stud without a hand; the first nut hung in the air 0.12 s before the hand was there.
- the sheet a1-step1.jpg is from 22:21, before these three fixes: nothing of them can be seen in it.

## How it is built
- truckbody.js: NUT (8 on a circle of 8.4 cm, 3.7 cm wide), wheel(bare) without nuts/hub, hub() with drum, studs and a low cap. truck.js: nutsOn/nut/nutAt/prop, drawWheel (tilt and rocking), jack stand under a corner on the road (`WH[i].jack`), left wheels are turned round and not mirrored (so any loose wheel fits).
- The store is the health of the wheel: 10 = it sits, +7.5 a nut, the 8th sets 100.
- players.js: wheelNext/wheelGo/wheelJob/wheelHere, `p.wj` = the running step {part, k: hang|nut, t, T, n, now}. p.hold runs through (beat.js). A second player at the same wheel gets "Player N is at this wheel" while the first one holds.
- time: HANG 0.8 s, NUTS 2.0 s together (first nut 1.8 parts, last 2.6, others 1; at most 0.36 s a part), TIGHT 1.8 s.
- hands.js: hang(), WORK.nuts, setNut, fingers, brace, armFor (which way the left forearm misses bar and lever), facing. A second blend key for the left hand (`keyL`), a bow in the way (`arc`), a tool that goes with the hand (`ride`). grips.js: `nut` (left), `brace` (both), made by tools/grips.cjs.
- yard.js: loose wheels count as missing ("the nuts of 2 wheels"), the stands stay until all nuts are tight. test/first.js fits AND tightens now.

## Traps
- `TR.wheels[i].out[j]`: 0 = tight, >0 = set on by hand, -1 = not there.
- Before projecting without a render: `cam.updateMatrixWorld(true)`.
- solid.cjs does not work for the wheel (it is not a closed shape): use a map of its front (probe2.cjs).
- Yellow streaks in road pictures are the sparks of throwing the wheel off in my script, particles only move in render.

## Open, and what comes next (nothing of this is hidden, nobody has looked at it yet)
1. Lift: when the left hand lets go of the tread to fetch the first nut (hang, u about 0.77) it is 23 mm in the tread for two or three frames. It has to go outwards first (probe2.cjs `fl fw 1`, column "L wheel").
2. Not run on the state that is handed in: acts, first, drive, page, limbs, grip wrench. hands.cjs was green at 22:02, before the last changes in hands.js (longer socket, other way of the left forearm, slower getting down). The lead runs everything after the hand-in. first.js was changed in this job (it tightens too), so look at `first` first.
3. Not looked at in a picture: a left rear wheel in the yard, the halves of a split screen (two and four players), rain and night without a lamp.
4. Feel: nobody has played it with a real frame rate yet. About 0.19 s a nut in the middle of `fw` is quick, more time for it is one number (`NUTS` in players.js), but the total was to stay as it was.
5. Next steps of the plan after this one: PLAN_ACTIONS.md, the review at its end.
