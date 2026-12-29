# Breaker, 29 Dec 22:29 UTC start (20 minutes at most). Build bf0c9abb
Saw = seen happen in the game. Suspect = only read.

## 1. SAW. STOPS THE GAME (all players, only a reload helps). Two at one wheel, the first was knocked over while hanging it on
- Do: player 1 hangs a wheel on (the first 0.8 s) and is knocked over. Player 2 picks the wheel up, hangs it on, sets 2 nuts, lets go. Player 1 stands there and holds the button ("Player 2 is at this wheel").
- Happens: at most 0.8 s later `TypeError: Cannot set properties of null (setting 'fit')`. main.js:1685 asks for the next picture only at the end of loop(), so an error in tick = the picture stands still for ever, for everybody.
- Should: player 1 goes on with the nuts.
- Proof: scratchpad/brk/w2.js (c3: ERROR, wj still {k: hang} while the wheel is on with 25 health).
- Cause: players.js:2182 takes the old p.wj because only the part is compared; 2201 `p.carry.fit` without a carry. p.wj is not cleared by knock/goDown/startGrab, and not by "soft" words (3946-3990: only jobs with `h` or no job at all clear it), so {k: hang} stays while the text is "This wheel is gone" or "Player 2 is at this wheel".
- Fix idea: in wheelGo start new when `J.k === 'hang'` and the wheel is on (or no carry); clear p.wj in knock and startGrab.

## 2. SAW. SPOILS IT (split screen: the friends see it all the time in houses). A gun that touched a wall once points at the sky from then on
- Do: stand close at a wall, look a bit down or aside (any gun or tool). Step back to 1.2 m, turn round, aim for 2 s.
- Happens: in the own view the gun is down (p.wk 0). On the body the friends see it stays upright: p.wb 1.00, gun points up 0.99, ahead 0.04. All 9 guns and tools tried.
- Should: come down as soon as there is room, as in the own view.
- Proof: scratchpad/brk/a2.js ("ratchet").
- Cause: atwall.js:187 atWallCheck only ever raises st.wbx (+0.1 a picture up to 1); atwall.js:148 lets go only when no wall, pole or tree is within 1.45 m (`!W.length`) or k < 0.02, and k is never under wbx. So it can not come down inside a house.
- Fix idea: let wbx sink by itself (about 1 per second) when the last check was not deep.
- Not a problem: own view does not flicker (1728 cases, 9 weapons: biggest move of the gun 1.1 cm a picture after it settled).

- How often: 30 s walk with a rifle in 7 real houses (a4.js): body gun up while the own view is free 8 to 33 % of the time (worst: s 288, 33 %).

## 3. SAW. SPOILS IT. Forest chase: the lamps come on far too early, the fright does not happen
- Do: drive through the forest at 11 m/s when the chase starts (six runs on rails, s 370 to 550, 1 and 4 players; c2.js).
- Happens: the words say "Engines in the trees BEHIND us. And no lights", but one car (the second of 2, the third of 3 or 4) starts 78 m AHEAD and stands there without lamps. After 6 to 7 s the truck comes within 22 m of THAT car and all lamps go on. The real chasers are then 52, 83, 90, 61, 49/74/67 and 95/99/160 m behind. With a truck really driven and 4 players (c1.js) nobody came close in 14 s, then the lamps went on by the clock at 25, 48, 73 and 189 m.
- Should: lamps on when the ones BEHIND are close. The car ahead dark on the road is also a wrong word ("behind us").
- Cause: raiders.js raidCars `ahead` (2738) is not switched off for `dark`; the test for 22 m asks every car, also the one ahead.
- Not new: cars that stop, stand 4 to 18 s of 22 s and never get closer than 26 to 70 m: the same with the old start on the road (c2.js, both columns).
- It does work when the truck stands or stops: then a chaser from behind sets the lamps off at 22 m (1 stand 440, 1 drive 420, 1 back 560, 4 stand 600).
- Standing truck (1 and 4 players) and driving backwards: they arrive, get out, nothing stuck for ever. One of 4 cars crawled 20 s through the wood, 11 to 24 m beside the road (4 stand 600).

## 4. SAW. small. The wheel is still tightened while the truck drives away
- Do: player 1 tightens nuts, player 2 starts and drives. Happens: at 1.6 and 2.9 m/s the nuts go on, player 1 slides along, the wheel is at 100 when the truck does 5.9 m/s. Fitting stops at 0.6 m/s, tightening does not.
- Cause: players.js:2579 (`n.need === 'tighten'`) calls wheelJob without the check of TR.spd that jobs() has at 2286. (w6.js, drive1)

## 5. SAW (picture). SPOILS IT. At the wheel players 2, 3 and 4 have a hard black shadow over half of it, player 1 has none
- Do: two or four players, each fits a wheel in the dark with the torch on (Medium, desert, s 150).
- Happens: for player 1 the wheel is lit and the nuts can be counted. For 2, 3 and 4 a black shape with a hard edge lies over the right half and the lower left, the next nuts are in it. The same shape at every wheel, so it goes with the player, not with the wheel.
- The hand itself is right: tool 0.5 cm from the nut, nut near the middle of the picture (0.17 of the half width) for all, with 2 and with 4.
- Proof: scratchpad/brk/split4.png, split2.png (s1.js).
- Cause (read, fits all four pictures, not proved by a change): look.js:663 asks for new shadow maps once per frame, so they are drawn in the first view. The body of player 1 lies on a layer his own camera does not see (players.js:781-782, 5+i), so it throws no shadow in his torch. The bodies of 2, 3, 4 are seen by camera 1, so each of their torches also draws the shadow of the one who holds it. At a wheel the torch stands at or behind the head (players.js:5650, tz down to -0.12), so the own head and shoulder are in the beam.
- Old game, player 2 at the same wheel (other step, other pose, weaker torch): no such shape to be seen (brk/split2old.png). The mistake can be older, the four times stronger torch and the pose close to the wheel make it visible.
- Fix idea: leave the owner's body out when his own torch draws its shadow map.

## Tried, held
- Wheel: knocked over among the nuts, all four wheels, two people at two wheels, shot off in the middle, new trip after a half-fitted wheel, 2 and 4 on the screen (tool 0.5 cm from the nut).
- Throwing: disturbed within 0.38 s by another gun, reload, bag, jump, grab, knock, down, dead, climbing into the truck, pressing again: nothing lost, doubled or stuck (t1.js, t2.js). Not possible from a seat, the old game neither.
- Walls: 830 looks out of windows and doors in 6 houses, gun across the chest once; infected 0.45 to 1.2 m ahead with a wall behind: pistol, shotgun and rifle kill it as in the open (a7.js). a6.js says the opposite for guns, that script was wrong (gun not ready).
- Light with a torch: turned from the headlights into the wood (High, 100 %), lamps die (Low, brightness 60): never under 52 % of the picture over 14 of 255. Only these two scenes, l2.js.
- Yard: other truck and back with a half-fitted wheel, the three nuts stay (y2.js).

## Staged by my scripts, not played by hand
- 1: rig.knock threw player 1 over, the wheel was put into player 2's hands; all steps after that were normal pictures of the game with the buttons held.
- 2: the 100 % case was set in place, the 8 to 33 % come from walking through houses.
- 3: truck on rails for the six runs.

## Not reached
Somebody leaves or loses the controller in the middle of the wheel; gun at walls from the truck bed, in the cab, at a door that opens, at a friend, narrow corridor on its own; four people far apart, pause and back, "Less movement", out of the yard gate, dying lamps on High. Sniper and crossbow at arm's length.
Ended 22:48 UTC. My browser is closed, nothing in the repository was written.
