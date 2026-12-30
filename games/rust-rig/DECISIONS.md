# What the owner has decided

Only the owner changes these. If two lines disagree, the newer one counts. The full list of wishes is in `WISHES.md`.

## The game
| When | Decision |
|---|---|
| 26 Dec | Fun games for the owner and friends first. Selling comes later |
| 26 Dec | Rules that always work the same way. AI inside the game only where it is really needed |
| 26 Dec | Split screen on one couch, up to four people, controllers, little aiming. The mood of Machine Party |
| 26 Dec | Three small games in one: tried, dropped ("boring concept") |
| 26 Dec | The game about filming: dropped, too close to a game that exists. Its realistic horror stays |
| 26 Dec | **Rust Rig it is:** something between Dying Light, Mad Max, Phasmophobia and silly co-op games, with infected, raiders and mutants |
| 26 Dec | Grounded people, no "flesh parts" jokes |
| 26 Dec | PC first. A web version for testing, a real app later |
| 26 Dec | Realistic but cartoonish, a style of its own: bold, chunky, in the spirit of One Piece's world, made of real parts. Horror characters stay properly scary |
| 26 Dec | Infected and mutants learn from Fallout, raiders and their cars from Mad Max, moving from Dying Light. Our own designs |
| 26 Dec | You only see things that are not there after a bite. Antidotes cure it. The radiation meter never lies |
| 26 Dec | In your hands is either the scanner or a gun, never both |
| 26 Dec | Everybody sees less in the dark, in haze and in bad weather, the enemies too |
| 26 Dec | Runners and huge mutants on the road: ram them, steer round them, feel it in the truck |
| 26 Dec | Raiders' cars can be driven, with guns on them. More than one truck |
| 26 Dec | A can that looks like a can is a real can. Without an empty jug no petrol |
| 27 Dec | **Make every part proper.** Order: mechanics, then looks, then AI |
| 27 Dec | A trip starts on foot in a safe yard, where you put your vehicle, guns and clothes together. Then the gate, then the goal on the screen |
| 27 Dec | A film before the name of the game |
| 27 Dec | Doors open, shut, lock and break off |
| 27 Dec | More kinds of vehicles with real shapes, their own tank size, bigger roads like in zombie films |
| 27 Dec | It must not lag. That goes before new things |

