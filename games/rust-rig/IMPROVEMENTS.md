# What got better, in numbers

Newest on top. Every line was measured before and after with the same script. "Asked" is what the owner said, "delivered" is what is really there, also when it is less.

## 30 Dec 2026: places with an end, the car put together, engine and petrol by hand
**Asked:** "not unlimited", "you can often clear places", every action a movement. **Delivered:** all of it for infected, raiders, both cars, engine and petrol. Not yet: the fuse, a front one sees being bolted on, the petrol pump, siphoning by hand.

| | Before | Now | Script |
|---|---|---|---|
| New infected in 5 minutes at the ship when everybody there and around it is dead, 1 player (asked for all the time) | 3, for ever | **0** | `bunch.cjs ship` |
| The same in 2 minutes with 4 players | 4 | **0** | same |
| Longest time without any fright for whoever stays at such a place | 218 s in the first try | **65 s** | `bunch.cjs stay` |
| Scares in 10 minutes, desert, 1 player (three drives) | 12, 16, 24 | 16, 28, 24 | `couch.cjs`, breaker |
| The same with 4 players | 12, 12, 12 | 20, 16, 16 | same |
| Fights in 10 minutes, desert, 1 player | 20, 16, 16 | 24, 12, 16 | same |
| Things to do at the car in the yard | none | a wheel with five nuts, petrol, four fronts | `yardcar.cjs` (46 wrong on the build before) |
| Hands of the driver of a car beside the ring of the wheel | 13.8 mm, not seen before | 4.2 mm | `grip.cjs` |
| Draw calls with nine cars in the picture, four players | 1821 | 2305 in the first try, **1890** now | breaker, `perf.cjs` |
| Can a car whose flame pipes were used burn out? | the game stopped, in every version since they exist | yes | `yardcar.cjs` |
| Time for one step of the game, four players apart | 1.6 ms | 1.6 ms | breaker |

## 29 Dec 2026: the truck feels strong and heavy (F1)

`test/drive.cjs` (red on the build before: 6 things wrong) and `test/motor.cjs`.

| | Before | Now |
|---|---|---|
| 0 to 50 km/h, Hauler | 6.2 s | **4.3 s** (Sand Runner 3.7, Breaker 4.1) |
| Top speed | 74 | 74, on purpose |
| A gear change | nobody feels it | a quarter of a second without pull, then a push |
| Foot off the pedal, from 50 to 25 | 17 s | **8 s** |
| Head of the driver when braking: truck, cars | 2.3 cm, 0 cm | 2.8 cm, **3.3 cm** |
| A kerb | nothing | a jolt, a thud, things rattle in the back |
| Engine | two plain tones | puffs from 4, 6 or 8 cylinders, bright with the pedal down, dull with it up |
| Loudness for the ear, idling to full | 3 dB apart | **14 to 17 dB apart**, idling 5 dB quieter than before |
| A step behind you beside the idling truck | | stands out by 9 dB (2 dB in the first try) |
| Gear changes in ten seconds, half the pedal up a hill | up to 16 (worked out by the critic) | at most 3 |
| A raider's pickup when you floor it at 20 km/h | falls 12 m behind the stronger truck | stays with you |

## 29 Dec 2026: quiet, waves, and one who follows you (S1)
**Asked:** "Not fun or scary enough", "keep it scarier". **Delivered:** the beat, the road worker, the gate. Not yet: scares for people in other cars than the truck beyond the road ones, music that follows danger (S2).

| | Before | After | Script |
|---|---|---|---|
| Every clock runs out at the same moment, 50 seconds long: seconds with two or more kinds of trouble at once | 49 | 0 | `beat.cjs` |
| The road worker leaves while you look at him | (new) at first gone in the middle of the picture, 16 of 21 times | never, he runs off | breaker, `beat.cjs` |
| His leap onto the windscreen, the furthest his body moves in one step | (new) at first 2.4 m | 0.2 m | `beat.cjs` |
| Fallen bodies that glide on over the ground by themselves (since the first version) | 2 of 42, furthest 2.2 m in 4 s and no end | 0, furthest 0.6 m | `weight.cjs` |
| Headlights when the game says "out" | 1700, as bright as ever, since the first version | 0 | `beat.cjs` |
| An infected at the roadside when the truck passes, in the quiet | wakes, 4 of 4 | stays and turns its head, 4 of 4 | `beat.cjs` |
| Scares for people who sit in the truck | none, unless bitten | six kinds, all by somebody who is really there | `beat.cjs`, pictures `feel-scripts/spooks.cjs` |

## 29 Dec 2026: the pace once more, old against new in all four areas (S1)

`team/notes/feel-scripts/pace.cjs`, the bot drives 150 seconds, one drive for each box, so single numbers jump. Old = the build before S1 (e77e4c7d), new = `main` (dda40298).

