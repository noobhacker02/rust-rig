# Plan H1: own arms and hands, hands of friends and raiders

Goal: from 3 of 10 to 7 or more. Real hands, chunky, worn, a bit like a cartoon. **State: trial done, plan reviewed (see the end), step 2 begins 29 Dec 16:10 UTC.** The trial runs in this copy; `OLDHANDS = true` before loading shows today's hands. Pictures: `test/out/hands-old-new.jpg` (8 views, same light, same pose).

## What is wrong today, and why (lines of `src/body.js` as it is on `main`)

| What one sees | Why |
|---|---|
| Grey lumps, a mitten with one thumb | `handMesh` (5609) melts tubes together on a grid of 4.9 mm (6.6 mm for bodies): no knuckles, nails, creases, seams |
| Black hands | The glove has the colour of coal (5724). In the night picture the middle one of all points of the hands has 31 of 255 |
| Feathers and felt | `bT` (3061) lays noise on for standing bodies, with (x, y + 0.6 z) and (z, y + 0.6 x). Where a lying arm rises at 31 degrees, the second number does not change across it: dots become lines |
| A red sausage | The sleeve is one cone, 7 to 12 cm thick, with a wave of 4 mm (5766, 5775). The upper arm too (5748) |
| Friends: a stump of skin behind the glove | The bare end of the arm (886) is thicker than the glove |
| Raiders: orange hands | The colour of the gang goes over the gloves too (2760) |

## What I chose

**The right hand of an artist, on our own bones, with our own surface.** "Modular Character Outfits - Fantasy" by Quaternius, figure Male_Ranger. `License_Standard.txt` says: "CC0 1.0 Universal (CC0 1.0) Public Domain Dedication". Selling is allowed. No "mixamo" in the file. Its hand already wears a glove without finger tips.

Turned down, after looking at pictures:
- **Better hands out of our own tubes:** many days for knuckles and the skin between thumb and finger, and still worse than this one.
- **The artist's pictures:** a finger has 93 x 63 points, too coarse for the own view, and they look like a fantasy game.
- **The artist's bones and lengths:** every grip on every gun would have to be made again. That stays the way out if the finger tips look squeezed.
- **A material of its own for hands:** one more thing to draw for every body.

## How it works

1. **`tools/hands.mjs`** reads the file, cuts out the right hand (glove and fingers) and lays it on the 17 bones of `fingers.js`: every piece of finger gets our length and thickness (last joints become 0.6 as long), the palm is fitted to wrist, knuckles and thumb. The artist's weights stay, at most 4 bones a point. The left hand is the mirror picture. The tool also gives the glove a thickness and turned-in edges, adds its end and a strap at the wrist, and writes `assets/hands.bin`.
2. **`src/handskin.js`** paints the surface once while loading, on the graphics card, onto the unrolled hand. Glove: leather, seams with thick thread, hems, cushions on the knuckles, patches in the palm and at the thumb. Skin: creases at the joints, nails with dirt. No picture is downloaded.
3. **Sleeve and upper arm:** an oval tube with 17 and 8 single folds, each with its own place, slope, length and height: close together behind the cuff and at the inside of the elbow, long and slanting between. The same list bends the shape and paints light and dark. Cuff with real thickness, tab and button, a sewn seam, a mended tear, leather on the elbow.
4. **Colours:** sleeve and knuckle cushions in the player's own colour. Raiders get leather of their own, not the colour of the gang.
5. **One material as today.** `aMt.z` = -1 (hand) or -2 (sleeve) picks the painted surface in the shader, `uv` is the place in it.
6. **Bodies** wear the same hand, coarser. The stump at the wrist goes. Infected and far-away bodies stay as they are.

## Numbers

