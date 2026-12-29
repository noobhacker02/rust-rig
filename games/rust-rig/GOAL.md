# The goal

**A road trip through hell that four friends on one couch want to play again the next evening, and that looks and feels so good that a stranger would pay for it.**

Written on 29 Dec because the owner asked for it ("write down each decision we make, in depth, and what our goal is"). The sentence above is our reading of what they have said since 26 Dec. If it is wrong, the owner's word wins and this file changes.

## What it is made of, in the owner's words
| They said | So |
|---|---|
| "Fun games for me and friends first, maybe sell later" | Fun on the couch goes before everything that only looks good in a shop |
| Between Dying Light, Mad Max, Phasmophobia and silly co-op games | Moving feels free, the truck is a weapon, the dark is frightening, and friends make each other laugh |
| "Realistic but cartoonish", its own world, bold and chunky, horror that stays scary | A style of its own. Nobody mistakes a picture of it for another game |
| "Make every part proper" | A few parts that are really good, before many parts that are half good |
| "Whatever we have made isn't good enough" (29 Dec) | We do not polish what is weak. We ask why it is weak and make it again |
| "How it looks. How it feels. Not fun or scary enough" (29 Dec) | These three come first, before new places, new guns and new cars |

## The three things that come first
1. **How it looks.** You stop on any picture of the game and want to send it to somebody.
2. **How it feels.** Driving, walking, shooting and hitting answer at once, with weight. A friend who picks up a controller smiles in the first minute.
3. **Fun and fear.** Every minute has something to do, to decide or to be afraid of. Friends scream, then laugh.

## How we know that we are there
We do not decide that by feeling. Each number is measured before and after, and written down here.

| What | On 29 Dec | The goal | How it is measured |
|---|---|---|---|
| Marks for the pictures, 0 to 10, given by a helper who did not build it, next to real games | hands 3, houses inside 4, forest 4, raiders 4, infected 5, city 5, desert 5, texts 5, yard 6, menu 6, guns 7, snow 7, cab 7, truck 8 | 7 or more for every part, 8 or more for what is on the screen most (hands, friends, cab, road, truck, enemies up close) | The same places, the same light, every round (`team/notes/player.md`) |
| Feel: 0 to 50 km/h with the first truck | 6.2 s, back never steps out | about 4.5 s, a little slide in a bend | `team/notes/feel-scripts/drive.cjs` |
| Feel: every bullet pushes an enemy the same way, whatever the gun | 16 cm from the nailer to the hunting rifle, one sound | three strengths, own sounds for hit, head and kill | `feel-scripts/guns.cjs` |
| Feel: warning before an ordinary infected hits | none | 0.4 s, seen and heard | `feel-scripts/foot.cjs` |
| First fright | after 141 to 209 s of play | within 60 s | `node test/first.cjs 1,4` |
| Rest between fights: how much of the time an enemy is close | 60 to 96 %, one fight of 166 s | under 50 %, and 30 s of quiet after a fight | `feel-scripts/pace.cjs` |
| Pictures a second on the owner's computer | not known | 60 with two players | "Test this computer" in the settings, the owner tells us |
| Wishes of the owner that are really there | 90 of 153, 32 weak, 20 half, 9 missing, 2 dropped | none missing of those they have repeated | A helper checks every wish in the code (`team/notes/wishes.md`) |

## What it is not
- Not a list of features. A new gun does not help while shooting feels weak.
- Not a copy: no names, characters, models or designs from other games. Free parts by others are welcome when the licence allows selling (see `DECISION_LOG.md`, D1).
- Not finished because the tests are green. Finished when somebody who has never seen it plays it and wants to go on.
