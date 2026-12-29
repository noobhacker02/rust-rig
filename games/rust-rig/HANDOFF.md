# Where we are: read this first after every break

Updated: 29 Dec 2026, 06:25 UTC. Whoever leads brings this up to date after every step and always before a limit.

## The goal
`GOAL.md`. In short: first how it looks, how it feels, fun and fear.

## What to keep doing (the owner's standing orders)
- Run until 90% of the usage limit, then push everything and go on after the reset, by itself. Nobody starts from zero.
- Several helpers, all on the strongest model. Plan, review, build, review. Nobody reviews their own work.
- Finished and tested steps go straight into `main`. Write down everything the owner says (`WISHES.md`), every decision in depth (`DECISION_LOG.md`).
- Short, plain answers to the owner, with pictures.

## Now
**Step 1: find out honestly why it is not good enough.** Five helpers look and report, nothing is built from it yet:

| Job | Notes | Stands |
|---|---|---|
| Pictures with marks, next to real games | `team/notes/player.md` | working |
| How it feels, in numbers | `team/notes/feel.md` | working |
| Other people's code | `team/notes/code.md` | working |
| Free models, movements, sounds | `team/notes/resources.md` | working |
| Every wish against the game | `team/notes/wishes.md` | working |

**Next to it: the raider bug.** `test/camp.cjs` is red ("nobody took over"): when the raider who goes round is shot, nobody takes his job. Unfinished work of 28 Dec (magazines and courage, `PLAN_AI.md` step 3).

## Next
1. Read the five reports, check what they say, write the new plan (`PLAN4.md`), have the critic attack it.
2. Fix the raider bug, have it reviewed, put `camp.cjs` into the tests that GitHub runs.
3. A speed check when the machine is quiet (drawing calls, triangles, time in the code), because the picture may cost more now.
4. Build the plan, biggest reason first.

## Checked and not checked
- Checked: `main` is at the state of 28 Dec plus papers. GitHub is green, but it does not run `camp.cjs`, and that one is red.
- Not checked: how fast it runs on the owner's computer, how it sounds, how a real controller feels.

## How to go on
```
cd games/rust-rig && bash test/setup.sh      # once per machine
node test/page.cjs                           # does it start?
node test/camp.cjs                           # the raiders
```
Usage: `list_events` on the own session with kinds `rate_limit_event`, read `unifiedWindows`.
