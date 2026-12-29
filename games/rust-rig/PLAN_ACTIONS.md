# A1: every action is a movement you see, not a wait

**State 29 Dec 17:15 UTC: plan, not reviewed yet. Nothing built.** The owner's order: first after the truck and the hands. Next step: a critic reads this, then step 1.

## Why it feels like waiting (looked up in the code, `src/hands.js`, `src/players.js` 3827, `src/gear.js`, `src/inside.js`)
- There are 28 jobs you hold a button for on foot, 4 from the seat of the truck, 4 ways to heal. They share **14 movements**.
- **Only 3 of the 14 know how far the job is** (`pour`, `fit`, `sink`; `lift` a little). All others repeat the same stroke every 0.5 to 1.1 seconds until the ring is full. A wrench that turns the same nut twelve times is a wait with a picture on it.
- **The thing itself does not change** until the end. Then it is suddenly done.
- One movement (`rummage`) stands for nine different jobs: a crate, a shelf, a body, a car, siphoning petrol, unscrewing a part, hanging a door, fitting a lamp.
- With something in your hands most jobs show **nothing at all** (`howOf` gives `none`).
- **Let go and everything is lost** (`p.hold = 0`). Real work stays done.

## The rule for all of them
1. A job is a chain of **beats** (3 to 8), not a loop. Each beat: the hand goes there, one thing visibly changes, its sound comes at that very moment.
2. **How far it is shows on the thing.** The ring goes (one switch in the settings brings it back).
3. **What is done stays done.** Let go after three of five nuts: three nuts are on. The next one, or a friend, goes on with the fourth. So it is kept with the thing, not with the player.
4. The first change comes within 0.4 seconds after the button.
5. About half a second for a beat. Nothing takes longer because a number says so.
6. The same beats drive your own hands and the body that the others see.
7. You can look about while you work, and both hands are busy. That is where the fear is.

## Every job, today and then
| Job (key) | Seconds | Today | The beats |
|---|---|---|---|
| Fit a wheel (`fw`, `cw`) | 2.8, 3 | wheel held up, then a wrench loop | lift it on, push till it sits, five nuts crosswise, each one clicks, last pull with the whole weight |
| Tighten a loose wheel (`ti`) | 1.8 | wrench loop | the wheel wobbles; with each of the nuts it wobbles less |
| Repair a door, bonnet (`sc`) | 2.4 | the same blow again and again | four blows, with each one the dent goes out a piece |
| Repair the engine (`sc`) | 2.4 | wrench loop | bonnet up, pull off the split hose, new one on, two clamps, the steam gets less and stops |
| Repair a lamp (`sc`, `fl`) | 2.4, 2 | fingers turn | broken one out, plug, push in, turn, it flickers, it burns |
| Fit an engine (`fe`) | 4, 6 | it sinks in | it swings in, sinks, three bolts, hose, cable, one cough |
| Take a part off (`sw`) | 1.2, 5 | rummage | four bolts, each one falls and rolls, then the part comes out into your arms |
| Battery (`fb`) | 2.4 | it sinks in | set down, first clamp, second clamp with a spark, the dials wake up |
| Hang a door (`fd`) | 3 | rummage | lift, upper hinge, lower hinge, two blows on the pins, push it shut to try |
| Fuse (`fu`) | 1.2 | fingers turn | black one out, a look at it, new one in, hum |
| Pour petrol (`po`, `cp`) | as long as it runs | pour, knows its level | cap off, can up, it runs and the can tips further the emptier it is, shake out the last drops, cap on |
| Siphon (`cs`) | as long as it runs | rummage | hose in, one suck and a cough, petrol runs through the hose, the level in the can climbs |
| Petrol pump (`fu2`) | as long as it runs | lever loop | nozzle off, into the tank, strokes at the lever, the counter turns with each one |
| Generator (`gen`) | several pulls | cord loop | each pull spins it a bit longer, lamps flicker with it, the third or fourth catches |
| Put a fire out (`ex`) | 2.2 | jet loop | pin out, jet, the flames get smaller from below, white smoke |
| Saw a tree (`log`) | 5 to 11 | saw loop | the cut gets deeper (seen from both sides), it cracks, it breaks, you roll it |
| Winch (`wr`), push (`pu`, `pc`) | as long as it goes | rope runs, body leans | stays, only the hands get better |
| Help somebody up (`rev`) | 2.5 | hand on the shoulder, up at the end | kneel, press on the wound, arm round the neck, up together, both stand |
| Search a shelf, box, gun safe (`se`) | 0.8, 2.4 | rummage | open it, push two things aside, take out what is really in it |
| Search a body (`ry`) | 1 | rummage | roll him over, one pocket, other pocket |
| Search a car (`cl`) | 1.2 | rummage | glove box or boot open, look under, take |
| Strip a wreck (`wk`) | 1.6 | wrench loop | three bolts, the part comes off, the wreck has a hole there |
| Break a crate open (`dp`) | 1.8 | rummage | bar under the lid, three pushes, with each one the lid comes up, boards fly |
| Rest (`bd`) | 3 | nothing | sit down, gun on the knees, breathe, the eye sinks and comes up again |
| Bandage, first-aid box, food, antidote | 1.6, 2.4, 1.2, 2 | some with movements of their own | three turns round the arm and pull tight; lid, spray, needle; open the tin, two spoons; cap off, into the leg, press |
| From the seat (`in-glass`, `in-engine`, `in-door`, `in-fire`) | 2.6 to 4 | loops | three strips of tape; two clamps; three blows; jet |

## Steps, each one can be looked at by the owner
1. **The beats themselves** in `hands.js` (one list for each job: when, where, what changes, which sound), done stays done, the ring goes. With the wheel as the first job (`fw`, `cw`, `ti`): five real nuts. A short film for the owner: is this what they meant?
2. Petrol, generator, fuse, battery (`po`, `cp`, `cs`, `fu2`, `gen`, `fu`, `fb`).
3. Repairs and parts (`sc`, `fe`, `sw`, `fd`, `fl`).
4. Searching (`se`, `ry`, `cl`, `wk`, `dp`).
5. People (`rev`, healing, `bd`).
6. The rest (`log`, `ex`, the four from the seat).
Reloading guns belongs to the job "better guns".

## How we know that it is right
New test `test/beats.cjs`, for each job in the table:
- The thing and the hands at 20 % and at 80 % of the job are not the same (today: the same for 11 of 14 movements, so it is red).
- At least three visible changes on the thing, never more than 0.7 s without one, the first one within 0.4 s.
- Let go after the middle, come back, a friend goes on: the finished beats are still there.
- With something in the hands: it is put down or shouldered first, never "nothing moves".
- The hand is at the thing when it changes (under 4 cm), and in no thing (as in `grip.cjs`).
- A strip of five pictures for each job, looked at by somebody who did not build it.

## What could go wrong
- **Too easy:** if work stays done, a wheel can be fitted in small pieces between two fights. We think that is more fun, not less, because you run back to an unfinished wheel. Watch it in `trip.cjs`.
- **Tests and the bot** count on seconds (`c.h`): the total time of a job stays about the same.
- **Hit while working:** the beat breaks off, the hands come up at once.
- **Two at one job:** the second one does the next beat (nut two and three at the same time), so together it is faster. Only where there is room.
- **Four on one screen:** small things such as nuts only for near eyes.

## Possible, not taken
Little games with buttons for each nut (press at the right moment): the owner asked for movement, not for tests of skill. Recorded hand movements from a pack: they never fit our things.
