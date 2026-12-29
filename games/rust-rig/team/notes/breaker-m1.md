# Breaker M1: notes (started 2026-12-29)
Scripts: /tmp/claude-0/s/931595994763/scratchpad/breaker-m1/
## Read so far
- role file, full diff 21304ad..5a88f50 (src). Next: lib.cjs, moves.cjs, relevant parts of monsters.js
## Tried / found
(nothing yet)
## Suspects from reading
- STAY: `stay` stays true when a body is teleported / reused (sh = up to 0.16 clamp, so a foot can be off by 16 cm at once, decays)
- mover(kind, NOBODY+=1): a reused body keeps its walk
- shamble(): m.home never cleared -> a reused/moved m has a home far away; los/inside vs truck, road edge
- step sounds: foot() is only asked in pose(); `down` is kept while asleep/not posed
## Strong suspects after reading monsters.js (to prove by running)
1. `m.lk` is used for THREE things: look index in bind(), 0.3 s timer for near/far detail in stepM(), and NEW in pose(): `look: (m.lk = lerp(...))`. Hunting: lk stays ~0.6 so the timer never fires -> detail (far/near) never changes while it hunts. Idle: timer sets lk = 0.3 every ~12 pictures -> head jerks up 5x a second. First pictures: look = 0..3 (overshoot).
2. `stepT` is module level, G.t starts anew each trip? -> no step sounds in the second trip until G.t passes the old one
3. riseStart(1.25, 1) now for ALL kinds in state rag (crawler, stray, roofer, digger too)
4. rise end: CL off while rise > 0, then on from one picture to the next -> jump?
5. m.yc (climbing on something): gr clamps to -0.42 -> hips sink?
- CONFIRMED by reading: G.t = 0 in yard.js:311, stepT in monsters.js:1262 never reset. To prove: a.cjs part 3
- crawler gets riseStart(1.25, 1): rk*0.62 lean goes into crawlPose -> body in the ground? To measure
- Plan of scripts: a.cjs (lk, detail, stepT), b.cjs (jumps at rise end / grab / drag / crawl, MOVES on vs off), c.cjs (terrain, climbing, houses), d.cjs (nap, shamble, waking), e = moves.cjs at 20 and 144 pictures
## Proven (a.cjs, run on the new build and on 21304ad built into breaker-m1/old.html)
- m.lk (monsters.js:1308 vs 603-605): woken 33 m away -> far model (3782 triangles) all the way to 15 m and closer; before: near model (25368) from 14 m. Placed as hunter 60 m away -> near model 25368 from 61 m to 35 m; before 3782 from 55 m. Idle: lk is a saw 0..0.3 every 11 pictures
- stepT (monsters.js:1262): second trip after "Try again": G.t = 0, steps heard in 6 s = 0; with the clock set past the first trip = 27
## Next: b.cjs (head nod exactly, detail down to contact, jumps at rise end/grab/drag), c.cjs (whole map shamble, waking), hauler's sign held by recorded arms?
- b.cjs: head turns 3.37 deg in the picture of each lk reset, 0.68 deg otherwise, 5.4 resets a second for every idle one, always upwards. Detail: woken 33 m away it keeps the FAR model down to 0.9 m for 16 s; before near from 14 m.
- MISTAKE in my scripts: H.clear set 'off' without giving bodies back (jumps came out as 0). Fixed: H.clear = clearM(). b2.cjs repeats jumps, eleven hunters, raider
- crawlPose ignores lean -> riseStart(1.25,1) harmless for crawlers. Hauler's sign is on the body, not the arms: harmless
## Running: b2.cjs (jumps), c.cjs (real map: shambling, waking), e.cjs (moves test at 20 and 144 pictures)
## Message from the coordinator: m.lk and stepT are fixed in 4652150. No big scripts any more, finish in ~10 min
- d.cjs was written but NEVER RUN (letting go of a grab, nailed feet, slopes, step sounds of those who stand, cost per tick): these stay UNTESTED
- Now: read `git diff 5a88f50 4652150 -- src/monsters.js src/players.js`, at most one small script on scratchpad/next
## Suspects in 4652150 from reading (to prove with one small script f.cjs on scratchpad/next)
- F1 strike now at sd < 1.6 (was 1.45) but reachUp() only takes over up to e <= 1.45: a player standing > 1 m higher (bed, roof) is struck/grabbed from the ground when 1.45 < sd < 1.6; sd is flat, height is never asked
- F2 m.wu is only counted down in its own block: seat / car / reachUp / m.wait / raiders branch return before it -> stays set, m.fo keeps the trunk bent, and later it strikes with only the rest of the warning
- F3 knockM() (hit during the warning, 75 % of hard blows) does not clear m.wu -> after getting up strike with the rest of the warning
- F4 shoot(): nearest in the line wins, up/down tolerance 12 deg -> crawler in front takes bullets aimed at a head behind it
- F5 walking backwards: never hit any more?
- F6 crawler: m.fo goes into `fold`, which only the recorded branch reads -> no visible rearing up
- f.cjs first run: my place at s 250 was a bad one (no runner came, in both builds: those rows say NOTHING), and safe = 9 in the seat made the player unseen. Only sound row: on the bed (1.47 m up) next: 2-3 blows of 6 hp in 20 s, mid (5a88f50): none. Beasts have 20 points: no crash in shoot(). Second run with the place of a.cjs (s 300) and gcd instead of safe
- f.cjs second run: F2 PROVEN: player gets in while it rears up: m.wu stays at 0.19 / 0.14 / 0.09 s for all 5 s in the truck, m.fo stays at 0.42 rad. All rows on the ground are EMPTY in both builds (no strike at all, my setup is wrong), so they prove nothing. Last try: g.cjs, ground reference first, before any resetTruck
## g.cjs (next = 4652150 against mid = 5a88f50), ground reference works
- F3 PROVEN: knocked down (rig.knockM called by hand) with 0.04/0.10/0.19/0.25/0.32 s of warning left -> blow 0.05/0.12/0.20/0.27/0.33 s after it may move again. The player was held 1.3 m away all that time
- F5 PROVEN: player moved backwards by hand, one runner, 25 s: 1.5 m/s 12 (before 16), 2.5 m/s 0 (before 10), 3.2 m/s 0 (before 1)
- F1 NOT confirmed: player held 1.2 / 1.6 m up: 3 claws of 4 hp in both builds, 3 m up: nothing in both. Only hint: first f.cjs run, on the truck bed 1.47 m up, 2 and 3 blows of 6 hp in 20 s, before 0 and 0; in the second f.cjs run (truck at s 330) none
- F4 (crawler takes the bullet), F6 (crawler does not visibly rear up): only read, not run
## Answers for the coordinator on b2/c/e: see "Results b2, c, e" above. d.cjs never ran
- hurt() alone in the first stretch: x 0.88 x 0.45, so 6 hp = the full strike (16), 4 hp = pulled down (9), 2 hp = claw (6). So the 6 hp on the bed WERE strikes from the ground
- h.cjs repeats F1 alone: next {"-0.4 m beside the middle, -0.01 m up":{"3.6 hp at 1.17 m":1,"grab":4,"6.3 hp at 0.90 m":1,"nearest runner":0.9},"0 m beside the middle, 1.47 m up":{"6.3 hp at 1.52 m":1,"6.3 hp at 1.58 m":3,"6.3 hp at 1.53 m":1,"nearest runner":1.48},"0.35 m beside the middle, 1.47 m up":{"nearest runner":1.48}} mid {"-0.4 m beside the middle, -0.01 m up":{"3.6 hp at 1.17 m":1,"grab":3,"6.3 hp at 0.90 m":4,"nearest runner":0.9},"0 m beside the middle, 1.47 m up":{"nearest runner":1.48},"0.35 m beside the middle, 1.47 m up":{"nearest runner":1.48}} GREEN 
- Then the report. git status shows body.js, monsters.js, players.js, test/hit.cjs changed: not by me
