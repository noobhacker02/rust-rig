# Notes of the breaker, job S1 (29 Dec)
Own copy: scratchpad/breaker-s1 (copied from the working tree at commit 30d25c3).
## Suspicions from reading (to prove or clear), 12:15 UTC
- S1 m.stare is never set back in wake()/hurtM()/noise() (monsters.js:271, 371). pose() uses headYaw: m.stare*m.hd (1407), but m.hd is also the walking direction of moveTo() (543-550). => whoever stared and then hunts runs with the head turned by the compass direction, no twitch (still=1), for ever. Same names twice = MISTAKES 7/9.
- S2 wokeT (monsters.js:220) is kept in the file, G.t starts at 0 every trip => `G.t - wokeT > 7` false for minutes on the 2nd trip: in the quiet nobody wakes from bangs. = MISTAKES 10.
- S3 he comes INTO the yard: gate open -> inRoad 17 m out -> block.step hunts after 9 s or when somebody is < 23 m (spooks.js:166); stepVisit steps him while G.yard. Then G.over in the yard: stepStory returns early (story.js:505) => stuck for ever?
- S4 spookOff() sets m.st=50 "goes as soon as nobody looks", but cross (st>9), watch (st>40), lights (off: st>t0+6), edge (st>28) letGo(m,true) in the same step although watched => vanishes in plain sight.
- S5 B.due in the forest: raidFits() false in stage 1 => camp cars of the loggers never come, or 500 m later in the snow.
- S6 spook without a body (16 used): m.st never counts, `lights` never ends, FOL.m points to a body-less one.
- S7 watch.bad gives m.Y.v up to 10.5 for the rest of his life: on foot nobody gets away.
- S8 ch runners idle in rest are put back to hunt (chase.js:130) => rest is broken.
- S9 G.calm ("no flicker") : TR.flick===2 -> 0 also with calm. G.man flicker with scare=0.
## PROVEN
- [S1 PROVEN, h.cjs p1.cjs stare] idle one stares (stare .997), wave comes or it is shot -> state hunt, m.stare stays .997 for the whole hunt (240 of 240 steps), headYaw follows m.hd = compass direction of walking: up to 82 deg off, 26 of 240 steps > 46 deg; control without stare: 0. Fix: m.stare = 0 in wake() and hurtM() (monsters.js:271, 371), own name for the head angle instead of m.hd.
- [S3 PROVEN, p2.cjs yard n=1 t=70] engine on in the yard, nobody drives out: gate opens at once (truck parked 33.9 m, limit 34), after 9 s (m.st > 9, spooks.js:166) he hunts, 13.6 s after opening he is INSIDE the yard, then 56 s inside, 4 grabs (419 steps grabbed) of the player on foot. hp stays 100. Breaks "nothing gets in here". Fix: no hunt while G.yard in block.step + wakeSpook, he comes when leave() sets st=50.
- [S2 PROVEN, p2.cjs bangs] wokeT (monsters.js:220, 225) is not set back: first trip 6 of 6 bangs in the quiet wake the nearest, after a trip of 600 s the second trip 0 of 6 (until G.t is above the old time). = MISTAKES nr 10. Fix: abs(G.t - wokeT) > 7.
- [S1c PROVEN, p2.cjs shuffle] stare ends while it shuffles: moveTo writes the compass direction into m.hd, head jumps up to 211 deg asked in one step (67 -> -112), 4 of 8 tries > 28 deg.
- (hurt() does nothing in the yard, players.js:1046: he can only grab there, so no death, no G.over in the yard. S3's "stuck for ever" is cleared.)
- [S1 PROVEN again, p4.cjs staredrive] truck drives north past one that stares, wave, it runs after the truck: head asked 155-172 deg (body clamps at 86), 317 of 529 hunting steps > 46 deg, mean 61 deg. That is every one that was passed in the quiet and then woken, seen in the mirrors.
- [S4 PROVEN, p5.cjs vanish] spookOff() while he is in the picture (own(), a wave, somebody wakes near by, set): cross 5/5, watch 5/5, lights 4/4 (at 12 m, in the headlights), edge 4/4 (23 m) gone ONE step later though watched. Cause: m.st = 50 (spooks.js:367), then the kind's own time limit letGo(m, true): 128, 150, 101, 331. Fix: in stepSpook, when m.st > 49 and watched: let him run off (off(...)) or keep staring, never call K.step with st 50.
- [S5 PROVEN, p6.cjs loggers] camp of the loggers (forest, s 548 broken through): old build: 1 pickup follows at once. New: B.due is set (t 75) and never called in the forest (raidFits() false in stage 1, story.js:495), still waiting at s 909, 125 s and 360 m later; it would come in the snow with the gang of that place. Fix: due may run when G.stage === 1 too (only G.raidT is for other stages).
## 12:15 UTC: the builder committed 322797c while I tested. v1 = my first snapshot (30d25c3 + tree of 12:01), v2 = commit 322797c. From here on everything runs on v2, v1 only to compare.
Already changed by the builder: m.stare/m.hdy, wokeT, nobody vanishes (leave()), gate of the yard (z clamp), B.due with 45 s, fast{} for watch.bad, ch runners in the quiet, scare=0 for G.man.
## v2 (322797c)
- v2 clears: head turn (S1, S1c), second trip bangs (S2): rerun green.
- [V2-A PROVEN, p7.cjs ends] "nobody vanishes in sight" is not true: leave() asks watched() (monsters.js seesM: 0.62 rad = 35.5 deg to each side), but the driver alone sees +-47..50 deg, on foot +-43. Measured with the player's own camera: lights 4 of 4 gone IN the picture 7-9 m in front of the truck (at 36 deg, x 0.65), glass 6 of 6 at 5-6 m, cross 1 of 6, edge 6 of 6 in the very middle of the picture at 22-27 m when the torch is off (seesM wants p.lamp).
- [V2-B PROVEN] glass: at u > 2.7 he jumps 2.27 m in ONE step from the windscreen to beside the truck (spooks.js: TR.toWorld(v.set(m.lr * 2.1, 0, -3.4))) in front of your eyes, 6 of 6.
- [V2-C, long run area 1 one player seed 11] hunt waves that end after 2 s with nobody ("wave:hunt 2" twice) -> 91 s with no enemy while parked at the tree. Reason still to find (p10.cjs prints 'hunt waves').
- [V2-D, by reading] spooks.js stepSpooks: "no body free for him: then not this time" asks m.st > 0.5, but m.st only counts in stepSpook, which needs a body => never true for one that never got a body. To prove.
- cleared by reading: knockM never hits him on the bonnet without hurtM (onto is set back in wakeSpook); harpoon -> hurtM; dead body message only after letGo.
- probe version: v2/dbg (exposes now, noise timing), long runs: p10.cjs, batch.sh -> batch1.txt
- [V2-C PROVEN, batch1 area 1 n=1 seed 23] empty hunt wave: wave() sets HU.t = 0, stepHunt refuses because ANY raider with a body is in state hunt (camp of the loggers, 88-90 m away, camp state "calm") -> HU.t = 9, and beat.js calls the wave over after 2 s (HU.ph calm && t > 2). Next one only after another whole rest: 53 to 91 s with nobody. Fix: count raiders only within ~50 m in stepHunt (monsters.js ~2523), or do not end the wave while HU.t > 0 and < 10.
- [V2-E, to find] page error in area 0, 1 and 4 players, bot, in rig.pose -> drawing of players: "Cannot read properties of undefined (reading 'seen')". Mine (immortal) or the game's?
- **[V2-E, CRASH, PROVEN with p11.cjs can: 20 of 20 pictures throw while a can is carried in v2, 0 of 20 in v1] commit 322797c: players.js:1369 and 3005 use p.hm (time of the hit mark) and p.hk (kind). Both names are taken since long: p.hm = models in the hands, p.hk = which one is carried (players.js:4132, 4133, 4277, 4699, 5449, hands.js:898). `p.hm = max(0, ({}) - d)` = NaN, so p.hm[k].seen throws in EVERY picture as soon as somebody carries a can, wheel, engine. Bot in area 0: page error both runs. Fix: other names (p.mk, p.mkT). names.mjs would have found it (MISTAKES 7, 9).**
- batch1 (v2 + my names patch, immortal bot, 220 s each, seeds 21-28), file breaker-s1/test/out/batch1.txt:
  area0 n1: near 60 %, longest quiet 27 s, longest fight 127 s (fade 125 s), waves: road 26, hunt 14 | area0 n4: 50 %, 18 s, 58 s, waves road 36, own 3
  area1 n1: 24 %, quiet 95.5 s (THREE empty hunt waves in a row at the fallen tree, raiders 57-91 m away), waves: hunt 2,2,2, own 26, own 3 | area1 n4: 73 %, 14.5 s, 115 s, waves own 3, raid 18, own 15
  area2 n1: 79 %, 12 s, 74 s, waves own 4 only | area2 n4: 64 %, 37 s, 126 s, waves own 14, own 26, hunt 17
  area3 n1: 80 %, 6 s, 76 s, waves own 19 only (then last stand). 
  => real waves of the beat (road/raid/hunt with somebody in it) in ~26 min: about 6. Rest is broken by any placed one that wakes, then starts again with at least 18-20 s: the wave hardly ever comes.
  => B.due (camp cars) waited 45.02 s and was thrown away in 3 of 3 runs where a camp wanted to follow (area1 n1, n1 again, n4).
  => scares seen: 6 in ~26 min (goal of the plan: 4 to 8 in 10 min). none in areas 2 n1 and 3 n1.
  No page errors after my patch of p.hm. No stuck `now`, no second one of him, TR.flick never longer than 0.6 s, him without body max 0.02 s.
- 12:35 coordinator: V2-A..V2-E fixed in the working tree, use index.html = v3 (md5 4a4ab852). Do only: p7 ends edge+cross, p11 can, bot 1 and 4 players for page errors. Then report, max 400 words.
- v2 yard n=1 (p2 yard): he no longer gets into the yard (0 s inside, stands at z -17). Gate opens the moment the engine runs (truck parked 33.9 m, yard.js:283 limit 34): old behaviour, not S1.
- v3: p11 can PASS (0 of 20 throw). p7 ends cross 0 of 6, edge 0 of 6 gone in the picture BUT all 6 edge cases are at 0 deg / dead centre, 27-42 m, hidden only according to los(), which test and fix share. Needs pixels to prove.
- v3 bot area 0, seeds 21 (n1, 180 s) and 22 (n4, 166 s), same seeds that crashed on v2: no page error, no NaN.
- v3 pixel test for edge (p14.cjs, pix1-3.txt): NOT CONCLUSIVE. Run 1 and 2 measured only the lower left corner (canvas 160x100, viewport 640x400) = my mistake, thrown away. Run 3: drawing the same scene twice differs by 1363-5231 px, more than his own signal; control figure at 6 m only 60 px. So edge "0 of 6" rests on los() alone, which the fix (seen()) uses too.
- p7 on v3 ran with the torch OFF for edge (P[0].lamp not set).
- [V3-A PROVEN, p15.cjs edge, torch on, truck 25 m away, looking at him, 8 cases each] v2: 8 of 8 gone in clear view, nothing in between. v3: 0 of 8 in clear view, but 8 of 8 gone in the step in which a trunk crosses the line to his MIDDLE: 50-58 % of him covered (from trunk radius, half width 0.3 m), 0 deg, 22-34 m. Fix: seen() must also test lines to both shoulders.
- CORRECTION: earlier "edge 6 of 6" (p7) was a bad set-up: torch off, truck could be in the line (picture big1.png shows it). p15 replaces it.
- v3 = commit 6144969. stepBeat and stepHunt are the same as in v2 (diff).
