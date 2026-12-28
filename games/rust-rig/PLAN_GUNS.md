# More guns (PLAN3 4f, 5)

The owner, 28 Dec: "add more guns", one by one. Every new one has a job that none of the seventeen we have does. Each goes through the list "how to build a gun so that it does not look like a toy" in `WISHES.md`, is fitted to the hands with `tools/grips.cjs` and has to pass `test/grip.cjs`, `test/racks.cjs` and `test/newguns.cjs`.

What we have: loud and near (double barrel, pump), near and fast (submachine gun), middle (pistol, revolver, rifle), far (hunting rifle), silent and slow (crossbow), light (flare gun), many (machine gun), fire (flamethrower). Tools: wrench, bat, machete.

What is missing: something **quiet that stops them** instead of killing, a gun you **keep filling while you walk back**, and a **heavy tool**.

## 1. The nailer (short, thigh)
A yard's nail gun with a gas bottle under it and a coil of nails.
- Quiet (13 m), fires as long as you hold, 24 nails, each does little
- Nails hold: every hit slows an infected down, the fourth within two seconds nails its foot to the ground for 2.5 seconds. It pulls and claws, whoever is near can finish it. Then it tears loose. Brutes and other big ones only get slower. Raiders: only hurt
- Eats scrap: one piece is six nails. So it competes with repairs, and there is nearly always some
- With friends: one nails, the other hits

## 2. The drum rifle (long, back). Was going to be a lever rifle
Working a lever turns the gun in the hand, which is just what the owner did not want to see. So the rounds sit in a drum in front of the trigger.
- Eight pistol bullets, one good hit each, goes through one infected into the next
- Filled one round at a time through a gate in the side. Press fire during it: it stops and shoots with what is in it. The pump shotgun works the same way

## 3. Later, not decided: the sledge, or a hand line gun
The critic (28 Dec): the sledge has no real job yet. Boarded windows are fixed scenery, doors of houses cannot be hurt, raiders do not fall from a blow. Either boards become breakable by the sledge only, with something behind them, or it is left out. The better idea for four friends: a hand line gun that drags a downed friend out of a crowd.

## Where they are found
At the trader, in crates and lockers, on raiders (drum rifle), in gun safes and among what lies about (nailer). Not at the start.

## Test
`test/newguns.cjs`: scrap becomes nails 1 to 6 and never more; four hits hold a runner for 2 to 3 seconds, it does not slide, then it goes on; brutes and haulers are never held; running into a nailed one does not move it and it cannot grab; a push tears the nail out; both guns that are filled round by round break off after two with nothing lost, also when you change guns; the drum rifle goes through one into the next, the revolver does not; the stock stays in front of the chest with every long gun; aiming and changing guns in every pair never breaks the view; both are saved and loaded.
