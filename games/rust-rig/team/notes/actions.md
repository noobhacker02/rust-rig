# Job A1, step 1: the wheels of the truck (`fw`, `ti`). Builder's notes, 29 Dec
Work: scratchpad/a1 (worktree of b410646), patch: scratchpad/a1-step1.patch, tools for pictures: scratchpad/a1-work/pic.cjs (how: first lines of it)

## What was there (measured on b410646)
- fw: both hands lie on top of the tyre, no nut, no wrench, 2.8 s, a bar fills. ti: pipe wrench goes to and fro (loop), 1.8 s, nothing on the wheel changes.
- ti at a FRONT wheel in the yard is not offered while the engine is out ("No engine in here" hides it).
- On the road the corner without a wheel lies on the ground (hub 36 cm up, wheel radius 56): the wheel went on 20 cm deep in the road.
- nuts: 2.7 cm wide, 7.3 cm from the middle, dark on dark, 9 cm behind the bulge of the tyre.

## The deciding picture
- Reckoned (a1-work/pinch.cjs, hide.cjs): a left hand that holds a nut with two finger tips and the thumb, palm down, arm from the lower left, hides 15 to 20 % of the other nuts, its own nut 0 %. Pipe wrench: head 13 cm wide over a circle of 17 cm, so a wheel brace (long thin socket, bar out in front of the tyre) instead.
- eye 0.68 m in front of the hub and 0.33 m above it.

## How it is built
- truckbody.js: NUT (8 on a circle of 8.4 cm, 3.7 cm wide), wheel(bare) without nuts/hub, hub() with drum, cap and studs. truck.js: nutsOn/nut/nutAt/prop, drawWheel, stands under a corner on the road (w.jack), left wheels are turned round and not mirrored (so any loose wheel fits).
- players.js: wheelGo/wheelJob/wheelHere, p.wj = the running step {k: hang|nut, t, T, n}. p.hold runs through.
- hands.js: hang(), WORK.nuts, setNut, fingers, brace, facing. grips.js: `nut` (left), `brace` (both), made by tools/grips.cjs.
- time: hang 1.0, nuts 1.8 together (first 1.6 parts, last 1.5, others 1), at most 0.36 s a part, so ti with 4 missing nuts = 1.8 s as today.

## Stand 22:05 UTC (first complete version)
- hands.js/players.js/yard.js/sides.js/first.js written, test/work.cjs written. Measured with a1-work/probe2.cjs (every point of both hands against the wheel, nuts, brace): in the nut part nothing goes in deeper than 5 mm, only 3 frames when the left fist closes round the lever for the last pull (10 mm).
- Time split: lift 0.8 s, nuts 2.0 s (ti 1.8 s): first nut 1.8 parts, last 2.6 parts, others 1 part (at most 0.36 s).
- Traps: `TR.wheels[i].out[j]` 0 = tight, >0 = set on by hand, -1 = not there (a 0 on a nut the health does not know becomes -1). Camera has to be updated (`cam.updateMatrixWorld`) before projecting without a render. solid.cjs does not work for the wheel (it is not closed): use a map of its front.
- The cap in the hub is low now (it stood 6 cm out, the left hand went through it).
