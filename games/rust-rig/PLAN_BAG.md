# The bag, the inventory page, several guns (PLAN3 4f, steps 2 to 4)

The owner, 28 Dec: "add more guns and bag and inventory management nicely and multiple handling guns ... go one by one". The plan was reviewed by the critic on 28 Dec; what they found is worked in. Easy and quick: no weights to add up, no minigame, no pause. Friends have to talk: "who has the bandages?"

## Today
One list `bag` in `gear.js` for everybody together, without a limit. The page "Bag" is a list of lines. At most 3 guns and a tool, one button goes round.

## The bag
1. Everybody has a bag of their own: 8 places, 10 when playing alone. Materials share places, 12 pieces in any mix. Bombs share, 3 in any mix. Else one kind to a place: shells 24, bullets 60, rifle rounds 36, bolts 12, flares 6, bandages 4, food 4, medkits 2, antidotes 2
2. A box in the back of the truck for everybody, 16 places, a real one with a lid. With a car as main ride it is the boot. It counts for you in the truck, within 4 m of it, or at a workbench whose bay the truck stands in
3. Your own bag pays first, then the box. Never a friend's bag. The number at the bottom shows both: "12 +36"
4. What does not fit stays where it was: containers keep the rest, things on the ground have a number. Nothing is sold, made or bought without room for it
5. `supply` fills every player's own bag (shells and bullets shared out, a bandage each), medkit and bombs go in the box
6. Down: the bag stays with you, a friend can take things out of it. Dead: your things go into the box
7. An old save goes into the box, even if it overflows. Bags of players who are not there too. Whoever joins late gets a starter bag
8. Code: no hidden "who". `have(p, k)`, `use(p, k, n)`, `put(p, k, n)` (gives back what did not fit), `can(p, c)`, `pay(p, c)`, `all(k)` only for saves and tests. Jobs that finish later check again at the end and say why not. Game over asks whether somebody who is down can reach a bandage. A roadblock asks for and takes what the cab and the box have

## The page
1. Opens in your own part of the screen, the game goes on, you stand still. B or a hit closes it. Two in front of the truck get half a picture each, the driver only when the truck stands
2. Left your bag with pictures and numbers, right the box, or what lies here. On top your guns
3. Stick chooses, A uses it, X puts it over to the other side, LB and RB go to making, map and notes
4. "Pack" in one press: materials into the box, then ammunition for your guns, a bandage and a tin out of it

## Several guns
1. Two long guns, two short ones (pistol, revolver, flare gun, sawn-off), one tool. More than today, and nobody loses anything except a third long gun: the box has 2 places for guns
2. Everybody sees them: beside the rucksack, on the thighs, across the bag (**built 28 Dec**, `racks.js`, `test/racks.cjs`)
3. LB: the gun you had before, again within a second: the one before that, and so on. The hand puts one away where it belongs and takes the other
4. No room: the gun of the same sort lies down where the new one was

## Order: every push stays whole
- [x] 1. (28 Dec, `bag.js`, `test/bag.cjs`) The page remembers which button is held (it opens and closes by itself when you hold it). `bag.` in the code becomes `have / use / put` with a player, still one shared bag. Nothing changes for players
- [x] 2. (28 Dec, `inv.js`) The page on the shared bag: pictures, numbers, use
- [x] 3. (28 Dec) Own bags, the box, the rest that stays, supplies, saves, Pack, moving, dropping, giving. In one push. Test `bag.cjs`: nothing made or lost in 2000 random steps with four players; two down with one bandage; paying at a roadblock; saving from inside a page; a full bag at the trader; another ride; joining late
- [x] 4. (28 Dec) Rule for the guns, LB, 1 to 5 on the keyboard, a strip of pictures, putting away and taking out so that everybody sees it. Every gun keeps its place on the body. Still open: gun places in the locker
- [ ] 5. A bigger rucksack that you find (12 places) and see, a bigger satchel for the scout, taking from a friend who is down

## What came out different while building (28 Dec)
- The box is the locker behind the bolted hatch on the left of the truck, under the raised planks: the room was there already, nothing overlaps
- What does not fit in a bag lies on the ground tied up in a cloth. So containers need no rest of their own, and laying something down is the same thing
- Dead: your things lie where you lie, or in the locker when the truck is within 8 m. At the next checkpoint everybody gets the usual supplies
- Steps 2 and 3 are one push

## Review of the build (28 Dec, the breaker), all worked in, `test/bag.cjs`
Locker of a car, bundles kept when saving, bundles beside furniture and on the floor, laying guns down only on foot, the bandage beside somebody who is down, page in the cab and while driving, more than 16 places, page closes when grabbed or knocked over, packing shares the locker out, the trader sells nothing you have no room for.
