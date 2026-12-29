# S1: scares in the truck, quiet between fights, a first scare within a minute

29 Dec 2026. Wish: "Not fun or scary enough", "Keep it scarier". Goal and numbers: `GOAL.md`. State: **built**, after the critic. What came out differently from this plan stands in part 0 and goes first.

## 0. What came out differently, and why
| Planned | Built | Why |
|---|---|---|
| Hold back the senders, then it is quiet | Whoever stands about does not wake for the truck in the quiet either, only the head turns | with all clocks stopped somebody was still near 61 to 91 % of the time (critic, measured) |
| Any runner does the scares | One road worker with shining stripes, all night, three lives (`G.fol`) | you know him from 50 m, that is what makes it creepy |
| A face over the gate | Only noises, and he stands in the headlights when the gate opens | the sign hangs in front of it, seen on the first picture |
| `slam` on the side window | `glass`: on the bonnet, both hands on the windscreen | whoever drives alone sees only 50 degrees to each side |
| `field` with bodies of its own | the ones that stand there turn their heads | more of them, for nothing |
| `howl` | left out | the hunt does exactly that, and there it is true. A false one would spoil it |
| new: `edge` | on foot he stands at the end of your light until you look too long | there was nothing for people on foot |
| `src/signs.js`, state `sign` | `src/spooks.js`, state `spook` | `m.sign` is the hauler's shield, `HU.ph === 'sign'` is a phase of the hunt |
| Under 50 % in every area | one quiet stretch of 25 s or more per area, city excepted | in the city even with nobody sent somebody is near 91 % of the time |

## What is wrong today (measured or read in the code)
| What | Number or place | Why it kills the fear |
|---|---|---|
| An enemy is near 60 to 96 % of the time, one fight took 166 s | `team/notes/feel.md` part 3 | Nothing to wait for. Fear is waiting |
| Eight senders, each with its own clock, nobody asks the others | table below | The chase fills exactly the pause that a hunt has planned (`chase.js:164`) |
| Whoever sits in the truck is never scared, unless bitten | `lies.js` `scare()`: for a seat the list is empty, so `p.calm = 6` and nothing | That is most of the trip, and all four can be in there |
| First enemy after 209 s alone, 141 s with four | `test/first.cjs` | The yard is safe and silent, then an empty road |

Senders today: road runners (`chase.js`, every 2.8 s while driving), ambient (`story.js` `spawnT`), hunt (`monsters.js` `HU`), raider cars (`story.js` `raidT`), petrol thieves (`raiders.js` `director`), big ones on the road (`chase.js` `CH.big`), under the truck (`story.js` `underStep`), the small scares per player on foot (`lies.js`). Apart from these: enemies that stand in a place, camps, and two set pieces (power station, last stand).

## How others do it
- **Left 4 Dead** (Booth, Valve, 2009): one director. Tension per player goes up with damage and with close enemies, and only goes down while nothing attacks. Build up, peak (a few seconds), fade (nothing new comes, the rest is fought out), rest (about 30 to 45 s, from memory), again. Weak groups get their rest earlier.
- **Dead Space (2023)**, "Intensity Director": no two big moments in a row. Between them small ones: a light, a noise, a pipe. Most of them hurt nobody.
- So: **one clock for all senders, real quiet, and in the quiet things that are only seen or heard.**

## The rules that stay
- Who is not bitten sees only real things (owner, 26 Dec). So every scare here is an infected that is really there: it can be shot, it shows in the mirrors, on the radio and on the scanner.
- Something is heard or seen before anything hurts. The yard stays safe: nothing gets in.
- When in doubt, scary before safe (owner, 29 Dec).

## 1. The beat: `src/beat.js`, `G.beat = {ph, t, w, len}`
`stepBeat(d)` once per step, before the senders. Every sender asks `G.beat.may(kind)` before it sends.

| Phase | What happens | Ends |
|---|---|---|
| `rest` | Nobody sends. One sign (part 2) somewhere between 35 and 70 % of it, in three of four rests | after 26 to 40 s x [1.25, 1.25, 1, 0.9, 0.8][players] x night factor (`G.mod.spawn`). After leaving the yard only 7 s |
| `wave` | One kind may send, chosen at the start: `raid` when `raidT` is due and the truck drives, `chase` when it drives, `hunt` when it stands or most are on foot. Its clock is set to now. A bit denser than today (runners every 2.0 s instead of 2.8, one more at the same time), so that the top is higher | tension of anybody over 0.7 for 3 s, or after 26 s (1 player) to 36 s (4), or the hunt or raid is over by itself |
| `fade` | Nobody sends. Who hunts and is over 26 m away and out of sight gives up | nobody hunts within 25 m (camps, raider cars: 45 m) for 3 s, or after 30 s: then the ones still out there give up |
| `set` | Power station until the gate is open, last stand: they send as today | then a rest of 40 s |

- **Tension** per player, 0 to 1: + damage / 40, + 0.35 a grab, 1 when down, + 0.05/s for each hunter within 10 m (at most 3). Minus 0.05/s, only while no hunter is within 20 m.
- **A fight you start yourself** (you wake somebody in a house, a camp shoots): rest turns into fade, nothing is added, afterwards the rest that was left, at least 15 s.
- **Loud people get less quiet:** with `G.heat` over 3 the rest runs 1.6 times as fast. It is told once ("Noise brings them sooner"), so it is something to play with.
- **When your hands are full:** from 60 % of the rest on, when somebody works on foot (holds a job, carries a wheel or the engine) or stands more than 14 m from the others, the wave starts now, always with the sign and the silence of a hunt before it.
- The big one on the road, the one under the truck and the thieves may come in `rest` only in its last third, never within 12 s after a fight.
- A clock that a test holds (over 900) stays held, and then nothing of the beat interferes: old tests go on meaning what they mean.

