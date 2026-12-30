# Job A1, step 2: the truck is put together in the yard (`fb`, `fl`/`sc` lamp, `fd`/`sc` door and bonnet, `fe`, `po`/`cp`, `fu`). Builder's notes
Started 30 Dec 02:04 UTC, hand-in moved forward to 02:50. Work: scratchpad/a2 (worktree of 6a84cbb), tools and pictures: scratchpad/a2-work, patch: scratchpad/a1-step2.patch, sheet: scratchpad/a1-step2.jpg.

## Done
- `src/steps.js` (new): jobs in steps, for everything. `goOn` (walk there, turn, the clock of a step, on to the next one, the end), `offer` (may they: truck rolls, too far, wrong hands, somebody else is at it), `running` (what one is at goes before everything else), `usedUp`. The store is the thing: `TR.fit[part]` = how many steps are done (cleared by a new trip, `strip`, riding a car; kept when the truck is swapped). The WHEEL runs on it too (own count: `next`, `fits`, `did`).
- `src/fitting.js` (new): the BATTERY: tray, two cables with clamps and bolts, small ratchet, spark, the truck wakes up (`TR.woke` in truck.js: lamps and dials flash, drop, come). 5 steps: set 0.9 s, red clamp 0.5, black clamp 0.45 (spark), tight 0.35, tight 0.45 = 2.65 s (before: 2.4 s with a ring and nothing on the truck changed).
- hands.js: `W.how === 'steps'`: the job gives `eye` (where the eye goes and what it looks at), `perch` (stands up on the bumper, the others see that), `carry`, `hold`, `pose`.
- Light: own shadow at work: near plane 0.6 for every job (`p.wj || p.H.work`), and in jobs in steps no torch shadow at all (`shadow.intensity`), the torch looks at the thing with the same brightness everywhere. Under the open bonnet it was dark: the bonnet throws the shadow of the moon, not the body.
- The engine is not drawn any more when there is none (`engG.visible`), the battery neither.
- Grip `nut` for the right hand too (tools/grips.cjs, mirror of the left one).
- test/work.cjs: a list `JOBS` of yard jobs. Red on today's game (`NB=1 GAME=base.html node test/work.cjs`: 7 wrong), green here, 33 s.
- test/first.js: the helpers go on with a battery that only stands in its tray.

## A new job in ten lines
1. `const LIST = [{k: 'plug', T: 0.6, mid: [[0.3, () => S.ratchet()]], did(p, J) {what changes, sound, rumble}}, ...]`
2. `job('lamp', {name: 'this headlight', k: 'fl', t: part => 'fit the headlight', steps: part => LIST,`
3. `can: (p, part) => TR.gone[part] && (TR.fit[part] ? !p.carry : p.carry?.k === 'lamp'),` (first step with the thing in the hands: `usedUp(p)` in its `did`)
4. `near: (l, part, run) => ...` from where, `at: part => [x, y, z]`, `stand: part => [x, z]`, all in the axes of the truck
5. `eye: part => [[eye], [what it looks at]]`, `perch: part => [x, y, z of the feet, lean]` or leave it out
6. `carry(p, W, P, Q)`: where the thing in the hands is at `W.u` (0 to 1), `hold(p, W, P, Q)`: the hands on it
7. `pose(p, W)`: both hands and the tool for `W.step` at `W.u`. `W.el` = the two elbows, in the axes of the truck. `pinch`, `ratchet`, `hand`, `grab`
8. what hangs on the truck: made once, set to `TR.fit[part]` in `drawFit`, moved by `pose` (that comes later in the picture)
9. a line in `fitHere` (fitting.js), the old code out of yard.js
10. a line in `JOBS` of test/work.cjs

## Traps
- Pictures: the shadow of the moon comes some pictures late, the eyes adapt. One picture after a jump is too bright: `PRE='window.REN=8'` in pic.cjs.
- The headlight bowl (x -0.95 to -0.49, z -3.15 to -2.8, up to y 1.59) and the horns (x -0.09 to -0.21, y 1.46 to 1.72, z -3.12) are in the way of every arm from the front. Where the arm ends nearer than 26 cm to the eye one sees its end.
- The first eye place (from the ground, 1.77 m) showed only arms: up on the end of the bumper (y 0.84) one looks down into the bay.
- What sways by itself (aerial, skull) must be left out when a test counts changes.

## Open
- acts, hands, arms, grip, limbs, drive, doors, page: NOT run on this source.
- Headlight, door, engine, petrol, fuse: not begun, they are as they were.

## What comes next: design for the others
- Headlight: a lamp unit of its own (lampMesh, 1.12 times as big: its ring fits the bowl) with a cable (`Cable`) and plug hanging out of the empty bowl. Plug 0.6, push 0.55, turn 0.5, burn 0.35 (`TR.woke`; without battery only a click). Bowl: x ±0.72, y 1.36, z -3.03, LAMPZ 1.42. `sc` lamp: the old one out first.
- Door: pivot (±1.07, 0, -1.08), pins y 1.05 and 1.44, r 0.02. Stand (-2.05, -1.0), door about 40 degrees open. Lift and upper hinge 1.1, lower hinge 0.4, a blow on each pin 0.4 (wrench), push shut 0.7. Half done it hangs askew.
- Engine: sinks as today, then three bolts, hose with clamp (`Cable`), cable, one cough. `ratchet` is there.
- Petrol: cap, spout, the can tips further the emptier it is, drops, cap. Fuse: old one out, new one in.

## Stopped here (02:50)
- work.cjs and list were green one build earlier (after that only the goal line in yard.js and test/first.js changed), first is green on the final source.
- Not good yet: the torch at work has a hard round edge on the green mudguard (players.js, `620 *`), the right sleeve fills a third of the picture at the red clamp, the spark and the waking dials were never seen in a picture, unused imports in fitting.js.

## After merging (the lead, 30 Dec, 02:57)
- The right sleeve filled a third of the picture at the red clamp, because its elbow was in front of the eyes (`ARMS`, `LOW` in `fitting.js`). Now it is out over the headlight, [-0.86, 1.52, -2.92] and [-0.9, 1.7, -2.94]: the arm comes in from below on the right. Lower than y 1.5 it goes through the lamp. **For the next jobs: look first where the elbow is on the screen, it belongs below and outside.**
- The torch had a hard edge across the headlight and was too strong near: at a job in steps, and at a wheel, it is wide and soft now (angle 0.95, penumbra 0.9) and 430 instead of 620. **Never penumbra 1: that is how `stage.js` knows a headlight.** Pictures: `a1/battery-30dec.jpg` (played in real time), `a1/lamp-30dec.jpg` (wheel, before and after).
- In a series of pictures in one page each one is darker than the one before. That is the picture script (`settle`), not the game: played frame by frame it stays bright to the end (`step(1)` and one `render` for each frame, 480 x 270, about 3 minutes).
- **To repair next:** in the first tenth of a second the battery and the right hand are behind the bars of the grille, and one sees into the open upper end of the left sleeve (first picture of `battery-30dec.jpg`): who carries it stands too close, so the job has to begin with taking it back and up over the edge.
- Not seen yet in a picture: the spark, the needles waking up. Not tried: a breaker on `steps.js`.
