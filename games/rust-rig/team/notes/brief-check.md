# The big check of the whole game (written 30 Dec, 17:50 UTC, by the lead; not started)

**Why:** the owner, 30 Dec: "in-depth checks and analysis of the entire thing, plus I gotta plan the game as well". "I know there are a lot of issues." Reasons and order: D40.
**When:** as soon as the version with the gate, the map and the hands is out, on exactly that build. Four helpers who built none of it, two at a time. **Nobody changes anything in `src/`.**
**What comes out:** 1. the ten worst faults, a picture each. 2. a file with everything else. 3. marks for each part next to those of 29 Dec (`GOAL.md`, `player.md`). 4. the plan with at most eight questions for the owner.

## For all four
- Own worktree of the commit that is out, the finished debug build is given. One browser each, never more than three on the machine.
- The cheap way to look: `team/notes/feel-scripts/cam/camserver.cjs` (one browser that stays open; `. c.sh`, then `E "js"` and `S name.jpg`). The rest of the tool box is in `team/notes/feel-scripts/` and `test/bot.js`.
- **Play first, read code later.** A fault counts when a player notices it. For each one: where (zone, metres of road, 1 or 4 players, day or night), what one sees, picture or number, how bad (1 stops the game, 2 spoils the moment, 3 ugly), and in one line what you think it is. "I think" and "I measured" are kept apart.
- Everything goes into your file from the first minute on: `team/notes/check-<name>.md`. Whoever is cut off leaves something that can be used.
- What is known already stands in `HANDOFF.md` ("Small things that are known and open"). Do not report it again, only say when it is worse than written there.
- 35 minutes, last message at most 40 lines, worst first.

## The four
| Name | Question | What to do |
|---|---|---|
| **alone** (player) | What is one evening alone like, from the yard to the bridge? | Each zone from its start to its end as somebody who knows nothing: on foot and by truck, at night and by day. Write down minute by minute what happens, and every stretch of more than 60 s where there is nothing to do, to fear or to find. Every text that one does not understand. Every place where one does not know what to do. A picture every 60 s, marks for each part as on 29 Dec |
| **couch** (player) | And with four friends on one screen? | Quarter pictures: what can be read, what not, on a television 3 m away (letters under 15 dots high count as not readable). What does each of the four do during a drive, a stop, a fight, at the gate? Who sits there with nothing to do, how long? Somebody joins late, somebody leaves, somebody is dead: what do they see? Then with two |
| **breaker** | What breaks? | Everything that stands as "not reached" in `HANDOFF.md`: save and load through the menu with a new car and a job half done, changing the truck in the middle of a job, a grab in the middle of a job, a whole night in a house, driving up and down one road ten times, the raid in the morning, the last stand at the bridge, two hours in one go (memory, speed, number of things). Every error in the console |
| **critic** | Where is it boring, where is it not frightening, and what is missing to a game one plays again? | No browser. Out of the numbers of the first three, `PLAN*.md` and the code: the loop of one evening on one page (what do I want, what stops me, what do I get), where it breaks. **Sound:** the 40 moments that matter most, what one hears today, what is missing, worst first. **Cut scenes:** the 12 moments that deserve one (a gate, waking up, the first big one, a friend dies, the end of a zone ...), how long, can one skip it, what do four people see meanwhile, what must never be taken away from the player. Then the questions for the owner, each with two or three answers and what each one costs |

The first three start together or two and one, the critic when they have handed in.

## Seen by nobody until now (from `player.md`)
Other cars close up by lamp light, a raider at 30 m, infected at 10 m, the gangs in the forest and at the toll, snow storm, sandstorm, heavy rain, fire by itself, houses inside in snow and city, menu pages besides the first, two players outside the desert, Low and Medium graphics, a real play session.