## How we work
| When | Decision |
|---|---|
| 26 Dec | Write down everything the owner says, every time |
| 26 Dec | Keep building without being asked again. Push after every step. Update the game link when something is done and tested |
| 26 Dec | Look at other games, films and open code for reference. Make our own from it |
| 26 Dec | Quick agents for ordinary parts, strong ones for the main things |
| 27 Dec | Check every picture: is it good, real, physically possible? If not, fix it, again and again |
| 27 Dec | The owner will drop in assets. Learn how they are made, then make ours better. No copies |
| 27 Dec | Stop at 80% usage, push, start again after the reset (it was 85% for a day) |
| 27 Dec | What goes in the link must be proper |
| 27 Dec | **Claude and Codex build the game together**, through GitHub, as much by themselves as possible |
| 27 Dec | **Plan, review, build, review again, with several agents.** Written down in `HOW_WE_WORK.md` |
| 27 Dec | Claude writes down what it does first, then builds. Codex picks up whenever it starts, and that must never hold Claude up |
| 27 Dec | Screenshots all the time, and an update with the changes before every stop |
| 27 Dec | The game moves to a repository of its own, `noobhacker02/rust-rig` (public), on the account that Codex is connected to. We work only there |
| 28 Dec | **Codex's bite fix and its new sounds go into the game** ("yes put both in and keep going after the reset bro") |
| 28 Dec | **Stop at 90% usage, every time** ("90 every time bro"). Replaces the 80% of 27 Dec. Replaced later the same day, see the next line |
| 28 Dec | **Stop at 85% usage** ("We stop at 85 universal usage"). Taken as: one number for every limit, the 5-hour one and the weekly one, whichever comes first |
| 28 Dec | **Stop the game development and the automatic restarts** ("Stop the game dev ... and stop the automation"). Nothing starts by itself any more; work goes on only when the owner says so |
| 29 Dec | **Building goes on again, until 90% usage, and again after every reset** ("run like this until our usage is like 90 percent and then once it resets we start again"). Replaces the 85% and the stop of 28 Dec |
| 29 Dec | **The hands are finished past the 90% stop, this once** ("yes bro finish the hands now"; we asked). Then the stop at 90% counts again |
| 29 Dec | **Start again at 1 am on the owner's clock (21:00 UTC) and after every refresh after that**, keep working and fixing |
| 29 Dec | **Work and helpers remember across every limit:** go on from where it stopped, never from the start. Every decision is written down in depth (`DECISION_LOG.md`), and the goal (`GOAL.md`) |
| 29 Dec | **Everything the owner asked for gets done.** The list with the order is at the top of `WISHES.md` |
| 29 Dec | **Work the way the owner's other repositories do it** (`Dev-Skill`, `Agentic-dev-alpha`) |
| 29 Dec | **What is there is not good enough: several agents, look at other people's code and resources, then fix everything in depth** |
| 29 Dec | **All helpers run on the strongest model**, the way of making things stays the same. Replaces "quick agents for ordinary parts" of 26 Dec |
| 29 Dec | **Free models, movements and sounds by others may go into the game**, when their licence allows selling it. Reworked to our style and named in `assets/CREDITS.md`. Replaces "no copies" and "everything made by us" for free resources; no names, characters or designs from other games, as before |
| 29 Dec | **First: how it looks, how it feels, fun and fear** (the owner's three answers to "what bugs you the most") |
| 29 Dec | The owner plays on a PC or laptop **with a graphics card**: the picture may cost more |
| 29 Dec | Finished and tested steps go **straight into `main`** |
| 29 Dec | **Keep it scarier:** infected who drag themselves about may find you while you crouch in the dark |
| 29 Dec | **The game goes out as an artifact** (a page behind a link) and as code that runs, checked before the owner gets it |
| 29 Dec | **The hands must look real.** Goes before the other work on looks |
| 29 Dec | **Every action is a movement you see, not a wait.** Comes first after the truck and the hands |
| 29 Dec | **Open world: four big open areas**, one after the other, gates between them, free inside each one |
| 29 Dec | **Decisions that count: the people you meet, and what you take along** |
| 29 Dec | **Better guns and more guns; enemies act smarter AND guns aim like real ones** |
| 30 Dec | **Push to git and fix all errors**, small ones too. An error that is "probably the machine" is looked into like any other |
| 30 Dec | **All decisions of the owner are written down, nothing is missing**, and the work goes on |
| 30 Dec | **First finish what is being built (gate, map, hands). Then check and analyse the whole game in depth and plan it together. Then everything that is left in the list.** Cut scenes and sounds are a major part of what is left |
| 30 Dec, 18:05 UTC | **Pause.** Save everything, push it, write down what is left. **It goes on only when the owner says so.** This stops the order to start again by itself after every reset |
| 30 Dec, 18:11 UTC | What we learned becomes a document for the owner's next game, which is more important to them. It lies on GitHub with its pictures |

## The open world (the owner, 30 Dec)
- A trip takes as long as you like.
- More infected at night, more raiders in the morning. You can rest and sleep.
- You might start in any zone, and there is an end in every zone. Every zone has its own map. (The four areas of 29 Dec stay, their fixed order does not.)
- **Where you start is random. For now the owner picks the zone in the menu** (so that every zone can be tried).
- Nobody tells you where to go. You find out: a map that opens as you explore, radio signals, radio towers you climb, a compass at the top.
- Dying Light is the reference for how enemies behave and how the world works, Mad Max for the towers. Research with helpers first.
- The light is too bright: the night gets darker.
- **A zone's gate opens with a flare** (no bell). After the shot you have a few minutes to get in, or you are dead. Where the flare is, there are always many infected.
- **Enemies are not unlimited.** Certain areas have a certain bunch, you can clear a place. They come back when you leave or go too far.

## Waits for the owner
- The five ideas in `PLAN3.md` (truck as one of the crew, screens that lie, a load for every trip, nobody just sits there, no trip like the last): proposals, told to the owner on 27 Dec. No answer yet
- Codex's finished work: does each piece wait for a yes, or does everything that passes go in by itself? Until then it waits for a yes
- If there is a load at all (the owner on the bell, 30 Dec: "this goes way off the game's logic"): old dynamite, pig, or a huge infected asleep in a cage (plan 2a). The bell is out
- What "Show speed" says on the owner's computer (Settings, Screen), and which graphics card it has
- The assets, and the licence of each. Sounds are welcome too
- How the driving feels with a real controller, and how the game sounds. No machine here can feel or hear that
