# More guns (PLAN3 4f, 5)

The owner, 28 Dec: "add more guns", one by one. Every new one has a job that none of the seventeen we have does. Each goes through the list "how to build a gun so that it does not look like a toy" in `WISHES.md`, is fitted to the hands with `tools/grips.cjs` and has to pass `test/grip.cjs`, `test/racks.cjs` and `test/hits.cjs`.

What we have: loud and near (double barrel, pump), near and fast (submachine gun), middle (pistol, revolver, rifle), far (hunting rifle), silent and slow (crossbow), light (flare gun), many (machine gun), fire (flamethrower). Tools: wrench, bat, machete.

What is missing: something **quiet that stops them** instead of killing, a gun you **keep filling while you walk back**, and a **heavy tool**.

## 1. The nailer (short, thigh)
A yard's nail gun with a gas bottle under it and a coil of nails.
- Quiet (13 m), fires as long as you hold, 24 nails, each does little
- Nails hold: every hit slows an infected down, the fourth within two seconds nails its foot to the ground for 2.5 seconds. It pulls and claws, whoever is near can finish it. Then it tears loose. Brutes and other big ones only get slower. Raiders: only hurt
- Eats scrap: one piece is six nails. So it competes with repairs, and there is nearly always some
- With friends: one nails, the other hits

## 2. The lever rifle (long, back)
An old saddle rifle with a ring for the hand, brass sides, a mended stock.
- Eight pistol bullets, one good hit each, the lever goes down and up between shots, seen by everybody
- Filled one round at a time through the side. Press fire during it: it stops and shoots with what is in it. No other gun does that

## 3. The sledge (tool, across the bag)
A road worker's hammer with a head cut out of a rail.
- Slow, two hands, costs a lot of breath. What it hits goes down, also raiders. Boards, doors and barricades break with the first blow
- Does not kill faster than the machete

## Where they are found
At the trader, in crates and lockers, on raiders (lever rifle), in garages and on building sites (nailer, sledge). Not at the start.

## Test
`test/newguns.cjs`: the nailer eats scrap 1 to 6 and never makes any; four hits hold an infected for 2 to 3 seconds and it does not slide, then it goes on; a brute never stops; the lever rifle can be broken off after two rounds with two in it, and nothing is lost; the sledge brings an infected and a raider down and breaks a barricade in one blow; all three can be put away, laid down, sold, saved and loaded; pictures of each in the hand, on the body and on the ground.
