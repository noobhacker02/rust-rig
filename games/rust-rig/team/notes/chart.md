# The map that opens where you have been (job B, 30 Dec, built 17:05 to 17:44 UTC)

Owner: "a map which opens as we explore", "we can choose like a map for each zone". Picture: `o1/chart.jpg`. Code: `src/chart.js`, test `test/chart.cjs`.

## How a player lives it
Bag, page Map: a sheet of old paper, folded many times, a ring of a cup, stains. It is blank. Where somebody has looked round it is drawn in ink: road as two lines, table mountains with strokes down their walls, waves of sand, the dry river, the track to the ship, stones; firs in the wood, houses in the city. A name in handwriting comes when somebody has stood there (on foot, or with the car standing still), and the houses of that place with it. The truck is a small drawing, turned the way it stands. No people on it, no goal, no enemies.
Stick to the sides: the sheet of another zone. In a quarter of the picture the sheet is folded once: one half fills the quarter, stick up and down turns to the other half. Two in the front of the truck: the sheet lies on the right half, the driver keeps the left one.

## How it opens
- 90 rays in a second round every player, turned by the golden angle, a step every 5 m over the ground, until a hill or something solid (tall collider) is in the way. 60 m by night, 110 by day, 25 in a sandstorm.
- Whoever stands more than 7 m above the land around sees up to 350 m by day, but only 63 degrees where they look. At night nothing from up there.
- Squares of 10 m, one bit each, in `G.chart = {b: [four lists], n: {number of the name: 1}}`. 1,559 letters in the save. New trip: empty. "Try again": kept.

## How it is drawn
- Once for each zone and size of picture: paper, then the whole land in ink on a second picture that nobody ever sees, in about 110 to 180 small pieces, 1.5 ms of work in each picture. A square that opens is a blot in a mask, and there the ink is copied onto the paper.
- The browser puts lines aside and draws them all at once when somebody needs the picture: first that was one stop of 40 ms. `flush()` makes it draw after every piece.
- Words and the rose are drawn once and then laid on the sheet as small pictures: with the soft edge round every letter the page cost 2.5 ms to open, now under 1.

## Numbers (this machine, no graphics card, two others working on it)
| | |
|---|---|
| 100 m on foot at night | 192 and 178 squares at two places (2.4 % of the desert) |
| the same by day | 402 and 789 |
| in a sandstorm | 92 |
| a step with four people by day | 0.05 to 0.07 ms |
| opening the page, middle | 0.5 to 0.9 ms in a quarter, 0.8 to 1.1 ms on a whole 1080 screen (the drawing itself counted). The first one or two after a change: 5 to 7 ms on the busy machine |
| a new sheet | 25 to 150 ms of work, spread over 60 to 180 pieces, the longest 3 to 5 ms when the machine is quiet |
| smallest letter in a quarter | 14.5 dots |

## What I got wrong on the way
- Crests of the dunes from the four directions of the grid: it looked like a circuit board. Now the line follows the slope.
- A sheet for each zone only: two pictures of different size would have thrown away each other's sheet in every picture. Now up to six sheets lie ready.
- The scale bar was red as soon as the star was there.

## What others have to know
- `G.redStar = true` draws the star at s 338. It is saved with the map (`r`) and set back at a new trip by `newChart()`.
- `mapSvg()` and `mapText()` are gone. `MARKS` stays in `map.js` for `back.js`.
- What a note marks (`m` in `notes.js`) is on the sheet as a cross in pencil, as on the old map.
- `open.js`: one line, `export {MESA};`.
- A wall, a gate or a new place that should be on the paper: `land()` for land, `SPOTS` for a name.

## After it was put together (the lead, 17:55 UTC)
- **With four players the sheet of whoever sits beside the driver covered the whole picture, the driver's half too.** People in the front share one picture, and only the first of them has a right `rect`: `picOf(p)` in `main.js` is the picture somebody is seen in. The number of lines on the other pages was wrong for the same reason.
- The paper lies there at once (`.raw`), its ink comes piece by piece, the words when it is done. On a small sheet the title goes to the top when the truck stands on it.
- Packed as plain letters 0 to f instead of `atob`: that one is what a virus scanner looks for (`tools/safe.mjs`).
- The buttons are pressed in the test now, alone and with four.

## Not done
- The sheet is a page, not a thing in the hand; no crosses with the field glasses, no lines from the radio (plan, part b: later).
- What changes the land later (the wall at s 338) is not drawn.
