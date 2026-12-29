# critic-m1
State: finished, final answer handed back to the lead (all numbers below; script test/out/critic-m1.mjs, clean copy scratchpad/critic-m1)
Asked: review M1 (infected with recorded movements) before building; 5 questions with file:line; max 500 words answer
Done (facts so far):
- monsters.js 1248 m.ph += m.spd*d*TY.ph (WANTED speed, not real way); 1490 pose4 same with m.sv
- body.js 4037-4046 perF/perR measured from real dx/dz per dph -> stride; amp from a.spd (4031)
- body.js 4153-4157 HULK/runner/lantern/crawler bend a.ph with sin() = would warp the clip phase
- body.js 4240 y: hips from hard formula L0; 4300ff feet by gait(); arms 4531 th/be/ab by cos(pf) with A.elb, spring MO.arm on th/be/ab angles
- body.js 4918 flow(): jump limits per limb per tick (feet 0.025 m, arms dir 0.1, legs 0.2) -> clip switch = seen as jump, softened (good) but a fast clip can trip it each tick
- monsters.js pose() adds headRoll/twist by sin(m.ph) on top (1276, 1280) = double with a clip
- finish(): rise blends from ragdoll snap to pose; riseK knee
Next: nothing for the critic; builder takes the table
Not sure: speeds come from one bot run (2x45 s, 2 players); step rates are computed, not seen; working tree was still changing
## found (call 16)
- test/limbs.cjs default run: `for (const m of rig.M) if (m.s !== 'dead') m.s = 'off'` -> infected are NEVER measured; only bot mode (args) sees them
- body.js 3721 seed = S.used*3.7 counted per skin key -> runner looks 0..3 all start at 3.7: 4 of 7 runners same seed, brute/hauler/caller/lantern all 3.7 -> "own walk from its seed" gives same walk
- monsters.js 1248 phase from wanted speed; moveTo 538 `real` is known there but not kept; pushes (560-571, TR.pushOut 703) not in spd
- monsters.js 1273-1275 a.lean runner .32 / HULK .25 + body.js A.lean .08 + RUNL .24*run -> added on clip's own lean = double
- monsters.js 1276/1280 headRoll/twist sin(m.ph) = double
- poseGrab 1417/1421 no spd/ph; snap() 1443 pins the HEAD and moves whole body -> head sway of a stand clip becomes foot slide in the grab
- lurk 688, drag 872 (ph negative, spd 1.7 fixed), wiggle 1390 = crawl or hands given -> keep old path
- rise: monsters.js 820 riseStart() without knee; players 3051 already use riseStart(UPT,1) = kneeling get-up exists
- no step sounds of infected at all (only watcher 1239, by dice)
- pool: runner 7, others 1 each, CAP 16 -> 24 infected is impossible; with clips at most 11 (7+brute+hauler+caller+lantern)
- lantern not named in "who moves how"; caller runs at 4.4 (1817); brute v 4.3 -> "slow heavy walk" clip .5-.95 m/s
## measured (call 20, script test/out/critic-m1.mjs)
- constant phase-by-distance: planted foot slides zombie-walk 5.9 cm, injured 14.8, drunk 8.6, large 8.4, zombie-run 13 cm, walk 5.3 -> own red test (2 cm) fails; clips are uneven, body speed is not constant inside a round. With a distance curve per picture: zombie-walk 1.3, run 1.4, walk 2.0; zombie-walk-2/-3 shuffle (both feet on the ground, 47/24 cm) = need contact by speed not by height
- zombie-idle / -2: head sways 0-3 cm, feet never move, loops 2.96 / 1.29 s = posture only, still dolls; zombie-idle is bent double (head at 0.68 m)
- chest lean in clip: run 36 deg, zombie-walk 29, -2 35. Game adds .08+.32+.24 rad = 37 deg to runner -> 67 deg together
- pelvis height/leg: clip 1.09, ours 1.14-1.19 -> absolute hips = 6 cm (runner) to 10 cm (hauler) too low, knees always bent
- zombie-rise: starts on its BACK? chest normal y -1.00 at start, 3.75 s, lowest -0.61, moves 1.0-1.3 m
- run at 60 Hz from 20/s straight lines: arm .118/tick at 6 m/s, flow() limit .1 (body.js 4949)
- tools/moves.mjs appeared during the review (not in git status at start)
Next: read tools/moves.mjs, shot test in players.js, real speeds of infected in a bot run (copy in scratchpad, not in the tree)
## measured (call 24): bot run on clean copy of HEAD (scratchpad/critic-m1), 2 players, 45 s each, within 40 m, one seed only
- awake runner speed: stage 1: <=.1 11%, .1-1.2 9%, 1.2-2.5 31%, 2.5-4 31%, 4-5.5 11%, more 8% | stage 3: 6/2/24/37/23/8. Recorded walks .5-.95, run ~4.4-5 -> 61-62% of the time in the gap
- lantern awake 94-100% at 1.2-2.5 m/s; hauler 43% at 4-5.5; brute 55% over 5.5
- hunting but blocked (real < 30% of wanted): stage 1 12.6%, stage 3 0.3%; moved without wanting ~1%
- at most 7-8 bodies with clips at once
## the build has begun meanwhile (06:27): tools/moves.mjs, src/moves.js, assets/moves.bin, changes in body.js, main.js, monsters.js, test/strip.cjs
- already good there: hips against straight leg, round starts left foot in front, even speed by shifting the figure ("lurch"), lifted out of the ground, own draw as(s)
Next: diff of body.js/monsters.js, step rate per kind from stored data, then hand back
## step rate with the rule of src/moves.js, from the stored data
- lantern 2.1 m/s x2.7-2.9 recorded pace (1.9-2.0 rounds/s, today .90), hauler 2.5 m/s x2.6 (1.44, today .80), 4.4 m/s x3.7; runner 2.5-3.3 m/s x.6-.7 (slow motion) where it spends 31-37% of awake time; zlimp at 1.2 m/s x2.3
- stands: zhurt and ztired do not move (largest direction change .03 / .11), zstand1 and ztired have hips 40-48 cm below standing
- stance foot slides in stored data: zwalk2 13/19 cm (figure shifted 36 cm), zwalk3 4/8 (18 cm), zlimp 5/3, zdrunk 3/1, zrun 0/2, zwalk1 1/1
- go/fast follow measured speed at once (MO.v 14/s): full walk after 1 tick, full run after ~.08 s (reasoned, not run)
- solved in working tree already: own number per body, lean/twist not doubled, only pose() passes mo so grab/drag/wiggle/seat keep old path, real speed drives stand/walk, turning makes steps
## verdict: go on, with 8 changes; runner first, other kinds after the step rate is right
