# What got better, in numbers

Newest on top. Every line was measured before and after with the same script. "Asked" is what the owner said, "delivered" is what is really there, also when it is less.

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