| | Today | Trial | Limit |
|---|---|---|---|
| Triangles: own arm / upper arm / one hand of a body / whole friend | 8,090 / 3,232 / 2,739 / 50,173 | 12,904 / 2,520 / 2,164 / 49,431 | 13,500 / 3,300 / 2,300 / 50,200 |
| Meshes: own arms / one friend | 12 / 7 | 12 / 7 | the same |
| Page | 4,294 KB | +106 KB (84 shape, 22 code), before the old code goes | +120 KB |
| Pictures the shader of people reads, four players | 10 (measured) | 11 (one more, measured with one player: 7 and 8) | 12 (Windows allows 16) |
| Memory on the graphics card (worked out) | 0 | 22 MB | 22, on Low 6 |

## Tests

- **New: `test/arms.cjs`. Red on today's hands with 4 faults, green with the trial.** On the finished picture: hands too black (31, trial 44, limit 38) and feathers (how much all small edges run one way: 0.56, trial 0.45, limit 0.50). On the shape: a painted surface lies on every part and is not pulled (0 %, trial 80 %, limit 75 %). Also sleeve width, triangles, meshes.
- **`grip.cjs` with the trial: red on 3 of 13 guns.** Flare gun 9.9 mm deep (today 3.4, limit 6), sniper with everything built on 7.7 mm (today 5.9), sawn-off on a body touches with 4 % (today 6, limit 5). Has to be green before this is done.
- Not run yet: `hands`, `blow`, `limbs`, `racks`, `give`, `clothes`, `bench`. All of them, before and after.
- `test/handview.cjs` takes the pictures. It is no test: goes on the list of exceptions in `list.cjs`; `arms.cjs` goes on GitHub's list.

## Risks

- **Speed is not proved.** Four people on foot, drawn by the processor: 3.84 s a picture with both, scatter 3 %. That cannot show 0.3 ms. Better: time only the arms, thousands of times, and ask the owner for one look on a real computer.
- **Painting while loading:** 0.33 s here, drawn by the processor. Windows may need long to prepare the painter. If it takes more than 0.5 s: half the size, simpler leather.
- **Fingers in things that `grip.cjs` does not know:** wrench, can, wheel, doors. In the wrench picture a finger tip comes through the rubber, today too.
- Next to the new hands the friends' sleeves look like balloons. Not in this job: the reviewer may say if it should be.

## Order of work (after each step the game runs)

1. Tool, `hands.bin`, `CREDITS.md`. Nothing to see yet.
2. Own hands. Then `grip`, `hands`, `arms`. Make the three guns green: close the fingers on the real hand instead of on tubes (`tools/grips.cjs`), look at wrench, can, wheel and doors.
3. Own sleeve and upper arm, at every job of the hands, in the four colours. Paler thread, softer line round the nails.
4. Friends and raiders: gloves for each gang, no stump. `limbs`, `blow`, `racks`, `give`, `clothes`.
5. A watch on the left wrist, only if triangles are left.
6. Old code and switch out. Smaller pictures on Low. Speed before and after, `bench`, all tests, `node tools/names.mjs`, pictures, then the review.

## Review (29 Dec, by the lead, who has not built any of it)
**Go.** The artist's hand on our bones with our own surface is the right way; pictures of old and new next to each other: from 3 to 7. What must be better before it is done:
1. **Pistol, the picture everybody sees most:** the two thumbs lie across each other behind the slide and look like one lump. A real grip: both thumbs forward along the left side, the right one above the left one, the backs of the hands to the sides. Same check for every gun held with two hands.
2. **Sleeve:** the folds are too even, like a quilted jacket. Few folds, none like the next: close together at the cuff and in the bend of the elbow, the forearm between them nearly smooth with one or two long slanting ones.
3. **Nothing comes through:** wrench (a finger tip in the rubber), can, wheel, bandage, door handle. Close the fingers on the thing itself, and measure those too, not only the 13 guns.
4. **`grip.cjs` green on all 13 guns** without a softer limit.
5. Friends' sleeves (balloons) and bodies of raiders are not part of this job.
6. Memory: 22 MB is fine, 6 MB on Low. Painting while loading at most 0.5 s here.
7. Speed: the arms alone, drawn some hundred times, old against new, turn by turn. Not more than a tenth more for the whole picture of one player.