| | 1 player, old to new | 4 players, old to new |
|---|---|---|
| Someone is after them, % of the time (forest, desert, snow, city) | 82, 40, 72, 68 to 50, 46, 70, 69 | 82, 85, 91, 97 to 57, 72, 70, 88 |
| Middle of the four | 66 to **59** | 89 to **72** |
| Scares in ten minutes, middle | 6 to **11** | 11 to **14** |
| Nothing at all, % (time to be afraid) | 7 to **18** | 7 to **13** |
| Health lost, all four drives | 427 to **331** | 1672 to **1500** |
| Quiet of 20 seconds or more | 3 of 4 drives, now also 3 of 4 | never, and still **never** |

**The last line is the open point.** Looked into it: while the four bots were in a fight nobody new was sent (the beat was in "fade" 54 to 80 % of the time). The fight itself did not end, because the bots stand beside a raider camp with the truck and hardly shoot (one shot in ten seconds each). With helpers that shoot like people (`TEAM=1`) it was the same picture: one camp for more than 60 seconds, both sides behind cover. A camp is a place one can leave, so this says little about four real people. **Not proven for four players.**

## 29 Dec 2026: guns kick and hits are felt (second part of G1)
**Asked:** "How it feels". **Delivered:** all guns but the crossbow bow string and the harpoon. Not felt by anybody with a real controller yet.

| | Before | After | Script |
|---|---|---|---|
| Head goes back with a shot: pistol / shotgun | 0 cm | 1.3 / 3.1 cm, a little to the side and with some roll | `shots.cjs` |
| Climb that stays and that you pull down yourself: one shotgun shell / 20 rounds from the submachine gun | 0 | 1 degree / 5.6 degrees | `shots.cjs` |
| What tells you that you hit | one thud for everything | a mark in the middle: pale for a hit, yellow for the head, red for a kill, with sounds of their own (can be switched off) | `shots.cjs` |
| Nails for one runner | 22 | 10 | `shots.cjs` |
| A flare that sticks in an infected | burned it for ever and never killed it: a fault | dead after 3.3 s | `shots.cjs` |

## 29 Dec 2026: infected move like something that was alive (M1)
**Asked:** "How it looks, how it feels, not fun or scary enough", and since 27 Dec again and again "more fluid". **Delivered:** the infected who walk upright. Raiders, friends and crawling infected still move the old way (M2).

| | Before | After | Script |
|---|---|---|---|
| Two infected next to each other, the least they differ while walking | 1.2 cm | 11 cm | `moves.cjs` |
| Feet that slide, for every metre (runner, 0.5 to 4.6 m/s) | 18 to 55 cm | 0.3 to 2.5 cm | `moves.cjs` |
| The same, the brute | 33 to 71 cm | 0.1 to 0.9 cm | `moves.cjs` |
| Different walks | 1 | 8 (four recorded, each also the other way round), 2 runs, 4 ways to stand | |
| Infected who wait | stand on one spot | go a few steps now and then, stay within 4 m | `moves.cjs` |
| Sound of their feet | none | every step, by the ground they walk on | |
| Getting up after a fall | straight up in 0.7 s like a board | over one knee in 1.25 s | |
| Time for 11 of them, every picture | 0.18 ms | 0.19 ms | `moves.cjs` |

## 29 Dec 2026: hits, bullets and a warning (first part of G1)
**Asked:** "How it feels". **Delivered:** the rules behind it. Recoil with weight, own sounds for head and kill, and a mark on the screen are still open (G1).

| | Before | After | Script |
|---|---|---|---|
| A runner shows that it is about to strike | not at all | 0.43 s: it rears up, arms out, and snarls. Run or hit it first and you get away; walking backwards is not enough | `hit.cjs` |
| A runner under fire from a submachine gun, in 2 s | 0 m: frozen on the spot | comes 4.2 m (without fire 7.7 m) | `feel-scripts/guns.cjs` |
| How far a hit pushes the body | 16 cm, whatever the gun | nailer 8, submachine gun 13, machine gun 18, rifle and shotgun 21 to 23 cm | `feel-scripts/guns.cjs` |
| Crouched in the dark for 40 s, infected 4 m away | never found | found in 7 of 14 tries (the owner: keep it) | breaker, `team/notes/breaker-m1.md` |
| Feet of infected on a hill, deepest in the ground | 12.2 cm | 4.2 cm | `moves.cjs` |
| Pistol fired into the sky, enemy 8 m away | hits (35 damage) | misses | `hit.cjs` |
| Several enemies in one line | sometimes the one behind was hit | the first one in the line | `newguns.cjs` |

## 29 Dec 2026: things that were built and never arrived
| | Before | After | Script |
|---|---|---|---|
| The picture gets wider at 70 km/h (speed is felt) | 0.4 degrees | 8.2 degrees | `feel.cjs` |
| Raiders whose gun in the hand is the gun that shoots | many were not | all | `camp.cjs` |
| When the raider with the big gun falls, somebody takes over his job | never | always | `camp.cjs` |
| Tests that GitHub really runs | 15 of 37 | all | `list.cjs` |
