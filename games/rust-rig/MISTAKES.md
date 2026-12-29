# Mistakes we do not make twice

What happened, why, and what stops it now. The second time the same thing goes wrong it gets a test or a script, not another sentence.

| Nr | When | What happened | Why | What stops it now |
|---|---|---|---|---|
| 1 | 28 Dec, seen 29 Dec | GitHub showed green while a test was red | `camp.cjs` was never put on the list of tests that GitHub runs | Every test in `test/` is on the list or stands in `test/README.md` with the reason why not. To do: a small check that compares the two |
| 2 | 27 Dec, twice | Something red was pushed | Saving and testing ran in one go | Saving waits for the green |
| 3 | 27 Dec, 19:39 | The game link got a file that was two hours old | Nobody compared it with the tested build | `cmp index.html test/out/game.html` before every update |
| 4 | 28 Dec | A test had an exception that hid a real fault (infected who play dead stood upright for a moment) | The exception was made to get to green | An exception in a test needs the reason beside it and somebody else's yes |
| 5 | 28 Dec | Standing raiders in a picture "came from the test", so it was nearly let go. Behind it was a real fault: half of all raiders between 26 and 42 m never moved | The first explanation was believed | A strange picture is only settled when the cause was seen, not guessed |
