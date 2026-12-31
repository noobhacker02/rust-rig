# Notes for Claude

This repository (`noobhacker02/rust-rig`, branch `main`) is the only home of the game since 27 Dec 2026. `NoahSayed/a` is a backup: nothing new goes there.
The main project here is the game **Rust Rig** in `games/rust-rig/`.
**Start with `games/rust-rig/HANDOFF.md`**: it says where we are and what is next. Nobody starts from zero after a limit or a break. `GOAL.md` says what all of this is for.
Before any work on it, read in `games/rust-rig/`: `HOW_WE_WORK.md` (the loop), `DECISIONS.md` (what the owner has decided), `WISHES.md` (everything the owner has asked for, and where it stands) and `PLAN3.md` (the plan and what is next). `CODE.md` says what is in which file.
Every job goes through the loop the owner asked for: plan, review of the plan, build, review of the build, with several agents in the roles of `games/rust-rig/team/roles/` (also in `.claude/agents/`). Nobody reviews their own work. Check what the helpers say before using it.
Codex works on the same game: before each step read `games/rust-rig/TEAM.md` and `games/rust-rig/team/codex.md`, look for new `codex/*` branches and pull requests, check and test them and tell the owner what they do. Merge into `main` only when the owner says yes.
Whenever the owner says something new about the game, add it to `WISHES.md` in the same turn, commit and push. When it is a decision, also to `DECISIONS.md`, and only what the owner really said. Every decision, the owner's and ours, goes into `DECISION_LOG.md` with the choice, the reasons and what follows.
Helpers keep their own notes in `games/rust-rig/team/notes/` while they work. Save them on GitHub after every step.

**Second game, since 30 Dec 2026: Ghost Manor** in `games/ghost-manor/` (hide and seek with invisible hiders, first a test in the browser, then Roblox). Start with its `README.md`: decisions, plan, where things are. It is worked on in the branch `ghost-manor` (the owner's word of 31 Dec 2026: a branch of its own, not into `main`). The owner has paused Rust Rig for a while in favour of it.
