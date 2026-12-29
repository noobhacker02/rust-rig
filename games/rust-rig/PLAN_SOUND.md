# S2: sound you are afraid of

**State 29 Dec: plan, not reviewed yet. Nothing built.** Next step: a critic reads this, then part 1.

## Why
The owner wants it scarier, and fear goes through the ears first. Today (looked up in `src/sound.js`, 29 Dec):
- **No place has a sound of its own.** A step in the ranger's house, in the open desert and between the houses of the city sounds the same. Only guns have an echo (`ECHO`: two delays, the same everywhere).
- **Walls do nothing.** `S.at(x, z)` knows distance and side, not whether a wall is between. Somebody behind the door sounds as clear as somebody in the room.
- **No music at all.** What the game knows about danger (`G.beat`, `HU.ph`, spooks) is never heard, apart from wind and rain holding their breath (`S.hq`).
- **Infected are made of plain tones** (`growl`, `scream`, `rasp`). We have 24 recorded ones that may be sold (CC0, `team/notes/resources.md` S4), nobody has heard them yet.

## What it must be like (what the player hears)
| Moment | Today | Then |
|---|---|---|
| A step upstairs or behind the door | clear, like beside you | dull, you hear THAT somebody is there, not where |
| You open the door | nothing changes | it gets bright and near at once |
| Shot in the forest / in the city / in a house | the same echo | long and soft / hard slaps from the walls / short and boxy |
| Nobody is there | wind | wind, and nothing else. **No music.** |
| Somebody is there and you do not know it | nothing | a very low tone that you rather feel, slowly |
| Hunt | screams | a pulse that gets faster the nearer the nearest one is |
| It is over | nothing | the low tone lets go in three seconds. You breathe out |
| A scare | its own sound | its own sound, and the music is OFF for it. **Music never tells you before** |

## Parts, each one ends with something you can hear
1. **Places.** Six rooms, made by calculation at the start (one after the other, like the engines): forest, desert, city street, wooden house, big hall (garage, station), cab. Each a short piece of falling noise plus a few single reflections, through the browser's own `ConvolverNode`. One bus for each place; a sound goes to the bus of the place **where it happens**, how much depends on the distance (far = more echo, less of the sound itself: that is what makes far sound far). `ECHO` goes out, guns use the same buses, louder.
2. **Walls.** For everything with a place: one look whether a wall is between it and the nearest player (the same question as `G.walled`), then a low pass at about 700 Hz and 6 dB less; an open door or window lets it through. Not for the player's own sounds. The answer is kept for a quarter of a second for each spot, so that ten steps do not ask ten times.
3. **Music that follows the danger.** No tune. Four layers, made by calculation, always running, only their loudness moves: `low` (two low tones that rub against each other), `air` (a cluster of high strings far away), `pulse` (a dull drum, 60 to 150 a minute), `metal` (single bowed notes, never twice the same distance apart). One number `fear` 0 to 1 out of what is there already: `HU.ph`, `G.beat.top`, distance of the nearest one who hunts, health of the weakest. Rules: quiet for at least 70 of 100 seconds of a trip; nothing rises within 3 s before a scare; off in the menu of a trip, at the camp fire and in the yard; its own slider in the settings.
4. **Recorded voices.** From the 24 CC0 recordings: three sorts (breath, growl, scream), mono, 22 kHz, small. Each infected gets a voice of its own (pitch and throat, by its number), so that you know the one from before again. First 6 files, measured against the ones made by calculation, then the owner has to listen before the others go in.

## Order and size
1 and 2 first (they change everything that is there), then 3, then 4. Parts 1 to 3 add no file. Part 4 about 200 to 300 KB.

## How we know that it is right (nobody here has ears)
New test `test/hear.cjs`, all drawn with an `OfflineAudioContext` like `sounds.cjs` and `motor.cjs`:
- How long it rings after a clap until 60 dB are gone: house 0.3 to 0.6 s, hall 1 to 1.8 s, forest 0.8 to 1.6 s, city 0.7 to 1.5 s with two or more single slaps, desert under 0.3 s, cab under 0.15 s. Red on the build of today (all the same).
- A step behind a wall: 6 dB less or more, and above 1500 Hz 15 dB less. Door open: within 2 dB of today.
- Over a whole trip with bots, four areas: share of time with music, seconds between the start of music and the next scare, loudness of music against steps between 500 and 4000 Hz (steps 6 dB above).
- No click (biggest step from one sample to the next), never louder than today at the top, cost: nodes alive after ten minutes the same as after one.
- Sound files for the owner: the same ten seconds in all six places, old and new one after the other.

## What could go wrong
- **Four on one screen:** `S.at` takes the nearest player. The place of the sound is the same for all, so echo is right for everybody; the wall counts for the nearest one only. Fine, but to be looked at.
- **Too much:** music all the time is not scary, it is a carpet. Therefore the 70 % rule and the slider.
- **Speed:** a `ConvolverNode` of 1.5 s costs next to nothing on a PC, but six of them always run: only connect the ones that are used.
- **Warning by music:** whoever learns that the low tone means danger, waits for it. So one time in four it comes and nothing happens, and scares come without it.
- **Headphones or TV:** very low tones (under 50 Hz) are not heard on a TV. Each low layer needs something between 80 and 200 Hz as well.

## Not in this job
Voices that speak, a radio with music in it, footsteps of players on other grounds (exists), new sounds for guns.
