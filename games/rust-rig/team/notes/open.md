# Open desert, step 1 (builder), 30 Dec 2026
Work: scratchpad/o2 (worktree on b538fc6). Patch: scratchpad/o1-step1.patch. Tools: scratchpad/o2-work (pic.cjs = pictures, save.sh = patch).
- 02:56 a done: src/open.js edge(s), second grid (720 x 800 m, 2 m) only for z 440..-360, tiles of 80 m, dunes, 13 table mountains, river, rim; walls in world/truck/cars/objects/monsters/story ask edge(s). Looks good in 5 pictures.
- next: b (sow(), things break, 14 tries)
- 03:01 b nearly done: spread() moves towers and big stones into 17 stone gardens far out, sow() 330 groups, cactus/joshua/stone break (breaks.js REC, b.o), digging wheel now at s 210, 66 m left. 14 tries from 14 m: 10 (base 0). Blocked: house 260 L, garage -300 R, plane -60 L; -240 R hung on an old ridge, ridges flattened from 22 m on.
- next: c far scene (sky, far land, lamp drawn first with own camera, then clearDepth), ship at -196,34
- 03:11 c built: ship at x -196 s 34 with camp, lamp on the mast + turning beam (open.js farLand/stepFar), far scene BACK in look.js backdrop(): sky, far land, two rings of table mountains, drawn first, depth wiped, then the near picture (cam.far = OP.reach). Track from the road at s -88 to (-167,13). 5 sleepers come when somebody is within 112 m. Words fixed (petrol station, map, two gates only within 60 m of the road).
- test/open.cjs: base red (7), mine: 11 of 14 tries, heights elsewhere equal (hash 310214512), 250 m on foot, track there and back, lamp seen from s -150/-90/-30. Hunt part still to be made green (gates.js held everything back between s -80 and its end, also far out: fixed).
- trap: infected kinds are stray/runner/crawler/digger/roofer/lantern, not "walker".
- next: hunt test, d: o2-work/cost.cjs <build> <1|2> on base.html and game.html, fx clamps, then list, climb, desert, light, lies, cablies, first, page, sheet o2.jpg
- 03:19 d measured Medium (cost.cjs, same places): calls -20..+7 %, triangles -16..+5 % on the road and split up; at s -360 it was +31 %, thinned out (sow fewer below s -230, near squares 22 m) -> 2.06 M against 2.03 M. High still to measure. Workflow entry added (joining line). Prettier run.
- tests on the source of 03:16: list, desert, climb 200 1, lies green. cablies, first 1,4, light, page running (o2-work/t/all.log).
- blocked of the 14 tries for good: plane -60 left, house 260 left, garage -300 right.
