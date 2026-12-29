# Every decision in depth

`DECISIONS.md` is the short list of what the owner has decided. This file says **why**: what the choice was, what else was possible, who decided, what follows from it, and when to look at it again. Newest on top. Nothing is deleted: when a decision changes, a new one says so.

The owner asked for it on 29 Dec: "write down each decision we make, in depth, and what our goal is". The goal is in `GOAL.md`.

**Who decides what.** What the game should be, money, and anything that cannot be undone: the owner. How to build it: whoever leads, after somebody else has attacked the idea. Every decision by us stands here so that the owner can say no.

---

## D8. The owner's way of working is the one in their own repositories (29 Dec)
- **The choice:** "See the way we develop stuff from other repo" did not say which one.
- **Possible:** their own repositories about building (`Dev-Skill`, `Agentic-dev-alpha`), or other people's games on GitHub.
- **Decided:** both, for different things. How we work comes from the owner's own two. How others build games comes from the search on GitHub.
- **By:** us, a reading of the owner's words. Told to the owner the same day.
- **Why:** `Dev-Skill` is exactly a description of how they want things to be built, and it was written from their own mistakes.
- **What follows:** the section "The owner's way" in `HOW_WE_WORK.md`.

## D7. Nobody starts from zero (29 Dec)
- **The choice:** helpers forget everything when they end or when a limit stops them.
- **Decided:** every helper keeps its own notes in `team/notes/`, saved on GitHub while it works. `HANDOFF.md` says where we are. A helper that is still there is woken up instead of being replaced.
- **By:** the owner ("we can't run agents which don't remember ... make sure it's actually remembered even after limits are hit, and started from there").
- **Why:** usage runs out fast. A helper that starts again from nothing burns it twice.
- **What it costs:** a few lines of writing after every finding.
- **The exception:** a critic or breaker of a new round does not get the builder's notes, or it believes what the builder believed. It gets the titles of what was found before.

## D6. Every helper runs on the strongest model (29 Dec)
- **Possible:** quick ones for simple work (the rule since 26 Dec), or the strong one for all.
- **Decided:** the strong one for all.
- **By:** the owner.
- **Why:** quality is what is missing now, not speed. A weak helper's mistakes have to be found by a strong one afterwards.
- **What it costs:** the limit is reached earlier. So fewer helpers with bigger, clearer jobs, and D7.

## D5. Run until 90% of the limit, then go on after the reset, by itself (29 Dec)
- **By:** the owner. It replaces 85% and the stop of 28 Dec. Taken as before: one number for the 5-hour and the weekly limit, whichever comes first.
- **What follows:** from about 80% on nothing big is started. Before 90%: helpers closed, everything pushed, `HANDOFF.md` up to date, the next start set for just after the reset.

## D4. Finished and tested steps go straight into `main` (29 Dec)
- **Possible:** a side branch that the owner looks at first.
- **Decided:** straight into `main`. **By:** the owner.
- **What follows:** `main` must always run. Big rebuilds that are half done stay in their own copy until they are better than what is there.

## D3. The picture may cost more (29 Dec)
- **The choice:** how heavy the graphics may be. We built for a weak machine because it lagged on 27 Dec.
- **Decided:** build for a PC or laptop with a graphics card. **By:** the owner ("PC or laptop with graphics card", and "it lags" was on the list of what bugs them and was not picked).
- **What follows:** more light, shadow and detail on the high level. The levels for weaker machines stay. Which card it is we still do not know, so every step that costs more is measured and can be turned down.
- **Look again:** when the owner tells us what "Test this computer" says.

## D2. First how it looks, how it feels, fun and fear (29 Dec)
- **The choice:** the plan was going towards more things (bags, guns, open world).
- **Decided:** these three first. **By:** the owner, asked "what bugs you the most when you play?".
- **Why:** more things do not help while the things that are there do not convince.
- **What follows:** open world, new guns and the rest of the smarter enemies wait, unless they serve one of the three.

## D1. Free models, movements and sounds by others may go in (29 Dec)
- **The choice:** until now everything is made by code: every body, every step, every sound. "No copies" was the rule of 27 Dec.
- **Possible:** (a) everything stays ours, (b) only movements and sounds by others, (c) models too.
- **Decided:** (c), models too. **By:** the owner. We had recommended (b), because models from different people do not fit together by themselves.
- **Why:** real people moving and real sounds cannot be calculated well. It is the fastest way to a big step.
- **The rules that come with it:** the licence text is there and allows selling the game; the raw files may lie in this public repository or they stay outside of it; everything is reworked until it looks like one world (same proportions, same surfaces, same wear); it is named in `assets/CREDITS.md` with author, link and licence.
- **The danger:** a game that looks like ten other games with the same free packs. So: one pack as the base for a thing, never five next to each other, and our own design on top.
