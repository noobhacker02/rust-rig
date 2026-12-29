# Critic of PLAN_SCARES.md (S1), notes

## STATE
- Asked: review the plan before anything is built. Report at most 700 words (must change / better / fine as it is, with file:line). Change nothing in the game. No builds, no test suite, no browser unless one small check needs it (then a copy of game.html in scratchpad/critic-s1/).
- Read so far: critic.md, PLAN_SCARES.md, GOAL.md, DECISIONS.md, MISTAKES.md, WISHES (rows), feel.md part 3
- Next: code: chase.js, story.js, monsters.js, lies.js, yard.js, raiders.js, events, drop, gates, haul, dog, mirror, tests holding clocks

## FINDINGS (raw, with file:line)
### Checked so far (29 Dec, ~11:25 UTC)
TRUE in the plan: scare() empty for a seat -> calm 6 (lies.js:17-36). Chase fills the calm of a hunt (chase.js:164). 209/141 s (feel.md section 4).
WRONG in the plan:
- "24 bodies at most": CAP = 16 (monsters.js:35, 129), and that includes raiders (used(), 116-121). Pool per kind: runner 7, crawler 3, stray 4, roofer 2, one each of watcher/brute/lantern/caller/hauler/digger (21-32). `field` with 6 = 6 of 7 runner bodies.
- `set` "power station until the gate is open": G.power is never set back (story.js:116, 320): whole city keeps G.power=true => ambient clock runs double (597), cap +3+n (595), underStep never comes (367).
FADE TRAPS:
- m.ch runners are put back to hunt with gt 6 every step (chase.js:130-133): "gives up" does nothing unless m.ch=false. Also chase.js:122 deletes them 62 m behind.
- digger is ALWAYS s='hunt' with a body (monsters.js:1784). "nobody hunts within 25 m" never true near it (s -70, 38, 186 = petrol station). HU excludes it already (2464).
- watcher is never 'hunt' (stalk/away, 857-880, 1267-1313): comes back 24-42 s later by itself, forest 345-668, own clock. Forgotten sender.
FORGOTTEN SENDERS: caller (monsters.js:1954-1974: up to 4 with bring(), raidT min 24, HU.t max 45, no hu mark? bring sets hu:1!), camps that send cars (raiders.js:3130-3136), gates.js:287/388-391, haul.js:29/91/106, drop.js:247-251, watcher, play-dead at wrecks (monsters.js:2371-2381), G.man (story.js:530)
STATE LISTS a new state 'sign' must be put in: body robbing by raiders monsters.js:2445 (else sign vanishes in sight beyond 14 m), 713 (off at 95 m), 353 (hurtM -> hunt), 427 NAILS, 245 noise(), radio story.js:475, harpoon.js:104, sound.js:66, players.js:3877 aim help, lies.js:140. Meter (players.js:3905) and mirrors (mirror.js:156, only the truck) take every state.
HUNT WAVE: sign 6.5 + quiet 3-4.6 s before the attack (monsters.js:2470, 2517), they start 33-42 m away (2490): wave of 26 s from the start of the sign leaves 15 s. Clock of the wave must start with ph 'attack'.
RAID WAVE: RA.chase lives up to 150 s (raiders.js:2830), boards after RT.board*1.2 -> check RT.
raidT conditions (story.js:691-701): not stage 1, no deal, s<END-220, nobody down, no big one within 60 m -> wave 'raid' can be empty.
- "First attack after the gate 40 to 100 s" is WRONG by the same measure: feel.md: gate 198 -> first enemy 209 (alone), 130 -> 141 (four) = 11 s after the gate (CH.t = 9 from resetChase, chase.js:217). Goal "under 15 s" with first.cjs is green today: not red first.
- G.heat: only set to 0 (story.js:79), 9 (331, power station), decays (503). Nothing raises it by shots/horn -> rule "loud people get less quiet" would do nothing (check git history).
- Yard has NO night sounds: sound.js:55-57 sets area+insects to 0 while G.yard. "Night sounds stop" cannot be heard. Only wind (main.js:1398/1411). S.hq is only written in stepHunt (monsters.js:2461), not running in the yard: free to use.
- Gate of the yard: top bar 3.3 m, spikes to 3.75 (places.js:7349-7361), slides sideways by k*8.7 (yard.js:105-111), opens as soon as truck on & dz<34 (yard.js:278): visitor hanging there while it opens.
- Rest for four: 26..40 x0.8 = 21-32 s; "hands full or >14 m apart" from 60 % on = 12.5-19 s: with four always true on foot -> goal "quiet of 20 s, 2 per 3 min" fails by design. With heat x1.6: 8-12 s.
- TR.flick: does it reach the headlights of cars (TR.ghost)? cars.js has no flick -> `lights` sign does nothing for pickup/jeep/bus (all three offered in the yard, yard.js:77-81)
- tests: hold spawnT+raidT = 9999 in ~25 tests, hunt.t only in ~12; hunts.cjs holds spawnT/raidT and sets hunt.t=0 -> the beat must be OFF as soon as ANY clock is held, else hunts.cjs red.
- pace.cjs counts diggers (always 'hunt') as enemy on them.
### BIGGEST FINDS (11:35 UTC)
- **TR.flick is written 5x (story.js:539,547; monsters.js:2435,2507,2520) and read NOWHERE** (whole git history too: only the local const `flick` in truck.js:2488). So the headlights have never gone out: not at the first fright (story.js:529 comment), not in the 6.5 s sign of any hunt. The plan's `lights` = "same trick as today" does not exist. Fix = one line in truck.js:2488. Cheapest scare of all, and the fairness of hunts for people in the cab depends on it. Ghost car: headL is used for it too (players.js:5467), so it works there as well after the fix.
- **G.heat is never raised by noise** (only =0, =9 at power on, decay): rule "loud people" does nothing. Wire it in noise() monsters.js:215.
- "Now about 1/1 hunters at the top" vs feel.md "within 3 m most: 3, 5, 4, 2 alone": mean compared with a maximum; alone the goal is green today.
- "Scares in the truck now 0": pace.cjs counts S.omen of every hunt when nobody near: will not be 0.
- `set` at the power station: gate opens 9 s after power on (story.js:621) -> set piece = 9 s, then 40 s rest. Today: ambient double speed + cap 8. Set piece gets much weaker.
- "Hands full" rule: job includes helping up a friend? check p.job. Existing rule: nothing new comes while somebody is down (chase.js:159, story.js:696, monsters.js:2465).
- Idle placed infected wake for a truck within 16 m + line of sight (monsters.js:943). In rest: one number there decides whether the city can ever be quiet. Idea: in rest they only turn their heads (= `watch`/`field` for free, no bodies from the pool).
- Yard: players start 17 m from the gate looking AWAY from it (yard.js:91 yaw PI, gate z 0, rigs z 33).
### NEXT
- p.job, live(), trader, photos; then one small run (nice 19, one page, copy of game.html): count placed + camps per stage, TR.flick vs headL.intensity, bot with all senders off = best case of the beat.
- Views: driver alone sees +-50 deg to the sides, two in front +-41, half screens +-40, quarter +-43 (main.js:1436, 1457-1458; computed). `field` "heads turn when you are level" (90 deg) = nobody in front sees it: must turn 30-35 m before. `slam` on the side window: driver alone sees only its front edge (41-50 deg), right window not at all; the windscreen pose exists already (lies.js:177-197).
- Visitor: bullets do not reach it: shoot() needs los() (players.js:1585), gate = tall wall (places.js:7368, world.js:376-382).
- own script: critic-s1/ceil.cjs (count / bot with all clocks held). Waits until test/all.sh is finished. Run: NODE_PATH=/home/user/rust-rig/games/rust-rig/node_modules nice -n 19 node ceil.cjs count ; ... ceil.cjs bot '[[1,3,150]]' ; WAKE=6 ...
- Settings: "Sudden scares: Off" exists (settings.js:83 'scare', story.js:634) and "Less movement: no flicker" (G.calm): plan mentions neither; visitor, slam, lights must obey.
- Name `sign` is taken 2x: m.sign = shield of the hauler (monsters.js:78, 287-294), HU.ph 'sign' (2469). MISTAKES 7, 9. Take another word.
- S.at: left/right is that of the NEAREST player only (sound.js:353-358), volume at 45 m = 12 %: `howl` left/right means nothing for four on one TV.
- No mirrors in cars (mirror.js:47 hangs on the truck, 125 only mode 'seat'), no radio for mode 'car' (story.js:470): "in the mirrors, on the radio" is only true in the truck.
- Ideas for more fear with the same work: (a) wire flick (b) placed ones only turn heads in rest (c) all signs are the SAME one, the visitor, recognisable, until he is shot (d) gate opens and he stands in your light instead of hanging over the gate (new pose, spikes, sliding gate, bullets blocked) (e) wire heat in noise(): "who shot?" (f) one long rest per area 60-75 s with nothing at all.
- Memory: one of the processes was killed by OOM at 11:24. Only ONE small page of mine, after the test run is over.
- MEASURED on my copy (ceil.cjs, 11:27-11:30 UTC): headL.intensity 1700 to 1700 with TR.flick true and false, control lights off = 0. So flick is dead, proven.
- MEASURED placed ones (start(0)), waiting + lying: desert 19-26 + 13-15, forest 4-20 + 2-4, snow 8-14 + 4-6, city 27-35 + 28-29. Camps: highway s-120 (3-9 raiders), loggers s530 (3-5), market s1130 (3-6), fort s1546 (4-8). Runner bodies: 6 of 7 free on 13 % of the road only, 4+ on 36 %, 3+ on 47 %, none on 35 %.
- MEASURED best case in the city with ALL clocks held every tick: enemy near 87 % (1 player) and 84 % (4) before metre 1500, no quiet piece of even 10 s. MY OWN FIX (wake at 6 m instead of 16) DOES NOT HELP: 94 % and 88 %. Do not recommend it alone. Next: who are the "sent" ones there, and is rest possible in areas 1 and 2.
- MEASURED best case, ALL clocks held every tick (bot, one run each, HU.t/spawnT/raidT/chase/tanker): area 0 (s -395..139) enemy near 61 %, quiet >=20 s: 1 (26 s). Area 1 (350..692) 45 %, 1 (44 s). Area 2 (673..1497) 75 %, 0. City 84-87 %, 0. Four players area 1: 64 %, 0. => a beat that only holds senders CANNOT meet the plan's goal (20 s twice per 3 min). Next: hook M.push / RA.push in an unminified copy (own folder) to name the senders that still fire.
- MEASURED who still sends with all clocks held (readable copy critic-s1/work, who.cjs, recorded by stack): crate `come<stepDrop` 2-4 runners, caller `bring<caller` 4 runners, camp cars `raidCars<campStep` 2 cars with 4 raiders, thief `raidSiphon<director` 1, brute at power on `walk<stepPlayer`, last stand `standBy`. Waiting ones wake: 17-18 by hearing a bang, 8-10 by seeing the truck => a shorter wake distance is the smaller half.
- MEASURED strongest rest (WAKE=3, deaf to bangs, camps no cars, all clocks held): forest 16 % near, quiet 56 + 58 s; snow 57 %, one of 22 s; CITY still 72 % before metre 1500 and no quiet piece of 10 s. => no beat can bring rest in the city: treat the city as the top, put the rest before it (s 850-1040, only 2 placed outdoors between 705 and 1078).

## FINAL NUMBERS (11:37-11:44 UTC, critic-s1/batch.sh, batch.txt; bot, 125-170 s each, one player unless said)
| area | today | all clocks held (2 lucks) | clocks held + placed ones asleep + no camp cars |
| 0 desert | 84 %, quiet>=20s 0 | 61/70 %, 1/0 | 51 %, 2 |
| 1 forest | 69 %, 0 | 45/49 %, 1/1 | not run |
| 2 snow..city | 89 %, 0 | 75/72 %, 0/1 | 49 %, 3 |
| 3 city before metre 1500 | 92 %, 0 | 87-91/92 %, 0/0 | 19 %, 1 (29 s) |
| 1 with four | 83 %, 0 | 64/53 %, 0/1 | area 3 with four: 15 %, 1 before 1500 |
CORRECTS the line above "no beat can bring rest in the city": it can, but only if in rest no placed one wakes by sight, bang OR caller. The upper bound is stronger than any rule (asleep even when hit).
Senders by stack: crate every run (8 runners with four), camp cars 4 cars 16 raiders with four, caller 4, gates crew 2+5, brute at power on.

## STATE: all done, next = hand the report over with SubagentHandback (nothing else open)