## 2. Signs: `src/signs.js`, real, seen or heard, they hurt nobody unless you go for them
| Sign | Where | What | After |
|---|---|---|---|
| `cross` | driving over 4 m/s | One sprints across the road 28 to 45 m ahead, in your light, bent low, snarling | gone in the trees. If you hit it, you hit it |
| `watch` | driving | One stands at the edge of the road, arms down, quite still. Only the head follows you | half the time that was all. Half the time it screams when you are past and runs after you for 6 s, in the mirrors |
| `field` | driving, open land | Four to six stand in the field 16 to 26 m from the road with their backs to you. When you are level, all heads turn at once | they stay. Horn, a shot or somebody who gets out near them: they all come |
| `lights` | rolling or standing, somebody in the cab | Headlights stutter, die for 1.5 s, come back: one stands in front, as far as you need to brake, screams and runs off to the side | the same trick as the first fright today (`G.man`), but no longer only once |
| `slam` | standing or under 3 m/s, somebody in front | Steps, then two flat hands hit the side window and a face comes up to the glass, 2 s | it drops down and runs off. If that door is missing, it grabs, after 0.7 s of warning |
| `howl` | on foot | One calls on the left, 45 m away. One answers on the right, nearer. Then nothing at all for 12 s | counts as the start of a hunt in one of three cases |

Which one: what fits, never one of the last two, each has its own pause (at least 2 minutes for the same one). The small scares on foot (`dash`, `behind`, `slam` of a door) stay, but only in `rest` or `wave`, not in the middle of a fight.
All bodies come from `spawn()`, state `sign` in `monsters.js`: own small step, may be hit, turns into `hunt` when shot at. A sign gives its body back when it is over. At most 6 bodies, and only if `used()` leaves 6 free.

## 3. Somebody at the gate of the yard: `src/visit.js`
Today the yard is safe and nothing happens. New, after 22 to 30 s, or earlier when somebody walks up to the gate:
night sounds stop, the red lamp stutters → slow steps outside, nails along the sheet metal from left to right → one second of nothing → the gate jumps with a bang, then again, harder → two hands and a face over the top between the spikes, it looks at the nearest player and screams, 2 s → it falls back outside, runs off, the night sounds come back. One line: "Nothing gets in here. But it knows where you are".
- It can be shot while it hangs there. It never gets in, it hurts nobody. The gate moves 3 cm at most, its wall in the game stays where it is.
- First trip always, later trips 2 of 3 and at another moment.
- **It keeps its word:** 6 to 9 s after you drive out, the same one (same body, same rags) comes from behind the wall, with one more for every two players. That is the first wave.
- `main.js` does not step infected while the yard is on (`calm`): the visitor gets its own step there.

## 4. What it has to reach
| | Now | Goal | Measured with |
|---|---|---|---|
| Enemy on them, share of the time (bot, 8 runs) | 60 to 96 % | under 50 %, city under 65 % | `feel-scripts/pace.cjs`, same seeds, before and after |
| Longest fight without a set piece | 166 s | under 70 s | same |
| Quiet of 20 s or more, per 3 minutes | 0 | 2 or more | same |
| Scares for people in the truck who are not bitten, per 10 minutes | 0 | 4 to 8 | new test |
| First fright | 141 to 209 s | under 45 s | `first.cjs` |
| First attack after the gate | 40 to 100 s | under 15 s | `first.cjs` |
| Hunters near at the top of a wave, alone / four | about 1 / 1 | 3 or more / 5 or more | pace.cjs |

**Tests, red first:** `test/beat.cjs` (a drive of 200 s with fixed luck: rests really are quiet, waves end, weak people get rest sooner, power station and last stand send as before, nobody disappears in sight), `test/signs.cjs` (each sign by hand: the body is real, it is in sight and in the light, hurts nobody, can be shot, gives everything back: bodies, lamps, headlights), `test/first.cjs` (first fright and first attack get a limit).

## 5. Order of work
1. `pace.cjs` and `first.cjs` on today's build, numbers written down. 2. `beat.js` and the senders, `beat.cjs`. 3. Visitor and first wave, `first.cjs`. 4. `cross`, `watch`, `field`, `lights` (one body, no new pose). 5. `slam`, `howl`. 6. Numbers again, pictures, then somebody else tries to break it. After each step the game runs.

## 6. Risks
- **Too easy:** fewer enemies in total. So waves are denser, and the kills per trip are compared. If the bot loses less health than before by more than a third, waves get bigger.
- **City:** so many stand there already that rest may never come. Then fewer of the placed ones wake at once, not more rest on paper.
- **Bodies:** 24 at most for everybody. A sign may never take one from a fight.
- **Cheap tricks wear out:** every sign rare, never twice in a row, and most do nothing. What does nothing makes the next one work.
- **Lights off while driving** is unfair in a bend or at a wreck: only on a straight piece with nothing in the way for 40 m, and under 14 m/s.
