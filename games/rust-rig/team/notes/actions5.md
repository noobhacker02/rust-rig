# Actions 5: the fuse of the winch, siphoning, the front of a car (30 Dec 2026)

Job C of `brief-next.md`. Three of the four are movements now. **The petrol pump is not done, it is still the old wait** (`fuelFrom()` in `gear.js`, 9 L/s into the
truck, 5 L/s into a can), and so is siphoning from a **wreck** (`o.k === 'wreck'` in the same function).

## What is there

| Job | File | Steps | Time | Before |
| --- | --- | --- | --- | --- |
| `fuse` (part `'winch'`) | end of `src/filling.js` | `out` 0.66, `new` 0.48, `hum` 0.4 | 1.54 s | 1.2 s |
| `siphon` (part: a tank of `TR.tanksOf(c)`) | `src/filling.js`, next to `fill` | `cap` `in` `suck` `run` `out` `on` | 1.38 s, then 4 L/s | 4 L/s |
| `cfront` (part: the car) | `src/carfront.js` (new) | `lift` 1.15, four bolts | 3.1 s | nothing, it was there at once |

* **Fuse.** The holder is on the right end of the bumper of the truck (`truckbody.js`): black base, two brass clips. The right hand works the burnt one loose, holds it up and flings it
  away, then holds on to the push bar. The left one brings the new one from the pocket and presses it in, then the small lamp beside it flickers and stays on (only with a battery in).
  The lamp uses `X.warm` from `places.js`, there is no new material.
* **Siphoning.** Pouring the other way round, with the same hose and caps: cap off, hose in, the other end to the mouth, petrol climbs, a cough, hose onto the can. Bubbles run from the
  tank to the can. When the can is full or the tank is dry, the hose comes out and the cap goes back on. `c.caps['cap' + i]` is 2 when a cap was opened to siphon and 1 when it was opened to
  pour: that is how the game knows what a press does.
* **Front.** Chosen in the yard it lies before the car (`c.front = 0`). The page closes by itself after 0.35 s, so one sees it. Hold the button: two hands lift it over the bumper (`c.front = 1`),
  then two bolts on each side with the ratchet, right hand first, then the left one (`2` to `4`), then it is on (`undefined`). A short press while it lies there opens the page again.

## Things that will bite

1. **`c.front` is a count, not a yes or no.** `undefined` means "on", also for every front of a raider or of a saved game: `fit('ram', n)` always sets it to `undefined`. Only `layFront(c)`
   puts it on the ground. It is not saved: whoever loads a saved game in the middle of it finds the front on.
2. A front on the ground hits nothing (`nose()` in `cars.js`), and whoever drives off without lifting it leaves it behind. With one bolt it goes along.
3. **A test that measures hands has to call `updateWorldMatrix` itself.** Without a picture drawn the matrices are old: it said "the hands cross" for 15 pictures and they did not.
4. **Whoever stands before the nose looks at it from the front: their right hand is towards -x.** The first draft of the fuse had both arms crossed because of that.
5. A thrown thing that still flies when its step ends counts as "moves with nobody near" (`work.cjs`). Let it land inside the step.
6. The cap of a car whose side leans outwards towards the bottom has to hang further out (`hangs()`), or the hand is in the metal.
7. In the yard a full can beside a tank that was opened to siphon pours back. On the road it only puts the cap back on. That is the rule of "one press one way" in `yardcar.cjs`.

8. **Nothing may move, and nothing may appear in a hand, before the hand is there**: `W.w > 0.99`, about 0.2 s after the button went down. The fuse did both and the test found it (46, 7 and 13 cm).
9. `G.t` starts again with every trip. A time kept on the player (`p.fpress`) has to be compared both ways, or the page of the fronts opens by itself on the next trip.

## Not good yet

* The petrol pump and siphoning from a wreck: see above.
* **Not looked at by day**, and siphoning only at the pickup (the small car only in the test, jeep and bus not at all). The fuse not with a front on the truck: the holder is behind it, and an arm
  may go through the ram, the spears, the plough or the saws.
* In the first half second of the fuse only the right hand is in one's own picture, the left one is still at the pocket. While a bolt of the plough is tightened the sleeve hides the ratchet.
* The cage: the eye was raised so that both hands are in the picture while it is lifted. Tested, but nobody has looked at it since.
* A front that is on (`undefined`) after a saved game is loaded never had to be lifted.

## Tests

* `work.cjs`: rows `fuse`, `siphon a pickup`, `siphon a small car`. `yardcar.cjs`: scene `a front by hand` (four fronts on three cars, let go, a friend goes on, drive off without lifting it).
* All of them are red on the game before (`GAME=base2.html`).
* Pictures: `team/notes/a1/step5.jpg`.
